#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  GetPromptRequestSchema,
  ListPromptsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { JiraClient } from "./jira-client.js";
import { TemplateEngine } from "./template-engine.js";
import { z } from "zod";

// Load configuration from environment variables
const config = {
  baseUrl: process.env.JIRA_BASE_URL,
  username: process.env.JIRA_USERNAME,
  apiKey: process.env.JIRA_API_KEY,
  promptPath: process.env.JIRA_PROMPT_PATH,
};

// Validate required config
if (!config.baseUrl || !config.username || !config.apiKey) {
  console.error("Missing required environment variables:");
  console.error(
    "  JIRA_BASE_URL - Jira base URL (e.g., https://your-domain.atlassian.net)"
  );
  console.error("  JIRA_USERNAME - Jira username/email");
  console.error("  JIRA_API_KEY - Jira API key");
  console.error("\nOptional:");
  console.error("  JIRA_PROMPT_PATH - Path to custom prompt template");
  process.exit(1);
}

// Initialize clients
const jiraClient = new JiraClient({
  baseUrl: config.baseUrl,
  username: config.username,
  apiKey: config.apiKey,
});

const templateEngine = new TemplateEngine(config.promptPath);

// Define the prompt argument schema
const JiraTicketArgsSchema = z.object({
  ticketKey: z.string().describe("The Jira ticket key (e.g., PROJ-123)"),
});

// Create MCP server
const server = new Server(
  {
    name: "jira-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      prompts: {},
    },
  }
);

// List available prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "jira_ticket",
        description:
          "Generate an enriched prompt from a Jira ticket that you can review and modify before using",
        arguments: [
          {
            name: "ticketKey",
            description: "The Jira ticket key (e.g., PROJ-123)",
            required: true,
          },
        ],
      },
    ],
  };
});

// Handle prompt requests
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  if (request.params.name === "jira_ticket") {
    try {
      const args = JiraTicketArgsSchema.parse(request.params.arguments);

      // Fetch Jira ticket
      const ticket = await jiraClient.getTicket(args.ticketKey);

      // Load template
      const template = await templateEngine.loadTemplate();

      // Format ticket data
      const ticketData = jiraClient.formatTicketData(ticket);

      // Process template with ticket data
      const enrichedPrompt = templateEngine.processTemplate(
        template,
        ticketData
      );

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: enrichedPrompt,
            },
          },
        ],
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to generate Jira prompt: ${errorMessage}`);
    }
  }

  throw new Error(`Unknown prompt: ${request.params.name}`);
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Jira MCP server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
