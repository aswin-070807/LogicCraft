// Public /verify and /verify/<id> Page (Marble Run Theme)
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
          msg: `Verified! Issued to ${res.holder_name} (${res.department || 'Any Department'}) for ${res.track_name} on ${res.issued_date}.`
        };
      } else {
        verifyResult = { valid: false, msg: `No issued certificate found for "${clean}".` };
      }
    } catch (err) {
      verifyResult = { valid: false, msg: err.message };
    }
    rerender();
  }

  function renderVerify(prefs, prefillId) {
    const effectiveId = prefillId || verifyInput;
    if (prefillId && prefillId.toUpperCase() !== lastCheckedId) {
      verifyInput = prefillId;
    }
    return `
      ${renderPublicTopBar(prefs)}
      <main class="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-16 view-enter">
        <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 sm:p-8 shadow-[0_6px_0_#10231F] space-y-5">
          <div class="flex items-center gap-3">
            <span class="marble-ball w-11 h-11 text-base">✓</span>
            <div>
              <h1 class="font-display text-2xl font-extrabold">Verify a Certificate</h1>
              <p class="text-xs sm:text-sm text-[#455A55]">Enter any <span class="font-mono font-bold">LC-YYYY-PY-XXXXXX</span> ID.</p>
            </div>
          </div>

          <form id="verifyPageForm" class="flex flex-col sm:flex-row gap-3">
            <input id="verifyPageInput" type="text" value="${escapeHtml(effectiveId)}" placeholder="LC-2027-PY-SAMPLE" class="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#10231F] bg-white text-sm font-mono focus:outline-none" />
            <button type="submit" class="btn-coral px-6 py-2.5 rounded-xl text-sm shrink-0">Verify ID</button>
          </form>

          ${verifyResult ? `
            <div class="p-4 rounded-xl border-2 border-[#10231F] text-xs sm:text-sm font-bold ${verifyResult.valid ? 'bg-[#00B8A9]/25 text-[#10231F]' : 'bg-[#FF5436]/20 text-[#10231F]'}">
              ${escapeHtml(verifyResult.msg)}
            </div>` : ''}

          <div class="pt-3 border-t-2 border-[#D6DDD9] flex items-center justify-between text-xs font-bold">
            <a href="/" data-route="/" class="underline decoration-2 decoration-[#D6249F]">← Back to Home</a>
            <span class="text-[#455A55]">Sample: <span class="font-mono">LC-2027-PY-SAMPLE</span></span>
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
  }

  global.LogicCraftVerify = { renderVerify, bindVerifyEvents };
})(window);
