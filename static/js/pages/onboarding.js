// Phase 4: Onboarding (/onboarding) — Choose Goal & Language (Python live; C/Java Coming soon) -> First Lesson
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { showToast } = global.LogicCraftUI;

  function renderOnboarding(user) {
    const needsDept = !user.department;
    return `
    <div class="min-h-screen flex items-center justify-center p-4 bg-[#F6F7F5] view-enter">
      <div class="w-full max-w-lg bg-white border-2 border-[#10231F] rounded-3xl p-6 sm:p-8 shadow-[0_6px_0_#10231F] space-y-6">
        <div class="space-y-1">
          <span class="px-2.5 py-0.5 rounded-md border-2 border-[#10231F] bg-[#FFC400] text-[10px] font-extrabold uppercase">Step 2 · Goal & Language</span>
          <h1 class="font-display text-2xl font-extrabold pt-1">Welcome, ${escapeHtml(user.full_name)}!</h1>
          <p class="text-sm text-[#455A55]">Pick your goal and language to launch your first lesson.</p>
        </div>

        <form id="onboardingForm" class="space-y-4">
          <div id="onbError" class="hidden p-3 rounded-xl border-2 border-[#10231F] bg-[#FF5436]/20 text-xs font-bold"></div>
          ${needsDept ? `
          <div>
            <label for="onbDept" class="block text-xs font-bold mb-1.5">Department</label>
            <select id="onbDept" required class="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm">
              <option value="">Select department...</option>
              <option value="CSE / IT">CSE / IT</option>
              <option value="ECE / EEE">ECE / EEE</option>
              <option value="Mechanical / Civil">Mechanical / Civil</option>
              <option value="Science / Commerce / Arts">Science / Commerce / Arts</option>
              <option value="Other / Beginner">Other / Beginner</option>
            </select>
          </div>` : ''}

          <div>
            <label class="block text-xs font-bold mb-1.5">Your Goal</label>
            <div class="grid gap-2">
              ${[
                { val: 'never', label: 'Start from zero — learn how code thinks' },
                { val: 'basics', label: 'Fix my basics — loops, conditions & lists' },
                { val: 'placements', label: 'Prepare for campus placements' }
              ].map((opt, idx) => `
                <label class="flex items-center gap-3 p-3 rounded-xl border-2 border-[#10231F] cursor-pointer hover:bg-[#F6F7F5]">
                  <input type="radio" name="exp" value="${opt.val}" ${idx === 0 ? 'checked' : ''} class="accent-[#D6249F]" />
                  <span class="text-sm font-bold">${opt.label}</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold mb-1.5">Choose Language</label>
            <div class="grid grid-cols-3 gap-2">
              <label class="p-3 rounded-xl border-2 border-[#10231F] bg-[#00B8A9]/20 cursor-pointer text-center">
                <input type="radio" name="lang" value="Python" checked class="sr-only" />
                <div class="font-display font-extrabold text-sm">Python</div>
                <div class="text-[10px] font-bold text-[#00B8A9]">Live</div>
              </label>
              <div class="p-3 rounded-xl border-2 border-[#D6DDD9] bg-[#F6F7F5] text-center opacity-60">
                <div class="font-display font-bold text-sm">C</div>
                <div class="text-[10px] font-bold">Coming soon</div>
              </div>
              <div class="p-3 rounded-xl border-2 border-[#D6DDD9] bg-[#F6F7F5] text-center opacity-60">
                <div class="font-display font-bold text-sm">Java</div>
                <div class="text-[10px] font-bold">Coming soon</div>
              </div>
            </div>
          </div>

          <button id="onbSubmitBtn" type="submit" class="btn-coral w-full py-3 rounded-xl text-sm">Start First Lesson →</button>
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
