export const getJwtSecret = () => {
  // JWR_SECRET is retained as a compatibility fallback for existing
  // environments that were created with the original misspelled key.
  const secret = process.env.JWT_SECRET || process.env.JWR_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing.");
  }

  return secret;
};
