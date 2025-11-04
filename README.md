# Jira MCP Server

An MCP (Model Context Protocol) server that fetches Jira ticket information and returns enriched prompts with powerful templating.

📚 **[Quick Start Guide](./QUICKSTART.md)** | 📖 **[Template Syntax](./TEMPLATE_SYNTAX.md)**

## Features

- 🎫 Fetch comprehensive Jira ticket data via REST API
- 📝 Powerful templating engine with conditionals and loops
- 🔧 Configurable via command-line arguments (supports variable expansion)
- 🎨 Custom prompt templates with fallback support
- 💪 TypeScript implementation with type safety
- 🔄 Access to all ticket fields: labels, components, versions, dates, etc.

## Prerequisites

- Node.js 18+
- pnpm package manager
- Jira API credentials (username and API key)

## Installation

1. Clone this repository
2. Install dependencies:
```bash
pnpm install
```

3. Build the project:
```bash
pnpm build
```

### Getting Jira API Credentials

1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Copy the token for use with `--api-key`
4. Your email address is your username for `--username`

## Usage

### Command-Line Arguments

The server accepts the following arguments:

**Required:**
- `--base-url` - Jira base URL (e.g., https://your-domain.atlassian.net)
- `--username` - Jira username/email
- `--api-key` - Jira API key

**Optional:**
- `--prompt-path` - Path to custom base prompt file (defaults to built-in prompt)

### Example

```bash
node dist/index.js \
  --base-url https://your-domain.atlassian.net \
  --username your-email@example.com \
  --api-key your-api-key-here \
  --prompt-path /path/to/custom-prompt.txt
```

## Custom Prompts

You can customize the base prompt by:

1. Creating your own prompt template file
2. Using `--prompt-path` argument to point to your file
3. Use the powerful templating syntax with conditionals and loops

📖 **See [TEMPLATE_SYNTAX.md](./TEMPLATE_SYNTAX.md) for complete documentation**

### Template Syntax

**Basic Placeholders:**
```
{{ ticket.key }}
{{ ticket.summary }}
{{ ticket.description }}
{{ ticket.status }}
{{ ticket.priority }}
{{ ticket.assignee }}
{{ ticket.reporter }}
{{ ticket.issueType }}
{{ ticket.created }}
{{ ticket.updated }}
{{ ticket.url }}
{{ today }}
{{ now }}
```

**Conditional Blocks:**
```
{{#if ticket.assignee}}
Assignee: {{ ticket.assignee }}
{{/if}}
```

**Loops (for arrays):**
```
{{#if ticket.labels}}
Labels:
{{#each ticket.labels}}
- {{ this }}
{{/each}}
{{/if}}
```

### Available Data Fields

**Simple Fields:**
- `ticket.key` - The Jira ticket key (e.g., PROJ-123)
- `ticket.id` - Internal ticket ID
- `ticket.summary` - Ticket summary/title
- `ticket.description` - Ticket description
- `ticket.status` - Current status
- `ticket.statusCategory` - Status category (To Do, In Progress, Done)
- `ticket.priority` - Priority level
- `ticket.issueType` - Type of issue (Bug, Story, Task, etc.)
- `ticket.assignee` - Assigned person name
- `ticket.assigneeEmail` - Assignee's email
- `ticket.reporter` - Reporter name
- `ticket.reporterEmail` - Reporter's email
- `ticket.created` - Creation date (formatted)
- `ticket.updated` - Last update date (formatted)
- `ticket.url` - Direct URL to ticket

**Array Fields (use with `#each`):**
- `ticket.labels` - Array of labels
- `ticket.components` - Array of components
- `ticket.fixVersions` - Array of fix versions
- `ticket.affectedVersions` - Array of affected versions

**Date Fields:**
- `today` - Current date (formatted)
- `now` - Current date and time (formatted)

### Example Templates

The project includes several example templates in the `prompts/` directory:

- **`base-prompt.txt`** - Default template with all ticket information
- **`detailed-ticket.txt`** - Markdown-formatted ticket overview
- **`full-analysis.txt`** - Comprehensive analysis template with sections

**Creating a custom template:**

```
# My Custom Ticket Analysis

Ticket {{ ticket.key }}: {{ ticket.summary }}

Current Status: {{ ticket.status }}

{{#if ticket.labels}}
This ticket has the following labels:
{{#each ticket.labels}}
- {{ this }}
{{/each}}
{{/if}}

Analysis needed for: {{ ticket.description }}
```

If the custom prompt file is not found, the server will fall back to the default prompt in `prompts/base-prompt.txt`.

## Configuring with Claude Desktop

Add this to your Claude Desktop config file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "jira": {
      "command": "node",
      "args": [
        "/absolute/path/to/jira-mcp/dist/index.js",
        "--base-url",
        "https://your-domain.atlassian.net",
        "--username",
        "your-email@example.com",
        "--api-key",
        "your-api-key-here",
        "--prompt-path",
        "/absolute/path/to/custom-prompt.txt"
      ]
    }
  }
}
```

### Using Environment Variables with Variable Expansion

You can use environment variables in your MCP config with variable expansion:

```json
{
  "mcpServers": {
    "jira": {
      "command": "node",
      "args": [
        "/absolute/path/to/jira-mcp/dist/index.js",
        "--base-url",
        "${JIRA_BASE_URL}",
        "--username",
        "${JIRA_USERNAME}",
        "--api-key",
        "${JIRA_API_KEY}",
        "--prompt-path",
        "${HOME}/prompts/jira-prompt.txt"
      ]
    }
  }
}
```

Then set your environment variables in your shell profile (~/.zshrc or ~/.bashrc):
```bash
export JIRA_BASE_URL="https://your-domain.atlassian.net"
export JIRA_USERNAME="your-email@example.com"
export JIRA_API_KEY="your-api-key-here"
```

## Tool Usage

The server exposes one tool: `get_jira_prompt`

**Parameters:**
- `ticketKey` (string, required): The Jira ticket key (e.g., "PROJ-123")

**Example:**
```
Use the get_jira_prompt tool with ticketKey "PROJ-123"
```

This will fetch the ticket data and return an enriched prompt with all the ticket information.

## Project Structure

```
jira-mcp/
├── src/
│   ├── index.ts              # Main MCP server
│   ├── jira-client.ts        # Jira API client
│   └── prompt-manager.ts     # Prompt loading and enrichment
├── prompts/
│   └── base-prompt.txt       # Default prompt template
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Development

The project uses:
- **TypeScript** for type safety
- **@modelcontextprotocol/sdk** for MCP server implementation
- **zod** for runtime schema validation
- Command-line arguments for configuration (supports variable expansion in MCP config)

## License

MIT
