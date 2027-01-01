// Reusable Marble Run Animation Renderer (Language-Neutral)
// Renders: store, calculate, condition, loop, list, function, output
// Controls: Play, Pause, Step, Back, Speed, Draggable Timeline, Restart, Pause-to-Guess
(function (global) {
  const { escapeHtml, runPythonTrace } = global.LogicCraftTracer;

  function renderEventStage(step, prevStep) {
    if (!step) return '';
    const p = step.payload || {};
    const badgeMap = {
      store: { label: 'STORE', bg: 'bg-[#FFC400] text-[#10231F]' },
      calculate: { label: 'CALCULATE', bg: 'bg-[#FF5436] text-[#10231F]' },
      condition: { label: 'GATE', bg: 'bg-[#00B8A9] text-[#10231F]' },
      loop: { label: 'LOOP', bg: 'bg-[#D6249F] text-white' },
      list: { label: 'LIST', bg: 'bg-[#FFC400] text-[#10231F]' },
      function: { label: 'SIDE TRACK', bg: 'bg-[#10231F] text-white' },
      output: { label: 'OUTPUT', bg: 'bg-[#00B8A9] text-[#10231F]' }
    };
    const b = badgeMap[step.type] || badgeMap.store;

    let visual = '';
    if (step.type === 'store') {
      const oldHtml = p.oldValue !== undefined
        ? `<span class="text-xs font-mono line-through opacity-40 mr-2">${escapeHtml(p.oldValue)}</span>`
        : '';
      visual = `
        <div class="flex flex-wrap items-center gap-3">
          <span class="marble-ball px-3 py-1.5 text-xs">${escapeHtml(p.newValue)}</span>
          <span class="font-bold text-sm">→</span>
          <div class="memory-box memory-box-active min-w-[110px]">
            <span class="memory-box-label">${escapeHtml(p.varName)}</span>
            <div class="font-mono font-bold text-base pt-1">${oldHtml}${escapeHtml(p.newValue)}</div>
          </div>
        </div>`;
    } else if (step.type === 'calculate') {
      visual = `
        <div class="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm font-bold">
          <span class="px-2.5 py-1.5 rounded-lg border-2 border-[#10231F] bg-white">${escapeHtml(p.expr)}</span>
          <span>→</span>
          <span class="px-2.5 py-1.5 rounded-lg border-2 border-[#10231F] bg-[#FFC400]/30">${escapeHtml(p.substituted)}</span>
          <span>→</span>
          <span class="marble-ball px-3 py-1.5">${escapeHtml(p.result)}</span>
        </div>`;
    } else if (step.type === 'condition') {
      const isTrue = !!p.result;
      visual = `
        <div class="flex flex-wrap items-center gap-3">
          <div class="px-3.5 py-2 rounded-xl border-2 border-[#10231F] font-mono text-xs sm:text-sm font-bold ${isTrue ? 'bg-[#00B8A9] text-[#10231F]' : 'bg-[#FF5436] text-[#10231F]'}">
            ${escapeHtml(p.expr)} → ${isTrue ? 'True (Open)' : 'False (Skip)'}
          </div>
        </div>`;
    } else if (step.type === 'loop') {
      const rem = (p.remaining || []).join(', ');
      visual = `
        <div class="flex flex-wrap items-center gap-3">
          <span class="marble-ball px-3 py-1.5 text-xs">Round ${p.round || 1}${p.totalRounds ? '/' + p.totalRounds : ''}</span>
          <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg border-2 border-[#10231F] bg-white">
            ${p.varName ? `${escapeHtml(p.varName)} = ${escapeHtml(p.value)}` : 'Active'}
          </span>
          ${rem ? `<span class="text-xs text-[#455A55] font-mono">Remaining: [${escapeHtml(rem)}]</span>` : '<span class="text-xs text-[#00B8A9] font-bold">Final round</span>'}
        </div>`;
    } else if (step.type === 'list') {
      const items = p.items || [];
      visual = `
        <div class="flex flex-wrap gap-2">
          ${items.map((it, i) => `
            <div class="flex flex-col items-center">
              <span class="px-3 py-1.5 rounded-lg border-2 border-[#10231F] font-mono text-xs font-bold ${i === p.activeIndex ? 'bg-[#D6249F] text-white' : 'bg-white text-[#10231F]'}">${escapeHtml(it)}</span>
              <span class="text-[10px] font-mono text-[#455A55] mt-0.5">[${i}]</span>
            </div>
          `).join('')}
        </div>`;
    } else if (step.type === 'function') {
      visual = `
        <div class="p-3 rounded-xl border-2 border-dashed border-[#10231F] bg-[#F6F7F5] text-xs font-mono font-bold">
          Side Track: ${escapeHtml(p.name)}() ${p.phase === 'return' ? `→ returned ${escapeHtml(p.returnValue)}` : `← entered`}
        </div>`;
    } else if (step.type === 'output') {
      visual = `
        <div class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 border-[#10231F] bg-[#00B8A9] text-[#10231F] font-mono text-xs sm:text-sm font-bold">
          <span>Tray:</span> <span>${escapeHtml(p.text)}</span>
        </div>`;
    }

    return `
      <div class="p-4 rounded-2xl border-2 border-[#10231F] bg-[#F6F7F5] space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-md border-2 border-[#10231F] text-[10px] font-extrabold tracking-wider ${b.bg}">${b.label}</span>
          <span class="text-xs sm:text-sm font-bold text-[#10231F]">${escapeHtml(step.caption)}</span>
        </div>
        ${visual}
      </div>
    `;
  }

  function renderMemoryBoxes(vars, changedVar, oldVars) {
    const entries = Object.entries(vars || {});
    if (!entries.length) {
      return '<div class="text-xs text-[#455A55] italic">No memory boxes yet.</div>';
    }
    return `<div class="flex flex-wrap gap-3 pt-2">
      ${entries.map(([k, v]) => {
        const active = k === changedVar;
        const prev = oldVars && k in oldVars && oldVars[k] !== v ? oldVars[k] : null;
        if (Array.isArray(v)) {
          return `<div class="memory-box ${active ? 'memory-box-active' : ''}">
            <span class="memory-box-label">${escapeHtml(k)} · list</span>
            <div class="flex gap-1.5 flex-wrap pt-1">
              ${v.map((item, idx) => `<div class="flex flex-col items-center">
                <span class="px-2 py-1 rounded-lg border-2 border-[#10231F] bg-white text-xs font-bold font-mono">${escapeHtml(item)}</span>
                <span class="text-[10px] font-mono text-[#455A55]">[${idx}]</span>
              </div>`).join('')}
            </div>
          </div>`;
        }
        return `<div class="memory-box min-w-[92px] ${active ? 'memory-box-active' : ''}">
          <span class="memory-box-label">${escapeHtml(k)}</span>
          <div class="font-mono font-bold text-sm pt-1">
            ${prev !== null ? `<span class="text-[11px] line-through opacity-40 mr-1.5">${escapeHtml(prev)}</span>` : ''}
            <span>${escapeHtml(v)}</span>
          </div>
        </div>`;
      }).join('')}
    </div>`;
  }

  function createMarblePlayer(containerId, initialCode, options = {}) {
    let code = initialCode;
    let trace = runPythonTrace(code);
    let idx = 0;
    let timer = null;
    let speedMs = 750;
    let guessInput = '';
    let guessFeedback = null;
    const allowEdit = options.allowEdit !== false;

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }

    function render() {
      const root = document.getElementById(containerId);
      if (!root) return;
      const steps = trace.steps || [];
      const cur = steps[idx] || null;
      const prev = idx > 0 ? steps[idx - 1] : null;
      const lines = code.replace(/\r\n/g, '\n').split('\n');

      root.innerHTML = `
      <div class="rounded-3xl border-2 border-[#10231F] bg-white p-4 sm:p-6 space-y-4" tabindex="0" data-marble-root="${containerId}">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="marble-ball w-6 h-6 text-[11px]">${idx + 1}</span>
            <span class="font-display font-bold text-sm">Marble Run Trace</span>
            <span class="text-xs font-mono text-[#455A55]">${steps.length ? `Step ${idx + 1} / ${steps.length}` : '0 steps'}</span>
          </div>
          <div class="flex items-center gap-2">
            <label class="text-xs font-bold">Speed</label>
            <select data-mr-speed class="rounded-lg border-2 border-[#10231F] bg-white px-2 py-1 text-xs font-bold">
              <option value="1250" ${speedMs === 1250 ? 'selected' : ''}>0.5x</option>
              <option value="750" ${speedMs === 750 ? 'selected' : ''}>1x</option>
              <option value="350" ${speedMs === 350 ? 'selected' : ''}>2x</option>
            </select>
          </div>
        </div>

        ${allowEdit ? `
        <details class="rounded-xl border-2 border-[#10231F] bg-[#F6F7F5] p-3">
          <summary class="text-xs font-bold cursor-pointer">Change inputs / edit code & rerun</summary>
          <div class="mt-2 space-y-2">
            <textarea data-mr-editor rows="5" spellcheck="false" class="w-full rounded-xl bg-[#10231F] text-white p-3 text-xs code-area focus:outline-none">${escapeHtml(code)}</textarea>
            <button data-mr-rerun type="button" class="btn-coral px-4 py-1.5 rounded-xl text-xs">Rerun Marble</button>
          </div>
        </details>` : ''}

        ${!trace.ok && trace.error ? `
          <div class="p-3.5 rounded-xl border-2 border-[#10231F] bg-[#FF5436]/20 text-xs font-bold">${escapeHtml(trace.error.friendly)}</div>
        ` : ''}

        <!-- Synced Code Block -->
        <div class="rounded-2xl bg-[#10231F] text-white overflow-x-auto custom-scroll py-2.5 text-xs sm:text-sm code-area">
          ${lines.map((line, i) => {
            const no = i + 1;
            const active = cur && no === cur.lineNo;
            return `<div class="flex items-start px-3 py-0.5 ${active ? 'trace-line-active' : 'border-l-4 border-transparent'}">
              <span class="w-6 shrink-0 text-right pr-3 select-none ${active ? 'text-[#FFC400] font-bold' : 'text-white/40'}">${no}</span>
              <span class="whitespace-pre">${escapeHtml(line || ' ')}</span>
            </div>`;
          }).join('')}
        </div>

        <!-- Active Event Stage -->
        ${renderEventStage(cur, prev)}

        <!-- Memory Boxes -->
        <div>
          <div class="text-[11px] font-bold uppercase tracking-wider text-[#455A55]">Memory Boxes</div>
          ${renderMemoryBoxes(cur ? cur.vars : {}, cur ? cur.changedVar : null, prev ? prev.vars : null)}
        </div>

        <!-- Output Tray -->
        <div class="rounded-xl border-2 border-[#10231F] bg-[#F6F7F5] p-3">
          <div class="text-[10px] font-bold uppercase tracking-wider text-[#455A55] mb-1">Output Tray</div>
          <pre class="text-xs font-mono whitespace-pre-wrap">${cur && cur.output.length ? escapeHtml(cur.output.join('\n')) : '(empty)'}</pre>
        </div>

        <!-- Draggable Timeline -->
        ${steps.length > 1 ? `
        <div class="space-y-1">
          <input data-mr-timeline type="range" min="0" max="${steps.length - 1}" value="${idx}" aria-label="Trace timeline" class="w-full accent-[#D6249F] cursor-pointer" />
        </div>` : ''}

        <!-- Transport Controls -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-1.5">
            <button data-mr-restart type="button" class="btn-outline-ink px-3 py-1.5 rounded-xl text-xs">↺ Restart</button>
            <button data-mr-back type="button" ${idx === 0 ? 'disabled' : ''} class="btn-outline-ink px-3 py-1.5 rounded-xl text-xs">← Back</button>
            <button data-mr-play type="button" class="btn-coral px-4 py-1.5 rounded-xl text-xs">${timer ? '⏸ Pause' : '▶ Play'}</button>
            <button data-mr-step type="button" ${idx >= steps.length - 1 ? 'disabled' : ''} class="btn-outline-ink px-3 py-1.5 rounded-xl text-xs">Step →</button>
          </div>
          <span class="text-[11px] text-[#455A55] hidden sm:inline">Keys: Space · ← · → · R</span>
        </div>

        <!-- Pause to Guess Next Value -->
        ${!timer && idx < steps.length - 1 ? `
        <div class="pt-2 border-t-2 border-[#D6DDD9] flex flex-wrap items-center gap-2">
          <input data-mr-guess type="text" value="${escapeHtml(guessInput)}" placeholder="Pause & guess next value..." class="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border-2 border-[#10231F] text-xs font-mono" />
          <button data-mr-guess-btn type="button" class="btn-teal px-3.5 py-1.5 rounded-xl text-xs">Check Next</button>
          ${guessFeedback ? `<span class="text-xs font-bold">${escapeHtml(guessFeedback)}</span>` : ''}
        </div>` : ''}
      </div>`;

      bindEvents(root);
    }

    function bindEvents(root) {
      const steps = trace.steps || [];
      const q = sel => root.querySelector(sel);
      if (q('[data-mr-restart]')) q('[data-mr-restart]').onclick = () => { stop(); idx = 0; guessFeedback = null; render(); };
      if (q('[data-mr-back]')) q('[data-mr-back]').onclick = () => { stop(); if (idx > 0) { idx--; guessFeedback = null; render(); } };
      if (q('[data-mr-step]')) q('[data-mr-step]').onclick = () => { stop(); if (idx < steps.length - 1) { idx++; guessFeedback = null; render(); } };
      if (q('[data-mr-play]')) {
        q('[data-mr-play]').onclick = () => {
          if (timer) { stop(); render(); return; }
          if (idx >= steps.length - 1) idx = 0;
          timer = setInterval(() => {
            if (idx < steps.length - 1) { idx++; render(); }
            else { stop(); render(); }
          }, speedMs);
          render();
        };
      }
      if (q('[data-mr-speed]')) {
        q('[data-mr-speed]').onchange = (e) => {
          speedMs = Number(e.target.value) || 750;
          if (timer) {
            stop();
            timer = setInterval(() => {
              if (idx < steps.length - 1) { idx++; render(); }
              else { stop(); render(); }
            }, speedMs);
          }
        };
      }
      if (q('[data-mr-timeline]')) {
        q('[data-mr-timeline]').oninput = (e) => {
          stop();
          idx = Number(e.target.value) || 0;
          guessFeedback = null;
          render();
        };
      }
      if (q('[data-mr-rerun]')) {
        q('[data-mr-rerun]').onclick = () => {
          stop();
          code = q('[data-mr-editor]').value;
          trace = runPythonTrace(code);
          idx = 0;
          guessFeedback = null;
          render();
        };
      }
      if (q('[data-mr-guess-btn]')) {
        q('[data-mr-guess-btn]').onclick = () => {
          guessInput = (q('[data-mr-guess]').value || '').trim();
          const next = steps[idx + 1];
          if (!next) return;
          const p = next.payload || {};
          const candidates = [p.newValue, p.result, p.value, p.text, p.returnValue].filter(x => x !== undefined).map(String);
          if (guessInput && candidates.includes(guessInput)) {
            guessFeedback = '✓ Spot on! Stepping forward...';
            idx++;
          } else {
            guessFeedback = `Not quite — next value is ${candidates[0] !== undefined ? candidates[0] : 'a branch/step'}.`;
          }
          render();
        };
      }
      const box = q('[data-marble-root]');
      if (box) {
        box.onkeydown = (e) => {
          if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
          if (e.key === ' ') { e.preventDefault(); q('[data-mr-play]')?.click(); }
          else if (e.key === 'ArrowRight') { e.preventDefault(); q('[data-mr-step]')?.click(); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); q('[data-mr-back]')?.click(); }
          else if (e.key.toLowerCase() === 'r') { e.preventDefault(); q('[data-mr-restart]')?.click(); }
        };
      }
    }

    render();
    return { stop, render, setCode: (c) => { stop(); code = c; trace = runPythonTrace(c); idx = 0; render(); } };
  }

  global.MarbleRenderer = {
    createMarblePlayer,
    renderEventStage,
    renderMemoryBoxes
  };
})(window);
