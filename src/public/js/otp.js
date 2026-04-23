
const _timers = [];

function clearAllTimers() {
  _timers.forEach(id => clearInterval(id));
  _timers.length = 0;
}

// ── Strip helpers ────────────────────────────
function hideStrip() { strip.className = 'status-strip'; }

function showStrip(msg, type = 'info') {
  strip.textContent = msg;
  strip.className   = `status-strip ${type}`;
}

// ── Password toggle ──────────────────────────
function togglePassword(btn) {
  const cell = btn.closest('.pw-cell');
  const txt  = cell.querySelector('.pw-text');
  const hidden = txt.dataset.hidden === 'true';

  if (hidden) {
    txt.textContent   = txt.dataset.plain;
    txt.dataset.hidden = 'false';
    btn.innerHTML      = eyeOffIcon();
    btn.title          = 'Hide password';
  } else {
    txt.textContent   = mask(txt.dataset.plain);
    txt.dataset.hidden = 'true';
    btn.innerHTML      = eyeIcon();
    btn.title          = 'Show password';
  }
}

function mask(str) {
  return str ? '•'.repeat(Math.min(str.length, 10)) : '–';
}

// ── Copy to clipboard ────────────────────────
function copyOTP(btn) {
  const otp = btn.dataset.otp;
  if (!otp || otp === '–') return;

  navigator.clipboard.writeText(otp).then(() => {
    btn.classList.add('copied');
    btn.title = 'Copied!';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.title = 'Copy OTP';
    }, 1800);
  }).catch(() => {
    // Fallback for non-secure contexts
    const el = document.createElement('textarea');
    el.value = otp;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    btn.classList.add('copied');
    setTimeout(() => btn.classList.remove('copied'), 1800);
  });
}

// ── Countdown ring ───────────────────────────
// The server returns `p.interval` (seconds, same as otplib step).
// We compute secondsRemaining = interval - (epoch % interval),
// then animate a circular SVG stroke.

function startCountdown(rowEl, intervalSec) {
  const ring  = rowEl.querySelector('.cd-ring');
  const label = rowEl.querySelector('.cd-label');
  const refresh = document.querySelector('#refresh-btn');

  if (!ring || !label) return;

  const circle = ring.querySelector('circle.track-fg');
  const R = 10; // matches r="10" in SVG
  const CIRCUM = 2 * Math.PI * R; // ≈ 62.83

  circle.style.strokeDasharray  = CIRCUM;

  function tick() {
    const now  = Math.floor(Date.now() / 1000);
    const rem  = intervalSec - (now % intervalSec);
    const frac = rem / intervalSec;           // 1 → 0

    circle.style.strokeDashoffset = CIRCUM * (1 - frac);
    label.textContent = rem;

    // console.log(`Tick: now=${now}, rem=${rem}, frac=${frac.toFixed(2)}`);
    // if (rem ===  30 || rem === 60) refresh.click(); // auto-refresh at 0s

    // Colour shifts: green → amber → red
    if (frac > 0.4) circle.style.stroke = 'var(--cd-ok)';
    else if (frac > 0.2) circle.style.stroke = 'var(--cd-warn)';
    else circle.style.stroke = 'var(--cd-danger)';

  }

  tick(); // immediate first paint
  const id = setInterval(tick, 1000);
  _timers.push(id);
}

// ── Row HTML builders ────────────────────────
function passwordCell(pw) {
  const plain   = pw || '';
  const display = plain ? mask(plain) : '–';
  const hasValue = !!plain;
  return `
    <td>
      <div class="pw-cell">
        <span class="pw-text" data-plain="${escHtml(plain)}" data-hidden="true">${escHtml(display)}</span>
        ${hasValue ? `
        <button class="icon-btn pw-toggle" onclick="togglePassword(this)" title="Show password" aria-label="Toggle password visibility">
          ${eyeIcon()}
        </button>` : ''}
      </div>
    </td>`;
}

function otpCell(otp) {
  const val = otp || '–';
  return `
    <td>
      <div class="otp-cell">
        <span class="otp-val">${escHtml(val)}</span>
        ${otp ? `
        <button class="icon-btn copy-btn" onclick="copyOTP(this)" data-otp="${escHtml(otp)}" title="Copy OTP" aria-label="Copy OTP">
          ${copyIcon()}
          ${checkIcon()}
        </button>` : ''}
      </div>
    </td>`;
}

function countdownCell(intervalSec) {
  const sec = parseInt(intervalSec, 10);
  if (!sec || isNaN(sec)) return `<td style="color:var(--muted)">–</td>`;
  return `
    <td>
      <div class="cd-wrap">
        <svg class="cd-ring" viewBox="0 0 24 24" aria-hidden="true">
          <circle class="track-bg" cx="12" cy="12" r="10"/>
          <circle class="track-fg" cx="12" cy="12" r="10"/>
        </svg>
        <span class="cd-label">–</span>
        <span class="cd-total">/${sec}s</span>
      </div>
    </td>`;
}

// ── Main fetch ───────────────────────────────
async function fetchOTP() {
  hideStrip();
  clearAllTimers();

  try {
    const res  = await fetch('/otp');
    const data = await res.json();
    console.log('Response Data:', data);

    if (!res.ok) throw new Error(data.error || res.statusText);

    showStrip(`Fetched OTP data successfully`, 'info');

    tbody.innerHTML = data.accounts.map(p => `
      <tr>
        <td class="pod-name">${escHtml(p.username || '–')}</td>
        ${passwordCell(p.password)}
        <td style="color:var(--muted)">${escHtml(p.app || '–')}</td>
        ${countdownCell(p.interval)}
        ${otpCell(p.otp)}
      </tr>`).join('');

    // Wire up countdown timers after DOM is ready
    const rows = tbody.querySelectorAll('tr');
    data.accounts.forEach((p, i) => {
      const sec = parseInt(p.interval, 10);
      if (sec && rows[i]) startCountdown(rows[i], sec);
    });

    // Schedule next refresh at the exact time when the next OTP changes
    const now = Math.floor(Date.now() / 1000);
    const timesToChange = data.accounts.map(p => {
      const interval = parseInt(p.interval, 10);
      return interval ? interval - (now % interval) : Infinity;
    });
    const minTime = Math.min(...timesToChange);
    if (minTime < Infinity && minTime > 0) {
      const refreshId = setTimeout(fetchOTP, minTime * 1000);
      _timers.push(refreshId);
    }

  } catch (e) {
    showStrip(`Failed to fetch OTP data: ${e.message}`, 'error');
  }
}

// ── SVG icon helpers ─────────────────────────
function eyeIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`;
}

function eyeOffIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>`;
}

function copyIcon() {
  return `<svg class="icon-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>`;
}

function checkIcon() {
  return `<svg class="icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>`;
}

function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Initial fetch on page load
window.addEventListener('DOMContentLoaded', fetchOTP);
