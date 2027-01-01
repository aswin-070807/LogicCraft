// Phase 4: Dashboard (/dashboard) — One Continue Button, Streak, Position on the Course Track
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;

  function renderDashboard(user) {
    const units = global.LogicCraftUnits || [];
    const prog = user.progress;
    const doneCount = prog.completed_units.length;
    const currentUnit = units.find(u => u.id === prog.current_unit_id) || units[0];
    const currentStep = prog.current_step || 'Story';

    return `
    <div class="view-enter space-y-8">
      <!-- Single Primary Continue CTA -->
      <section class="rounded-3xl border-2 border-[#10231F] bg-[#FFC400] p-6 sm:p-8 shadow-[0_6px_0_#10231F] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="space-y-2 max-w-xl">
          <div class="text-xs font-extrabold uppercase tracking-wider">Streak: ${prog.streak} day${prog.streak === 1 ? '' : 's'} · ${prog.xp} XP</div>
          <h1 class="font-display text-2xl sm:text-3xl font-extrabold">Hi ${escapeHtml(user.full_name)}!</h1>
          <p class="text-sm sm:text-base font-semibold">
            ${doneCount >= units.length
              ? 'All 12 Python units complete! Your verified certificate is ready on Profile.'
              : `Position: Unit ${currentUnit.num} of ${units.length} — ${escapeHtml(currentUnit.title)} (${escapeHtml(currentStep)})`}
          </p>
          <div class="pt-2">
            <a href="/learn" data-route="/learn" class="btn-coral inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm">
              ▶ ${doneCount >= units.length ? 'Review Course Track' : 'Continue'}
            </a>
          </div>
        </div>

        <div class="memory-box min-w-[220px]">
          <span class="memory-box-label">Track</span>
          <div class="font-display font-extrabold text-2xl pt-1">${doneCount} / ${units.length}</div>
          <div class="text-xs text-[#455A55]">Python Basics · C & Java Coming soon</div>
        </div>
      </section>

      <!-- Position on Course Track -->
      <section class="space-y-3">
        <h2 class="font-display font-extrabold text-lg">Your Position on the Track</h2>
        <div class="flex flex-wrap items-center gap-2">
          ${units.map(u => {
            const done = prog.completed_units.includes(u.id);
            const cur = prog.current_unit_id === u.id;
            return `<span class="w-9 h-9 rounded-full border-2 border-[#10231F] font-mono text-xs font-extrabold inline-flex items-center justify-center ${
              cur ? 'bg-[#D6249F] text-white' : done ? 'bg-[#00B8A9] text-[#10231F]' : 'bg-white text-[#10231F]'
            }" title="Unit ${u.num}: ${escapeHtml(u.title)}">${done && !cur ? '✓' : u.num}</span>`;
          }).join('<span class="w-3 h-1 bg-[#10231F]"></span>')}
        </div>
      </section>
    </div>`;
  }

  global.LogicCraftDashboard = { renderDashboard };
})(window);
