// Pure static catalog data for Agentic Web Readiness Lab.
// Safe to import in both the main browser page and bridge/bridge-actions.js (no DOM usage).

export class LabData {
  static SITE_NAME = "Agentic Web Readiness Lab";
  static SPEC_VERSION = "MVP Profile 0.3 (18 Nov 2026)";
  static SPEC_URL =
    "https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md";

  static BLUEPRINT_MODULES = [
    {
      id: "manifest-discovery",
      name: "Manifest & Discovery Bundle",
      category: "Core Publication",
      specSection: "Section 2 & 3",
      effortMinutes: 15,
      required: true,
      files: [
        "agent-manifest.json",
        "links.json",
        "agent-mcp.json",
        ".well-known/nsdeploy.json",
        ".well-known/nsdeploy-agent.json",
      ],
      summary:
        "Machine-readable site index with front_man, resolved network URL, CORS headers, and discovery descriptors.",
    },
    {
      id: "grounded-network",
      name: "Grounded Multi-Agent HOCON Network",
      category: "Agent Graph",
      specSection: "Section 1 & 2",
      effortMinutes: 25,
      required: true,
      files: ["<network>.hocon", "<network>.network.json"],
      summary:
        "Data-only resolved Neuro SAN graph with zero demo_mode, explicit grounding rules, and specialist delegation.",
    },
    {
      id: "site-actions",
      name: "Grounded Site Actions & Version Guard",
      category: "Browser Execution",
      specSection: "Section 3 & 5",
      effortMinutes: 30,
      required: true,
      files: ["site-actions.js", "js/app.js"],
      summary:
        "Wraps page operations as schema-validated website_* read, reversible write, and version-guarded irreversible tools.",
    },
    {
      id: "byok-runtime",
      name: "Browser BYOK Runtime & Consent UI",
      category: "Trust Boundary",
      specSection: "Section 4 & 5",
      effortMinutes: 20,
      required: true,
      files: ["runtime/*", "site.js"],
      summary:
        "Runs the agent loop locally in the visitor's browser with Otari/OpenRouter/OpenAI/Anthropic BYOK and confirmation dialogs.",
    },
    {
      id: "action-bridge",
      name: "Cross-Site Peer Action Bridge",
      category: "Interoperability",
      specSection: "Section 3.4",
      effortMinutes: 25,
      required: false,
      files: ["bridge/action-bridge.html", "bridge/agent-manifest.json", "bridge/bridge-actions.js"],
      summary:
        "Shares safe read actions over a sandboxed origin frame so external agentic websites can query this site with consent.",
    },
    {
      id: "cruse-widgets",
      name: "CRUSE Rich Chat UI Components",
      category: "Presentation",
      specSection: "CRUSE v1",
      effortMinutes: 15,
      required: false,
      files: ["runtime/cruse.js", "runtime/cruse-render.js"],
      summary:
        "Interactive choices, structured forms, tables, and charts inside the agent chat without inline script injection.",
    },
  ];

  static HOSTING_TARGETS = [
    {
      id: "cloudflare",
      name: "Cloudflare Workers Static Assets",
      costTier: "$0/month Free Tier",
      headerFile: "public/_headers",
      notes: "Native HTTPS, global edge CDN, supports _headers for CORS and sandbox-worker CSP.",
    },
    {
      id: "netlify",
      name: "Netlify Static Hosting",
      costTier: "$0/month Free Tier",
      headerFile: "_headers",
      notes: "Drop-in static deploy with _headers at site root and automatic TLS.",
    },
    {
      id: "github_pages",
      name: "GitHub Pages",
      costTier: "$0/month Public Repo",
      headerFile: "N/A (limited custom headers)",
      notes: "Free HTTPS static hosting; serves public files with CORS on raw/standard pages, limited custom CSP headers.",
    },
    {
      id: "apache",
      name: "Apache HTTP Server",
      costTier: "Self-hosted",
      headerFile: ".htaccess",
      notes: "Uses mod_headers FilesMatch rules for discovery JSON CORS and sandbox-worker CSP.",
    },
  ];

