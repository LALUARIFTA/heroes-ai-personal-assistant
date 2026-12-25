import '@fontsource-variable/inter';
import '@fontsource-variable/plus-jakarta-sans';
import '../../styles/dashboard.css';
import { getDefaultState } from '../../data/demo-state.js';
import { FORM_FIELDS, TABLE_SCHEMAS } from './config.js';
import { Chart, refreshIcons } from './visuals.js';

// Utilities, safe escaping & fallback avatar generator
const STORAGE_KEY = 'heroes_ai_dashboard_state_v1';
const chartRegistry = {};

function escapeHTML(val) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createFallbackAvatar(initials, bgColor) {
  const safeInit = (initials || 'H').slice(0, 2).toUpperCase();
  const bg = bgColor || '#4F46E5';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Inter, sans-serif" font-weight="700" font-size="44">${escapeHTML(safeInit)}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function useFallbackImage(image) {
  if (!(image instanceof HTMLImageElement) || image.dataset.fallbackInitials === undefined || image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = '1';
  image.src = createFallbackAvatar(image.dataset.fallbackInitials, image.dataset.fallbackColor);
}

function formatNumber(num) {
  const n = Number(num) || 0;
  return n.toLocaleString('en-US');
}

function formatCurrency(num) {
  const n = Number(num) || 0;
  return '$' + n.toLocaleString('en-US');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const styles = {
    success: 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-emerald-500/40',
    error: 'bg-rose-600 text-white border-rose-400/40',
    info: 'bg-brand-600 text-white border-brand-400/40',
  };
  const icons = {
    success: 'check-circle-2',
    error: 'alert-circle',
    info: 'sparkles',
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold animate-modal ${styles[type] || styles.success}`;
  el.innerHTML = `<i data-lucide="${icons[type] || 'info'}" class="w-4 h-4 shrink-0"></i><span>${escapeHTML(message)}</span>`;
  container.appendChild(el);
  refreshIcons();
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3100);
}

function animateCountUp(el, targetValue, prefix = '', suffix = '') {
  if (!el) return;
  const isNegative = targetValue < 0;
  const absTarget = Math.abs(targetValue);
  const duration = 520;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(absTarget * eased);
    el.textContent = (isNegative ? '-' : '') + prefix + current.toLocaleString('en-US') + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function destroyChart(id) {
  if (chartRegistry[id]) {
    try { chartRegistry[id].destroy(); } catch (_) {}
    delete chartRegistry[id];
  }
  const canvas = document.getElementById(id);
  if (canvas) {
    const existing = Chart.getChart(canvas);
    if (existing) {
      try { existing.destroy(); } catch (_) {}
    }
  }
}

function destroyAllCharts() {
  Object.keys(chartRegistry).forEach(destroyChart);
}

function loadState() {
  const defaults = getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile || {}) },
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : defaults.notifications,
      tools: Array.isArray(parsed.tools) ? parsed.tools : defaults.tools,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      messages: Array.isArray(parsed.messages) ? parsed.messages : defaults.messages,
      documents: Array.isArray(parsed.documents) ? parsed.documents : defaults.documents,
      team: Array.isArray(parsed.team) ? parsed.team : defaults.team,
      automations: Array.isArray(parsed.automations) ? parsed.automations : defaults.automations,
    };
  } catch (err) {
    return defaults;
  }
}

let appState = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    // Ignore storage quota errors gracefully
  }
}

// Ui view state (filters, sorting, pagination, bulk selection)
const uiState = {
  toolCategory: 'All Writer',
  toolTab: 'Trending',
  perfRange: '7D', // 7D, 30D, 1Y
  selectedDayFilter: null, // cross-filter from clicking chart bar
  selectedActivitySegment: null, // cross-filter from Total Activity bar
  showInlineSearch: false,
  tables: {
    tools:       { search: '', filter: 'ALL', sortKey: 'rating',    sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
    projects:    { search: '', filter: 'ALL', sortKey: 'progress',  sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
    messages:    { search: '', filter: 'ALL', sortKey: 'tokens',    sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
    documents:   { search: '', filter: 'ALL', sortKey: 'score',     sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
    team:        { search: '', filter: 'ALL', sortKey: 'creditsUsed', sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
    automations: { search: '', filter: 'ALL', sortKey: 'runs',      sortDir: 'desc', page: 1, pageSize: 5, selected: [] },
  },
  modalContext: null,
  confirmCallback: null,
};

const NAV_ITEMS = [
  { id: 'home',        icon: 'home',           label: 'Overview' },
  { id: 'tools',       icon: 'bar-chart-2',    label: 'AI Tools' },
  { id: 'messages',    icon: 'message-square', label: 'AI Chat Hub' },
  { id: 'documents',   icon: 'file-text',      label: 'Documents' },
  { id: 'team',        icon: 'users',          label: 'Team & Access' },
  { id: 'automations', icon: 'zap',            label: 'Automations' },
  { id: 'settings',    icon: 'settings',       label: 'Settings' },
];

const TOOL_CATEGORIES = [
  'All Writer',
  'Favorites',
  'Writing & Content',
  'IELTS',
  'Academic & Education',
  'Research & PHD',
];

// Theme, sidebar & dropdown controls
function applyTheme() {
  const isDark = appState.theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);

  const lightBtn = document.getElementById('theme-light-btn');
  const darkBtn = document.getElementById('theme-dark-btn');
  if (lightBtn && darkBtn) {
    if (isDark) {
      lightBtn.className = 'w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-all';
      darkBtn.className = 'w-7 h-7 rounded-full flex items-center justify-center bg-brand-600 text-white shadow-sm transition-all';
    } else {
      lightBtn.className = 'w-7 h-7 rounded-full flex items-center justify-center bg-white text-slate-900 shadow-sm transition-all';
      darkBtn.className = 'w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 transition-all';
    }
  }
}

function setTheme(mode) {
  appState.theme = mode === 'dark' ? 'dark' : 'light';
  saveState();
  applyTheme();
  renderActiveView(false);
  showToast(mode === 'dark' ? 'Obsidian Dark Mode diaktifkan' : 'Clean Light Mode diaktifkan', 'info');
}

function openMobileSidebar() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('mobile-sidebar-backdrop');
  if (sb) sb.classList.remove('-translate-x-full');
  if (bd) bd.classList.remove('hidden');
}

function closeMobileSidebar() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('mobile-sidebar-backdrop');
  if (sb) sb.classList.add('-translate-x-full');
  if (bd) bd.classList.add('hidden');
}

function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  nav.innerHTML = NAV_ITEMS.map(item => {
    const active = appState.activeMenu === item.id;
    return `
      <button
        onclick="switchMenu('${item.id}')"
        class="nav-btn relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
          active
            ? 'bg-brand-600 text-white shadow-nav-glow scale-105'
            : 'text-slate-400 hover:text-white hover:bg-white/10'
        }"
        aria-label="${escapeHTML(item.label)}"
        aria-current="${active ? 'page' : 'false'}"
      >
        <i data-lucide="${item.icon}" class="w-[19px] h-[19px]"></i>
        <span class="sidebar-tooltip hidden lg:block absolute left-14 bg-slate-900 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-xl border border-white/10 z-50">
          ${escapeHTML(item.label)}
        </span>
      </button>
    `;
  }).join('');
  refreshIcons();
}

function renderNotifications() {
  const list = document.getElementById('notif-list');
  const dot = document.getElementById('notif-dot');
  const badge = document.getElementById('notif-unread-badge');
  if (!list) return;

  const unreadCount = appState.notifications.filter(n => !n.read).length;
  if (dot) dot.classList.toggle('hidden', unreadCount === 0);
  if (badge) {
    badge.textContent = unreadCount > 0 ? `${unreadCount} baru` : 'Semua dibaca';
  }

  const toneMap = {
    emerald: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    brand: 'bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400',
    amber: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
    slate: 'bg-slate-100 dark:bg-obsidian-700 text-slate-600 dark:text-slate-300',
  };

  list.innerHTML = appState.notifications.map(n => `
    <button onclick="markNotifRead('${n.id}')" class="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-obsidian-700/60 transition-colors flex items-start gap-3 ${n.read ? 'opacity-65' : ''}">
      <span class="mt-0.5 w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${toneMap[n.tone] || toneMap.brand}">
        <i data-lucide="${n.read ? 'check' : 'sparkles'}" class="w-4 h-4"></i>
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">${escapeHTML(n.title)}</p>
          ${!n.read ? '<span class="w-2 h-2 rounded-full bg-brand-600 shrink-0"></span>' : ''}
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">${escapeHTML(n.desc)}</p>
        <p class="text-[10px] text-slate-400 mt-1">${escapeHTML(n.time)}</p>
      </div>
    </button>
  `).join('');
  refreshIcons();
}

function markNotifRead(id) {
  const target = appState.notifications.find(n => n.id === id);
  if (target && !target.read) {
    target.read = true;
    saveState();
    renderNotifications();
  }
}

function markAllNotifsRead() {
  appState.notifications.forEach(n => n.read = true);
  saveState();
  renderNotifications();
  showToast('Semua notifikasi ditandai sudah dibaca', 'info');
}

function toggleDropdown(name) {
  const notif = document.getElementById('notif-dropdown');
  const prof = document.getElementById('profile-dropdown');
  if (name === 'notif') {
    if (prof) prof.classList.add('hidden');
    if (notif) notif.classList.toggle('hidden');
  } else if (name === 'profile') {
    if (notif) notif.classList.add('hidden');
    if (prof) prof.classList.toggle('hidden');
  }
}

function closeAllDropdowns() {
  ['notif-dropdown', 'profile-dropdown'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}

function focusGlobalSearch() {
  const searchInput = document.querySelector('#main-content input[data-table-search="true"]');
  if (searchInput) {
    searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => searchInput.focus(), 250);
  } else if (appState.activeMenu === 'tools') {
    uiState.showInlineSearch = true;
    renderActiveView(false);
  } else {
    switchMenu('tools');
  }
}

function switchMenu(menuId) {
  if (!NAV_ITEMS.some(n => n.id === menuId)) return;
  appState.activeMenu = menuId;
  saveState();
  closeMobileSidebar();
  closeAllDropdowns();
  renderSidebar();
  updateTopbarHeader();
  renderActiveView(true);
  const main = document.getElementById('main-content');
  if (main) main.scrollTop = 0;
}

function updateTopbarHeader() {
  const titleEl = document.getElementById('topbar-title');
  const subEl = document.getElementById('topbar-subtitle');
  const userEl = document.getElementById('topbar-username');
  if (userEl) userEl.textContent = appState.profile.fullName;

  const meta = {
    home:        { t: `Good morning, ${appState.profile.greetingName}!`, s: 'Ringkasan eksekutif performa workspace Heroes AI Anda.' },
    tools:       { t: `Good morning, ${appState.profile.greetingName}!`, s: 'How can we assist you today?' },
    messages:    { t: 'AI Chat & Prompt Hub', s: 'Kelola percakapan asisten, konsumsi token, dan latensi respons.' },
    documents:   { t: 'Documents & Prompt Library', s: 'Arsip naskah, skor kualitas tulisan, dan template produktivitas.' },
    team:        { t: 'Team & Access Control', s: 'Kelola kolaborator, hak akses, dan pemakaian kredit AI.' },
    automations: { t: 'Automations & Workflows', s: 'Orkestrasi alur kerja otomatis dengan pemantauan keandalan real-time.' },
    settings:    { t: 'Workspace Settings', s: 'Kustomisasi identitas Heroes, preferensi tema, dan manajemen data.' },
  };
  const cur = meta[appState.activeMenu] || meta.tools;
  if (titleEl) titleEl.textContent = cur.t;
  if (subEl) subEl.textContent = cur.s;
}

// Derived real-time metrics (synchronized with crud)
function computeToolMetrics() {
  const tools = appState.tools;
  const totalEarned = tools.reduce((acc, t) => acc + (Number(t.creditsEarned) || 0), 0);
  const totalLost = tools.reduce((acc, t) => acc + (Number(t.creditsLost) || 0), 0);

  // Baseline counts scaled neatly with user CRUD additions/deletions
  const inProgressBase = tools.filter(t => t.status === 'In Progress').length;
  const completedBase = tools.filter(t => t.status === 'Completed').length;
  const upcomingBase = tools.filter(t => t.status === 'Up Coming').length;

  // Mirror reference ratio cleanly while reflecting live CRUD deltas
  const inProgress = Math.max(0, 6 + inProgressBase);
  const completed = Math.max(0, 9 + completedBase);
  const upcoming = Math.max(0, 12 + upcomingBase);
  const totalTasks = Math.max(1, inProgress + completed + upcoming);

  const pctInProgress = Math.round((inProgress / totalTasks) * 100);
  const pctCompleted = Math.round((completed / totalTasks) * 100);
  const pctUpcoming = Math.max(0, 100 - pctInProgress - pctCompleted);
  const totalActivityPct = Math.min(100, Math.round(((completed + inProgress * 0.72) / totalTasks) * 100));

  const growthPct = totalLost > 0 ? (((totalEarned / totalLost) * 116.2)).toFixed(2).replace('.', ',') : '235,21';

  // Build 7-day capsule bar values dynamically from tools + range multiplier
  const rangeMult = uiState.perfRange === '30D' ? 1.18 : (uiState.perfRange === '1Y' ? 1.32 : 1);
  const baseDays = [38, 66, 48, 62, 54, 29, 52];
  const dayBoost = [0, 0, 0, 0, 0, 0, 0];
  tools.forEach(t => {
    const idx = Number(t.dayIndex);
    if (idx >= 0 && idx < 7) {
      dayBoost[idx] += Math.round((Number(t.creditsEarned) || 0) / 35);
    }
  });
  const daySeries = baseDays.map((b, i) => Math.min(96, Math.round((b + dayBoost[i]) * rangeMult)));

  return {
    creditScore: totalEarned,
    lossScore: -Math.abs(totalLost),
    growthPct,
    inProgress,
    completed,
    upcoming,
    pctInProgress,
    pctCompleted,
    pctUpcoming,
    totalActivityPct,
    daySeries,
  };
}

// View router & page renderers
function renderActiveView(withCountUp = true) {
  destroyAllCharts();
  const container = document.getElementById('main-content');
  if (!container) return;

  switch (appState.activeMenu) {
    case 'tools':
      renderToolsView(container, withCountUp);
      break;
    case 'home':
      renderHomeView(container, withCountUp);
      break;
    case 'messages':
      renderMessagesView(container, withCountUp);
      break;
    case 'documents':
      renderDocumentsView(container, withCountUp);
      break;
    case 'team':
      renderTeamView(container, withCountUp);
      break;
    case 'automations':
      renderAutomationsView(container, withCountUp);
      break;
    case 'settings':
      renderSettingsView(container);
      break;
    default:
      renderToolsView(container, withCountUp);
  }
  refreshIcons();
}

/* -------------------------------------------------------------------------
   VIEW A: AI TOOLS (100% 1:1 VISUAL CLONE OF REFERENCE + SYNCED CRUD TABLE)
   ------------------------------------------------------------------------- */
function renderToolsView(container, withCountUp) {
  const m = computeToolMetrics();

  // Filter hero cards by category, tab & optional inline search
  const tState = uiState.tables.tools;
  const filteredCards = appState.tools.filter(tool => {
    const catOk =
      uiState.toolCategory === 'All Writer' ||
      (uiState.toolCategory === 'Favorites' ? tool.favorite : tool.category === uiState.toolCategory);
    const tabOk =
      uiState.toolTab === 'Trending'
        ? true
        : tool.tag === uiState.toolTab;
    const q = (tState.search || '').trim().toLowerCase();
    const searchOk = !q || tool.name.toLowerCase().includes(q) || tool.description.toLowerCase().includes(q) || tool.category.toLowerCase().includes(q);
    return catOk && tabOk && searchOk;
  });

  const displayCards = filteredCards.slice(0, 3);

  const toneStyle = {
    rose:    'bg-rose-50 dark:bg-rose-500/15 text-rose-500 dark:text-rose-400',
    brand:   'bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    amber:   'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
    violet:  'bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400',
  };

  container.innerHTML = `
    <div class="space-y-6">

      <!-- HERO CENTER SECTION (1:1 Match) -->
      <section class="text-center pt-1 pb-1 animate-enter stagger-1">
        <div class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-accent-100 dark:bg-accent-500/20 text-amber-800 dark:text-amber-300 text-[11px] font-semibold tracking-wide mb-3">
          <span>Get Early Access</span>
        </div>
        <h2 class="font-display text-2xl sm:text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
          AI Personal Assistant Tools
        </h2>
        <p class="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 max-w-lg mx-auto mt-2 leading-relaxed">
          Smart, task-focused Heroes AI tools designed to boost productivity, streamline writing and support your academic and professional goals.
        </p>

        <!-- Category Pills Row (1:1 Match) -->
        <div class="flex flex-wrap items-center justify-center gap-2 mt-5">
          ${TOOL_CATEGORIES.map(cat => {
            const active = uiState.toolCategory === cat;
            return `
              <button onclick="setToolCategory('${escapeHTML(cat)}')"
                class="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30'
                    : 'bg-white dark:bg-obsidian-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-obsidian-700 hover:border-brand-300 dark:hover:border-brand-500/40'
                }">
                ${escapeHTML(cat)}
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- TOOLBAR: Trending / Popular / New + Search & Filter Buttons (1:1 Match) -->
      <section class="flex flex-wrap items-center justify-between gap-3 animate-enter stagger-2">
        <div class="inline-flex items-center bg-white dark:bg-obsidian-800 p-1 rounded-xl border border-slate-200/60 dark:border-obsidian-700 shadow-xs">
          ${['Trending', 'Popular', 'New'].map(tab => {
            const active = uiState.toolTab === tab;
            return `
              <button onclick="setToolTab('${tab}')"
                class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-slate-100 dark:bg-obsidian-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }">
                ${tab}
              </button>
            `;
          }).join('')}
        </div>

        <div class="flex items-center gap-2">
          ${uiState.showInlineSearch ? `
            <div class="relative animate-modal">
              <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input type="text"
                     data-table-search="true"
                     value="${escapeHTML(tState.search)}"
                     oninput="handleTableSearch('tools', this.value)"
                     placeholder="Cari AI tool..."
                     class="w-44 sm:w-56 pl-8 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-obsidian-800 border border-brand-300 dark:border-brand-500/50 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
            </div>
          ` : ''}
          <button onclick="toggleInlineToolSearch()" title="Cari AI Tools" class="w-9 h-9 rounded-xl bg-white dark:bg-obsidian-800 border border-slate-200/70 dark:border-obsidian-700 shadow-xs flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-brand-400 hover:text-brand-600 transition-all">
            <i data-lucide="search" class="w-4 h-4"></i>
          </button>
          <button onclick="openCrudModal('tools', null)" title="Filter & Tambah AI Tool" class="h-9 px-3.5 rounded-xl bg-white dark:bg-obsidian-800 border border-slate-200/70 dark:border-obsidian-700 shadow-xs flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-brand-400 hover:text-brand-600 transition-all">
            <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i>
            <span>Filter</span>
          </button>
        </div>
      </section>

      <!-- 3-COLUMN FEATURED AI TOOL CARDS (1:1 Match) -->
      <section class="grid grid-cols-1 md:grid-cols-3 gap-5 animate-enter stagger-3">
        ${displayCards.length > 0 ? displayCards.map(tool => `
          <article onclick="openDetailDrawer('tools', '${tool.id}')"
            class="tool-card cursor-pointer bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700/80 shadow-card hover:shadow-card-hover hover:border-brand-200 dark:hover:border-brand-500/30 flex flex-col justify-between group">
            <div>
              <div class="flex items-start justify-between gap-2 mb-3.5">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center ${toneStyle[tool.tone] || toneStyle.brand}">
                  <i data-lucide="${escapeHTML(tool.icon || 'sparkles')}" class="w-5 h-5"></i>
                </div>
                <button onclick="event.stopPropagation(); toggleToolFavorite('${tool.id}')" title="${tool.favorite ? 'Hapus dari Favorit' : 'Tambahkan ke Favorit'}"
                  class="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 dark:text-slate-600 hover:text-accent-500 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors">
                  <i data-lucide="star" class="w-4 h-4 ${tool.favorite ? 'fill-accent-500 text-accent-500' : ''}"></i>
                </button>
              </div>
              <h3 class="font-display text-[15px] font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                ${escapeHTML(tool.name)}
              </h3>
              <div class="flex items-center gap-1.5 mt-1.5 mb-2.5">
                <i data-lucide="star" class="w-3.5 h-3.5 fill-accent-500 text-accent-500"></i>
                <span class="text-xs font-bold text-slate-700 dark:text-slate-200">${Number(tool.rating).toFixed(1)}</span>
                <span class="text-[11px] text-slate-400">• ${escapeHTML(tool.category)}</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                ${escapeHTML(tool.description)}
              </p>
            </div>
          </article>
        `).join('') : `
          <div class="md:col-span-3 bg-white dark:bg-obsidian-800 rounded-2xl p-8 text-center border border-dashed border-slate-200 dark:border-obsidian-700">
            <p class="text-sm font-semibold text-slate-700 dark:text-slate-200">Tidak ada AI tool pada kategori/tab ini.</p>
            <button onclick="resetToolShowcaseFilters()" class="mt-3 px-4 py-1.5 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700">Reset Filter</button>
          </div>
        `}
      </section>

      <!-- ASYMMETRIC ANALYTICS ROW: PERFORMANCE (8 col) + TOTAL ACTIVITY (4 col) (1:1 Match) -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-enter stagger-4">

        <!-- LEFT: PERFORMANCE CARD -->
        <div class="lg:col-span-8 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700/80 shadow-card flex flex-col justify-between">
          <div class="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div class="flex items-center gap-3.5">
              <div class="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm shadow-brand-600/30">
                <i data-lucide="pie-chart" class="w-5 h-5"></i>
              </div>
              <div>
                <h3 class="font-display text-base font-bold text-slate-900 dark:text-white leading-tight">Performance</h3>
                <p class="text-xs text-slate-400 dark:text-slate-400 mt-0.5">Total performance progress stats</p>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <!-- Time Range Switcher -->
              <div class="inline-flex bg-slate-100 dark:bg-obsidian-900/70 rounded-lg p-0.5 text-[11px] font-semibold">
                ${['7D', '30D', '1Y'].map(r => `
                  <button onclick="setPerfRange('${r}')" class="px-2 py-1 rounded-md transition-all ${uiState.perfRange === r ? 'bg-white dark:bg-obsidian-700 text-brand-600 dark:text-brand-300 shadow-2xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}">${r}</button>
                `).join('')}
              </div>
              <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                <span>▲</span> +${escapeHTML(m.growthPct)}%
              </span>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            <!-- Sub-KPI 1: Credit Score -->
            <div class="sm:col-span-3 rounded-2xl border border-slate-100 dark:border-obsidian-700 bg-slate-50/40 dark:bg-obsidian-900/40 p-4 flex flex-col justify-between min-h-[146px]">
              <div class="w-9 h-9 rounded-xl bg-white dark:bg-obsidian-800 border border-slate-200/60 dark:border-obsidian-700 flex items-center justify-center text-slate-700 dark:text-slate-200">
                <i data-lucide="credit-card" class="w-4 h-4"></i>
              </div>
              <div>
                <p class="text-[11px] font-medium text-slate-400 mb-1">Credit Score</p>
                <p id="kpi-credit-score" class="font-display text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">${formatNumber(m.creditScore)}</p>
              </div>
            </div>

            <!-- Sub-KPI 2: Loss Credit Score -->
            <div class="sm:col-span-3 rounded-2xl border border-slate-100 dark:border-obsidian-700 bg-slate-50/40 dark:bg-obsidian-900/40 p-4 flex flex-col justify-between min-h-[146px]">
              <div class="w-9 h-9 rounded-xl bg-white dark:bg-obsidian-800 border border-slate-200/60 dark:border-obsidian-700 flex items-center justify-center text-slate-700 dark:text-slate-200">
                <i data-lucide="wallet" class="w-4 h-4"></i>
              </div>
              <div>
                <p class="text-[11px] font-medium text-slate-400 mb-1">Loss Credit Score</p>
                <p id="kpi-loss-score" class="font-display text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">${formatNumber(m.lossScore)}</p>
              </div>
            </div>

            <!-- Right: 7-Bar Interactive Capsule Chart (Chart.js) -->
            <div class="sm:col-span-6 flex flex-col justify-between">
              <div class="relative h-[152px] w-full">
                <canvas id="chart-performance-bars"></canvas>
              </div>
              ${uiState.selectedDayFilter !== null ? `
                <div class="mt-1 flex items-center justify-between text-[11px] text-brand-600 dark:text-brand-400">
                  <span>Filter aktif: hari ${['SUN','TUE','WED','THU','FRI','SAT','SUN'][uiState.selectedDayFilter]}</span>
                  <button onclick="clearDayFilter()" class="underline font-semibold">Reset</button>
                </div>
              ` : ''}
            </div>
          </div>
        </div>

        <!-- RIGHT: TOTAL ACTIVITY CARD (1:1 Match) -->
        <div class="lg:col-span-4 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700/80 shadow-card flex flex-col justify-between">
          <div>
            <div class="flex items-baseline gap-3 mb-4">
              <span id="kpi-activity-pct" class="font-display text-[36px] font-extrabold text-slate-900 dark:text-white leading-none tracking-tight">${m.totalActivityPct}%</span>
              <span class="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Activity</span>
            </div>

            <!-- 3-Segment Interactive Progress Bar -->
            <div class="flex items-center gap-1.5 h-2.5 w-full mb-2">
              <button onclick="toggleActivityCrossFilter('In Progress')" title="Filter In Progress (${m.pctInProgress}%)"
                style="width: ${Math.max(12, m.pctInProgress)}%"
                class="h-full rounded-full bg-violet-600 hover:brightness-110 transition-all ${uiState.selectedActivitySegment && uiState.selectedActivitySegment !== 'In Progress' ? 'opacity-35' : ''}"></button>
              <button onclick="toggleActivityCrossFilter('Completed')" title="Filter Completed (${m.pctCompleted}%)"
                style="width: ${Math.max(12, m.pctCompleted)}%"
                class="h-full rounded-full bg-brand-600 hover:brightness-110 transition-all ${uiState.selectedActivitySegment && uiState.selectedActivitySegment !== 'Completed' ? 'opacity-35' : ''}"></button>
              <button onclick="toggleActivityCrossFilter('Up Coming')" title="Filter Up Coming (${m.pctUpcoming}%)"
                style="width: ${Math.max(12, m.pctUpcoming)}%"
                class="h-full rounded-full bg-accent-500 hover:brightness-110 transition-all ${uiState.selectedActivitySegment && uiState.selectedActivitySegment !== 'Up Coming' ? 'opacity-35' : ''}"></button>
            </div>

            <div class="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-5">
              <span>${m.pctInProgress}%</span>
              <span>${m.pctCompleted}%</span>
              <span>${m.pctUpcoming}%</span>
            </div>
          </div>

          <!-- 3-Column Status Summary Box -->
          <div class="bg-[#F5F6FA] dark:bg-obsidian-900/60 rounded-2xl p-4 grid grid-cols-3 gap-2 text-center">
            <button onclick="toggleActivityCrossFilter('In Progress')" class="rounded-xl py-1.5 hover:bg-white dark:hover:bg-obsidian-800 transition-colors ${uiState.selectedActivitySegment === 'In Progress' ? 'bg-white dark:bg-obsidian-800 ring-1 ring-violet-500/40' : ''}">
              <span class="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block mb-1.5"></span>
              <p id="kpi-inprogress" class="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight">${m.inProgress}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">In Progress</p>
            </button>
            <button onclick="toggleActivityCrossFilter('Completed')" class="rounded-xl py-1.5 hover:bg-white dark:hover:bg-obsidian-800 transition-colors ${uiState.selectedActivitySegment === 'Completed' ? 'bg-white dark:bg-obsidian-800 ring-1 ring-brand-500/40' : ''}">
              <span class="w-2.5 h-2.5 rounded-full bg-brand-600 inline-block mb-1.5"></span>
              <p id="kpi-completed" class="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight">${m.completed}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Completed</p>
            </button>
            <button onclick="toggleActivityCrossFilter('Up Coming')" class="rounded-xl py-1.5 hover:bg-white dark:hover:bg-obsidian-800 transition-colors ${uiState.selectedActivitySegment === 'Up Coming' ? 'bg-white dark:bg-obsidian-800 ring-1 ring-accent-500/40' : ''}">
              <span class="w-2.5 h-2.5 rounded-full bg-accent-500 inline-block mb-1.5"></span>
              <p id="kpi-upcoming" class="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight">${m.upcoming}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Up Coming</p>
            </button>
          </div>
        </div>
      </section>

      <!-- SYNCHRONIZED INTERACTIVE CRUD TABLE (SCROLLABLE BELOW THE FOLD) -->
      <section class="animate-enter stagger-5">
        ${renderManagedTable('tools')}
      </section>
    </div>
  `;

  if (withCountUp) {
    animateCountUp(document.getElementById('kpi-credit-score'), m.creditScore);
    animateCountUp(document.getElementById('kpi-loss-score'), m.lossScore);
    animateCountUp(document.getElementById('kpi-activity-pct'), m.totalActivityPct, '', '%');
    animateCountUp(document.getElementById('kpi-inprogress'), m.inProgress);
    animateCountUp(document.getElementById('kpi-completed'), m.completed);
    animateCountUp(document.getElementById('kpi-upcoming'), m.upcoming);
  }

  initPerformanceCapsuleChart(m.daySeries);
}

function initPerformanceCapsuleChart(seriesData) {
  const canvas = document.getElementById('chart-performance-bars');
  if (!canvas) return;
  destroyChart('chart-performance-bars');

  const ctx = canvas.getContext('2d');
  const isDark = appState.theme === 'dark';
  const labels = ['SUN', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  const gradient = ctx.createLinearGradient(0, 0, 0, 150);
  gradient.addColorStop(0, '#818CF8');
  gradient.addColorStop(1, '#4F46E5');

  const activeGrad = ctx.createLinearGradient(0, 0, 0, 150);
  activeGrad.addColorStop(0, '#FBBF24');
  activeGrad.addColorStop(1, '#F59E0B');

  const barColors = seriesData.map((_, idx) =>
    uiState.selectedDayFilter === idx ? activeGrad : gradient
  );

  // Custom plugin to draw 1:1 pill track background behind each bar
  const capsuleTrackPlugin = {
    id: 'capsuleTrack',
    beforeDatasetsDraw(chart) {
      const { ctx: c, chartArea, scales } = chart;
      if (!chartArea || !scales.x) return;
      const meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data) return;
      c.save();
      c.fillStyle = isDark ? 'rgba(99, 102, 241, 0.14)' : '#EEF2FF';
      meta.data.forEach(bar => {
        const w = bar.width || 22;
        const x = bar.x - w / 2;
        const y = chartArea.top;
        const h = chartArea.bottom - chartArea.top;
        const r = Math.min(10, w / 2);
        c.beginPath();
        if (typeof c.roundRect === 'function') {
          c.roundRect(x, y, w, h, r);
        } else {
          c.rect(x, y, w, h);
        }
        c.fill();
      });
      c.restore();
    }
  };

  chartRegistry['chart-performance-bars'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Performance Index',
        data: seriesData,
        backgroundColor: barColors,
        hoverBackgroundColor: '#4338CA',
        borderRadius: 10,
        borderSkipped: false,
        barPercentage: 0.68,
        categoryPercentage: 0.82,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      onClick: (_, elements) => {
        if (elements && elements.length > 0) {
          const idx = elements[0].index;
          uiState.selectedDayFilter = uiState.selectedDayFilter === idx ? null : idx;
          uiState.tables.tools.page = 1;
          renderActiveView(false);
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? '#0B0D14' : '#0F172A',
          titleColor: '#F8FAFC',
          bodyColor: '#E2E8F0',
          padding: 10,
          cornerRadius: 10,
          displayColors: false,
          callbacks: {
            title: (items) => `Hari: ${items[0].label} (${uiState.perfRange})`,
            label: (ctxItem) => `Skor Aktivitas: ${ctxItem.parsed.y} pts (Klik untuk filter)`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: isDark ? '#94A3B8' : '#94A3B8',
            font: { size: 10, weight: 600, family: 'Inter Variable, system-ui, sans-serif' }
          }
        },
        y: {
          display: false,
          min: 0,
          max: 100
        }
      }
    },
    plugins: [capsuleTrackPlugin]
  });
}

/* -------------------------------------------------------------------------
   VIEW B: HOME (EXECUTIVE OVERVIEW + DUAL CHARTS + PROJECTS CRUD)
   ------------------------------------------------------------------------- */
function renderHomeView(container, withCountUp) {
  const totalBudget = appState.projects.reduce((s, p) => s + (Number(p.budget) || 0), 0);
  const avgProgress = appState.projects.length
    ? Math.round(appState.projects.reduce((s, p) => s + (Number(p.progress) || 0), 0) / appState.projects.length)
    : 0;
  const activeTeam = appState.team.filter(u => u.status === 'Active').length;
  const totalRuns = appState.automations.reduce((s, a) => s + (Number(a.runs) || 0), 0);

  container.innerHTML = `
    <div class="space-y-6">
      <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 animate-enter stagger-1">
        <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700/80 shadow-card">
          <div class="flex items-center justify-between mb-3">
            <span class="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center"><i data-lucide="briefcase" class="w-5 h-5"></i></span>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">+18.4%</span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Total Anggaran Proyek</p>
          <p id="home-kpi-budget" class="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">${formatCurrency(totalBudget)}</p>
        </div>

        <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700/80 shadow-card">
          <div class="flex items-center justify-between mb-3">
            <span class="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center"><i data-lucide="trending-up" class="w-5 h-5"></i></span>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400">${appState.projects.length} proyek</span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Rata-Rata Progres</p>
          <p id="home-kpi-progress" class="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">${avgProgress}%</p>
        </div>

        <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700/80 shadow-card">
          <div class="flex items-center justify-between mb-3">
            <span class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center"><i data-lucide="users" class="w-5 h-5"></i></span>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">Online</span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Anggota Tim Aktif</p>
          <p id="home-kpi-team" class="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">${activeTeam}</p>
        </div>

        <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700/80 shadow-card">
          <div class="flex items-center justify-between mb-3">
            <span class="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center"><i data-lucide="zap" class="w-5 h-5"></i></span>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400">98.1% SLA</span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">Eksekusi Otomasi</p>
          <p id="home-kpi-runs" class="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">${formatNumber(totalRuns)}</p>
        </div>
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-enter stagger-2">
        <div class="lg:col-span-8 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700/80 shadow-card">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-display text-base font-bold text-slate-900 dark:text-white">Tren Produktivitas & Kredit AI</h3>
              <p class="text-xs text-slate-400">Klik legend untuk menyembunyikan/menampilkan seri data</p>
            </div>
          </div>
          <div class="h-64 w-full"><canvas id="chart-home-area"></canvas></div>
        </div>
        <div class="lg:col-span-4 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700/80 shadow-card">
          <h3 class="font-display text-base font-bold text-slate-900 dark:text-white mb-1">Distribusi Departemen</h3>
          <p class="text-xs text-slate-400 mb-4">Berdasarkan proyek aktif di workspace</p>
          <div class="h-64 w-full"><canvas id="chart-home-donut"></canvas></div>
        </div>
      </section>

      <section class="animate-enter stagger-3">
        ${renderManagedTable('projects')}
      </section>
    </div>
  `;

  if (withCountUp) {
    animateCountUp(document.getElementById('home-kpi-budget'), totalBudget, '$');
    animateCountUp(document.getElementById('home-kpi-progress'), avgProgress, '', '%');
    animateCountUp(document.getElementById('home-kpi-team'), activeTeam);
    animateCountUp(document.getElementById('home-kpi-runs'), totalRuns);
  }

  initHomeCharts();
}

function initHomeCharts() {
  const isDark = appState.theme === 'dark';
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)';
  const textColor = isDark ? '#94A3B8' : '#64748B';

  const areaCanvas = document.getElementById('chart-home-area');
  if (areaCanvas) {
    destroyChart('chart-home-area');
    const ctx = areaCanvas.getContext('2d');
    const g1 = ctx.createLinearGradient(0, 0, 0, 240);
    g1.addColorStop(0, 'rgba(79,70,229,0.28)');
    g1.addColorStop(1, 'rgba(79,70,229,0.0)');

    const avgP = appState.projects.length ? Math.round(appState.projects.reduce((s, p) => s + Number(p.progress || 0), 0) / appState.projects.length) : 65;

    chartRegistry['chart-home-area'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
        datasets: [
          {
            label: 'Output AI (Kredit)',
            data: [1240, 1490, 1780, 2020, 2260, computeToolMetrics().creditScore],
            borderColor: '#4F46E5',
            backgroundColor: g1,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: 'Indeks Efisiensi',
            data: [980, 1120, 1340, 1480, 1650, avgP * 24],
            borderColor: '#F59E0B',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            tension: 0.4,
            pointRadius: 3,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { color: textColor, usePointStyle: true, boxWidth: 8 } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor } },
          y: { grid: { color: gridColor }, ticks: { color: textColor } }
        }
      }
    });
  }

  const donutCanvas = document.getElementById('chart-home-donut');
  if (donutCanvas) {
    destroyChart('chart-home-donut');
    const counts = {};
    appState.projects.forEach(p => { counts[p.department] = (counts[p.department] || 0) + 1; });
    chartRegistry['chart-home-donut'] = new Chart(donutCanvas.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(counts),
        datasets: [{
          data: Object.values(counts),
          backgroundColor: ['#4F46E5', '#F59E0B', '#10B981', '#7C3AED', '#F43F5E'],
          borderWidth: 0,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: { legend: { position: 'bottom', labels: { color: textColor, usePointStyle: true, padding: 14 } } }
      }
    });
  }
}

