// Reusable Frosted Glass Execution Tracer (Language-Neutral)
// Renders: store, calculate, condition, loop, list, function, output
// Controls: Play, Pause, Step, Back, Calm Pacing Speed, Clickable Lines, Timeline Scrubber, Restart, Pause-to-Guess
(function (global) {
  const { escapeHtml, runPythonTrace } = global.LogicCraftTracer;

  function detectTypeLabel(val) {
    if (Array.isArray(val)) return `list[${val.length}]`;
    if (typeof val === 'boolean') return 'bool';
    if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float';
    if (typeof val === 'string') return 'str';
    if (val === null) return 'None';
    return typeof val;
  }

  function highlightLine(line) {
    if (global.LogicCraftUI && global.LogicCraftUI.highlightPythonLine) {
      return global.LogicCraftUI.highlightPythonLine(line);
    }
    return escapeHtml(line || ' ');
  }

  function renderEventStage(step) {
    if (!step) {
      return `<div class="lc-glass-subtle p-4 text-xs lc-text-muted italic">Press Play or Step to inspect execution from Line 1.</div>`;
    }
    const p = step.payload || {};
    const badgeMap = {
      store: { label: 'STORE', pill: 'bg-[#F5B82E]/22 text-[#8F6100] dark:text-[#FFD670]', icon: 'box' },
      calculate: { label: 'EVALUATE', pill: 'bg-[#FF6B57]/18 text-[#C73825] dark:text-[#FF9585]', icon: 'calculator' },
      condition: { label: 'GATE', pill: 'bg-[#16B896]/18 lc-text-teal', icon: 'git-branch' },
      loop: { label: 'ITERATION', pill: 'bg-[#E2549A]/18 lc-text-magenta', icon: 'repeat' },
      list: { label: 'SEQUENCE', pill: 'bg-[#F5B82E]/22 text-[#8F6100] dark:text-[#FFD670]', icon: 'list' },
      function: { label: 'CALL', pill: 'bg-black/10 dark:bg-white/10', icon: 'corner-down-right' },
      output: { label: 'OUTPUT', pill: 'bg-[#16B896]/18 lc-text-teal', icon: 'terminal' }
    };
    const b = badgeMap[step.type] || badgeMap.store;

    let visual = '';
    if (step.type === 'store') {
      const oldHtml = p.oldValue !== undefined
        ? `<span class="text-xs font-mono line-through opacity-45 mr-2">${escapeHtml(p.oldValue)}</span>`
        : '';
      visual = `
        <div class="flex flex-wrap items-center gap-3 pt-1">
          <span class="lc-orb px-3.5 py-1.5 text-xs tryit-animate">${escapeHtml(p.newValue)}</span>
          <i data-lucide="arrow-right" class="w-4 h-4 lc-text-magenta"></i>
          <div class="memory-box memory-box-active min-w-[120px]">
            <span class="memory-box-label">${escapeHtml(p.varName)}</span>
            <span class="memory-box-type">${detectTypeLabel(p.newValue)}</span>
            <div class="font-mono font-bold text-base pt-1">${oldHtml}<span class="tryit-animate inline-block">${escapeHtml(p.newValue)}</span></div>
          </div>
        </div>`;
    } else if (step.type === 'calculate') {
      visual = `
        <div class="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm font-semibold pt-1">
          <span class="px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/10 border border-black/10 dark:border-white/15">${escapeHtml(p.expr)}</span>
          <i data-lucide="arrow-right" class="w-4 h-4 lc-text-muted"></i>
          <span class="px-3 py-1.5 rounded-full bg-[#F5B82E]/25 text-[#5A3E00] dark:text-[#FFD670]">${escapeHtml(p.substituted)}</span>
          <i data-lucide="arrow-right" class="w-4 h-4 lc-text-magenta"></i>
          <span class="lc-orb px-3.5 py-1.5 tryit-animate">${escapeHtml(p.result)}</span>
        </div>`;
    } else if (step.type === 'condition') {
      const isTrue = !!p.result;
      visual = `
        <div class="flex flex-wrap items-center gap-3 pt-1">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full font-mono text-xs sm:text-sm font-bold tryit-animate ${isTrue ? 'bg-[#16B896]/20 lc-text-teal border border-[#16B896]/40' : 'bg-[#FF6B57]/20 text-[#C73825] dark:text-[#FF9585] border border-[#FF6B57]/40'}">
            <i data-lucide="${isTrue ? 'check-circle-2' : 'x-circle'}" class="w-4 h-4"></i>
            <span>${escapeHtml(p.expr)} → ${isTrue ? 'True (Branch Open)' : 'False (Skipped)'}</span>
          </div>
        </div>`;
    } else if (step.type === 'loop') {
      const rem = Array.isArray(p.remaining) ? p.remaining : [];
      visual = `
        <div class="flex flex-wrap items-center gap-2.5 pt-1">
          <span class="lc-orb px-3.5 py-1.5 text-xs tryit-animate">Cycle ${p.round || 1}${p.totalRounds ? '/' + p.totalRounds : ''}</span>
          <span class="text-xs font-mono font-semibold px-3 py-1.5 rounded-full bg-white/75 dark:bg-white/10 border border-black/10 dark:border-white/15">
            ${p.varName ? `${escapeHtml(p.varName)} = ${escapeHtml(p.value)}` : 'Active'}
          </span>
          ${rem.length ? `
            <div class="flex items-center gap-1.5">
              <span class="text-[11px] lc-text-muted font-semibold">Queue:</span>
              ${rem.slice(0, 6).map(r => `<span class="w-6 h-6 rounded-full bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15 font-mono text-[11px] font-bold inline-flex items-center justify-center">${escapeHtml(r)}</span>`).join('')}
            </div>` : '<span class="px-2.5 py-1 rounded-full bg-[#16B896]/20 lc-text-teal text-xs font-bold">Final cycle</span>'}
        </div>`;
    } else if (step.type === 'list') {
      const items = p.items || [];
      visual = `
        <div class="flex flex-wrap gap-2 pt-1">
          ${items.map((it, i) => `
            <div class="flex flex-col items-center">
              <span class="px-3 py-1.5 rounded-2xl font-mono text-xs font-bold ${i === p.activeIndex ? 'lc-orb !rounded-2xl tryit-animate' : 'bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15'}">${escapeHtml(it)}</span>
              <span class="text-[10px] font-mono lc-text-muted mt-0.5">[${i}]</span>
            </div>
          `).join('')}
        </div>`;
    } else if (step.type === 'function') {
      visual = `
        <div class="p-3 rounded-2xl border border-dashed border-black/20 dark:border-white/20 bg-white/50 dark:bg-white/5 text-xs font-mono font-semibold">
          Subroutine: ${escapeHtml(p.name)}() ${p.phase === 'return' ? `→ returned ${escapeHtml(p.returnValue)}` : '← entered'}
        </div>`;
    } else if (step.type === 'output') {
      visual = `
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#16B896]/20 lc-text-teal border border-[#16B896]/35 font-mono text-xs sm:text-sm font-bold tryit-animate">
          <i data-lucide="terminal" class="w-4 h-4"></i>
          <span>Stream:</span> <span>${escapeHtml(p.text)}</span>
        </div>`;
    }

    return `
      <div class="lc-glass-subtle !rounded-2xl p-4 space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${b.pill}">
            <i data-lucide="${b.icon}" class="w-3 h-3"></i>
            <span>${b.label}</span>
          </span>
          <span class="text-xs sm:text-sm font-semibold">${escapeHtml(step.caption)}</span>
        </div>
        ${visual}
      </div>
    `;
  }

  function renderMemoryBoxes(vars, changedVar, oldVars) {
    const entries = Object.entries(vars || {});
    if (!entries.length) {
      return '<div class="lc-glass-subtle !rounded-2xl p-3.5 text-xs lc-text-muted italic">No memory capsules allocated yet — step forward to inspect state.</div>';
    }
    return `<div class="flex flex-wrap gap-3.5 pt-2.5">
      ${entries.map(([k, v]) => {
        const active = k === changedVar;
        const prev = oldVars && k in oldVars && JSON.stringify(oldVars[k]) !== JSON.stringify(v) ? oldVars[k] : null;
        if (Array.isArray(v)) {
          return `<div class="memory-box ${active ? 'memory-box-active' : ''}">
            <span class="memory-box-label">${escapeHtml(k)}</span>
            <span class="memory-box-type">${detectTypeLabel(v)}</span>
            <div class="flex gap-1.5 flex-wrap pt-1.5">
              ${v.map((item, idx) => `<div class="flex flex-col items-center">
                <span class="px-2.5 py-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.08] text-xs font-bold font-mono">${escapeHtml(item)}</span>
                <span class="text-[10px] font-mono lc-text-muted mt-0.5">[${idx}]</span>
              </div>`).join('')}
            </div>
          </div>`;
        }
        return `<div class="memory-box min-w-[108px] ${active ? 'memory-box-active' : ''}">
          <span class="memory-box-label">${escapeHtml(k)}</span>
          <span class="memory-box-type">${detectTypeLabel(v)}</span>
          <div class="font-mono font-bold text-sm sm:text-base pt-1.5 flex items-baseline gap-1.5">
            ${prev !== null ? `<span class="text-[11px] line-through opacity-40">${escapeHtml(prev)}</span>` : ''}
            <span class="${active ? 'tryit-animate inline-block' : ''}">${escapeHtml(v)}</span>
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
    let speedMs = 1900; // Calm, readable default pacing
    let guessInput = '';
    let guessFeedback = null;
    let traceNotified = false;
    const allowEdit = options.allowEdit !== false;
    const onStepEvent = typeof options.onStepEvent === 'function' ? options.onStepEvent : null;

    function notifyTraceOnce() {
      if (!traceNotified && onStepEvent) {
        traceNotified = true;
        onStepEvent();
      }
    }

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
      const pct = steps.length > 1 ? Math.round((idx / (steps.length - 1)) * 100) : (steps.length === 1 ? 100 : 0);

      root.innerHTML = `
      <div class="lc-glass-strong p-4 sm:p-6 space-y-4" tabindex="0" data-marble-root="${containerId}">
        <!-- Player Header -->
        <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div class="flex items-center gap-3">
            <span class="lc-orb marble-ball-pulse w-8 h-8 text-xs">${steps.length ? idx + 1 : 0}</span>
            <div>
              <div class="font-display font-bold text-sm">Execution Trace Studio</div>
              <div class="text-xs font-mono lc-text-muted">${steps.length ? `Step ${idx + 1} of ${steps.length} · ${pct}%` : '0 steps'}</div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <span class="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium lc-text-muted">
              <i data-lucide="gauge" class="w-3.5 h-3.5"></i> Pacing
            </span>
            <select data-mr-speed aria-label="Playback pacing" class="lc-input !w-auto !rounded-full px-3 py-1.5 text-xs font-semibold">
              <option value="2900" ${speedMs === 2900 ? 'selected' : ''}>Slow (2.9s)</option>
              <option value="1900" ${speedMs === 1900 ? 'selected' : ''}>Calm (1.9s)</option>
              <option value="1050" ${speedMs === 1050 ? 'selected' : ''}>Brisk (1.0s)</option>
            </select>
          </div>
        </div>

        ${allowEdit ? `
        <details class="lc-glass-subtle !rounded-2xl p-3.5">
          <summary class="text-xs font-semibold cursor-pointer flex items-center justify-between">
            <span class="flex items-center gap-2">
              <i data-lucide="code-2" class="w-4 h-4 lc-text-magenta"></i>
              <span>Edit snippet &amp; rerun trace</span>
            </span>
            <span class="text-[11px] lc-text-muted">Expand</span>
          </summary>
          <div class="mt-3 space-y-2.5">
            <textarea data-mr-editor rows="5" spellcheck="false" class="w-full lc-code-shell !rounded-2xl p-3.5 text-xs sm:text-sm code-area focus:outline-none">${escapeHtml(code)}</textarea>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <button data-mr-reset-code type="button" class="btn-glass px-3.5 py-1.5 text-xs">Reset Snippet</button>
              <button data-mr-rerun type="button" class="btn-primary px-4 py-1.5 text-xs">
                <i data-lucide="play" class="w-3.5 h-3.5"></i>
                <span>Rerun Trace</span>
              </button>
            </div>
          </div>
        </details>` : ''}

        ${!trace.ok && trace.error ? `
          <div class="p-3.5 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/40 text-xs font-semibold flex items-center gap-2">
            <i data-lucide="alert-circle" class="w-4 h-4 shrink-0 text-[#E14A35]"></i>
            <span>${escapeHtml(trace.error.friendly)}</span>
          </div>
        ` : ''}

        <!-- Split Stage: Clickable Code Left, Visual Mechanism + Memory Right -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div class="lg:col-span-6 lc-code-shell overflow-hidden">
            <div class="lc-code-header px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-white/65">
              <span>execution_trace</span>
              <span>${cur ? `Line ${cur.lineNo} · click any line` : 'Ready'}</span>
            </div>
            <div class="overflow-x-auto custom-scroll py-2.5 text-xs sm:text-sm code-area">
              ${lines.map((line, i) => {
                const no = i + 1;
                const active = cur && no === cur.lineNo;
                return `<button type="button" data-mr-line="${no}" class="w-full text-left flex items-center px-3 py-1 transition-colors hover:bg-white/[0.06] ${active ? 'trace-line-active' : 'border-l-[3px] border-transparent'}">
                  <span class="w-4 shrink-0 flex items-center justify-center mr-1">${active ? '<span class="w-2 h-2 rounded-full bg-[#FF7A63] shadow-[0_0_8px_#FF7A63] inline-block"></span>' : ''}</span>
                  <span class="w-5 shrink-0 text-right pr-2.5 select-none ${active ? 'text-[#FFD166] font-bold' : 'text-white/35'}">${no}</span>
                  <span class="whitespace-pre">${highlightLine(line)}</span>
                </button>`;
              }).join('')}
            </div>
          </div>

          <div class="lg:col-span-6 space-y-4">
            ${renderEventStage(cur)}

            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider lc-text-soft flex items-center gap-1.5">
                <i data-lucide="boxes" class="w-3.5 h-3.5"></i>
                <span>Memory State</span>
              </div>
              ${renderMemoryBoxes(cur ? cur.vars : {}, cur ? cur.changedVar : null, prev ? prev.vars : null)}
            </div>

            <div class="lc-glass-subtle !rounded-2xl p-3.5">
              <div class="text-[10px] font-bold uppercase tracking-wider lc-text-soft mb-1 flex items-center gap-1.5">
                <i data-lucide="terminal" class="w-3.5 h-3.5"></i>
                <span>Output Stream</span>
              </div>
              <pre class="text-xs sm:text-sm font-mono font-semibold whitespace-pre-wrap ${cur && cur.output.length ? 'lc-text-teal' : 'lc-text-muted'}">${cur && cur.output.length ? escapeHtml(cur.output.join('\n')) : '(empty)'}</pre>
            </div>
          </div>
        </div>

        ${steps.length > 1 ? `
        <div class="space-y-1.5 pt-1">
          <div class="flex items-center justify-between text-[10px] font-mono lc-text-soft">
            <span>Step 1</span>
            <span>Scrub execution timeline</span>
            <span>Step ${steps.length}</span>
          </div>
          <input data-mr-timeline type="range" min="0" max="${steps.length - 1}" value="${idx}" aria-label="Trace timeline" class="w-full lc-slider" />
        </div>` : ''}

        <!-- Transport Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div class="flex flex-wrap gap-2">
            <button data-mr-restart type="button" class="btn-glass px-3.5 py-1.5 text-xs">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i><span>Restart</span>
            </button>
            <button data-mr-back type="button" ${idx === 0 ? 'disabled' : ''} class="btn-glass px-3.5 py-1.5 text-xs">
              <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i><span>Back</span>
            </button>
            <button data-mr-play type="button" class="btn-coral-glow px-4 py-1.5 text-xs">
              <i data-lucide="${timer ? 'pause' : 'play'}" class="w-3.5 h-3.5"></i><span>${timer ? 'Pause' : 'Play'}</span>
            </button>
            <button data-mr-step type="button" ${idx >= steps.length - 1 ? 'disabled' : ''} class="btn-glass px-3.5 py-1.5 text-xs">
              <span>Step</span><i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>
          <span class="text-[11px] lc-text-soft font-mono hidden sm:inline">Keys: Space · ← · → · R</span>
        </div>

        ${!timer && idx < steps.length - 1 ? `
        <div class="lc-glass-subtle !rounded-2xl p-3 flex flex-wrap items-center gap-2">
          <i data-lucide="help-circle" class="w-4 h-4 lc-text-magenta shrink-0"></i>
          <input data-mr-guess type="text" value="${escapeHtml(guessInput)}" placeholder="Predict the next value before stepping..." class="lc-input !rounded-full flex-1 min-w-[160px] px-3.5 py-1.5 text-xs font-mono" />
          <button data-mr-guess-btn type="button" class="btn-teal px-4 py-1.5 text-xs">Check Next</button>
          ${guessFeedback ? `<span class="text-xs font-semibold">${escapeHtml(guessFeedback)}</span>` : ''}
        </div>` : ''}
      </div>`;

      bindEvents(root);
      if (global.lucide && typeof global.lucide.createIcons === 'function') {
        global.lucide.createIcons({ nodes: [root] });
      }
    }

    function bindEvents(root) {
      const steps = trace.steps || [];
      const q = sel => root.querySelector(sel);
      if (q('[data-mr-restart]')) q('[data-mr-restart]').onclick = () => { stop(); idx = 0; guessFeedback = null; render(); };
      if (q('[data-mr-back]')) q('[data-mr-back]').onclick = () => { stop(); if (idx > 0) { idx--; guessFeedback = null; render(); } };
      if (q('[data-mr-step]')) q('[data-mr-step]').onclick = () => {
        stop();
        if (idx < steps.length - 1) {
          idx++;
          guessFeedback = null;
          notifyTraceOnce();
          render();
        }
      };
      root.querySelectorAll('[data-mr-line]').forEach(btn => {
        btn.onclick = () => {
          const lineNo = Number(btn.dataset.mrLine);
          const foundIdx = steps.findIndex((s, i) => i > idx && s.lineNo === lineNo);
          const fallbackIdx = foundIdx !== -1 ? foundIdx : steps.findIndex(s => s.lineNo === lineNo);
          if (fallbackIdx !== -1) {
            stop();
            idx = fallbackIdx;
            guessFeedback = null;
            notifyTraceOnce();
            render();
          }
        };
      });
      if (q('[data-mr-play]')) {
        q('[data-mr-play]').onclick = () => {
          if (timer) { stop(); render(); return; }
          if (idx >= steps.length - 1) idx = 0;
          notifyTraceOnce();
          timer = setInterval(() => {
            if (idx < steps.length - 1) { idx++; render(); }
            else { stop(); render(); }
          }, speedMs);
          render();
        };
      }
      if (q('[data-mr-speed]')) {
        q('[data-mr-speed]').onchange = (e) => {
          speedMs = Number(e.target.value) || 1900;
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
          notifyTraceOnce();
          render();
        };
      }
      if (q('[data-mr-reset-code]')) {
        q('[data-mr-reset-code]').onclick = () => {
          stop();
          code = initialCode;
          trace = runPythonTrace(code);
          idx = 0;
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
          notifyTraceOnce();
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
            notifyTraceOnce();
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
