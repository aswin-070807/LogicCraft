// Frosted Glass Profile (/profile) — Badges, Projects, Scannable QR Certificate, Log Out
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;
  const { showToast } = global.LogicCraftUI;

  function renderProfile(user) {
    const badges = global.LogicCraftBadges || [];
    const projects = global.LogicCraftProjects || [];
    const units = global.LogicCraftUnits || [];
    const prog = user.progress;
    const cert = user.certificate;
    const previewCode = cert ? cert.cert_code : `LC-${new Date().getFullYear()}-PY-PREVIEW`;
    const initial = (user.full_name || 'L').trim().charAt(0).toUpperCase();
    const doneUnits = prog.completed_units.length;
    const unitPct = units.length ? Math.round((doneUnits / units.length) * 100) : 0;

    return `
    <div class="view-enter space-y-6">
      <!-- Profile Header -->
      <div class="lc-glass p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <span class="lc-orb w-14 h-14 text-xl shrink-0">${escapeHtml(initial)}</span>
          <div class="space-y-1">
            <h2 class="font-display text-2xl font-bold">${escapeHtml(user.full_name)}</h2>
            <div class="flex flex-wrap items-center gap-2 text-xs lc-text-muted font-medium">
              <span>${escapeHtml(user.email)}</span>
              <span>·</span>
              <span class="px-2.5 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] font-semibold">${escapeHtml(user.department || 'Beginner')}</span>
            </div>
          </div>
        </div>
        <button id="profileLogoutBtn" type="button" class="btn-glass px-4 py-2 text-xs w-fit">
          <i data-lucide="log-out" class="w-4 h-4"></i>
          <span>Log Out</span>
        </button>
      </div>

      <!-- Summary Counters -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div class="lc-glass-subtle p-4">
          <div class="text-[11px] font-bold uppercase lc-text-soft">Total XP</div>
          <div class="font-display text-2xl font-bold mt-1">${prog.xp}</div>
        </div>
        <div class="lc-glass-subtle p-4">
          <div class="text-[11px] font-bold uppercase lc-text-soft">Streak</div>
          <div class="font-display text-2xl font-bold mt-1">${prog.streak}d</div>
        </div>
        <div class="lc-glass-subtle p-4">
          <div class="text-[11px] font-bold uppercase lc-text-soft">Units Done</div>
          <div class="font-display text-2xl font-bold mt-1">${doneUnits}/${units.length || 12}</div>
        </div>
        <div class="lc-glass-subtle p-4">
          <div class="text-[11px] font-bold uppercase lc-text-soft">Projects</div>
          <div class="font-display text-2xl font-bold mt-1">${prog.completed_projects.length}/${projects.length}</div>
        </div>
      </div>

      <!-- Certificate Name -->
      <div class="lc-glass p-6 space-y-3">
        <div>
          <h3 class="font-display font-bold text-base">Name on Certificate</h3>
          <p class="text-xs lc-text-muted">Updates both your profile and your official verification record.</p>
        </div>
        <form id="profileNameForm" class="flex flex-col sm:flex-row gap-3 max-w-lg">
          <input id="profileNameInput" type="text" value="${escapeHtml(user.full_name)}" required class="lc-input !rounded-full flex-1 px-4 py-2.5 text-sm" />
          <button type="submit" class="btn-primary px-5 py-2.5 text-xs shrink-0">Update Name</button>
        </form>
      </div>

      <!-- Certificate Showcase -->
      <div class="lc-glass-strong p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-display font-bold text-lg">Foundations Track Credential</h3>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${cert ? 'bg-[#16B896]/20 lc-text-teal' : 'bg-[#F5B82E]/22 text-[#6B4A00] dark:text-[#FFD670]'}">${cert ? '✓ Issued' : `${unitPct}% Unlocked`}</span>
            </div>
            <p class="text-xs lc-text-muted">${cert ? `Official ID: ${cert.cert_code}` : 'Preview mode — complete all 12 modules in Curriculum to unlock official verification.'}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="/verify/${encodeURIComponent(previewCode)}" data-route="/verify/${encodeURIComponent(previewCode)}" class="btn-glass px-4 py-2 text-xs">
              <i data-lucide="shield-check" class="w-4 h-4 lc-text-teal"></i>
              <span>Open /verify</span>
            </a>
            <button id="downloadCertPngBtn" type="button" class="btn-teal px-4 py-2 text-xs">
              <i data-lucide="download" class="w-4 h-4"></i>
              <span>Download PNG</span>
            </button>
          </div>
        </div>
        <div class="rounded-2xl overflow-hidden border border-black/10 dark:border-white/15 bg-white shadow-sm">
          <canvas id="profileCertCanvas" class="w-full h-auto block"></canvas>
        </div>
      </div>

      <!-- Badges & Mini-Projects -->
      <div class="grid md:grid-cols-2 gap-5">
        <div class="lc-glass p-5 sm:p-6 space-y-3.5">
          <div class="flex items-center justify-between">
            <h3 class="font-display font-bold text-base">Badges</h3>
            <span class="text-xs font-bold lc-text-magenta">${badges.filter(b => b.cond(user)).length} / ${badges.length}</span>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            ${badges.map(b => {
              const earned = b.cond(user);
              return `<div class="p-3.5 rounded-2xl transition ${earned ? 'lc-art-sunrise text-[#16181E] shadow-sm' : 'lc-glass-subtle opacity-55'}">
                <div class="flex items-center gap-2 mb-1">
                  <i data-lucide="${escapeHtml(b.icon || 'award')}" class="w-4 h-4 shrink-0"></i>
                  <span class="text-xs font-bold">${escapeHtml(b.title)}</span>
                </div>
                <div class="text-[11px] opacity-80">${escapeHtml(b.desc)}</div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="lc-glass p-5 sm:p-6 space-y-3.5">
          <div class="flex items-center justify-between">
            <h3 class="font-display font-bold text-base">Mini-Projects</h3>
            <a href="/learn" data-route="/learn" class="text-xs font-semibold lc-text-magenta hover:underline">Go to Track →</a>
          </div>
          <div class="space-y-2.5">
            ${projects.map(p => {
              const done = prog.completed_projects.includes(p.id);
              return `<div class="p-3.5 rounded-2xl flex items-center justify-between gap-3 ${done ? 'bg-[#16B896]/16 border border-[#16B896]/35' : 'lc-glass-subtle'}">
                <div>
                  <div class="text-xs font-bold">${done ? '✓ ' : ''}${escapeHtml(p.title)}</div>
                  <div class="text-[11px] lc-text-muted">${escapeHtml(p.unitAnchor)} · +${p.xp} XP</div>
                </div>
                <span class="text-[11px] font-bold px-3 py-1 rounded-full ${done ? 'bg-[#16B896]/22 lc-text-teal' : 'bg-black/[0.04] dark:bg-white/[0.08] lc-text-muted'}">${done ? 'Verified' : 'Pending'}</span>
              </div>`;
            }).join('')}
          </div>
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
