import { Parser } from "extended-markdown-adf-parser";

export interface JiraTicket {
  id: string;
  key: string;
  self: string;
  fields: {
    summary: string;
    description: any;
    status: {
      name: string;
      statusCategory: {
        name: string;
      };
    };
    priority: {
      name: string;
    } | null;
    assignee: {
      displayName: string;
      emailAddress: string;
    } | null;
    reporter: {
      displayName: string;
      emailAddress: string;
    };
    created: string;
    updated: string;
    issuetype: {
      name: string;
    };
    labels: string[];
    components: Array<{ name: string }>;
    fixVersions: Array<{ name: string }>;
    versions: Array<{ name: string }>;
  };
}

export interface JiraConfig {
  baseUrl: string;
  username: string;
  apiKey: string;
}

export class JiraClient {
  private config: JiraConfig;
  private adfParser: Parser;

  constructor(config: JiraConfig) {
    this.config = config;
    this.adfParser = new Parser();
  }

  private getAuthHeader(): string {
    const credentials = Buffer.from(
      `${this.config.username}:${this.config.apiKey}`
    ).toString("base64");
    return `Basic ${credentials}`;
  }

  async getTicket(ticketKey: string): Promise<JiraTicket> {
    const url = `${this.config.baseUrl}/rest/api/3/issue/${ticketKey}`;

    const response = await fetch(url, {
      headers: {
        Authorization: this.getAuthHeader(),
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch Jira ticket ${ticketKey}: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    return data as JiraTicket;
  }

  formatTicketData(ticket: JiraTicket): {
    key: string;
    id: string;
    summary: string;
    description: string;
    status: string;
    statusCategory: string;
    assignee: string;
    assigneeEmail: string;
    reporter: string;
    reporterEmail: string;
    created: string;
    updated: string;
    issueType: string;
    priority: string;
    labels: string[];
    components: string[];
    fixVersions: string[];
    affectedVersions: string[];
    url: string;
  } {
    // Convert ADF description to markdown
    let description = "No description provided";
    if (ticket.fields.description) {
      try {
        description = this.adfParser.adfToMarkdown(ticket.fields.description);
      } catch (error) {
        // Fallback to string representation if ADF parsing fails
        description =
          typeof ticket.fields.description === "string"
            ? ticket.fields.description
            : JSON.stringify(ticket.fields.description);
      }
    }

    return {
      key: ticket.key,
      id: ticket.id,
      summary: ticket.fields.summary,
      description,
      status: ticket.fields.status.name,
      statusCategory: ticket.fields.status.statusCategory.name,
      assignee: ticket.fields.assignee?.displayName || "Unassigned",
      assigneeEmail: ticket.fields.assignee?.emailAddress || "",
      reporter: ticket.fields.reporter.displayName,
      reporterEmail: ticket.fields.reporter.emailAddress,
      created: new Date(ticket.fields.created).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      updated: new Date(ticket.fields.updated).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      issueType: ticket.fields.issuetype.name,
      priority: ticket.fields.priority?.name || "Not set",
      labels: ticket.fields.labels || [],
      components: ticket.fields.components?.map((c) => c.name) || [],
      fixVersions: ticket.fields.fixVersions?.map((v) => v.name) || [],
      affectedVersions: ticket.fields.versions?.map((v) => v.name) || [],
      url: ticket.self.replace("/rest/api/3/issue/", "/browse/"),
    };
  }
}
