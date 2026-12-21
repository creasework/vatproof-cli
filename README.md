# vatproof-cli

Zero-dependency Node.js CLI for **deterministic EU/FR B2B KYB & E-Invoicing compliance checks** via [VatProof](https://vatproof.creasework.com) (Creasework) — zero third-party LLM/AI API calls, processed on Creasework's dedicated server (OVHcloud Canada).

- **EU VIES VAT** validation (optional requester VAT for official EU consultation number)
- **French INSEE** `recherche-entreprises.api.gouv.fr` SIRET/SIREN lookup + TVA intracom formula check
- **ISO 13616 IBAN Mod-97** + SEPA country length + **ISO 9362 BIC/SWIFT** check
- **Factur-X / ZUGFeRD / EN 16931** (CII & UBL) XML structural & arithmetic validation
- **Unified KYB Compliance Scorecard** + optional **RFC 3161 timestamp proof** (`freetsa.org` — *technical independent timestamp, not a notary, bailiff, or eIDAS-qualified timestamp*)

## Quick Start

```bash
# 1. Mint a free API key (25 checks/mo, no signup)
node vatproof.js free-key
export VATPROOF_API_KEY="YOUR_KEY"

# 2. Validate an EU VAT number via live VIES
node vatproof.js vat FR22424761419

# 3. Look up a French company by SIRET or SIREN
node vatproof.js siret 42476141900045

# 4. Validate IBAN Mod-97 + BIC
node vatproof.js iban FR7630006000011234567890189 --bic AGRIFRPP

# 5. Validate a Factur-X / EN 16931 XML invoice
node vatproof.js facturx ./invoice.xml

# 6. Run an all-in-one KYB check with RFC 3161 proof (Pro/Agency)
node vatproof.js kyb --vat FR22424761419 --siret 42476141900045 --iban FR7630006000011234567890189 --rfc3161
```

*(Or link globally with `npm link` to run `vatproof ...` directly.)*

## Remote MCP Server (5 Tools)

Connect Claude, Cursor, Windsurf, or n8n to `https://vatproof.creasework.com/mcp` ([setup guide](https://vatproof.creasework.com/mcp-server)).

## Pricing (EUR — 2 Months Free on Annual)

| Plan | Monthly | Annual | Included / mo |
| :--- | ---: | ---: | :--- |
| **Free** | €0 | €0 | **25 checks** (no signup) |
| **Starter** | **€39/mo** | €390/yr | **1,000 checks** (VIES, SIRET/SIREN, IBAN/BIC, Factur-X) |
| **Pro** *(Most Popular)* | **€99/mo** | €990/yr | **5,000 checks** + Batch (up to 25) + **RFC 3161 Proof Certificates** |
| **Agency** | **€249/mo** | €2,490/yr | **25,000 checks** + Batch + RFC 3161 + White-label Compliance Report |

**Plans (instant API key after checkout):** [Starter €39/mo](https://vatproof.creasework.com/pricing?ref=github) · [**Pro €99/mo**](https://vatproof.creasework.com/pricing?ref=github) · [Agency €249/mo](https://vatproof.creasework.com/pricing?ref=github) · [All plans & live demo](https://vatproof.creasework.com/pricing)

## Support & License

MIT © [Creasework](https://creasework.com) · [vatproof.creasework.com](https://vatproof.creasework.com) · `hello@creasework.com`

> **Founding Member rate:** 20% off first 3 months auto-applied at checkout via `FOUNDING20`.