/* -------------------------------------------------------------------------
   VIEW C: MESSAGES / AI CHAT HUB
   ------------------------------------------------------------------------- */
function renderMessagesView(container, withCountUp) {
  const totalTokens = appState.messages.reduce((s, x) => s + (Number(x.tokens) || 0), 0);
  const avgLatency = appState.messages.length
    ? Math.round(appState.messages.reduce((s, x) => s + (Number(x.latencyMs) || 0), 0) / appState.messages.length)
    : 0;

  container.innerHTML = `
    <div class="space-y-6">
      <section class="grid grid-cols-1 md:grid-cols-3 gap-5 animate-enter stagger-1">
        <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700 shadow-card">
          <p class="text-xs text-slate-500 dark:text-slate-400">Total Sesi Percakapan</p>
          <p id="msg-kpi-count" class="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">${appState.messages.length}</p>
        </div>
        <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700 shadow-card">
          <p class="text-xs text-slate-500 dark:text-slate-400">Konsumsi Token Aktif</p>
          <p id="msg-kpi-tokens" class="font-display text-2xl font-extrabold text-brand-600 dark:text-brand-400 mt-1">${formatNumber(totalTokens)}</p>
        </div>
        <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700 shadow-card">
          <p class="text-xs text-slate-500 dark:text-slate-400">Rata-Rata Latensi Model</p>
          <p id="msg-kpi-lat" class="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">${avgLatency} ms</p>
        </div>
      </section>

      <section class="bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700 shadow-card animate-enter stagger-2">
        <h3 class="font-display text-base font-bold text-slate-900 dark:text-white mb-1">Volume Token per Sesi</h3>
        <p class="text-xs text-slate-400 mb-4">Terhubung langsung dengan tabel sesi percakapan di bawah</p>
        <div class="h-56 w-full"><canvas id="chart-messages-bar"></canvas></div>
      </section>

      <section class="animate-enter stagger-3">
        ${renderManagedTable('messages')}
      </section>
    </div>
  `;

  if (withCountUp) {
    animateCountUp(document.getElementById('msg-kpi-count'), appState.messages.length);
    animateCountUp(document.getElementById('msg-kpi-tokens'), totalTokens);
    animateCountUp(document.getElementById('msg-kpi-lat'), avgLatency, '', ' ms');
  }

  const canvas = document.getElementById('chart-messages-bar');
  if (canvas) {
    destroyChart('chart-messages-bar');
    const isDark = appState.theme === 'dark';
    const textColor = isDark ? '#94A3B8' : '#64748B';
    chartRegistry['chart-messages-bar'] = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: appState.messages.map(m => m.title.slice(0, 18) + (m.title.length > 18 ? '…' : '')),
        datasets: [{
          label: 'Tokens',
          data: appState.messages.map(m => Number(m.tokens) || 0),
          backgroundColor: '#4F46E5',
          borderRadius: 10,
          maxBarThickness: 42
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor } },
          y: { grid: { color: isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)' }, ticks: { color: textColor } }
        }
      }
    });
  }
}

