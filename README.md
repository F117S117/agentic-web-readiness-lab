# Agentic Web Readiness Lab (`agentic_web_inspector`)

An Open Agentic Website conforming to **Open Agentic Web MVP Profile 0.3** — built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

- **Live URL:** https://agentic-web-inspector.z0960052891.workers.dev/
- **Hosting Cost:** \$0/month (Cloudflare Workers Static Assets, zero server-side LLM keys)
- **Visitor Privacy:** 100% browser-local execution with visitor-supplied BYOK (`Otari`, `OpenRouter`, `OpenAI`, `Anthropic`, `Google`)

## What It Does

1. **Live MVP Profile 0.3 Inspector:** Fetches public discovery files (`agent-manifest.json`, `<network>.network.json`, `links.json`, `agent-mcp.json`, `/.well-known/nsdeploy.json`) from any public HTTPS Open Agentic Website (or `"self"`) and scores readiness 0–100.
2. **Blueprint & Static Header Generator:** Lets developers select MVP Profile 0.3 modules (`manifest-discovery`, `grounded-network`, `site-actions`, `byok-runtime`, `action-bridge`, `cruse-widgets`) and generate exact CORS + `/runtime/sandbox-worker.js` CSP headers for Cloudflare, Netlify, GitHub Pages, or Apache.
3. **Version-Guarded Readiness Certificates:** Demonstrates reversible `write` actions vs. `expectedVersion`-protected `irreversible` actions (`issue_certificate`, `revoke_certificate`) with explicit human confirmation dialogs (`site.js`) and zero duplicated validation rules.
4. **Two-Agent Neuro SAN Network (`agentic_web_inspector.hocon`):**
   - `readiness_concierge` (front agent): configures blueprints/headers, manages certificates, and delegates live audits.
   - `compliance_auditor` (specialist agent): inspects public URLs and explains MVP Profile 0.3 weights & checks.
5. **Cross-Site Peer Action Bridge (`bridge/action-bridge.html`):** Safely shares strictly read-only public actions (`get_lab_state`, `get_spec_checklist`, `inspect_agentic_site`) with external Open Agentic Websites.

## Local Validation & Tests

```bash
# 1. Rebuild & verify official Open Agentic Web artifacts
node <agentic-web-ref>/skills/agentify-website/scripts/build_network.mjs public/agentic_web_inspector.hocon --manifest public/agent-manifest.json --check

# 2. Run all 19 Node 22 integration tests (no LLM key required)
node --test "public/tests/*.test.mjs"

# 3. Verify live deployment as a remote peer
node <agentic-web-ref>/skills/agentify-website/scripts/check_partner.mjs https://agentic-web-inspector.z0960052891.workers.dev/agentic_web_inspector
```

## License

Application code is MIT licensed. The bundled browser runtime in `public/runtime/` is Apache 2.0 (see `public/runtime/LICENSE.txt`).
