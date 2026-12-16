// Grounded website actions registered with the Open Agentic Web browser runtime.
import { App } from "./js/app.js";
import { LabData } from "./js/lab-data.js";

export function registerActions(api) {
  api.register({
    name: "get_lab_state",
    description:
      "Read the current Agentic Web Readiness Lab state: selected blueprint modules, hosting target, generated _headers snippet, last live inspection score, active certificate count, unsupported features, and state version.",
    effect: "read",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    execute: async () => App.page.getState(),
  });

  api.register({
    name: "get_spec_checklist",
    description:
      "Read the Open Agentic Web MVP Profile 0.3 readiness checklist, scoring weights, and specification section references.",
    effect: "read",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    execute: async () => App.page.getSpecChecklist(),
  });

  api.register({
    name: "inspect_agentic_site",
    description:
      "Fetch public Open Agentic Web discovery files (agent-manifest.json, .network.json, links.json, agent-mcp.json, .well-known/nsdeploy.json) from a public HTTPS site URL or \"self\" and return a 0-100 readiness score.",
    effect: "read",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Public site URL to inspect (for example https://example.com/), or \"self\" to inspect this site.",
        },
      },
      required: ["url"],
      additionalProperties: false,
    },
    execute: async (args) => App.page.inspectSite(args.url),
  });

  api.register({
    name: "add_blueprint_module",
    description:
      "Add a specification module to the visitor's active agentification blueprint. Call this only when the visitor asks to add or include a module.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {
        moduleId: {
          type: "string",
          enum: LabData.moduleIds(),
          description: "The blueprint module ID from get_lab_state.",
        },
      },
      required: ["moduleId"],
      additionalProperties: false,
    },
    execute: async (args) => App.page.addModule(args.moduleId),
  });

  api.register({
    name: "remove_blueprint_module",
    description:
      "Remove a specification module from the visitor's active agentification blueprint. Call this only when the visitor asks to remove a module.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {
        moduleId: {
          type: "string",
          enum: LabData.moduleIds(),
          description: "The blueprint module ID to remove.",
        },
      },
      required: ["moduleId"],
      additionalProperties: false,
    },
    execute: async (args) => App.page.removeModule(args.moduleId),
  });

  api.register({
    name: "set_hosting_target",
    description:
      "Switch the target static host and regenerate the CORS and sandbox-worker CSP header config. Call this only when the visitor asks to change the hosting platform.",
    effect: "write",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {
        hostingId: {
          type: "string",
          enum: LabData.hostingIds(),
          description: "Target static host ID: cloudflare, netlify, github_pages, or apache.",
        },
      },
      required: ["hostingId"],
      additionalProperties: false,
    },
    execute: async (args) => App.page.setHostingTarget(args.hostingId),
  });

  api.register({
    name: "lookup_certificate",
    description:
      "Look up an issued readiness certificate by its code (for example OAW-1001) to check its status, score, hosting target, and selected modules.",
    effect: "read",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description: "Certificate code such as OAW-1001.",
        },
      },
      required: ["code"],
      additionalProperties: false,
    },
    execute: async (args) => App.page.lookupCertificate(args.code),
  });

  api.register({
    name: "issue_certificate",
    description:
      "Issue a permanent readiness certificate record for the current blueprint and site URL. Call website_get_lab_state again in the same turn to read the current version for expectedVersion.",
    effect: "irreversible",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {
        projectName: {
          type: "string",
          description: "Short project name (2 to 80 characters).",
        },
        siteUrl: {
          type: "string",
          description: "Public http:// or https:// URL of the project being certified.",
        },
        expectedVersion: {
          type: "integer",
          description: "Current lab state version from website_get_lab_state.",
        },
      },
      required: ["projectName", "siteUrl", "expectedVersion"],
      additionalProperties: false,
    },
    execute: async (args) => App.page.issueCertificate(args),
  });

  api.register({
    name: "revoke_certificate",
    description:
      "Permanently revoke an active readiness certificate by code. Call website_get_lab_state again in the same turn to read the current version for expectedVersion.",
    effect: "irreversible",
    availability: "local-only",
    inputSchema: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description: "Active certificate code to revoke (for example OAW-1001).",
        },
        expectedVersion: {
          type: "integer",
          description: "Current lab state version from website_get_lab_state.",
        },
      },
      required: ["code", "expectedVersion"],
      additionalProperties: false,
    },
    execute: async (args) => App.page.revokeCertificate(args),
  });
}
