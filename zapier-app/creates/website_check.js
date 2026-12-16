'use strict';

const { resolveEndpoint } = require('../authentication');

const formatTopFindings = (findings = []) => {
  if (!Array.isArray(findings) || findings.length === 0) {
    return 'Keine kritischen offenen Befunde erkannt.';
  }
  return findings
    .map((f, idx) => `${idx + 1}. [${String(f.severity || '').toUpperCase()}] ${f.title}: ${f.finding} -> ${f.action}`)
    .join('\n');
};

const perform = async (z, bundle) => {
  const url = typeof bundle.inputData.url === 'string' ? bundle.inputData.url.trim() : '';
  if (!url) {
    throw new z.errors.Error('Please provide a public website URL to audit (e.g. https://example.de).', 'InvalidInput', 400);
  }

  const checks = [];
  if (bundle.inputData.include_digitalcheck !== false) checks.push('digitalcheck');
  if (bundle.inputData.include_bfsg !== false) checks.push('bfsg');
  if (bundle.inputData.include_mail !== false) checks.push('mail');
  if (checks.length === 0) {
    checks.push('digitalcheck', 'bfsg', 'mail');
  }

  const endpoint = resolveEndpoint(bundle.authData);
  const response = await z.request({
    url: endpoint,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      url,
      checks,
    },
  });

  const data = response.json || (typeof response.content === 'string' ? JSON.parse(response.content) : {});
  if (!data || data.ok !== true) {
    const msg = (data && data.error && data.error.message) || 'Audit failed.';
    throw new z.errors.Error(msg, (data && data.error && data.error.code) || 'AuditError', response.status || 502);
  }

  const summary = data.summary || {};
  const counts = summary.status_counts || { ok: 0, warning: 0, error: 0 };
  const topFindings = Array.isArray(summary.top_findings) ? summary.top_findings : [];
  const bfsg = data.bfsg || {};
  const mail = data.mail || {};
  const links = data.links || {};

  return {
    id: `${(data.target && data.target.host) || url}-${data.checked_at || Date.now()}`,
    input_url: (data.target && data.target.input_url) || url,
    final_url: (data.target && data.target.final_url) || url,
    host: (data.target && data.target.host) || '',
    https: Boolean(data.target && data.target.https),
    checked_at: data.checked_at || new Date().toISOString(),
    duration_ms: data.duration_ms || 0,
    score: typeof summary.score === 'number' ? summary.score : 0,
    grade: summary.grade || '',
    grade_de: summary.grade_de || '',
    verdict: summary.verdict || '',
    ok_count: counts.ok || 0,
    warnings_count: counts.warning || 0,
    errors_count: counts.error || 0,
    bfsg_status: bfsg.status || summary.bfsg_status || '',
    bfsg_passed: typeof bfsg.passed === 'number' ? bfsg.passed : (summary.bfsg_passed ?? null),
    bfsg_total: typeof bfsg.total === 'number' ? bfsg.total : (summary.bfsg_total ?? null),
    mail_status: mail.status || summary.mail_status || '',
    mail_summary: mail.summary || summary.mail_summary || '',
    mail_provider: mail.provider || '',
    spf_status: (mail.spf && mail.spf.status) || '',
    dmarc_status: (mail.dmarc && mail.dmarc.status) || '',
    dkim_status: (mail.dkim && mail.dkim.status) || '',
    top_findings_text: formatTopFindings(topFindings),
    top_findings: topFindings,
    full_audit_url: links.full_audit || 'https://www.deutsche-stadtmarketing.de/digitalcheck/',
    bfsg_check_url: links.bfsg_check || 'https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/',
    mail_check_url: links.mail_check || 'https://www.deutsche-stadtmarketing.de/e-mail-check/',
    pricing_url: links.pricing || 'https://www.deutsche-stadtmarketing.de/preise/',
  };
};

