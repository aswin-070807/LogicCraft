// Frosted Glass Public /verify and /verify/<id> Page
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { renderPublicTopBar, renderFooter } = global.LogicCraftUI;

  let verifyInput = '';
  let verifyResult = null;
  let lastCheckedId = '';

  async function runVerifyLookup(certId, rerender) {
    const clean = String(certId || '').trim().toUpperCase();
    lastCheckedId = clean;
    if (!clean) {
      verifyResult = { valid: false, msg: 'Please enter a Certificate ID (format: LC-2027-PY-XXXXXX).' };
      rerender();
      return;
    }
    try {
      const res = await global.LogicCraftAPI.verifyCert(clean);
      if (res.valid) {
        verifyResult = {
          valid: true,
          cert: res,
          msg: `Verified! Issued to ${res.holder_name} (${res.department || 'Any Department'}) for ${res.track_name} on ${res.issued_date}.`
        };
      } else {
        verifyResult = { valid: false, msg: `No issued certificate found for "${clean}".` };
      }
    } catch (err) {
      verifyResult = { valid: false, msg: err.message };
    }
    const mount = document.getElementById('verifyResultMount');
    if (mount) {
      mount.innerHTML = renderVerifyResultInner();
      if (global.lucide && typeof global.lucide.createIcons === 'function') {
        global.lucide.createIcons({ nodes: [mount] });
      }
    } else if (typeof rerender === 'function') {
      rerender();
    }
  }

  function renderVerifyResultInner() {
    if (!verifyResult) return '';
    if (verifyResult.valid && verifyResult.cert) {
      return `
        <div class="rounded-3xl bg-[#16B896]/14 border border-[#16B896]/35 p-5 space-y-4 tryit-animate">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16B896]/22 lc-text-teal text-xs font-bold">
              <i data-lucide="check-circle-2" class="w-4 h-4"></i> Valid Credential
            </span>
            <span class="font-mono text-xs font-bold">${escapeHtml(verifyResult.cert.cert_code)}</span>
          </div>
          <div class="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div class="lc-glass-subtle !rounded-2xl p-3.5">
              <div class="text-[10px] font-bold uppercase lc-text-soft">Holder</div>
              <div class="font-display font-bold mt-0.5">${escapeHtml(verifyResult.cert.holder_name)}</div>
            </div>
            <div class="lc-glass-subtle !rounded-2xl p-3.5">
              <div class="text-[10px] font-bold uppercase lc-text-soft">Department</div>
              <div class="font-semibold mt-0.5">${escapeHtml(verifyResult.cert.department || 'Any Department')}</div>
            </div>
            <div class="lc-glass-subtle !rounded-2xl p-3.5">
              <div class="text-[10px] font-bold uppercase lc-text-soft">Track Completed</div>
              <div class="font-semibold mt-0.5">${escapeHtml(verifyResult.cert.track_name)}</div>
            </div>
            <div class="lc-glass-subtle !rounded-2xl p-3.5">
              <div class="text-[10px] font-bold uppercase lc-text-soft">Issued On</div>
              <div class="font-mono font-semibold mt-0.5">${escapeHtml(verifyResult.cert.issued_date)}</div>
            </div>
          </div>
        </div>`;
    }
    return `
      <div class="p-4 rounded-2xl bg-[#FF6B57]/18 border border-[#FF6B57]/35 text-xs sm:text-sm font-semibold flex items-center gap-2.5 tryit-animate">
        <i data-lucide="alert-circle" class="w-4 h-4 shrink-0 text-[#E14A35]"></i>
        <span>${escapeHtml(verifyResult.msg)}</span>
      </div>`;
  }

  function renderVerify(prefs, prefillId, currentUser) {
    const effectiveId = prefillId || verifyInput;
    const sampleId = `LC-${new Date().getFullYear()}-PY-SAMPLE`;
    if (prefillId && prefillId.toUpperCase() !== lastCheckedId) {
      verifyInput = prefillId;
    }
    return `
      ${renderPublicTopBar(prefs, currentUser)}
      <main class="flex-1 py-12 sm:py-16 px-4 sm:px-6 view-enter">
        <div class="max-w-2xl mx-auto lc-glass-strong p-6 sm:p-8 space-y-6">
          <div class="flex items-center gap-3.5">
            <span class="lc-orb w-12 h-12 text-lg"><i data-lucide="shield-check" class="w-5 h-5"></i></span>
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider lc-text-magenta">Official Registry</span>
              <h1 class="font-display text-2xl sm:text-3xl font-bold">Verify a Certificate</h1>
              <p class="text-xs sm:text-sm lc-text-muted">Enter any <span class="font-mono font-semibold">LC-YYYY-PY-XXXXXX</span> certificate ID.</p>
            </div>
          </div>

          <form id="verifyPageForm" class="flex flex-col sm:flex-row gap-3">
            <input id="verifyPageInput" type="text" value="${escapeHtml(effectiveId)}" placeholder="${sampleId}" class="lc-input !rounded-full flex-1 px-5 py-3 text-sm font-mono uppercase" />
            <button type="submit" class="btn-primary px-6 py-3 text-sm shrink-0">
              <i data-lucide="search" class="w-4 h-4"></i>
              <span>Verify ID</span>
            </button>
          </form>

          <div id="verifyResultMount">${renderVerifyResultInner()}</div>

          <div class="pt-4 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
            <a href="/" data-route="/" class="lc-text-magenta hover:underline">← Back to Home</a>
            <button id="fillSampleCertBtn" type="button" class="btn-glass px-3.5 py-1.5 text-xs font-mono">Try ${sampleId}</button>
          </div>
        </div>
      </main>
      ${renderFooter()}
    `;
  }

  function bindVerifyEvents(rerender, prefillId) {
    if (prefillId && prefillId.toUpperCase() !== lastCheckedId) {
      runVerifyLookup(prefillId, rerender);
    }
    const form = document.getElementById('verifyPageForm');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        verifyInput = (document.getElementById('verifyPageInput').value || '').trim();
        runVerifyLookup(verifyInput, rerender);
      };
    }
    const sampleBtn = document.getElementById('fillSampleCertBtn');
    if (sampleBtn) {
      sampleBtn.onclick = () => {
        const sampleId = `LC-${new Date().getFullYear()}-PY-SAMPLE`;
        verifyInput = sampleId;
        const inp = document.getElementById('verifyPageInput');
        if (inp) inp.value = sampleId;
        runVerifyLookup(sampleId, rerender);
      };
    }
  }

  global.LogicCraftVerify = { renderVerify, bindVerifyEvents };
})(window);
