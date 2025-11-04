import { describe, it, expect, beforeEach, vi } from "vitest";
import { JiraClient } from "../src/jira-client";

// Mock fetch globally
global.fetch = vi.fn();

describe("JiraClient", () => {
  let client: JiraClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new JiraClient({
      baseUrl: "https://test.atlassian.net",
      username: "test@example.com",
      apiKey: "test-api-key",
    });
  });

  describe("formatTicketData", () => {
    it("should format ticket data correctly", () => {
      const mockTicket = {
        id: "10001",
        key: "TEST-123",
        self: "https://test.atlassian.net/rest/api/3/issue/10001",
        fields: {
          summary: "Test Issue",
          description: { type: "doc", version: 1, content: [] },
          status: {
            name: "In Progress",
            statusCategory: { name: "In Progress" },
          },
          priority: { name: "High" },
          assignee: {
            displayName: "John Doe",
            emailAddress: "john@example.com",
          },
          reporter: {
            displayName: "Jane Smith",
            emailAddress: "jane@example.com",
          },
          created: "2025-01-01T10:00:00.000Z",
          updated: "2025-01-02T10:00:00.000Z",
          issuetype: { name: "Bug" },
          labels: ["bug", "urgent"],
          components: [{ name: "Backend" }, { name: "API" }],
          fixVersions: [{ name: "1.0.0" }],
          versions: [{ name: "0.9.0" }],
        },
      };

      const result = client.formatTicketData(mockTicket);

      expect(result.key).toBe("TEST-123");
      expect(result.id).toBe("10001");
      expect(result.summary).toBe("Test Issue");
      expect(result.status).toBe("In Progress");
      expect(result.statusCategory).toBe("In Progress");
      expect(result.priority).toBe("High");
      expect(result.assignee).toBe("John Doe");
      expect(result.assigneeEmail).toBe("john@example.com");
      expect(result.reporter).toBe("Jane Smith");
      expect(result.reporterEmail).toBe("jane@example.com");
      expect(result.issueType).toBe("Bug");
      expect(result.labels).toEqual(["bug", "urgent"]);
      expect(result.components).toEqual(["Backend", "API"]);
      expect(result.fixVersions).toEqual(["1.0.0"]);
      expect(result.affectedVersions).toEqual(["0.9.0"]);
    });

    it("should handle missing optional fields", () => {
      const mockTicket = {
        id: "10001",
        key: "TEST-123",
        self: "https://test.atlassian.net/rest/api/3/issue/10001",
        fields: {
          summary: "Test Issue",
          description: null,
          status: {
            name: "Open",
            statusCategory: { name: "To Do" },
          },
          priority: null,
          assignee: null,
          reporter: {
            displayName: "Jane Smith",
            emailAddress: "jane@example.com",
          },
          created: "2025-01-01T10:00:00.000Z",
          updated: "2025-01-02T10:00:00.000Z",
          issuetype: { name: "Task" },
          labels: [],
          components: [],
          fixVersions: [],
          versions: [],
        },
      };

      const result = client.formatTicketData(mockTicket);

      expect(result.description).toBe("No description provided");
      expect(result.priority).toBe("Not set");
      expect(result.assignee).toBe("Unassigned");
      expect(result.assigneeEmail).toBe("");
      expect(result.labels).toEqual([]);
      expect(result.components).toEqual([]);
    });

    it("should convert ADF description to markdown", () => {
      const mockTicket = {
        id: "10001",
        key: "TEST-123",
        self: "https://test.atlassian.net/rest/api/3/issue/10001",
        fields: {
          summary: "Test Issue",
          description: {
            type: "doc",
            version: 1,
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: "This is a test description with ",
                  },
                  {
                    type: "text",
                    text: "bold text",
                    marks: [{ type: "strong" }],
                  },
                ],
              },
            ],
          },
          status: {
            name: "Open",
            statusCategory: { name: "To Do" },
          },
          priority: { name: "Medium" },
          assignee: null,
          reporter: {
            displayName: "Test User",
            emailAddress: "test@example.com",
          },
          created: "2025-01-01T10:00:00.000Z",
          updated: "2025-01-02T10:00:00.000Z",
          issuetype: { name: "Task" },
          labels: [],
          components: [],
          fixVersions: [],
          versions: [],
        },
      };

      const result = client.formatTicketData(mockTicket);

      // The ADF parser should convert this to markdown
      expect(result.description).toContain("This is a test description");
      expect(result.description).toContain("bold");
    });
  });
});
