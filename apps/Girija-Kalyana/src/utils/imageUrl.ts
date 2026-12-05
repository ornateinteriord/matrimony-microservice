const PLACEHOLDER_STRINGS = new Set(["", "null", "undefined", "none", "n/a", "na"]);

export const isEmptyImageValue = (url: unknown): boolean => {
  if (typeof url !== "string") return true;
  return PLACEHOLDER_STRINGS.has(url.trim().toLowerCase());
};

export const isValidImageKitUrl = (url: unknown): boolean => {
  if (isEmptyImageValue(url)) return false;
  const trimmed = String(url).trim();
  return /^https?:\/\/ik\.imagekit\.io\/.+/i.test(trimmed);
};

export type ImageDisplayState = "empty" | "unavailable" | "valid";

export const getImageDisplayState = (
  url: unknown,
  hasLoadError = false
): ImageDisplayState => {
  if (isEmptyImageValue(url)) return "empty";
  if (hasLoadError || !isValidImageKitUrl(url)) return "unavailable";
  return "valid";
};