/* -------------------------------------------------------------------------
   VIEW D: DOCUMENTS & PROMPT LIBRARY
   ------------------------------------------------------------------------- */
function renderDocumentsView(container, withCountUp) {
  const totalWords = appState.documents.reduce((s, d) => s + (Number(d.words) || 0), 0);
  const avgScore = appState.documents.length
    ? Math.round(appState.documents.reduce((s, d) => s + (Number(d.score) || 0), 0) / appState.documents.length)
    : 0;

  container.innerHTML = `
    <div class="space-y-6">
      <section class="grid grid-cols-1 md:grid-cols-3 gap-5 animate-enter stagger-1">
        ${appState.documents.slice(0, 3).map(doc => `
          <div onclick="openDetailDrawer('documents', '${doc.id}')" class="tool-card cursor-pointer bg-white dark:bg-obsidian-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-obsidian-700 shadow-card group">
            <div class="h-32 w-full overflow-hidden relative bg-slate-100 dark:bg-obsidian-900">
              <img src="${escapeHTML(doc.cover)}" alt="${escapeHTML(doc.title)}" data-fallback-initials="DC" data-fallback-color="#4F46E5" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <span class="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-bold backdrop-blur-xs">Skor ${doc.score}/100</span>
            </div>
            <div class="p-4">
              <p class="text-[11px] font-semibold text-brand-600 dark:text-brand-400">${escapeHTML(doc.type)}</p>
              <h4 class="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">${escapeHTML(doc.title)}</h4>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${formatNumber(doc.words)} kata • ${escapeHTML(doc.author)}</p>
            </div>
          </div>
        `).join('')}
      </section>

      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-enter stagger-2">
        <div class="lg:col-span-4 bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700 shadow-card flex flex-col justify-center gap-4">
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400">Total Kata Terkelola</p>
            <p id="doc-kpi-words" class="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">${formatNumber(totalWords)}</p>
          </div>
          <div class="pt-4 border-t border-slate-100 dark:border-obsidian-700">
            <p class="text-xs text-slate-500 dark:text-slate-400">Rata-Rata Kualitas Grammar</p>
            <p id="doc-kpi-score" class="font-display text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">${avgScore}%</p>
          </div>
        </div>
        <div class="lg:col-span-8 bg-white dark:bg-obsidian-800 rounded-2xl p-5 border border-slate-100 dark:border-obsidian-700 shadow-card">
          <h3 class="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">Skor Kualitas Dokumen</h3>
          <div class="h-44 w-full"><canvas id="chart-docs-line"></canvas></div>
        </div>
      </section>

      <section class="animate-enter stagger-3">
        ${renderManagedTable('documents')}
      </section>
    </div>
  `;

  if (withCountUp) {
    animateCountUp(document.getElementById('doc-kpi-words'), totalWords);
    animateCountUp(document.getElementById('doc-kpi-score'), avgScore, '', '%');
  }

  const canvas = document.getElementById('chart-docs-line');
  if (canvas) {
    destroyChart('chart-docs-line');
    const isDark = appState.theme === 'dark';
    const textColor = isDark ? '#94A3B8' : '#64748B';
    chartRegistry['chart-docs-line'] = new Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: appState.documents.map(d => d.title.slice(0, 15) + '…'),
        datasets: [{
          label: 'Skor Kualitas',
          data: appState.documents.map(d => Number(d.score) || 0),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16,185,129,0.14)',
          fill: true,
          tension: 0.35
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor } },
          y: { min: 60, max: 100, grid: { color: isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)' }, ticks: { color: textColor } }
        }
      }
    });
  }
}

