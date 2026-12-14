"use strict";

/**
 * Cloudflare Workers-compatible iconv-lite shim.
 * iconv-lite@0.4.24 disables ./lib/streams in its package.json "browser" field while
 * checking process.versions.node at load time, causing Express/body-parser startup crashes.
 * This shim loads the same pure-JS codecs from iconv-lite without the broken browser-field stub.
 */
const { Buffer } = require("buffer");
const { Transform } = require("stream");
const bomHandling = require("iconv-lite/lib/bom-handling");

const iconv = module.exports;

iconv.encodings = null;
iconv.defaultCharUnicode = "";
iconv.defaultCharSingleByte = "?";

iconv.encode = function encode(str, encoding, options) {
  str = "" + (str || "");
  const encoder = iconv.getEncoder(encoding, options);
  const res = encoder.write(str);
  const trail = encoder.end();
  return trail && trail.length > 0 ? Buffer.concat([res, trail]) : res;
};

iconv.decode = function decode(buf, encoding, options) {
  if (typeof buf === "string") {
    buf = Buffer.from("" + (buf || ""), "binary");
  }
  const decoder = iconv.getDecoder(encoding, options);
  const res = decoder.write(buf);
  const trail = decoder.end();
  return trail ? res + trail : res;
};

iconv.encodingExists = function encodingExists(enc) {
  try {
    iconv.getCodec(enc);
    return true;
  } catch {
    return false;
  }
};

iconv.toEncoding = iconv.encode;
iconv.fromEncoding = iconv.decode;

iconv._codecDataCache = {};
iconv.getCodec = function getCodec(encoding) {
  if (!iconv.encodings) {
    iconv.encodings = require("iconv-lite/encodings");
  }

  let enc = iconv._canonicalizeEncoding(encoding);
  const codecOptions = {};
  while (true) {
    let codec = iconv._codecDataCache[enc];
    if (codec) return codec;

    const codecDef = iconv.encodings[enc];
    switch (typeof codecDef) {
      case "string":
        enc = codecDef;
        break;
      case "object":
        for (const key in codecDef) {
          codecOptions[key] = codecDef[key];
        }
        if (!codecOptions.encodingName) {
          codecOptions.encodingName = enc;
        }
        enc = codecDef.type;
        break;
      case "function":
        if (!codecOptions.encodingName) {
          codecOptions.encodingName = enc;
        }
        codec = new codecDef(codecOptions, iconv);
        iconv._codecDataCache[codecOptions.encodingName] = codec;
        return codec;
      default:
        throw new Error("Encoding not recognized: '" + encoding + "' (searched as: '" + enc + "')");
    }
  }
};

iconv._canonicalizeEncoding = function (encoding) {
  return ("" + encoding).toLowerCase().replace(/:\d{4}$|[^0-9a-z]/g, "");
};

iconv.getEncoder = function getEncoder(encoding, options) {
  const codec = iconv.getCodec(encoding);
  let encoder = new codec.encoder(options, codec);
  if (codec.bomAware && options && options.addBOM) {
    encoder = new bomHandling.PrependBOM(encoder, options);
  }
  return encoder;
};

iconv.getDecoder = function getDecoder(encoding, options) {
  const codec = iconv.getCodec(encoding);
  let decoder = new codec.decoder(options, codec);
  if (codec.bomAware && !(options && options.stripBOM === false)) {
    decoder = new bomHandling.StripBOM(decoder, options);
  }
  return decoder;
};

function IconvLiteEncoderStream(conv, options = {}) {
  this.conv = conv;
  options.decodeStrings = false;
  Transform.call(this, options);
}
IconvLiteEncoderStream.prototype = Object.create(Transform.prototype, {
  constructor: { value: IconvLiteEncoderStream },
});
IconvLiteEncoderStream.prototype._transform = function (chunk, _encoding, done) {
  if (typeof chunk !== "string") {
    return done(new Error("Iconv encoding stream needs strings as its input."));
  }
  try {
    const res = this.conv.write(chunk);
    if (res && res.length) this.push(res);
    done();
  } catch (e) {
    done(e);
  }
};
IconvLiteEncoderStream.prototype._flush = function (done) {
  try {
    const res = this.conv.end();
    if (res && res.length) this.push(res);
    done();
  } catch (e) {
    done(e);
  }
};

function IconvLiteDecoderStream(conv, options = {}) {
  this.conv = conv;
  options.encoding = this.encoding = "utf8";
  Transform.call(this, options);
}
IconvLiteDecoderStream.prototype = Object.create(Transform.prototype, {
  constructor: { value: IconvLiteDecoderStream },
});
IconvLiteDecoderStream.prototype._transform = function (chunk, _encoding, done) {
  if (!Buffer.isBuffer(chunk)) {
    return done(new Error("Iconv decoding stream needs buffers as its input."));
  }
  try {
    const res = this.conv.write(chunk);
    if (res && res.length) this.push(res, this.encoding);
    done();
  } catch (e) {
    done(e);
  }
};
IconvLiteDecoderStream.prototype._flush = function (done) {
  try {
    const res = this.conv.end();
    if (res && res.length) this.push(res, this.encoding);
    done();
  } catch (e) {
    done(e);
  }
};

iconv.encodeStream = (encoding, options) =>
  new IconvLiteEncoderStream(iconv.getEncoder(encoding, options), options);
iconv.decodeStream = (encoding, options) =>
  new IconvLiteDecoderStream(iconv.getDecoder(encoding, options), options);
iconv.supportsStreams = true;
iconv.IconvLiteEncoderStream = IconvLiteEncoderStream;
iconv.IconvLiteDecoderStream = IconvLiteDecoderStream;

