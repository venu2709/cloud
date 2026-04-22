/* ═══════════════════════════════════════════════════════════════
   UAT CR Tracker — Dashboard JavaScript
   Features: KPIs, Charts, Filterable Table, Pagination,
             Sorting, Refresh Popup
═══════════════════════════════════════════════════════════════ */

// ── State ──────────────────────────────────────────────────────
let allCRs       = [];
let filteredCRs  = [];
let currentPage  = 1;
const PAGE_SIZE  = 10;
let sortKey      = 'UPDATED_DATE';
let sortAsc      = false;
let statusChart  = null;
let envChart     = null;
let refreshTimer = null;
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

// ── Status → CSS class map ─────────────────────────────────────
const STATUS_CLASS = {
  'Moved To Prod':         'moved',
  'Testing In Progress':   'progress',
  'Planned To Move':       'planned',
  'Testing Needed':        'needed',
  'On Hold':               'hold',
  'Failed':                'failed'
};

const STATUS_COLORS = {
  'Moved To Prod':        '#00ff9d',
  'Testing In Progress':  '#ffb800',
  'Planned To Move':      '#a259ff',
  'Testing Needed':       '#00c8ff',
  'On Hold':              '#ff8c42',
  'Failed':               '#ff4d6d'
};

// ── Init ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  startClock();
  await loadOptions();
  await loadData();
  setupFilterListeners();
  scheduleRefreshPopup();
});

// ── Clock ──────────────────────────────────────────────────────
function startClock() {
  const el = document.getElementById('liveClock');
  function tick() {
    el.textContent = new Date().toLocaleTimeString('en-IN', { hour12: false });
  }
  tick(); setInterval(tick, 1000);
}

// ── Load Dropdown Options ──────────────────────────────────────
async function loadOptions() {
  try {
    const r    = await fetch('/api/options');
    const opts = await r.json();
    populateSelect('filterEnv',    opts.environments);
    populateSelect('filterGroup',  opts.user_groups);
    populateSelect('filterStatus', opts.statuses);
  } catch (e) { console.error('Options load failed', e); }
}

function populateSelect(id, values) {
  const sel = document.getElementById(id);
  values.forEach(v => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = v;
    sel.appendChild(opt);
  });
}

// ── Load All Data ──────────────────────────────────────────────
async function loadData() {
  showLoading(true);
  try {
    const [crsRes, statsRes] = await Promise.all([
      fetch('/api/crs'),
      fetch('/api/stats')
    ]);
    allCRs = await crsRes.json();
    const stats = await statsRes.json();
    updateKPIs(stats);
    renderCharts(stats);
    applyFilters();
  } catch (e) {
    console.error('Data load failed', e);
    document.getElementById('crTableBody').innerHTML =
      `<tr><td colspan="7"><div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <p>Failed to load data. Is the backend running?</p>
      </div></td></tr>`;
  } finally {
    showLoading(false);
  }
}

// ── KPI Cards ──────────────────────────────────────────────────
function updateKPIs(stats) {
  document.getElementById('kpiTotal').textContent = stats.total ?? 0;

  const getCount = (status) => {
    const found = stats.by_status.find(s => s.status === status);
    return found ? found.count : 0;
  };

  animateCounter('kpiProgress', getCount('Testing In Progress'));
  animateCounter('kpiMoved',    getCount('Moved To Prod'));
  animateCounter('kpiNeeded',   getCount('Testing Needed'));
  animateCounter('kpiPlanned',  getCount('Planned To Move'));
  animateCounter('kpiHold',     getCount('On Hold'));
  animateCounter('kpiFailed',   getCount('Failed'));
}

function animateCounter(id, target) {
  const el = document.getElementById(id);
  let current = 0;
  const step = Math.ceil(target / 20);
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(interval);
  }, 40);
}

// ── Charts ─────────────────────────────────────────────────────
function renderCharts(stats) {
  Chart.defaults.color = '#8899bb';
  Chart.defaults.borderColor = 'rgba(0,200,255,0.07)';

  // Pie — Status Distribution
  const pieCtx = document.getElementById('statusChart').getContext('2d');
  if (statusChart) statusChart.destroy();
  statusChart = new Chart(pieCtx, {
    type: 'doughnut',
    data: {
      labels: stats.by_status.map(s => s.status),
      datasets: [{
        data:            stats.by_status.map(s => s.count),
        backgroundColor: stats.by_status.map(s => STATUS_COLORS[s.status] || '#8899bb'),
        borderColor:     'rgba(10,14,26,0.8)',
        borderWidth:     3,
        hoverOffset:     6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { padding: 12, boxWidth: 12, font: { size: 11, family: 'Inter' } }
        },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.parsed} CRs`
          }
        }
      }
    }
  });

  // Bar — CRs per Environment
  const barCtx = document.getElementById('envChart').getContext('2d');
  if (envChart) envChart.destroy();
  envChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: stats.by_environment.map(e => e.environment),
      datasets: [{
        label: 'CRs',
        data:  stats.by_environment.map(e => e.count),
        backgroundColor: 'rgba(0,200,255,0.18)',
        borderColor:     'rgba(0,200,255,0.8)',
        borderWidth: 1,
        borderRadius: 6,
        hoverBackgroundColor: 'rgba(0,200,255,0.35)'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y} Change Requests` } }
      },
      scales: {
        x: { grid: { color: 'rgba(0,200,255,0.05)' }, ticks: { font: { size: 11 } } },
        y: {
          grid: { color: 'rgba(0,200,255,0.05)' },
          ticks: { stepSize: 1, font: { size: 11 } },
          beginAtZero: true
        }
      }
    }
  });
}

