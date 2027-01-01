// Frosted Glass Dashboard (/dashboard) — Sense-Inspired Bento Grid + Logic Orb Companion Panel
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;

  function getRankTitle(doneCount) {
    if (doneCount >= 12) return 'Certified Logic Builder';
    if (doneCount >= 8) return 'Loop & List Explorer';
    if (doneCount >= 4) return 'Memory Box Architect';
    return 'Starter Explorer';
  }

  function renderDashboard(user) {
    const units = global.LogicCraftUnits || [];
    const challenges = global.LogicCraftChallenges || [];
    const projects = global.LogicCraftProjects || [];
    const badges = global.LogicCraftBadges || [];
    const prog = user.progress;
    const doneCount = prog.completed_units.length;
    const pct = units.length ? Math.round((doneCount / units.length) * 100) : 0;
    const currentUnit = units.find(u => u.id === prog.current_unit_id) || units[0];
    const currentStep = prog.current_step || 'Story';
    const earnedBadges = badges.filter(b => b.cond(user)).length;

    return `
    <div class="view-enter grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <!-- Left Main Bento Area -->
      <div class="xl:col-span-8 space-y-6">
        <!-- Bento Pastel Cards (Sense-Style Composition) -->
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <!-- Primary Hero Tile: Continue Unit -->
          <div class="sm:col-span-7 lc-glass-interactive p-3">
            <div class="lc-art-sunrise rounded-[20px] p-5 sm:p-6 text-[#16181E] flex flex-col justify-between min-h-[210px]">
              <div class="flex items-center justify-between gap-2">
                <span class="px-3 py-1 rounded-full bg-white/80 text-xs font-bold">${doneCount >= units.length ? 'Track Complete' : `Unit ${currentUnit.num} of ${units.length}`}</span>
                <span class="px-3 py-1 rounded-full bg-white/80 text-xs font-bold">${escapeHtml(currentStep)} Step</span>
              </div>

              <div class="space-y-3 pt-6">
                <h2 class="font-display font-bold text-xl sm:text-2xl leading-tight">
                  ${doneCount >= units.length ? 'All Foundations Modules Complete' : escapeHtml(currentUnit.title)}
                </h2>
                <div class="flex items-center justify-between gap-3">
                  <button id="dashContinueBtn" type="button" class="btn-primary px-5 py-2.5 text-xs sm:text-sm">
                    <span>${doneCount >= units.length ? 'Review Track' : 'Continue Learning'}</span>
                    <i data-lucide="play" class="w-3.5 h-3.5"></i>
                  </button>
                  <a href="/learn" data-route="/learn" aria-label="Open course track" class="w-10 h-10 rounded-full bg-white/90 text-[#16181E] inline-flex items-center justify-center shadow-sm hover:scale-105 transition">
                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-[#FF6B57]"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Secondary Pastel Tile: Visual Lab -->
          <a href="/lab" data-route="/lab" class="sm:col-span-5 lc-glass-interactive p-3 block">
            <div class="lc-art-twilight rounded-[20px] p-5 text-[#16181E] flex flex-col justify-between min-h-[210px]">
              <div class="flex items-center justify-between">
                <span class="px-3 py-1 rounded-full bg-white/80 text-xs font-bold">Sandbox</span>
                <span class="w-8 h-8 rounded-full bg-white/85 inline-flex items-center justify-center"><i data-lucide="arrow-up-right" class="w-4 h-4"></i></span>
              </div>
              <div class="space-y-1">
                <div class="font-display font-bold text-xl">Execution Lab</div>
                <p class="text-xs font-medium opacity-80">Inspect loops, conditions, and live memory states.</p>
                <div class="text-xs font-mono font-bold pt-1">${prog.runs + prog.traces} runs &amp; traces</div>
              </div>
            </div>
          </a>

          <!-- Tile 3: Practice Arena -->
          <a href="/practice" data-route="/practice" class="sm:col-span-6 lc-glass-interactive p-3 block">
            <div class="lc-art-meadow rounded-[20px] p-5 text-[#16181E] flex items-center justify-between gap-3 min-h-[120px]">
              <div class="space-y-1">
                <div class="text-[11px] font-bold uppercase opacity-75">Challenges</div>
                <div class="font-display font-bold text-lg">Practice Arena</div>
                <div class="text-xs font-semibold">${prog.solved_challenges.length} / ${challenges.length} solved</div>
              </div>
              <span class="w-10 h-10 rounded-full bg-white/85 inline-flex items-center justify-center shrink-0"><i data-lucide="swords" class="w-4 h-4 text-[#0C8A70]"></i></span>
            </div>
          </a>

          <!-- Tile 4: Mini-Projects & Badges -->
          <a href="/profile" data-route="/profile" class="sm:col-span-6 lc-glass-interactive p-3 block">
            <div class="lc-art-mist rounded-[20px] p-5 text-[#16181E] flex items-center justify-between gap-3 min-h-[120px]">
              <div class="space-y-1">
                <div class="text-[11px] font-bold uppercase opacity-75">Milestones</div>
                <div class="font-display font-bold text-lg">Projects &amp; Cert</div>
                <div class="text-xs font-semibold">${prog.completed_projects.length}/${projects.length} projects · ${earnedBadges}/${badges.length} badges</div>
              </div>
              <span class="w-10 h-10 rounded-full bg-white/85 inline-flex items-center justify-center shrink-0"><i data-lucide="award" class="w-4 h-4 text-[#C93A7D]"></i></span>
            </div>
          </a>
        </div>

        <!-- Interactive 12-Unit Course Track Strip -->
        <section class="lc-glass p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-display font-bold text-base sm:text-lg">Curriculum Progress</h2>
              <p class="text-xs lc-text-muted">${doneCount} of ${units.length} modules complete (${pct}%). Select any milestone to jump in.</p>
            </div>
            <div class="flex items-center gap-3 text-[11px] font-semibold lc-text-muted">
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#16B896]"></span>Done</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#FF6B57]"></span>Current</span>
            </div>
          </div>

          <div class="lc-progress-track"><div class="lc-progress-fill" style="width:${pct}%"></div></div>

          <div class="flex flex-wrap items-center gap-2 pt-1">
            ${units.map(u => {
              const done = prog.completed_units.includes(u.id);
              const cur = prog.current_unit_id === u.id;
              return `
                <button type="button" data-dash-unit="${u.id}" title="Unit ${u.num}: ${escapeHtml(u.title)}" class="w-9 h-9 rounded-full font-mono text-xs font-bold inline-flex items-center justify-center transition hover:scale-105 ${
                  cur ? 'lc-orb marble-ball-pulse' : done ? 'bg-[#16B896]/22 lc-text-teal border border-[#16B896]/40' : 'bg-black/[0.04] dark:bg-white/[0.07] lc-text-muted border border-black/10 dark:border-white/10'
                }">${done && !cur ? '✓' : u.num}</button>
              `;
            }).join('')}
          </div>
        </section>
      </div>

      <!-- Right Companion Glass Panel -->
      <aside class="xl:col-span-4 lc-glass p-6 space-y-5">
        <div class="text-center space-y-3 pt-2">
          ${global.LogicCraftUI.renderBrandLogo('w-14 h-14 !rounded-2xl !p-1.5 mx-auto lc-orb-float')}
          <div class="space-y-1">
            <div class="text-xs font-semibold lc-text-magenta">${getRankTitle(doneCount)}</div>
            <h2 class="font-display font-bold text-xl sm:text-2xl leading-snug">
              Hi <span class="font-extrabold">${escapeHtml(user.full_name)}</span>,<br/>ready to trace?
            </h2>
          </div>
        </div>

        <div class="space-y-3 text-xs sm:text-sm">
          <div class="lc-glass-subtle !rounded-2xl p-4 space-y-1.5">
            <div class="flex items-center gap-2 text-[11px] font-bold lc-text-muted">
              <img src="/static/img/logo.png?v=20270101_v7" alt="" class="w-4 h-4 object-contain" />
              <span>LogicCraft Coach</span>
            </div>
            <p class="leading-relaxed">
              ${doneCount >= units.length
                ? 'All 12 foundational modules are complete. Download your verified credential on Profile or test custom logic in Execution Lab.'
                : `Current focus: <strong>${escapeHtml(currentUnit.title)}</strong>. ${escapeHtml(currentUnit.story ? currentUnit.story.analogy : '')}`}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="lc-glass-subtle !rounded-2xl p-3.5 text-center">
              <div class="font-display font-bold text-lg">${prog.xp}</div>
              <div class="text-[11px] lc-text-muted">Total XP</div>
            </div>
            <div class="lc-glass-subtle !rounded-2xl p-3.5 text-center">
              <div class="font-display font-bold text-lg">${prog.streak}d</div>
              <div class="text-[11px] lc-text-muted">Streak</div>
            </div>
          </div>
        </div>

        <!-- Quick Launch Pill Card (Sense Media-Pill Style) -->
        <button id="dashOrbQuickPlay" type="button" class="w-full lc-glass-subtle !rounded-full p-2.5 pr-4 flex items-center justify-between gap-3 hover:bg-white/80 dark:hover:bg-white/10 transition text-left">
          <div class="flex items-center gap-3 min-w-0">
            <span class="lc-art-sunrise w-10 h-10 rounded-full shrink-0 border border-white/80"></span>
            <div class="min-w-0">
              <div class="text-xs font-bold truncate">${doneCount >= units.length ? 'Open Execution Lab' : `Resume Module ${currentUnit.num}`}</div>
              <div class="text-[11px] lc-text-muted truncate">${escapeHtml(currentStep)} · ${escapeHtml(currentUnit.duration)}</div>
            </div>
          </div>
          <span class="w-8 h-8 rounded-full bg-[#FF6B57]/15 text-[#FF6B57] flex items-center justify-center shrink-0">
            <i data-lucide="play" class="w-4 h-4 fill-current"></i>
          </span>
        </button>
      </aside>
    </div>`;
  }

  function bindDashboardEvents(user) {
    const units = global.LogicCraftUnits || [];
    const prog = user.progress;
    const doneCount = prog.completed_units.length;
    const openCurrent = () => {
      if (doneCount < units.length && global.LogicCraftLearn && global.LogicCraftLearn.openLesson) {
        global.LogicCraftLearn.openLesson(prog.current_unit_id, prog.current_step || 'Story');
        global.LogicCraftRouter.navigate('/learn');
      } else {
        global.LogicCraftRouter.navigate(doneCount >= units.length ? '/lab' : '/learn');
      }
    };

    const contBtn = document.getElementById('dashContinueBtn');
    if (contBtn) contBtn.onclick = () => {
      if (doneCount < units.length && global.LogicCraftLearn && global.LogicCraftLearn.openLesson) {
        global.LogicCraftLearn.openLesson(prog.current_unit_id, prog.current_step || 'Story');
      }
      global.LogicCraftRouter.navigate('/learn');
    };
    const quickBtn = document.getElementById('dashOrbQuickPlay');
    if (quickBtn) quickBtn.onclick = openCurrent;

    document.querySelectorAll('[data-dash-unit]').forEach(btn => {
      btn.onclick = () => {
        if (global.LogicCraftLearn && global.LogicCraftLearn.openLesson) {
          global.LogicCraftLearn.openLesson(btn.dataset.dashUnit, 'Story');
        }
        global.LogicCraftRouter.navigate('/learn');
      };
    });
  }

  global.LogicCraftDashboard = { renderDashboard, bindDashboardEvents };
})(window);
