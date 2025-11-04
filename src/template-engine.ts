import * as fs from "fs/promises";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface TicketTemplateData {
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
}

export class TemplateEngine {
  private templatePath: string;
  private defaultTemplatePath: string;

  constructor(templatePath?: string) {
    this.templatePath =
      templatePath || path.join(__dirname, "../prompts/base-prompt.txt");
    this.defaultTemplatePath = path.join(
      __dirname,
      "../prompts/base-prompt.txt"
    );
  }

  async loadTemplate(): Promise<string> {
    try {
      // Try to load from configured path
      const content = await fs.readFile(this.templatePath, "utf-8");
      return content;
    } catch (error) {
      // If configured path fails, try default path
      if (this.templatePath !== this.defaultTemplatePath) {
        try {
          const content = await fs.readFile(this.defaultTemplatePath, "utf-8");
          console.warn(
            `Failed to load template from ${this.templatePath}, using default`
          );
          return content;
        } catch (defaultError) {
          throw new Error(
            "Failed to load template from both configured and default paths"
          );
        }
      }
      throw new Error(`Failed to load template: ${error}`);
    }
  }

  processTemplate(
    templateContent: string,
    ticketData: TicketTemplateData
  ): string {
    try {
      let processed = templateContent;

      // Build replacements object
      const replacements: Record<string, string> = {
        "ticket.key": ticketData.key,
        "ticket.id": ticketData.id,
        "ticket.summary": ticketData.summary,
        "ticket.description": ticketData.description,
        "ticket.status": ticketData.status,
        "ticket.statusCategory": ticketData.statusCategory,
        "ticket.assignee": ticketData.assignee,
        "ticket.assigneeEmail": ticketData.assigneeEmail,
        "ticket.reporter": ticketData.reporter,
        "ticket.reporterEmail": ticketData.reporterEmail,
        "ticket.created": ticketData.created,
        "ticket.updated": ticketData.updated,
        "ticket.issueType": ticketData.issueType,
        "ticket.priority": ticketData.priority,
        "ticket.url": ticketData.url,
        "ticket.labels": ticketData.labels.join(", "),
        "ticket.components": ticketData.components.join(", "),
        "ticket.fixVersions": ticketData.fixVersions.join(", "),
        "ticket.affectedVersions": ticketData.affectedVersions.join(", "),
        today: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        now: new Date().toLocaleString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      // Replace all placeholders with {{ placeholder }} syntax
      for (const [key, value] of Object.entries(replacements)) {
        const placeholder = new RegExp(
          `{{\\s*${key.replace(".", "\\.")}\\s*}}`,
          "g"
        );
        processed = processed.replace(placeholder, value || "");
      }

      // Handle conditional sections
      processed = this.processConditionals(processed, ticketData);

      // Handle loops/iterations
      processed = this.processLoops(processed, ticketData);

      return processed;
    } catch (error) {
      throw new Error(`Failed to process template: ${error}`);
    }
  }

  private processConditionals(
    content: string,
    ticketData: TicketTemplateData
  ): string {
    // Handle {{#if ticket.assignee}} ... {{/if}} blocks
    const ifPattern = /{{#if\s+(\w+(?:\.\w+)*)}}\s*([\s\S]*?)\s*{{\/if}}/g;

    return content.replace(ifPattern, (match, condition, block) => {
      const value = this.getNestedValue(
        ticketData,
        condition.replace("ticket.", "")
      );

      // Check if value exists and is not empty
      if (value && (Array.isArray(value) ? value.length > 0 : true)) {
        return block;
      }
      return "";
    });
  }

  private processLoops(
    content: string,
    ticketData: TicketTemplateData
  ): string {
    // Handle {{#each ticket.labels}} ... {{/each}} blocks
    const eachPattern = /{{#each\s+(\w+(?:\.\w+)*)}}\n([\s\S]*?){{\/each}}/g;

    return content.replace(eachPattern, (match, arrayPath, block) => {
      const array = this.getNestedValue(
        ticketData,
        arrayPath.replace("ticket.", "")
      );

      if (!Array.isArray(array) || array.length === 0) {
        return "";
      }

      // Process each item
      const processedItems = array.map((item) => {
        // Replace {{this}} with the current item
        return block.replace(/{{\s*this\s*}}/g, String(item));
      });

      return processedItems.join("").trimEnd();
    });
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split(".").reduce((current, key) => current?.[key], obj);
  }

  getAvailablePlaceholders(): string[] {
    return [
      "ticket.key",
      "ticket.id",
      "ticket.summary",
      "ticket.description",
      "ticket.status",
      "ticket.statusCategory",
      "ticket.assignee",
      "ticket.assigneeEmail",
      "ticket.reporter",
      "ticket.reporterEmail",
      "ticket.created",
      "ticket.updated",
      "ticket.issueType",
      "ticket.priority",
      "ticket.labels",
      "ticket.components",
      "ticket.fixVersions",
      "ticket.affectedVersions",
      "ticket.url",
      "today",
      "now",
    ];
  }
}
