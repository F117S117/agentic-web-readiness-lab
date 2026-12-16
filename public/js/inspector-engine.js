// Pure business logic & live browser-side Open Agentic Web MVP 0.3 inspector.
// Safe to import in Node tests and bridge/bridge-actions.js (no DOM side effects).
import { LabData } from "./lab-data.js";

export class LabStore {
  constructor() {
    this.version = 0;
    this.selectedModules = [
      "manifest-discovery",
      "grounded-network",
      "site-actions",
      "byok-runtime",
    ];
    this.hostingTarget = "cloudflare";
    this.lastInspection = null;
    this.certificates = new Map([
      [
        "OAW-1001",
        {
          code: "OAW-1001",
          projectName: "Agentic Web Readiness Lab (Self-Check)",
          siteUrl: "https://agentic-web-inspector.z0960052891.workers.dev/",
          hostingTarget: "cloudflare",
          modules: [
            "manifest-discovery",
            "grounded-network",
            "site-actions",
            "byok-runtime",
            "action-bridge",
            "cruse-widgets",
          ],
          score: 100,
          status: "active",
          issuedDate: "2026-12-16",
        },
      ],
    ]);
    this.nextSeq = 1002;
  }

  getState(siteOrigin = "") {
    const selectedObjects = this.selectedModules
      .map((id) => LabData.findModule(id))
      .filter(Boolean);
    const totalEffortMinutes = selectedObjects.reduce((sum, m) => sum + m.effortMinutes, 0);
    const hosting = LabData.findHosting(this.hostingTarget) || LabData.HOSTING_TARGETS[0];
    return {
      siteName: LabData.SITE_NAME,
      specVersion: LabData.SPEC_VERSION,
      specUrl: LabData.SPEC_URL,
      siteOrigin: siteOrigin || "",
      version: this.version,
      catalog: LabData.BLUEPRINT_MODULES,
      hostingOptions: LabData.HOSTING_TARGETS,
      selectedModuleIds: [...this.selectedModules],
      totalEffortMinutes,
      hostingTarget: hosting.id,
      hostingName: hosting.name,
      headersSnippet: LabData.headersSnippetFor(hosting.id, "agentic_web_inspector"),
      lastInspection: this.lastInspection,
      activeCertificatesCount: Array.from(this.certificates.values()).filter((c) => c.status === "active").length,
      notSupported: LabData.NOT_SUPPORTED,
    };
  }

  addModule(moduleId) {
    const mod = LabData.findModule(moduleId);
    if (!mod) {
      return { ok: false, field: "moduleId", reason: `Unknown blueprint module "${moduleId}".` };
    }
    if (this.selectedModules.includes(moduleId)) {
      return {
        ok: true,
        alreadySelected: true,
        module: mod,
        version: this.version,
        selectedModuleIds: [...this.selectedModules],
      };
    }
    this.selectedModules.push(moduleId);
    this.version += 1;
    return {
      ok: true,
      alreadySelected: false,
      module: mod,
      version: this.version,
      selectedModuleIds: [...this.selectedModules],
    };
  }

  removeModule(moduleId) {
    const mod = LabData.findModule(moduleId);
    if (!mod) {
      return { ok: false, field: "moduleId", reason: `Unknown blueprint module "${moduleId}".` };
    }
    if (!this.selectedModules.includes(moduleId)) {
      return { ok: false, field: "moduleId", reason: `Module "${mod.name}" is not in the current blueprint.` };
    }
    this.selectedModules = this.selectedModules.filter((id) => id !== moduleId);
    this.version += 1;
    return {
      ok: true,
      removed: mod,
      version: this.version,
      selectedModuleIds: [...this.selectedModules],
    };
  }

  setHostingTarget(hostingId) {
    const target = LabData.findHosting(hostingId);
    if (!target) {
      return { ok: false, field: "hostingId", reason: `Unknown hosting target "${hostingId}".` };
    }
    this.hostingTarget = hostingId;
    this.version += 1;
    return {
      ok: true,
      hosting: target,
      version: this.version,
      headersSnippet: LabData.headersSnippetFor(hostingId, "agentic_web_inspector"),
    };
  }

