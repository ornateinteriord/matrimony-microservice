const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateEmailFormat = (value: string): string | null => {
  const email = (value || "").trim();
  if (!email) {
    return "Please enter your email";
  }
  if (!EMAIL_REGEX.test(email)) {
    return "Please enter a valid email address";
  }
  return null;
};

export const validateLoginIdentifier = (value: string): string | null => {
  const trimmed = (value || "").trim();
  if (!trimmed) {
    return "Please enter both username and password";
  }
  if (trimmed.includes("@")) {
    return validateEmailFormat(trimmed);
  }
  return null;
};
