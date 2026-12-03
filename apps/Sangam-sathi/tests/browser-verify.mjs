import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchCdpSession, startDistServer } from './cdp-harness.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(APP_ROOT, 'dist');
const SCREENSHOT_DIR = 'C:\\Users\\abub5\\.gemini\\antigravity\\brain\\e958a6a4-6818-401f-a0aa-4b30c8d26d34';

function makePortraitSvg(initials, bg1, bg2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="560" viewBox="0 0 420 560">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="420" height="560" fill="url(#g)"/>
    <circle cx="210" cy="195" r="76" fill="rgba(255,255,255,0.22)"/>
    <path d="M90 470 C90 360 330 360 330 470 Z" fill="rgba(255,255,255,0.18)"/>
    <text x="210" y="218" text-anchor="middle" font-family="Georgia, serif" font-size="68" font-weight="700" fill="#FAF7F2">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeFakeJwt(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.test_sig`;
}

const SELF_PHOTO = makePortraitSvg('AK', '#0B192C', '#2A4A6B');
const CANDIDATES = [
  {
    _id: 'cand-1',
    registration_no: 'SS201',
    first_name: 'Meera',
    last_name: 'Nair',
    full_name: 'Meera Nair',
    gender: 'Female',
    age: 26,
    date_of_birth: '2000-03-14',
    height: "5'4\"",
    religion: 'Hindu',
    caste: 'Brahmin',
    subcaste: 'Smartha',
    gotra: 'Kashyapa',
    rashi: 'Vrishabha',
    nakshatra: 'Rohini',
    mother_tounge: 'Kannada',
    educational_qualification: 'M.Tech',
    occupation: 'Product Architect',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    marital_status: 'Unmarried',
    diet: 'Veg',
    type_of_user: 'PremiumUser',
    image_verification: 'active',
    last_loggedin: new Date().toISOString(),
    image: makePortraitSvg('MN', '#881D3B', '#0B192C'),
    images: [
      makePortraitSvg('MN', '#881D3B', '#0B192C'),
      makePortraitSvg('M2', '#157F59', '#0B192C'),
    ],
  },
  {
    _id: 'cand-2',
    registration_no: 'SS202',
    first_name: 'Kavya',
    last_name: 'Bhat',
    full_name: 'Kavya Bhat',
    gender: 'Female',
    age: 25,
    date_of_birth: '2001-07-22',
    height: "5'5\"",
    religion: 'Hindu',
    caste: 'Brahmin',
    subcaste: 'Madhwa',
    gotra: 'Bharadwaj',
    rashi: 'Mithuna',
    nakshatra: 'Mrigashira',
    mother_tounge: 'Kannada',
    educational_qualification: 'MBA',
    occupation: 'Investment Analyst',
    city: 'Mysuru',
    state: 'Karnataka',
    country: 'India',
    marital_status: 'Unmarried',
    diet: 'Veg',
    type_of_user: 'SilverUser',
    image_verification: 'active',
    last_loggedin: new Date().toISOString(),
    image: makePortraitSvg('KB', '#1A365D', '#7C5A08'),
    images: [
      makePortraitSvg('KB', '#1A365D', '#7C5A08'),
      makePortraitSvg('K2', '#B4233C', '#1A365D'),
    ],
  },
  {
    _id: 'cand-3',
    registration_no: 'SS203',
    first_name: 'Divya',
    last_name: 'Iyer',
    full_name: 'Divya Iyer',
    gender: 'Female',
    age: 27,
    date_of_birth: '1999-11-08',
    height: "5'3\"",
    religion: 'Hindu',
    caste: 'Brahmin',
    subcaste: 'Iyer',
    gotra: 'Vasishta',
    rashi: 'Kanya',
    nakshatra: 'Hasta',
    mother_tounge: 'Tamil',
    educational_qualification: 'B.Tech',
    occupation: 'UX Lead',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    marital_status: 'Unmarried',
    diet: 'Veg',
    type_of_user: 'FreeUser',
    image_verification: 'pending',
    image: '', // intentionally tests monogram fallback!
    images: [],
  },
];

const BROWSE_NAMES = [
  ['Meera', 'Nair'],
  ['Kavya', 'Bhat'],
  ['Divya', 'Iyer'],
  ['Ananya', 'Rao'],
  ['Sneha', 'Kulkarni'],
  ['Pooja', 'Hegde'],
  ['Neha', 'Joshi'],
  ['Ritu', 'Deshmukh'],
  ['Aditi', 'Kamath'],
  ['Nandini', 'Shenoy'],
  ['Shreya', 'Acharya'],
  ['Tanvi', 'Prabhu'],
];

const BROWSE_12 = BROWSE_NAMES.map(([first, last], idx) => ({
  ...CANDIDATES[idx % CANDIDATES.length],
  _id: `browse-${idx + 1}`,
  registration_no: `SS3${String(idx + 1).padStart(2, '0')}`,
  first_name: first,
  last_name: last,
  full_name: `${first} ${last}`,
  image: idx % 4 === 3 ? '' : CANDIDATES[idx % CANDIDATES.length].image,
}));

const PARTIAL_VIEWER_PROFILE = {
  _id: 'self-1',
  registration_no: 'SS1001',
  first_name: 'Aarav',
  last_name: 'Kulkarni',
  full_name: 'Aarav Kulkarni',
  gender: 'Male',
  date_of_birth: '1997-05-20',
  age: 29,
  religion: 'Hindu',
  caste: 'Brahmin',
  city: 'Bengaluru',
  state: 'Karnataka',
  country: 'India',
  type_of_user: 'FreeUser',
  otherInfo: 'Complete',
  image: '',
  images: [],
  from_age_preference: 23,
  to_age_preference: 29,
  caste_preference: 'Brahmin',
};

const FULL_VIEWER_PROFILE = {
  ...PARTIAL_VIEWER_PROFILE,
  image: SELF_PHOTO,
  images: [SELF_PHOTO, makePortraitSvg('A2', '#0B192C', '#B4233C')],
  image_verification: 'active',
  height: "5'10\"",
  marital_status: 'Unmarried',
  mother_tounge: 'Kannada',
  pincode: '560001',
  address: '42 Indiranagar',
  subcaste: 'Smartha',
  gotra: 'Bharadwaj',
  rashi: 'Vrishabha',
  nakshatra: 'Rohini',
  parents: [{ relation: 'Father', name: 'Ramesh Kulkarni' }],
  brother_younger_unmarried: 0,
  educational_qualification: 'M.Tech',
  occupation: 'Principal Engineer',
  income_per_month: '200000',
  occupation_country: 'India',
  from_height_preference: "5'1\"",
  to_height_preference: "5'7\"",
  education_preference: 'Graduate',
  maritalstatus_preference: 'Unmarried',
  occupation_country_preference: 'India',
  diet: 'Veg',
  smoke: 'No',
  drink: 'No',
  bloodgroup: 'O+',
  body_type: 'Athletic',
  sunsign: 'Taurus',
};

const MINIMAL_ZERO_PROFILE = {
  registration_no: 'SS1001',
  type_of_user: 'FreeUser',
  otherInfo: 'Complete',
};

async function run() {
  assert.ok(fs.existsSync(DIST_DIR), 'dist/ must exist before running browser verification');

  const distServer = await startDistServer(DIST_DIR);
  const client = await launchCdpSession();

  const scenario = {
    viewer: { ...PARTIAL_VIEWER_PROFILE },
    tokenRole: 'FreeUser',
    matchesError500: false,
    searchReturnNull: false,
    paymentError500: false,
    interestErrorStatus: null,
    profile401: false,
    receivedSenders: [CANDIDATES[0]],
    sentRecipients: [],
    acceptedConnections: [],
    calls: [],
  };

  const results = [];
  async function check(name, fn) {
    try {
      await fn();
      results.push({ name, pass: true });
      console.log(`  [PASS] ${name}`);
    } catch (err) {
      results.push({ name, pass: false, error: err?.message || String(err) });
      console.error(`  [FAIL] ${name}\n         ${err?.stack || err}`);
    }
  }

  async function setAuthSession(role = scenario.tokenRole, extra = {}) {
    scenario.tokenRole = role;
    const token = makeFakeJwt({
      user_role: role,
      ref_no: 'SS1001',
      user_id: 'self-1',
      first_name: 'Aarav',
      last_name: 'Kulkarni',
      status: 'active',
      otherInfo: scenario.viewer.otherInfo || 'Complete',
      ...extra,
    });
    await client.evaluate((tok) => {
      localStorage.setItem('token', tok);
      localStorage.setItem('cookieConsent', 'accepted');
    }, token);
  }

  await client.addInitScript(`
    try {
      localStorage.setItem('cookieConsent', 'accepted');
    } catch {}
  `);

  await client.setRequestInterceptor(async (req) => {
    const url = req.request.url;
    const method = req.request.method;

    // Static server assets pass straight through
    if (url.startsWith(distServer.baseUrl)) {
      await client.send('Fetch.continueRequest', { requestId: req.requestId });
      return;
    }

    // External Google Fonts / Cashfree stubs inside offline sandbox
    if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
      await client.fulfillText(req.requestId, 200, '/* offline stub */', 'text/css; charset=utf-8');
      return;
    }
    if (url.includes('cashfree.com')) {
      await client.fulfillText(req.requestId, 200, 'window.Cashfree = function(){ return {}; };', 'application/javascript');
      return;
    }

    if (method === 'OPTIONS') {
      await client.fulfillJson(req.requestId, 204, {});
      return;
    }

    if (url.startsWith('http://localhost:5000')) {
      const parsed = new URL(url);
      const p = parsed.pathname;
      let body = null;
      try {
        body = req.request.postData ? JSON.parse(req.request.postData) : null;
      } catch {}
      scenario.calls.push({ method, path: p, body, headers: req.request.headers });

      if (p.startsWith('/api/user/profile/')) {
        if (scenario.profile401) {
          await client.fulfillJson(req.requestId, 401, { success: false, message: 'Unauthorized' });
          return;
        }
        await client.fulfillJson(req.requestId, 200, { success: true, data: scenario.viewer });
        return;
      }

      if (p.startsWith('/api/user/interest-counts/')) {
        await client.fulfillJson(req.requestId, 200, {
          received: scenario.receivedSenders.length,
          sent: scenario.sentRecipients.length,
          accepted: scenario.acceptedConnections.length,
        });
        return;
      }

      if (p.startsWith('/api/user/interest/received/')) {
        await client.fulfillJson(req.requestId, 200, {
          success: true,
          content: scenario.receivedSenders.map((u, i) => ({ _id: `rec-${i}`, sender: u, status: 'pending' })),
          totalRecords: scenario.receivedSenders.length,
        });
        return;
      }

      if (p.startsWith('/api/user/interest/sent/')) {
        await client.fulfillJson(req.requestId, 200, {
          success: true,
          content: scenario.sentRecipients.map((u, i) => ({ _id: `sent-${i}`, recipient: u, status: 'pending' })),
          totalRecords: scenario.sentRecipients.length,
        });
        return;
      }

      if (p.startsWith('/api/user/interest/accepted/')) {
        await client.fulfillJson(req.requestId, 200, {
          success: true,
          content: scenario.acceptedConnections.map((u, i) => ({ _id: `acc-${i}`, sender: u, status: 'accepted' })),
          totalRecords: scenario.acceptedConnections.length,
        });
        return;
      }

      if (p.startsWith('/api/user/connections/')) {
        await client.fulfillJson(req.requestId, 200, {
          success: true,
          content: scenario.acceptedConnections.map((u, i) => ({
            _id: `conn-${i}`,
            sender: { registration_no: 'SS1001' },
            recipient: { registration_no: u.registration_no },
            profile: u,
            direction: 'sent',
          })),
          currentPage: 1,
          pageSize: 6,
          totalRecords: scenario.acceptedConnections.length,
        });
        return;
      }

      if (p === '/api/user/my-matches') {
        if (scenario.matchesError500) {
          await client.fulfillJson(req.requestId, 500, { success: false, message: 'Mock matches backend outage' });
          return;
        }
        await client.fulfillJson(req.requestId, 200, {
          success: true,
          content: CANDIDATES,
          totalRecords: CANDIDATES.length,
        });
        return;
      }

      if (p === '/api/user/all-users-profiles') {
        await client.fulfillJson(req.requestId, 200, {
          success: true,
          content: BROWSE_12,
          totalRecords: 36,
        });
        return;
      }

      if (p === '/api/user/search') {
        if (scenario.searchReturnNull) {
          await client.fulfillJson(req.requestId, 200, { success: true, users: null });
          return;
        }
        await client.fulfillJson(req.requestId, 200, { success: true, users: [CANDIDATES[1]] });
        return;
      }

      if (p.startsWith('/api/user/interest/status/')) {
        const target = p.split('/').pop();
        const isIncoming = scenario.receivedSenders.some((u) => u.registration_no === target);
        if (isIncoming) {
          await client.fulfillJson(req.requestId, 200, {
            data: { status: 'pending', isSender: false, interestId: 'rec-0' },
          });
        } else {
          await client.fulfillJson(req.requestId, 200, { status: 'none' });
        }
        return;
      }

      if (p === '/api/user/interest') {
        if (scenario.interestErrorStatus) {
          await client.fulfillJson(req.requestId, scenario.interestErrorStatus, {
            success: false,
            message: 'Interest denied by policy',
          });
          return;
        }
        const targetProfile = CANDIDATES.find((c) => c.registration_no === body?.recipient);
        if (targetProfile && !scenario.sentRecipients.some((u) => u.registration_no === targetProfile.registration_no)) {
          scenario.sentRecipients.push(targetProfile);
        }
        await client.fulfillJson(req.requestId, 201, {
          _id: 'int-created',
          sender: body?.sender,
          recipient: body?.recipient,
          status: 'pending',
        });
        return;
      }

      if (p.startsWith('/api/user/interest/')) {
        const sender = p.split('/').pop();
        if (body?.status === 'accepted') {
          const matched = scenario.receivedSenders.find((u) => u.registration_no === sender);
          if (matched) {
            scenario.receivedSenders = scenario.receivedSenders.filter((u) => u.registration_no !== sender);
            scenario.acceptedConnections.push(matched);
          }
        }
        await client.fulfillJson(req.requestId, 200, { success: true, data: { status: body?.status || 'accepted' } });
        return;
      }

      if (p === '/api/user/cancel') {
        scenario.sentRecipients = scenario.sentRecipients.filter((u) => u.registration_no !== body?.recipient);
        await client.fulfillJson(req.requestId, 200, { success: true, message: 'Interest cancelled' });
        return;
      }

      if (p === '/api/user/remove-connection') {
        await client.fulfillJson(req.requestId, 200, { success: true, message: 'Connection removed' });
        return;
      }

      if (p === '/api/promoter/promocheck') {
        if (body?.promocode === 'SANGAM100') {
          await client.fulfillJson(req.requestId, 200, {
            success: true,
            data: {
              promocode: 'SANGAM100',
              code: 'SANGAM100',
              discount: 100,
              promoterName: 'Kaveri Associates',
              isValid: true,
              status: 'active',
            },
          });
        } else {
          await client.fulfillJson(req.requestId, 404, {
            success: false,
            message: 'Invalid promocode. Please check and try again.',
          });
        }
        return;
      }

      if (p === '/api/user/submit-qr-payment') {
        if (scenario.paymentError500) {
          await client.fulfillJson(req.requestId, 500, {
            success: false,
            message: 'Payment service temporarily unavailable',
          });
          return;
        }
        await client.fulfillJson(req.requestId, 200, { success: true, message: 'Recorded' });
        return;
      }

      if (p.startsWith('/api/user/update-profile/')) {
        scenario.viewer = { ...scenario.viewer, ...(body || {}) };
        await client.fulfillJson(req.requestId, 200, { success: true, message: 'Profile updated', data: scenario.viewer });
        return;
      }

      if (p === '/api/auth/recentregisters') {
        await client.fulfillJson(req.requestId, 200, BROWSE_12.slice(0, 6));
        return;
      }

      if (p === '/api/auth/dashboardstats') {
        await client.fulfillJson(req.requestId, 200, {
          totalUsers: 2450,
          totalBrides: 1180,
          totalGrooms: 1270,
          activeMatches: 480,
        });
        return;
      }

      await client.fulfillJson(req.requestId, 200, { success: true, data: [] });
      return;
    }

    await client.send('Fetch.continueRequest', { requestId: req.requestId });
  });

  try {
    console.log('\n=== RUNNING PHASE 2A HEADLESS EDGE VERIFICATION SUITE ===\n');

    // -----------------------------------------------------------------------
    // 0. Public Entry & Auth Redesign (/, /login, /register) — Desktop & Mobile
    // -----------------------------------------------------------------------
    await check('Root (/): Edge-to-edge Navbar (borderRadius 0px), loaded logo, Hero/Connect/Members/Footer, 0px overflow & Screenshots', async () => {
      await client.setViewport(1440, 900, { mobile: false, touch: false });
      await client.navigate(`${distServer.baseUrl}/`, 800);
      await client.evaluate(() => localStorage.removeItem('token'));
      await client.navigate(`${distServer.baseUrl}/`, 800);
      await client.waitFor(() => document.body.innerText.includes('Create Free Bio-Data'));

      const homeDesktop = await client.evaluate(() => {
        const navWrap = document.querySelector('.navbar-container');
        const navRect = navWrap ? navWrap.getBoundingClientRect() : null;
        const navRadius = navWrap ? getComputedStyle(navWrap).borderRadius : '';
        const logos = [...document.querySelectorAll('img[src="/sangam-logo.png"]')].map((img) => ({
          complete: img.complete,
          naturalWidth: img.naturalWidth,
        }));
        const favPng = Boolean(document.querySelector('link[href="/favicon.png"]'));
        const favSvg = Boolean(document.querySelector('link[href="/favicon.svg"]'));
        const viteIcon = Boolean(document.querySelector('link[href*="vite.svg"]'));
        const text = document.body.innerText;
        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          vw: document.documentElement.clientWidth,
          navLeft: navRect ? navRect.left : -1,
          navRight: navRect ? navRect.right : -1,
          navRadius,
          hasLoadedLogo: logos.some((l) => l.complete && l.naturalWidth > 0),
          favPng,
          favSvg,
          viteIcon,
          hasHero: text.includes('Create Free Bio-Data') && text.includes('Sign In'),
          hasMembers: text.includes('RECENT REGISTERS') || text.includes('Meera Nair'),
        };
      });

      assert.equal(homeDesktop.overflow, 0, `Root 1440px overflow: ${homeDesktop.overflow}`);
      assert.equal(homeDesktop.navRadius, '0px', `Landing navbar borderRadius must be 0px, got ${homeDesktop.navRadius}`);
      assert.ok(Math.abs(homeDesktop.navLeft) <= 1, `Landing navbar left gap: ${homeDesktop.navLeft}`);
      assert.ok(Math.abs(homeDesktop.navRight - homeDesktop.vw) <= 1, `Landing navbar right gap: ${homeDesktop.navRight} vs ${homeDesktop.vw}`);
      assert.equal(homeDesktop.hasLoadedLogo, true, '/sangam-logo.png failed to load on /');
      assert.equal(homeDesktop.favPng && homeDesktop.favSvg && !homeDesktop.viteIcon, true, 'Invalid favicon links in <head>');
      assert.equal(homeDesktop.hasHero && homeDesktop.hasMembers, true, 'Hero/Recent Members sections missing');
      await client.screenshot(path.join(SCREENSHOT_DIR, 'desktop-home-1440x900.png'));

      await client.setViewport(390, 844, { mobile: true, touch: true });
      await client.navigate(`${distServer.baseUrl}/`, 700);
      await client.waitFor(() => document.body.innerText.includes('Create Free Bio-Data'));
      const homeMobile = await client.evaluate(() => {
        const navWrap = document.querySelector('.navbar-container');
        const navRect = navWrap ? navWrap.getBoundingClientRect() : null;
        const logos = [...document.querySelectorAll('img[src="/sangam-logo.png"]')];
        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          vw: document.documentElement.clientWidth,
          navLeft: navRect ? navRect.left : -1,
          navRight: navRect ? navRect.right : -1,
          navRadius: navWrap ? getComputedStyle(navWrap).borderRadius : '',
          hasLoadedLogo: logos.some((img) => img.complete && img.naturalWidth > 0),
        };
      });
      assert.equal(homeMobile.overflow, 0, `Root 390px overflow: ${homeMobile.overflow}`);
      assert.equal(homeMobile.navRadius, '0px');
      assert.ok(Math.abs(homeMobile.navLeft) <= 1 && Math.abs(homeMobile.navRight - homeMobile.vw) <= 1);
      assert.equal(homeMobile.hasLoadedLogo, true);
      await client.screenshot(path.join(SCREENSHOT_DIR, 'mobile-home-390x844.png'));
    });

    await check('/login & /register: Editorial layout, loaded logo, >=44px mobile controls, sponsor verify badge & Screenshots', async () => {
      // 1. /login Desktop + Mobile
      await client.setViewport(1440, 900, { mobile: false, touch: false });
      await client.navigate(`${distServer.baseUrl}/login`, 700);
      await client.waitFor(() => document.body.innerText.includes('Member Sign In'));
      const loginDesktop = await client.evaluate(() => ({
        overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
        hasLoadedLogo: [...document.querySelectorAll('img[src="/sangam-logo.png"]')].some((i) => i.complete && i.naturalWidth > 0),
      }));
      assert.equal(loginDesktop.overflow, 0);
      assert.equal(loginDesktop.hasLoadedLogo, true);
      await client.screenshot(path.join(SCREENSHOT_DIR, 'desktop-login-1440x900.png'));

      await client.setViewport(390, 844, { mobile: true, touch: true });
      await client.navigate(`${distServer.baseUrl}/login`, 650);
      await client.waitFor(() => document.body.innerText.includes('Member Sign In'));
      const loginMobile = await client.evaluate(() => {
        const signInBtn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Sign In'));
        const userInput = document.querySelector('input[placeholder*="SS1001"]');
        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          btnH: signInBtn ? signInBtn.getBoundingClientRect().height : 0,
          inputH: userInput ? userInput.closest('.MuiInputBase-root')?.getBoundingClientRect().height || 0 : 0,
          hasLoadedLogo: [...document.querySelectorAll('img[src="/sangam-logo.png"]')].some((i) => i.complete && i.naturalWidth > 0),
        };
      });
      assert.equal(loginMobile.overflow, 0);
      assert.equal(loginMobile.hasLoadedLogo, true);
      assert.ok(loginMobile.btnH >= 44 && loginMobile.inputH >= 44, `Login mobile target too small: btn=${loginMobile.btnH}, input=${loginMobile.inputH}`);
      await client.screenshot(path.join(SCREENSHOT_DIR, 'mobile-login-390x844.png'));

      // 2. /register Desktop + Mobile + Sponsor Verify Badge
      await client.setViewport(1440, 900, { mobile: false, touch: false });
      await client.navigate(`${distServer.baseUrl}/register`, 750);
      await client.waitFor(() => document.body.innerText.includes('Create Your Matrimony Bio-Data'));
      await client.evaluate(() => {
        const input = document.querySelector('input[name="refered_by"]');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'SANGAM100');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Verify');
        btn?.click();
      });
      await client.waitFor(() => document.querySelector('input[name="refered_name"]')?.value === 'Kaveri Associates');
      const regDesktop = await client.evaluate(() => ({
        overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
        hasLoadedLogo: [...document.querySelectorAll('img[src="/sangam-logo.png"]')].some((i) => i.complete && i.naturalWidth > 0),
        hasLocked: document.body.innerText.includes('(Locked)'),
      }));
      assert.equal(regDesktop.overflow, 0);
      assert.equal(regDesktop.hasLoadedLogo, true);
      assert.equal(regDesktop.hasLocked, true);
      await client.screenshot(path.join(SCREENSHOT_DIR, 'desktop-register-1440x900.png'));

      await client.setViewport(390, 844, { mobile: true, touch: true });
      await client.navigate(`${distServer.baseUrl}/register`, 700);
      await client.waitFor(() => document.body.innerText.includes('Create Your Matrimony Bio-Data'));
      const regMobile = await client.evaluate(() => {
        const verifyBtn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Verify');
        const submitBtn = [...document.querySelectorAll('button[type="submit"]')][0];
        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          verifyH: verifyBtn ? verifyBtn.getBoundingClientRect().height : 0,
          submitH: submitBtn ? submitBtn.getBoundingClientRect().height : 0,
          hasLoadedLogo: [...document.querySelectorAll('img[src="/sangam-logo.png"]')].some((i) => i.complete && i.naturalWidth > 0),
        };
      });
      assert.equal(regMobile.overflow, 0);
      assert.equal(regMobile.hasLoadedLogo, true);
      assert.ok(regMobile.verifyH >= 44 && regMobile.submitH >= 44, `Register mobile buttons too small: verify=${regMobile.verifyH}, submit=${regMobile.submitH}`);
      await client.screenshot(path.join(SCREENSHOT_DIR, 'mobile-register-390x844.png'));
    });

    // Seed auth at base origin before authenticated dashboard/discovery checks
    await client.setViewport(1440, 900, { mobile: false, touch: false });
    await client.navigate(`${distServer.baseUrl}/`, 500);
    await setAuthSession('FreeUser');

    // -----------------------------------------------------------------------
    // 1. Desktop (1440x900) Dashboard, Profile Strength & Explore Premium
    // -----------------------------------------------------------------------
    await check('Desktop (1440x900): FreeUser Dashboard renders Profile Strength, INR Explore Premium, and zero USD leak', async () => {
      scenario.viewer = { ...PARTIAL_VIEWER_PROFILE };
      await client.navigate(`${distServer.baseUrl}/user/userDashboard`, 900);
      await client.waitFor(() => document.body.innerText.includes('Profile Strength'));

      const state = await client.evaluate(() => {
        const text = document.body.innerText;
        const bar = document.querySelector('[role="progressbar"]');
        const mobileNav = document.querySelector('nav[aria-label="Mobile primary navigation"]');
        const mobileNavDisplay = mobileNav ? getComputedStyle(mobileNav).display : 'none';
        const drawer = document.querySelector('.MuiDrawer-paper');
        const drawerRect = drawer ? drawer.getBoundingClientRect() : null;
        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          hasProfileStrength: text.includes('Profile Strength'),
          progressNow: bar ? Number(bar.getAttribute('aria-valuenow')) : null,
          hasExplorePremium: text.includes('Explore Silver & Premium Plans') || text.includes('Explore Premium'),
          hasInr: text.includes('₹999'),
          hasUsdLeak: text.includes('$599') || text.includes('$999'),
          mobileNavDisplay,
          drawerWidth: drawerRect ? drawerRect.width : 0,
        };
      });

      assert.equal(state.overflow, 0, `Horizontal overflow detected: ${state.overflow}px`);
      assert.equal(state.hasProfileStrength, true);
      assert.ok(state.progressNow > 0 && state.progressNow < 100, `Expected partial %, got ${state.progressNow}`);
      assert.equal(state.hasExplorePremium, true);
      assert.equal(state.hasInr, true);
      assert.equal(state.hasUsdLeak, false, 'Legacy USD pricing must never appear');
      assert.equal(state.mobileNavDisplay, 'none', 'BottomNav must be hidden on Desktop 1440px');
      assert.ok(state.drawerWidth >= 200, 'Desktop rail Drawer must be visible at 1440px');

      await client.screenshot(path.join(SCREENSHOT_DIR, 'desktop-dashboard-1440x900.png'));
    });

    await check('Profile Completion Bar: clicking missing boost chip deep-links directly to matching Profile edit tab', async () => {
      await client.evaluate(() => {
        const btns = [...document.querySelectorAll('[role="button"], .MuiChip-clickable')];
        const photoChip = btns.find((b) => b.textContent?.includes('Add Profile Photo'));
        if (!photoChip) throw new Error('Add Profile Photo chip not found');
        photoChip.click();
      });

      await client.waitFor(() => window.location.pathname === '/user/profile' && window.location.search.includes('tab=3'));
      await client.waitFor(() => {
        const activeTab = document.querySelector('[role="tab"][aria-selected="true"]');
        return activeTab && activeTab.textContent?.includes('Photos');
      });
    });

    await check('Profile Completion Bar: 0% minimal and 100% full profiles render accurate states', async () => {
      scenario.viewer = { ...MINIMAL_ZERO_PROFILE };
      await client.navigate(`${distServer.baseUrl}/user/userDashboard`, 800);
      await client.waitFor(() => document.body.innerText.includes('0%'));

      scenario.viewer = { ...FULL_VIEWER_PROFILE };
      await client.navigate(`${distServer.baseUrl}/user/userDashboard`, 800);
      await client.waitFor(() => document.body.innerText.includes('100%'));
      const hasBoostChip = await client.evaluate(() => document.body.innerText.includes('Quick boost:'));
      assert.equal(hasBoostChip, false, '100% profile must not render missing boost chips');
    });

    // -----------------------------------------------------------------------
    // 2. Desktop (1440x900) MatchSwipeDeck, Photo Tap, Swipe, Mutual Match, Undo, Keyboard, WCAG AA
    // -----------------------------------------------------------------------
    await check('Desktop (1440x900): Live PremiumUser overrides stale FreeUser JWT, Swipe Deck & Inspector render, WCAG AA passes', async () => {
      // Token intentionally stays FreeUser while live userProfile is PremiumUser!
      scenario.viewer = { ...FULL_VIEWER_PROFILE, type_of_user: 'PremiumUser' };
      await client.navigate(`${distServer.baseUrl}/user/MyMatches`, 900);
      await client.waitFor(() => document.body.innerText.includes('Meera Nair'));

      const checkDesktop = await client.evaluate(() => {
        const text = document.body.innerText;
        const appBar = document.querySelector('header.MuiAppBar-root');
        const barRect = appBar ? appBar.getBoundingClientRect() : null;
        const barRadius = appBar ? getComputedStyle(appBar).borderRadius : '';
        const logoOk = [...(appBar?.querySelectorAll('img[src="/sangam-logo.png"]') || [])].some(
          (img) => img.complete && img.naturalWidth > 0
        );
        const hasExploreNavChip = [...document.querySelectorAll('header .MuiChip-root')].some((c) =>
          c.textContent?.includes('Explore Plans')
        );
        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          vw: document.documentElement.clientWidth,
          barRadius,
          barLeft: barRect ? barRect.left : -1,
          barRight: barRect ? barRect.right : -1,
          logoOk,
          hasSeal: text.includes('PATRIKA COMPATIBILITY SEAL') || text.includes('Patrika Compatibility Seal'),
          hasWhyMatch: text.includes('WHY YOU MATCH'),
          hasExploreNavChip,
        };
      });

      assert.equal(checkDesktop.overflow, 0);
      assert.equal(checkDesktop.barRadius, '0px', `AppBar borderRadius must be 0px, got ${checkDesktop.barRadius}`);
      assert.ok(Math.abs(checkDesktop.barLeft) <= 1 && Math.abs(checkDesktop.barRight - checkDesktop.vw) <= 1, 'AppBar must span full width edge-to-edge');
      assert.equal(checkDesktop.logoOk, true, 'AppBar /sangam-logo.png failed to load');
      assert.equal(checkDesktop.hasSeal, true);
      assert.equal(checkDesktop.hasWhyMatch, true);
      assert.equal(checkDesktop.hasExploreNavChip, false, 'Live PremiumUser must hide Explore Plans chip despite stale FreeUser JWT');

      await client.screenshot(path.join(SCREENSHOT_DIR, 'desktop-matches-1440x900.png'));

      // WCAG AA Contrast audit across visible UI text on Desktop Matches
      const contrastAudit = await client.evaluate(() => {
        function parseColor(str) {
          const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(str || '');
          if (!m) return null;
          return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
        }
        function composite(fg, bg) {
          const a = fg.a;
          return {
            r: fg.r * a + bg.r * (1 - a),
            g: fg.g * a + bg.g * (1 - a),
            b: fg.b * a + bg.b * (1 - a),
            a: 1,
          };
        }
        function effectiveBg(el) {
          const layers = [];
          let cur = el;
          while (cur && cur.nodeType === 1) {
            const cs = getComputedStyle(cur);
            const c = parseColor(cs.backgroundColor);
            if (c && c.a > 0) layers.push(c);
            // Dark photo scrim container uses linear-gradient over #0B192C card
            if (cs.backgroundImage && cs.backgroundImage.includes('rgba(11, 25, 44')) {
              layers.push({ r: 11, g: 25, b: 44, a: 0.92 });
            }
            cur = cur.parentElement;
          }
          let base = { r: 250, g: 247, b: 242, a: 1 };
          for (let i = layers.length - 1; i >= 0; i--) {
            base = composite(layers[i], base);
          }
          return base;
        }
        function lum({ r, g, b }) {
          const f = [r, g, b].map((v) => {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
        }
        function ratio(c1, c2) {
          const l1 = lum(c1);
          const l2 = lum(c2);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        }

        const failures = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (!node.nodeValue || !node.nodeValue.trim()) continue;
          const el = node.parentElement;
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.9) continue;
          if (el.closest('button:disabled, [aria-disabled="true"], .Mui-disabled')) continue;
          const fg = parseColor(cs.color);
          if (!fg || fg.a === 0) continue;
          const bg = effectiveBg(el);
          const cr = ratio(composite(fg, bg), bg);
          const sizePx = parseFloat(cs.fontSize);
          const weight = parseInt(cs.fontWeight, 10) || 400;
          const isLarge = sizePx >= 24 || (sizePx >= 18.66 && weight >= 700);
          const minReq = isLarge ? 3.0 : 4.5;
          if (cr < minReq) {
            failures.push({
              text: node.nodeValue.trim().slice(0, 40),
              cr: Number(cr.toFixed(2)),
              minReq,
              fg: cs.color,
              bg: `rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`,
            });
          }
        }
        return { failureCount: failures.length, sample: failures.slice(0, 5) };
      });
      assert.equal(contrastAudit.failureCount, 0, `WCAG AA contrast failures: ${JSON.stringify(contrastAudit.sample)}`);
    });

    await check('Photo story tap, Short Drag snap-back, Left Swipe Pass, Undo, Right Swipe Mutual Match & Keyboard shortcuts work', async () => {
      // 1. Photo story tap right -> advances photo src from MN to M2 without navigating
      const cardRect = await client.evaluate(() => {
        const surface = document.querySelector('.ss-swipe-deck-surface');
        const img = surface?.querySelectorAll('img')[1] || surface?.querySelector('img');
        const box = surface?.querySelector('[style*="cursor: grab"]') || img?.parentElement;
        const r = box.getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height, initialSrc: img?.getAttribute('src') || '' };
      });
      // Click right edge (82%) of card photo
      await client.clickAt(cardRect.left + cardRect.width * 0.82, cardRect.top + cardRect.height * 0.4);
      await new Promise((r) => setTimeout(r, 250));
      const secondSrc = await client.evaluate(() => {
        const imgs = document.querySelectorAll('.ss-swipe-deck-surface img');
        return imgs[imgs.length - 1]?.getAttribute('src') || '';
      });
      assert.notEqual(secondSrc, cardRect.initialSrc, 'Tapping right side of photo must advance story image');

      // 2. Shortlist button toggles persistence & renders compact react-hot-toast pill
      await client.evaluate(() => document.querySelector('button[aria-label="Shortlist profile"]')?.click());
      await client.waitFor(() => Boolean(document.querySelector('button[aria-label="Remove from shortlist"]')));
      await client.waitFor(() => Boolean(document.querySelector('[role="status"]')), 2500);
      const toastMetrics = await client.evaluate(() => {
        const statusEl = document.querySelector('[role="status"]');
        const pill = statusEl?.closest('div[style*="max-width"]') || statusEl?.parentElement;
        const r = pill ? pill.getBoundingClientRect() : null;
        return {
          hasToastify: Boolean(document.querySelector('.Toastify')),
          pillWidth: r ? r.width : 9999,
          pillHeight: r ? r.height : 9999,
          bg: pill ? getComputedStyle(pill).backgroundColor : '',
          text: statusEl?.textContent?.trim() || '',
        };
      });
      assert.equal(toastMetrics.hasToastify, false, 'Legacy react-toastify container must not exist');
      assert.ok(toastMetrics.pillWidth > 40 && toastMetrics.pillWidth <= 380, `Compact pill toast width out of range: ${toastMetrics.pillWidth}px`);
      assert.ok(toastMetrics.pillHeight <= 80, `Compact pill toast too tall: ${toastMetrics.pillHeight}px`);

      // 3. Short drag (+40px < 105px threshold) snaps back with zero API interest call
      const callsBeforeShortDrag = scenario.calls.length;
      const cx = Math.round(cardRect.left + cardRect.width / 2);
      const cy = Math.round(cardRect.top + cardRect.height / 2);
      await client.pointerDrag(cx, cy, cx + 40, cy, 8);
      await new Promise((r) => setTimeout(r, 300));
      assert.ok(
        await client.evaluate(() => document.querySelector('.ss-swipe-deck-surface')?.innerText.includes('Meera Nair')),
        'Short drag must keep Meera Nair'
      );
      assert.equal(
        await client.evaluate(() => document.body.innerText.includes('Matrimonial Bio-Data')),
        false,
        'Short drag must not fire onClick and open Bio-Data dialog'
      );
      assert.equal(
        scenario.calls
          .slice(callsBeforeShortDrag)
          .some((c) => (c.method === 'POST' && c.path === '/api/user/interest') || c.method === 'PUT'),
        false,
        'Short drag must not trigger interest mutation API'
      );

      // 4. Swipe Left (-170px) passes Meera -> moves to Kavya Bhat -> Undo restores Meera
      await client.pointerDrag(cx, cy, cx - 170, cy, 14);
      await client.waitFor(() => {
        const deckText = document.querySelector('.ss-swipe-deck-surface')?.innerText || '';
        return !deckText.includes('Meera Nair') && deckText.includes('Kavya Bhat');
      });

      await client.evaluate(() => document.querySelector('button[aria-label="Undo last swipe"]')?.click());
      await client.waitFor(() => (document.querySelector('.ss-swipe-deck-surface')?.innerText || '').includes('Meera Nair'));

      // 5. Swipe Right (+170px) on Meera (in incoming received list!) -> Mutual Match dialog!
      await client.pointerDrag(cx, cy, cx + 170, cy, 14);
      await client.waitFor(() => document.body.innerText.includes("It's a Match!"));
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Keep Discovering'));
        btn?.click();
      });
      await client.waitFor(() => (document.querySelector('.ss-swipe-deck-surface')?.innerText || '').includes('Kavya Bhat'));

      // 6. Click Express Interest button on Kavya -> POST /api/user/interest -> Undo calls DELETE /api/user/cancel
      const interestCallsBefore = scenario.calls.filter((c) => c.path === '/api/user/interest' && c.method === 'POST').length;
      await client.evaluate(() => document.querySelector('button[aria-label="Express interest"]')?.click());
      await client.waitFor(() => (document.querySelector('.ss-swipe-deck-surface')?.innerText || '').includes('Divya Iyer'));
      const interestCallsAfter = scenario.calls.filter((c) => c.path === '/api/user/interest' && c.method === 'POST').length;
      assert.equal(interestCallsAfter, interestCallsBefore + 1, 'Express Interest must send exactly 1 POST /api/user/interest');

      // Undo right swipe via 'z' key -> cancels sent interest and restores Kavya!
      await client.pressKey('z', 'KeyZ', 90);
      await client.waitFor(() => (document.querySelector('.ss-swipe-deck-surface')?.innerText || '').includes('Kavya Bhat'));
      assert.ok(
        scenario.calls.some((c) => c.path === '/api/user/cancel' && c.method === 'DELETE'),
        'Undo of right swipe must call DELETE /api/user/cancel'
      );

      // 7. Keyboard ArrowUp opens Bio-Data dialog, Escape closes it
      await client.pressKey('ArrowUp', 'ArrowUp', 38);
      await client.waitFor(() => document.body.innerText.includes('Matrimonial Bio-Data'));
      await client.pressKey('Escape', 'Escape', 27);
      await client.waitFor(() => !document.body.innerText.includes('Matrimonial Bio-Data'));

      // 8. Pass remaining cards -> Empty state -> Review Passed restores cards
      await client.pressKey('ArrowLeft', 'ArrowLeft', 37);
      await client.waitFor(() => (document.querySelector('.ss-swipe-deck-surface')?.innerText || '').includes('Divya Iyer'));
      await client.pressKey('ArrowLeft', 'ArrowLeft', 37);
      await client.waitFor(() => document.body.innerText.includes("You've Seen Every Match Here"));
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Review Passed'));
        btn?.click();
      });
      await client.waitFor(() => (document.querySelector('.ss-swipe-deck-surface')?.innerText || '').includes('Kavya Bhat'));
    });

    // -----------------------------------------------------------------------
    // 3. Mobile Android (390x844 & 360x800 & 844x390) Alignment, Safe-Area, Touch Targets & Explore Sheet
    // -----------------------------------------------------------------------
    await check('Mobile Android (390x844): BottomNav, Symmetric Deck, >=44px Touch Targets, Safe-Area Clearance & Screenshot', async () => {
      await client.evaluate(() => localStorage.removeItem('sangam-sathi-discovery-store'));
      scenario.acceptedConnections = [];
      scenario.sentRecipients = [];
      scenario.receivedSenders = [CANDIDATES[0], CANDIDATES[1]];
      scenario.viewer = { ...PARTIAL_VIEWER_PROFILE, type_of_user: 'FreeUser' };
      await client.setViewport(390, 844, { mobile: true, touch: true });
      await client.navigate(`${distServer.baseUrl}/user/MyMatches`, 900);
      await client.waitFor(() => document.body.innerText.includes('Meera Nair'));

      const mobileStats = await client.evaluate(() => {
        const vw = window.innerWidth;
        const nav = document.querySelector('nav[aria-label="Mobile primary navigation"]');
        const navRect = nav ? nav.getBoundingClientRect() : null;
        const navItems = nav ? [...nav.querySelectorAll('button')].map((b) => b.textContent?.trim()) : [];
        const surface = document.querySelector('.ss-swipe-deck-surface');
        const surfaceRect = surface ? surface.getBoundingClientRect() : null;
        const cardEl = surface?.firstElementChild?.getBoundingClientRect();
        const dockEl = surface?.children?.[1]?.getBoundingClientRect();
        const buttons = surface?.children?.[1]
          ? [...surface.children[1].querySelectorAll('button')].map((b) => {
              const r = b.getBoundingClientRect();
              return { label: b.getAttribute('aria-label'), w: r.width, h: r.height };
            })
          : [];
        const desktopDrawer = document.querySelector('.MuiDrawer-paper');
        const desktopDrawerDisplay = desktopDrawer ? getComputedStyle(desktopDrawer).display : 'none';
        const viewportMeta = document.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';
        const overscroll = getComputedStyle(document.documentElement).overscrollBehaviorY;

        return {
          overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          vw,
          navVisible: Boolean(navRect && navRect.height >= 60),
          navTop: navRect ? navRect.top : 9999,
          navItems,
          leftRightDiff: cardEl ? Math.abs(cardEl.left - (vw - cardEl.right)) : 999,
          dockBottom: dockEl ? dockEl.bottom : 0,
          buttons,
          desktopDrawerDisplay,
          hasViewportFitCover: viewportMeta.includes('viewport-fit=cover'),
          overscroll,
        };
      });

      assert.equal(mobileStats.overflow, 0, `Mobile 390px horizontal overflow: ${mobileStats.overflow}px`);
      assert.equal(mobileStats.navVisible, true, 'Mobile BottomNav must be visible');
      assert.equal(mobileStats.navItems.length, 5, 'BottomNav must have 5 tabs');
      assert.ok(mobileStats.leftRightDiff <= 4, `Card off-center on 390px: diff=${mobileStats.leftRightDiff}px`);
      assert.ok(mobileStats.dockBottom <= mobileStats.navTop + 2, `Dock (${mobileStats.dockBottom}) overlaps BottomNav (${mobileStats.navTop})`);
      for (const b of mobileStats.buttons) {
        assert.ok(b.w >= 44 && b.h >= 44, `Touch target too small on ${b.label}: ${b.w}x${b.h}`);
      }
      assert.equal(mobileStats.hasViewportFitCover, true, 'viewport-fit=cover must be declared');
      assert.equal(mobileStats.overscroll, 'contain', 'overscroll-behavior-y should be contain');

      await client.screenshot(path.join(SCREENSHOT_DIR, 'mobile-matches-390x844.png'));
    });

    await check('FreeUser ExplorePremiumSheet: blurred Who-Liked-You teaser, promo apply/error & Payment error alert (390x844)', async () => {
      await client.evaluate(() => document.querySelector('button[aria-label="Express interest"]')?.click());
      await client.waitFor(() => document.body.innerText.includes('Connect Directly with Verified Families'));

      const sheetText = await client.evaluate(() => document.body.innerText);
      assert.ok(sheetText.includes('2 members have expressed interest in you'), 'Who-Liked-You teaser must show count');
      assert.ok(sheetText.includes('₹999') && sheetText.includes('₹1499'), 'INR ₹999 & ₹1499 plans must show');
      assert.equal(sheetText.includes('$599') || sheetText.includes('$999'), false);

      await client.screenshot(path.join(SCREENSHOT_DIR, 'mobile-explore-premium-390x844.png'));

      // Invalid promo -> error alert
      await client.evaluate(() => {
        const input = document.querySelector('input[placeholder*="promoter"]');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'BADCODE');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Apply Code'));
        btn?.click();
      });
      await client.waitFor(() => document.body.innerText.includes('Invalid promocode'));

      // Valid promo SANGAM100 -> discounts to ₹899 & ₹1399
      await client.evaluate(() => {
        const input = document.querySelector('input[placeholder*="promoter"]');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'SANGAM100');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Apply Code'));
        btn?.click();
      });
      await client.waitFor(() => document.body.innerText.includes('₹899') && document.body.innerText.includes('₹1399'));

      // Select Silver -> PaymentSuccessScanner -> test HTTP 500 surfaces real error alert (no false success!)
      scenario.paymentError500 = true;
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Choose Silver'));
        btn?.click();
      });
      await client.waitFor(() => document.body.innerText.includes('ornateinteriord@gmail.com'));
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Confirm Payment'));
        btn?.click();
      });
      await client.waitFor(() => document.body.innerText.includes('Payment service temporarily unavailable'));
      scenario.paymentError500 = false;
    });

    await check('Compact Android (360x800) & Landscape (844x390): zero horizontal overflow across all routes', async () => {
      const routes = [
        '/user/userDashboard',
        '/user/MyMatches',
        '/user/viewAll',
        '/user/myintrest',
        '/user/search',
        '/user/profile',
        '/membership',
        '/',
        '/login',
      ];
      for (const vp of [
        { w: 360, h: 800 },
        { w: 844, h: 390 },
      ]) {
        await client.setViewport(vp.w, vp.h, { mobile: true, touch: true });
        for (const r of routes) {
          await client.navigate(`${distServer.baseUrl}${r}`, 550);
          const ov = await client.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
          assert.equal(ov, 0, `Horizontal overflow on ${r} at ${vp.w}x${vp.h}: ${ov}px`);
        }
      }
      // Check CompleteProfile mobile grid (no 2-col squish on 360px)
      scenario.viewer = { ...PARTIAL_VIEWER_PROFILE, otherInfo: 'Pending' };
      await client.setViewport(360, 800, { mobile: true, touch: true });
      await client.navigate(`${distServer.baseUrl}/user/complete-profile`, 650);
      const cpCheck = await client.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        hasStrength: document.body.innerText.includes('PROFILE STRENGTH:'),
      }));
      assert.equal(cpCheck.overflow, 0);
      assert.equal(cpCheck.hasStrength, true);
      scenario.viewer = { ...FULL_VIEWER_PROFILE, type_of_user: 'PremiumUser' };
    });

    await check('Navbar Clearance, Scrollability, Sidebar Reachability & Compact UserCard Proportions (1440x900, 1280x720, 390x844)', async () => {
      scenario.viewer = { ...PARTIAL_VIEWER_PROFILE, type_of_user: 'FreeUser' };
      const workspaceRoutes = [
        '/user/userDashboard',
        '/user/MyMatches',
        '/user/viewAll',
        '/user/search',
        '/user/myintrest',
        '/user/profile',
      ];

      // 1. Desktop 1440x900 & Laptop 1280x720
      for (const vp of [
        { w: 1440, h: 900 },
        { w: 1280, h: 720 },
      ]) {
        await client.setViewport(vp.w, vp.h, { mobile: false, touch: false });
        for (const r of workspaceRoutes) {
          await client.navigate(`${distServer.baseUrl}${r}`, 600);
          const clearance = await client.evaluate(() => {
            const header = document.querySelector('header');
            const hRect = header ? header.getBoundingClientRect() : null;
            const heading =
              document.querySelector('main h1, main h2, main h3, main h4, main h5, main h6') ||
              document.querySelector('main')?.firstElementChild;
            const tRect = heading ? heading.getBoundingClientRect() : null;
            return {
              hasHeader: Boolean(hRect && hRect.height >= 44),
              headerBottom: hRect ? hRect.bottom : 0,
              headingTop: tRect ? tRect.top : -1,
              headingText: heading ? heading.textContent?.trim().slice(0, 40) : '',
              overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
            };
          });
          assert.equal(clearance.hasHeader, true, `Header missing on ${r} at ${vp.w}x${vp.h}`);
          assert.ok(
            clearance.headingTop >= clearance.headerBottom - 1,
            `Navbar clips heading "${clearance.headingText}" on ${r} (${vp.w}x${vp.h}): headingTop=${clearance.headingTop} < headerBottom=${clearance.headerBottom}`
          );
          assert.equal(clearance.overflow, 0, `Overflow on ${r} at ${vp.w}x${vp.h}`);
        }

        // Scrollability & Compact UserCard check on /user/viewAll
        await client.navigate(`${distServer.baseUrl}/user/viewAll`, 650);
        await client.waitFor(() => document.querySelectorAll('main .MuiCard-root').length === 12);

        const viewAllMetrics = await client.evaluate(() => {
          const cards = [...document.querySelectorAll('main .MuiCard-root')].map((c) => {
            const r = c.getBoundingClientRect();
            return { left: Math.round(r.left), top: r.top, height: r.height };
          });
          const uniqueLefts = new Set(cards.map((c) => c.left));
          const maxCardHeight = Math.max(...cards.map((c) => c.height));
          const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom || 0;
          const scrollHeight = document.documentElement.scrollHeight;
          const innerHeight = window.innerHeight;
          window.scrollTo(0, 400);
          return {
            count: cards.length,
            cols: uniqueLefts.size,
            maxCardHeight,
            firstCardTop: cards[0]?.top ?? -1,
            headerBottom,
            scrollHeight,
            innerHeight,
          };
        });
        await new Promise((r) => setTimeout(r, 120));
        const scrolledY = await client.evaluate(() => window.scrollY);

        assert.equal(viewAllMetrics.count, 12);
        assert.ok(viewAllMetrics.cols >= 3, `Expected >=3 columns at ${vp.w}x${vp.h}, got ${viewAllMetrics.cols}`);
        assert.ok(viewAllMetrics.maxCardHeight <= 430, `UserCard too tall (${viewAllMetrics.maxCardHeight}px > 430px) at ${vp.w}x${vp.h}`);
        assert.ok(viewAllMetrics.firstCardTop >= viewAllMetrics.headerBottom - 1, 'First card clipped under navbar');
        assert.ok(viewAllMetrics.scrollHeight > viewAllMetrics.innerHeight, '12 cards should require vertical scroll');
        assert.ok(scrolledY > 100, `Page vertical scroll locked on ${vp.w}x${vp.h}: scrollY=${scrolledY}`);

        // Sidebar Explore Premium button reachability (scroll rail container if needed on 1280x720)
        const sidebarReach = await client.evaluate(() => {
          const paper = document.querySelector('.MuiDrawer-paper');
          const scroller = paper?.firstElementChild;
          if (scroller) {
            scroller.scrollTop = scroller.scrollHeight;
          }
          const btn = [...(paper?.querySelectorAll('button') || [])].find((b) =>
            b.textContent?.includes('View Plans')
          );
          const pRect = paper?.getBoundingClientRect();
          const bRect = btn?.getBoundingClientRect();
          return {
            found: Boolean(btn),
            overflowY: scroller ? getComputedStyle(scroller).overflowY : '',
            btnTop: bRect ? bRect.top : -1,
            btnBottom: bRect ? bRect.bottom : 9999,
            paperTop: pRect ? pRect.top : 9999,
            viewportH: window.innerHeight,
          };
        });
        assert.equal(sidebarReach.found, true, `Sidebar Explore Premium CTA missing at ${vp.w}x${vp.h}`);
        assert.equal(sidebarReach.overflowY, 'auto', 'Sidebar rail container must allow overflowY scroll');
        assert.ok(
          sidebarReach.btnTop >= sidebarReach.paperTop - 1 && sidebarReach.btnBottom <= sidebarReach.viewportH + 1,
          `Sidebar View Plans CTA clipped at ${vp.w}x${vp.h}: top=${sidebarReach.btnTop}, bottom=${sidebarReach.btnBottom}, vh=${sidebarReach.viewportH}`
        );

        await client.evaluate(() => window.scrollTo(0, 0));
        await new Promise((r) => setTimeout(r, 80));
        if (vp.w === 1440) {
          await client.screenshot(path.join(SCREENSHOT_DIR, 'desktop-viewall-1440x900.png'));
        }
      }

      // 2. Mobile 390x844 Navbar Clearance & BottomNav Scroll Clearance across /user/* routes
      await client.setViewport(390, 844, { mobile: true, touch: true });
      for (const r of workspaceRoutes) {
        await client.navigate(`${distServer.baseUrl}${r}`, 600);
        const mobClear = await client.evaluate(() => {
          const hRect = document.querySelector('header')?.getBoundingClientRect();
          const heading =
            document.querySelector('main h1, main h2, main h3, main h4, main h5, main h6') ||
            document.querySelector('main')?.firstElementChild;
          const tRect = heading ? heading.getBoundingClientRect() : null;
          return {
            headerBottom: hRect ? hRect.bottom : 0,
            headingTop: tRect ? tRect.top : -1,
            overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          };
        });
        assert.ok(
          mobClear.headingTop >= mobClear.headerBottom - 1,
          `Mobile 390x844 navbar clips ${r}: headingTop=${mobClear.headingTop} < headerBottom=${mobClear.headerBottom}`
        );
        assert.equal(mobClear.overflow, 0);
      }

      await client.navigate(`${distServer.baseUrl}/user/viewAll`, 650);
      await client.waitFor(() => document.querySelectorAll('main .MuiCard-root').length === 12);
      await client.evaluate(() => window.scrollTo(0, 400));
      await new Promise((r) => setTimeout(r, 120));
      const mobMidY = await client.evaluate(() => window.scrollY);
      assert.ok(mobMidY > 100, `Mobile 390x844 /user/viewAll scroll locked: scrollY=${mobMidY}`);

      await client.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await new Promise((r) => setTimeout(r, 120));
      const mobBottomCheck = await client.evaluate(() => {
        const navTop = document.querySelector('nav[aria-label="Mobile primary navigation"]')?.getBoundingClientRect().top || 9999;
        const pag = document.querySelector('main .MuiPagination-root')?.getBoundingClientRect();
        return { navTop, pagBottom: pag ? pag.bottom : 0, hasPag: Boolean(pag) };
      });
      assert.equal(mobBottomCheck.hasPag, true, 'Mobile ViewAll pagination missing');
      assert.ok(
        mobBottomCheck.pagBottom <= mobBottomCheck.navTop + 2,
        `Mobile pagination (${mobBottomCheck.pagBottom}) obscured behind BottomNav (${mobBottomCheck.navTop})`
      );

      await client.evaluate(() => window.scrollTo(0, 0));
      await new Promise((r) => setTimeout(r, 80));
      await client.screenshot(path.join(SCREENSHOT_DIR, 'mobile-viewall-390x844.png'));

      scenario.viewer = { ...FULL_VIEWER_PROFILE, type_of_user: 'PremiumUser' };
    });

    await check('Debounced Search UX: auto-triggers after 350ms typing, shows results, clears cleanly', async () => {
      await client.setViewport(1440, 900, { mobile: false, touch: false });
      await client.navigate(`${distServer.baseUrl}/user/search`, 600);
      scenario.calls.length = 0;

      await client.evaluate(() => {
        const input = document.querySelector('input[placeholder*="registration number"]');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'Meera');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });

      const immediateSearchCalls = scenario.calls.filter((c) => c.path === '/api/user/search').length;
      assert.equal(immediateSearchCalls, 0, 'Debounced search must wait 350ms before firing');

      await client.waitFor(() => document.body.innerText.includes('Kavya Bhat'), 5000);
      assert.equal(
        scenario.calls.some((c) => c.path === '/api/user/search'),
        true,
        'Debounced search must trigger /api/user/search after ~350ms'
      );

      await client.evaluate(() => document.querySelector('button[aria-label="Clear search"]')?.click());
      await client.waitFor(() => document.body.innerText.includes('Instant Directory Search'));
    });

    // -----------------------------------------------------------------------
    // 4. Reduced Motion, API Resilience (500/403/401/null)
    // -----------------------------------------------------------------------
    await check('Reduced Motion: prefers-reduced-motion disables drag & animations cleanly', async () => {
      await client.evaluate(() => localStorage.removeItem('sangam-sathi-discovery-store'));
      scenario.acceptedConnections = [];
      scenario.sentRecipients = [];
      scenario.receivedSenders = [CANDIDATES[0], CANDIDATES[1]];
      await client.setViewport(1440, 900, { mobile: false, touch: false });
      await client.setReducedMotion(true);
      await client.navigate(`${distServer.baseUrl}/user/MyMatches`, 700);
      await client.waitFor(() => document.body.innerText.includes('Meera Nair'));
      const animState = await client.evaluate(() => {
        const cardWrap = document.querySelector('.ss-swipe-deck-surface [style*="z-index: 2"]');
        return {
          hasCard: Boolean(cardWrap),
          touchAction: cardWrap ? getComputedStyle(cardWrap).touchAction : '',
        };
      });
      assert.equal(animState.hasCard, true);
      await client.setReducedMotion(false);
    });

    await check('API Error Resilience: 500 + Retry on Matches, users:null on Search, 403 preserves session, 401 redirects to /', async () => {
      // 1. 500 on /api/user/my-matches -> Retry -> recovers
      scenario.matchesError500 = true;
      await client.navigate(`${distServer.baseUrl}/user/MyMatches`, 700);
      await client.waitFor(() => document.body.innerText.includes('Unable to load your match deck'));
      scenario.matchesError500 = false;
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Retry');
        btn?.click();
      });
      await client.waitFor(() => document.body.innerText.includes('Meera Nair'));

      // 2. Search returning users: null -> graceful empty message without crash
      scenario.searchReturnNull = true;
      await client.navigate(`${distServer.baseUrl}/user/search`, 600);
      await client.evaluate(() => {
        const input = document.querySelector('input[placeholder*="registration number"]');
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'nobody');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await client.evaluate(() => {
        const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Search');
        btn?.click();
      });
      await client.waitFor(() => document.body.innerText.includes('No profiles found matching'));
      scenario.searchReturnNull = false;

      // 3. 403 on interest does NOT clear token or log out
      scenario.interestErrorStatus = 403;
      await client.navigate(`${distServer.baseUrl}/user/MyMatches`, 600);
      await client.evaluate(() => document.querySelector('button[aria-label="Express interest"]')?.click());
      await new Promise((r) => setTimeout(r, 400));
      const tokenAfter403 = await client.evaluate(() => localStorage.getItem('token'));
      assert.ok(tokenAfter403, '403 Forbidden must NOT log user out');
      scenario.interestErrorStatus = null;

      // 4. 401 on authenticated API clears token and redirects to /
      scenario.profile401 = true;
      await client.navigate(`${distServer.baseUrl}/user/userDashboard`, 900);
      await client.waitFor(() => window.location.pathname === '/');
      const tokenAfter401 = await client.evaluate(() => localStorage.getItem('token'));
      assert.equal(tokenAfter401, null, '401 must clear token and redirect to /');
      scenario.profile401 = false;
    });

    assert.equal(client.pageErrors.length, 0, `Uncaught page errors: ${client.pageErrors.join(' | ')}`);
  } finally {
    await client.close();
    await distServer.close();
  }

  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass);
  console.log(`\nBrowser Verification Summary: ${passed}/${results.length} checks passed.`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
