// LogicCraft Home Page — 14 Ordered Sections (Light & Dark Mode, 12-Col Grid, 1200px Container)
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { renderPublicTopBar, renderFooter } = global.LogicCraftUI;

  // Section 4: Dedicated Try-It Loop Animation (One action per click, 400-600ms transitions)
  const TRYIT_CODE = [
    'total = 0',
    'for i in range(1, 4):',
    '    total = total + i',
    'print("Total:", total)'
  ];

  const TRYIT_STEPS = [
    {
      line: 1,
      iVal: null,
      remaining: [1, 2, 3],
      calc: null,
      total: 0,
      oldTotal: null,
      output: null,
      caption: 'Created memory box "total" and stored 0.'
    },
    {
      line: 2,
      iVal: 1,
      remaining: [2, 3],
      calc: null,
      total: 0,
      oldTotal: null,
      output: null,
      caption: 'Loop round 1: i becomes 1 (remaining: 2, 3).'
    },
    {
      line: 3,
      iVal: 1,
      remaining: [2, 3],
      calc: 'total + i → 0 + 1 → 1',
      total: 1,
      oldTotal: 0,
      output: null,
      caption: 'Added 0 + 1 and moved 1 into total (old 0 fades).'
    },
    {
      line: 2,
      iVal: 2,
      remaining: [3],
      calc: null,
      total: 1,
      oldTotal: null,
      output: null,
      caption: 'Loop round 2: i becomes 2 (remaining: 3).'
    },
    {
      line: 3,
      iVal: 2,
      remaining: [3],
      calc: 'total + i → 1 + 2 → 3',
      total: 3,
      oldTotal: 1,
      output: null,
      caption: 'Added 1 + 2 and moved 3 into total (old 1 fades).'
    },
    {
      line: 2,
      iVal: 3,
      remaining: [],
      calc: null,
      total: 3,
      oldTotal: null,
      output: null,
      caption: 'Loop round 3: i becomes 3 (final round).'
    },
    {
      line: 3,
      iVal: 3,
      remaining: [],
      calc: 'total + i → 3 + 3 → 6',
      total: 6,
      oldTotal: 3,
      output: null,
      caption: 'Added 3 + 3 and moved 6 into total (old 3 fades).'
    },
    {
      line: 4,
      iVal: 3,
      remaining: [],
      calc: null,
      total: 6,
      oldTotal: null,
      output: 'Total: 6',
      caption: 'Sent "Total: 6" into the output tray.'
    }
  ];

  let tryIdx = 0;
  let tryTimer = null;
  let trySpeedMs = 900;

  // Section 5: How you learn tabs
  const LEARN_STEPS = {
    Story: {
      title: '1. Story — Everyday Analogies',
      body: 'Every unit begins with a plain-English story—like labelled lunchboxes for variables or train lockers for lists—before showing any syntax.',
      preview: `<div class="flex flex-wrap gap-4 pt-2"><div class="memory-box min-w-[120px]"><span class="memory-box-label">name</span><div class="font-mono font-bold pt-1">"Ananya"</div></div><div class="memory-box min-w-[120px]"><span class="memory-box-label">marks</span><div class="font-mono font-bold pt-1">85</div></div></div>`
    },
    Watch: {
      title: '2. Watch — Step-by-Step Trace',
      body: 'Watch each line highlight in sync while values drop into memory boxes so nothing feels hidden.',
      preview: `<pre class="rounded-2xl bg-[#10231F] text-[#F2FFFA] p-4 text-xs sm:text-sm code-area">marks = 85\nbonus = 5\ntotal = marks + bonus  # 90</pre>`
    },
    Predict: {
      title: '3. Predict — Guess Before Running',
      body: 'Answer a quick "What will this print?" check so you build mental models instead of copying code.',
      preview: `<div class="lc-surface p-4 text-sm font-bold">If <span class="font-mono">x = 10</span> and <span class="font-mono">x = x - 4</span>, what is inside <span class="font-mono">x</span>? → <span class="px-2 py-0.5 rounded bg-[#00B8A9] text-[#10231F] font-mono">6</span></div>`
    },
    Write: {
      title: '4. Write — Guided Coding',
      body: 'Write Python in your browser with a 3-step hint ladder, plain-English error help, and symbol keys on phones.',
      preview: `<pre class="rounded-2xl bg-[#10231F] text-[#00B8A9] p-4 text-xs sm:text-sm code-area">print("Hello LogicCraft!")</pre>`
    },
    Recap: {
      title: '5. Recap — Lock In the Logic',
      body: 'Wrap up with a concise takeaway card, earn server-verified XP, and unlock the next unit on your course track.',
      preview: `<div class="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FFC400] text-[#10231F] border-2 border-[#10231F] text-sm font-extrabold">Unit Complete · +40 XP</div>`
    }
  };
  let activeLearnTab = 'Story';

  // Section 8: Inside LogicCraft tabs
  const INSIDE_TABS = {
    Dashboard: {
      title: 'Focused Dashboard',
      desc: 'One Continue button resumes your exact unit and step, alongside your streak and track position.',
      view: `<div class="lc-surface p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-display font-extrabold text-base">Unit 4 · Math & Updating Boxes</span>
          <span class="px-3 py-1 rounded-xl bg-[#FFC400] text-[#10231F] border-2 border-[#10231F] text-xs font-extrabold">3-day streak</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="btn-coral px-4 py-2 text-xs">▶ Continue</span>
          <span class="text-xs lc-text-muted font-mono">Step: Watch</span>
        </div>
      </div>`
    },
    'Course Map': {
      title: '12-Unit Course Track',
      desc: 'Follow Python Basics unit by unit, with hands-on mini-project stations built right into the track.',
      view: `<div class="lc-surface p-5 flex flex-wrap items-center gap-2 text-xs font-bold">
        <span class="px-3 py-1.5 rounded-xl bg-[#00B8A9] text-[#10231F] border-2 border-[#10231F]">✓ 1. Intro</span>
        <span>→</span>
        <span class="px-3 py-1.5 rounded-xl bg-[#00B8A9] text-[#10231F] border-2 border-[#10231F]">✓ 2. How Code Runs</span>
        <span>→</span>
        <span class="px-3 py-1.5 rounded-xl bg-[#D6249F] text-white border-2 border-[#10231F]">3. Variables</span>
        <span>→</span>
        <span class="px-3 py-1.5 rounded-xl bg-[#FFC400] text-[#10231F] border-2 border-[#10231F]">★ CGPA Project</span>
      </div>`
    },
    Practice: {
      title: 'Practice Arena',
      desc: 'Switch between Predict, Fix the Bug, and Arrange the Code challenges with instant feedback.',
      view: `<div class="lc-surface p-5 space-y-2">
        <div class="text-xs font-extrabold lc-text-magenta uppercase">Arrange Code</div>
        <div class="font-mono text-xs p-2 rounded-xl border-2 border-[var(--border)] bg-[var(--bg)]">1. total = 0</div>
        <div class="font-mono text-xs p-2 rounded-xl border-2 border-[var(--border)] bg-[var(--bg)]">2. for n in [1, 2, 3]:</div>
      </div>`
    },
    'Visual Lab': {
      title: 'Visual Lab Sandbox',
      desc: 'Load presets or write your own snippet and step forward or backward through every memory box.',
      view: `<div class="lc-surface p-5 flex flex-wrap items-center justify-between gap-3">
        <div class="memory-box min-w-[110px]"><span class="memory-box-label">highest</span><div class="font-mono font-bold pt-1">95</div></div>
        <div class="text-xs font-mono lc-text-muted">Step 8 / 12 · Speed 1x</div>
      </div>`
    }
  };
  let activeInsideTab = 'Dashboard';

  // Section 13: FAQ
  const FAQS = [
    { id: 'free', q: 'Is it free?', a: 'Yes. The full Python Basics track, Visual Lab, Practice Arena, and verified certificate are free.' },
    { id: 'install', q: 'Do I need to install anything?', a: 'No. Everything runs directly in your browser with zero setup.' },
    { id: 'noncse', q: 'Can non-CSE students join?', a: 'Yes. LogicCraft is built for students from every department—ECE, EEE, Mechanical, Civil, Science, Commerce, and Arts.' },
    { id: 'phones', q: 'Does it work on phones?', a: 'Yes, it is built mobile-first with a phone symbol key bar so you can learn on a phone or laptop.' },
    { id: 'langs', q: 'Which languages?', a: 'Python now. C, Java, and Web tracks are marked Coming soon.' }
  ];
  let openFaqId = 'free';

  function stopTryItTimer() {
    if (tryTimer) { clearInterval(tryTimer); tryTimer = null; }
  }

  function renderHome() {
    const step = TRYIT_STEPS[tryIdx] || TRYIT_STEPS[0];
    const learnInfo = LEARN_STEPS[activeLearnTab];
    const insideInfo = INSIDE_TABS[activeInsideTab];

    return `
      ${renderPublicTopBar()}
      <main id="homeMain">
        <!-- 2. HERO (Two columns: 12-col grid) -->
        <section class="lc-section">
          <div class="lc-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div class="lg:col-span-6 space-y-6">
              <h1 class="lc-h1">Learn the logic. Then any language.</h1>
              <p class="lc-text-muted text-lg max-w-xl">
                Watch your code run step by step and understand why it does what it does.
              </p>
              <div class="flex flex-wrap gap-3 pt-1">
                <a href="/signup" data-route="/signup" class="btn-coral px-6 py-3.5 text-sm sm:text-base">Start learning free</a>
                <a href="#try-it" data-scroll="try-it" class="btn-outline-ink px-6 py-3.5 text-sm sm:text-base">Try the demo</a>
              </div>
            </div>

            <!-- Right: Large Product Preview (Code + Memory Boxes + Output) -->
            <div class="lg:col-span-6">
              <div class="lc-card p-5 sm:p-6 space-y-4">
                <div class="flex items-center justify-between text-xs font-mono lc-text-muted">
                  <span>score_preview.py</span>
                  <span class="px-2.5 py-0.5 rounded-lg bg-[#00B8A9] text-[#10231F] border-2 border-[#10231F] font-bold">LIVE PREVIEW</span>
                </div>
                <pre class="rounded-2xl bg-[#10231F] text-[#F2FFFA] p-4 text-xs sm:text-sm code-area overflow-x-auto">score = 80
bonus = 5
total = score + bonus
print("Final:", total)</pre>
                <div class="grid grid-cols-3 gap-3 pt-1">
                  <div class="memory-box"><span class="memory-box-label">score</span><div class="font-mono font-bold pt-1">80</div></div>
                  <div class="memory-box"><span class="memory-box-label">bonus</span><div class="font-mono font-bold pt-1">5</div></div>
                  <div class="memory-box memory-box-active"><span class="memory-box-label">total</span><div class="font-mono font-bold pt-1">85</div></div>
                </div>
                <div class="lc-surface px-4 py-2.5 font-mono text-xs sm:text-sm font-bold flex items-center justify-between">
                  <span class="lc-text-muted">Output</span>
                  <span>Final: 85</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 3. WHAT YOU GET (2x2 Grid) -->
        <section id="features" class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-10">
            <h2 class="lc-h2">What you get</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="lc-surface p-6 space-y-2">
                <span class="inline-block px-3 py-1 rounded-xl bg-[#D6249F] text-white text-xs font-extrabold border-2 border-[#10231F]">01</span>
                <h3 class="font-display font-bold text-xl pt-1">Visual tracing</h3>
                <p class="lc-text-muted text-base">Watch each line highlight while values move into labelled memory boxes.</p>
              </div>
              <div class="lc-surface p-6 space-y-2">
                <span class="inline-block px-3 py-1 rounded-xl bg-[#FF5436] text-[#10231F] text-xs font-extrabold border-2 border-[#10231F]">02</span>
                <h3 class="font-display font-bold text-xl pt-1">Friendly errors</h3>
                <p class="lc-text-muted text-base">Every crash is translated into plain English with a clear next step.</p>
              </div>
              <div class="lc-surface p-6 space-y-2">
                <span class="inline-block px-3 py-1 rounded-xl bg-[#FFC400] text-[#10231F] text-xs font-extrabold border-2 border-[#10231F]">03</span>
                <h3 class="font-display font-bold text-xl pt-1">Practice games</h3>
                <p class="lc-text-muted text-base">Predict output, fix broken lines, and arrange scrambled code.</p>
              </div>
              <div class="lc-surface p-6 space-y-2">
                <span class="inline-block px-3 py-1 rounded-xl bg-[#00B8A9] text-[#10231F] text-xs font-extrabold border-2 border-[#10231F]">04</span>
                <h3 class="font-display font-bold text-xl pt-1">Verified certificates</h3>
                <p class="lc-text-muted text-base">Download a PNG certificate with a unique ID and scannable QR code.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 4. TRY IT (Full width: code left, animation right, controls below) -->
        <section id="try-it" class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <div class="space-y-2">
              <h2 class="lc-h2">Try it</h2>
              <p class="lc-text-muted">Step through a real loop that adds numbers. Each click performs one action.</p>
            </div>

            <div class="lc-card p-5 sm:p-8 space-y-6">
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <!-- Code Left -->
                <div class="lg:col-span-5 rounded-2xl bg-[#10231F] text-[#F2FFFA] p-4 text-xs sm:text-sm code-area overflow-x-auto">
                  ${TRYIT_CODE.map((line, i) => {
                    const no = i + 1;
                    const active = no === step.line;
                    return `<div class="flex items-start px-3 py-1.5 rounded-lg transition-all duration-500 ${active ? 'trace-line-active' : 'border-l-4 border-transparent'}">
                      <span class="w-6 shrink-0 text-right pr-3 select-none ${active ? 'text-[#FFC400] font-bold' : 'text-white/40'}">${no}</span>
                      <span class="whitespace-pre">${escapeHtml(line)}</span>
                    </div>`;
                  }).join('')}
                </div>

                <!-- Animation Right -->
                <div class="lg:col-span-7 space-y-4">
                  <!-- One-line explanation -->
                  <div class="lc-surface px-4 py-3 text-sm sm:text-base font-bold tryit-animate">
                    ${escapeHtml(step.caption)}
                  </div>

                  <!-- Loop value + remaining + calculation -->
                  <div class="flex flex-wrap items-center gap-3 min-h-[48px]">
                    ${step.iVal !== null ? `
                      <span class="marble-ball px-3.5 py-1.5 text-xs">i = ${step.iVal}</span>
                      <span class="text-xs font-mono lc-text-muted">Remaining: [${step.remaining.join(', ')}]</span>
                    ` : '<span class="text-xs font-mono lc-text-muted">Loop not started yet</span>'}
                  </div>

                  ${step.calc ? `
                    <div class="inline-block px-4 py-2 rounded-2xl bg-[#FFC400] text-[#10231F] border-2 border-[#10231F] font-mono text-xs sm:text-sm font-extrabold tryit-animate">
                      ${escapeHtml(step.calc)}
                    </div>
                  ` : ''}

                  <!-- Memory Boxes + Output Tray -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div class="memory-box ${step.oldTotal !== null ? 'memory-box-active' : ''}">
                      <span class="memory-box-label">total</span>
                      <div class="font-mono font-extrabold text-2xl pt-1 flex items-baseline gap-2">
                        ${step.oldTotal !== null ? `<span class="text-sm line-through opacity-40">${step.oldTotal}</span>` : ''}
                        <span class="${step.oldTotal !== null ? 'tryit-animate' : ''}">${step.total}</span>
                      </div>
                    </div>
                    <div class="memory-box">
                      <span class="memory-box-label">output tray</span>
                      <div class="font-mono font-bold text-sm pt-2 ${step.output ? 'tryit-animate text-[#00B8A9]' : 'lc-text-muted'}">
                        ${step.output ? escapeHtml(step.output) : '(waiting for print)'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Controls Below -->
              <div class="pt-4 border-t-2 border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-2">
                  <button id="tryBackBtn" type="button" ${tryIdx === 0 ? 'disabled' : ''} class="btn-outline-ink px-4 py-2 text-xs sm:text-sm">← Back</button>
                  <button id="tryPlayBtn" type="button" class="btn-coral px-5 py-2 text-xs sm:text-sm">${tryTimer ? '⏸ Pause' : '▶ Play'}</button>
                  <button id="tryNextBtn" type="button" ${tryIdx >= TRYIT_STEPS.length - 1 ? 'disabled' : ''} class="btn-outline-ink px-4 py-2 text-xs sm:text-sm">Next →</button>
                  <button id="tryRestartBtn" type="button" class="btn-outline-ink px-4 py-2 text-xs sm:text-sm">↺ Restart</button>
                </div>
                <div class="flex items-center gap-2 text-xs sm:text-sm font-bold">
                  <label for="trySpeedSel">Speed</label>
                  <select id="trySpeedSel" class="rounded-2xl border-2 border-[var(--border)] px-3 py-1.5 text-xs font-bold">
                    <option value="1300" ${trySpeedMs === 1300 ? 'selected' : ''}>0.5x</option>
                    <option value="900" ${trySpeedMs === 900 ? 'selected' : ''}>1x</option>
                    <option value="500" ${trySpeedMs === 500 ? 'selected' : ''}>2x</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 5. HOW YOU LEARN (Story -> Watch -> Predict -> Write -> Recap) -->
        <section id="how-it-works" class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <h2 class="lc-h2">How you learn</h2>
            <div class="flex flex-wrap gap-2" role="tablist">
              ${Object.keys(LEARN_STEPS).map(name => `
                <button type="button" role="tab" aria-selected="${activeLearnTab === name}" data-learn-tab="${name}" class="px-4 py-2 rounded-2xl border-2 text-xs sm:text-sm font-bold transition ${activeLearnTab === name ? 'bg-[#FFC400] text-[#10231F] border-[#10231F]' : 'btn-outline-ink'}">${name}</button>
              `).join('')}
            </div>
            <div class="lc-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div class="lg:col-span-6 space-y-2">
                <h3 class="font-display font-bold text-xl sm:text-2xl">${escapeHtml(learnInfo.title)}</h3>
                <p class="lc-text-muted">${escapeHtml(learnInfo.body)}</p>
              </div>
              <div class="lg:col-span-6">${learnInfo.preview}</div>
            </div>
          </div>
        </section>

        <!-- 6. FOUR MOVES OF LOGIC (Store, Choose, Repeat, Reuse) -->
        <section class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <h2 class="lc-h2">Four moves of logic</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div class="lc-surface p-5 space-y-3">
                <h3 class="font-display font-bold text-lg">Store</h3>
                <p class="text-sm lc-text-muted">Keep a value inside a named box.</p>
                <div class="memory-box"><span class="memory-box-label">age</span><div class="font-mono font-bold text-sm pt-1">19</div></div>
              </div>
              <div class="lc-surface p-5 space-y-3">
                <h3 class="font-display font-bold text-lg">Choose</h3>
                <p class="text-sm lc-text-muted">Take one path when True, another when False.</p>
                <div class="px-3 py-2 rounded-xl bg-[#00B8A9] text-[#10231F] border-2 border-[#10231F] font-mono text-xs font-bold">score &gt;= 50 → Pass</div>
              </div>
              <div class="lc-surface p-5 space-y-3">
                <h3 class="font-display font-bold text-lg">Repeat</h3>
                <p class="text-sm lc-text-muted">Run the same step across every item.</p>
                <div class="flex items-center gap-2"><span class="marble-ball px-3 py-1 text-xs">1 → 2 → 3</span></div>
              </div>
              <div class="lc-surface p-5 space-y-3">
                <h3 class="font-display font-bold text-lg">Reuse</h3>
                <p class="text-sm lc-text-muted">Pack steps into a helper and call it anywhere.</p>
                <div class="px-3 py-2 rounded-xl bg-[#FFC400] text-[#10231F] border-2 border-[#10231F] font-mono text-xs font-bold">calc_avg(marks)</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 7. COURSES (Python available; C, Java, Web Coming soon) -->
        <section id="courses" class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <h2 class="lc-h2">Courses</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div class="lc-card p-6 space-y-4 border-[#10231F]">
                <span class="inline-block px-3 py-1 rounded-xl bg-[#00B8A9] text-[#10231F] border-2 border-[#10231F] text-xs font-extrabold">Available</span>
                <h3 class="font-display font-bold text-xl">Python</h3>
                <p class="text-sm lc-text-muted">12 visual units, 3 mini-projects, and a QR-verified certificate.</p>
                <a href="/signup" data-route="/signup" class="btn-coral inline-block px-4 py-2 text-xs">Start Python →</a>
              </div>
              <div class="lc-surface p-6 space-y-3 opacity-85">
                <span class="inline-block px-3 py-1 rounded-xl border-2 border-[var(--border)] text-xs font-bold">Coming soon</span>
                <h3 class="font-display font-bold text-xl">C</h3>
                <p class="text-sm lc-text-muted">Pointers, arrays, and memory addresses made visual.</p>
              </div>
              <div class="lc-surface p-6 space-y-3 opacity-85">
                <span class="inline-block px-3 py-1 rounded-xl border-2 border-[var(--border)] text-xs font-bold">Coming soon</span>
                <h3 class="font-display font-bold text-xl">Java</h3>
                <p class="text-sm lc-text-muted">Objects, classes, and methods traced step by step.</p>
              </div>
              <div class="lc-surface p-6 space-y-3 opacity-85">
                <span class="inline-block px-3 py-1 rounded-xl border-2 border-[var(--border)] text-xs font-bold">Coming soon</span>
                <h3 class="font-display font-bold text-xl">Web</h3>
                <p class="text-sm lc-text-muted">HTML, CSS, and JavaScript logic in one live workspace.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 8. INSIDE LOGICCRAFT -->
        <section class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <h2 class="lc-h2">Inside LogicCraft</h2>
            <div class="flex flex-wrap gap-2">
              ${Object.keys(INSIDE_TABS).map(t => `
                <button type="button" data-inside-tab="${t}" class="px-4 py-2 rounded-2xl border-2 text-xs sm:text-sm font-bold transition ${activeInsideTab === t ? 'bg-[#FFC400] text-[#10231F] border-[#10231F]' : 'btn-outline-ink'}">${t}</button>
              `).join('')}
            </div>
            <div class="lc-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div class="lg:col-span-5 space-y-2">
                <h3 class="font-display font-bold text-xl">${escapeHtml(insideInfo.title)}</h3>
                <p class="lc-text-muted">${escapeHtml(insideInfo.desc)}</p>
              </div>
              <div class="lg:col-span-7">${insideInfo.view}</div>
            </div>
          </div>
        </section>

        <!-- 9. FRIENDLY ERRORS -->
        <section class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <h2 class="lc-h2">Friendly errors</h2>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div class="lg:col-span-6 rounded-2xl bg-[#10231F] text-[#FF5436] p-6 border-2 border-[#10231F]">
                <div class="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">Raw Python Error</div>
                <pre class="text-xs sm:text-sm code-area whitespace-pre-wrap">Traceback (most recent call last):
  File "avg.py", line 3, in &lt;module&gt;
    avg = total / count
ZeroDivisionError: division by zero</pre>
              </div>
              <div class="lg:col-span-6 lc-surface p-6 flex flex-col justify-center space-y-2">
                <div class="text-xs font-extrabold uppercase tracking-wider lc-text-magenta">Plain-English Help</div>
                <p class="text-base sm:text-lg font-bold">Line 3: You tried to divide by zero. Check the value inside <span class="font-mono">count</span> before dividing—it is currently 0.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 10. MINI-PROJECTS -->
        <section class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <h2 class="lc-h2">Mini-projects</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="lc-surface p-6 space-y-2">
                <h3 class="font-display font-bold text-xl">CGPA Calculator</h3>
                <p class="text-sm lc-text-muted">Loop through semester grade points and calculate your CGPA automatically.</p>
              </div>
              <div class="lc-surface p-6 space-y-2">
                <h3 class="font-display font-bold text-xl">Attendance Tracker</h3>
                <p class="text-sm lc-text-muted">Check whether attended classes meet the 75% college threshold.</p>
              </div>
              <div class="lc-surface p-6 space-y-2">
                <h3 class="font-display font-bold text-xl">Quiz Score Evaluator</h3>
                <p class="text-sm lc-text-muted">Count passes and find the top score across a list of marks.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 11. WHO IT IS FOR -->
        <section class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container space-y-8">
            <h2 class="lc-h2">Who it is for</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="lc-card p-6 space-y-2">
                <h3 class="font-display font-bold text-xl">First-time coders</h3>
                <p class="text-sm lc-text-muted">Start with stories and visuals instead of memorizing syntax.</p>
              </div>
              <div class="lc-card p-6 space-y-2">
                <h3 class="font-display font-bold text-xl">Students stuck on basics</h3>
                <p class="text-sm lc-text-muted">Finally see what loops, conditions, and lists do in memory.</p>
              </div>
              <div class="lc-card p-6 space-y-2">
                <h3 class="font-display font-bold text-xl">Placement starters</h3>
                <p class="text-sm lc-text-muted">Build dry-run prediction speed and real mini-projects.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 12. CERTIFICATE -->
        <section class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7">
              <div class="lc-card p-6 sm:p-8 space-y-4">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold uppercase tracking-wider lc-text-magenta">LogicCraft · Powered by SYRA Solutions</span>
                  <span class="px-3 py-1 rounded-xl bg-[#FFC400] text-[#10231F] border-2 border-[#10231F] text-xs font-extrabold">Sample</span>
                </div>
                <div class="font-display text-2xl sm:text-3xl font-extrabold">Certificate of Completion</div>
                <p class="text-sm lc-text-muted">Awarded for completing the 12-unit Python Basics track.</p>
                <div class="pt-3 border-t-2 border-[var(--border)] flex items-center justify-between text-xs font-mono font-bold">
                  <span>LC-${new Date().getFullYear()}-PY-SAMPLE</span>
                  <span>QR Verified</span>
                </div>
              </div>
            </div>
            <div class="lg:col-span-5 space-y-4">
              <h2 class="lc-h2">Verified certificates</h2>
              <p class="lc-text-muted">Every completed certificate includes a unique ID and scannable QR code.</p>
              <a href="/verify" data-route="/verify" class="btn-outline-ink inline-block px-5 py-3 text-sm">Verify a certificate →</a>
            </div>
          </div>
        </section>

        <!-- 13. FAQ -->
        <section id="faq" class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container max-w-3xl space-y-6">
            <h2 class="lc-h2">FAQ</h2>
            <div class="space-y-3">
              ${FAQS.map(f => {
                const open = openFaqId === f.id;
                return `<div class="lc-card overflow-hidden">
                  <button type="button" data-faq-id="${f.id}" aria-expanded="${open}" class="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-base">
                    <span>${escapeHtml(f.q)}</span>
                    <span class="font-mono text-lg">${open ? '−' : '+'}</span>
                  </button>
                  ${open ? `<div class="px-5 pb-4 text-sm lc-text-muted">${escapeHtml(f.a)}</div>` : ''}
                </div>`;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- 14. FINAL CALL TO ACTION -->
        <section class="lc-section border-t-2 border-[var(--border)]">
          <div class="lc-container">
            <div class="lc-surface p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div class="space-y-2">
                <h2 class="lc-h2">Ready to see how code thinks?</h2>
                <p class="lc-text-muted">Create your free account and start Unit 1 in under a minute.</p>
              </div>
              <a href="/signup" data-route="/signup" class="btn-coral px-6 py-3.5 text-sm sm:text-base shrink-0">Start learning free</a>
            </div>
          </div>
        </section>
      </main>
      ${renderFooter()}
    `;
  }

  function bindHomeEvents(rerender) {
    const backBtn = document.getElementById('tryBackBtn');
    const playBtn = document.getElementById('tryPlayBtn');
    const nextBtn = document.getElementById('tryNextBtn');
    const rstBtn = document.getElementById('tryRestartBtn');
    const spdSel = document.getElementById('trySpeedSel');

    if (backBtn) backBtn.onclick = () => { stopTryItTimer(); if (tryIdx > 0) { tryIdx--; rerender(); } };
    if (nextBtn) nextBtn.onclick = () => { stopTryItTimer(); if (tryIdx < TRYIT_STEPS.length - 1) { tryIdx++; rerender(); } };
    if (rstBtn) rstBtn.onclick = () => { stopTryItTimer(); tryIdx = 0; rerender(); };
    if (playBtn) {
      playBtn.onclick = () => {
        if (tryTimer) { stopTryItTimer(); rerender(); return; }
        if (tryIdx >= TRYIT_STEPS.length - 1) tryIdx = 0;
        tryTimer = setInterval(() => {
          if (tryIdx < TRYIT_STEPS.length - 1) { tryIdx++; rerender(); }
          else { stopTryItTimer(); rerender(); }
        }, trySpeedMs);
        rerender();
      };
    }
    if (spdSel) {
      spdSel.onchange = () => {
        trySpeedMs = Number(spdSel.value) || 900;
        if (tryTimer) {
          stopTryItTimer();
          tryTimer = setInterval(() => {
            if (tryIdx < TRYIT_STEPS.length - 1) { tryIdx++; rerender(); }
            else { stopTryItTimer(); rerender(); }
          }, trySpeedMs);
        }
      };
    }

    document.querySelectorAll('[data-learn-tab]').forEach(btn => {
      btn.onclick = () => { activeLearnTab = btn.dataset.learnTab; rerender(); };
    });
    document.querySelectorAll('[data-inside-tab]').forEach(btn => {
      btn.onclick = () => { activeInsideTab = btn.dataset.insideTab; rerender(); };
    });
    document.querySelectorAll('[data-faq-id]').forEach(btn => {
      btn.onclick = () => { openFaqId = openFaqId === btn.dataset.faqId ? null : btn.dataset.faqId; rerender(); };
    });
  }

  global.LogicCraftHome = {
    renderHome,
    bindHomeEvents,
    stopLoopDemoTimer: stopTryItTimer
  };
})(window);
