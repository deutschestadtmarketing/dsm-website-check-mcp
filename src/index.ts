#!/usr/bin/env node
/**
 * DSM Website, SEO, BFSG & E-Mail Security MCP Server
 *
 * Exposes three deterministic audit tools over the Model Context Protocol (stdio):
 * - dsm_website_check       (Digitalcheck + BFSG + E-Mail Security)
 * - dsm_bfsg_check          (German BFSG / WCAG automated accessibility pre-check)
 * - dsm_mail_security_check (MX, SPF, DMARC, DKIM, MTA-STS, BIMI)
 *
 * Calls https://www.deutsche-stadtmarketing.de/api/v1/check.php by default.
 * Override via environment variables:
 * - DSM_API_BASE  (e.g. http://127.0.0.1:8787/api/v1/check.php)
 * - DSM_API_KEY   (optional Bearer API key for higher rate limits)
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const DEFAULT_API_ENDPOINT = "https://www.deutsche-stadtmarketing.de/api/v1/check.php";
const SERVER_VERSION = "1.0.0";
const REQUEST_TIMEOUT_MS = 30_000;

type CheckType = "digitalcheck" | "bfsg" | "mail";

interface Finding {
  id: string;
  category: string;
  severity: string;
  impact: number;
  title: string;
  finding: string;
  action: string;
}

interface CheckResponse {
  ok: boolean;
  api_version?: string;
  checked_at?: string;
  duration_ms?: number;
  mode?: string;
  target?: {
    input_url: string;
    final_url: string;
    host: string;
    https: boolean;
  };
  checks_requested?: CheckType[];
  summary?: {
    score: number;
    grade: string;
    grade_de: string;
    verdict: string;
    status_counts: { ok: number; warning: number; error: number };
    top_findings: Finding[];
    bfsg_status?: string;
    bfsg_passed?: number;
    bfsg_total?: number;
    mail_status?: string;
    mail_summary?: string;
  };
  digitalcheck?: Record<string, unknown>;
  bfsg?: {
    status: string;
    passed: number;
    total: number;
    score: number;
    note: string;
    items: Array<{ id: string; title: string; status: string; detail: string }>;
  };
  mail?: {
    domain: string;
    status: string;
    summary: string;
    note?: string;
    provider?: string;
    mx?: { status: string; hosts: string[]; null_mx: boolean };
    spf?: { status: string; count: number; qualifier: string; dns_lookups: number | null; limit: number; record: string };
    dmarc?: { status: string; policy: string; reporting_configured: boolean; record: string };
    dkim?: { status: string; selectors_found: string[]; selectors_revoked: string[] };
    extras?: string[];
  };
  links?: {
    full_audit?: string;
    bfsg_check?: string;
    mail_check?: string;
    pricing?: string;
    provider?: string;
  };
  error?: {
    code?: string;
    message?: string;
  };
}

function resolveEndpoint(): string {
  const raw = (process.env.DSM_API_BASE || DEFAULT_API_ENDPOINT).trim();
  if (!raw) return DEFAULT_API_ENDPOINT;
  if (/\.php(\?|$)/i.test(raw)) return raw;
  return `${raw.replace(/\/+$/, "")}/check.php`;
}

async function callDsmApi(url: string, checks: CheckType[]): Promise<CheckResponse> {
  const endpoint = resolveEndpoint();
  const apiKey = (process.env.DSM_API_KEY || "").trim();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "User-Agent": `dsm-website-check-mcp/${SERVER_VERSION}`,
  };
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({ url, checks }),
      signal: controller.signal,
    });

    const text = await res.text();
    let parsed: CheckResponse;
    try {
      parsed = JSON.parse(text) as CheckResponse;
    } catch {
      throw new Error(`DSM API returned non-JSON response (HTTP ${res.status}): ${text.slice(0, 200)}`);
    }

    if (!res.ok || !parsed.ok) {
      const code = parsed.error?.code || `http_${res.status}`;
      const msg = parsed.error?.message || `HTTP ${res.status}`;
      throw new Error(`DSM API error [${code}] (HTTP ${res.status}): ${msg}`);
    }

    return parsed;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`DSM API request timed out after ${REQUEST_TIMEOUT_MS / 1000}s (${endpoint}).`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function formatWebsiteSummary(res: CheckResponse): string {
  const lines: string[] = [];
  const target = res.target?.final_url || res.target?.input_url || "unknown";
  const summary = res.summary;

  lines.push(`# DSM Website Audit: ${target}`);
  if (summary) {
    lines.push(
      `- **Score:** ${summary.score}/100 (Grade **${summary.grade}** — ${summary.grade_de})`,
      `- **Verdict:** ${summary.verdict}`,
      `- **Counts:** ${summary.status_counts.ok} ok, ${summary.status_counts.warning} warnings, ${summary.status_counts.error} errors`
    );
    if (summary.bfsg_total !== undefined) {
      lines.push(`- **BFSG Accessibility:** ${summary.bfsg_passed}/${summary.bfsg_total} passed (${summary.bfsg_status})`);
    }
    if (summary.mail_status) {
      lines.push(`- **E-Mail Security:** ${summary.mail_status}${summary.mail_summary ? ` (${summary.mail_summary})` : ""}`);
    }
  }

  if (summary?.top_findings && summary.top_findings.length > 0) {
    lines.push("", "## Top Prioritized Findings");
    for (const f of summary.top_findings) {
      lines.push(`- [${f.severity.toUpperCase()} | impact ${f.impact}] **${f.title}** (${f.category}): ${f.finding} -> Action: ${f.action}`);
    }
  }

  if (res.bfsg) {
    lines.push("", "## BFSG Accessibility Pre-Check (9 Automated Criteria)");
    for (const item of res.bfsg.items) {
      lines.push(`- [${item.status.toUpperCase()}] **${item.title}**: ${item.detail}`);
    }
    lines.push(`_Note: ${res.bfsg.note}_`);
  }

  if (res.mail) {
    lines.push("", `## E-Mail Security (${res.mail.domain})`);
    if (res.mail.provider) lines.push(`- **Provider:** ${res.mail.provider}`);
    if (res.mail.mx) lines.push(`- **MX:** ${res.mail.mx.status} (${res.mail.mx.hosts.join(", ") || "none"})`);
    if (res.mail.spf) lines.push(`- **SPF:** ${res.mail.spf.status} (lookups: ${res.mail.spf.dns_lookups ?? "n/a"}/${res.mail.spf.limit}, record: \`${res.mail.spf.record || "missing"}\`)`);
    if (res.mail.dmarc) lines.push(`- **DMARC:** ${res.mail.dmarc.status} (policy: ${res.mail.dmarc.policy || "missing"}, reporting: ${res.mail.dmarc.reporting_configured ? "yes" : "no"})`);
    if (res.mail.dkim) lines.push(`- **DKIM:** ${res.mail.dkim.status} (selectors found: ${res.mail.dkim.selectors_found.join(", ") || "none of common selectors"})`);
    if (res.mail.extras && res.mail.extras.length > 0) lines.push(`- **Extras:** ${res.mail.extras.join(", ")}`);
  }

  lines.push(
    "",
    "## Links (Deutsche Stadtmarketing)",
    `- Full interactive audit: ${res.links?.full_audit || "https://www.deutsche-stadtmarketing.de/digitalcheck/"}`,
    `- BFSG Accessibility Check: ${res.links?.bfsg_check || "https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/"}`,
    `- E-Mail Security Check: ${res.links?.mail_check || "https://www.deutsche-stadtmarketing.de/e-mail-check/"}`,
    `- Pricing & Packages: ${res.links?.pricing || "https://www.deutsche-stadtmarketing.de/preise/"}`,
    "",
    "```json",
    JSON.stringify(res, null, 2),
    "```"
  );

  return lines.join("\n");
}

const server = new McpServer({
  name: "dsm-website-check-mcp",
  version: SERVER_VERSION,
});

server.tool(
  "dsm_website_check",
  "Run a comprehensive German business website audit (SEO, AI crawler readiness, HTTPS/TLS/HSTS security, GDPR/Google Fonts/tracking indicators, BFSG accessibility pre-check, and SPF/DMARC/DKIM e-mail security) powered by Deutsche Stadtmarketing.",
  {
    url: z.string().min(3).describe("Public website URL or domain to audit, e.g. https://example.de"),
    checks: z
      .array(z.enum(["digitalcheck", "bfsg", "mail"]))
      .min(1)
      .optional()
      .describe('Optional subset of checks to run. Defaults to ["digitalcheck", "bfsg", "mail"].'),
  },
  {
    title: "Website, SEO & BFSG Audit",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  async ({ url, checks }) => {
    try {
      const result = await callDsmApi(url, checks ?? ["digitalcheck", "bfsg", "mail"]);
      return {
        content: [{ type: "text", text: formatWebsiteSummary(result) }],
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
      };
    }
  }
);

server.tool(
  "dsm_bfsg_check",
  "Run the automated German BFSG / WCAG accessibility pre-check (9 machine-verifiable criteria: html lang, page title, image alt texts, link labels, form field labels, heading hierarchy, mobile zoom, main landmark, accessibility statement link) via Deutsche Stadtmarketing.",
  {
    url: z.string().min(3).describe("Public website URL or domain to check for BFSG accessibility criteria, e.g. https://example.de"),
  },
  {
    title: "BFSG Accessibility Pre-Check",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  async ({ url }) => {
    try {
      const result = await callDsmApi(url, ["bfsg"]);
      return {
        content: [{ type: "text", text: formatWebsiteSummary(result) }],
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
      };
    }
  }
);

server.tool(
  "dsm_mail_security_check",
  "Check domain e-mail authentication and deliverability via public DNS records: MX records, mail provider detection, SPF (including RFC 7208 DNS lookup count <= 10), DMARC policy, common DKIM selectors, MTA-STS, and BIMI.",
  {
    domain_or_url: z.string().min(3).describe("Public domain or website URL to check DNS e-mail security for, e.g. example.de or https://example.de"),
  },
  {
    title: "E-Mail Security Check (SPF, DKIM, DMARC)",
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
  },
  async ({ domain_or_url }) => {
    try {
      const result = await callDsmApi(domain_or_url, ["mail"]);
      return {
        content: [{ type: "text", text: formatWebsiteSummary(result) }],
      };
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
      };
    }
  }
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal MCP server error:", err);
  process.exit(1);
});
