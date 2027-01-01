// Phase 3: Full Auth Pages in Marble Run Theme (/signup, /signin, /forgot-password, /reset-password)
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { showToast } = global.LogicCraftUI;

  let googleClientId = null;
  let authBoxStep = 0;
  let authBoxTimer = null;

  const AUTH_DEMO_STATES = [
    { label: 'user_name', val: '"Ananya"', note: 'Printed on your verified certificate' },
    { label: 'department', val: '"ECE / EEE"', note: 'Tailored examples for your branch' },
    { label: 'track', val: 'Python 1 → 12', note: 'Saved securely on the server' }
  ];

  function startAuthBoxAnimation() {
    stopAuthBoxAnimation();
    authBoxTimer = setInterval(() => {
      authBoxStep = (authBoxStep + 1) % AUTH_DEMO_STATES.length;
      const el = document.getElementById('authMemoryPreview');
      if (el) el.innerHTML = renderAuthMemoryCard(AUTH_DEMO_STATES[authBoxStep]);
    }, 2800);
  }

  function stopAuthBoxAnimation() {
    if (authBoxTimer) { clearInterval(authBoxTimer); authBoxTimer = null; }
  }

  function renderAuthMemoryCard(cur) {
    return `
      <div class="memory-box !bg-white !text-[#10231F] p-5">
        <span class="memory-box-label">${escapeHtml(cur.label)}</span>
        <div class="font-mono text-xl font-extrabold pt-1">${escapeHtml(cur.val)}</div>
        <p class="text-xs text-[#455A55] mt-2">${escapeHtml(cur.note)}</p>
      </div>
    `;
  }

  function renderAuthSplitShell(formHtml) {
    const cur = AUTH_DEMO_STATES[authBoxStep];
    return `
    <div class="min-h-screen grid lg:grid-cols-12 bg-white view-enter">
      <!-- Desktop Left Panel: Ink Track + Memory Box (Hidden on Mobile) -->
      <aside class="hidden lg:flex lg:col-span-5 bg-[#10231F] text-white p-10 flex-col justify-between border-r-4 border-[#10231F]">
        <a href="/" data-route="/" class="flex items-center gap-3 w-fit">
          <span class="marble-ball w-10 h-10 text-base">L</span>
          <div class="leading-tight">
            <span class="font-display font-extrabold text-xl block">LogicCraft</span>
            <span class="text-xs font-bold text-[#FFC400] block">Powered by SYRA Solutions</span>
          </div>
        </a>

        <div class="space-y-6 max-w-sm">
          <h2 class="font-display text-3xl font-extrabold leading-tight">Learn the logic.<br/>Then any language.</h2>
          <div id="authMemoryPreview">${renderAuthMemoryCard(cur)}</div>
        </div>

        <p class="text-xs text-white/70">© ${new Date().getFullYear()} SYRA Solutions</p>
      </aside>

      <!-- Right Panel: Form -->
      <main class="lg:col-span-7 flex flex-col justify-center items-center p-4 sm:p-8 bg-[#F6F7F5]">
        <div class="w-full max-w-md space-y-5">
          <div class="flex items-center justify-between lg:hidden">
            <a href="/" data-route="/" class="flex items-center gap-2">
              <span class="marble-ball w-9 h-9 text-sm">L</span>
              <div class="leading-tight">
                <span class="font-display font-extrabold text-base block">LogicCraft</span>
                <span class="text-[10px] font-bold text-[#D6249F] block">Powered by SYRA Solutions</span>
              </div>
            </a>
            <a href="/" data-route="/" class="text-xs font-bold underline">← Home</a>
          </div>
          ${formHtml}
        </div>
      </main>
    </div>`;
  }

  function renderGoogleSection(modeLabel) {
    return `
      <div class="space-y-3">
        <div id="googleBtnWrap" class="w-full">
          <button id="googleFallbackBtn" type="button" class="btn-outline-ink w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2.5">
            <span>${modeLabel} with Google</span>
          </button>
        </div>
        <div class="relative flex items-center py-1">
          <div class="flex-grow border-t-2 border-[#D6DDD9]"></div>
          <span class="flex-shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-[#455A55]">or with email</span>
          <div class="flex-grow border-t-2 border-[#D6DDD9]"></div>
        </div>
      </div>
    `;
  }

  function renderSignUp() {
    return renderAuthSplitShell(`
      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 sm:p-8 shadow-[0_6px_0_#10231F] space-y-5">
        <div>
          <h1 class="font-display text-2xl font-extrabold">Create free account</h1>
          <p class="text-xs sm:text-sm text-[#455A55] mt-1">Your full name appears on your verified certificate.</p>
        </div>
        ${renderGoogleSection('Sign up')}
        <form id="signUpForm" class="space-y-3.5" novalidate>
          <div id="authInlineError" class="hidden p-3 rounded-xl border-2 border-[#10231F] bg-[#FF5436]/20 text-xs font-bold"></div>
          <div>
            <label for="suName" class="block text-xs font-bold mb-1">Full Name</label>
            <input id="suName" name="name" autocomplete="name" type="text" required placeholder="e.g., Ananya Sharma" class="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label for="suEmail" class="block text-xs font-bold mb-1">Email</label>
              <input id="suEmail" name="email" autocomplete="email" type="email" required placeholder="you@college.edu" class="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
            </div>
            <div>
              <label for="suDept" class="block text-xs font-bold mb-1">Department</label>
              <select id="suDept" name="department" class="w-full px-3 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none">
                <option value="CSE / IT">CSE / IT</option>
                <option value="ECE / EEE">ECE / EEE</option>
                <option value="Mechanical / Civil">Mechanical / Civil</option>
                <option value="Science / Commerce / Arts">Science / Commerce / Arts</option>
                <option value="Other / Beginner">Other / Beginner</option>
              </select>
            </div>
          </div>
          <div>
            <label for="suPass" class="block text-xs font-bold mb-1">Password</label>
            <div class="relative">
              <input id="suPass" name="new-password" autocomplete="new-password" type="password" required placeholder="Min 8 chars, letter + number" class="w-full px-3.5 py-2.5 pr-10 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
              <button type="button" data-toggle-pw="suPass" aria-label="Show password" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
            <div class="grid grid-cols-3 gap-1.5 pt-2 text-[11px] font-bold">
              <span id="ruleLen" class="text-[#455A55]">• 8+ chars</span>
              <span id="ruleNum" class="text-[#455A55]">• 1 number</span>
              <span id="ruleCase" class="text-[#455A55]">• 1 letter</span>
            </div>
          </div>
          <div>
            <label for="suConfirm" class="block text-xs font-bold mb-1">Confirm Password</label>
            <div class="relative">
              <input id="suConfirm" name="confirm-password" autocomplete="new-password" type="password" required placeholder="Re-enter password" class="w-full px-3.5 py-2.5 pr-10 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
              <button type="button" data-toggle-pw="suConfirm" aria-label="Show password" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
          </div>
          <label class="flex items-start gap-2.5 text-xs cursor-pointer pt-1">
            <input id="suTerms" type="checkbox" class="mt-0.5 accent-[#D6249F]" />
            <span>I accept the <button type="button" data-info-modal="terms" class="underline font-bold">Terms</button> and <button type="button" data-info-modal="privacy" class="underline font-bold">Privacy Policy</button>.</span>
          </label>
          <button id="suSubmitBtn" type="submit" class="btn-coral w-full py-2.5 rounded-xl text-sm">Create Free Account</button>
        </form>
        <p class="text-center text-xs text-[#455A55]">
          Already have an account? <a href="/signin" data-route="/signin" class="font-bold text-[#10231F] underline decoration-2 decoration-[#D6249F]">Sign In</a>
        </p>
      </div>
    `);
  }

  function renderSignIn() {
    return renderAuthSplitShell(`
      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 sm:p-8 shadow-[0_6px_0_#10231F] space-y-5">
        <div>
          <h1 class="font-display text-2xl font-extrabold">Sign In</h1>
          <p class="text-xs sm:text-sm text-[#455A55] mt-1">Continue right where your marble stopped.</p>
        </div>
        ${renderGoogleSection('Sign in')}
        <form id="signInForm" class="space-y-4" novalidate>
          <div id="authInlineError" class="hidden p-3 rounded-xl border-2 border-[#10231F] bg-[#FF5436]/20 text-xs font-bold"></div>
          <div>
            <label for="siEmail" class="block text-xs font-bold mb-1">Email</label>
            <input id="siEmail" name="email" autocomplete="email" type="email" required placeholder="you@college.edu" class="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
          </div>
          <div>
            <div class="flex items-center justify-between mb-1">
              <label for="siPass" class="block text-xs font-bold">Password</label>
              <a href="/forgot-password" data-route="/forgot-password" class="text-xs font-bold underline decoration-[#D6249F]">Forgot password?</a>
            </div>
            <div class="relative">
              <input id="siPass" name="current-password" autocomplete="current-password" type="password" required placeholder="Enter password" class="w-full px-3.5 py-2.5 pr-10 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
              <button type="button" data-toggle-pw="siPass" aria-label="Show password" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
          </div>
          <button id="siSubmitBtn" type="submit" class="btn-coral w-full py-2.5 rounded-xl text-sm">Sign In</button>
        </form>
        <p class="text-center text-xs text-[#455A55]">
          New here? <a href="/signup" data-route="/signup" class="font-bold text-[#10231F] underline decoration-2 decoration-[#D6249F]">Create free account</a>
        </p>
      </div>
    `);
  }

  function renderForgotPassword() {
    return renderAuthSplitShell(`
      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 sm:p-8 shadow-[0_6px_0_#10231F] space-y-5">
        <div>
          <h1 class="font-display text-2xl font-extrabold">Forgot password?</h1>
          <p class="text-xs sm:text-sm text-[#455A55] mt-1">We will generate a reset link for your email.</p>
        </div>
        <form id="forgotForm" class="space-y-4">
          <div id="authInlineError" class="hidden p-3 rounded-xl border-2 border-[#10231F] bg-[#FF5436]/20 text-xs font-bold"></div>
          <div id="forgotSuccess" class="hidden p-3.5 rounded-xl border-2 border-[#10231F] bg-[#00B8A9]/20 text-xs font-bold space-y-2"></div>
          <div>
            <label for="fpEmail" class="block text-xs font-bold mb-1">Email</label>
            <input id="fpEmail" name="email" autocomplete="email" type="email" required placeholder="you@college.edu" class="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
          </div>
          <button id="fpSubmitBtn" type="submit" class="btn-coral w-full py-2.5 rounded-xl text-sm">Send Reset Link</button>
        </form>
        <p class="text-center text-xs"><a href="/signin" data-route="/signin" class="font-bold underline">← Back to Sign In</a></p>
      </div>
    `);
  }

  function renderResetPassword() {
    return renderAuthSplitShell(`
      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 sm:p-8 shadow-[0_6px_0_#10231F] space-y-5">
        <div>
          <h1 class="font-display text-2xl font-extrabold">Set new password</h1>
          <p class="text-xs sm:text-sm text-[#455A55] mt-1">Minimum 8 characters.</p>
        </div>
        <form id="resetForm" class="space-y-4">
          <div id="authInlineError" class="hidden p-3 rounded-xl border-2 border-[#10231F] bg-[#FF5436]/20 text-xs font-bold"></div>
          <div>
            <label for="rpPass" class="block text-xs font-bold mb-1">New Password</label>
            <div class="relative">
              <input id="rpPass" name="new-password" autocomplete="new-password" type="password" required minlength="8" class="w-full px-3.5 py-2.5 pr-10 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
              <button type="button" data-toggle-pw="rpPass" aria-label="Show password" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
          </div>
          <div>
            <label for="rpConfirm" class="block text-xs font-bold mb-1">Confirm Password</label>
            <input id="rpConfirm" name="confirm-password" autocomplete="new-password" type="password" required minlength="8" class="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm focus:outline-none" />
          </div>
          <button id="rpSubmitBtn" type="submit" class="btn-coral w-full py-2.5 rounded-xl text-sm">Update Password</button>
        </form>
      </div>
    `);
  }

  function showErr(msg) {
    const el = document.getElementById('authInlineError');
    if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  }

  function bindAuthEvents(onAuthSuccess) {
    startAuthBoxAnimation();

    document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
      btn.onclick = () => {
        const inp = document.getElementById(btn.dataset.togglePw);
        if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
      };
    });

    const gBtn = document.getElementById('googleFallbackBtn');
    if (gBtn) {
      global.LogicCraftAPI.getAuthConfig().then(cfg => {
        googleClientId = cfg.google_client_id;
        if (googleClientId && global.google && global.google.accounts && global.google.accounts.id) {
          global.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: async (response) => {
              try {
                const res = await global.LogicCraftAPI.googleSignin(response.credential);
                global.LogicCraftAPI.setToken(res.access_token);
                stopAuthBoxAnimation();
                onAuthSuccess(res.user, false);
              } catch (err) { showErr(err.message); }
            }
          });
          global.google.accounts.id.renderButton(document.getElementById('googleBtnWrap'), { theme: 'outline', size: 'large', width: '100%' });
        }
      }).catch(() => {});
      gBtn.onclick = () => {
        if (!googleClientId) showErr('Google Sign-In activates once GOOGLE_CLIENT_ID is set in .env.');
      };
    }

    const suPass = document.getElementById('suPass');
    if (suPass) {
      suPass.addEventListener('input', () => {
        const v = suPass.value || '';
        const setRule = (id, ok) => {
          const el = document.getElementById(id);
          if (el) el.className = ok ? 'text-[#00B8A9]' : 'text-[#455A55]';
        };
        setRule('ruleLen', v.length >= 8);
        setRule('ruleNum', /\d/.test(v));
        setRule('ruleCase', /[A-Za-z]/.test(v));
      });
    }

    const suForm = document.getElementById('signUpForm');
    if (suForm) {
      suForm.onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('suName').value.trim();
        const email = document.getElementById('suEmail').value.trim();
        const dept = document.getElementById('suDept').value;
        const pw = document.getElementById('suPass').value;
        const conf = document.getElementById('suConfirm').value;
        const terms = document.getElementById('suTerms').checked;

        if (name.length < 2) return showErr('Please enter your full name.');
        if (!email.includes('@')) return showErr('Please enter a valid email address.');
        if (pw.length < 8 || !/\d/.test(pw) || !/[A-Za-z]/.test(pw)) return showErr('Password must be 8+ chars with a letter and number.');
        if (pw !== conf) return showErr('Passwords do not match.');
        if (!terms) return showErr('Please accept the Terms and Privacy Policy.');

        const btn = document.getElementById('suSubmitBtn');
        btn.disabled = true; btn.textContent = 'Creating account...';
        try {
          const res = await global.LogicCraftAPI.signup({ full_name: name, email, department: dept, password: pw, terms_accepted: true });
          global.LogicCraftAPI.setToken(res.access_token);
          stopAuthBoxAnimation();
          showToast('Account created!', 'success');
          onAuthSuccess(res.user, true);
        } catch (err) {
          showErr(err.message);
          btn.disabled = false; btn.textContent = 'Create Free Account';
        }
      };
    }

    const siForm = document.getElementById('signInForm');
    if (siForm) {
      siForm.onsubmit = async (e) => {
        e.preventDefault();
        const email = document.getElementById('siEmail').value.trim();
        const pw = document.getElementById('siPass').value;
        if (!email || !pw) return showErr('Email or password is incorrect');
        const btn = document.getElementById('siSubmitBtn');
        btn.disabled = true; btn.textContent = 'Signing in...';
        try {
          const res = await global.LogicCraftAPI.signin({ email, password: pw });
          global.LogicCraftAPI.setToken(res.access_token);
          stopAuthBoxAnimation();
          showToast(`Welcome back, ${res.user.full_name}!`, 'success');
          onAuthSuccess(res.user, false);
        } catch (err) {
          showErr(err.message || 'Email or password is incorrect');
          btn.disabled = false; btn.textContent = 'Sign In';
        }
      };
    }

    const fpForm = document.getElementById('forgotForm');
    if (fpForm) {
      fpForm.onsubmit = async (e) => {
        e.preventDefault();
        const email = document.getElementById('fpEmail').value.trim();
        const btn = document.getElementById('fpSubmitBtn');
        btn.disabled = true; btn.textContent = 'Sending...';
        try {
          const res = await global.LogicCraftAPI.forgotPassword(email);
          const okBox = document.getElementById('forgotSuccess');
          okBox.innerHTML = `<div>${escapeHtml(res.message)}</div>`;
          if (res.dev_reset_url) okBox.innerHTML += `<a href="${escapeHtml(res.dev_reset_url)}" class="inline-block underline">Dev Reset Link →</a>`;
          okBox.classList.remove('hidden');
        } catch (err) { showErr(err.message); }
        finally { btn.disabled = false; btn.textContent = 'Send Reset Link'; }
      };
    }

    const rpForm = document.getElementById('resetForm');
    if (rpForm) {
      rpForm.onsubmit = async (e) => {
        e.preventDefault();
        const token = global.LogicCraftRouter.getQueryParam('token') || '';
        const pw = document.getElementById('rpPass').value;
        const conf = document.getElementById('rpConfirm').value;
        if (!token) return showErr('Missing reset token in URL.');
        if (pw.length < 8) return showErr('Password must be at least 8 characters.');
        if (pw !== conf) return showErr('Passwords do not match.');
        const btn = document.getElementById('rpSubmitBtn');
        btn.disabled = true; btn.textContent = 'Updating...';
        try {
          await global.LogicCraftAPI.resetPassword(token, pw);
          showToast('Password updated! Please sign in.', 'success');
          global.LogicCraftRouter.navigate('/signin');
        } catch (err) {
          showErr(err.message);
          btn.disabled = false; btn.textContent = 'Update Password';
        }
      };
    }
  }

  global.LogicCraftAuth = { renderSignUp, renderSignIn, renderForgotPassword, renderResetPassword, bindAuthEvents, stopAuthBoxAnimation };
})(window);
