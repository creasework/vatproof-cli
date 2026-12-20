#!/usr/bin/env node
'use strict';
// Zero-dependency CLI for VatProof (Creasework — https://vatproof.creasework.com).
// Deterministic EU VIES VAT validation, French INSEE SIRET/SIREN lookup, ISO 13616 IBAN Mod-97/BIC check,
// Factur-X / EN 16931 XML validation & optional RFC 3161 KYB compliance proof. Zero LLM calls.

const fs = require('fs');

const DEFAULT_BASE = 'https://vatproof.creasework.com';
const STARTER_URL = `${DEFAULT_BASE}/buy/instant?pack=starter_monthly&ref=github`;
const PRO_URL = `${DEFAULT_BASE}/buy/instant?pack=pro_monthly&ref=github`;
const AGENCY_URL = `${DEFAULT_BASE}/buy/instant?pack=agency_monthly&ref=github`;

function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function splitVat(raw) {
  const cleaned = String(raw || '').replace(/[\s.-]+/g, '').toUpperCase();
  const m = /^([A-Z]{2})([A-Z0-9]+)$/.exec(cleaned);
  if (!m) return { country_code: '', vat_number: cleaned };
  return { country_code: m[1], vat_number: m[2] };
}

function requireKey(flags) {
  const k = String(flags['api-key'] || process.env.VATPROOF_API_KEY || '').trim();
  if (!k) {
    console.error('Missing API key. Pass --api-key KEY or set VATPROOF_API_KEY.');
    console.error('Free key (25 checks/mo, no signup): vatproof free-key');
    console.error(`Starter €39/mo (1,000 checks): ${STARTER_URL}`);
    process.exit(1);
  }
  return k;
}

function printHttpError(status, body, label) {
  let msg = body.slice(0, 240);
  try {
    const j = JSON.parse(body);
    if (j && (j.error || j.message)) msg = j.error || j.message;
  } catch {}
  console.error(`Error (${label}, HTTP ${status}): ${msg}`);
  if (status === 401 || status === 402 || status === 429) {
    console.error(`Upgrade (2 mo free annual): Starter €39/mo ${STARTER_URL} | Pro €99/mo (Batch + RFC 3161) ${PRO_URL}`);
  }
}

async function apiJson(base, path, opts = {}) {
  const res = await fetch(`${base}${path}`, { ...opts, signal: AbortSignal.timeout(30000) });
  const text = await res.text();
  if (!res.ok) {
    printHttpError(res.status, text, path);
    process.exit(1);
  }
  try { return JSON.parse(text); } catch { return { raw: text }; }
}

function usage() {
  console.log(`vatproof-cli — EU VAT (VIES), FR SIRET/SIREN, IBAN/BIC & Factur-X Validator (Creasework)

Usage:
  vatproof free-key                                                  Mint a free API key (25 checks/mo)
  vatproof vat <VAT_ID> [--requester FR...]                          EU VIES validation (optional requester consultation ID)
  vatproof siret <SIRET_OR_SIREN>                                    Official French INSEE company lookup
  vatproof iban <IBAN> [--bic BIC]                                   ISO 13616 Mod-97 & SEPA / BIC check
  vatproof facturx <file.xml>                                        Validate Factur-X / EN 16931 CII or UBL XML
  vatproof kyb [--vat ID] [--siret ID] [--iban IBAN] [--bic BIC] [--rfc3161]  All-in-one KYB compliance check
  vatproof account                                                   Check remaining credits & active plan

Env:
  VATPROOF_API_KEY   Your VatProof API key
  VATPROOF_BASE_URL  Override API base URL (default ${DEFAULT_BASE})

Plans (2 mo free annual):
  Starter €39/mo  (1,000 checks)                        ${STARTER_URL}
  Pro     €99/mo  (5,000 checks + Batch + RFC 3161)     ${PRO_URL}
  Agency  €249/mo (25,000 checks + White-label Reports) ${AGENCY_URL}`);
}

