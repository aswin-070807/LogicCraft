// Frosted Glass Practice Arena (/practice) — Predict, Fix the Bug, Arrange the Code
(function (global) {
  const { escapeHtml, runPythonTrace } = global.LogicCraftTracer;
  const { showToast, highlightPython } = global.LogicCraftUI;

  let activeFilter = 'All';
  let buffers = {};
  let arrangeBuffers = {};
  let hintTiers = {};
  let messages = {};

  function typePillClass(type) {
    if (type === 'Predict') return 'bg-[#16B896]/18 lc-text-teal';
    if (type === 'Fix Bug') return 'bg-[#FF6B57]/18 text-[#C73825] dark:text-[#FF9585]';
    return 'bg-[#F5B82E]/22 text-[#6B4A00] dark:text-[#FFD670]';
  }

  function renderPractice(user) {
    const all = global.LogicCraftChallenges || [];
    const solvedList = user.progress.solved_challenges || [];
    const filters = ['All', 'Predict', 'Fix Bug', 'Arrange'];
    const items = activeFilter === 'All' ? all : all.filter(c => c.type === activeFilter);
    const pct = all.length ? Math.round((solvedList.length / all.length) * 100) : 0;

    return `
    <div class="view-enter space-y-6">
      <div class="lc-glass p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-[#F5B82E]/22 text-[#6B4A00] dark:text-[#FFD670] text-[11px] font-bold">Practice Arena</span>
            <span class="text-xs font-medium lc-text-muted">${solvedList.length} of ${all.length} solved (${pct}%)</span>
          </div>
          <h2 class="font-display text-2xl font-bold">Sharpen Your Logic</h2>
          <div class="w-full sm:w-56 lc-progress-track"><div class="lc-progress-fill" style="width:${pct}%"></div></div>
        </div>

        <div class="flex flex-wrap gap-1.5 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06]">
          ${filters.map(f => {
            const count = f === 'All' ? all.length : all.filter(c => c.type === f).length;
            const active = activeFilter === f;
            return `<button type="button" data-p-filter="${f}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${active ? 'bg-white dark:bg-white/15 shadow-sm text-[var(--text)]' : 'lc-text-muted hover:text-[var(--text)]'}">${f === 'Arrange' ? 'Arrange Code' : f} (${count})</button>`;
          }).join('')}
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-5">
        ${items.map(ch => {
          const solved = solvedList.includes(ch.id);
          const hTier = hintTiers[ch.id] || 0;
          const msg = messages[ch.id];

          let bodyHtml = '';
          if (ch.type === 'Predict') {
            bodyHtml = `
              <div class="lc-code-shell overflow-hidden">
                <div class="lc-code-header px-3.5 py-2 text-[10px] font-mono text-white/65">dry_run_check</div>
                <pre class="p-3.5 text-xs sm:text-sm code-area overflow-x-auto">${highlightPython(ch.snippet)}</pre>
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${ch.options.map(opt => `<button type="button" data-ch-pred="${ch.id}" data-ch-val="${escapeHtml(opt)}" class="btn-glass px-3 py-2 text-xs font-mono">${escapeHtml(opt)}</button>`).join('')}
              </div>
              <div>
                <button type="button" data-ch-hint="${ch.id}" class="text-xs font-semibold lc-text-magenta hover:underline">Show Hint</button>
              </div>
              ${hTier ? `<div class="p-3 rounded-2xl bg-[#F5B82E]/18 text-xs font-medium">${escapeHtml(ch.hint)}</div>` : ''}
            `;
          } else if (ch.type === 'Arrange') {
            if (!arrangeBuffers[ch.id]) arrangeBuffers[ch.id] = ch.scrambled.slice();
            const lines = arrangeBuffers[ch.id];
            bodyHtml = `
              <p class="text-xs sm:text-sm lc-text-muted">${escapeHtml(ch.prompt)}</p>
              <div class="space-y-2">
                ${lines.map((ln, idx) => `
                  <div class="flex items-center justify-between gap-2 p-2.5 rounded-2xl lc-glass-subtle">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">${idx + 1}</span>
                      <code class="text-xs font-mono whitespace-pre overflow-x-auto">${escapeHtml(ln)}</code>
                    </div>
                    <div class="flex gap-1 shrink-0">
                      <button type="button" data-arr-up="${ch.id}" data-arr-idx="${idx}" ${idx === 0 ? 'disabled' : ''} class="btn-glass-icon w-7 h-7 text-xs">↑</button>
                      <button type="button" data-arr-dn="${ch.id}" data-arr-idx="${idx}" ${idx === lines.length - 1 ? 'disabled' : ''} class="btn-glass-icon w-7 h-7 text-xs">↓</button>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-3">
                  <button type="button" data-ch-hint="${ch.id}" class="text-xs font-semibold lc-text-magenta hover:underline">${hTier < ch.hints.length ? `Hint ${hTier + 1}` : 'All hints shown'}</button>
                  <button type="button" data-arr-reset="${ch.id}" class="text-xs font-medium lc-text-muted hover:underline">Reset</button>
                </div>
                <button type="button" data-arr-verify="${ch.id}" class="btn-primary px-4 py-1.5 text-xs">Check Order</button>
              </div>
              ${ch.hints.slice(0, hTier).map((h, i) => `<div class="p-3 rounded-2xl bg-[#F5B82E]/18 text-xs font-medium"><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}
            `;
          } else {
            const code = buffers[ch.id] !== undefined ? buffers[ch.id] : (ch.starter || '');
            bodyHtml = `
              <p class="text-xs sm:text-sm lc-text-muted">${escapeHtml(ch.prompt)}</p>
              <div class="lc-code-shell overflow-hidden">
                <div class="lc-code-header px-3.5 py-2 flex items-center justify-between text-[10px] font-mono text-white/65">
                  <span>diagnostic_fix</span>
                  <div class="flex items-center gap-2">
                    <span class="hidden sm:inline text-white/40">⌘↵ Verify</span>
                    <button type="button" data-ch-reset="${ch.id}" class="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold">Reset</button>
                  </div>
                </div>
                <textarea data-ch-ed="${ch.id}" rows="5" spellcheck="false" class="w-full bg-transparent text-[#F4F6FB] p-3.5 text-xs sm:text-sm code-area focus:outline-none">${escapeHtml(code)}</textarea>
              </div>
              <div class="flex items-center justify-between">
                <button type="button" data-ch-hint="${ch.id}" class="text-xs font-semibold lc-text-magenta hover:underline">${hTier < (ch.hints || []).length ? `Hint ${hTier + 1}` : 'All hints shown'}</button>
                <button type="button" data-ch-run="${ch.id}" class="btn-primary px-4 py-1.5 text-xs">Verify Fix</button>
              </div>
              ${(ch.hints || []).slice(0, hTier).map((h, i) => `<div class="p-3 rounded-2xl bg-[#F5B82E]/18 text-xs font-medium"><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}
            `;
          }

          return `
          <div class="lc-glass p-5 sm:p-6 space-y-4 flex flex-col justify-between">
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${typePillClass(ch.type)}">${ch.type}</span>
                  <span class="px-2 py-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] text-[10px] font-semibold lc-text-muted">${escapeHtml(ch.difficulty || 'Easy')}</span>
                </div>
                <span class="text-xs font-bold ${solved ? 'lc-text-teal' : 'lc-text-magenta'}">${solved ? '✓ Solved' : `+${ch.xp} XP`}</span>
              </div>
              <h3 class="font-display font-bold text-base sm:text-lg">${escapeHtml(ch.title)}</h3>
              ${bodyHtml}
            </div>
            ${msg ? `
              <div class="p-3.5 rounded-2xl text-xs font-semibold flex items-start gap-2 tryit-animate ${msg.ok ? 'bg-[#16B896]/18 lc-text-teal border border-[#16B896]/35' : 'bg-[#FF6B57]/18 text-[#C73825] dark:text-[#FF9585] border border-[#FF6B57]/35'}">
                <i data-lucide="${msg.ok ? 'check-circle-2' : 'alert-circle'}" class="w-4 h-4 shrink-0 mt-0.5"></i>
                <span>${escapeHtml(msg.text)}</span>
              </div>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  function bindPracticeEvents(onUserUpdated, rerender) {
    document.querySelectorAll('[data-p-filter]').forEach(btn => {
      btn.onclick = () => { activeFilter = btn.dataset.pFilter; rerender(); };
    });
    document.querySelectorAll('[data-ch-hint]').forEach(btn => {
      btn.onclick = () => { const id = btn.dataset.chHint; hintTiers[id] = (hintTiers[id] || 0) + 1; rerender(); };
    });
    document.querySelectorAll('[data-ch-ed]').forEach(ta => {
      ta.oninput = () => { buffers[ta.dataset.chEd] = ta.value; };
      ta.onkeydown = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          document.querySelector(`[data-ch-run="${ta.dataset.chEd}"]`)?.click();
        }
      };
    });
    document.querySelectorAll('[data-ch-reset]').forEach(btn => {
      btn.onclick = () => {
        delete buffers[btn.dataset.chReset];
        delete messages[btn.dataset.chReset];
        rerender();
      };
    });
    document.querySelectorAll('[data-arr-reset]').forEach(btn => {
      btn.onclick = () => {
        delete arrangeBuffers[btn.dataset.arrReset];
        delete messages[btn.dataset.arrReset];
        rerender();
      };
    });

    document.querySelectorAll('[data-arr-up]').forEach(btn => {
      btn.onclick = () => {
        const arr = arrangeBuffers[btn.dataset.arrUp];
        const i = Number(btn.dataset.arrIdx);
        if (arr && i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; rerender(); }
      };
    });
    document.querySelectorAll('[data-arr-dn]').forEach(btn => {
      btn.onclick = () => {
        const arr = arrangeBuffers[btn.dataset.arrDn];
        const i = Number(btn.dataset.arrIdx);
        if (arr && i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; rerender(); }
      };
    });
    document.querySelectorAll('[data-arr-verify]').forEach(btn => {
      btn.onclick = async () => {
        const ch = (global.LogicCraftChallenges || []).find(x => x.id === btn.dataset.arrVerify);
        const cur = arrangeBuffers[ch.id] || [];
        const ok = JSON.stringify(cur) === JSON.stringify(ch.answerOrder);
        messages[ch.id] = { ok, text: ok ? 'Exact order! Loop runs cleanly and prints 6.' : 'Not quite — check initialization, loop header, indentation, and print.' };
        if (ok) {
          try {
            const res = await global.LogicCraftAPI.completeChallenge(ch.id);
            onUserUpdated(res.user);
            if (res.xp_awarded > 0) showToast(`+${res.xp_awarded} XP!`, 'success');
          } catch (e) {}
        }
        rerender();
      };
    });

    document.querySelectorAll('[data-ch-pred]').forEach(btn => {
      btn.onclick = async () => {
        const ch = (global.LogicCraftChallenges || []).find(x => x.id === btn.dataset.chPred);
        if (!ch) return;
        const ok = btn.dataset.chVal === ch.answer;
        messages[ch.id] = { ok, text: ok ? ch.explain : 'Not quite — check the hint.' };
        if (ok) {
          try {
            const res = await global.LogicCraftAPI.completeChallenge(ch.id);
            onUserUpdated(res.user);
            if (res.xp_awarded > 0) showToast(`+${res.xp_awarded} XP!`, 'success');
          } catch (e) {}
        }
        rerender();
      };
    });

    document.querySelectorAll('[data-ch-run]').forEach(btn => {
      btn.onclick = async () => {
        const ch = (global.LogicCraftChallenges || []).find(x => x.id === btn.dataset.chRun);
        const ta = document.querySelector(`[data-ch-ed="${ch.id}"]`);
        const code = ta ? ta.value : ch.starter;
        buffers[ch.id] = code;
        const res = runPythonTrace(code);
        if (!res.ok) {
          messages[ch.id] = { ok: false, text: res.error.friendly };
          rerender();
          return;
        }
        const chk = ch.check(code, res.output, res.vars);
        messages[ch.id] = { ok: chk.ok, text: chk.msg };
        if (chk.ok) {
          try {
            const apiRes = await global.LogicCraftAPI.completeChallenge(ch.id);
            onUserUpdated(apiRes.user);
            if (apiRes.xp_awarded > 0) showToast(`+${apiRes.xp_awarded} XP!`, 'success');
          } catch (e) {}
        }
        rerender();
      };
    });
  }

  global.LogicCraftPractice = { renderPractice, bindPracticeEvents };
})(window);