/* -------------------------------------------------------------------------
   VIEW E: TEAM & ACCESS
   ------------------------------------------------------------------------- */
function renderTeamView(container, withCountUp) {
  const totalCredits = appState.team.reduce((s, u) => s + (Number(u.creditsUsed) || 0), 0);
  const activeCnt = appState.team.filter(u => u.status === 'Active').length;

  container.innerHTML = `
    <div class="space-y-6">
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-enter stagger-1">
        <div class="lg:col-span-4 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700 shadow-card flex flex-col justify-between">
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400">Kolaborator Aktif</p>
            <p id="team-kpi-active" class="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">${activeCnt} / ${appState.team.length}</p>
          </div>
          <div class="pt-4 mt-4 border-t border-slate-100 dark:border-obsidian-700">
            <p class="text-xs text-slate-500 dark:text-slate-400">Total Kredit AI Digunakan</p>
            <p id="team-kpi-credits" class="font-display text-3xl font-extrabold text-brand-600 dark:text-brand-400 mt-1">${formatNumber(totalCredits)}</p>
          </div>
        </div>
        <div class="lg:col-span-8 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700 shadow-card">
          <h3 class="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">Pemakaian Kredit per Anggota Tim</h3>
          <div class="h-48 w-full"><canvas id="chart-team-credits"></canvas></div>
        </div>
      </section>
      <section class="animate-enter stagger-2">
        ${renderManagedTable('team')}
      </section>
    </div>
  `;

  if (withCountUp) {
    animateCountUp(document.getElementById('team-kpi-credits'), totalCredits);
  }

  const canvas = document.getElementById('chart-team-credits');
  if (canvas) {
    destroyChart('chart-team-credits');
    const isDark = appState.theme === 'dark';
    const textColor = isDark ? '#94A3B8' : '#64748B';
    chartRegistry['chart-team-credits'] = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: appState.team.map(u => u.name.split(' ')[0]),
        datasets: [{
          label: 'Kredit AI',
          data: appState.team.map(u => Number(u.creditsUsed) || 0),
          backgroundColor: ['#4F46E5', '#7C3AED', '#F59E0B', '#10B981', '#6366F1'],
          borderRadius: 10,
          maxBarThickness: 44
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor } },
          y: { grid: { color: isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)' }, ticks: { color: textColor } }
        }
      }
    });
  }
}