  recordInspection(result) {
    this.lastInspection = result;
    this.version += 1;
    return this.version;
  }

  lookupCertificate(code) {
    const key = String(code || "").trim().toUpperCase();
    if (!key) {
      return { ok: false, field: "code", reason: "Provide a certificate code such as OAW-1001." };
    }
    const record = this.certificates.get(key);
    if (!record) {
      return { ok: false, field: "code", reason: `No certificate found for code "${key}".` };
    }
    return { ok: true, certificate: { ...record, modules: [...record.modules] } };
  }

  checkIssueCertificate(args) {
    const projectName = String(args?.projectName || "").trim();
    const siteUrl = String(args?.siteUrl || "").trim();
    const expectedVersion = args?.expectedVersion;

    if (!projectName || projectName.length < 2 || projectName.length > 80) {
      return { ok: false, field: "projectName", reason: "Project name must be between 2 and 80 characters." };
    }
    let parsedUrl;
    try {
      parsedUrl = new URL(siteUrl);
      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
        throw new Error("bad scheme");
      }
    } catch {
      return { ok: false, field: "siteUrl", reason: "Provide a valid http:// or https:// site URL." };
    }
    if (this.selectedModules.length === 0) {
      return {
        ok: false,
        field: "selectedModules",
        reason: "Select at least one blueprint module before issuing a readiness certificate.",
      };
    }
    if (!Number.isInteger(expectedVersion) || expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Blueprint state changed (expected version ${expectedVersion}, current version is ${this.version}). Read the current lab state and try again.`,
      };
    }
    const hosting = LabData.findHosting(this.hostingTarget) || LabData.HOSTING_TARGETS[0];
    const score =
      this.lastInspection && this.lastInspection.ok ? this.lastInspection.score : Math.min(100, this.selectedModules.length * 16 + 4);
    return {
      ok: true,
      projectName,
      siteUrl: parsedUrl.toString(),
      hostingName: hosting.name,
      hostingTarget: hosting.id,
      modules: [...this.selectedModules],
      score,
    };
  }

  issueCertificate(args) {
    const check = this.checkIssueCertificate(args);
    if (!check.ok) {
      return check;
    }
    const code = `OAW-${this.nextSeq}`;
    this.nextSeq += 1;
    const record = {
      code,
      projectName: check.projectName,
      siteUrl: check.siteUrl,
      hostingTarget: check.hostingTarget,
      modules: check.modules,
      score: check.score,
      status: "active",
      issuedDate: new Date().toISOString().slice(0, 10),
    };
    this.certificates.set(code, record);
    this.version += 1;
    return {
      ok: true,
      version: this.version,
      certificate: { ...record, modules: [...record.modules] },
    };
  }

  checkRevokeCertificate(args) {
    const key = String(args?.code || "").trim().toUpperCase();
    const expectedVersion = args?.expectedVersion;
    if (!key) {
      return { ok: false, field: "code", reason: "Provide a certificate code such as OAW-1001." };
    }
    const record = this.certificates.get(key);
    if (!record) {
      return { ok: false, field: "code", reason: `No certificate found for code "${key}".` };
    }
    if (record.status === "revoked") {
      return { ok: false, field: "code", reason: `Certificate ${key} is already revoked.` };
    }
    if (!Number.isInteger(expectedVersion) || expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Lab state changed (expected version ${expectedVersion}, current version is ${this.version}). Read the current lab state and try again.`,
      };
    }
    return {
      ok: true,
      code: key,
      projectName: record.projectName,
      siteUrl: record.siteUrl,
    };
  }

  revokeCertificate(args) {
    const check = this.checkRevokeCertificate(args);
    if (!check.ok) {
      return check;
    }
    const record = this.certificates.get(check.code);
    record.status = "revoked";
    this.version += 1;
    return {
      ok: true,
      version: this.version,
      certificate: { ...record, modules: [...record.modules] },
    };
  }
}

