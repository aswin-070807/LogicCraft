// Frosted Glass Auth Pages (/signup, /signin, /forgot-password, /reset-password)
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { renderBrandLogo, showToast } = global.LogicCraftUI;

  let googleClientId = null;
  let authBoxStep = 0;
  let authBoxTimer = null;

  const AUTH_DEMO_STATES = [
    { label: 'user_name', type: 'str', val: '"Ananya"', note: 'Printed on your verified certificate' },
    { label: 'department', type: 'str', val: '"ECE / EEE"', note: 'Tailored examples for your branch' },
    { label: 'track', type: 'range', val: 'Modules 1 → 12', note: 'Saved securely on the server' }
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
      <div class="memory-box !bg-white/85 !text-[#16181E] p-5 memory-box-active tryit-animate">
        <span class="memory-box-label">${escapeHtml(cur.label)}</span>
        <span class="memory-box-type !bg-black/5 !text-[#5C6270]">${escapeHtml(cur.type)}</span>
        <div class="font-mono text-xl font-bold pt-2">${escapeHtml(cur.val)}</div>
        <p class="text-xs text-[#5C6270] mt-2">${escapeHtml(cur.note)}</p>
      </div>
    `;
  }

  function renderAuthSplitShell(formHtml) {
    const cur = AUTH_DEMO_STATES[authBoxStep];
    return `
    <div class="min-h-screen p-3 sm:p-6 flex items-center justify-center view-enter">
      <div class="max-w-5xl w-full lc-glass-strong !rounded-[32px] overflow-hidden grid lg:grid-cols-12">
        <!-- Left Ambient Glass Showcase (Hidden on Mobile) -->
        <aside class="hidden lg:flex lg:col-span-5 lc-art-sunrise p-9 flex-col justify-between text-[#16181E]">
          <a href="/" data-route="/" class="flex items-center gap-3 w-fit group">
            ${renderBrandLogo('w-10 h-10')}
            <div class="leading-tight">
              <span class="font-display font-bold text-lg block">LogicCraft</span>
              <span class="text-xs font-medium opacity-75 block">Powered by SYRA Solutions</span>
            </div>
          </a>

          <div class="space-y-6 max-w-sm">
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 text-[11px] font-bold">
              <span class="lc-orb w-2.5 h-2.5"></span>
              Visual Execution Studio
            </span>
            <h2 class="font-display text-3xl font-extrabold leading-tight">Learn the logic.<br/>Then any language.</h2>
            <div id="authMemoryPreview">${renderAuthMemoryCard(cur)}</div>
            <ul class="space-y-2 text-xs font-semibold opacity-80">
              <li class="flex items-center gap-2">• 12 interactive visual modules</li>
              <li class="flex items-center gap-2">• 3 applied capstone stations</li>
              <li class="flex items-center gap-2">• QR-verified completion credential</li>
            </ul>
          </div>

          <p class="text-xs opacity-65">© ${new Date().getFullYear()} SYRA Solutions</p>
        </aside>

        <!-- Right Panel: Form -->
        <main class="lg:col-span-7 p-5 sm:p-10 flex flex-col justify-center">
          <div class="w-full max-w-md mx-auto space-y-6">
            <div class="flex items-center justify-between gap-2">
              <a href="/" data-route="/" class="flex items-center gap-2 lg:hidden">
                ${renderBrandLogo('w-8 h-8')}
                <span class="font-display font-bold text-base">LogicCraft</span>
              </a>
              <div class="flex items-center gap-2 ml-auto">
                <a href="/" data-route="/" class="btn-glass px-3.5 py-1.5 text-xs">← Home</a>
                <button id="themeToggleBtn" type="button" aria-label="Toggle theme" class="btn-glass-icon w-9 h-9">
                  <i data-lucide="moon" class="w-4 h-4 dark:hidden"></i>
                  <i data-lucide="sun" class="w-4 h-4 hidden dark:inline text-[#F5B82E]"></i>
                </button>
              </div>
            </div>
            ${formHtml}
          </div>
        </main>
      </div>
    </div>`;
  }

  function renderGoogleSection(modeLabel) {
    return `
      <div class="space-y-3">
        <div id="googleBtnWrap" class="w-full">
          <button id="googleFallbackBtn" type="button" class="btn-glass w-full py-2.5 px-4 text-xs sm:text-sm">
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#FF6B57" d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.3-2.05 3.01l3.31 2.57c1.93-1.78 3.04-4.4 3.04-7.5 0-.72-.07-1.42-.19-2.08H12z"/>
              <path fill="#16B896" d="M6.53 14.32l-.75.57-2.64 2.06C4.78 20.22 8.13 22 12 22c2.7 0 4.96-.89 6.62-2.42l-3.31-2.57c-.9.6-2.05.97-3.31.97-2.54 0-4.69-1.71-5.47-4.01z"/>
              <path fill="#F5B82E" d="M3.14 7.05C2.41 8.51 2 10.2 2 12s.41 3.49 1.14 4.95c0 .01 3.39-2.63 3.39-2.63-.2-.6-.31-1.24-.31-1.92 0-.68.11-1.32.31-1.92L3.14 7.05z"/>
              <path fill="#E2549A" d="M12 5.98c1.47 0 2.78.51 3.82 1.5l2.86-2.86C16.95 3.01 14.7 2 12 2 8.13 2 4.78 3.78 3.14 7.05l3.39 2.63C7.31 7.69 9.46 5.98 12 5.98z"/>
            </svg>
            <span>${modeLabel} with Google</span>
          </button>
        </div>
        <div class="relative flex items-center py-1">
          <div class="flex-grow border-t border-black/10 dark:border-white/10"></div>
          <span class="flex-shrink mx-3 text-[11px] font-bold uppercase tracking-wider lc-text-soft">or with email</span>
          <div class="flex-grow border-t border-black/10 dark:border-white/10"></div>
        </div>
      </div>
    `;
  }

  function renderSignUp() {
    return renderAuthSplitShell(`
      <div class="space-y-5">
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold">Create free account</h1>
          <p class="text-xs sm:text-sm lc-text-muted mt-1">Your full name appears on your verified certificate.</p>
        </div>
        ${renderGoogleSection('Sign up')}
        <form id="signUpForm" class="space-y-3.5" novalidate>
          <div id="authInlineError" class="hidden p-3.5 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/35 text-xs font-semibold"></div>
          <div>
            <label for="suName" class="block text-xs font-semibold mb-1">Full Name</label>
            <input id="suName" name="name" autocomplete="name" type="text" required placeholder="e.g., Ananya Sharma" class="lc-input px-4 py-2.5 text-sm" />
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label for="suEmail" class="block text-xs font-semibold mb-1">Email</label>
              <input id="suEmail" name="email" autocomplete="email" type="email" required placeholder="you@college.edu" class="lc-input px-4 py-2.5 text-sm" />
            </div>
            <div>
              <label for="suDept" class="block text-xs font-semibold mb-1">Department</label>
              <select id="suDept" name="department" class="lc-input px-3.5 py-2.5 text-sm">
                <option value="CSE / IT">CSE / IT</option>
                <option value="ECE / EEE">ECE / EEE</option>
                <option value="Mechanical / Civil">Mechanical / Civil</option>
                <option value="Science / Commerce / Arts">Science / Commerce / Arts</option>
                <option value="Other / Beginner">Other / Beginner</option>
              </select>
            </div>
          </div>
          <div>
            <label for="suPass" class="block text-xs font-semibold mb-1">Password</label>
            <div class="relative">
              <input id="suPass" name="new-password" autocomplete="new-password" type="password" required placeholder="Min 8 chars, letter + number" class="lc-input px-4 py-2.5 pr-10 text-sm" />
              <button type="button" data-toggle-pw="suPass" aria-label="Show password" class="absolute right-3 top-1/2 -translate-y-1/2 p-1 lc-text-muted hover:text-[var(--text)]"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
            <div class="grid grid-cols-3 gap-1.5 pt-2">
              <div id="pwBar1" class="h-1.5 rounded-full bg-black/10 dark:bg-white/10 transition-colors"></div>
              <div id="pwBar2" class="h-1.5 rounded-full bg-black/10 dark:bg-white/10 transition-colors"></div>
              <div id="pwBar3" class="h-1.5 rounded-full bg-black/10 dark:bg-white/10 transition-colors"></div>
            </div>
            <div class="grid grid-cols-3 gap-1.5 pt-1.5 text-[11px] font-medium">
              <span id="ruleLen" class="lc-text-muted">• 8+ chars</span>
              <span id="ruleNum" class="lc-text-muted">• 1 number</span>
              <span id="ruleCase" class="lc-text-muted">• 1 letter</span>
            </div>
          </div>
          <div>
            <label for="suConfirm" class="block text-xs font-semibold mb-1">Confirm Password</label>
            <div class="relative">
              <input id="suConfirm" name="confirm-password" autocomplete="new-password" type="password" required placeholder="Re-enter password" class="lc-input px-4 py-2.5 pr-10 text-sm" />
              <button type="button" data-toggle-pw="suConfirm" aria-label="Show password" class="absolute right-3 top-1/2 -translate-y-1/2 p-1 lc-text-muted hover:text-[var(--text)]"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
          </div>
          <label class="flex items-start gap-2.5 text-xs cursor-pointer pt-1">
            <input id="suTerms" type="checkbox" class="mt-0.5 accent-[#E2549A]" />
            <span>I accept the <button type="button" data-info-modal="terms" class="underline font-semibold">Terms</button> and <button type="button" data-info-modal="privacy" class="underline font-semibold">Privacy Policy</button>.</span>
          </label>
          <button id="suSubmitBtn" type="submit" class="btn-primary w-full py-3 text-sm">Create Free Account</button>
        </form>
        <p class="text-center text-xs lc-text-muted">
          Already have an account? <a href="/signin" data-route="/signin" class="font-bold lc-text-magenta hover:underline">Sign In</a>
        </p>
      </div>
    `);
  }

  function renderSignIn() {
    return renderAuthSplitShell(`
      <div class="space-y-5">
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold">Welcome back</h1>
          <p class="text-xs sm:text-sm lc-text-muted mt-1">Resume your execution curriculum seamlessly.</p>
        </div>
        ${renderGoogleSection('Sign in')}
        <form id="signInForm" class="space-y-4" novalidate>
          <div id="authInlineError" class="hidden p-3.5 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/35 text-xs font-semibold"></div>
          <div>
            <label for="siEmail" class="block text-xs font-semibold mb-1">Email</label>
            <input id="siEmail" name="email" autocomplete="email" type="email" required placeholder="you@college.edu" class="lc-input px-4 py-2.5 text-sm" />
          </div>
          <div>
            <div class="flex items-center justify-between mb-1">
              <label for="siPass" class="block text-xs font-semibold">Password</label>
              <a href="/forgot-password" data-route="/forgot-password" class="text-xs font-semibold lc-text-magenta hover:underline">Forgot password?</a>
            </div>
            <div class="relative">
              <input id="siPass" name="current-password" autocomplete="current-password" type="password" required placeholder="Enter password" class="lc-input px-4 py-2.5 pr-10 text-sm" />
              <button type="button" data-toggle-pw="siPass" aria-label="Show password" class="absolute right-3 top-1/2 -translate-y-1/2 p-1 lc-text-muted hover:text-[var(--text)]"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
          </div>
          <button id="siSubmitBtn" type="submit" class="btn-primary w-full py-3 text-sm">Sign In</button>
        </form>
        <p class="text-center text-xs lc-text-muted">
          New here? <a href="/signup" data-route="/signup" class="font-bold lc-text-magenta hover:underline">Create free account</a>
        </p>
      </div>
    `);
  }

  function renderForgotPassword() {
    return renderAuthSplitShell(`
      <div class="space-y-5">
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold">Forgot password?</h1>
          <p class="text-xs sm:text-sm lc-text-muted mt-1">We will generate a reset link for your email.</p>
        </div>
        <form id="forgotForm" class="space-y-4">
          <div id="authInlineError" class="hidden p-3.5 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/35 text-xs font-semibold"></div>
          <div id="forgotSuccess" class="hidden p-3.5 rounded-2xl bg-[#16B896]/18 border border-[#16B896]/35 text-xs font-semibold space-y-2"></div>
          <div>
            <label for="fpEmail" class="block text-xs font-semibold mb-1">Email</label>
            <input id="fpEmail" name="email" autocomplete="email" type="email" required placeholder="you@college.edu" class="lc-input px-4 py-2.5 text-sm" />
          </div>
          <button id="fpSubmitBtn" type="submit" class="btn-primary w-full py-3 text-sm">Send Reset Link</button>
        </form>
        <p class="text-center text-xs"><a href="/signin" data-route="/signin" class="font-bold lc-text-magenta hover:underline">← Back to Sign In</a></p>
      </div>
    `);
  }

  function renderResetPassword() {
    return renderAuthSplitShell(`
      <div class="space-y-5">
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold">Set new password</h1>
          <p class="text-xs sm:text-sm lc-text-muted mt-1">Minimum 8 characters.</p>
        </div>
        <form id="resetForm" class="space-y-4">
          <div id="authInlineError" class="hidden p-3.5 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/35 text-xs font-semibold"></div>
          <div>
            <label for="rpPass" class="block text-xs font-semibold mb-1">New Password</label>
            <div class="relative">
              <input id="rpPass" name="new-password" autocomplete="new-password" type="password" required minlength="8" class="lc-input px-4 py-2.5 pr-10 text-sm" />
              <button type="button" data-toggle-pw="rpPass" aria-label="Show password" class="absolute right-3 top-1/2 -translate-y-1/2 p-1 lc-text-muted hover:text-[var(--text)]"><i data-lucide="eye" class="w-4 h-4"></i></button>
            </div>
          </div>
          <div>
            <label for="rpConfirm" class="block text-xs font-semibold mb-1">Confirm Password</label>
            <input id="rpConfirm" name="confirm-password" autocomplete="new-password" type="password" required minlength="8" class="lc-input px-4 py-2.5 text-sm" />
          </div>
          <button id="rpSubmitBtn" type="submit" class="btn-primary w-full py-3 text-sm">Update Password</button>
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
        const okLen = v.length >= 8;
        const okNum = /\d/.test(v);
        const okCase = /[A-Za-z]/.test(v);
        const count = [okLen, okNum, okCase].filter(Boolean).length;

        const setRule = (id, ok) => {
          const el = document.getElementById(id);
          if (el) el.className = ok ? 'lc-text-teal font-semibold' : 'lc-text-muted';
        };
        setRule('ruleLen', okLen);
        setRule('ruleNum', okNum);
        setRule('ruleCase', okCase);

        ['pwBar1', 'pwBar2', 'pwBar3'].forEach((id, idx) => {
          const bar = document.getElementById(id);
          if (!bar) return;
          if (idx < count) {
            bar.className = `h-1.5 rounded-full transition-colors ${count === 3 ? 'bg-[#16B896]' : count === 2 ? 'bg-[#F5B82E]' : 'bg-[#FF6B57]'}`;
          } else {
            bar.className = 'h-1.5 rounded-full bg-black/10 dark:bg-white/10 transition-colors';
          }
        });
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
          if (res.dev_reset_url) okBox.innerHTML += `<a href="${escapeHtml(res.dev_reset_url)}" class="inline-block underline font-bold">Dev Reset Link →</a>`;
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
