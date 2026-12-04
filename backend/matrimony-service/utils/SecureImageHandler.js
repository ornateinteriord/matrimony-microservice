const Interest = require("../models/Intrest/Intrest");
const BlurredImages = require("../models/blurredImages");
const { blurAndGetURL } = require("./ImageBlur");
const { withDynamicAge } = require("./ageCalculator");

const inFlightBlurWarmups = new Set();

const addImageKitBlurTransform = (imageUrl) => {
  try {
    const parsed = new URL(imageUrl);
    if (!parsed.hostname.includes("imagekit.io")) {
      return null;
    }
    const existingTr = parsed.searchParams.get("tr");
    parsed.searchParams.set("tr", existingTr ? `${existingTr},bl-25` : "bl-25");
    return parsed.toString();
  } catch {
    return null;
  }
};

const warmBlurredImageCache = (regNo, imageUrl) => {
  if (!regNo || !imageUrl || inFlightBlurWarmups.has(regNo)) return;
  inFlightBlurWarmups.add(regNo);

  setImmediate(async () => {
    try {
      const blurredUrl = await blurAndGetURL(imageUrl, regNo);
      if (blurredUrl) {
        await BlurredImages.findOneAndUpdate(
          { user_id: regNo },
          { $set: { blurredImage: blurredUrl } },
          { upsert: true, new: true }
        );
      }
    } catch (err) {
      console.error("Background blur cache warmup error for", regNo, err.message);
    } finally {
      inFlightBlurWarmups.delete(regNo);
    }
  });
};

const processUserImages = async (userDetails, loggedInUserRefNo, userRole) => {
  if (!Array.isArray(userDetails) || userDetails.length === 0) {
    return [];
  }

  const normalizedRole = String(userRole || "").trim();
  const isAdmin = normalizedRole.toLowerCase() === "admin";
  const isPaidViewer = /(silver|premium)/i.test(normalizedRole);

  const users = userDetails.map((rawUser) => withDynamicAge(rawUser));

  const regNosForBlurCheck = new Set();
  const regNosForRequestCheck = new Set();

  for (const user of users) {
    if (!user) continue;
    const regNo = user.registration_no || user.ref_no;
    if (!regNo || loggedInUserRefNo === regNo || isAdmin || isPaidViewer) continue;
    if (user.image_verification !== "active" || !user.image) continue;

    const secureType = String(user.secure_image || "disable").toLowerCase();
    if (secureType === "enable") continue;

    regNosForBlurCheck.add(regNo);
    if (secureType === "requestuser" && loggedInUserRefNo) {
      regNosForRequestCheck.add(regNo);
    }
  }

  const blurIds = Array.from(regNosForBlurCheck);
  const reqIds = Array.from(regNosForRequestCheck);

  // Batch DB lookups into at most 2 indexed queries instead of N+1 queries per user
  const [blurredDocs, acceptedConnections] = await Promise.all([
    blurIds.length > 0
      ? BlurredImages.find({ user_id: { $in: blurIds } })
          .select({ user_id: 1, blurredImage: 1, _id: 0 })
          .lean()
      : [],
    reqIds.length > 0 && loggedInUserRefNo
      ? Interest.find({
          status: "accepted",
          $or: [
            { sender: loggedInUserRefNo, recipient: { $in: reqIds } },
            { sender: { $in: reqIds }, recipient: loggedInUserRefNo },
          ],
        })
          .select({ sender: 1, recipient: 1, _id: 0 })
          .lean()
      : [],
  ]);

  const blurredMap = new Map();
  for (const doc of blurredDocs) {
    if (doc?.user_id && doc?.blurredImage) {
      blurredMap.set(doc.user_id, doc.blurredImage);
    }
  }

  const connectedSet = new Set();
  for (const conn of acceptedConnections) {
    if (conn.sender === loggedInUserRefNo && conn.recipient) {
      connectedSet.add(conn.recipient);
    } else if (conn.recipient === loggedInUserRefNo && conn.sender) {
      connectedSet.add(conn.sender);
    }
  }

  const resolveBlurredOrFallback = (regNo, originalUrl) => {
    const cached = blurredMap.get(regNo);
    if (cached) return cached;

    // Instant non-blocking CDN blur for ImageKit URLs + async DB warmup
    const instantIkBlur = addImageKitBlurTransform(originalUrl);
    warmBlurredImageCache(regNo, originalUrl);
    return instantIkBlur;
  };

  return users.map((user) => {
    if (!user) return user;
    const regNo = user.registration_no || user.ref_no;

    if (loggedInUserRefNo === regNo || isAdmin) return user;

    if (user.image_verification !== "active") {
      user.image = null;
      return user;
    }

    if (!user.image) return user;

    // Silver and Premium members always see verified profile pictures clearly
    if (isPaidViewer) return user;

    const secureType = String(user.secure_image || "disable").toLowerCase();

    if (secureType === "enable") return user;

    if (secureType === "premiumuser") {
      user.image = resolveBlurredOrFallback(regNo, user.image);
      return user;
    }

    if (secureType === "requestuser") {
      if (connectedSet.has(regNo)) return user;
      user.image = resolveBlurredOrFallback(regNo, user.image);
      return user;
    }

    user.image = resolveBlurredOrFallback(regNo, user.image);
    return user;
  });
};

module.exports = { processUserImages };