// ── Filters ────────────────────────────────────────────────────
function setupFilterListeners() {
  ['filterEnv','filterGroup','filterStatus'].forEach(id => {
    document.getElementById(id).addEventListener('change', applyFilters);
  });
  document.getElementById('searchInput').addEventListener('input', applyFilters);
}

function applyFilters() {
  const env    = document.getElementById('filterEnv').value;
  const group  = document.getElementById('filterGroup').value;
  const status = document.getElementById('filterStatus').value;
  const search = document.getElementById('searchInput').value.toLowerCase();

  filteredCRs = allCRs.filter(cr =>
    (!env    || cr.ENVIRONMENT === env)  &&
    (!group  || cr.USER_GROUP  === group) &&
    (!status || cr.STATUS      === status) &&
    (!search || cr.CR_ID.toLowerCase().includes(search) ||
                cr.CR_NAME.toLowerCase().includes(search))
  );

  sortData();
  currentPage = 1;
  renderTable();
}

function resetFilters() {
  document.getElementById('filterEnv').value    = '';
  document.getElementById('filterGroup').value  = '';
  document.getElementById('filterStatus').value = '';
  document.getElementById('searchInput').value  = '';
  applyFilters();
}

// ── Sorting ────────────────────────────────────────────────────
function sortTable(key) {
  if (sortKey === key) { sortAsc = !sortAsc; }
  else { sortKey = key; sortAsc = true; }

  document.querySelectorAll('thead th').forEach(th => th.classList.remove('sorted'));
  document.querySelectorAll('thead th').forEach(th => {
    if (th.getAttribute('onclick') === `sortTable('${key}')`) th.classList.add('sorted');
  });

  sortData();
  currentPage = 1;
  renderTable();
}

function sortData() {
  filteredCRs.sort((a, b) => {
    let va = a[sortKey] || ''; let vb = b[sortKey] || '';
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    if (va < vb) return sortAsc ? -1 : 1;
    if (va > vb) return sortAsc ?  1 : -1;
    return 0;
  });
}

// ── Table Render ───────────────────────────────────────────────
function renderTable() {
  const tbody   = document.getElementById('crTableBody');
  const total   = filteredCRs.length;
  const start   = (currentPage - 1) * PAGE_SIZE;
  const pageData = filteredCRs.slice(start, start + PAGE_SIZE);

  document.getElementById('rowCount').textContent = total;

  if (!pageData.length) {
    tbody.innerHTML = `<tr><td colspan="7">
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>No records match your filters</p>
      </div>
    </td></tr>`;
    document.getElementById('pagination').innerHTML = '';
    return;
  }

  tbody.innerHTML = pageData.map(cr => {
    const cls = STATUS_CLASS[cr.STATUS] || 'needed';
    return `
      <tr>
        <td><span class="cr-id">${cr.CR_ID}</span></td>
        <td><span class="cr-name">${cr.CR_NAME}</span></td>
        <td><span class="env-badge">${cr.ENVIRONMENT}</span></td>
        <td><span class="group-badge">${cr.USER_GROUP}</span></td>
        <td><span class="cr-desc" title="${cr.DESCRIPTION||''}">${cr.DESCRIPTION || '—'}</span></td>
        <td><span class="status-badge status-${cls}">${cr.STATUS}</span></td>
        <td style="color:var(--text-secondary);font-size:0.78rem">${cr.UPDATED_DATE || '—'}</td>
      </tr>
    `;
  }).join('');

  renderPagination(total);
}

// ── Pagination ─────────────────────────────────────────────────
function renderPagination(total) {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const pg = document.getElementById('pagination');
  if (totalPages <= 1) { pg.innerHTML = ''; return; }

  let html = `<button class="page-btn" onclick="goPage(${currentPage-1})" ${currentPage===1?'disabled':''}>‹</button>`;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
      html += `<button class="page-btn ${i===currentPage?'active':''}" onclick="goPage(${i})">${i}</button>`;
    } else if (Math.abs(i - currentPage) === 2) {
      html += `<span style="color:var(--text-muted);align-self:center">…</span>`;
    }
  }
  html += `<button class="page-btn" onclick="goPage(${currentPage+1})" ${currentPage===totalPages?'disabled':''}>›</button>`;
  pg.innerHTML = html;
}

function goPage(n) {
  const totalPages = Math.ceil(filteredCRs.length / PAGE_SIZE);
  if (n < 1 || n > totalPages) return;
  currentPage = n;
  renderTable();
  window.scrollTo({ top: document.querySelector('.table-card').offsetTop - 80, behavior: 'smooth' });
}

// ── Refresh Popup ──────────────────────────────────────────────
function scheduleRefreshPopup() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    document.getElementById('refreshPopup').classList.remove('hidden');
  }, REFRESH_INTERVAL);
}

function confirmRefresh() {
  document.getElementById('refreshPopup').classList.add('hidden');
  showLoading(true);
  loadData().then(() => scheduleRefreshPopup());
}

function dismissRefresh() {
  document.getElementById('refreshPopup').classList.add('hidden');
  scheduleRefreshPopup(); // reschedule for another 5 min
}

// ── Loading Overlay ────────────────────────────────────────────
function showLoading(show) {
  const el = document.getElementById('loadingOverlay');
  el.style.display = show ? 'flex' : 'none';
}
