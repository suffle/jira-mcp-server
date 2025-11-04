# Template Syntax Reference

This document describes the templating syntax available for Jira prompt templates.

## Basic Placeholders

Use double curly braces to insert ticket data:

```
{{ ticket.key }}
{{ ticket.summary }}
{{ ticket.description }}
```

### Available Ticket Fields

| Placeholder | Description | Example |
|-------------|-------------|---------|
| `{{ ticket.key }}` | Ticket key | PROJ-123 |
| `{{ ticket.id }}` | Internal ticket ID | 10001 |
| `{{ ticket.summary }}` | Ticket title | Fix login bug |
| `{{ ticket.description }}` | Ticket description | Users cannot log in... |
| `{{ ticket.status }}` | Current status | In Progress |
| `{{ ticket.statusCategory }}` | Status category | In Progress, Done, etc. |
| `{{ ticket.priority }}` | Priority level | High, Medium, Low |
| `{{ ticket.issueType }}` | Issue type | Bug, Story, Task |
| `{{ ticket.assignee }}` | Assignee name | John Doe |
| `{{ ticket.assigneeEmail }}` | Assignee email | john@example.com |
| `{{ ticket.reporter }}` | Reporter name | Jane Smith |
| `{{ ticket.reporterEmail }}` | Reporter email | jane@example.com |
| `{{ ticket.created }}` | Creation date | November 3, 2025 |
| `{{ ticket.updated }}` | Last update date | November 3, 2025 |
| `{{ ticket.url }}` | Direct ticket URL | https://... |

### Array Fields (use with loops)

| Placeholder | Description |
|-------------|-------------|
| `{{ ticket.labels }}` | Ticket labels as comma-separated string |
| `{{ ticket.components }}` | Components as comma-separated string |
| `{{ ticket.fixVersions }}` | Fix versions as comma-separated string |
| `{{ ticket.affectedVersions }}` | Affected versions as comma-separated string |

### Date/Time Fields

| Placeholder | Description | Example |
|-------------|-------------|---------|
| `{{ today }}` | Current date | November 3, 2025 |
| `{{ now }}` | Current date and time | November 3, 2025, 02:30 PM |

## Conditional Blocks

Show content only if a field has a value:

```
{{#if ticket.assignee}}
Assignee: {{ ticket.assignee }}
{{/if}}
```

This is useful for optional fields like assignee, labels, components, etc.

**Example:**
```
{{#if ticket.labels}}
This ticket has labels assigned.
{{/if}}
```

## Loop Blocks

Iterate over array fields:

```
{{#if ticket.labels}}
Labels:
{{#each ticket.labels}}
- {{ this }}
{{/each}}
{{/if}}
```

The `{{ this }}` keyword refers to the current item in the loop.

**Example with components:**
```
{{#if ticket.components}}
**Components:**
{{#each ticket.components}}
- {{ this }}
{{/each}}
{{/if}}
```

## Complete Example

```
# Analysis for {{ ticket.key }}

## Overview
**Summary:** {{ ticket.summary }}
**Type:** {{ ticket.issueType }}
**Status:** {{ ticket.status }}
**Priority:** {{ ticket.priority }}

## Description
{{ ticket.description }}

## Team
- Reporter: {{ ticket.reporter }}
{{#if ticket.assignee}}
- Assignee: {{ ticket.assignee }}
{{/if}}

{{#if ticket.labels}}
## Labels
{{#each ticket.labels}}
- {{ this }}
{{/each}}
{{/if}}

{{#if ticket.components}}
## Components
{{#each ticket.components}}
- {{ this }}
{{/each}}
{{/if}}

---
Generated: {{ now }}
View: {{ ticket.url }}
```

## Tips

1. **Whitespace**: The template engine preserves whitespace, so format your template as you want it to appear
2. **Conditionals**: Always wrap array loops in conditionals to avoid empty sections
3. **Comma-separated**: You can use `{{ ticket.labels }}` directly for comma-separated output, or loop for bullet points
4. **Nesting**: You can combine conditionals and loops as needed
5. **Missing fields**: Empty fields will be replaced with empty strings, not "undefined" or "null"
