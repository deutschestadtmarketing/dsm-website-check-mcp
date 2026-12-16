'use strict';

const API_ENDPOINT = 'https://www.deutsche-stadtmarketing.de/api/v1/check.php';
const DIGITALCHECK_URL = 'https://www.deutsche-stadtmarketing.de/digitalcheck/';

const urlInput = document.getElementById('url-input');
const chkDigitalcheck = document.getElementById('chk-digitalcheck');
const chkBfsg = document.getElementById('chk-bfsg');
const chkMail = document.getElementById('chk-mail');
const btnRun = document.getElementById('btn-run');
const btnOpenWeb = document.getElementById('btn-open-web');
const statusBox = document.getElementById('status-box');
const resultBox = document.getElementById('result-box');

const resScore = document.getElementById('res-score');
const resGrade = document.getElementById('res-grade');
const resVerdict = document.getElementById('res-verdict');
const resMeta = document.getElementById('res-meta');
const rowBfsg = document.getElementById('row-bfsg');
const resBfsg = document.getElementById('res-bfsg');
const rowMail = document.getElementById('row-mail');
const resMail = document.getElementById('res-mail');
const findingsWrap = document.getElementById('findings-wrap');
const findingsList = document.getElementById('findings-list');
const linkFull = document.getElementById('link-full');
const linkPricing = document.getElementById('link-pricing');

function setStatus(message, isError = false) {
  statusBox.textContent = message;
  statusBox.className = isError ? 'meldung fehler' : 'meldung';
  statusBox.hidden = !message;
}

function normalizeInputUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
      host.includes(':')
    ) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

function selectedChecks() {
  const checks = [];
  if (chkDigitalcheck.checked) checks.push('digitalcheck');
  if (chkBfsg.checked) checks.push('bfsg');
  if (chkMail.checked) checks.push('mail');
  return checks.length > 0 ? checks : ['digitalcheck', 'bfsg', 'mail'];
}

function statusClass(status) {
  if (status === 'ok') return 'ok';
  if (status === 'warning') return 'warning';
  return 'error';
}

function renderResult(data) {
  const summary = data.summary || {};
  resScore.textContent = String(summary.score ?? '--');
  resGrade.textContent = summary.grade_de || summary.grade || '-';
  resVerdict.textContent = summary.verdict || '';

  const counts = summary.status_counts || { ok: 0, warning: 0, error: 0 };
  const host = (data.target && data.target.host) || '';
  resMeta.textContent = `${host} · ${counts.ok} erfüllt, ${counts.warning} Hinweise, ${counts.error} Fehler`;

  if (data.bfsg) {
    rowBfsg.hidden = false;
    resBfsg.textContent = `${data.bfsg.passed} von ${data.bfsg.total} erfüllt`;
    resBfsg.className = `bereich-wert ${statusClass(data.bfsg.status)}`;
  } else {
    rowBfsg.hidden = true;
  }

  if (data.mail) {
    rowMail.hidden = false;
    resMail.textContent = data.mail.summary || data.mail.status;
    resMail.className = `bereich-wert ${statusClass(data.mail.status)}`;
  } else {
    rowMail.hidden = true;
  }

  findingsList.replaceChildren();
  const findings = Array.isArray(summary.top_findings) ? summary.top_findings : [];
  if (findings.length > 0) {
    findingsWrap.hidden = false;
    for (const item of findings) {
      const li = document.createElement('li');
      li.className = 'befund-item';

      const head = document.createElement('div');
      head.className = 'befund-kopf';

      const titleSpan = document.createElement('span');
      titleSpan.textContent = item.title;

      const badge = document.createElement('span');
      badge.className = `befund-tag ${item.severity === 'error' ? 'error' : 'warning'}`;
      badge.textContent = item.severity === 'error' ? 'Fehler' : 'Hinweis';

      head.append(titleSpan, badge);

      const detail = document.createElement('div');
      detail.className = 'befund-detail';
      detail.textContent = item.action || item.finding;

      li.append(head, detail);
      findingsList.append(li);
    }
  } else {
    findingsWrap.hidden = true;
  }

  const finalUrl = (data.target && data.target.final_url) || urlInput.value.trim();
  linkFull.href = `${(data.links && data.links.full_audit) || DIGITALCHECK_URL}?url=${encodeURIComponent(finalUrl)}`;
  linkPricing.href = (data.links && data.links.pricing) || 'https://www.deutsche-stadtmarketing.de/preise/';

  resultBox.hidden = false;
}

async function runAudit() {
  const validUrl = normalizeInputUrl(urlInput.value);
  if (!validUrl) {
    resultBox.hidden = true;
    setStatus('Bitte eine öffentliche http(s)-Website angeben (z. B. https://ihr-betrieb.de). Interne Browser-Seiten oder localhost werden nicht geprüft.', true);
    return;
  }

  btnRun.disabled = true;
  resultBox.hidden = true;
  setStatus('Prüfe Website, BFSG-Barrierefreiheit und E-Mail-Einträge …');

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        url: validUrl,
        checks: selectedChecks(),
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.ok) {
      const msg = (data && data.error && data.error.message) || `Prüfung fehlgeschlagen (HTTP ${response.status}).`;
      setStatus(msg, true);
      return;
    }

    setStatus('');
    renderResult(data);
  } catch (err) {
    setStatus(`Verbindung zur Prüf-API fehlgeschlagen: ${err instanceof Error ? err.message : String(err)}`, true);
  } finally {
    btnRun.disabled = false;
  }
}

function openFullDigitalcheck() {
  const validUrl = normalizeInputUrl(urlInput.value);
  const target = validUrl ? `${DIGITALCHECK_URL}?url=${encodeURIComponent(validUrl)}` : DIGITALCHECK_URL;
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
    chrome.tabs.create({ url: target });
  } else {
    window.open(target, '_blank', 'noopener,noreferrer');
  }
}

btnRun.addEventListener('click', runAudit);
btnOpenWeb.addEventListener('click', openFullDigitalcheck);
urlInput.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') {
    ev.preventDefault();
    runAudit();
  }
});

// Aktive Tab-URL automatisch übernehmen
if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs && tabs[0];
    if (activeTab && typeof activeTab.url === 'string' && /^https?:\/\//i.test(activeTab.url)) {
      urlInput.value = activeTab.url;
    }
  });
}
