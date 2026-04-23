const podsTbody = document.getElementById('pods-body');
const strip = document.getElementById('strip');
const nsSelect = document.getElementById('namespaces');
const pathBadge = document.getElementById('ns-path-badge');

let currentNamespace = null;   
let namespaceMeta    = {};     

// Fetch namespace list from server and populate the dropdown
async function initNamespaces() {
  try {
    const res  = await fetch('/namespaces');
    const data = await res.json();

    data.namespaces.forEach(namespace => {
      namespaceMeta[namespace.key] = namespace;
      const opt = document.createElement('option');
      opt.value = namespace.key;
      opt.textContent = namespace.label;
      if (namespace.key === data.default) opt.selected = true;
      nsSelect.appendChild(opt);
    });

    currentNamespace = nsSelect.value;
    updatePathBadge();
    loadPods();
  } catch (e) {
    showStrip(`Failed to load namespaces: ${e.message}`, 'error');
  }
}

function onNamespaceChange() {
  currentNamespace = nsSelect.value;
  updatePathBadge();
  loadPods();
}

function updatePathBadge() {
  const meta = namespaceMeta[currentNamespace];
  // pathBadge.textContent = meta ? meta.path : '';
}

function showStrip(msg, type = 'info') {
  strip.textContent = msg;
  strip.className   = `status-strip ${type}`;
}

function hideStrip() { strip.className = 'status-strip'; }

function badgeFor(status = '') {
  const s = status.toLowerCase();
  if (s === 'running') return `<span class="badge badge-running">Running</span>`;
  if (s === 'completed') return `<span class="badge badge-running">Completed</span>`;
  if (s === 'pending') return `<span class="badge badge-pending">Pending</span>`;
  if (s === 'failed')  return `<span class="badge badge-failed">Failed</span>`;
  if (s === 'error')  return `<span class="badge badge-failed">Error</span>`;
  if (s === 'terminating')  return `<span class="badge badge-terminating">Terminating</span>`;
  if (s === 'containercreating')  return `<span class="badge badge-creating">Container Creating</span>`;
  return `<span class="badge badge-unknown">${status || '—'}</span>`;
}

function downloadIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>`;
}

function spinIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="animation:spin .8s linear infinite">
    <path d="M12 2a10 10 0 1 0 10 10" />
  </svg>`;
}

const styleEl = document.createElement('style');
styleEl.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
document.head.appendChild(styleEl);

async function downloadLogs(btn, podName) {
  const since = document.getElementById('since').value.trim() || '15m';
  btn.classList.add('loading');
  btn.innerHTML = `${spinIcon()} Pulling…`;
  showStrip(`Pulling logs for ${podName} (--since=${since}) in [${currentNamespace}] …`, 'info');

  try {
    const url = `/logs?pod=${encodeURIComponent(podName)}&since=${encodeURIComponent(since)}&namespace=${encodeURIComponent(currentNamespace)}`;
    const res  = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || res.statusText);
    }
    const blob = await res.blob();
    const burl = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    const cd   = res.headers.get('Content-Disposition') || '';
    const match = cd.match(/filename="(.+?)"/);
    a.href     = burl;
    a.download = match ? match[1] : `${podName}-logs.txt`;
    a.click();
    URL.revokeObjectURL(burl);
    showStrip(`Downloaded logs for ${podName}`, 'info');
  } catch (e) {
    showStrip(`${e.message}`, 'error');
  } finally {
    btn.classList.remove('loading');
    btn.innerHTML = `${downloadIcon()} Download`;
  }
}

async function downloadComms(btn, podName) {
  const since = document.getElementById('since').value.trim() || '15m';
  btn.classList.add('loading');
  btn.innerHTML = `${spinIcon()}`;
  showStrip(`Pulling comms logs for ${podName} in [${currentNamespace}] …`, 'info');

  try {
    const url = `/comms?plugin=${encodeURIComponent(podName)}&namespace=${encodeURIComponent(currentNamespace)}`;
    const res  = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || res.statusText);
    }
    const blob = await res.blob();
    const burl = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    const cd   = res.headers.get('Content-Disposition') || '';
    const match = cd.match(/filename="(.+?)"/);
    a.href     = burl;
    a.download = match ? match[1] : `${podName}-comms.txt`;
    a.click();
    URL.revokeObjectURL(burl);
    showStrip(`Downloaded comms logs for ${podName}`, 'info');
  } catch (e) {
    showStrip(`${e.message}`, 'error');
  } finally {
    btn.classList.remove('loading');
    btn.innerHTML = `${downloadIcon()}`;
  }
}

async function loadPods() {
  hideStrip();
  podsTbody.innerHTML = [1, 2, 3].map(() => `
    <tr class="skeleton-row">
      <td><div class="skel" style="width:${180 + Math.random() * 80 | 0}px"></div></td>
      <td><div class="skel" style="width:40px"></div></td>
      <td><div class="skel" style="width:70px"></div></td>
      <td><div class="skel" style="width:30px"></div></td>
      <td><div class="skel" style="width:50px"></div></td>
      <td><div class="skel" style="width:70px"></div></td>
    </tr>`).join('');

  try {
    const res  = await fetch(`/pods?namespace=${encodeURIComponent(currentNamespace)}`);
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || res.statusText);

    if (!data.pods.length) {
      podsTbody.innerHTML = `<tr><td colspan="6"><div class="empty">No pods found in namespace.</div></td></tr>`;
      return;
    }

    podsTbody.innerHTML = data.pods.map(p => {
      const isPlugin = p.name.includes('plugin');
      const commsButton = isPlugin ? `
          <button class="dl-btn" onclick="downloadComms(this, '${p.name}')">
            ${downloadIcon()}
          </button>` : '';
      return `
      <tr>
        <td class="pod-name">${p.name}</td>
        <td style="color:var(--muted)">${p.ready || '-'}</td>
        <td>${badgeFor(p.status)}</td>
        <td style="color:var(--muted)">${p.restarts || '0'}</td>
        <td style="color:var(--muted)">${p.age || '-'}</td>
        <td>
        <div class="actions-cell">
          <button class="dl-btn" onclick="downloadLogs(this, '${p.name}')">
            ${downloadIcon()} Download
          </button>${commsButton}
          </div>
        </td>
      </tr>`;
    }).join('');

  } catch (e) {
    podsTbody.innerHTML = `<tr><td colspan="6"><div class="em pty" style="color:var(--red)">✗ ${e.message}</div></td></tr>`;
    showStrip(`Failed to fetch pods: ${e.message}`, 'error');
  }
}



initNamespaces();
