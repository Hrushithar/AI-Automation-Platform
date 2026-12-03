export function getMcpAuthSecret() {
  const secret = process.env.AUTOMATE_MCP_SECRET || process.env.MCP_AUTH_SECRET;

  if (!secret) {
    throw new Error("MCP authentication is not configured.");
  }

  return secret;
}
