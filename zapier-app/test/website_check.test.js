'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');
const auth = require('../authentication');
const websiteCheck = require('../creates/website_check');

const createMockZ = (handler) => ({
  errors: {
    Error: class ZapierError extends Error {
      constructor(msg, code, status) {
        super(msg);
        this.code = code;
        this.status = status;
      }
    },
    RefreshAuthError: class RefreshAuthError extends Error {},
    ThrottledError: class ThrottledError extends Error {},
  },
  request: handler,
});

test('app registers authentication and website_check create action', () => {
  assert.equal(app.authentication.type, 'custom');
  assert.ok(app.creates.website_check);
  assert.equal(app.creates.website_check.display.label, 'Run Website, SEO & BFSG Audit');
});

test('authentication.test verifies health=1 endpoint', async () => {
  let captured = null;
  const z = createMockZ(async (opts) => {
    captured = opts;
    return {
      status: 200,
      json: { ok: true, status: 'healthy', mode: 'public_demo', api_version: '1.0.0' },
    };
  });

  const res = await auth.test(z, { authData: {} });
  assert.equal(captured.method, 'GET');
  assert.equal(captured.params.health, '1');
  assert.equal(res.status, 'healthy');
  assert.equal(res.mode, 'public_demo');
});

test('creates/website_check formats request and flattens audit response cleanly', async () => {
  let captured = null;
  const z = createMockZ(async (opts) => {
    captured = opts;
    return {
      status: 200,
      json: {
        ok: true,
        checked_at: '2026-12-15T18:30:00+00:00',
        duration_ms: 980,
        target: {
          input_url: 'https://musterbetrieb.de',
          final_url: 'https://www.musterbetrieb.de/',
          host: 'www.musterbetrieb.de',
          https: true,
        },
        summary: {
          score: 74,
          grade: 'B',
          grade_de: 'Gut',
          verdict: 'Gute Grundlage.',
          status_counts: { ok: 22, warning: 4, error: 2 },
          top_findings: [
            {
              id: 'r_fonts',
              category: 'recht',
              severity: 'error',
              impact: 3,
              title: 'Schriften ohne Google-Server',
              finding: 'fonts.googleapis.com im Quelltext',
              action: 'Schriften lokal einbinden',
            },
          ],
          bfsg_status: 'warning',
          bfsg_passed: 8,
          bfsg_total: 9,
          mail_status: 'ok',
          mail_summary: 'SPF ~all · DMARC p=quarantine',
        },
        bfsg: { status: 'warning', passed: 8, total: 9, score: 92 },
        mail: {
          status: 'ok',
          summary: 'SPF ~all · DMARC p=quarantine',
          provider: 'IONOS',
          spf: { status: 'ok' },
          dmarc: { status: 'ok' },
          dkim: { status: 'ok' },
        },
        links: {
          full_audit: 'https://www.deutsche-stadtmarketing.de/digitalcheck/',
          bfsg_check: 'https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/',
          mail_check: 'https://www.deutsche-stadtmarketing.de/e-mail-check/',
          pricing: 'https://www.deutsche-stadtmarketing.de/preise/',
        },
      },
    };
  });

  const out = await websiteCheck.operation.perform(z, {
    authData: {},
    inputData: {
      url: 'https://musterbetrieb.de',
      include_digitalcheck: true,
      include_bfsg: true,
      include_mail: true,
    },
  });

  assert.equal(captured.method, 'POST');
  assert.deepEqual(captured.body, {
    url: 'https://musterbetrieb.de',
    checks: ['digitalcheck', 'bfsg', 'mail'],
  });
  assert.equal(out.score, 74);
  assert.equal(out.grade, 'B');
  assert.equal(out.bfsg_passed, 8);
  assert.equal(out.bfsg_total, 9);
  assert.equal(out.mail_provider, 'IONOS');
  assert.match(out.top_findings_text, /Schriften ohne Google-Server/);
  assert.equal(out.full_audit_url, 'https://www.deutsche-stadtmarketing.de/digitalcheck/');
  assert.equal(out.pricing_url, 'https://www.deutsche-stadtmarketing.de/preise/');
});

test('creates/website_check rejects empty URL', async () => {
  const z = createMockZ(async () => {
    throw new Error('Should not be called');
  });
  await assert.rejects(
    () => websiteCheck.operation.perform(z, { authData: {}, inputData: { url: '' } }),
    /public website URL/i
  );
});

if (process.env.DSM_API_BASE) {
  test('live integration test against DSM_API_BASE', async () => {
    const z = createMockZ(async (opts) => {
      const targetUrl = new URL(opts.url);
      if (opts.params) {
        for (const [k, v] of Object.entries(opts.params)) {
          targetUrl.searchParams.set(k, String(v));
        }
      }
      const res = await fetch(targetUrl, {
        method: opts.method || 'GET',
        headers: opts.headers || {},
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      const text = await res.text();
      return { status: res.status, content: text, json: JSON.parse(text) };
    });

    const health = await auth.test(z, { authData: { api_base_url: process.env.DSM_API_BASE } });
    assert.equal(health.status, 'healthy');

    const audit = await websiteCheck.operation.perform(z, {
      authData: { api_base_url: process.env.DSM_API_BASE },
      inputData: {
        url: 'https://www.deutsche-stadtmarketing.de',
        include_digitalcheck: true,
        include_bfsg: true,
        include_mail: true,
      },
    });
    assert.ok(audit.score >= 0 && audit.score <= 100);
    assert.equal(audit.bfsg_total, 9);
    assert.equal(audit.full_audit_url, 'https://www.deutsche-stadtmarketing.de/digitalcheck/');
  });
}