/* -------------------------------------------------------------------------
   VIEW F: AUTOMATIONS & WORKFLOWS
   ------------------------------------------------------------------------- */
function renderAutomationsView(container, withCountUp) {
  const totalRuns = appState.automations.reduce((s, a) => s + (Number(a.runs) || 0), 0);
  const avgSuccess = appState.automations.length
    ? (appState.automations.reduce((s, a) => s + (Number(a.successRate) || 0), 0) / appState.automations.length).toFixed(1)
    : '0.0';

  container.innerHTML = `
    <div class="space-y-6">
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-enter stagger-1">
        <div class="lg:col-span-4 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700 shadow-card flex flex-col justify-between">
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400">Total Eksekusi Workflow</p>
            <p id="auto-kpi-runs" class="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">${formatNumber(totalRuns)}</p>
          </div>
          <div class="pt-4 mt-4 border-t border-slate-100 dark:border-obsidian-700">
            <p class="text-xs text-slate-500 dark:text-slate-400">Tingkat Keberhasilan Rata-Rata</p>
            <p class="font-display text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">${avgSuccess}%</p>
          </div>
        </div>
        <div class="lg:col-span-8 bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700 shadow-card">
          <h3 class="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">Volume Eksekusi per Otomasi</h3>
          <div class="h-48 w-full"><canvas id="chart-auto-runs"></canvas></div>
        </div>
      </section>
      <section class="animate-enter stagger-2">
        ${renderManagedTable('automations')}
      </section>
    </div>
  `;

  if (withCountUp) {
    animateCountUp(document.getElementById('auto-kpi-runs'), totalRuns);
  }

  const canvas = document.getElementById('chart-auto-runs');
  if (canvas) {
    destroyChart('chart-auto-runs');
    const isDark = appState.theme === 'dark';
    const textColor = isDark ? '#94A3B8' : '#64748B';
    chartRegistry['chart-auto-runs'] = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: appState.automations.map(a => a.name.slice(0, 18) + '…'),
        datasets: [{
          label: 'Runs',
          data: appState.automations.map(a => Number(a.runs) || 0),
          backgroundColor: '#F59E0B',
          borderRadius: 10,
          maxBarThickness: 44
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textColor } },
          y: { grid: { color: isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)' }, ticks: { color: textColor } }
        }
      }
    });
  }
}

/* -------------------------------------------------------------------------
   VIEW G: SETTINGS & WORKSPACE CONFIGURATION
   ------------------------------------------------------------------------- */
function renderSettingsView(container) {
  const p = appState.profile;
  container.innerHTML = `
    <div class="max-w-3xl space-y-6 animate-enter">
      <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700 shadow-card">
        <div class="flex items-center gap-4 pb-5 border-b border-slate-100 dark:border-obsidian-700">
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
               alt="Avatar" data-fallback-initials="NK" data-fallback-color="#4F46E5"
               class="w-14 h-14 rounded-2xl object-cover ring-2 ring-brand-500/30" />
          <div>
            <h3 class="font-display text-base font-bold text-slate-900 dark:text-white">${escapeHTML(p.fullName)}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHTML(p.email)} • ${escapeHTML(p.plan)}</p>
          </div>
        </div>

        <form onsubmit="saveProfileSettings(event)" class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Nama Sapaan Topbar</label>
            <input id="set-greeting" type="text" value="${escapeHTML(p.greetingName)}" required class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Nama Lengkap Profil</label>
            <input id="set-fullname" type="text" value="${escapeHTML(p.fullName)}" required class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Email Workspace</label>
            <input id="set-email" type="email" value="${escapeHTML(p.email)}" required class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500" />
          </div>
          <div class="sm:col-span-2 flex items-center justify-end gap-3 pt-2">
            <button type="submit" class="px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white shadow-sm">Simpan Pengaturan</button>
          </div>
        </form>
      </div>

      <div class="bg-white dark:bg-obsidian-800 rounded-2xl p-6 border border-slate-100 dark:border-obsidian-700 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h4 class="font-display text-sm font-bold text-slate-900 dark:text-white">Persistensi & Reset Data Workspace</h4>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Seluruh perubahan CRUD tersimpan otomatis di localStorage browser Anda.</p>
        </div>
        <div class="flex items-center gap-2.5">
          <button onclick="exportWorkspaceJSON()" class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-obsidian-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-obsidian-600 transition-colors">Export JSON</button>
          <button onclick="confirmResetDefaultData()" class="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/25 transition-colors">Reset Data Default</button>
        </div>
      </div>
    </div>
  `;
}

function saveProfileSettings(e) {
  e.preventDefault();
  const g = (document.getElementById('set-greeting')?.value || '').trim();
  const f = (document.getElementById('set-fullname')?.value || '').trim();
  const em = (document.getElementById('set-email')?.value || '').trim();
  if (!g || !f || !em) {
    showToast('Semua kolom profil wajib diisi', 'error');
    return;
  }
  appState.profile.greetingName = g;
  appState.profile.fullName = f;
  appState.profile.email = em;
  saveState();
  updateTopbarHeader();
  showToast('Pengaturan workspace berhasil disimpan');
}

function exportWorkspaceJSON() {
  try {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'heroes-workspace-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON berhasil diunduh', 'info');
  } catch (err) {
    showToast('Gagal mengekspor data', 'error');
  }
}

// Universal interactive table engine (search, filter, sort, pagination, bulk)
function getFilteredRows(entity) {
  const state = uiState.tables[entity];
  const schema = TABLE_SCHEMAS[entity];
  let rows = [...(appState[entity] || [])];

  // Cross-filters on tools page
  if (entity === 'tools') {
    if (uiState.selectedDayFilter !== null) {
      rows = rows.filter(r => Number(r.dayIndex) === uiState.selectedDayFilter);
    }
    if (uiState.selectedActivitySegment) {
      rows = rows.filter(r => r.status === uiState.selectedActivitySegment);
    }
  }

  const q = (state.search || '').trim().toLowerCase();
  if (q) {
    rows = rows.filter(r =>
      Object.values(r).some(v => String(v || '').toLowerCase().includes(q))
    );
  }
  if (state.filter && state.filter !== 'ALL') {
    rows = rows.filter(r => r[schema.filterKey] === state.filter);
  }

  // Sort
  const { sortKey, sortDir } = state;
  rows.sort((a, b) => {
    const va = a[sortKey];
    const vb = b[sortKey];
    if (typeof va === 'number' && typeof vb === 'number') {
      return sortDir === 'asc' ? va - vb : vb - va;
    }
    return sortDir === 'asc'
      ? String(va || '').localeCompare(String(vb || ''))
      : String(vb || '').localeCompare(String(va || ''));
  });
  return rows;
}

