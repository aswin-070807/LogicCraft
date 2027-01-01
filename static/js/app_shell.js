// Frosted Glass App Shell (Floating Glass Frame + Sidebar + Top Bar + Mobile Nav + Syntax Reference Drawer)
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { renderBrandLogo, showToast, highlightPython } = global.LogicCraftUI;

  let drawerOpen = false;
  let drawerSearch = '';
  let drawerCategory = 'All';
  let drawerLang = 'Python';
  let lastRerender = null;

  const ROUTE_TITLES = {
    '/dashboard': 'Dashboard',
    '/learn': 'Core Curriculum',
    '/practice': 'Practice Arena',
    '/lab': 'Execution Lab',
    '/profile': 'Profile & Credential'
  };

  function renderAppShell(user, activeRoute, prefs, mainHtml) {
    const initial = (user.full_name || 'L').trim().charAt(0).toUpperCase();
    const prog = user.progress || { xp: 0, streak: 1, completed_units: [] };
    const xp = prog.xp || 0;
    const streak = prog.streak || 1;
    const unitsCount = (global.LogicCraftUnits || []).length || 12;
    const doneCount = (prog.completed_units || []).length;
    const pct = Math.min(100, Math.round((doneCount / unitsCount) * 100));
    const pageTitle = ROUTE_TITLES[activeRoute] || 'Studio';

    const generalNav = [
      { route: '/dashboard', label: 'Dashboard', icon: 'layout-grid' },
      { route: '/learn', label: 'Curriculum', icon: 'book-open' },
      { route: '/practice', label: 'Practice Arena', icon: 'swords' },
      { route: '/lab', label: 'Execution Lab', icon: 'play-circle' }
    ];

    const otherNav = [
      { route: '/profile', label: 'Profile & Cred', icon: 'award' },
      { route: '/verify', label: 'Verify ID', icon: 'shield-check' }
    ];

    return `
    <div class="min-h-screen p-2 sm:p-4 lg:p-5 flex flex-col">
      <div class="flex-1 max-w-[1380px] w-full mx-auto lc-glass-strong !rounded-[30px] flex overflow-hidden min-h-[calc(100vh-2.5rem)]">
        <!-- Desktop Floating Glass Left Sidebar -->
        <aside class="hidden md:flex flex-col justify-between w-64 shrink-0 border-r border-black/[0.06] dark:border-white/[0.08] bg-white/30 dark:bg-white/[0.02] px-4 py-6 focus-hide">
          <div class="space-y-6">
            <a href="/dashboard" data-route="/dashboard" class="flex items-center gap-3 px-2 group">
              ${renderBrandLogo('w-9 h-9')}
              <div class="leading-tight">
                <span class="font-display font-bold text-base tracking-tight block">LogicCraft</span>
                <span class="text-[10px] font-medium lc-text-muted block">SYRA Studio</span>
              </div>
            </a>

            <div class="space-y-1.5">
              <div class="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest lc-text-soft">Workspace</div>
              ${generalNav.map(n => {
                const active = activeRoute === n.route;
                return `
                <a href="${n.route}" data-route="${n.route}" class="flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm transition ${active ? 'bg-white dark:bg-white/15 font-semibold shadow-[0_8px_20px_-8px_rgba(24,24,38,0.16)]' : 'font-medium lc-text-muted hover:text-[var(--text)] hover:bg-white/45 dark:hover:bg-white/[0.06]'}">
                  <i data-lucide="${n.icon}" class="w-4 h-4 ${active ? 'text-[#FF6B57]' : ''}"></i>
                  <span>${n.label}</span>
                </a>`;
              }).join('')}
            </div>

            <div class="space-y-1.5">
              <div class="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest lc-text-soft">Tools</div>
              ${otherNav.map(n => {
                const active = activeRoute === n.route;
                return `
                <a href="${n.route}" data-route="${n.route}" class="flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm transition ${active ? 'bg-white dark:bg-white/15 font-semibold shadow-[0_8px_20px_-8px_rgba(24,24,38,0.16)]' : 'font-medium lc-text-muted hover:text-[var(--text)] hover:bg-white/45 dark:hover:bg-white/[0.06]'}">
                  <i data-lucide="${n.icon}" class="w-4 h-4 ${active ? 'text-[#FF6B57]' : ''}"></i>
                  <span>${n.label}</span>
                </a>`;
              }).join('')}
              <button id="sidebarCheatBtn" type="button" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium lc-text-muted hover:text-[var(--text)] hover:bg-white/45 dark:hover:bg-white/[0.06] transition">
                <i data-lucide="library" class="w-4 h-4"></i>
                <span>Syntax Reference</span>
              </button>
            </div>
          </div>

          <!-- Track Progress Glass Card -->
          <div class="lc-glass-subtle !rounded-2xl p-4 space-y-2.5">
            <div class="flex items-center justify-between text-xs font-semibold">
              <span>Foundations Track</span>
              <span class="font-mono lc-text-magenta">${doneCount}/${unitsCount}</span>
            </div>
            <div class="lc-progress-track">
              <div class="lc-progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="text-[11px] lc-text-muted">
              ${pct === 100 ? 'Credential ready on Profile' : `${pct}% completed · Steady pace`}
            </div>
          </div>
        </aside>

        <!-- Right Workspace Column -->
        <div class="flex-1 flex flex-col min-w-0">
          <!-- Airy Top Bar -->
          <header class="px-4 sm:px-7 py-4 border-b border-black/[0.05] dark:border-white/[0.07] flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <a href="/dashboard" data-route="/dashboard" class="md:hidden shrink-0">${renderBrandLogo('w-8 h-8')}</a>
              <h1 class="font-display font-bold text-xl sm:text-2xl tracking-tight truncate">${escapeHtml(pageTitle)}</h1>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button id="drawerToggleBtn" type="button" title="Syntax Reference (Ctrl+K)" class="btn-glass px-3.5 py-2 text-xs">
                <i data-lucide="search" class="w-3.5 h-3.5 lc-text-muted"></i>
                <span class="hidden sm:inline lc-text-muted">Reference</span>
                <kbd class="hidden lg:inline-block px-1.5 py-0.5 rounded bg-black/[0.05] dark:bg-white/[0.1] text-[10px] font-mono lc-text-soft">⌘K</kbd>
              </button>
              <button id="focusToggleBtn" type="button" title="Focus Mode" class="hidden sm:inline-flex btn-glass px-3 py-2 text-xs ${prefs.focusMode ? '!bg-[#1E2028] !text-white dark:!bg-[#FF6B57]' : ''}">
                <i data-lucide="${prefs.focusMode ? 'minimize-2' : 'maximize-2'}" class="w-3.5 h-3.5"></i>
                <span>${prefs.focusMode ? 'Exit Focus' : 'Focus'}</span>
              </button>
              <button id="readableToggleBtn" type="button" title="Readable Spacing" class="hidden sm:inline-flex btn-glass-icon w-9 h-9 ${prefs.readable ? 'ring-2 ring-[#E2549A]' : ''}">
                <i data-lucide="type" class="w-4 h-4"></i>
              </button>
              <button id="themeToggleBtn" type="button" aria-label="Toggle theme" title="Toggle Light/Dark theme" class="btn-glass-icon w-9 h-9">
                <i data-lucide="moon" class="w-4 h-4 dark:hidden"></i>
                <i data-lucide="sun" class="w-4 h-4 hidden dark:inline text-[#F5B82E]"></i>
              </button>
              <div class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/10 border border-white/80 dark:border-white/15 text-xs font-semibold focus-hide shadow-sm">
                <span class="w-2 h-2 rounded-full bg-[#F5B82E]"></span>
                <span>${xp} XP</span>
              </div>
              <div class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-white/10 border border-white/80 dark:border-white/15 text-xs font-semibold focus-hide shadow-sm">
                <span class="w-2 h-2 rounded-full bg-[#16B896]"></span>
                <span>${streak}d</span>
              </div>
              <a href="/profile" data-route="/profile" title="${escapeHtml(user.full_name)}" class="lc-orb w-9 h-9 text-xs">${escapeHtml(initial)}</a>
            </div>
          </header>

          <!-- Main Scrollable Content -->
          <main class="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 overflow-y-auto custom-scroll">
            ${mainHtml}
          </main>
        </div>
      </div>

      <!-- Mobile 5-Tab Glass Bottom Dock -->
      <nav aria-label="Mobile navigation" class="md:hidden fixed bottom-3 inset-x-3 z-30 h-16 lc-glass-strong !rounded-full grid grid-cols-5 items-center px-2 focus-hide">
        ${[
          { route: '/dashboard', label: 'Home', icon: 'layout-grid' },
          { route: '/learn', label: 'Learn', icon: 'book-open' },
          { route: '/practice', label: 'Practice', icon: 'swords' },
          { route: '/lab', label: 'Lab', icon: 'play-circle' },
          { route: '/profile', label: 'Profile', icon: 'user' }
        ].map(n => {
          const active = activeRoute === n.route;
          return `
          <a href="${n.route}" data-route="${n.route}" class="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${active ? 'text-[#FF6B57]' : 'lc-text-muted'}">
            <span class="px-3 py-1 rounded-full ${active ? 'bg-white dark:bg-white/15 shadow-sm' : ''}">
              <i data-lucide="${n.icon}" class="w-4 h-4"></i>
            </span>
            <span>${n.label}</span>
          </a>`;
        }).join('')}
      </nav>

      ${renderCheatSheetDrawer()}
    </div>`;
  }

  function renderCheatSheetDrawer() {
    if (!drawerOpen) return '';
    const allItems = global.LogicCraftCheatSheets || [];
    const cats = ['All', ...Array.from(new Set(allItems.map(r => r.cat)))];
    const q = drawerSearch.toLowerCase();
    const items = allItems.filter(r => {
      const catMatch = drawerCategory === 'All' || r.cat === drawerCategory;
      const qMatch = !q || r.title.toLowerCase().includes(q) || r.cat.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    return `
    <div class="fixed inset-0 z-50 flex justify-end bg-[#14151A]/35 backdrop-blur-sm p-2 sm:p-4" id="drawerBackdrop">
      <aside class="w-full max-w-md lc-glass-strong !rounded-[28px] h-full flex flex-col overflow-hidden view-enter">
        <div class="px-5 py-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="lc-orb w-8 h-8 text-xs"><i data-lucide="library" class="w-4 h-4"></i></span>
            <div>
              <div class="font-display font-bold text-sm">Syntax Reference</div>
              <div class="text-[11px] lc-text-muted">Cross-Language Bridge</div>
            </div>
          </div>
          <button id="closeDrawerBtn" type="button" aria-label="Close drawer" class="btn-glass-icon w-8 h-8">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <div class="p-4 space-y-3 border-b border-black/10 dark:border-white/10">
          <div class="relative">
            <i data-lucide="search" class="w-4 h-4 lc-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input id="drawerSearchInp" type="text" value="${escapeHtml(drawerSearch)}" placeholder="Search syntax, loops, lists..." class="lc-input !rounded-full pl-10 pr-4 py-2 text-xs" />
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${['Python', 'C', 'Java', 'JavaScript'].map(l => `
              <button type="button" data-drawer-lang="${l}" class="px-3 py-1 rounded-full text-xs font-semibold transition ${drawerLang === l ? 'bg-[#1E2028] text-white dark:bg-[#FF6B57]' : 'btn-glass'}">${l}</button>
            `).join('')}
          </div>
          <div class="flex flex-wrap gap-1">
            ${cats.map(c => `
              <button type="button" data-drawer-cat="${escapeHtml(c)}" class="px-2.5 py-0.5 rounded-full text-[11px] font-medium transition ${drawerCategory === c ? 'bg-[#E2549A]/18 lc-text-magenta font-semibold' : 'lc-text-muted hover:bg-black/5 dark:hover:bg-white/10'}">${escapeHtml(c)}</button>
            `).join('')}
          </div>
        </div>

        <div class="flex-1 overflow-y-auto custom-scroll p-4 space-y-3">
          ${items.length ? items.map(r => `
            <div class="lc-glass-subtle !rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-[#E2549A]/12 text-[10px] font-bold uppercase lc-text-magenta">${escapeHtml(r.cat)}</span>
                <button type="button" data-drawer-copy="${escapeHtml(r.id)}" class="btn-glass px-2.5 py-1 text-[11px]">
                  <i data-lucide="copy" class="w-3 h-3"></i>
                  <span>Copy</span>
                </button>
              </div>
              <div class="font-display font-bold text-sm">${escapeHtml(r.title)}</div>
              <p class="text-xs lc-text-muted">${escapeHtml(r.summary)}</p>
              <pre class="lc-code-shell !rounded-2xl p-3 text-[11px] code-area overflow-x-auto">${drawerLang === 'Python' ? highlightPython(r.langs[drawerLang]) : escapeHtml(r.langs[drawerLang])}</pre>
            </div>
          `).join('') : '<div class="lc-glass-subtle p-6 text-center text-xs lc-text-muted">No matching references found.</div>'}
        </div>
      </aside>
    </div>`;
  }

  function bindShellEvents(rerender) {
    lastRerender = rerender;
    const dt = document.getElementById('drawerToggleBtn');
    if (dt) dt.onclick = () => { drawerOpen = true; rerender(); };
    const sb = document.getElementById('sidebarCheatBtn');
    if (sb) sb.onclick = () => { drawerOpen = true; rerender(); };
    const cd = document.getElementById('closeDrawerBtn');
    if (cd) cd.onclick = () => { drawerOpen = false; rerender(); };
    const bd = document.getElementById('drawerBackdrop');
    if (bd) bd.onclick = (e) => { if (e.target.id === 'drawerBackdrop') { drawerOpen = false; rerender(); } };
    const ds = document.getElementById('drawerSearchInp');
    if (ds) {
      ds.oninput = () => {
        drawerSearch = ds.value;
        rerender();
        const nf = document.getElementById('drawerSearchInp');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      };
    }
    document.querySelectorAll('[data-drawer-lang]').forEach(btn => {
      btn.onclick = () => { drawerLang = btn.dataset.drawerLang; rerender(); };
    });
    document.querySelectorAll('[data-drawer-cat]').forEach(btn => {
      btn.onclick = () => { drawerCategory = btn.dataset.drawerCat; rerender(); };
    });
    document.querySelectorAll('[data-drawer-copy]').forEach(btn => {
      btn.onclick = async () => {
        const item = (global.LogicCraftCheatSheets || []).find(x => x.id === btn.dataset.drawerCopy);
        if (!item) return;
        const snippet = item.langs[drawerLang] || '';
        try {
          await navigator.clipboard.writeText(snippet);
          showToast(`Copied ${drawerLang} snippet`, 'success');
        } catch (e) {
          showToast('Copy ready from snippet block.', 'info');
        }
      };
    });

    if (!global.__lcShellKeyBound && typeof document.addEventListener === 'function') {
      global.__lcShellKeyBound = true;
      document.addEventListener('keydown', (e) => {
        if (!lastRerender) return;
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          drawerOpen = !drawerOpen;
          lastRerender();
          setTimeout(() => {
            const nf = document.getElementById('drawerSearchInp');
            if (nf) nf.focus();
          }, 30);
        } else if (e.key === 'Escape' && drawerOpen) {
          drawerOpen = false;
          lastRerender();
        }
      });
    }
  }

  global.LogicCraftShell = { renderAppShell, bindShellEvents };
})(window);
