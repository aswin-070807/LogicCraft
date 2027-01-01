// Frosted Glass Visual Lab (/lab) powered by MarbleRenderer
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;

  let activePresetId = 'loop-sum';
  let player = null;

  function stopLabTimer() {
    if (player) { player.stop(); player = null; }
  }

  function renderLab() {
    const presets = global.LogicCraftLabPresets || [];
    return `
    <div class="view-enter space-y-5">
      <div class="lc-glass p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="px-2.5 py-0.5 rounded-full bg-[#E2549A]/18 lc-text-magenta text-[11px] font-bold uppercase">Interactive Sandbox</span>
          <h2 class="font-display text-2xl font-bold">Execution Lab</h2>
          <p class="text-xs sm:text-sm lc-text-muted">Select a preset or edit the snippet below to inspect every execution transition step by step.</p>
        </div>

        <div class="flex flex-wrap gap-1.5 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06]">
          ${presets.map(p => `
            <button type="button" data-lab-preset="${p.id}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${activePresetId === p.id ? 'bg-white dark:bg-white/15 shadow-sm text-[var(--text)]' : 'lc-text-muted hover:text-[var(--text)]'}">${escapeHtml(p.name)}</button>
          `).join('')}
        </div>
      </div>

      <div id="labMarbleMount"></div>
    </div>`;
  }

  function bindLabEvents(rerender, currentUser, onUserUpdated) {
    const presets = global.LogicCraftLabPresets || [];
    const curPreset = presets.find(p => p.id === activePresetId) || presets[0];
    if (player) player.stop();
    if (curPreset && global.MarbleRenderer) {
      player = global.MarbleRenderer.createMarblePlayer('labMarbleMount', curPreset.code, {
        allowEdit: true,
        onStepEvent: () => {
          if (!currentUser || !currentUser.progress) return;
          global.LogicCraftAPI.updateStep({
            current_unit_id: currentUser.progress.current_unit_id || 'py-01-intro',
            current_step: currentUser.progress.current_step || 'Story',
            traces_delta: 1
          }).then(res => {
            if (res && res.user && typeof onUserUpdated === 'function') {
              onUserUpdated(res.user);
            }
          }).catch(() => {});
        }
      });
    }
    document.querySelectorAll('[data-lab-preset]').forEach(btn => {
      btn.onclick = () => {
        activePresetId = btn.dataset.labPreset;
        rerender();
      };
    });
  }

  global.LogicCraftLab = { renderLab, bindLabEvents, stopLabTimer };
})(window);