function renderStatusBadge(entity, row) {
  const s = row.status;
  const styles = {
    'Completed':   'bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-300 border-brand-200/70 dark:border-brand-500/30',
    'Active':      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-500/30',
    'In Progress': 'bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-200/70 dark:border-violet-500/30',
    'Up Coming':   'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-500/30',
    'Invited':     'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-500/30',
    'Paused':      'bg-slate-100 dark:bg-obsidian-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-obsidian-600',
    'Suspended':   'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-200/70 dark:border-rose-500/30',
  };
  const dot = {
    'Completed': 'bg-brand-600',
    'Active': 'bg-emerald-500',
    'In Progress': 'bg-violet-600',
    'Up Coming': 'bg-accent-500',
    'Invited': 'bg-accent-500',
    'Paused': 'bg-slate-400',
    'Suspended': 'bg-rose-500',
  };
  return `
    <button onclick="event.stopPropagation(); cycleRowStatus('${entity}', '${row.id}')" title="Klik untuk ubah status cepat"
      class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-transform active:scale-95 ${styles[s] || styles.Paused}">
      <span class="w-1.5 h-1.5 rounded-full ${dot[s] || 'bg-slate-400'}"></span>
      ${escapeHTML(s)}
    </button>
  `;
}

function renderCellContent(entity, row, colKey) {
  if (colKey === 'status') return renderStatusBadge(entity, row);

  if (entity === 'tools') {
    if (colKey === 'name') {
      return `
        <div class="flex items-center gap-3 min-w-[200px]">
          <img src="${escapeHTML(row.thumbnail)}" alt="${escapeHTML(row.name)}" data-fallback-initials="${escapeHTML(row.name.slice(0,2))}" data-fallback-color="#4F46E5"
               class="w-9 h-9 rounded-xl object-cover shrink-0 border border-slate-200/70 dark:border-obsidian-700" />
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-900 dark:text-white truncate">${escapeHTML(row.name)}</p>
            <p class="text-[11px] text-slate-400 truncate">${escapeHTML(row.category)} • ${escapeHTML(row.tag)}</p>
          </div>
        </div>
      `;
    }
    if (colKey === 'rating') {
      return `<span class="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200"><i data-lucide="star" class="w-3.5 h-3.5 fill-accent-500 text-accent-500"></i>${Number(row.rating).toFixed(1)}</span>`;
    }
    if (colKey === 'creditsEarned') {
      return `<span class="text-xs font-bold text-emerald-600 dark:text-emerald-400">+${formatNumber(row.creditsEarned)}</span> <span class="text-[11px] text-rose-500 ml-1">(-${formatNumber(row.creditsLost)})</span>`;
    }
  }

  if (entity === 'projects') {
    if (colKey === 'progress') {
      return `
        <div class="flex items-center gap-2 min-w-[110px]">
          <div class="flex-1 h-2 rounded-full bg-slate-100 dark:bg-obsidian-700 overflow-hidden">
            <div class="h-full rounded-full bg-brand-600" style="width:${Math.min(100, Math.max(0, Number(row.progress)||0))}%"></div>
          </div>
          <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">${Number(row.progress)||0}%</span>
        </div>
      `;
    }
    if (colKey === 'budget') return `<span class="text-xs font-bold text-slate-800 dark:text-slate-100">${formatCurrency(row.budget)}</span>`;
  }

  if (entity === 'messages') {
    if (colKey === 'title') {
      return `
        <div class="flex items-center gap-2.5 min-w-[200px]">
          <img src="${escapeHTML(row.avatar)}" alt="${escapeHTML(row.user)}" data-fallback-initials="${escapeHTML(row.user.slice(0,2))}" data-fallback-color="#7C3AED" class="w-8 h-8 rounded-full object-cover shrink-0" />
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-900 dark:text-white truncate">${escapeHTML(row.title)}</p>
            <p class="text-[11px] text-slate-400 truncate">${escapeHTML(row.user)}</p>
          </div>
        </div>
      `;
    }
    if (colKey === 'tokens') return `<span class="text-xs font-bold text-brand-600 dark:text-brand-400">${formatNumber(row.tokens)}</span>`;
    if (colKey === 'latencyMs') return `<span class="text-xs font-medium text-slate-600 dark:text-slate-300">${Number(row.latencyMs)} ms</span>`;
  }

  if (entity === 'documents') {
    if (colKey === 'title') {
      return `
        <div class="flex items-center gap-3 min-w-[200px]">
          <img src="${escapeHTML(row.cover)}" alt="${escapeHTML(row.title)}" data-fallback-initials="DC" data-fallback-color="#4F46E5" class="w-10 h-8 rounded-lg object-cover shrink-0" />
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-900 dark:text-white truncate">${escapeHTML(row.title)}</p>
            <p class="text-[11px] text-slate-400 truncate">${escapeHTML(row.author)}</p>
          </div>
        </div>
      `;
    }
    if (colKey === 'words') return `<span class="text-xs font-semibold text-slate-700 dark:text-slate-200">${formatNumber(row.words)}</span>`;
    if (colKey === 'score') return `<span class="text-xs font-bold text-emerald-600 dark:text-emerald-400">${Number(row.score)}/100</span>`;
  }

  if (entity === 'team') {
    if (colKey === 'name') {
      return `
        <div class="flex items-center gap-2.5 min-w-[200px]">
          <img src="${escapeHTML(row.avatar)}" alt="${escapeHTML(row.name)}" data-fallback-initials="${escapeHTML(row.name.slice(0,2))}" data-fallback-color="#4F46E5" class="w-8 h-8 rounded-full object-cover shrink-0" />
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-900 dark:text-white truncate">${escapeHTML(row.name)}</p>
            <p class="text-[11px] text-slate-400 truncate">${escapeHTML(row.email)}</p>
          </div>
        </div>
      `;
    }
    if (colKey === 'creditsUsed') return `<span class="text-xs font-bold text-brand-600 dark:text-brand-400">${formatNumber(row.creditsUsed)} pts</span>`;
  }

  if (entity === 'automations') {
    if (colKey === 'runs') return `<span class="text-xs font-bold text-slate-800 dark:text-slate-100">${formatNumber(row.runs)}x</span>`;
    if (colKey === 'successRate') return `<span class="text-xs font-bold text-emerald-600 dark:text-emerald-400">${Number(row.successRate).toFixed(1)}%</span>`;
  }

  return `<span class="text-xs text-slate-600 dark:text-slate-300 font-medium">${escapeHTML(row[colKey])}</span>`;
}

