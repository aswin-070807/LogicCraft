// Frosted Glass /learn — Curved Marble Track, Mini-Project Stations, 5-Step Lesson Player
(function (global) {
  const { escapeHtml, runPythonTrace } = global.LogicCraftTracer;
  const { showToast, highlightPython } = global.LogicCraftUI;

  const STEPS = ['Story', 'Watch', 'Predict', 'Write', 'Recap'];
  const STEP_ICONS = {
    Story: 'book-open',
    Watch: 'play-circle',
    Predict: 'help-circle',
    Write: 'code-2',
    Recap: 'award'
  };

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
        ${keys.map(k => `<button type="button" data-sym-target="${textareaId}" data-sym-val="${escapeHtml(k)}" class="btn-glass px-3 py-1.5 font-mono text-xs shrink-0">${k === '    ' ? 'Tab' : escapeHtml(k)}</button>`).join('')}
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
      <div class="view-enter max-w-4xl mx-auto space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <button id="backToMapBtn" type="button" class="btn-glass px-4 py-2 text-xs">
            <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
            <span>Course Track</span>
          </button>
          <span class="px-3.5 py-1 rounded-full text-xs font-bold ${done ? 'bg-[#16B896]/20 lc-text-teal' : 'bg-[#F5B82E]/22 text-[#6B4A00] dark:text-[#FFD670]'}">${done ? '✓ Station Complete' : `+${proj.xp} XP`}</span>
        </div>

        <div class="lc-glass-strong p-5 sm:p-7 space-y-5">
          <div class="lc-art-sunrise rounded-2xl p-5 text-[#16181E] space-y-1">
            <div class="text-[11px] font-bold uppercase opacity-75">Mini-Project Station · ${escapeHtml(proj.unitAnchor)}</div>
            <h2 class="font-display text-2xl font-bold">${escapeHtml(proj.title)}</h2>
            <p class="text-sm opacity-85">${escapeHtml(proj.desc)}</p>
          </div>

          <div class="lc-code-shell overflow-hidden">
            <div class="lc-code-header px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-white/65">
              <span>${escapeHtml(proj.id)}</span>
              <div class="flex items-center gap-2">
                <span class="hidden sm:inline text-white/40">⌘↵ Run</span>
                <button id="resetProjCodeBtn" type="button" class="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold">Reset Starter</button>
              </div>
            </div>
            <textarea id="projCodeEditor" rows="9" spellcheck="false" class="w-full bg-transparent text-[#F4F6FB] p-4 text-xs sm:text-sm code-area focus:outline-none">${escapeHtml(code)}</textarea>
          </div>

          ${renderSymbolKeyBar('projCodeEditor')}

          <div class="flex justify-end">
            <button id="runVerifyProjBtn" type="button" class="btn-coral-glow px-6 py-2.5 text-xs sm:text-sm">
              <i data-lucide="play" class="w-4 h-4"></i>
              <span>Run &amp; Verify Station</span>
            </button>
          </div>

          ${projResult ? `
            <div class="space-y-3 tryit-animate">
              <div class="p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${projResult.ok ? 'bg-[#16B896]/18 lc-text-teal border border-[#16B896]/35' : 'bg-[#FF6B57]/18 text-[#C73825] dark:text-[#FF9585] border border-[#FF6B57]/35'}">
                <i data-lucide="${projResult.ok ? 'check-circle-2' : 'alert-circle'}" class="w-4 h-4 shrink-0"></i>
                <span>${escapeHtml(projResult.msg)}</span>
              </div>
              <div class="lc-glass-subtle p-4">
                <div class="text-[10px] font-bold uppercase tracking-wider lc-text-soft mb-1">Output Tray</div>
                <pre class="text-xs sm:text-sm font-mono font-semibold whitespace-pre-wrap">${escapeHtml((projResult.output || []).join('\n') || '(no output)')}</pre>
              </div>
            </div>
          ` : ''}
        </div>
      </div>`;
    }

    if (mode === 'lesson') {
      return renderLessonPlayer(user);
    }

    // Course Track Map
    const projByAnchor = {};
    projects.forEach(p => { projByAnchor[p.unitAnchor] = p; });
    const doneCount = prog.completed_units.length;
    const pct = units.length ? Math.round((doneCount / units.length) * 100) : 0;

    return `
    <div class="view-enter space-y-6">
      <div class="lc-glass p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full bg-[#16B896]/18 lc-text-teal text-[11px] font-bold">Core Track Live</span>
            <span class="text-xs font-medium lc-text-muted">${doneCount} / ${units.length} modules · ${prog.completed_projects.length} / ${projects.length} stations</span>
          </div>
          <h2 class="font-display text-2xl font-bold">Foundations Track</h2>
          <p class="text-xs sm:text-sm lc-text-muted">12 interactive modules · Structured logic progression</p>
        </div>
        <div class="flex flex-col sm:items-end gap-2.5 shrink-0">
          <button id="resumeCurLessonBtn" type="button" class="btn-primary px-5 py-2.5 text-xs sm:text-sm">
            <i data-lucide="play" class="w-4 h-4"></i>
            <span>Resume Current Unit</span>
          </button>
          <div class="w-full sm:w-44 lc-progress-track"><div class="lc-progress-fill" style="width:${pct}%"></div></div>
        </div>
      </div>

      <div class="marble-track-rail space-y-4">
        ${units.map(u => {
          const done = prog.completed_units.includes(u.id);
          const isCur = prog.current_unit_id === u.id;
          const station = projByAnchor[`Unit ${u.num}`];
          const stationDone = station && prog.completed_projects.includes(station.id);

          return `
            <div class="relative pt-1">
              <span class="marble-node-dot ${isCur ? 'active' : done ? 'done' : ''}">${done && !isCur ? '✓' : u.num}</span>
              <button type="button" data-open-unit="${u.id}" class="w-full text-left p-4 sm:p-5 rounded-3xl transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isCur ? 'lc-glass-strong ring-2 ring-[#E2549A]/35' : 'lc-glass-interactive'}">
                <div class="space-y-1">
                  <div class="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span class="lc-text-magenta">Unit ${u.num}</span>
                    <span class="lc-text-muted">· ${u.duration}</span>
                    ${u.hasAnimation ? '<span class="px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[10px] lc-text-muted">Live Trace</span>' : ''}
                    ${isCur ? '<span class="px-2.5 py-0.5 rounded-full bg-[#E2549A]/18 lc-text-magenta text-[10px]">Current</span>' : ''}
                  </div>
                  <div class="font-display font-bold text-sm sm:text-base">${escapeHtml(u.title)}</div>
                </div>
                <span class="text-xs font-bold px-3.5 py-1.5 rounded-full w-fit shrink-0 ${done ? 'bg-[#16B896]/18 lc-text-teal' : 'bg-black/[0.04] dark:bg-white/[0.08] lc-text-muted'}">${done ? '✓ Done' : `+${u.xp} XP`}</span>
              </button>
            </div>
            ${station ? `
            <div class="relative pt-1">
              <span class="marble-node-dot ${stationDone ? 'done' : 'station'}">★</span>
              <button type="button" data-open-proj="${station.id}" class="w-full text-left p-4 sm:p-5 rounded-3xl lc-glass-interactive !p-2.5">
                <div class="lc-art-sunrise rounded-2xl p-4 text-[#16181E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="space-y-0.5">
                    <div class="text-[10px] font-bold uppercase tracking-wider opacity-75">★ Mini-Project Station</div>
                    <div class="font-display font-bold text-base sm:text-lg">${escapeHtml(station.title)}</div>
                    <div class="text-xs font-medium opacity-80">${escapeHtml(station.desc)}</div>
                  </div>
                  <span class="text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/85 text-[#16181E] w-fit shrink-0">${stationDone ? '✓ Verified' : `+${station.xp} XP`}</span>
                </div>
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
        <div class="space-y-5">
          <div class="space-y-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2549A]/14 lc-text-magenta text-[11px] font-bold">
              <i data-lucide="book-open" class="w-3.5 h-3.5"></i> Step 1 · Story
            </span>
            <h2 class="font-display text-xl sm:text-2xl font-bold">${escapeHtml(u.story.headline)}</h2>
          </div>
          <p class="text-sm sm:text-base lc-text-muted leading-relaxed">${escapeHtml(u.story.body)}</p>
          <div class="lc-art-mist rounded-2xl p-4 sm:p-5 text-[#16181E] text-sm font-medium flex items-start gap-3">
            <span class="w-9 h-9 rounded-full bg-white/85 flex items-center justify-center shrink-0 shadow-sm">
              <i data-lucide="lightbulb" class="w-4 h-4 text-[#D8960B]"></i>
            </span>
            <div><strong class="font-bold">Everyday Analogy:</strong> ${escapeHtml(u.story.analogy)}</div>
          </div>
          <div class="flex justify-end pt-2">
            <button type="button" data-go-step="Watch" class="btn-primary px-6 py-2.5 text-sm">
              <span>Watch</span><i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>`;
    } else if (activeStep === 'Watch') {
      if (!u.hasAnimation) {
        stepBody = `
          <div class="space-y-5">
            <div class="space-y-1.5">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2549A]/14 lc-text-magenta text-[11px] font-bold">
                <i data-lucide="play-circle" class="w-3.5 h-3.5"></i> Step 2 · Watch
              </span>
              <h2 class="font-display text-xl sm:text-2xl font-bold">Watch How Code Runs</h2>
              <p class="text-sm lc-text-muted">${escapeHtml(u.watch.note)}</p>
            </div>
            <div class="lc-code-shell overflow-hidden">
              <div class="lc-code-header px-4 py-2 text-[11px] font-mono text-white/65">module_${u.num}</div>
              <pre class="p-4 text-xs sm:text-sm code-area overflow-x-auto">${highlightPython(u.watch.code)}</pre>
            </div>
            <div class="flex justify-between pt-2">
              <button type="button" data-go-step="Story" class="btn-glass px-4 py-2 text-xs">← Story</button>
              <button type="button" data-go-step="Predict" class="btn-primary px-6 py-2.5 text-sm">
                <span>Predict</span><i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>`;
      } else {
        stepBody = `
          <div class="space-y-5">
            <div class="space-y-1.5">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2549A]/14 lc-text-magenta text-[11px] font-bold">
                <i data-lucide="play-circle" class="w-3.5 h-3.5"></i> Step 2 · Live Execution Trace
              </span>
              <h2 class="font-display text-xl sm:text-2xl font-bold">Step Through Execution</h2>
              <p class="text-sm lc-text-muted">${escapeHtml(u.watch.note)}</p>
            </div>
            <div id="lessonWatchMarbleMount"></div>
            <div class="flex justify-between pt-2">
              <button type="button" data-go-step="Story" class="btn-glass px-4 py-2 text-xs">← Story</button>
              <button type="button" data-go-step="Predict" class="btn-primary px-6 py-2.5 text-sm">
                <span>Predict</span><i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>`;
      }
    } else if (activeStep === 'Predict') {
      const correct = predictChoice === u.predict.answer;
      stepBody = `
        <div class="space-y-5">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2549A]/14 lc-text-magenta text-[11px] font-bold">
              <i data-lucide="help-circle" class="w-3.5 h-3.5"></i> Step 3 · Predict
            </span>
            <h2 class="font-display text-xl sm:text-2xl font-bold">Predict the Output</h2>
          </div>
          <div class="lc-code-shell overflow-hidden">
            <div class="lc-code-header px-4 py-2 text-[11px] font-mono text-white/65">predict_check</div>
            <pre class="p-4 text-xs sm:text-sm code-area overflow-x-auto">${highlightPython(u.predict.snippet)}</pre>
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            ${u.predict.options.map((opt, idx) => {
              const sel = predictChoice === opt;
              const letter = String.fromCharCode(65 + idx);
              const cls = sel ? (opt === u.predict.answer ? 'bg-[#16B896]/22 lc-text-teal border border-[#16B896]/45' : 'bg-[#FF6B57]/20 text-[#C73825] dark:text-[#FF9585] border border-[#FF6B57]/45') : 'lc-glass-subtle hover:bg-white/80 dark:hover:bg-white/10';
              return `<button type="button" data-unit-predict="${escapeHtml(opt)}" class="p-3.5 rounded-2xl text-left font-mono text-xs sm:text-sm font-bold flex items-center gap-3 transition ${cls}">
                <span class="w-6 h-6 rounded-full bg-black/5 dark:bg-white/10 text-[11px] flex items-center justify-center shrink-0">${letter}</span>
                <span>${escapeHtml(opt)}</span>
              </button>`;
            }).join('')}
          </div>
          ${predictChoice ? `
            <div class="p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-start gap-2.5 tryit-animate ${correct ? 'bg-[#16B896]/18 lc-text-teal border border-[#16B896]/35' : 'bg-[#FF6B57]/18 text-[#C73825] dark:text-[#FF9585] border border-[#FF6B57]/35'}">
              <i data-lucide="${correct ? 'check-circle-2' : 'alert-circle'}" class="w-4 h-4 shrink-0 mt-0.5"></i>
              <span>${correct ? '' : 'Not quite — '}${escapeHtml(u.predict.explain)}</span>
            </div>` : ''}
          <div class="flex justify-between pt-2">
            <button type="button" data-go-step="Watch" class="btn-glass px-4 py-2 text-xs">← Watch</button>
            <button type="button" data-go-step="Write" class="btn-primary px-6 py-2.5 text-sm">
              <span>Write</span><i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>`;
    } else if (activeStep === 'Write') {
      const code = writeBuffers[u.id] !== undefined ? writeBuffers[u.id] : u.write.starter;
      const tier = hintTier[u.id] || 0;
      stepBody = `
        <div class="space-y-4">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2549A]/14 lc-text-magenta text-[11px] font-bold">
              <i data-lucide="code-2" class="w-3.5 h-3.5"></i> Step 4 · Write &amp; Run
            </span>
            <h2 class="font-display text-xl sm:text-2xl font-bold">Write Your Solution</h2>
          </div>
          <div class="lc-glass-subtle p-4 text-sm font-medium">${u.write.task}</div>

          <div class="lc-code-shell overflow-hidden">
            <div class="lc-code-header px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-white/65">
              <span>solution_${u.num}</span>
              <div class="flex items-center gap-2">
                <span class="hidden sm:inline text-white/40">⌘↵ Run</span>
                <button id="unitResetCodeBtn" type="button" class="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold">Reset Starter</button>
              </div>
            </div>
            <textarea id="unitCodeEditor" rows="7" spellcheck="false" class="w-full bg-transparent text-[#F4F6FB] p-4 text-xs sm:text-sm code-area focus:outline-none">${escapeHtml(code)}</textarea>
          </div>

          ${renderSymbolKeyBar('unitCodeEditor')}

          <div class="flex flex-wrap items-center justify-between gap-2">
            ${tier < u.write.hints.length ? `<button id="unitHintBtn" type="button" class="btn-glass px-4 py-1.5 text-xs"><i data-lucide="lightbulb" class="w-3.5 h-3.5 text-[#D8960B]"></i><span>Show Hint ${tier + 1} / ${u.write.hints.length}</span></button>` : '<span class="text-xs lc-text-muted font-medium">All hints shown</span>'}
            <button id="unitRunBtn" type="button" class="btn-teal px-5 py-2 text-xs sm:text-sm">
              <i data-lucide="play" class="w-4 h-4"></i><span>Run &amp; Check</span>
            </button>
          </div>

          ${u.write.hints.slice(0, tier).map((h, i) => `<div class="p-3.5 rounded-2xl bg-[#F5B82E]/18 border border-[#F5B82E]/35 text-xs whitespace-pre-wrap"><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`).join('')}

          ${writeResult ? `
            <div class="space-y-2.5 tryit-animate">
              ${writeResult.error ? `<div class="p-3.5 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/35 text-xs sm:text-sm font-semibold flex items-center gap-2"><i data-lucide="alert-circle" class="w-4 h-4 shrink-0 text-[#E14A35]"></i><span>${escapeHtml(writeResult.error.friendly)}</span></div>` : ''}
              ${writeResult.ok ? `<div class="p-3.5 rounded-2xl bg-[#16B896]/18 lc-text-teal border border-[#16B896]/35 text-xs sm:text-sm font-semibold flex items-center gap-2"><i data-lucide="check-circle-2" class="w-4 h-4 shrink-0"></i><span>${escapeHtml(writeResult.msg)}</span></div>` : (!writeResult.error ? `<div class="p-3.5 rounded-2xl bg-[#F5B82E]/20 text-xs sm:text-sm font-semibold">${escapeHtml(writeResult.msg)}</div>` : '')}
              <div class="lc-glass-subtle p-3.5">
                <div class="text-[10px] font-bold uppercase tracking-wider lc-text-soft mb-1">Output Tray</div>
                <pre class="text-xs sm:text-sm font-mono font-semibold whitespace-pre-wrap">${escapeHtml((writeResult.output || []).join('\n') || '(no output)')}</pre>
              </div>
            </div>
          ` : ''}

          <div class="flex justify-between pt-2">
            <button type="button" data-go-step="Predict" class="btn-glass px-4 py-2 text-xs">← Predict</button>
            <button type="button" data-go-step="Recap" class="btn-primary px-6 py-2.5 text-sm">
              <span>Recap</span><i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>`;
    } else {
      stepBody = `
        <div class="space-y-5">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5B82E]/22 text-[#6B4A00] dark:text-[#FFD670] text-xs font-bold">
            <i data-lucide="award" class="w-4 h-4"></i> Unit ${u.num} Recap
          </span>
          <h2 class="font-display text-2xl sm:text-3xl font-bold">Logic Locked In</h2>
          <div class="lc-art-meadow rounded-2xl p-5 text-[#16181E] text-sm sm:text-base font-medium leading-relaxed">${escapeHtml(u.recap)}</div>
          <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
            <button type="button" data-go-step="Write" class="btn-glass px-4 py-2 text-xs">← Write</button>
            <button id="completeUnitBtn" type="button" class="btn-coral-glow px-6 py-3 text-sm">
              <span>${done ? '✓ Completed · Next Unit →' : `Complete Unit (+${u.xp} XP) →`}</span>
            </button>
          </div>
        </div>`;
    }

    return `
    <div class="view-enter max-w-4xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <button id="backToMapBtn" type="button" class="btn-glass px-4 py-2 text-xs">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Course Track</span>
        </button>
        <div class="text-xs font-semibold lc-text-muted">Unit ${u.num} / ${units.length} · <span class="text-[var(--text)]">${escapeHtml(u.title)}</span></div>
      </div>

      <div class="grid grid-cols-5 gap-1.5 p-1.5 rounded-full lc-glass-subtle">
        ${STEPS.map((s, i) => `
          <button type="button" data-go-step="${s}" class="py-2 px-2 rounded-full text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition ${s === activeStep ? 'btn-primary shadow-sm' : i < stepIdx ? 'bg-[#16B896]/20 lc-text-teal' : 'lc-text-muted hover:bg-white/60 dark:hover:bg-white/10'}">
            <i data-lucide="${STEP_ICONS[s]}" class="w-3.5 h-3.5 hidden sm:inline"></i>
            <span>${s}</span>
          </button>
        `).join('')}
      </div>

      <div class="lc-glass-strong p-5 sm:p-8">
        ${stepBody}
      </div>
    </div>`;
  }

  function bindLearnEvents(user, onUserUpdated, rerender) {
    stopWatchPlayer();
    if (mode === 'lesson' && activeStep === 'Watch') {
      const u = (global.LogicCraftUnits || []).find(x => x.id === activeUnitId);
      if (u && u.hasAnimation && global.MarbleRenderer && document.getElementById('lessonWatchMarbleMount')) {
        watchPlayer = global.MarbleRenderer.createMarblePlayer('lessonWatchMarbleMount', u.watch.code, {
          allowEdit: false,
          onStepEvent: () => {
            global.LogicCraftAPI.updateStep({ current_unit_id: u.id, current_step: 'Watch', traces_delta: 1 })
              .then(res => { if (res && res.user) onUserUpdated(res.user); })
              .catch(() => {});
          }
        });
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
    if (ed) {
      ed.oninput = () => { writeBuffers[activeUnitId] = ed.value; };
      ed.onkeydown = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); document.getElementById('unitRunBtn')?.click(); } };
    }
    const pEd = document.getElementById('projCodeEditor');
    if (pEd) {
      pEd.oninput = () => { writeBuffers[activeProjId] = pEd.value; };
      pEd.onkeydown = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); document.getElementById('runVerifyProjBtn')?.click(); } };
    }

    const resetUnitBtn = document.getElementById('unitResetCodeBtn');
    if (resetUnitBtn) {
      resetUnitBtn.onclick = () => {
        delete writeBuffers[activeUnitId];
        writeResult = null;
        rerender();
      };
    }
    const resetProjBtn = document.getElementById('resetProjCodeBtn');
    if (resetProjBtn) {
      resetProjBtn.onclick = () => {
        delete writeBuffers[activeProjId];
        projResult = null;
        rerender();
      };
    }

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
        global.LogicCraftAPI.updateStep({ current_unit_id: u.id, current_step: 'Write', runs_delta: 1 })
          .then(apiRes => { if (apiRes && apiRes.user) onUserUpdated(apiRes.user); })
          .catch(() => {});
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