export class LiveInspector {
  static async fetchJsonSafe(url) {
    if (typeof fetch !== "function") {
      return { ok: false, status: 0, error: "fetch is unavailable in this environment." };
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { mode: "cors", signal: controller.signal });
      clearTimeout(timer);
      const acao = res.headers?.get?.("access-control-allow-origin") || "";
      if (!res.ok) {
        return { ok: false, status: res.status, acao, error: `HTTP ${res.status}` };
      }
      const data = await res.json();
      return { ok: true, status: res.status, acao, data };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        acao: "",
        error: String(err instanceof Error ? err.message : err),
      };
    }
  }

  static async inspectSite(rawUrl, fallbackBase = "") {
    const trimmed = String(rawUrl || "").trim();
    let baseUrl;
    try {
      if (!trimmed || trimmed === "." || trimmed === "./" || trimmed === "self") {
        if (!fallbackBase) {
          return { ok: false, field: "url", reason: "Provide a public https:// site URL to inspect." };
        }
        baseUrl = new URL("./", fallbackBase);
      } else {
        const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
        baseUrl = new URL(withScheme);
        if (!baseUrl.pathname.endsWith("/")) {
          baseUrl.pathname = `${baseUrl.pathname}/`;
        }
      }
    } catch {
      return { ok: false, field: "url", reason: `Invalid site URL "${rawUrl}".` };
    }

    const checks = [];
    let score = 0;

    // 1. HTTPS origin check (10 pts)
    const isHttps = baseUrl.protocol === "https:" || baseUrl.hostname === "localhost" || baseUrl.hostname === "127.0.0.1";
    checks.push({
      id: "https-origin",
      title: "Public HTTPS Origin",
      passed: isHttps,
      points: isHttps ? 10 : 0,
      maxPoints: 10,
      detail: isHttps ? `Origin ${baseUrl.origin} uses secure transport.` : `Insecure scheme ${baseUrl.protocol}.`,
    });
    if (isHttps) score += 10;

    // 2. agent-manifest.json (20 pts)
    const manifestUrl = new URL("agent-manifest.json", baseUrl).href;
    const manifestRes = await LiveInspector.fetchJsonSafe(manifestUrl);
    const manifest = manifestRes.ok ? manifestRes.data : null;
    const hasNetworks = Boolean(manifest && Array.isArray(manifest.networks) && manifest.networks.length > 0);
    const manifestOk = Boolean(manifestRes.ok && manifest?.brand && hasNetworks);
    checks.push({
      id: "agent-manifest",
      title: "Public agent-manifest.json",
      passed: manifestOk,
      points: manifestOk ? 20 : 0,
      maxPoints: 20,
      detail: manifestOk
        ? `Found "${manifest.brand}" with ${manifest.networks.length} network(s).`
        : `Failed fetching ${manifestUrl}: ${manifestRes.error || "missing brand or networks[]"}`,
    });
    if (manifestOk) score += 20;

    // 3. Resolved .network.json (20 pts)
    let networkOk = false;
    let networkDetail = "Skipped because agent-manifest.json was not loaded.";
    let agentCount = 0;
    let networkName = "";
    if (hasNetworks) {
      const firstNet = manifest.networks[0];
      networkName = firstNet.name || "";
      const netUrl = new URL(firstNet.hocon || `${networkName}.network.json`, baseUrl).href;
      const netRes = await LiveInspector.fetchJsonSafe(netUrl);
      if (netRes.ok && Array.isArray(netRes.data?.tools) && netRes.data.tools.length > 0) {
        agentCount = netRes.data.tools.length;
        const hasFront = netRes.data.tools.some((t) => t.name === firstNet.front_man);
        const hasModel = Boolean(netRes.data?.llm_config?.model_name);
        networkOk = hasFront && hasModel;
        networkDetail = networkOk
          ? `Resolved network "${networkName}" (${agentCount} agent(s), model ${netRes.data.llm_config.model_name}).`
          : `Network JSON loaded but missing front_man "${firstNet.front_man}" or llm_config.model_name.`;
      } else {
        networkDetail = `Could not load resolved network at ${netUrl}: ${netRes.error || "empty tools[]"}`;
      }
    }
    checks.push({
      id: "network-artifact",
      title: "Resolved .network.json Graph",
      passed: networkOk,
      points: networkOk ? 20 : 0,
      maxPoints: 20,
      detail: networkDetail,
    });
    if (networkOk) score += 20;

    // 4. links.json & agent-mcp.json (15 pts)
    const linksRes = await LiveInspector.fetchJsonSafe(new URL("links.json", baseUrl).href);
    const mcpRes = await LiveInspector.fetchJsonSafe(new URL("agent-mcp.json", baseUrl).href);
    const discoveryOk = Boolean(linksRes.ok && linksRes.data?.version === 1 && mcpRes.ok && mcpRes.data?.protocol);
    checks.push({
      id: "discovery-links",
      title: "links.json & agent-mcp.json",
      passed: discoveryOk,
      points: discoveryOk ? 15 : linksRes.ok || mcpRes.ok ? 7 : 0,
      maxPoints: 15,
      detail: discoveryOk
        ? `Both links.json (v1) and agent-mcp.json (${mcpRes.data.protocol}) are live.`
        : `links.json=${linksRes.ok ? "ok" : linksRes.error}; agent-mcp.json=${mcpRes.ok ? "ok" : mcpRes.error}`,
    });
    score += discoveryOk ? 15 : linksRes.ok || mcpRes.ok ? 7 : 0;

    // 5. .well-known/nsdeploy.json (15 pts)
    const wkRes = await LiveInspector.fetchJsonSafe(new URL(".well-known/nsdeploy.json", baseUrl).href);
    const wkOk = Boolean(wkRes.ok && Array.isArray(wkRes.data?.exports) && wkRes.data.exports.length > 0);
    checks.push({
      id: "well-known",
      title: ".well-known/nsdeploy.json Discovery",
      passed: wkOk,
      points: wkOk ? 15 : 0,
      maxPoints: 15,
      detail: wkOk
        ? `Exports ${wkRes.data.exports.length} network(s) via ${wkRes.data.protocol || "nsdeploy-link/v1"}.`
        : `Missing or invalid /.well-known/nsdeploy.json (${wkRes.error || "no exports"}).`,
    });
    if (wkOk) score += 15;

    // 6. BYOK router config (10 pts)
    const byokOk = Boolean(manifest?.llm_router?.base_url && manifest?.deployment?.direct_byok);
    checks.push({
      id: "byok-pluggable",
      title: "Pluggable BYOK LLM Router",
      passed: byokOk,
      points: byokOk ? 10 : 0,
      maxPoints: 10,
      detail: byokOk
        ? `Default router ${manifest.llm_router.base_url} with visitor BYOK enabled.`
        : "Manifest missing llm_router.base_url or deployment.direct_byok.",
    });
    if (byokOk) score += 10;

    // 7. Actions & Bridge (10 pts)
    const actionsOk = Boolean(
      manifest?.actions?.module &&
        Array.isArray(manifest?.actions?.agentTools) &&
        manifest.actions.agentTools.length > 0 &&
        manifest?.actions?.bridge
    );
    checks.push({
      id: "actions-bridge",
      title: "Grounded Actions & Peer Bridge",
      passed: actionsOk,
      points: actionsOk ? 10 : 0,
      maxPoints: 10,
      detail: actionsOk
        ? `Declares ${manifest.actions.agentTools.length} website_* tools and bridge ${manifest.actions.bridge}.`
        : "Manifest missing actions.module, actions.agentTools[], or actions.bridge.",
    });
    if (actionsOk) score += 10;

    const grade = score >= 90 ? "A+" : score >= 75 ? "A" : score >= 60 ? "B" : score >= 40 ? "C" : "Needs Work";
    return {
      ok: true,
      url: baseUrl.href,
      brand: manifest?.brand || baseUrl.hostname,
      networkName,
      agentCount,
      score,
      grade,
      stageOneReady: manifestOk && networkOk && byokOk,
      checks,
    };
  }
}
