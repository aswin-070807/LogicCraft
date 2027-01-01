// Frosted Glass Onboarding (/onboarding) — Choose Goal & Language -> Launch First Lesson
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { showToast } = global.LogicCraftUI;

  function renderOnboarding(user) {
    const needsDept = !user.department;
    return `
    <div class="min-h-screen flex flex-col items-center justify-center p-4 view-enter">
      <div class="w-full max-w-xl lc-glass-strong p-6 sm:p-8 space-y-6">
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5B82E]/22 text-[#6B4A00] dark:text-[#FFD670] text-[11px] font-bold uppercase">
              <span class="lc-orb w-2.5 h-2.5"></span>
              Step 2 · Goal &amp; Track
            </span>
            <h1 class="font-display text-2xl sm:text-3xl font-bold pt-1">Welcome, ${escapeHtml(user.full_name)}!</h1>
            <p class="text-sm lc-text-muted">Select your learning focus to launch Module 1.</p>
          </div>
          <button id="themeToggleBtn" type="button" aria-label="Toggle theme" class="btn-glass-icon w-9 h-9 shrink-0">
            <i data-lucide="moon" class="w-4 h-4 dark:hidden"></i>
            <i data-lucide="sun" class="w-4 h-4 hidden dark:inline text-[#F5B82E]"></i>
          </button>
        </div>

        <form id="onboardingForm" class="space-y-5">
          <div id="onbError" class="hidden p-3.5 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/35 text-xs font-semibold"></div>
          ${needsDept ? `
          <div>
            <label for="onbDept" class="block text-xs font-semibold mb-1.5">Department</label>
            <select id="onbDept" required class="lc-input px-4 py-2.5 text-sm">
              <option value="">Select department...</option>
              <option value="CSE / IT">CSE / IT</option>
              <option value="ECE / EEE">ECE / EEE</option>
              <option value="Mechanical / Civil">Mechanical / Civil</option>
              <option value="Science / Commerce / Arts">Science / Commerce / Arts</option>
              <option value="Other / Beginner">Other / Beginner</option>
            </select>
          </div>` : ''}

          <div>
            <label class="block text-xs font-semibold mb-2">Your Goal</label>
            <div class="grid gap-2.5">
              ${[
                { val: 'never', icon: 'sprout', label: 'Start from zero — learn how code thinks', sub: 'Stories, memory capsules, and zero prior syntax' },
                { val: 'basics', icon: 'repeat', label: 'Fix my basics — loops, conditions & lists', sub: 'Visual dry-runs and friendly error debugging' },
                { val: 'placements', icon: 'briefcase', label: 'Prepare for campus placements', sub: 'Dry-run prediction speed and real mini-projects' }
              ].map((opt, idx) => `
                <label class="flex items-start gap-3 p-3.5 rounded-2xl lc-glass-subtle cursor-pointer hover:bg-white/80 dark:hover:bg-white/10 transition">
                  <input type="radio" name="exp" value="${opt.val}" ${idx === 0 ? 'checked' : ''} class="mt-1 accent-[#E2549A]" />
                  <span class="w-8 h-8 rounded-full bg-white/80 dark:bg-white/10 flex items-center justify-center shrink-0">
                    <i data-lucide="${opt.icon}" class="w-4 h-4 lc-text-magenta"></i>
                  </span>
                  <div class="leading-snug">
                    <div class="text-sm font-bold">${opt.label}</div>
                    <div class="text-xs lc-text-muted">${opt.sub}</div>
                  </div>
                </label>
              `).join('')}
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold mb-2">Curriculum Track</label>
            <div class="grid grid-cols-3 gap-2.5">
              <label class="p-3.5 rounded-2xl lc-art-meadow text-[#16181E] cursor-pointer text-center shadow-sm">
                <input type="radio" name="lang" value="Python" checked class="sr-only" />
                <div class="font-display font-bold text-sm">Foundations</div>
                <div class="text-[10px] font-bold mt-0.5">● 12 Modules Live</div>
              </label>
              <div class="p-3.5 rounded-2xl lc-glass-subtle text-center opacity-55">
                <div class="font-display font-bold text-sm">Systems</div>
                <div class="text-[10px] font-medium lc-text-muted mt-0.5">Coming soon</div>
              </div>
              <div class="p-3.5 rounded-2xl lc-glass-subtle text-center opacity-55">
                <div class="font-display font-bold text-sm">Web</div>
                <div class="text-[10px] font-medium lc-text-muted mt-0.5">Coming soon</div>
              </div>
            </div>
          </div>

          <button id="onbSubmitBtn" type="submit" class="btn-primary w-full py-3.5 text-sm">
            <span>Start First Lesson</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </form>
      </div>
    </div>`;
  }

  function bindOnboardingEvents(onUpdated) {
    const form = document.getElementById('onboardingForm');
    if (!form) return;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const deptEl = document.getElementById('onbDept');
      const dept = deptEl ? deptEl.value : null;
      const exp = form.querySelector('input[name="exp"]:checked')?.value || 'never';
      if (deptEl && !dept) {
        const err = document.getElementById('onbError');
        err.textContent = 'Please select your department.';
        err.classList.remove('hidden');
        return;
      }
      const btn = document.getElementById('onbSubmitBtn');
      btn.disabled = true; btn.textContent = 'Launching Unit 1...';
      try {
        const res = await global.LogicCraftAPI.saveOnboarding({ department: dept, experience_level: exp, preferred_language: 'Python' });
        onUpdated(res.user);
        if (global.LogicCraftLearn && global.LogicCraftLearn.openLesson) {
          global.LogicCraftLearn.openLesson('py-01-intro', 'Story');
        }
        showToast('Starting your first lesson!', 'success');
        global.LogicCraftRouter.navigate('/learn', true);
      } catch (err) {
        const errEl = document.getElementById('onbError');
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
        btn.disabled = false; btn.textContent = 'Start First Lesson →';
      }
    };
  }

  global.LogicCraftOnboarding = { renderOnboarding, bindOnboardingEvents };
})(window);
