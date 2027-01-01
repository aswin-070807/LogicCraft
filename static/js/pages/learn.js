// Phase 4 & 5: /learn — Course as a Curved Track, Projects as Stations, 5-Step Lesson Player
(function (global) {
  const { escapeHtml, runPythonTrace } = global.LogicCraftTracer;
  const { showToast } = global.LogicCraftUI;

  const STEPS = ['Story', 'Watch', 'Predict', 'Write', 'Recap'];
  let mode = 'map'; // 'map' | 'lesson' | 'project'
  let activeUnitId = 'py-01-intro';
  let activeStep = 'Story';
  let activeProjId = 'proj-cgpa';

  let watchPlayer = null;
  let predictChoice = null;
  let writeBuffers = {};
  let hintTier = {};
  let writeResult = null;
  let projResult = null;

  function stopWatchPlayer() {
    if (watchPlayer) { watchPlayer.stop(); watchPlayer = null; }
  }

  function openLesson(unitId, stepName = 'Story') {
    stopWatchPlayer();
    const units = global.LogicCraftUnits || [];
    const u = units.find(x => x.id === unitId) || units[0];
    activeUnitId = u.id;
    activeStep = STEPS.includes(stepName) ? stepName : 'Story';
    mode = 'lesson';
    predictChoice = null;
    writeResult = null;
  }

  function renderSymbolKeyBar(textareaId) {
    const keys = [':', '(', ')', '"', '=', '[', ']', '    '];
    return `
      <div class="md:hidden flex items-center gap-1.5 overflow-x-auto py-1" aria-label="Symbol key bar">
        ${keys.map(k => `<button type="button" data-sym-target="${textareaId}" data-sym-val="${escapeHtml(k)}" class="px-3 py-1.5 rounded-lg border-2 border-[#10231F] bg-white font-mono text-xs font-bold shrink-0">${k === '    ' ? 'Tab' : escapeHtml(k)}</button>`).join('')}
      </div>
    `;
  }

  function renderLearn(user) {
    const units = global.LogicCraftUnits || [];
    const projects = global.LogicCraftProjects || [];
    const prog = user.progress;

    if (mode === 'project') {
      const proj = projects.find(p => p.id === activeProjId) || projects[0];
      const code = writeBuffers[proj.id] !== undefined ? writeBuffers[proj.id] : proj.starter;
      const done = prog.completed_projects.includes(proj.id);
      return `
      <div class="view-enter space-y-5">
        <div class="flex items-center justify-between gap-3">
          <button id="backToMapBtn" type="button" class="text-xs font-bold underline decoration-2 decoration-[#D6249F]">← Course Track</button>
          <span class="px-2.5 py-0.5 rounded-md border-2 border-[#10231F] bg-[#FFC400] text-xs font-extrabold">${done ? '✓ Station Complete' : `+${proj.xp} XP`}</span>
        </div>
        <div class="bg-white border-2 border-[#10231F] rounded-3xl p-5 sm:p-6 shadow-[0_6px_0_#10231F] space-y-4">
          <div>
            <span class="text-xs font-extrabold uppercase text-[#D6249F]">Station · ${escapeHtml(proj.unitAnchor)}</span>
            <h1 class="font-display text-2xl font-extrabold mt-0.5">${escapeHtml(proj.title)}</h1>
            <p class="text-sm text-[#455A55] mt-1">${escapeHtml(proj.desc)}</p>
          </div>
          <textarea id="projCodeEditor" rows="9" spellcheck="false" class="w-full rounded-xl bg-[#10231F] text-white p-3.5 text-xs sm:text-sm code-area focus:outline-none">${escapeHtml(code)}</textarea>
          ${renderSymbolKeyBar('projCodeEditor')}
          <div class="flex justify-end">
            <button id="runVerifyProjBtn" type="button" class="btn-coral px-5 py-2.5 rounded-xl text-xs sm:text-sm">Run & Verify Station</button>
          </div>
          ${projResult ? `
            <div class="p-3.5 rounded-xl border-2 border-[#10231F] text-xs sm:text-sm font-bold ${projResult.ok ? 'bg-[#00B8A9]/25' : 'bg-[#FF5436]/20'}">${escapeHtml(projResult.msg)}</div>
            <pre class="rounded-xl border-2 border-[#10231F] bg-[#F6F7F5] p-3 text-xs font-mono whitespace-pre-wrap">${escapeHtml((projResult.output || []).join('\n') || '(no output)')}</pre>
          ` : ''}
        </div>
      </div>`;
    }

    if (mode === 'lesson') {
      return renderLessonPlayer(user);
    }

    // Course as a Continuous Curved Track with Mini-Projects as Stations
    const projByAnchor = {};
    projects.forEach(p => { projByAnchor[p.unitAnchor] = p; });

    return `
    <div class="view-enter space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-display text-2xl font-extrabold">Python Basics Track</h1>
          <p class="text-xs sm:text-sm text-[#455A55]">12 units (25–30 min each) · C and Java Coming soon</p>
        </div>
        <button id="resumeCurLessonBtn" type="button" class="btn-coral px-4 py-2.5 rounded-xl text-xs shrink-0">Resume Current Unit →</button>
      </div>

      <div class="marble-track-rail space-y-5">
        ${units.map(u => {
          const done = prog.completed_units.includes(u.id);
          const isCur = prog.current_unit_id === u.id;
          const station = projByAnchor[`Unit ${u.num}`];
          const stationDone = station && prog.completed_projects.includes(station.id);

          return `
            <div class="relative pt-1">
              <span class="marble-node-dot ${isCur ? 'active' : done ? 'done' : ''}">${done && !isCur ? '✓' : u.num}</span>
              <button type="button" data-open-unit="${u.id}" class="w-full text-left p-4 rounded-2xl border-2 border-[#10231F] transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${isCur ? 'bg-[#FFC400]/35 shadow-[0_4px_0_#10231F]' : 'bg-white hover:bg-[#F6F7F5]'}">
                <div>
                  <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#D6249F]">Unit ${u.num} · ${u.duration}</div>
                  <div class="font-display font-bold text-sm sm:text-base">${escapeHtml(u.title)}</div>
                </div>
                <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg border-2 border-[#10231F] bg-white w-fit">${done ? '✓ Done' : `+${u.xp} XP`}</span>
              </button>
            </div>
            ${station ? `
            <div class="relative pt-1">
              <span class="marble-node-dot ${stationDone ? 'done' : ''}" style="background:${stationDone ? '#00B8A9' : '#FFC400'}">★</span>
              <button type="button" data-open-proj="${station.id}" class="w-full text-left p-4 rounded-2xl border-2 border-[#10231F] bg-[#FFC400] hover:opacity-95 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-[0_4px_0_#10231F]">
                <div>
                  <div class="text-[10px] font-extrabold uppercase tracking-wider">Mini-Project Station</div>
                  <div class="font-display font-extrabold text-base">${escapeHtml(station.title)}</div>
                </div>
                <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg border-2 border-[#10231F] bg-white w-fit">${stationDone ? '✓ Verified' : `+${station.xp} XP`}</span>
              </button>
            </div>` : ''}
          `;
        }).join('')}
      </div>
    </div>`;
  }

  function renderLessonPlayer(user) {
    const units = global.LogicCraftUnits || [];
    const u = units.find(x => x.id === activeUnitId) || units[0];
    const stepIdx = STEPS.indexOf(activeStep);
    const done = user.progress.completed_units.includes(u.id);

    let stepBody = '';
    if (activeStep === 'Story') {
      stepBody = `
        <div class="space-y-4">
          <h2 class="font-display text-xl sm:text-2xl font-extrabold">${escapeHtml(u.story.headline)}</h2>
          <p class="text-sm sm:text-base text-[#455A55] leading-relaxed">${escapeHtml(u.story.body)}</p>
          <div class="p-4 rounded-2xl border-2 border-[#10231F] bg-[#FFC400]/25 text-sm font-semibold">
            <strong>Analogy:</strong> ${escapeHtml(u.story.analogy)}
          </div>
          <div class="flex justify-end pt-2">
            <button type="button" data-go-step="Watch" class="btn-coral px-5 py-2.5 rounded-xl text-sm">Watch →</button>
          </div>
        </div>`;
    } else if (activeStep === 'Watch') {
      if (!u.hasAnimation) {
        stepBody = `
          <div class="space-y-4">
            <h2 class="font-display text-xl font-extrabold">Watch How Code Runs</h2>
            <p class="text-sm text-[#455A55]">${escapeHtml(u.watch.note)}</p>
            <pre class="rounded-2xl bg-[#10231F] text-white p-4 text-xs sm:text-sm code-area overflow-x-auto">${escapeHtml(u.watch.code)}</pre>
            <div class="flex justify-between pt-2">
              <button type="button" data-go-step="Story" class="btn-outline-ink px-4 py-2 rounded-xl text-xs">← Story</button>
              <button type="button" data-go-step="Predict" class="btn-coral px-5 py-2.5 rounded-xl text-sm">Predict →</button>
            </div>
          </div>`;
      } else {
        stepBody = `
          <div class="space-y-4">
            <h2 class="font-display text-xl font-extrabold">Watch the Marble Run</h2>
            <p class="text-sm text-[#455A55]">${escapeHtml(u.watch.note)}</p>
            <div id="lessonWatchMarbleMount"></div>
            <div class="flex justify-between pt-2">
              <button type="button" data-go-step="Story" class="btn-outline-ink px-4 py-2 rounded-xl text-xs">← Story</button>
              <button type="button" data-go-step="Predict" class="btn-coral px-5 py-2.5 rounded-xl text-sm">Predict →</button>
            </div>
          </div>`;
      }
    } else if (activeStep === 'Predict') {
      const correct = predictChoice === u.predict.answer;
      stepBody = `
        <div class="space-y-4">
          <h2 class="font-display text-xl font-extrabold">Predict the Output</h2>
          <pre class="rounded-2xl bg-[#10231F] text-white p-4 text-xs sm:text-sm code-area overflow-x-auto">${escapeHtml(u.predict.snippet)}</pre>
          <div class="grid sm:grid-cols-2 gap-2.5">
            ${u.predict.options.map(opt => {
              const sel = predictChoice === opt;
              const bg = sel ? (opt === u.predict.answer ? 'bg-[#00B8A9]' : 'bg-[#FF5436]') : 'bg-white hover:bg-[#F6F7F5]';
              return `<button type="button" data-unit-predict="${escapeHtml(opt)}" class="p-3 rounded-xl border-2 border-[#10231F] text-left font-mono text-xs sm:text-sm font-bold ${bg}">${escapeHtml(opt)}</button>`;
            }).join('')}
          </div>
          ${predictChoice ? `
            <div class="p-3.5 rounded-xl border-2 border-[#10231F] text-xs sm:text-sm font-bold ${correct ? 'bg-[#00B8A9]/25' : 'bg-[#FF5436]/20'}">
              ${correct ? '✓ ' : 'Not quite — '}${escapeHtml(u.predict.explain)}
            </div>` : ''}
          <div class="flex justify-between pt-2">
            <button type="button" data-go-step="Watch" class="btn-outline-ink px-4 py-2 rounded-xl text-xs">← Watch</button>
            <button type="button" data-go-step="Write" class="btn-coral px-5 py-2.5 rounded-xl text-sm">Write →</button>
          </div>
        </div>`;
    } else if (activeStep === 'Write') {
      const code = writeBuffers[u.id] !== undefined ? writeBuffers[u.id] : u.write.starter;
      const tier = hintTier[u.id] || 0;
      stepBody = `
        <div class="space-y-4">
          <h2 class="font-display text-xl font-extrabold">Write & Run</h2>
          <p class="text-sm text-[#10231F]">${u.write.task}</p>
          <textarea id="unitCodeEditor" rows="7" spellcheck="false" class="w-full rounded-xl bg-[#10231F] text-white p-3.5 text-xs sm:text-sm code-area focus:outline-none">${escapeHtml(code)}</textarea>
          ${renderSymbolKeyBar('unitCodeEditor')}
          <div class="flex flex-wrap items-center justify-between gap-2">
            ${tier < u.write.hints.length ? `<button id="unitHintBtn" type="button" class="text-xs font-bold underline">Hint ${tier + 1} / ${u.write.hints.length}</button>` : '<span class="text-xs text-[#455A55]">All hints shown</span>'}
            <button id="unitRunBtn" type="button" class="btn-teal px-5 py-2 rounded-xl text-xs sm:text-sm">Run & Check</button>
          </div>
          ${u.write.hints.slice(0, tier).map((h, i) => `<div class="p-3 rounded-xl border-2 border-[#10231F] bg-[#FFC400]/30 text-xs whitespace-pre-wrap"><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}
          ${writeResult ? `
            ${writeResult.error ? `<div class="p-3.5 rounded-xl border-2 border-[#10231F] bg-[#FF5436]/20 text-xs sm:text-sm font-bold">${escapeHtml(writeResult.error.friendly)}</div>` : ''}
            ${writeResult.ok ? `<div class="p-3.5 rounded-xl border-2 border-[#10231F] bg-[#00B8A9]/25 text-xs sm:text-sm font-bold">✓ ${escapeHtml(writeResult.msg)}</div>` : (!writeResult.error ? `<div class="p-3.5 rounded-xl border-2 border-[#10231F] bg-[#FFC400]/30 text-xs sm:text-sm font-bold">${escapeHtml(writeResult.msg)}</div>` : '')}
            <pre class="rounded-xl border-2 border-[#10231F] bg-[#F6F7F5] p-3 text-xs font-mono whitespace-pre-wrap">${escapeHtml((writeResult.output || []).join('\n') || '(no output)')}</pre>
          ` : ''}
          <div class="flex justify-between pt-2">
            <button type="button" data-go-step="Predict" class="btn-outline-ink px-4 py-2 rounded-xl text-xs">← Predict</button>
            <button type="button" data-go-step="Recap" class="btn-coral px-5 py-2.5 rounded-xl text-sm">Recap →</button>
          </div>
        </div>`;
    } else {
      stepBody = `
        <div class="space-y-4">
          <span class="px-2.5 py-0.5 rounded-md border-2 border-[#10231F] bg-[#FFC400] text-xs font-extrabold">Unit ${u.num} Recap</span>
          <h2 class="font-display text-xl sm:text-2xl font-extrabold">Locked In</h2>
          <p class="text-sm sm:text-base text-[#455A55] leading-relaxed">${escapeHtml(u.recap)}</p>
          <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-[#D6DDD9]">
            <button type="button" data-go-step="Write" class="btn-outline-ink px-4 py-2 rounded-xl text-xs">← Write</button>
            <button id="completeUnitBtn" type="button" class="btn-coral px-6 py-3 rounded-xl text-sm">
              ${done ? '✓ Completed · Next Unit →' : `Complete Unit (+${u.xp} XP) →`}
            </button>
          </div>
        </div>`;
    }

    return `
    <div class="view-enter max-w-3xl mx-auto space-y-5">
      <div class="flex items-center justify-between gap-3">
        <button id="backToMapBtn" type="button" class="text-xs font-bold underline decoration-2 decoration-[#D6249F]">← Course Track</button>
        <div class="text-xs font-bold text-[#455A55]">Unit ${u.num} / ${units.length} · ${escapeHtml(u.title)}</div>
      </div>

      <div class="grid grid-cols-5 gap-1.5">
        ${STEPS.map((s, i) => `
          <button type="button" data-go-step="${s}" class="py-2 px-1 rounded-xl border-2 border-[#10231F] text-[11px] font-bold text-center ${s === activeStep ? 'bg-[#D6249F] text-white' : i < stepIdx ? 'bg-[#00B8A9]' : 'bg-white'}">${s}</button>
        `).join('')}
      </div>

      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 sm:p-8 shadow-[0_6px_0_#10231F]">
        ${stepBody}
      </div>
    </div>`;
  }

  function bindLearnEvents(user, onUserUpdated, rerender) {
    stopWatchPlayer();
    if (mode === 'lesson' && activeStep === 'Watch') {
      const u = (global.LogicCraftUnits || []).find(x => x.id === activeUnitId);
      if (u && u.hasAnimation && global.MarbleRenderer && document.getElementById('lessonWatchMarbleMount')) {
        watchPlayer = global.MarbleRenderer.createMarblePlayer('lessonWatchMarbleMount', u.watch.code, { allowEdit: false });
      }
    }

    const resumeBtn = document.getElementById('resumeCurLessonBtn');
    if (resumeBtn) resumeBtn.onclick = () => { openLesson(user.progress.current_unit_id, user.progress.current_step); rerender(); };
    const backBtn = document.getElementById('backToMapBtn');
    if (backBtn) backBtn.onclick = () => { stopWatchPlayer(); mode = 'map'; rerender(); };

    document.querySelectorAll('[data-open-unit]').forEach(btn => {
      btn.onclick = () => {
        openLesson(btn.dataset.openUnit, 'Story');
        global.LogicCraftAPI.updateStep({ current_unit_id: activeUnitId, current_step: 'Story' }).catch(() => {});
        rerender();
      };
    });
    document.querySelectorAll('[data-open-proj]').forEach(btn => {
      btn.onclick = () => { stopWatchPlayer(); activeProjId = btn.dataset.openProj; projResult = null; mode = 'project'; rerender(); };
    });
    document.querySelectorAll('[data-go-step]').forEach(btn => {
      btn.onclick = () => {
        stopWatchPlayer();
        activeStep = btn.dataset.goStep;
        global.LogicCraftAPI.updateStep({ current_unit_id: activeUnitId, current_step: activeStep }).catch(() => {});
        rerender();
      };
    });
    document.querySelectorAll('[data-unit-predict]').forEach(btn => {
      btn.onclick = () => { predictChoice = btn.dataset.unitPredict; rerender(); };
    });

    const ed = document.getElementById('unitCodeEditor');
    if (ed) ed.oninput = () => { writeBuffers[activeUnitId] = ed.value; };
    const pEd = document.getElementById('projCodeEditor');
    if (pEd) pEd.oninput = () => { writeBuffers[activeProjId] = pEd.value; };

    document.querySelectorAll('[data-sym-target]').forEach(btn => {
      btn.onclick = () => {
        const ta = document.getElementById(btn.dataset.symTarget);
        if (!ta) return;
        const start = ta.selectionStart || 0;
        const end = ta.selectionEnd || 0;
        const val = btn.dataset.symVal;
        ta.value = ta.value.slice(0, start) + val + ta.value.slice(end);
        ta.focus();
        ta.setSelectionRange(start + val.length, start + val.length);
        if (ta.id === 'unitCodeEditor') writeBuffers[activeUnitId] = ta.value;
        if (ta.id === 'projCodeEditor') writeBuffers[activeProjId] = ta.value;
      };
    });

    const hBtn = document.getElementById('unitHintBtn');
    if (hBtn) hBtn.onclick = () => { hintTier[activeUnitId] = (hintTier[activeUnitId] || 0) + 1; rerender(); };

    const rBtn = document.getElementById('unitRunBtn');
    if (rBtn) {
      rBtn.onclick = () => {
        const u = (global.LogicCraftUnits || []).find(x => x.id === activeUnitId);
        const code = document.getElementById('unitCodeEditor').value;
        writeBuffers[u.id] = code;
        const res = runPythonTrace(code);
        global.LogicCraftAPI.updateStep({ current_unit_id: u.id, current_step: 'Write', runs_delta: 1 }).catch(() => {});
        if (!res.ok) writeResult = { ok: false, error: res.error, output: res.output, msg: '' };
        else {
          const chk = u.write.check(code, res.output, res.vars);
          writeResult = { ok: chk.ok, error: null, output: res.output, msg: chk.msg };
        }
        rerender();
      };
    }

    const compBtn = document.getElementById('completeUnitBtn');
    if (compBtn) {
      compBtn.onclick = async () => {
        compBtn.disabled = true;
        try {
          const res = await global.LogicCraftAPI.completeUnit(activeUnitId);
          onUserUpdated(res.user);
          if (res.xp_awarded > 0) showToast(`+${res.xp_awarded} XP!`, 'success');
          if (res.certificate_issued) showToast('Certificate unlocked on Profile!', 'info');
          const units = global.LogicCraftUnits || [];
          const idx = units.findIndex(x => x.id === activeUnitId);
          if (idx >= 0 && idx < units.length - 1) openLesson(units[idx + 1].id, 'Story');
          else mode = 'map';
          rerender();
        } catch (err) {
          showToast(err.message, 'error');
          compBtn.disabled = false;
        }
      };
    }

    const runProjBtn = document.getElementById('runVerifyProjBtn');
    if (runProjBtn) {
      runProjBtn.onclick = async () => {
        const proj = (global.LogicCraftProjects || []).find(p => p.id === activeProjId);
        const code = document.getElementById('projCodeEditor').value;
        writeBuffers[proj.id] = code;
        const res = runPythonTrace(code);
        if (!res.ok) { projResult = { ok: false, msg: res.error.friendly, output: res.output }; rerender(); return; }
        const chk = proj.check(code, res.output, res.vars);
        projResult = { ok: chk.ok, msg: chk.msg, output: res.output };
        if (chk.ok) {
          try {
            const apiRes = await global.LogicCraftAPI.completeProject(proj.id);
            onUserUpdated(apiRes.user);
            if (apiRes.xp_awarded > 0) showToast(`+${apiRes.xp_awarded} XP — ${proj.title}!`, 'success');
          } catch (e) {}
        }
        rerender();
      };
    }
  }

  global.LogicCraftLearn = { renderLearn, bindLearnEvents, openLesson, stopWatchPlayer };
})(window);
