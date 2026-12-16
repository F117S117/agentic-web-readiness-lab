// Cross-site peer action bridge. Runs inside a hidden frame with no page DOM.
// Shares ONLY strictly public read-only inspection & checklist actions.
import { LabData } from "../js/lab-data.js";
import { LabStore, LiveInspector } from "../js/inspector-engine.js";

const bridgeStore = new LabStore();

export function registerActions(api) {
  api.register({
    name: "get_lab_state",
    description:
      "Read public catalog information from Agentic Web Readiness Lab: blueprint modules, hosting targets, and spec version.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    execute: async () => bridgeStore.getState(""),
  });

  api.register({
    name: "get_spec_checklist",
    description:
      "Read the Open Agentic Web MVP Profile 0.3 readiness checklist and scoring weights.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    execute: async () => ({
      ok: true,
      specVersion: LabData.SPEC_VERSION,
      specUrl: LabData.SPEC_URL,
      totalWeight: LabData.SPEC_CHECKLIST.reduce((sum, item) => sum + item.weight, 0),
      checks: LabData.SPEC_CHECKLIST,
    }),
  });

  api.register({
    name: "inspect_agentic_site",
    description:
      "Inspect a public Open Agentic Web site URL by fetching its public discovery files and scoring MVP Profile 0.3 readiness (0-100).",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Public HTTPS site URL to inspect.",
        },
      },
      required: ["url"],
      additionalProperties: false,
    },
    execute: async (args) => LiveInspector.inspectSite(args.url, ""),
  });
}
