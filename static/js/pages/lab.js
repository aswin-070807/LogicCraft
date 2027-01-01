// Phase 4: Visual Lab (/lab) powered by MarbleRenderer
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
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display text-2xl font-extrabold">Visual Lab</h1>
          <p class="text-xs sm:text-sm text-[#455A55]">Pick a preset or edit the code to watch your marble run.</p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${presets.map(p => `<button type="button" data-lab-preset="${p.id}" class="px-3 py-1.5 rounded-xl border-2 border-[#10231F] text-xs font-bold ${activePresetId === p.id ? 'bg-[#FFC400]' : 'bg-white'}">${escapeHtml(p.name)}</button>`).join('')}
        </div>
      </div>
      <div id="labMarbleMount"></div>
    </div>`;
  }

  function bindLabEvents(rerender) {
    const presets = global.LogicCraftLabPresets || [];
    const curPreset = presets.find(p => p.id === activePresetId) || presets[0];
    if (player) player.stop();
    if (curPreset && global.MarbleRenderer) {
      player = global.MarbleRenderer.createMarblePlayer('labMarbleMount', curPreset.code, { allowEdit: true });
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