async function main() {
  const { pos, flags } = parseArgs(process.argv.slice(2));
  const cmd = pos[0];
  const base = String(flags.base || process.env.VATPROOF_BASE_URL || DEFAULT_BASE).replace(/\/+$/, '');

  if (!cmd || cmd === 'help' || flags.help || flags.h) {
    usage();
    return;
  }

  if (cmd === 'free-key') {
    console.log(JSON.stringify(await apiJson(base, '/v1/keys/free', { method: 'POST' }), null, 2));
    return;
  }

  const apiKey = requireKey(flags);
  const authHeaders = {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };

  if (cmd === 'account') {
    console.log(JSON.stringify(await apiJson(base, '/v1/account', { headers: authHeaders }), null, 2));
    return;
  }

  if (cmd === 'vat') {
    const rawVat = pos[1];
    if (!rawVat) { console.error('Usage: vatproof vat <VAT_ID> [--requester FR...]'); process.exit(1); }
    const { country_code, vat_number } = splitVat(rawVat);
    const body = { vat: rawVat, country_code, vat_number };
    if (flags.requester) {
      const req = splitVat(flags.requester);
      body.requester_country = req.country_code;
      body.requester_vat = req.vat_number;
    }
    console.log(JSON.stringify(await apiJson(base, '/v1/vat', {
      method: 'POST', headers: authHeaders, body: JSON.stringify(body),
    }), null, 2));
    return;
  }

  if (cmd === 'siret' || cmd === 'siren') {
    const raw = pos[1];
    if (!raw) { console.error('Usage: vatproof siret <SIRET_OR_SIREN>'); process.exit(1); }
    const digits = String(raw).replace(/\s+/g, '');
    const body = /^\d{14}$/.test(digits) ? { siret: digits }
      : /^\d{9}$/.test(digits) ? { siren: digits }
      : { query: raw };
    console.log(JSON.stringify(await apiJson(base, '/v1/company/fr', {
      method: 'POST', headers: authHeaders, body: JSON.stringify(body),
    }), null, 2));
    return;
  }

  if (cmd === 'iban') {
    const iban = pos[1];
    if (!iban) { console.error('Usage: vatproof iban <IBAN> [--bic BIC]'); process.exit(1); }
    const body = { iban };
    if (flags.bic) body.bic = String(flags.bic);
    console.log(JSON.stringify(await apiJson(base, '/v1/iban', {
      method: 'POST', headers: authHeaders, body: JSON.stringify(body),
    }), null, 2));
    return;
  }

  if (cmd === 'facturx') {
    const filePath = pos[1];
    if (!filePath) { console.error('Usage: vatproof facturx <file.xml>'); process.exit(1); }
    const xml = fs.readFileSync(filePath, 'utf8');
    if (Buffer.byteLength(xml, 'utf8') > 2 * 1024 * 1024) {
      throw new Error('XML file exceeds 2 MB limit.');
    }
    console.log(JSON.stringify(await apiJson(base, '/v1/facturx', {
      method: 'POST', headers: authHeaders, body: JSON.stringify({ xml }),
    }), null, 2));
    return;
  }

  if (cmd === 'kyb') {
    const body = {};
    if (flags.vat) body.vat = String(flags.vat);
    if (flags.siret) body.siret = String(flags.siret);
    if (flags.siren) body.siren = String(flags.siren);
    if (flags.iban) body.iban = String(flags.iban);
    if (flags.bic) body.bic = String(flags.bic);
    if (flags.requester) {
      const req = splitVat(flags.requester);
      body.requester_country = req.country_code;
      body.requester_vat = req.vat_number;
    }
    if (flags.rfc3161) body.rfc3161 = true;
    if (!body.vat && !body.siret && !body.siren && !body.iban) {
      console.error('Usage: vatproof kyb [--vat ID] [--siret ID] [--iban IBAN] [--bic BIC] [--rfc3161]');
      process.exit(1);
    }
    console.log(JSON.stringify(await apiJson(base, '/v1/kyb', {
      method: 'POST', headers: authHeaders, body: JSON.stringify(body),
    }), null, 2));
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  usage();
  process.exit(1);
}

main().catch(err => {
  console.error(`Fatal: ${err && err.message ? err.message : String(err)}`);
  process.exit(1);
});
