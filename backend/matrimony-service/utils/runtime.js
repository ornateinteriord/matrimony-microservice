/**
 * Runtime detection utilities for distinguishing Cloudflare Workers from Node.js.
 */

const isCloudflareWorker = () => {
  if (typeof globalThis.WebSocketPair !== 'undefined') {
    return true;
  }
  if (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers') {
    return true;
  }
  return false;
};

module.exports = { isCloudflareWorker };
