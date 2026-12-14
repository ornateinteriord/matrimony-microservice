const { isCloudflareWorker } = require('./utils/runtime');

if (!isCloudflareWorker()) {
  try {
    require('dotenv').config();
  } catch {
    // Ignore when .env is absent
  }
}

const express = require('express');
const connectDB = require('./config/db.config');
const { disconnectDB } = require('./config/db.config');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/user.routes');
const paymentRoutes = require('./routes/payment.routes');
const promoterRoutes = require('./routes/promoter.routes');
const webenquireRoutes = require('./routes/WebEnquireRoutes');
const ImageKit = require('imagekit');
const { getProjectName } = require('./utils/projectHelper');
const { duplicateKeyErrorMiddleware, isDuplicateKeyError, formatDuplicateKeyError } = require('./utils/errorHandler');

const app = express();

// CORS middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-project', 'x-project-name'],
  credentials: true
}));

// Lazily resolve ImageKit so Cloudflare Worker env/secrets are read in request context
let cachedImageKit = null;
let cachedImageKitKey = null;
const getImageKit = () => {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;
  if (!publicKey || !privateKey || !urlEndpoint) {
    return null;
  }
  const key = `${publicKey}:${privateKey}:${urlEndpoint}`;
  if (!cachedImageKit || cachedImageKitKey !== key) {
    cachedImageKit = new ImageKit({ publicKey, privateKey, urlEndpoint });
    cachedImageKitKey = key;
  }
  return cachedImageKit;
};

// Connect eagerly in standalone Node.js, lazily per-request in Cloudflare Workers
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL && !isCloudflareWorker()) {
  connectDB().catch((err) => {
    console.error('Initial MongoDB connection error:', err);
  });
}

// Middleware
app.use(express.json({ limit: '10mb' }));

// Add request logging & tenant detection middleware
app.use((req, res, next) => {
  req.projectName = getProjectName(req);
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} [Project: ${req.projectName}]`);
  next();
});

// Ensure MongoDB connection inside request context for DB-backed routes
const ensureDbConnection = async (_req, res, next) => {
  if (!isCloudflareWorker()) {
    try {
      await connectDB();
      return next();
    } catch (err) {
      console.error('Database connection failed:', err);
      return res.status(503).json({
        success: false,
        error: 'DatabaseUnavailable',
        message: 'Database connection unavailable',
      });
    }
  }

  // In Cloudflare Workers, close Mongoose sockets inside the same request's I/O context
  // right before res.end completes so the next request never touches stale sockets.
  const originalEnd = res.end.bind(res);
  let disconnected = false;
  res.end = (...args) => {
    if (disconnected) {
      return originalEnd(...args);
    }
    disconnected = true;
    disconnectDB().finally(() => {
      originalEnd(...args);
    });
    return res;
  };

  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection failed:', err);
    res.status(503).json({
      success: false,
      error: 'DatabaseUnavailable',
      message: 'Database connection unavailable',
    });
  }
};

app.get('/image-kit-auth', (_req, res) => {
  const imagekit = getImageKit();
  if (imagekit) {
    const result = imagekit.getAuthenticationParameters();
    res.send({ ...result, publicKey: process.env.IMAGEKIT_PUBLIC_KEY });
  } else {
    res.status(500).json({ error: 'ImageKit not configured' });
  }
});

// Routes (DB middleware ensures Workers establish MongoDB connections inside request scope)
app.use('/api/auth', ensureDbConnection, authRoutes);
app.use('/api/admin', ensureDbConnection, adminRoutes);
app.use('/api/user', ensureDbConnection, userRoutes);
app.use('/api/payment', ensureDbConnection, paymentRoutes);
app.use('/api/promoter', ensureDbConnection, promoterRoutes);
app.use('/api/webenquire', ensureDbConnection, webenquireRoutes);

app.get('/', (req, res) => {
  const projectName = process.env.PROJECT_NAME || 'Girija-Kalyana';
  res.send(`Welcome to ${projectName} Backend`);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Intercept and cleanly handle MongoDB E11000 duplicate key errors before any 500 error
app.use(duplicateKeyErrorMiddleware);

// Global error handler - this will catch the 500 errors from malformed Cashfree redirects
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  if (isDuplicateKeyError(err)) {
    const { field, message } = formatDuplicateKeyError(err);
    return res.status(409).json({
      success: false,
      error: 'DuplicateRecordConflict',
      field,
      message
    });
  }

  // If this is a Cashfree redirect error, redirect to the frontend dashboard
  if (req.path.includes('thankyou') || req.path.includes('cashfree') || req.path.includes('checkout')) {
    console.log('Cashfree redirect error, redirecting to frontend dashboard');
    return res.redirect(`${process.env.FRONTEND_URL}/user/userDashboard`);
  }

  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: 'An unexpected error occurred'
  });
});

// 404 handler - also handle Cashfree malformed URLs
app.use((req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.path}`);

  // If this is a Cashfree redirect URL, redirect to the frontend dashboard
  if (req.path.includes('thankyou') || req.path.includes('cashfree') || req.path.includes('checkout')) {
    console.log('Cashfree redirect URL not found, redirecting to frontend dashboard');
    return res.redirect(`${process.env.FRONTEND_URL}/user/userDashboard`);
  }

  res.status(404).json({
    error: 'Not found',
    message: 'The requested resource was not found'
  });
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL && !isCloudflareWorker()) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