function renderManagedTable(entity) {
  const schema = TABLE_SCHEMAS[entity];
  const state = uiState.tables[entity];
  const filtered = getFilteredRows(entity);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
  if (state.page > totalPages) state.page = totalPages;

  const startIdx = (state.page - 1) * state.pageSize;
  const pageRows = filtered.slice(startIdx, startIdx + state.pageSize);
  const validSelected = state.selected.filter(id => (appState[entity] || []).some(r => r.id === id));
  state.selected = validSelected;
  const allVisibleSelected = pageRows.length > 0 && pageRows.every(r => validSelected.includes(r.id));

  return `
    <div class="bg-white dark:bg-obsidian-800 rounded-2xl border border-slate-100 dark:border-obsidian-700/80 shadow-card overflow-hidden">
      <!-- Table Header & Controls -->
      <div class="p-5 border-b border-slate-100 dark:border-obsidian-700/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 class="font-display text-base font-bold text-slate-900 dark:text-white">${escapeHTML(schema.title)}</h3>
          <p class="text-xs text-slate-400 mt-0.5">${escapeHTML(schema.subtitle)}</p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input type="text"
                   data-table-search="true"
                   value="${escapeHTML(state.search)}"
                   oninput="handleTableSearch('${entity}', this.value)"
                   placeholder="Cari data..."
                   class="w-44 sm:w-52 pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200/80 dark:border-obsidian-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-brand-500" />
          </div>
          <select onchange="handleTableFilter('${entity}', this.value)" class="px-3 py-2 text-xs font-medium rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200/80 dark:border-obsidian-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-brand-500">
            ${schema.filterOptions.map(opt => `<option value="${escapeHTML(opt)}" ${state.filter === opt ? 'selected' : ''}>${opt === 'ALL' ? 'Semua Status' : escapeHTML(opt)}</option>`).join('')}
          </select>
          <button onclick="openCrudModal('${entity}', null)" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white shadow-sm shadow-brand-600/25 transition-all">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>${escapeHTML(schema.addLabel)}</span>
          </button>
        </div>
      </div>

      <!-- Bulk Action Bar -->
      ${validSelected.length > 0 ? `
        <div class="px-5 py-2.5 bg-brand-50 dark:bg-brand-500/15 border-b border-brand-100 dark:border-brand-500/20 flex flex-wrap items-center justify-between gap-2 animate-modal">
          <span class="text-xs font-semibold text-brand-700 dark:text-brand-300">${validSelected.length} baris terpilih</span>
          <div class="flex items-center gap-2">
            <button onclick="bulkUpdateStatus('${entity}')" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-obsidian-800 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-500/30 hover:bg-brand-100 dark:hover:bg-brand-500/20 transition-colors">
              Ubah Status Masal
            </button>
            <button onclick="confirmBulkDelete('${entity}')" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors">
              Hapus Terpilih
            </button>
          </div>
        </div>
      ` : ''}

      <!-- Scrollable Horizontal Table Wrapper -->
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50/70 dark:bg-obsidian-900/50 border-b border-slate-100 dark:border-obsidian-700/80">
              <th class="py-3 pl-5 pr-2 w-10">
                <input type="checkbox" ${allVisibleSelected ? 'checked' : ''} onchange="toggleSelectAll('${entity}', this.checked)" class="w-4 h-4 rounded accent-brand-600 cursor-pointer" aria-label="Pilih semua" />
              </th>
              ${schema.columns.map(col => {
                const isSorted = state.sortKey === col.key;
                return `
                  <th onclick="${col.sortable ? `handleTableSort('${entity}', '${col.key}')` : ''}"
                      class="py-3 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap ${col.sortable ? 'cursor-pointer hover:text-brand-600 dark:hover:text-brand-400 select-none' : ''}">
                    <span class="inline-flex items-center gap-1">
                      ${escapeHTML(col.label)}
                      ${col.sortable ? `<i data-lucide="${isSorted ? (state.sortDir === 'asc' ? 'arrow-up' : 'arrow-down') : 'chevrons-up-down'}" class="w-3 h-3 ${isSorted ? 'text-brand-600 dark:text-brand-400' : 'opacity-40'}"></i>` : ''}
                    </span>
                  </th>
                `;
              }).join('')}
              <th class="py-3 pl-4 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-obsidian-700/60">
            ${pageRows.length > 0 ? pageRows.map(row => {
              const checked = validSelected.includes(row.id);
              return `
                <tr onclick="openDetailDrawer('${entity}', '${row.id}')" class="cursor-pointer hover:bg-slate-50/90 dark:hover:bg-obsidian-700/40 transition-colors ${checked ? 'bg-brand-50/40 dark:bg-brand-500/10' : ''}">
                  <td class="py-3.5 pl-5 pr-2" onclick="event.stopPropagation()">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleRowSelect('${entity}', '${row.id}', this.checked)" class="w-4 h-4 rounded accent-brand-600 cursor-pointer" />
                  </td>
                  ${schema.columns.map(col => `<td class="py-3.5 px-4 whitespace-nowrap">${renderCellContent(entity, row, col.key)}</td>`).join('')}
                  <td class="py-3.5 pl-4 pr-5 text-right whitespace-nowrap" onclick="event.stopPropagation()">
                    <div class="inline-flex items-center justify-end gap-1">
                      <button onclick="openDetailDrawer('${entity}', '${row.id}')" title="Lihat Detail" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/15 transition-colors">
                        <i data-lucide="eye" class="w-4 h-4"></i>
                      </button>
                      <button onclick="openCrudModal('${entity}', '${row.id}')" title="Edit" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/15 transition-colors">
                        <i data-lucide="pencil" class="w-4 h-4"></i>
                      </button>
                      <button onclick="confirmDeleteRow('${entity}', '${row.id}')" title="Hapus" class="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr>
                <td colspan="${schema.columns.length + 2}" class="py-12 px-5 text-center">
                  <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-obsidian-700 text-slate-400 flex items-center justify-center mx-auto mb-3">
                    <i data-lucide="inbox" class="w-6 h-6"></i>
                  </div>
                  <p class="text-sm font-bold text-slate-800 dark:text-slate-200">Tidak ada data yang cocok</p>
                  <p class="text-xs text-slate-400 mt-1">Coba ubah kata kunci pencarian atau reset filter aktif.</p>
                  <button onclick="resetTableFilters('${entity}')" class="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 transition-colors">
                    Reset Filter
                  </button>
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div class="px-5 py-3.5 border-t border-slate-100 dark:border-obsidian-700/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div class="flex items-center gap-3">
          <span>Menampilkan <strong class="text-slate-800 dark:text-slate-200">${total === 0 ? 0 : startIdx + 1}–${Math.min(startIdx + state.pageSize, total)}</strong> dari <strong class="text-slate-800 dark:text-slate-200">${total}</strong> data</span>
          <select onchange="handlePageSize('${entity}', this.value)" class="px-2 py-1 rounded-lg bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-700 text-xs font-medium text-slate-700 dark:text-slate-200">
            ${[5, 10, 20].map(sz => `<option value="${sz}" ${state.pageSize === sz ? 'selected' : ''}>${sz} / hal</option>`).join('')}
          </select>
        </div>
        <div class="flex items-center gap-1.5">
          <button onclick="handlePageChange('${entity}', ${state.page - 1})" ${state.page <= 1 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-obsidian-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-obsidian-700 font-semibold">Prev</button>
          ${Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
            <button onclick="handlePageChange('${entity}', ${p})" class="w-8 h-8 rounded-lg font-bold transition-colors ${p === state.page ? 'bg-brand-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-obsidian-700 text-slate-600 dark:text-slate-300'}">${p}</button>
          `).join('')}
          <button onclick="handlePageChange('${entity}', ${state.page + 1})" ${state.page >= totalPages ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-obsidian-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-obsidian-700 font-semibold">Next</button>
        </div>
      </div>
    </div>
  `;
}

// Interaction handlers (filters, sort, bulk, favorites, cross-filters)
function setToolCategory(cat) {
  uiState.toolCategory = cat;
  renderActiveView(false);
}

function setToolTab(tab) {
  uiState.toolTab = tab;
  renderActiveView(false);
}

function setPerfRange(range) {
  uiState.perfRange = range;
  renderActiveView(false);
  showToast(`Rentang grafik diubah ke ${range}`, 'info');
}

function clearDayFilter() {
  uiState.selectedDayFilter = null;
  renderActiveView(false);
}

function toggleActivityCrossFilter(status) {
  uiState.selectedActivitySegment = uiState.selectedActivitySegment === status ? null : status;
  uiState.tables.tools.page = 1;
  renderActiveView(false);
}

function toggleInlineToolSearch() {
  uiState.showInlineSearch = !uiState.showInlineSearch;
  renderActiveView(false);
}

function resetToolShowcaseFilters() {
  uiState.toolCategory = 'All Writer';
  uiState.toolTab = 'Trending';
  uiState.tables.tools.search = '';
  renderActiveView(false);
}

function toggleToolFavorite(id) {
  const item = appState.tools.find(t => t.id === id);
  if (!item) return;
  item.favorite = !item.favorite;
  saveState();
  renderActiveView(false);
  showToast(item.favorite ? `${item.name} ditambahkan ke Favorites` : `${item.name} dihapus dari Favorites`, 'info');
}

function handleTableSearch(entity, val) {
  uiState.tables[entity].search = val;
  uiState.tables[entity].page = 1;
  renderActiveView(false);
  const inp = document.querySelector('#main-content input[data-table-search="true"]');
  if (inp) {
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  }
}

function handleTableFilter(entity, val) {
  uiState.tables[entity].filter = val;
  uiState.tables[entity].page = 1;
  renderActiveView(false);
}

function handleTableSort(entity, key) {
  const st = uiState.tables[entity];
  if (st.sortKey === key) {
    st.sortDir = st.sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    st.sortKey = key;
    st.sortDir = 'desc';
  }
  renderActiveView(false);
}

function handlePageChange(entity, page) {
  uiState.tables[entity].page = Math.max(1, page);
  renderActiveView(false);
}

function handlePageSize(entity, sz) {
  uiState.tables[entity].pageSize = Number(sz) || 5;
  uiState.tables[entity].page = 1;
  renderActiveView(false);
}

function resetTableFilters(entity) {
  uiState.tables[entity].search = '';
  uiState.tables[entity].filter = 'ALL';
  uiState.tables[entity].page = 1;
  if (entity === 'tools') {
    uiState.selectedDayFilter = null;
    uiState.selectedActivitySegment = null;
  }
  renderActiveView(false);
}

function toggleRowSelect(entity, id, checked) {
  const sel = uiState.tables[entity].selected;
  if (checked && !sel.includes(id)) sel.push(id);
  if (!checked) uiState.tables[entity].selected = sel.filter(x => x !== id);
  renderActiveView(false);
}

function toggleSelectAll(entity, checked) {
  const filtered = getFilteredRows(entity);
  const st = uiState.tables[entity];
  const start = (st.page - 1) * st.pageSize;
  const pageIds = filtered.slice(start, start + st.pageSize).map(r => r.id);
  if (checked) {
    st.selected = Array.from(new Set([...st.selected, ...pageIds]));
  } else {
    st.selected = st.selected.filter(id => !pageIds.includes(id));
  }
  renderActiveView(false);
}

function cycleRowStatus(entity, id) {
  const row = (appState[entity] || []).find(r => r.id === id);
  if (!row) return;
  const cycle = TABLE_SCHEMAS[entity].statusCycle;
  const nextIdx = (cycle.indexOf(row.status) + 1) % cycle.length;
  row.status = cycle[nextIdx];
  saveState();
  renderActiveView(false);
  showToast(`Status diperbarui menjadi "${row.status}"`);
}

function bulkUpdateStatus(entity) {
  const ids = uiState.tables[entity].selected;
  if (!ids.length) return;
  const cycle = TABLE_SCHEMAS[entity].statusCycle;
  (appState[entity] || []).forEach(r => {
    if (ids.includes(r.id)) {
      r.status = cycle[(cycle.indexOf(r.status) + 1) % cycle.length];
    }
  });
  uiState.tables[entity].selected = [];
  saveState();
  renderActiveView(false);
  showToast(`${ids.length} item berhasil diperbarui statusnya`);
}

// Crud modal engine (create & update with inline validation)
function openCrudModal(entity, rowId) {
  const modal = document.getElementById('crud-modal');
  const form = document.getElementById('crud-form');
  const titleEl = document.getElementById('crud-modal-title');
  if (!modal || !form) return;

  const existing = rowId ? (appState[entity] || []).find(r => r.id === rowId) : null;
  uiState.modalContext = { entity, rowId: existing ? existing.id : null };
  if (titleEl) {
    titleEl.textContent = existing ? `Edit ${TABLE_SCHEMAS[entity].title}` : TABLE_SCHEMAS[entity].addLabel;
  }

  const fields = FORM_FIELDS[entity] || [];
  form.innerHTML = fields.map(f => {
    const val = existing ? existing[f.key] : (f.default !== undefined ? f.default : '');
    const isImgField = ['thumbnail', 'avatar', 'cover'].includes(f.key);

    let control = '';
    if (f.type === 'select') {
      control = `
        <select name="${f.key}" class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">
          ${f.options.map(o => {
            const ov = typeof o === 'object' ? o.v : o;
            const ol = typeof o === 'object' ? o.l : o;
            return `<option value="${escapeHTML(ov)}" ${String(val) === String(ov) ? 'selected' : ''}>${escapeHTML(ol)}</option>`;
          }).join('')}
        </select>
      `;
    } else if (f.type === 'textarea') {
      control = `<textarea name="${f.key}" rows="3" placeholder="${escapeHTML(f.placeholder || '')}" class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500">${escapeHTML(val)}</textarea>`;
    } else {
      control = `
        <input name="${f.key}" type="${f.type}" value="${escapeHTML(val)}"
               ${f.step ? `step="${f.step}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''}
               placeholder="${escapeHTML(f.placeholder || '')}"
               ${isImgField ? `oninput="updateModalImgPreview(this.value)"` : ''}
               class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500" />
      `;
    }

    const previewHtml = isImgField ? `
      <div class="mt-2 flex items-center gap-3">
        <img id="modal-img-preview" src="${escapeHTML(val)}" alt="Preview" data-fallback-initials="HR" data-fallback-color="#4F46E5" class="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-obsidian-700" />
        <span class="text-[11px] text-slate-400">Preview gambar real-time (dengan fallback otomatis)</span>
      </div>
    ` : '';

    return `
      <div>
        <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          ${escapeHTML(f.label)} ${f.required ? '<span class="text-rose-500">*</span>' : ''}
        </label>
        ${control}
        ${previewHtml}
        <p data-err="${f.key}" class="hidden text-[11px] font-medium text-rose-500 mt-1"></p>
      </div>
    `;
  }).join('');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  refreshIcons();
}

function updateModalImgPreview(url) {
  const img = document.getElementById('modal-img-preview');
  if (!img) return;
  delete img.dataset.fallbackApplied;
  img.src = url || createFallbackAvatar('HR', '#4F46E5');
}

function closeCrudModal() {
  const modal = document.getElementById('crud-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  uiState.modalContext = null;
}

function submitCrudForm() {
  if (!uiState.modalContext) return;
  const { entity, rowId } = uiState.modalContext;
  const form = document.getElementById('crud-form');
  if (!form) return;

  const fields = FORM_FIELDS[entity] || [];
  const payload = {};
  let hasError = false;

  fields.forEach(f => {
    const input = form.querySelector(`[name="${f.key}"]`);
    const errEl = form.querySelector(`[data-err="${f.key}"]`);
    if (errEl) { errEl.classList.add('hidden'); errEl.textContent = ''; }
    if (!input) return;

    let raw = input.value.trim();
    if (f.required && !raw) {
      hasError = true;
      if (errEl) { errEl.textContent = `${f.label} wajib diisi.`; errEl.classList.remove('hidden'); }
      return;
    }
    if (f.type === 'email' && raw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
      hasError = true;
      if (errEl) { errEl.textContent = 'Format email tidak valid.'; errEl.classList.remove('hidden'); }
      return;
    }
    if (f.type === 'number' || f.key === 'dayIndex') {
      const num = Number(raw);
      if (Number.isNaN(num)) {
        hasError = true;
        if (errEl) { errEl.textContent = 'Harus berupa angka valid.'; errEl.classList.remove('hidden'); }
        return;
      }
      if (f.min !== undefined && num < f.min) {
        hasError = true;
        if (errEl) { errEl.textContent = `Nilai minimal adalah ${f.min}.`; errEl.classList.remove('hidden'); }
        return;
      }
      if (f.max !== undefined && num > f.max) {
        hasError = true;
        if (errEl) { errEl.textContent = `Nilai maksimal adalah ${f.max}.`; errEl.classList.remove('hidden'); }
        return;
      }
      payload[f.key] = num;
    } else {
      payload[f.key] = raw;
    }
  });

  if (hasError) {
    showToast('Periksa kembali kolom yang bertanda merah', 'error');
    return;
  }

  const today = '2026-12-25';
  if (rowId) {
    const idx = appState[entity].findIndex(r => r.id === rowId);
    if (idx !== -1) {
      appState[entity][idx] = { ...appState[entity][idx], ...payload, updatedAt: today };
    }
    showToast('Data berhasil diperbarui & grafik disinkronkan');
  } else {
    const newId = `${entity[0]}${Date.now()}`;
    const extras = entity === 'tools'
      ? { favorite: true, icon: 'sparkles', tone: 'brand', owner: appState.profile.fullName, updatedAt: today }
      : { updatedAt: today, joinedAt: today, lastRun: `${today} 10:44` };
    appState[entity].unshift({ id: newId, ...extras, ...payload });
    showToast('Data baru berhasil ditambahkan');
  }

  saveState();
  closeCrudModal();
  renderActiveView(true);
}

// Detail slide-over drawer & delete confirmation
function openDetailDrawer(entity, id) {
  const row = (appState[entity] || []).find(r => r.id === id);
  if (!row) return;
  const drawer = document.getElementById('detail-drawer');
  const titleEl = document.getElementById('drawer-title');
  const bodyEl = document.getElementById('drawer-body');
  const footerEl = document.getElementById('drawer-footer');
  if (!drawer || !bodyEl || !footerEl) return;

  if (titleEl) titleEl.textContent = row.name || row.title || 'Detail Item';

  const imgSrc = row.thumbnail || row.cover || row.avatar;
  const ignoreKeys = ['id', 'thumbnail', 'cover', 'avatar', 'icon', 'tone'];
  const entries = Object.entries(row).filter(([k]) => !ignoreKeys.includes(k));

  bodyEl.innerHTML = `
    ${imgSrc ? `
      <div class="rounded-2xl overflow-hidden border border-slate-100 dark:border-obsidian-700 h-44 bg-slate-100 dark:bg-obsidian-900">
        <img src="${escapeHTML(imgSrc)}" alt="Visual" data-fallback-initials="HR" data-fallback-color="#4F46E5" class="w-full h-full object-cover" />
      </div>
    ` : ''}
    <div class="flex items-center justify-between">
      <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status Saat Ini</span>
      ${renderStatusBadge(entity, row)}
    </div>
    <div class="divide-y divide-slate-100 dark:divide-obsidian-700/80 rounded-2xl border border-slate-100 dark:border-obsidian-700 bg-slate-50/50 dark:bg-obsidian-900/40 px-4">
      ${entries.map(([k, v]) => `
        <div class="py-3 flex items-start justify-between gap-4">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">${escapeHTML(k.replace(/([A-Z])/g, ' $1'))}</span>
          <span class="text-xs font-semibold text-slate-900 dark:text-white text-right break-words max-w-[230px]">${escapeHTML(String(v))}</span>
        </div>
      `).join('')}
    </div>
  `;

  footerEl.innerHTML = `
    <button onclick="closeDetailDrawer(); confirmDeleteRow('${entity}', '${row.id}');" class="px-4 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 transition-colors">
      Hapus Data
    </button>
    <button onclick="closeDetailDrawer(); openCrudModal('${entity}', '${row.id}');" class="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm transition-colors">
      Edit Data
    </button>
  `;

  drawer.classList.remove('hidden');
  drawer.classList.add('flex');
  refreshIcons();
}

function closeDetailDrawer() {
  const drawer = document.getElementById('detail-drawer');
  if (drawer) {
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
  }
}

function openConfirmModal(title, message, onConfirm) {
  const modal = document.getElementById('confirm-modal');
  const tEl = document.getElementById('confirm-title');
  const mEl = document.getElementById('confirm-message');
  const btn = document.getElementById('confirm-action-btn');
  if (!modal || !btn) return;

  if (tEl) tEl.textContent = title;
  if (mEl) mEl.textContent = message;
  uiState.confirmCallback = onConfirm;
  btn.onclick = () => {
    const cb = uiState.confirmCallback;
    closeConfirmModal();
    if (typeof cb === 'function') cb();
  };

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  refreshIcons();
}

function closeConfirmModal() {
  const modal = document.getElementById('confirm-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  uiState.confirmCallback = null;
}

function confirmDeleteRow(entity, id) {
  const row = (appState[entity] || []).find(r => r.id === id);
  if (!row) return;
  openConfirmModal(
    'Hapus Item Ini?',
    `Anda akan menghapus "${row.name || row.title}". KPI dan grafik terkait akan langsung disesuaikan.`,
    () => {
      appState[entity] = appState[entity].filter(r => r.id !== id);
      uiState.tables[entity].selected = uiState.tables[entity].selected.filter(x => x !== id);
      saveState();
      renderActiveView(true);
      showToast('Data berhasil dihapus');
    }
  );
}

function confirmBulkDelete(entity) {
  const ids = [...uiState.tables[entity].selected];
  if (!ids.length) return;
  openConfirmModal(
    `Hapus ${ids.length} Data Terpilih?`,
    'Seluruh baris yang dicentang akan dihapus permanen dari workspace Heroes.',
    () => {
      appState[entity] = appState[entity].filter(r => !ids.includes(r.id));
      uiState.tables[entity].selected = [];
      saveState();
      renderActiveView(true);
      showToast(`${ids.length} data berhasil dihapus`);
    }
  );
}

function confirmResetDefaultData() {
  openConfirmModal(
    'Reset Data ke Default?',
    'Seluruh perubahan CRUD lokal akan dikembalikan ke dataset awal Heroes AI.',
    () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      appState = getDefaultState();
      saveState();
      applyTheme();
      renderSidebar();
      renderNotifications();
      updateTopbarHeader();
      renderActiveView(true);
      showToast('Dataset default Heroes berhasil dipulihkan', 'info');
    }
  );
}

// Global events (esc, outside click, ctrl/cmd+k) & bootstrap
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAllDropdowns();
    closeCrudModal();
    closeDetailDrawer();
    closeConfirmModal();
    closeMobileSidebar();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    focusGlobalSearch();
  }
});

document.addEventListener('click', (e) => {
  const notifCont = document.getElementById('notif-container');
  const profCont = document.getElementById('profile-container');
  if (notifCont && !notifCont.contains(e.target)) {
    document.getElementById('notif-dropdown')?.classList.add('hidden');
  }
  if (profCont && !profCont.contains(e.target)) {
    document.getElementById('profile-dropdown')?.classList.add('hidden');
  }
});

// HTML and rendered templates share these handlers.
Object.assign(window, {
  bulkUpdateStatus,
  clearDayFilter,
  closeAllDropdowns,
  closeConfirmModal,
  closeCrudModal,
  closeDetailDrawer,
  closeMobileSidebar,
  confirmBulkDelete,
  confirmDeleteRow,
  confirmResetDefaultData,
  cycleRowStatus,
  exportWorkspaceJSON,
  focusGlobalSearch,
  handlePageChange,
  handlePageSize,
  handleTableFilter,
  handleTableSearch,
  handleTableSort,
  markAllNotifsRead,
  markNotifRead,
  openCrudModal,
  openDetailDrawer,
  openMobileSidebar,
  resetTableFilters,
  resetToolShowcaseFilters,
  saveProfileSettings,
  setPerfRange,
  setTheme,
  setToolCategory,
  setToolTab,
  submitCrudForm,
  switchMenu,
  toggleActivityCrossFilter,
  toggleDropdown,
  toggleInlineToolSearch,
  toggleRowSelect,
  toggleSelectAll,
  toggleToolFavorite,
  updateModalImgPreview,
});

document.addEventListener('error', (event) => useFallbackImage(event.target), true);

document.addEventListener('DOMContentLoaded', () => {
  for (const image of document.images) {
    if (image.complete && image.naturalWidth === 0) useFallbackImage(image);
  }
  applyTheme();
  renderSidebar();
  renderNotifications();
  updateTopbarHeader();
  renderActiveView(true);
});
