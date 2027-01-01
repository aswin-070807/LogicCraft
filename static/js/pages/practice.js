// Phase 4: Practice Arena (/practice) — Predict, Fix the Bug, Arrange the Code
(function (global) {
  const { escapeHtml, runPythonTrace } = global.LogicCraftTracer;
  const { showToast } = global.LogicCraftUI;

  let activeFilter = 'All';
  let buffers = {};
  let arrangeBuffers = {};
  let hintTiers = {};
  let messages = {};

  function renderPractice(user) {
    const all = global.LogicCraftChallenges || [];
    const solvedList = user.progress.solved_challenges || [];
    const filters = ['All', 'Predict', 'Fix Bug', 'Arrange'];
    const items = activeFilter === 'All' ? all : all.filter(c => c.type === activeFilter);

    return `
    <div class="view-enter space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display text-2xl font-extrabold">Practice Arena</h1>
          <p class="text-xs sm:text-sm text-[#455A55]">Solved: ${solvedList.length} / ${all.length}</p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${filters.map(f => `<button type="button" data-p-filter="${f}" class="px-3.5 py-1.5 rounded-xl border-2 border-[#10231F] text-xs font-bold ${activeFilter === f ? 'bg-[#FFC400]' : 'bg-white'}">${f === 'Arrange' ? 'Arrange Code' : f}</button>`).join('')}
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
              <pre class="rounded-xl bg-[#10231F] text-white p-3 text-xs code-area overflow-x-auto">${escapeHtml(ch.snippet)}</pre>
              <div class="grid grid-cols-2 gap-2">
                ${ch.options.map(opt => `<button type="button" data-ch-pred="${ch.id}" data-ch-val="${escapeHtml(opt)}" class="btn-outline-ink px-3 py-2 rounded-xl text-xs font-mono">${escapeHtml(opt)}</button>`).join('')}
              </div>
              <button type="button" data-ch-hint="${ch.id}" class="text-xs font-bold underline">Show Hint</button>
              ${hTier ? `<div class="p-2.5 rounded-xl border-2 border-[#10231F] bg-[#FFC400]/30 text-xs">${escapeHtml(ch.hint)}</div>` : ''}
            `;
          } else if (ch.type === 'Arrange') {
            if (!arrangeBuffers[ch.id]) arrangeBuffers[ch.id] = ch.scrambled.slice();
            const lines = arrangeBuffers[ch.id];
            bodyHtml = `
              <p class="text-xs text-[#455A55]">${escapeHtml(ch.prompt)}</p>
              <div class="space-y-1.5">
                ${lines.map((ln, idx) => `
                  <div class="flex items-center justify-between gap-2 p-2 rounded-xl border-2 border-[#10231F] bg-[#F6F7F5]">
                    <code class="text-xs font-mono whitespace-pre">${escapeHtml(ln)}</code>
                    <div class="flex gap-1 shrink-0">
                      <button type="button" data-arr-up="${ch.id}" data-arr-idx="${idx}" ${idx === 0 ? 'disabled' : ''} class="btn-outline-ink px-2 py-0.5 rounded-lg text-xs">↑</button>
                      <button type="button" data-arr-dn="${ch.id}" data-arr-idx="${idx}" ${idx === lines.length - 1 ? 'disabled' : ''} class="btn-outline-ink px-2 py-0.5 rounded-lg text-xs">↓</button>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="flex items-center justify-between">
                <button type="button" data-ch-hint="${ch.id}" class="text-xs font-bold underline">${hTier < ch.hints.length ? `Hint ${hTier + 1}` : 'All hints shown'}</button>
                <button type="button" data-arr-verify="${ch.id}" class="btn-coral px-4 py-1.5 rounded-xl text-xs">Check Order</button>
              </div>
              ${ch.hints.slice(0, hTier).map((h, i) => `<div class="p-2.5 rounded-xl border-2 border-[#10231F] bg-[#FFC400]/30 text-xs"><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}
            `;
          } else {
            const code = buffers[ch.id] !== undefined ? buffers[ch.id] : (ch.starter || '');
            bodyHtml = `
              <p class="text-xs text-[#455A55]">${escapeHtml(ch.prompt)}</p>
              <textarea data-ch-ed="${ch.id}" rows="5" spellcheck="false" class="w-full rounded-xl bg-[#10231F] text-white p-3 text-xs code-area focus:outline-none">${escapeHtml(code)}</textarea>
              <div class="flex items-center justify-between">
                <button type="button" data-ch-hint="${ch.id}" class="text-xs font-bold underline">${hTier < (ch.hints || []).length ? `Hint ${hTier + 1}` : 'All hints shown'}</button>
                <button type="button" data-ch-run="${ch.id}" class="btn-coral px-4 py-1.5 rounded-xl text-xs">Verify Fix</button>
              </div>
              ${(ch.hints || []).slice(0, hTier).map((h, i) => `<div class="p-2.5 rounded-xl border-2 border-[#10231F] bg-[#FFC400]/30 text-xs"><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}
            `;
          }

          return `
          <div class="bg-white border-2 border-[#10231F] rounded-2xl p-5 space-y-3 shadow-[0_4px_0_#10231F]">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-0.5 rounded-md border-2 border-[#10231F] bg-[#FFC400] text-[10px] font-extrabold uppercase">${ch.type}</span>
              <span class="text-xs font-extrabold ${solved ? 'text-[#00B8A9]' : 'text-[#D6249F]'}">${solved ? '✓ Solved' : `+${ch.xp} XP`}</span>
            </div>
            <h3 class="font-display font-bold text-base">${escapeHtml(ch.title)}</h3>
            ${bodyHtml}
            ${msg ? `<div class="p-2.5 rounded-xl border-2 border-[#10231F] text-xs font-bold ${msg.ok ? 'bg-[#00B8A9]/25' : 'bg-[#FF5436]/20'}">${escapeHtml(msg.text)}</div>` : ''}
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
        messages[ch.id] = { ok, text: ok ? '✓ Exact order! Loop runs cleanly and prints 6.' : 'Not quite — check initialization, loop header, indentation, and print.' };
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
        messages[ch.id] = { ok, text: ok ? `✓ ${ch.explain}` : 'Not quite — check the hint.' };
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
        messages[ch.id] = { ok: chk.ok, text: chk.ok ? `✓ ${chk.msg}` : chk.msg };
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