  static SPEC_CHECKLIST = [
    {
      id: "https-origin",
      title: "Public HTTPS Origin",
      weight: 10,
      section: "Section 4",
      requirement: "Site must be served over HTTPS in production so browser-stored BYOK credentials stay isolated to one origin.",
    },
    {
      id: "agent-manifest",
      title: "Public agent-manifest.json with CORS",
      weight: 20,
      section: "Section 2.1",
      requirement: "GET /agent-manifest.json returns valid JSON with brand, networks[], llm_router, and Access-Control-Allow-Origin: *.",
    },
    {
      id: "network-artifact",
      title: "Resolved Data-Only .network.json",
      weight: 20,
      section: "Section 2.2",
      requirement: "Manifest hocon path resolves to valid JSON with tools[], front_man agent, model_name, and no unresolved substitutions.",
    },
    {
      id: "discovery-links",
      title: "links.json & agent-mcp.json Published",
      weight: 15,
      section: "Section 2.3",
      requirement: "links.json (version 1) and agent-mcp.json are reachable via public GET with CORS enabled.",
    },
    {
      id: "well-known",
      title: ".well-known/nsdeploy.json Discovery",
      weight: 15,
      section: "Section 2.4",
      requirement: "Exports network name, front_man, and protocol nsdeploy-link/v1 at /.well-known/nsdeploy.json.",
    },
    {
      id: "byok-pluggable",
      title: "Pluggable BYOK LLM Router",
      weight: 10,
      section: "Section 4.1",
      requirement: "Manifest declares llm_router with byok_router and direct_byok so visitors control inference keys.",
    },
    {
      id: "actions-bridge",
      title: "Actions & Cross-Site Bridge Declared",
      weight: 10,
      section: "Section 3.4",
      requirement: "Manifest declares actions.module, actions.agentTools[], and actions.bridge for safe site & peer execution.",
    },
  ];

  static NOT_SUPPORTED = [
    "Server-side LLM key storage or publisher-paid inference (visitors use their own BYOK key in the browser).",
    "Automated DNS edits, SSL certificate provisioning, or direct server configuration changes.",
    "Paid compliance audits, legal certification, or submitting entries to Devpost on your behalf.",
    "Bypassing CORS restrictions on private or firewalled intranets.",
  ];

  static moduleIds() {
    return LabData.BLUEPRINT_MODULES.map((m) => m.id);
  }

  static hostingIds() {
    return LabData.HOSTING_TARGETS.map((h) => h.id);
  }

  static findModule(id) {
    return LabData.BLUEPRINT_MODULES.find((m) => m.id === id) || null;
  }

  static findHosting(id) {
    return LabData.HOSTING_TARGETS.find((h) => h.id === id) || null;
  }

  static headersSnippetFor(hostingId, networkName = "my_agent_site") {
    const cleanNet = String(networkName || "my_agent_site").replace(/[^a-z0-9_-]/gi, "_");
    if (hostingId === "apache") {
      return `<IfModule mod_headers.c>
  <FilesMatch "^(agent-manifest\\.json|${cleanNet}\\.network\\.json|links\\.json|agent-mcp\\.json|nsdeploy\\.json|nsdeploy-agent\\.json)$">
    Header always set Access-Control-Allow-Origin "*"
  </FilesMatch>
  <Files "sandbox-worker.js">
    Header always set Content-Security-Policy "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'"
  </Files>
</IfModule>`;
    }
    if (hostingId === "github_pages") {
      return `# GitHub Pages serves static JSON publicly over HTTPS, but does not support custom _headers files.\n# For full sandbox-worker.js CSP and guaranteed CORS headers on all discovery artifacts,\n# deploy on Cloudflare Workers Static Assets or Netlify with a _headers file.`;
    }
    return `/agent-manifest.json
  Access-Control-Allow-Origin: *
/${cleanNet}.network.json
  Access-Control-Allow-Origin: *
/links.json
  Access-Control-Allow-Origin: *
/agent-mcp.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy.json
  Access-Control-Allow-Origin: *
/.well-known/nsdeploy-agent.json
  Access-Control-Allow-Origin: *
/runtime/sandbox-worker.js
  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`;
  }
}
