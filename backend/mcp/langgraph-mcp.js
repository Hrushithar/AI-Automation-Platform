import { MCPAdapter } from "@langchain/mcp-adapters";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverPath = path.join(__dirname, "server.js");

const mcpEnvKeys = [
  "AUTOMATE_MCP_SECRET", "MCP_AUTH_SECRET", "MONGODB_URI", "ENCRYPTION_KEY",
  "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI",
  "GOOGLE_API_KEY", "GEMINI_VISION_MODEL", "GROQ_API_KEY", "GROQ_MODEL",
  "INSTAGRAM_ACCESS_TOKEN", "INSTAGRAM_ACCOUNT_ID", "INSTAGRAM_GRAPH_VERSION",
];

let mcpAdapter;

function createAdapter() {
  return new MCPAdapter({
    servers: {
      automate: {
        transport: "stdio",
        command: process.execPath,
        args: [serverPath],
        cwd: path.resolve(__dirname, ".."),
        env: Object.fromEntries(
          mcpEnvKeys.filter((key) => process.env[key] !== undefined)
            .map((key) => [key, process.env[key]]),
        ),
      },
    },
  });
}

export async function getMCPTools() {
  mcpAdapter ??= createAdapter();
  const tools = await mcpAdapter.listTools();

  console.log(
    "Loaded MCP tools:",
    tools.map((tool) => tool.name)
  );

  return tools;
}

export async function closeMCPAdapter() {
  const adapter = mcpAdapter;
  mcpAdapter = undefined;
  await adapter?.close();
}
