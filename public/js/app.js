// Main interactive page controller for Agentic Web Readiness Lab.
// Works standalone without any LLM key and exposes App.page for site-actions.js and site.js.
import { LabData } from "./lab-data.js";
import { LabStore, LiveInspector } from "./inspector-engine.js";

export class App {
  static page = null;

  constructor() {
    this.store = new LabStore();
    this.bindControls();
    this.renderAll();
  }

  siteBase() {
    try {
      const url = typeof document !== "undefined" && document.URL ? document.URL : "http://localhost:8080/";
      return new URL("./", url).href;
    } catch {
      return "http://localhost:8080/";
    }
  }

  siteOrigin() {
    try {
      return new URL(this.siteBase()).origin;
    } catch {
      return "";
    }
  }

  el(id) {
    return document.getElementById(id);
  }

  bindControls() {
    const inspectForm = this.el("inspect-form");
    inspectForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const input = this.el("inspect-url");
      await this.inspectSite(input.value || "self");
    });

    const inspectSelfBtn = this.el("inspect-self-btn");
    inspectSelfBtn.addEventListener("click", async () => {
      const input = this.el("inspect-url");
      input.value = this.siteBase();
      await this.inspectSite("self");
    });

    const hostingSelect = this.el("hosting-select");
    hostingSelect.replaceChildren();
    for (const target of LabData.HOSTING_TARGETS) {
      const opt = new Option(`${target.name} (${target.costTier})`, target.id);
      hostingSelect.append(opt);
    }
    hostingSelect.value = this.store.hostingTarget;
    hostingSelect.addEventListener("change", () => {
      this.setHostingTarget(hostingSelect.value);
    });

    const copyBtn = this.el("copy-headers-btn");
    copyBtn.addEventListener("click", async () => {
      const text = this.el("headers-output").textContent;
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = "Copied";
          setTimeout(() => {
            copyBtn.textContent = "Copy headers";
          }, 1500);
        } catch {
          copyBtn.textContent = "Copy failed";
        }
      }
    });

    const certForm = this.el("cert-form");
    certForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const projectInput = this.el("cert-project");
      const urlInput = this.el("cert-url");
      const result = this.issueCertificate({
        projectName: projectInput.value,
        siteUrl: urlInput.value,
        expectedVersion: this.store.version,
      });
      const statusEl = this.el("cert-status");
      if (!result.ok) {
        statusEl.textContent = result.reason;
        return;
      }
      statusEl.textContent = `Issued readiness certificate ${result.certificate.code} for ${result.certificate.projectName}.`;
      projectInput.value = "";
      urlInput.value = "";
    });

    const lookupForm = this.el("cert-lookup-form");
    lookupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const codeInput = this.el("cert-lookup-code");
      const result = this.lookupCertificate(codeInput.value);
      this.renderLookupResult(result);
    });
  }

  getState() {
    return this.store.getState(this.siteOrigin());
  }

  getSpecChecklist() {
    return {
      ok: true,
      specVersion: LabData.SPEC_VERSION,
      specUrl: LabData.SPEC_URL,
      totalWeight: LabData.SPEC_CHECKLIST.reduce((sum, item) => sum + item.weight, 0),
      checks: LabData.SPEC_CHECKLIST,
    };
  }

  async inspectSite(rawUrl) {
    const statusEl = this.el("inspect-status");
    statusEl.textContent = `Inspecting ${rawUrl || "this site"}…`;
    const result = await LiveInspector.inspectSite(rawUrl, this.siteBase());
    if (!result.ok) {
      statusEl.textContent = result.reason;
      return result;
    }
    this.store.recordInspection(result);
    statusEl.textContent = `Inspected ${result.url}: ${result.score}/100 (Grade ${result.grade}).`;
    this.renderInspection(result);
    return {
      ...result,
      version: this.store.version,
    };
  }

  addModule(moduleId) {
    const res = this.store.addModule(moduleId);
    if (res.ok) {
      this.renderBlueprint();
    }
    return res;
  }

  removeModule(moduleId) {
    const res = this.store.removeModule(moduleId);
    if (res.ok) {
      this.renderBlueprint();
    }
    return res;
  }

  setHostingTarget(hostingId) {
    const res = this.store.setHostingTarget(hostingId);
    if (res.ok) {
      this.renderBlueprint();
    }
    return res;
  }

  lookupCertificate(code) {
    const res = this.store.lookupCertificate(code);
    this.renderLookupResult(res);
    return res;
  }

  checkIssueCertificate(args) {
    return this.store.checkIssueCertificate(args);
  }

  issueCertificate(args) {
    const res = this.store.issueCertificate(args);
    if (res.ok) {
      this.renderCertificates();
      this.el("cert-status").textContent = `Issued ${res.certificate.code} for ${res.certificate.projectName}.`;
    }
    return res;
  }

  checkRevokeCertificate(args) {
    return this.store.checkRevokeCertificate(args);
  }

  revokeCertificate(args) {
    const res = this.store.revokeCertificate(args);
    if (res.ok) {
      this.renderCertificates();
      this.el("cert-status").textContent = `Revoked certificate ${res.certificate.code}.`;
    }
    return res;
  }

  renderAll() {
    this.renderSpecChecklist();
    this.renderBlueprint();
    this.renderCertificates();
  }

  renderSpecChecklist() {
    const list = this.el("spec-checklist");
    list.replaceChildren();
    for (const item of LabData.SPEC_CHECKLIST) {
      const li = document.createElement("li");
      li.className = "spec-item";
      const head = document.createElement("div");
      head.className = "spec-item-head";
      const title = document.createElement("strong");
      title.textContent = item.title;
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = `${item.weight} pts · ${item.section}`;
      head.append(title, badge);
      const desc = document.createElement("p");
      desc.textContent = item.requirement;
      li.append(head, desc);
      list.append(li);
    }
  }

  renderInspection(result) {
    const scoreEl = this.el("inspect-score");
    const summaryEl = this.el("inspect-summary");
    const checksEl = this.el("inspect-checks");
    scoreEl.textContent = `${result.score} / 100 (${result.grade})`;
    summaryEl.textContent = `${result.brand} · network "${result.networkName || "n/a"}" · ${result.agentCount} agent(s) · Stage 1 Ready: ${result.stageOneReady ? "Yes" : "No"}`;
    checksEl.replaceChildren();
    for (const check of result.checks) {
      const li = document.createElement("li");
      li.className = check.passed ? "check-row pass" : "check-row fail";
      const title = document.createElement("strong");
      title.textContent = `${check.passed ? "PASS" : "FAIL"} · ${check.title} (${check.points}/${check.maxPoints})`;
      const detail = document.createElement("span");
      detail.textContent = check.detail;
      li.append(title, detail);
      checksEl.append(li);
    }
  }

  renderBlueprint() {
    const state = this.getState();
    this.el("blueprint-count").textContent = `${state.selectedModuleIds.length} / ${LabData.BLUEPRINT_MODULES.length} modules`;
    this.el("blueprint-effort").textContent = `Est. ${state.totalEffortMinutes} min setup`;
    this.el("hosting-select").value = state.hostingTarget;
    this.el("headers-output").textContent = state.headersSnippet;

    const list = this.el("blueprint-list");
    list.replaceChildren();
    for (const mod of LabData.BLUEPRINT_MODULES) {
      const selected = state.selectedModuleIds.includes(mod.id);
      const card = document.createElement("article");
      card.className = selected ? "module-card selected" : "module-card";

      const head = document.createElement("div");
      head.className = "module-head";
      const title = document.createElement("h3");
      title.textContent = mod.name;
      const meta = document.createElement("span");
      meta.className = "badge";
      meta.textContent = `${mod.specSection} · ${mod.effortMinutes}m`;
      head.append(title, meta);

      const summary = document.createElement("p");
      summary.textContent = mod.summary;

      const files = document.createElement("code");
      files.className = "module-files";
      files.textContent = mod.files.join(", ");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = selected ? "btn-secondary" : "btn-primary";
      btn.textContent = selected ? "Remove from blueprint" : "Add to blueprint";
      btn.addEventListener("click", () => {
        if (selected) {
          this.removeModule(mod.id);
        } else {
          this.addModule(mod.id);
        }
      });

      card.append(head, summary, files, btn);
      list.append(card);
    }
  }

  renderCertificates() {
    const out = this.el("cert-output");
    out.replaceChildren();
    for (const cert of this.store.certificates.values()) {
      const item = document.createElement("li");
      item.className = cert.status === "active" ? "cert-item active" : "cert-item revoked";
      const header = document.createElement("div");
      header.className = "cert-item-head";
      const codeEl = document.createElement("strong");
      codeEl.textContent = `${cert.code} · ${cert.projectName}`;
      const statusBadge = document.createElement("span");
      statusBadge.className = "badge";
      statusBadge.textContent = `${cert.status.toUpperCase()} · ${cert.score}/100`;
      header.append(codeEl, statusBadge);

      const meta = document.createElement("p");
      meta.textContent = `${cert.siteUrl} · ${cert.hostingTarget} · ${cert.modules.length} module(s) · issued ${cert.issuedDate}`;
      item.append(header, meta);

      if (cert.status === "active") {
        const revokeBtn = document.createElement("button");
        revokeBtn.type = "button";
        revokeBtn.className = "btn-danger";
        revokeBtn.textContent = `Revoke ${cert.code}`;
        revokeBtn.addEventListener("click", () => {
          this.revokeCertificate({ code: cert.code, expectedVersion: this.store.version });
        });
        item.append(revokeBtn);
      }
      out.append(item);
    }
  }

  renderLookupResult(result) {
    const out = this.el("cert-lookup-output");
    if (!result.ok) {
      out.textContent = result.reason;
      return;
    }
    const c = result.certificate;
    out.textContent = `${c.code} (${c.status.toUpperCase()}): ${c.projectName} — ${c.siteUrl} — Score ${c.score}/100 — Hosting: ${c.hostingTarget} — Modules: ${c.modules.join(", ")}`;
  }
}

App.page = new App();
