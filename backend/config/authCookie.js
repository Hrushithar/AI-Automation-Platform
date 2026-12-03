const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const allowedSameSiteValues = new Set(["strict", "lax", "none"]);

export const getAuthCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  const configuredSameSite = process.env.COOKIE_SAME_SITE?.toLowerCase();

  if (
    configuredSameSite &&
    !allowedSameSiteValues.has(configuredSameSite)
  ) {
    throw new Error("COOKIE_SAME_SITE must be strict, lax, or none.");
  }

  // Deployed frontends and APIs commonly live on different sites. `none`
  // permits that credentialed request, and browsers require it to be secure.
  const sameSite = configuredSameSite || (isProduction ? "none" : "lax");

  return {
    httpOnly: true,
    secure: isProduction || sameSite === "none",
    sameSite,
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE,
  };
};

export const getAuthCookieClearOptions = () => {
  const { maxAge: _maxAge, ...options } = getAuthCookieOptions();
  return options;
};
