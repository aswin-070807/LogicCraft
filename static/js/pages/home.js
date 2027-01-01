// LogicCraft Landing Page — Masterclass Visual Execution Workbench & Frosted Glass UI
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { renderBrandLogo, renderPublicTopBar, renderFooter, highlightPython, highlightPythonLine } = global.LogicCraftUI;

  // Hero Workbench State (The Main Product Hook)
  let heroMode = 'loop'; // 'loop' | 'gate' | 'store' | 'error'
  let heroGateScore = 82;
  let heroErrorFixed = false;
  let loopStepIdx = 0;
  let loopTimer = null;
  let loopSpeedMs = 2200; // Considerably slower, calm 2.2s default pacing

  const LOOP_CODE = [
    'total = 0',
    'for i in range(1, 4):',
    '    total = total + i',
    'print("Total:", total)'
  ];

  const LOOP_STEPS = [
    { line: 1, pipe: 2, iVal: null, remaining: [1, 2, 3], calc: null, total: 0, oldTotal: null, out: null, caption: 'Initialize total = 0 in memory' },
    { line: 2, pipe: 1, iVal: 1, remaining: [2, 3], calc: null, total: 0, oldTotal: null, out: null, caption: 'Iteration 1 — bind i = 1 from sequence' },
    { line: 3, pipe: 2, iVal: 1, remaining: [2, 3], calc: '0 + 1 → 1', total: 1, oldTotal: 0, out: null, caption: 'Evaluate 0 + 1 and store 1 in total' },
    { line: 2, pipe: 1, iVal: 2, remaining: [3], calc: null, total: 1, oldTotal: null, out: null, caption: 'Iteration 2 — bind i = 2 from sequence' },
    { line: 3, pipe: 2, iVal: 2, remaining: [3], calc: '1 + 2 → 3', total: 3, oldTotal: 1, out: null, caption: 'Evaluate 1 + 2 and store 3 in total' },
    { line: 2, pipe: 1, iVal: 3, remaining: [], calc: null, total: 3, oldTotal: null, out: null, caption: 'Iteration 3 — bind final value i = 3' },
    { line: 3, pipe: 2, iVal: 3, remaining: [], calc: '3 + 3 → 6', total: 6, oldTotal: 3, out: null, caption: 'Evaluate 3 + 3 and store 6 in total' },
    { line: 4, pipe: 3, iVal: 3, remaining: [], calc: null, total: 6, oldTotal: null, out: 'Total: 6', caption: 'Emit "Total: 6" to output stream' }
  ];

  let storeStep = 2;
  const STORE_CODE = [
    'price = 120',
    'qty = 3',
    'bill = price * qty',
    'print("Bill:", bill)'
  ];
  const STORE_STEPS = [
    { line: 1, pipe: 2, vars: { price: 120 }, active: 'price', expr: '120 → price', out: null, caption: 'Bind 120 to capsule price' },
    { line: 2, pipe: 2, vars: { price: 120, qty: 3 }, active: 'qty', expr: '3 → qty', out: null, caption: 'Bind 3 to capsule qty' },
    { line: 3, pipe: 1, vars: { price: 120, qty: 3, bill: 360 }, active: 'bill', expr: '120 × 3 → 360', out: null, caption: 'Multiply price and qty into bill (360)' },
    { line: 4, pipe: 3, vars: { price: 120, qty: 3, bill: 360 }, active: null, expr: 'Stream emitted', out: 'Bill: 360', caption: 'Emit "Bill: 360" to output stream' }
  ];

  // Section 3: Five-Step Methodology
  let activeJourney = 'Concept';
  let homePredictPick = null;

  const JOURNEY_TABS = {
    Concept: {
      icon: 'book-open',
      badge: '01 · Mental Model',
      title: 'Ground every concept in intuition',
      body: 'Introduce core mechanics—labelled memory, conditional routing, and indexed sequences—through clear visual metaphors before writing syntax.',
      art: 'lc-art-sunrise'
    },
    Trace: {
      icon: 'play-circle',
      badge: '02 · Live Execution',
      title: 'Inspect every state transition',
      body: 'Step forward or backward at a calm pace while line highlights, active branches, and memory capsules stay synchronized.',
      art: 'lc-art-twilight'
    },
    Predict: {
      icon: 'help-circle',
      badge: '03 · Dry-Run Precision',
      title: 'Verify reasoning before execution',
      body: 'Practice predicting output ahead of runtime to build reliable mental models for loops, conditionals, and scope.',
      art: 'lc-art-meadow'
    },
    Build: {
      icon: 'code-2',
      badge: '04 · Guided Synthesis',
      title: 'Write solutions with contextual guidance',
      body: 'Author solutions directly in your browser with progressive hints, instant validation, and plain-language diagnostics.',
      art: 'lc-art-mist'
    },
    Verify: {
      icon: 'award',
      badge: '05 · Measurable Mastery',
      title: 'Earn verifiable credentials',
      body: 'Complete all 12 units and 3 applied mini-projects to unlock a downloadable credential verifiable via QR code.',
      art: 'lc-art-sunrise'
    }
  };

  // Section 4: Studio Tour + Syntax Bridge
  let activeTourTab = 'Curriculum Path';
  let activeBridgeLang = 'Python';
  const TOUR_TABS = {
    'Curriculum Path': {
      icon: 'map',
      title: '12-Unit Structured Path & Stations',
      desc: 'Progress unit by unit along a connected visual track with applied mini-project stations integrated at key milestones.',
      art: 'lc-art-sunrise'
    },
    'Execution Lab': {
      icon: 'play-square',
      title: 'Interactive Sandbox & Timeline Scrubbing',
      desc: 'Explore curated presets or run custom snippets, scrub backward through memory history, and test predictions mid-run.',
      art: 'lc-art-twilight'
    },
    'Practice Arena': {
      icon: 'swords',
      title: 'Output Prediction, Debugging & Ordering',
      desc: 'Build analytical fluency across targeted challenges with tiered hints and automated verification.',
      art: 'lc-art-meadow'
    },
    'Syntax Bridge': {
      icon: 'languages',
      title: 'One Mental Model Across Languages',
      desc: 'Logic transfers seamlessly. Compare identical control flow across Python, C, Java, and JavaScript inside Syntax Reference.',
      art: 'lc-art-mist'
    }
  };

  const BRIDGE_SNIPPETS = {
    Python: 'for i in range(1, 4):\n    if i >= 2:\n        print("Pass:", i)',
    C: 'for (int i = 1; i < 4; i++) {\n  if (i >= 2) {\n    printf("Pass: %d\\n", i);\n  }\n}',
    Java: 'for (int i = 1; i < 4; i++) {\n  if (i >= 2) {\n    System.out.println("Pass: " + i);\n  }\n}',
    JavaScript: 'for (let i = 1; i < 4; i++) {\n  if (i >= 2) {\n    console.log("Pass:", i);\n  }\n}'
  };

  const FAQS = [
    { id: 'free', q: 'What is included for free?', a: 'All 12 foundational logic units, 3 applied mini-projects, the Execution Lab, Practice Arena, and QR-verified completion credential.' },
    { id: 'install', q: 'Does it require local setup or compilers?', a: 'No. The execution tracer runs natively in your browser across desktop and mobile devices.' },
    { id: 'who', q: 'Who is LogicCraft designed for?', a: 'Anyone building strong algorithmic intuition—from first-time programmers and university engineering cohorts to candidates preparing for technical assessments.' },
    { id: 'langs', q: 'How does LogicCraft bridge multiple languages?', a: 'You learn universal primitives—state, branching, iteration, and composition—and compare equivalent syntax across Python, C, Java, and JavaScript in Syntax Reference.' }
  ];
  let openFaqId = 'free';

  function stopLoopDemoTimer() {
    if (loopTimer) { clearInterval(loopTimer); loopTimer = null; }
  }

  function renderPipelineStrip(activePipeIdx) {
    const stages = ['Read Line', 'Evaluate', 'Update Memory', 'Emit Output'];
    return `
      <div class="hidden sm:grid grid-cols-4 gap-2 p-1.5 rounded-full lc-glass-subtle text-[11px] font-semibold">
        ${stages.map((label, idx) => {
          const active = idx === activePipeIdx;
          return `<div class="px-3 py-1 rounded-full flex items-center justify-center gap-1.5 transition-all duration-300 ${active ? 'bg-white dark:bg-white/15 shadow-sm text-[var(--text)]' : 'lc-text-soft'}">
            <span class="w-1.5 h-1.5 rounded-full ${active ? 'bg-[#FF6B57]' : 'bg-current opacity-40'}"></span>
            <span>${idx + 1}. ${label}</span>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  function renderHeroWorkbench() {
    const modes = [
      { id: 'loop', label: 'Loop Flow', icon: 'repeat' },
      { id: 'gate', label: 'Conditional Gate', icon: 'git-branch' },
      { id: 'store', label: 'Memory State', icon: 'box' },
      { id: 'error', label: 'Error Diagnostics', icon: 'sparkles' }
    ];

    let stageHtml = '';
    let activePipe = 1;

    if (heroMode === 'loop') {
      const s = LOOP_STEPS[loopStepIdx] || LOOP_STEPS[0];
      activePipe = s.pipe;
      stageHtml = `
        ${renderPipelineStrip(activePipe)}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <!-- Left: Clickable Code Execution Cursor -->
          <div class="lg:col-span-4 lc-code-shell overflow-hidden flex flex-col justify-between">
            <div>
              <div class="lc-code-header px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-white/65">
                <span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#FF7A63]"></span>loop_accumulator</span>
                <span>Line ${s.line} · click line</span>
              </div>
              <div class="p-3.5 text-xs sm:text-sm code-area space-y-1">
                ${LOOP_CODE.map((ln, i) => {
                  const no = i + 1;
                  const active = no === s.line;
                  return `<button type="button" data-hero-loop-line="${no}" class="w-full text-left flex items-center px-2.5 py-1.5 rounded-xl transition-all duration-300 hover:bg-white/[0.06] ${active ? 'trace-line-active' : 'border-l-[3px] border-transparent'}">
                    <span class="w-4 shrink-0 flex items-center justify-center mr-1">${active ? '<span class="w-2 h-2 rounded-full bg-[#FF7A63] shadow-[0_0_8px_#FF7A63]"></span>' : ''}</span>
                    <span class="w-4 text-right pr-2 select-none ${active ? 'text-[#FFD166] font-bold' : 'text-white/35'}">${no}</span>
                    <span class="whitespace-pre">${highlightPythonLine(ln)}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div class="px-4 py-2.5 border-t border-white/10 text-[11px] font-mono text-white/70 flex items-center justify-between">
              <span>Step ${loopStepIdx + 1} / ${LOOP_STEPS.length}</span>
              <span class="text-[#67E8D0]">● Synchronized</span>
            </div>
          </div>

          <!-- Center: Calm Loop Engine -->
          <div class="lg:col-span-4 lc-glass-subtle p-5 flex flex-col justify-between gap-4">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold uppercase tracking-wider lc-text-magenta">Sequence Queue</span>
              <span class="px-2.5 py-0.5 rounded-full bg-white/75 dark:bg-white/10 text-[11px] font-mono font-semibold">range(1, 4)</span>
            </div>

            <div class="flex flex-col items-center justify-center py-2 space-y-4">
              <div class="flex items-center gap-2.5">
                ${[1, 2, 3].map(n => {
                  const isCurrent = s.iVal === n;
                  const isDone = s.iVal !== null && n < s.iVal;
                  return `<div class="flex flex-col items-center gap-1">
                    <span class="w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm font-bold transition-all duration-500 ${
                      isCurrent ? 'lc-orb scale-110 marble-ball-pulse' : isDone ? 'bg-[#16B896]/25 lc-text-teal border border-[#16B896]/40' : 'bg-white/75 dark:bg-white/10 border border-black/10 dark:border-white/15 lc-text-muted'
                    }">${isDone ? '✓' : n}</span>
                    <span class="text-[10px] font-mono lc-text-soft">${isCurrent ? 'i=' + n : isDone ? 'done' : 'next'}</span>
                  </div>`;
                }).join('<span class="w-4 h-[2px] bg-black/10 dark:bg-white/15 mb-4"></span>')}
              </div>

              <div class="w-full p-3.5 rounded-2xl bg-white/75 dark:bg-white/10 border border-white/80 dark:border-white/15 text-center space-y-1.5">
                <div class="text-[10px] font-bold uppercase tracking-wider lc-text-soft">Current Transition</div>
                <div class="text-xs sm:text-sm font-semibold">${escapeHtml(s.caption)}</div>
                ${s.calc ? `<div class="inline-block px-3 py-1 rounded-full bg-[#F5B82E]/25 text-[#5D4000] dark:text-[#FFD670] font-mono text-xs font-bold tryit-animate">${escapeHtml(s.calc)}</div>` : ''}
              </div>
            </div>

            <!-- Controls + Calm Speed Selector -->
            <div class="space-y-2.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <button id="heroLoopBackBtn" type="button" ${loopStepIdx === 0 ? 'disabled' : ''} class="btn-glass-icon w-8 h-8" aria-label="Previous step"><i data-lucide="arrow-left" class="w-3.5 h-3.5"></i></button>
                  <button id="heroLoopPlayBtn" type="button" class="btn-coral-glow px-3.5 py-1.5 text-xs">
                    <i data-lucide="${loopTimer ? 'pause' : 'play'}" class="w-3.5 h-3.5"></i>
                    <span>${loopTimer ? 'Pause' : 'Play'}</span>
                  </button>
                  <button id="heroLoopNextBtn" type="button" ${loopStepIdx >= LOOP_STEPS.length - 1 ? 'disabled' : ''} class="btn-glass-icon w-8 h-8" aria-label="Next step"><i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
                  <button id="heroLoopResetBtn" type="button" class="btn-glass-icon w-8 h-8" aria-label="Restart"><i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i></button>
                </div>
                <select id="heroLoopSpeedSel" aria-label="Loop playback speed" class="lc-input !w-auto !rounded-full px-2.5 py-1 text-[11px] font-semibold">
                  <option value="3200" ${loopSpeedMs === 3200 ? 'selected' : ''}>Slow 3.2s</option>
                  <option value="2200" ${loopSpeedMs === 2200 ? 'selected' : ''}>Calm 2.2s</option>
                  <option value="1300" ${loopSpeedMs === 1300 ? 'selected' : ''}>Brisk 1.3s</option>
                </select>
              </div>
              <div class="flex items-center justify-center gap-1.5">
                ${LOOP_STEPS.map((_, i) => `<button type="button" data-hero-loop-dot="${i}" aria-label="Step ${i + 1}" class="h-1.5 rounded-full transition-all duration-300 ${i === loopStepIdx ? 'w-6 bg-[#FF6B57]' : i < loopStepIdx ? 'w-2.5 bg-[#16B896]' : 'w-2.5 bg-black/15 dark:bg-white/20'}"></button>`).join('')}
              </div>
            </div>
          </div>

          <!-- Right: Live Memory Capsules + Output Stream -->
          <div class="lg:col-span-4 flex flex-col justify-between gap-4">
            <div class="lc-glass-subtle p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold uppercase tracking-wider lc-text-soft">Live Memory State</span>
                <span class="text-[11px] font-mono lc-text-soft">${s.oldTotal !== null ? 'updated' : 'active'}</span>
              </div>
              <div class="grid grid-cols-2 gap-3.5 pt-2">
                <div class="memory-box ${s.oldTotal !== null || loopStepIdx === 0 ? 'memory-box-active' : ''}">
                  <span class="memory-box-label">total</span>
                  <span class="memory-box-type">int</span>
                  <div class="font-mono font-bold text-2xl pt-1.5 flex items-baseline gap-2">
                    ${s.oldTotal !== null ? `<span class="text-sm line-through opacity-40">${s.oldTotal}</span>` : ''}
                    <span class="${s.oldTotal !== null ? 'tryit-animate' : ''}">${s.total}</span>
                  </div>
                </div>
                <div class="memory-box ${s.iVal !== null && s.calc === null && !s.out ? 'memory-box-active' : ''}">
                  <span class="memory-box-label">i</span>
                  <span class="memory-box-type">${s.iVal !== null ? 'int' : 'idle'}</span>
                  <div class="font-mono font-bold text-2xl pt-1.5 ${s.iVal !== null ? '' : 'opacity-35'}">${s.iVal !== null ? s.iVal : '—'}</div>
                </div>
              </div>
              <div class="text-[11px] lc-text-muted pt-1">
                ${s.oldTotal !== null ? `Previous value (${s.oldTotal}) replaced cleanly in place.` : 'Memory updates deterministically one instruction at a time.'}
              </div>
            </div>

            <div class="lc-glass-subtle p-4 flex items-center justify-between gap-3">
              <div class="flex items-center gap-2 text-xs font-semibold lc-text-muted">
                <i data-lucide="terminal" class="w-4 h-4"></i>
                <span>Output Stream</span>
              </div>
              <span class="font-mono text-sm font-bold ${s.out ? 'lc-text-teal tryit-animate' : 'lc-text-soft'}">${s.out ? escapeHtml(s.out) : 'pending…'}</span>
            </div>
          </div>
        </div>
      `;
    } else if (heroMode === 'gate') {
      const passed = heroGateScore >= 75;
      const gateCode = `marks = ${heroGateScore}\nif marks >= 75:\n    status = "Eligible"\nelse:\n    status = "Review"\nprint(status)`;
      stageHtml = `
        ${renderPipelineStrip(1)}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <!-- Code + Live Slider Input -->
          <div class="lg:col-span-4 lc-code-shell overflow-hidden flex flex-col justify-between">
            <div>
              <div class="lc-code-header px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-white/65">
                <span>threshold_gate</span>
                <span>Live Parameter</span>
              </div>
              <pre class="p-4 text-xs sm:text-sm code-area">${highlightPython(gateCode)}</pre>
            </div>
            <div class="p-4 border-t border-white/10 bg-white/[0.03] space-y-2.5">
              <div class="flex items-center justify-between text-[11px] text-white/80 font-medium">
                <span>Adjust marks</span>
                <span class="font-mono font-bold text-[#FFD166]">${heroGateScore} / 100</span>
              </div>
              <input id="heroGateSlider" type="range" min="40" max="95" value="${heroGateScore}" aria-label="Adjust marks threshold" class="w-full lc-slider" />
              <div class="grid grid-cols-3 gap-1.5">
                ${[58, 75, 82].map(v => `<button type="button" data-hero-score="${v}" class="py-1 rounded-full text-[11px] font-bold transition ${heroGateScore === v ? 'bg-white text-[#16181E]' : 'bg-white/10 text-white/80 hover:bg-white/20'}">${v}</button>`).join('')}
              </div>
            </div>
          </div>

          <!-- Center: Visual Branching SVG Gate -->
          <div class="lg:col-span-5 lc-glass-subtle p-5 flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold uppercase tracking-wider lc-text-magenta">Boolean Routing</span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${passed ? 'bg-[#16B896]/20 lc-text-teal' : 'bg-[#FF6B57]/20 text-[#D94330] dark:text-[#FF9585]'}">${heroGateScore} &gt;= 75 → ${passed ? 'True' : 'False'}</span>
            </div>

            <div class="py-3 flex flex-col items-center gap-3">
              <div class="px-4 py-2 rounded-full bg-white/85 dark:bg-white/10 border border-white/90 dark:border-white/15 font-mono text-xs sm:text-sm font-bold shadow-sm">
                <span class="lc-orb w-5 h-5 text-[10px] mr-1.5">${heroGateScore}</span>
                <span>marks &gt;= 75 ?</span>
              </div>

              <svg viewBox="0 0 320 90" class="w-full max-w-[300px] h-20 overflow-visible" aria-hidden="true">
                <path d="M 160 4 C 160 40, 68 35, 68 82" fill="none" stroke="${passed ? '#16B896' : 'rgba(130,136,150,0.28)'}" stroke-width="${passed ? '4' : '2.5'}" stroke-linecap="round" />
                <path d="M 160 4 C 160 40, 252 35, 252 82" fill="none" stroke="${!passed ? '#FF6B57' : 'rgba(130,136,150,0.28)'}" stroke-width="${!passed ? '4' : '2.5'}" stroke-linecap="round" />
                <circle cx="${passed ? '68' : '252'}" cy="82" r="7" fill="${passed ? '#16B896' : '#FF6B57'}" />
              </svg>

              <div class="grid grid-cols-2 gap-3 w-full text-center">
                <div class="p-3 rounded-2xl transition ${passed ? 'bg-[#16B896]/20 border border-[#16B896]/45 shadow-sm' : 'bg-black/[0.03] dark:bg-white/[0.04] opacity-45'}">
                  <div class="text-[10px] font-bold uppercase">True Branch</div>
                  <div class="font-mono text-xs font-bold mt-0.5">"Eligible"</div>
                </div>
                <div class="p-3 rounded-2xl transition ${!passed ? 'bg-[#FF6B57]/20 border border-[#FF6B57]/45 shadow-sm' : 'bg-black/[0.03] dark:bg-white/[0.04] opacity-45'}">
                  <div class="text-[10px] font-bold uppercase">False (else)</div>
                  <div class="font-mono text-xs font-bold mt-0.5">"Review"</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: Capsule & Stream -->
          <div class="lg:col-span-3 flex flex-col justify-between gap-4">
            <div class="lc-glass-subtle p-5 space-y-4 flex-1">
              <div class="text-[11px] font-bold uppercase tracking-wider lc-text-soft">Active State</div>
              <div class="memory-box">
                <span class="memory-box-label">marks</span>
                <span class="memory-box-type">int</span>
                <div class="font-mono font-bold text-xl pt-1.5">${heroGateScore}</div>
              </div>
              <div class="memory-box memory-box-active">
                <span class="memory-box-label">status</span>
                <span class="memory-box-type">str</span>
                <div class="font-mono font-bold text-base pt-1.5 tryit-animate">"${passed ? 'Eligible' : 'Review'}"</div>
              </div>
            </div>
            <div class="lc-glass-subtle p-4 flex items-center justify-between text-xs font-mono font-bold">
              <span class="lc-text-muted">Output</span>
              <span class="${passed ? 'lc-text-teal' : 'text-[#E14A35]'}">${passed ? 'Eligible' : 'Review'}</span>
            </div>
          </div>
        </div>
      `;
    } else if (heroMode === 'store') {
      const s = STORE_STEPS[storeStep] || STORE_STEPS[0];
      stageHtml = `
        ${renderPipelineStrip(s.pipe)}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div class="lg:col-span-5 lc-code-shell overflow-hidden flex flex-col justify-between">
            <div>
              <div class="lc-code-header px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-white/65">
                <span>invoice_total</span>
                <span>Line ${s.line} · click line</span>
              </div>
              <div class="p-3.5 text-xs sm:text-sm code-area space-y-1">
                ${STORE_CODE.map((ln, i) => {
                  const no = i + 1;
                  const active = no === s.line;
                  return `<button type="button" data-hero-store="${i}" class="w-full text-left flex items-center px-2.5 py-1.5 rounded-xl transition hover:bg-white/[0.06] ${active ? 'trace-line-active' : 'border-l-[3px] border-transparent'}">
                    <span class="w-4 shrink-0 flex items-center justify-center mr-1">${active ? '<span class="w-2 h-2 rounded-full bg-[#FF7A63]"></span>' : ''}</span>
                    <span class="w-4 text-right pr-2 select-none ${active ? 'text-[#FFD166] font-bold' : 'text-white/35'}">${no}</span>
                    <span class="whitespace-pre">${highlightPythonLine(ln)}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div class="p-3.5 border-t border-white/10 flex items-center justify-between gap-2">
              <span class="text-[11px] text-white/75">${escapeHtml(s.caption)}</span>
              <div class="flex gap-1.5 shrink-0">
                ${STORE_STEPS.map((_, idx) => `<button type="button" data-hero-store="${idx}" class="px-2.5 py-1 rounded-full text-[11px] font-bold ${storeStep === idx ? 'bg-[#FF6B57] text-white' : 'bg-white/10 text-white/75 hover:bg-white/20'}">L${idx + 1}</button>`).join('')}
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 lc-glass-subtle p-5 flex flex-col justify-between gap-4">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold uppercase tracking-wider lc-text-magenta">Allocated Memory Capsules</span>
              <span class="px-3 py-1 rounded-full bg-[#F5B82E]/22 text-[#6B4900] dark:text-[#FFD670] font-mono text-xs font-bold">${escapeHtml(s.expr)}</span>
            </div>

            <div class="grid grid-cols-3 gap-3.5 pt-2">
              ${['price', 'qty', 'bill'].map(k => {
                const has = k in s.vars;
                const isAct = s.active === k;
                return `<div class="memory-box ${isAct ? 'memory-box-active' : ''} ${has ? '' : 'opacity-40'}">
                  <span class="memory-box-label">${k}</span>
                  <span class="memory-box-type">${has ? 'int' : 'empty'}</span>
                  <div class="font-mono font-bold text-xl pt-2">${has ? s.vars[k] : '—'}</div>
                </div>`;
              }).join('')}
            </div>

            <div class="p-3.5 rounded-2xl bg-white/75 dark:bg-white/10 border border-white/85 dark:border-white/15 flex items-center justify-between font-mono text-xs sm:text-sm font-bold">
              <span class="lc-text-muted">Output Stream</span>
              <span class="${s.out ? 'lc-text-teal tryit-animate' : 'lc-text-soft'}">${s.out ? escapeHtml(s.out) : 'Select L1–L4 to step'}</span>
            </div>
          </div>
        </div>
      `;
    } else {
      const errCode = heroErrorFixed
        ? 'total = 160\ncount = 2  # verified\navg = total / count\nprint("Average:", avg)'
        : 'total = 160\ncount = 0\navg = total / count\nprint("Average:", avg)';
      stageHtml = `
        ${renderPipelineStrip(heroErrorFixed ? 3 : 1)}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div class="lg:col-span-5 lc-code-shell overflow-hidden flex flex-col justify-between">
            <div>
              <div class="lc-code-header px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-white/65">
                <span>average_guard</span>
                <span class="${heroErrorFixed ? 'text-[#67E8D0]' : 'text-[#FF8C7A]'}">${heroErrorFixed ? '✓ Validated' : '● Line 3 Exception'}</span>
              </div>
              <pre class="p-4 text-xs sm:text-sm code-area">${highlightPython(errCode)}</pre>
            </div>
            <div class="p-3.5 border-t border-white/10 flex items-center justify-between gap-2">
              <span class="text-[11px] text-white/70">${heroErrorFixed ? 'Denominator updated to 2' : 'Denominator is zero'}</span>
              <button id="heroHealErrorBtn" type="button" class="${heroErrorFixed ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-[#16B896] text-[#0A201B]'} px-3.5 py-1.5 rounded-full text-xs font-bold transition">
                ${heroErrorFixed ? '↺ Revert Demo' : 'Apply Fix (count = 2)'}
              </button>
            </div>
          </div>

          <div class="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div class="lc-glass-subtle p-5 space-y-2.5">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-[#FF6B57]/18 text-[#C73825] dark:text-[#FF9585] text-[10px] font-bold uppercase">Runtime Exception</span>
              <pre class="text-xs font-mono lc-text-muted whitespace-pre-wrap leading-relaxed">${heroErrorFixed ? 'Execution completed with zero exceptions.' : 'ZeroDivisionError:\ndivision by zero at line 3\navg = total / count'}</pre>
            </div>
            <div class="lc-glass-subtle p-5 space-y-2.5 ${heroErrorFixed ? 'ring-2 ring-[#16B896]/40' : 'ring-2 ring-[#E2549A]/35'}">
              <span class="inline-block px-2.5 py-0.5 rounded-full ${heroErrorFixed ? 'bg-[#16B896]/18 lc-text-teal' : 'bg-[#E2549A]/18 lc-text-magenta'} text-[10px] font-bold uppercase">${heroErrorFixed ? 'Resolved Output' : 'Diagnostic Translation'}</span>
              <p class="text-sm font-semibold leading-relaxed">
                ${heroErrorFixed
                  ? 'Average: 80.0 — total (160) divided cleanly across count (2).'
                  : 'Line 3 attempted division by zero. Inspect capsule "count" above this line—its current value is 0.'}
              </p>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="lc-glass-strong p-4 sm:p-6 lg:p-7 space-y-5" tabindex="0" id="heroWorkbenchRoot">
        <!-- Workbench Top Mode Switcher -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06]">
            ${modes.map(m => {
              const active = heroMode === m.id;
              return `<button type="button" data-hero-mode="${m.id}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition ${active ? 'bg-white dark:bg-white/15 shadow-sm text-[var(--text)]' : 'lc-text-muted hover:text-[var(--text)]'}">
                <i data-lucide="${m.icon}" class="w-3.5 h-3.5 ${active ? 'text-[#FF6B57]' : ''}"></i>
                <span>${m.label}</span>
              </button>`;
            }).join('')}
          </div>
          <span class="hidden sm:inline-flex items-center gap-2 text-xs font-medium lc-text-muted">
            <span class="w-2 h-2 rounded-full bg-[#16B896]"></span>
            <span>Live Execution Engine</span>
          </span>
        </div>

        ${stageHtml}
      </div>
    `;
  }

  function renderJourneyInner() {
    const jInfo = JOURNEY_TABS[activeJourney];
    return `
      <div class="flex flex-wrap justify-center gap-2" role="tablist">
        ${Object.entries(JOURNEY_TABS).map(([name, info], idx) => {
          const active = activeJourney === name;
          return `<button type="button" role="tab" aria-selected="${active}" data-journey-tab="${name}" class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition ${active ? 'btn-primary' : 'btn-glass'}">
            <i data-lucide="${info.icon}" class="w-4 h-4"></i>
            <span>${idx + 1}. ${name}</span>
          </button>`;
        }).join('')}
      </div>

      <div class="lc-glass-strong p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-6 space-y-3">
          <span class="inline-block px-3 py-1 rounded-full bg-[#E2549A]/14 lc-text-magenta text-xs font-bold">${escapeHtml(jInfo.badge)}</span>
          <h3 class="font-display font-bold text-2xl sm:text-3xl">${escapeHtml(jInfo.title)}</h3>
          <p class="lc-text-muted leading-relaxed">${escapeHtml(jInfo.body)}</p>
        </div>
        <div class="lg:col-span-6">
          <div class="${jInfo.art} rounded-3xl p-5 sm:p-6">
            ${activeJourney === 'Predict' ? `
              <div class="bg-white/85 text-[#16181E] rounded-2xl p-5 space-y-3 shadow-sm">
                <div class="text-xs font-bold uppercase text-[#C93A7D]">Dry-Run Verification</div>
                <pre class="rounded-xl bg-[#16181E] text-white p-3 text-xs font-mono">x = 10\nx = x - 4\nprint(x)</pre>
                <div class="grid grid-cols-3 gap-2">
                  ${['10', '6', '4'].map(opt => {
                    const picked = homePredictPick === opt;
                    const cls = picked ? (opt === '6' ? 'bg-[#16B896] text-[#0A201B]' : 'bg-[#FF6B57] text-white') : 'bg-black/5 hover:bg-black/10 text-[#16181E]';
                    return `<button type="button" data-home-predict="${opt}" class="py-2 rounded-xl font-mono text-xs font-bold transition ${cls}">${opt}</button>`;
                  }).join('')}
                </div>
                ${homePredictPick ? `<div class="text-xs font-semibold">${homePredictPick === '6' ? '✓ Confirmed: x evaluates to 6 after reassignment.' : 'Re-evaluate line 2: subtracting 4 updates x to 6.'}</div>` : ''}
              </div>
            ` : `
              <div class="bg-white/85 text-[#16181E] rounded-2xl p-5 space-y-3 shadow-sm">
                <div class="flex items-center justify-between">
                  <span class="font-display font-bold text-base">Module 03 · Memory State</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-[#F5B82E]/30 text-xs font-bold">${escapeHtml(activeJourney)}</span>
                </div>
                <pre class="rounded-xl bg-[#16181E] text-white p-3.5 text-xs font-mono">name = "Ananya"\nmarks = 90\nprint(name, marks)</pre>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function renderStudioInner() {
    const tourInfo = TOUR_TABS[activeTourTab];
    return `
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div class="space-y-2">
          <span class="text-xs font-bold uppercase tracking-widest lc-text-magenta">Integrated Workspace</span>
          <h2 class="lc-h2">Built for deep conceptual clarity</h2>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${Object.entries(TOUR_TABS).map(([name, info]) => {
            const active = activeTourTab === name;
            return `<button type="button" data-tour-tab="${name}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition ${active ? 'btn-primary' : 'btn-glass'}">
              <i data-lucide="${info.icon}" class="w-3.5 h-3.5"></i>
              <span>${name}</span>
            </button>`;
          }).join('')}
        </div>
      </div>

      <div class="lc-glass-strong p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        <div class="lg:col-span-5 space-y-4">
          <h3 class="font-display font-bold text-2xl">${escapeHtml(tourInfo.title)}</h3>
          <p class="lc-text-muted leading-relaxed">${escapeHtml(tourInfo.desc)}</p>
          <div class="grid grid-cols-2 gap-3 pt-1">
            <div class="lc-glass-subtle !rounded-2xl p-3.5">
              <div class="font-display font-bold text-lg">12 Modules</div>
              <div class="text-xs lc-text-muted">Progressive mastery track</div>
            </div>
            <div class="lc-glass-subtle !rounded-2xl p-3.5">
              <div class="font-display font-bold text-lg">3 Capstones</div>
              <div class="text-xs lc-text-muted">CGPA, Attendance, Quiz</div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7">
          ${activeTourTab === 'Syntax Bridge' ? `
            <div class="lc-glass-subtle p-5 space-y-4">
              <div class="flex flex-wrap gap-1.5">
                ${Object.keys(BRIDGE_SNIPPETS).map(l => `<button type="button" data-bridge-lang="${l}" class="px-3 py-1 rounded-full text-xs font-semibold transition ${activeBridgeLang === l ? 'btn-primary' : 'btn-glass'}">${l}</button>`).join('')}
              </div>
              <pre class="lc-code-shell p-4 text-xs sm:text-sm code-area overflow-x-auto">${activeBridgeLang === 'Python' ? highlightPython(BRIDGE_SNIPPETS[activeBridgeLang]) : escapeHtml(BRIDGE_SNIPPETS[activeBridgeLang])}</pre>
            </div>
          ` : `
            <div class="${tourInfo.art} rounded-3xl p-5 sm:p-6 space-y-4">
              <div class="grid sm:grid-cols-2 gap-3">
                <div class="bg-white/85 text-[#16181E] rounded-2xl p-4 space-y-2 shadow-sm">
                  <div class="text-[10px] font-bold uppercase text-[#C93A7D]">Milestone · Module 8</div>
                  <div class="font-display font-bold text-base">CGPA Calculator</div>
                  <div class="text-xs text-[#5C6270]">Iterate grade lists &amp; compute GPA.</div>
                </div>
                <div class="bg-white/85 text-[#16181E] rounded-2xl p-4 space-y-2 shadow-sm">
                  <div class="text-[10px] font-bold uppercase text-[#0C8A70]">Milestone · Module 7</div>
                  <div class="font-display font-bold text-base">Attendance Tracker</div>
                  <div class="text-xs text-[#5C6270]">Evaluate threshold eligibility rules.</div>
                </div>
              </div>
              <div class="bg-white/85 text-[#16181E] rounded-2xl p-4 flex items-center justify-between shadow-sm">
                <div>
                  <div class="font-display font-bold text-sm">Quiz Score Evaluator</div>
                  <div class="text-xs text-[#5C6270]">Aggregate pass counts and peak scores.</div>
                </div>
                <span class="w-8 h-8 rounded-full bg-[#16181E] text-white inline-flex items-center justify-center"><i data-lucide="arrow-up-right" class="w-4 h-4"></i></span>
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function renderFaqInner() {
    return FAQS.map(f => {
      const open = openFaqId === f.id;
      return `<div class="lc-glass !rounded-2xl overflow-hidden">
        <button type="button" data-faq-id="${f.id}" aria-expanded="${open}" class="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base">
          <span>${escapeHtml(f.q)}</span>
          <i data-lucide="${open ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4 shrink-0 lc-text-muted"></i>
        </button>
        ${open ? `<div class="px-5 pb-4 text-xs sm:text-sm lc-text-muted leading-relaxed">${escapeHtml(f.a)}</div>` : ''}
      </div>`;
    }).join('');
  }

  function renderHome(prefs, currentUser) {
    const year = new Date().getFullYear();

    return `
      ${renderPublicTopBar(prefs, currentUser)}
      <main id="homeMain">
        <!-- 1. HERO + MAIN INTERACTIVE VISUALIZER HOOK -->
        <section id="visualizer" class="pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div class="lc-container space-y-9">
            <div class="max-w-3xl mx-auto text-center space-y-5">
              <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full lc-glass-subtle text-xs font-semibold">
                ${renderBrandLogo('w-5 h-5 !rounded-md !p-0.5')}
                <span>Visual Execution Studio</span>
              </div>
              <h1 class="lc-h1">See how logic executes.</h1>
              <p class="lc-text-muted text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                Inspect live memory states, branching paths, and iteration cycles in real time—turning abstract code into clear visual intuition.
              </p>
              <div class="flex flex-wrap items-center justify-center gap-3 pt-1">
                <a href="${currentUser ? '/dashboard' : '/signup'}" data-route="${currentUser ? '/dashboard' : '/signup'}" class="btn-primary px-6 py-3 text-sm sm:text-base">
                  <span>${currentUser ? 'Open Studio' : 'Start Free'}</span>
                  <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
                </a>
                <a href="#moves" data-scroll="moves" class="btn-glass px-6 py-3 text-sm sm:text-base">
                  <span>Core Primitives</span>
                </a>
              </div>
            </div>

            <!-- THE MAIN HOOK: Live Visual Execution Workbench -->
            <div id="heroWorkbenchMount">${renderHeroWorkbench()}</div>
          </div>
        </section>

        <!-- 2. FOUR CORE PRIMITIVES (Pastel-Art Bento Grid) -->
        <section id="moves" class="lc-section">
          <div class="lc-container space-y-8">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div class="space-y-2">
                <span class="text-xs font-bold uppercase tracking-widest lc-text-magenta">Universal Foundations</span>
                <h2 class="lc-h2">Four primitives behind every program</h2>
              </div>
              <p class="lc-text-muted text-sm max-w-md">Master state, branching, iteration, and composition visually—skills that transfer directly to any language.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div class="lc-glass-interactive p-3.5 space-y-4">
                <div class="lc-art-sunrise rounded-2xl h-32 p-4 flex items-center justify-center">
                  <div class="memory-box !py-2.5 !px-4 min-w-[120px]">
                    <span class="memory-box-label">score</span>
                    <div class="font-mono font-bold text-lg pt-1">95</div>
                  </div>
                </div>
                <div class="px-1.5 pb-1.5 space-y-1">
                  <div class="flex items-center justify-between">
                    <h3 class="font-display font-bold text-lg">1. State</h3>
                    <span class="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 inline-flex items-center justify-center"><i data-lucide="box" class="w-3.5 h-3.5"></i></span>
                  </div>
                  <p class="text-xs sm:text-sm lc-text-muted">Bind values to named memory capsules and track updates.</p>
                </div>
              </div>

              <div class="lc-glass-interactive p-3.5 space-y-4">
                <div class="lc-art-meadow rounded-2xl h-32 p-4 flex flex-col items-center justify-center gap-2">
                  <span class="px-3 py-1 rounded-full bg-white/85 text-[#16181E] font-mono text-xs font-bold shadow-sm">pct &gt;= 75</span>
                  <div class="flex items-center gap-2 text-[11px] font-bold">
                    <span class="px-2.5 py-0.5 rounded-full bg-[#16B896] text-[#0A201B]">✓ True</span>
                    <span class="px-2.5 py-0.5 rounded-full bg-white/60 text-[#5C6270]">False</span>
                  </div>
                </div>
                <div class="px-1.5 pb-1.5 space-y-1">
                  <div class="flex items-center justify-between">
                    <h3 class="font-display font-bold text-lg">2. Branch</h3>
                    <span class="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 inline-flex items-center justify-center"><i data-lucide="git-branch" class="w-3.5 h-3.5"></i></span>
                  </div>
                  <p class="text-xs sm:text-sm lc-text-muted">Route control flow cleanly through boolean decision gates.</p>
                </div>
              </div>

              <div class="lc-glass-interactive p-3.5 space-y-4">
                <div class="lc-art-twilight rounded-2xl h-32 p-4 flex items-center justify-center gap-2">
                  <span class="lc-orb w-8 h-8 text-xs">1</span>
                  <span class="text-xs font-bold text-[#16181E]/60">→</span>
                  <span class="lc-orb w-8 h-8 text-xs">2</span>
                  <span class="text-xs font-bold text-[#16181E]/60">→</span>
                  <span class="lc-orb w-8 h-8 text-xs">3</span>
                </div>
                <div class="px-1.5 pb-1.5 space-y-1">
                  <div class="flex items-center justify-between">
                    <h3 class="font-display font-bold text-lg">3. Iterate</h3>
                    <span class="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 inline-flex items-center justify-center"><i data-lucide="repeat" class="w-3.5 h-3.5"></i></span>
                  </div>
                  <p class="text-xs sm:text-sm lc-text-muted">Process ordered items step by step across controlled cycles.</p>
                </div>
              </div>

              <div class="lc-glass-interactive p-3.5 space-y-4">
                <div class="lc-art-mist rounded-2xl h-32 p-4 flex items-center justify-center">
                  <span class="px-4 py-2 rounded-full bg-white/85 text-[#16181E] font-mono text-xs font-bold shadow-sm">calc_cgpa(grades)</span>
                </div>
                <div class="px-1.5 pb-1.5 space-y-1">
                  <div class="flex items-center justify-between">
                    <h3 class="font-display font-bold text-lg">4. Compose</h3>
                    <span class="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 inline-flex items-center justify-center"><i data-lucide="layers" class="w-3.5 h-3.5"></i></span>
                  </div>
                  <p class="text-xs sm:text-sm lc-text-muted">Combine lists, conditions, and loops into reusable workflows.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 3. 5-STEP LEARNING METHOD (With Interactive Predict Micro-Check) -->
        <section id="journey" class="lc-section">
          <div class="lc-container space-y-7">
            <div class="text-center max-w-2xl mx-auto space-y-2">
              <span class="text-xs font-bold uppercase tracking-widest lc-text-magenta">Structured Pedagogy</span>
              <h2 class="lc-h2">Five focused stages per module</h2>
            </div>

            <div id="journeySectionMount" class="space-y-7">
              ${renderJourneyInner()}
            </div>
          </div>
        </section>

        <!-- 4. INSIDE THE GLASS STUDIO (Bento Tour + Syntax Bridge) -->
        <section id="studio" class="lc-section">
          <div id="studioSectionMount" class="lc-container space-y-8">
            ${renderStudioInner()}
          </div>
        </section>

        <!-- 5. VERIFIED CREDENTIAL + FAQ -->
        <section id="faq" class="lc-section">
          <div class="lc-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div class="lg:col-span-6 lc-glass-strong p-6 sm:p-8 space-y-5">
              <div class="lc-art-sunrise rounded-2xl p-5 sm:p-6 text-[#16181E] space-y-4">
                <div class="flex items-center justify-between text-xs font-bold">
                  <span>LogicCraft · SYRA Solutions</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-white/85">Sample ID</span>
                </div>
                <div class="font-display text-2xl font-extrabold">Verified Logic Credential</div>
                <div class="flex items-center justify-between text-xs font-mono font-bold pt-2 border-t border-black/10">
                  <span>LC-${year}-PY-SAMPLE</span>
                  <span>QR Verified</span>
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-3">
                <p class="text-xs sm:text-sm lc-text-muted max-w-xs">Automatically issued upon completing all 12 modules and verifiable via QR.</p>
                <a href="/verify/LC-${year}-PY-SAMPLE" data-route="/verify/LC-${year}-PY-SAMPLE" class="btn-glass px-4 py-2 text-xs">
                  <i data-lucide="shield-check" class="w-4 h-4 lc-text-teal"></i>
                  <span>Verify Sample →</span>
                </a>
              </div>
            </div>

            <div class="lg:col-span-6 space-y-3">
              <h2 class="font-display font-bold text-2xl pb-1">Frequently asked</h2>
              <div id="faqListMount" class="space-y-3">
                ${renderFaqInner()}
              </div>
            </div>
          </div>
        </section>

        <!-- FINAL CTA -->
        <section class="pb-12">
          <div class="lc-container">
            <div class="lc-glass-strong lc-art-twilight p-8 sm:p-12 text-[#16181E] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div class="space-y-2 max-w-xl">
                <h2 class="lc-h2">Build lasting algorithmic intuition.</h2>
                <p class="text-sm sm:text-base font-medium opacity-80">Enter the visual execution studio and trace your first program in seconds.</p>
              </div>
              <a href="${currentUser ? '/dashboard' : '/signup'}" data-route="${currentUser ? '/dashboard' : '/signup'}" class="btn-primary px-7 py-3.5 text-sm sm:text-base shrink-0">
                <span>${currentUser ? 'Continue in Studio' : 'Create Free Account'}</span>
                <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
              </a>
            </div>
          </div>
        </section>
      </main>
      ${renderFooter()}
    `;
  }

  function updateHeroWorkbench() {
    const mount = document.getElementById('heroWorkbenchMount');
    if (!mount) return;
    mount.innerHTML = renderHeroWorkbench();
    bindHeroWorkbenchEvents();
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons({ nodes: [mount] });
    }
  }

  function bindHeroWorkbenchEvents() {
    document.querySelectorAll('[data-hero-mode]').forEach(btn => {
      btn.onclick = () => {
        stopLoopDemoTimer();
        heroMode = btn.dataset.heroMode;
        updateHeroWorkbench();
      };
    });

    const backBtn = document.getElementById('heroLoopBackBtn');
    const playBtn = document.getElementById('heroLoopPlayBtn');
    const nextBtn = document.getElementById('heroLoopNextBtn');
    const rstBtn = document.getElementById('heroLoopResetBtn');
    const spdSel = document.getElementById('heroLoopSpeedSel');

    if (backBtn) backBtn.onclick = () => { stopLoopDemoTimer(); if (loopStepIdx > 0) { loopStepIdx--; updateHeroWorkbench(); } };
    if (nextBtn) nextBtn.onclick = () => { stopLoopDemoTimer(); if (loopStepIdx < LOOP_STEPS.length - 1) { loopStepIdx++; updateHeroWorkbench(); } };
    if (rstBtn) rstBtn.onclick = () => { stopLoopDemoTimer(); loopStepIdx = 0; updateHeroWorkbench(); };
    if (playBtn) {
      playBtn.onclick = () => {
        if (loopTimer) { stopLoopDemoTimer(); updateHeroWorkbench(); return; }
        if (loopStepIdx >= LOOP_STEPS.length - 1) loopStepIdx = 0;
        loopTimer = setInterval(() => {
          if (loopStepIdx < LOOP_STEPS.length - 1) { loopStepIdx++; updateHeroWorkbench(); }
          else { stopLoopDemoTimer(); updateHeroWorkbench(); }
        }, loopSpeedMs);
        updateHeroWorkbench();
      };
    }
    if (spdSel) {
      spdSel.onchange = () => {
        loopSpeedMs = Number(spdSel.value) || 2200;
        if (loopTimer) {
          stopLoopDemoTimer();
          loopTimer = setInterval(() => {
            if (loopStepIdx < LOOP_STEPS.length - 1) { loopStepIdx++; updateHeroWorkbench(); }
            else { stopLoopDemoTimer(); updateHeroWorkbench(); }
          }, loopSpeedMs);
        }
      };
    }

    document.querySelectorAll('[data-hero-loop-dot]').forEach(btn => {
      btn.onclick = () => { stopLoopDemoTimer(); loopStepIdx = Number(btn.dataset.heroLoopDot) || 0; updateHeroWorkbench(); };
    });

    document.querySelectorAll('[data-hero-loop-line]').forEach(btn => {
      btn.onclick = () => {
        stopLoopDemoTimer();
        const targetLine = Number(btn.dataset.heroLoopLine);
        const nextMatch = LOOP_STEPS.findIndex((s, i) => i > loopStepIdx && s.line === targetLine);
        const firstMatch = LOOP_STEPS.findIndex(s => s.line === targetLine);
        loopStepIdx = nextMatch !== -1 ? nextMatch : (firstMatch !== -1 ? firstMatch : loopStepIdx);
        updateHeroWorkbench();
      };
    });

    const gateSlider = document.getElementById('heroGateSlider');
    if (gateSlider) {
      gateSlider.oninput = () => {
        heroGateScore = Number(gateSlider.value) || 75;
        updateHeroWorkbench();
        const s = document.getElementById('heroGateSlider');
        if (s) s.focus();
      };
    }
    document.querySelectorAll('[data-hero-score]').forEach(btn => {
      btn.onclick = () => { heroGateScore = Number(btn.dataset.heroScore) || 82; updateHeroWorkbench(); };
    });

    document.querySelectorAll('[data-hero-store]').forEach(btn => {
      btn.onclick = () => { storeStep = Number(btn.dataset.heroStore) || 0; updateHeroWorkbench(); };
    });

    const healBtn = document.getElementById('heroHealErrorBtn');
    if (healBtn) {
      healBtn.onclick = () => { heroErrorFixed = !heroErrorFixed; updateHeroWorkbench(); };
    }

    const wbRoot = document.getElementById('heroWorkbenchRoot');
    if (wbRoot) {
      wbRoot.onkeydown = (e) => {
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
        if (heroMode !== 'loop') return;
        if (e.key === ' ') { e.preventDefault(); document.getElementById('heroLoopPlayBtn')?.click(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); document.getElementById('heroLoopNextBtn')?.click(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); document.getElementById('heroLoopBackBtn')?.click(); }
        else if (e.key.toLowerCase() === 'r') { e.preventDefault(); document.getElementById('heroLoopResetBtn')?.click(); }
      };
    }
  }

  function updateJourneySection() {
    const mount = document.getElementById('journeySectionMount');
    if (!mount) return;
    mount.innerHTML = renderJourneyInner();
    bindJourneyEvents();
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons({ nodes: [mount] });
    }
  }

  function bindJourneyEvents() {
    document.querySelectorAll('[data-journey-tab]').forEach(btn => {
      btn.onclick = () => { activeJourney = btn.dataset.journeyTab; updateJourneySection(); };
    });
    document.querySelectorAll('[data-home-predict]').forEach(btn => {
      btn.onclick = () => { homePredictPick = btn.dataset.homePredict; updateJourneySection(); };
    });
  }

  function updateStudioSection() {
    const mount = document.getElementById('studioSectionMount');
    if (!mount) return;
    mount.innerHTML = renderStudioInner();
    bindStudioEvents();
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons({ nodes: [mount] });
    }
  }

  function bindStudioEvents() {
    document.querySelectorAll('[data-tour-tab]').forEach(btn => {
      btn.onclick = () => { activeTourTab = btn.dataset.tourTab; updateStudioSection(); };
    });
    document.querySelectorAll('[data-bridge-lang]').forEach(btn => {
      btn.onclick = () => { activeBridgeLang = btn.dataset.bridgeLang; updateStudioSection(); };
    });
  }

  function updateFaqList() {
    const mount = document.getElementById('faqListMount');
    if (!mount) return;
    mount.innerHTML = renderFaqInner();
    bindFaqEvents();
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons({ nodes: [mount] });
    }
  }

  function bindFaqEvents() {
    document.querySelectorAll('[data-faq-id]').forEach(btn => {
      btn.onclick = () => { openFaqId = openFaqId === btn.dataset.faqId ? null : btn.dataset.faqId; updateFaqList(); };
    });
  }

  function bindHomeEvents() {
    bindHeroWorkbenchEvents();
    bindJourneyEvents();
    bindStudioEvents();
    bindFaqEvents();
  }

  global.LogicCraftHome = {
    renderHome,
    bindHomeEvents,
    stopLoopDemoTimer
  };
})(window);