module.exports = {
  key: 'website_check',
  noun: 'Website Audit',

  display: {
    label: 'Run Website, SEO & BFSG Audit',
    description:
      'Audits a public business website for SEO, AI crawler access, technical security, German GDPR signals, BFSG accessibility (9 automated checks), and SPF/DKIM/DMARC e-mail security via Deutsche Stadtmarketing.',
  },

  operation: {
    perform,

    inputFields: [
      {
        key: 'url',
        label: 'Website URL',
        type: 'string',
        required: true,
        helpText: 'Public http(s) URL or domain to audit, e.g. https://example.de (often mapped from a CRM lead or project task).',
      },
      {
        key: 'include_digitalcheck',
        label: 'Include SEO, Technical & GDPR Audit (Digitalcheck)',
        type: 'boolean',
        required: false,
        default: 'true',
      },
      {
        key: 'include_bfsg',
        label: 'Include BFSG / WCAG Accessibility Pre-Check',
        type: 'boolean',
        required: false,
        default: 'true',
      },
      {
        key: 'include_mail',
        label: 'Include E-Mail Security Check (SPF, DMARC, DKIM, MX)',
        type: 'boolean',
        required: false,
        default: 'true',
      },
    ],

    sample: {
      id: 'example.de-2026-12-15T18:00:00+00:00',
      input_url: 'https://example.de',
      final_url: 'https://www.example.de/',
      host: 'www.example.de',
      https: true,
      checked_at: '2026-12-15T18:00:00+00:00',
      duration_ms: 1420,
      score: 76,
      grade: 'B',
      grade_de: 'Gut',
      verdict: 'Gute Grundlage.',
      ok_count: 23,
      warnings_count: 5,
      errors_count: 2,
      bfsg_status: 'warning',
      bfsg_passed: 8,
      bfsg_total: 9,
      mail_status: 'ok',
      mail_summary: 'SPF ~all · DMARC p=quarantine',
      mail_provider: 'Microsoft 365',
      spf_status: 'ok',
      dmarc_status: 'ok',
      dkim_status: 'ok',
      top_findings_text:
        '1. [ERROR] Schriften ohne Google-Server: fonts.googleapis.com im Quelltext -> Schriften lokal auf dem eigenen Server einbinden\n2. [ERROR] XML-Sitemap vorhanden: keine XML-Sitemap gefunden -> XML-Sitemap bereitstellen',
      top_findings: [
        {
          id: 'r_fonts',
          category: 'recht',
          severity: 'error',
          impact: 3,
          title: 'Schriften ohne Google-Server',
          finding: 'fonts.googleapis.com im Quelltext',
          action: 'Schriften lokal auf dem eigenen Server einbinden',
        },
      ],
      full_audit_url: 'https://www.deutsche-stadtmarketing.de/digitalcheck/',
      bfsg_check_url: 'https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/',
      mail_check_url: 'https://www.deutsche-stadtmarketing.de/e-mail-check/',
      pricing_url: 'https://www.deutsche-stadtmarketing.de/preise/',
    },

    outputFields: [
      { key: 'final_url', label: 'Final Audited URL', type: 'string' },
      { key: 'score', label: 'Overall Score (0-100)', type: 'integer' },
      { key: 'grade', label: 'Grade (A-F)', type: 'string' },
      { key: 'grade_de', label: 'German Grade', type: 'string' },
      { key: 'verdict', label: 'Summary Verdict', type: 'string' },
      { key: 'ok_count', label: 'Passed Checks Count', type: 'integer' },
      { key: 'warnings_count', label: 'Warnings Count', type: 'integer' },
      { key: 'errors_count', label: 'Errors Count', type: 'integer' },
      { key: 'bfsg_status', label: 'BFSG Status', type: 'string' },
      { key: 'bfsg_passed', label: 'BFSG Criteria Passed', type: 'integer' },
      { key: 'bfsg_total', label: 'BFSG Criteria Total', type: 'integer' },
      { key: 'mail_status', label: 'E-Mail Security Status', type: 'string' },
      { key: 'mail_summary', label: 'E-Mail Security Summary', type: 'string' },
      { key: 'mail_provider', label: 'Detected Mail Provider', type: 'string' },
      { key: 'spf_status', label: 'SPF Status', type: 'string' },
      { key: 'dmarc_status', label: 'DMARC Status', type: 'string' },
      { key: 'dkim_status', label: 'DKIM Status', type: 'string' },
      { key: 'top_findings_text', label: 'Top Findings (Formatted Text)', type: 'text' },
      { key: 'full_audit_url', label: 'Full Interactive Audit URL', type: 'string' },
      { key: 'pricing_url', label: 'DSM Pricing URL', type: 'string' },
    ],
  },
};
