# Quick Start Guide

Get up and running with the Jira MCP Server in 5 minutes.

## Step 1: Install Dependencies

```bash
cd /Users/sebastian.flor/src/projects/jira-mcp
pnpm install
pnpm build
```

## Step 2: Get Jira Credentials

1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Save your API key
4. Note your Jira base URL (e.g., `https://yourcompany.atlassian.net`)
5. Note your email address (username)

## Step 3: Set Up Environment Variables

Add to your `~/.zshrc`:

```bash
export JIRA_BASE_URL="https://yourcompany.atlassian.net"
export JIRA_USERNAME="your-email@example.com"
export JIRA_API_KEY="your-api-key-here"
```

Reload your shell:
```bash
source ~/.zshrc
```

## Step 4: Configure Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "jira": {
      "command": "node",
      "args": [
        "/Users/sebastian.flor/src/projects/jira-mcp/dist/index.js",
        "--base-url",
        "${JIRA_BASE_URL}",
        "--username",
        "${JIRA_USERNAME}",
        "--api-key",
        "${JIRA_API_KEY}"
      ]
    }
  }
}
```

## Step 5: Restart Claude Desktop

Restart Claude Desktop to load the MCP server.

## Step 6: Test It!

In Claude, try:
```
Use the get_jira_prompt tool with ticket key "PROJ-123"
```

Replace `PROJ-123` with an actual ticket from your Jira instance.

## Custom Templates (Optional)

Want a custom prompt format?

1. Create a template file (see `prompts/` for examples)
2. Add `--prompt-path` to your config:

```json
{
  "mcpServers": {
    "jira": {
      "command": "node",
      "args": [
        "/Users/sebastian.flor/src/projects/jira-mcp/dist/index.js",
        "--base-url",
        "${JIRA_BASE_URL}",
        "--username",
        "${JIRA_USERNAME}",
        "--api-key",
        "${JIRA_API_KEY}",
        "--prompt-path",
        "/path/to/your/custom-template.txt"
      ]
    }
  }
}
```

See [TEMPLATE_SYNTAX.md](./TEMPLATE_SYNTAX.md) for template documentation.

## Troubleshooting

### Server not appearing in Claude
- Check your config file syntax (valid JSON)
- Restart Claude Desktop completely
- Check the path to `index.js` is correct

### Authentication errors
- Verify your API key is correct
- Check your username (email) is correct
- Ensure your Jira base URL doesn't have a trailing slash

### Template not loading
- Use absolute paths for custom templates
- Check file exists and is readable
- Server will fall back to default if custom template fails

## Next Steps

- Read [README.md](./README.md) for full documentation
- Check [TEMPLATE_SYNTAX.md](./TEMPLATE_SYNTAX.md) for template features
- Explore example templates in `prompts/` directory
