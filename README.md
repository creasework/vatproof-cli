# vatproof-cli

Zero-dependency Node.js CLI for **deterministic EU/FR B2B KYB & E-Invoicing pre-validation** via [VatProof](https://vatproof.creasework.com) (Creasework) — zero third-party LLM/AI API calls, processed on Creasework's dedicated server (**OVHcloud Canada**).

> **Scope note:** VatProof is a deterministic pre-validation & KYB check tool — it is **NOT** a certified French PDP (Plateforme de Dématérialisation Partenaire / Plateforme Agréée). EU VIES lookup is offered as a free pass-through technical check; paid plans cover high-volume French INSEE SIRET/SIREN, offline Mod-97 TVA computation, ISO 13616 IBAN/BIC, Zero-XXE Factur-X EN 16931 XML, Batch Workspace exports, and optional RFC 3161 technical proofs.

- **French INSEE** `recherche-entreprises.api.gouv.fr` SIRET/SIREN lookup + offline `(12 + 3 * (SIREN % 97)) % 97` TVA intracom formula
- **ISO 13616 IBAN Mod-97** + SEPA country length + **ISO 9362 BIC/SWIFT** check
- **Factur-X / ZUGFeRD / EN 16931** (CII & UBL) XML structural & arithmetic validation (zero DTD/XXE)
- **EU VIES VAT** free pass-through technical check (with explicit `valid: null` / `MS_UNAVAILABLE` fallback handling)
- **Unified KYB Compliance Scorecard** + optional **RFC 3161 timestamp proof** (`freetsa.org` — *technical independent timestamp, not a notary, bailiff, or eIDAS-qualified timestamp*)

## Quick Start

```bash
# 1. Mint a free API key (25 checks/mo, no signup)
node vatproof.js free-key
export VATPROOF_API_KEY="YOUR_KEY"

# 2. Validate an EU VAT number (free pass-through check)
node vatproof.js vat FR23334175221

# 3. Look up a French company by SIRET or SIREN
node vatproof.js siret 33417522101010

# 4. Validate IBAN Mod-97 + BIC
node vatproof.js iban FR7630006000011234567890189 --bic AGRIFRPP

# 5. Validate a Factur-X / EN 16931 XML invoice
node vatproof.js facturx ./invoice.xml

# 6. Run an all-in-one KYB check with RFC 3161 technical proof (Pro/Agency)
node vatproof.js kyb --vat FR23334175221 --siret 33417522101010 --iban FR7630006000011234567890189 --rfc3161
```

*(Or link globally with `npm link` to run `vatproof ...` directly.)*

## Remote MCP Server (7 Tools) & France 2026 Readiness Bundle

- **Remote MCP (7 tools, `X-API-Key`/Bearer + `get_free_key`):** `https://vatproof.creasework.com/mcp` ([setup guide](https://vatproof.creasework.com/mcp-server))
- **Interactive France 2026 Readiness Bundle (SIRET + IBAN + Factur-X + balanced 18-col FEC):** `https://vatproof.creasework.com/france-2026-readiness`
- **VIES Error Codes & Retry Guide:** `https://vatproof.creasework.com/vies-error-codes`

## Pricing (EUR — `FOUNDING20` -20% × 3 mo Auto-Applied · Annual = 2 Months Free)

| Plan | Founding (`× 3 mo`) | Regular Monthly | Annual | Included / mo |
| :--- | ---: | ---: | ---: | :--- |
| **Free** | €0 | €0 | €0 | **25 checks** (no signup) |
| **Solo** | **€7.20/mo** | €9/mo | €90/yr | **250 checks** (SIRET/SIREN, IBAN/BIC, Factur-X EN 16931) |
| **Starter** | **€31.20/mo** | €39/mo | €390/yr | **1,000 checks** |
| **Pro** | **€79.20/mo** | €99/mo | €990/yr | **5,000 checks** + Batch (up to 25) + **RFC 3161 Technical Proofs** |
| **Agency** | **€199.20/mo** | €249/mo | €2,490/yr | **25,000 checks** + Batch + RFC 3161 + White-label Compliance Report |
| **Creasework Builder Pass** *(Recommended)* | **€23.20/mo** | €29/mo | €290/yr | **All 7 Creasework APIs & 83 MCP tools** (**7/7 instant keys**) |

- **VatProof Plans & Live Demo:** https://vatproof.creasework.com/pricing?ref=github
- **Builder Pass (€23.20/mo, 7/7 instant) & All-Access Agency Pass (€159.20/mo):** https://creasework.com/pricing/

## Support & License

MIT © [Creasework](https://creasework.com) · [vatproof.creasework.com](https://vatproof.creasework.com) · `hello@creasework.com`
