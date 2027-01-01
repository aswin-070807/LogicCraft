// Phase 4 & 5: Profile (/profile) — Marble Run Badges, Projects, Scannable QR Certificate, Log Out
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { showToast } = global.LogicCraftUI;

  function renderProfile(user) {
    const badges = global.LogicCraftBadges || [];
    const projects = global.LogicCraftProjects || [];
    const cert = user.certificate;
    const previewCode = cert ? cert.cert_code : `LC-${new Date().getFullYear()}-PY-PREVIEW`;

    return `
    <div class="view-enter space-y-6">
      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_4px_0_#10231F]">
        <div>
          <h1 class="font-display text-2xl font-extrabold">${escapeHtml(user.full_name)}</h1>
          <p class="text-xs sm:text-sm text-[#455A55]">${escapeHtml(user.email)} · ${escapeHtml(user.department || 'Beginner')}</p>
        </div>
        <button id="profileLogoutBtn" type="button" class="btn-outline-ink px-4 py-2 rounded-xl text-xs w-fit">Log Out</button>
      </div>

      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 space-y-3">
        <h2 class="font-display font-bold text-base">Name on Certificate</h2>
        <form id="profileNameForm" class="flex flex-col sm:flex-row gap-3 max-w-lg">
          <input id="profileNameInput" type="text" value="${escapeHtml(user.full_name)}" required class="flex-1 px-3.5 py-2 rounded-xl border-2 border-[#10231F] text-sm" />
          <button type="submit" class="btn-coral px-5 py-2 rounded-xl text-xs">Update Name</button>
        </form>
      </div>

      <div class="bg-white border-2 border-[#10231F] rounded-3xl p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-display font-bold text-lg">Python Basics Certificate</h2>
            <p class="text-xs text-[#455A55]">${cert ? `Official ID: ${cert.cert_code}` : 'Preview — complete all 12 units in Learn to unlock.'}</p>
          </div>
          <div class="flex gap-2">
            <a href="/verify/${encodeURIComponent(previewCode)}" data-route="/verify/${encodeURIComponent(previewCode)}" class="btn-outline-ink px-3.5 py-2 rounded-xl text-xs">Open /verify</a>
            <button id="downloadCertPngBtn" type="button" class="btn-teal px-4 py-2 rounded-xl text-xs">Download PNG</button>
          </div>
        </div>
        <div class="rounded-2xl overflow-hidden border-2 border-[#10231F]">
          <canvas id="profileCertCanvas" class="w-full h-auto block"></canvas>
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <div class="bg-white border-2 border-[#10231F] rounded-2xl p-5 space-y-3">
          <h3 class="font-display font-bold text-base">Badges</h3>
          <div class="grid grid-cols-2 gap-2.5">
            ${badges.map(b => {
              const earned = b.cond(user);
              return `<div class="p-3 rounded-xl border-2 border-[#10231F] ${earned ? 'bg-[#FFC400]' : 'bg-[#F6F7F5] opacity-45'}">
                <div class="text-xs font-extrabold">${escapeHtml(b.title)}</div>
                <div class="text-[10px]">${escapeHtml(b.desc)}</div>
              </div>`;
            }).join('')}
          </div>
        </div>
        <div class="bg-white border-2 border-[#10231F] rounded-2xl p-5 space-y-3">
          <h3 class="font-display font-bold text-base">Mini-Projects</h3>
          ${user.progress.completed_projects.length ? user.progress.completed_projects.map(pid => {
            const p = projects.find(x => x.id === pid);
            return `<div class="p-3 rounded-xl border-2 border-[#10231F] bg-[#00B8A9]/25 text-xs font-extrabold">✓ ${escapeHtml(p ? p.title : pid)}</div>`;
          }).join('') : '<p class="text-xs text-[#455A55]">Complete project stations on your Course Track.</p>'}
        </div>
      </div>
    </div>`;
  }

  function bindProfileEvents(user, onUserUpdated, onLogout) {
    const canvas = document.getElementById('profileCertCanvas');
    const cert = user.certificate;
    const code = cert ? cert.cert_code : `LC-${new Date().getFullYear()}-PY-PREVIEW`;
    const dateStr = cert ? cert.issued_date : new Date().toISOString().slice(0, 10);
    const verifyUrl = `${window.location.origin}/verify/${code}`;
    if (canvas && global.LogicCraftQR) {
      global.LogicCraftQR.drawCertificateWithQR(canvas, user.full_name, code, dateStr, verifyUrl);
    }

    const dlBtn = document.getElementById('downloadCertPngBtn');
    if (dlBtn && canvas) {
      dlBtn.onclick = () => {
        const a = document.createElement('a');
        a.download = `LogicCraft_Certificate_${(user.full_name || 'Learner').replace(/\s+/g, '_')}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
        showToast('Certificate PNG downloaded!', 'success');
      };
    }

    const nameForm = document.getElementById('profileNameForm');
    if (nameForm) {
      nameForm.onsubmit = async (e) => {
        e.preventDefault();
        const val = (document.getElementById('profileNameInput').value || '').trim();
        if (val.length < 2) { showToast('Enter at least 2 characters.', 'warn'); return; }
        try {
          const res = await global.LogicCraftAPI.updateProfile(val);
          onUserUpdated(res.user);
          showToast('Certificate name updated!', 'success');
        } catch (err) { showToast(err.message, 'error'); }
      };
    }

    const loBtn = document.getElementById('profileLogoutBtn');
    if (loBtn) loBtn.onclick = onLogout;
  }

  global.LogicCraftProfile = { renderProfile, bindProfileEvents };
})(window);
