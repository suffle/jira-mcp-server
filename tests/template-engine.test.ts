import { describe, it, expect } from "vitest";
import { TemplateEngine } from "../src/template-engine";
import type { TicketTemplateData } from "../src/template-engine";

describe("TemplateEngine", () => {
  const mockTicketData: TicketTemplateData = {
    key: "TEST-123",
    id: "10001",
    summary: "Test Issue",
    description: "This is a test description",
    status: "In Progress",
    statusCategory: "In Progress",
    assignee: "John Doe",
    assigneeEmail: "john@example.com",
    reporter: "Jane Smith",
    reporterEmail: "jane@example.com",
    created: "January 1, 2025",
    updated: "January 2, 2025",
    issueType: "Bug",
    priority: "High",
    labels: ["bug", "urgent"],
    components: ["Backend", "API"],
    fixVersions: ["1.0.0"],
    affectedVersions: ["0.9.0"],
    url: "https://jira.example.com/browse/TEST-123",
  };

  describe("processTemplate", () => {
    it("should replace simple placeholders", () => {
      const engine = new TemplateEngine();
      const template =
        "Ticket: {{ ticket.key }}, Summary: {{ ticket.summary }}";
      const result = engine.processTemplate(template, mockTicketData);
      expect(result).toBe("Ticket: TEST-123, Summary: Test Issue");
    });

    it("should handle conditionals", () => {
      const engine = new TemplateEngine();
      const template = `
{{#if ticket.assignee}}
Assignee: {{ ticket.assignee }}
{{/if}}
{{#if ticket.missingField}}
This should not appear
{{/if}}
      `.trim();
      const result = engine.processTemplate(template, mockTicketData);
      expect(result).toContain("Assignee: John Doe");
      expect(result).not.toContain("This should not appear");
    });

    it("should handle loops", () => {
      const engine = new TemplateEngine();
      const template = `
{{#if ticket.labels}}
Labels:
{{#each ticket.labels}}
- {{ this }}
{{/each}}
{{/if}}
      `.trim();
      const result = engine.processTemplate(template, mockTicketData);
      expect(result).toContain("- bug");
      expect(result).toContain("- urgent");
    });

    it("should handle empty arrays", () => {
      const engine = new TemplateEngine();
      const dataWithEmptyLabels = { ...mockTicketData, labels: [] };
      const template = `
{{#if ticket.labels}}
Labels:
{{#each ticket.labels}}
- {{ this }}
{{/each}}
{{/if}}
Other content
      `.trim();
      const result = engine.processTemplate(template, dataWithEmptyLabels);
      expect(result).not.toContain("Labels:");
      expect(result).toContain("Other content");
    });

    it("should join arrays with commas for simple placeholder", () => {
      const engine = new TemplateEngine();
      const template = "Labels: {{ ticket.labels }}";
      const result = engine.processTemplate(template, mockTicketData);
      expect(result).toBe("Labels: bug, urgent");
    });

    it("should handle date placeholders", () => {
      const engine = new TemplateEngine();
      const template = "Generated on {{ today }}";
      const result = engine.processTemplate(template, mockTicketData);
      expect(result).toMatch(/Generated on \w+ \d+, \d+/);
    });
  });

  describe("getAvailablePlaceholders", () => {
    it("should return all available placeholders", () => {
      const engine = new TemplateEngine();
      const placeholders = engine.getAvailablePlaceholders();
      expect(placeholders).toContain("ticket.key");
      expect(placeholders).toContain("ticket.summary");
      expect(placeholders).toContain("ticket.labels");
      expect(placeholders).toContain("today");
      expect(placeholders).toContain("now");
    });
  });
});
