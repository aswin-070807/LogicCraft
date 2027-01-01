// Marble Run PNG Certificate with Real Scannable QR Code (Zero blue, zero gradients)
(function (global) {
  function drawCertificateWithQR(canvas, studentName, certCode, issuedDate, verifyUrl) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 900, H = 600;
    canvas.width = W;
    canvas.height = H;

    // White background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Ink & Magenta Marble Run Borders
    ctx.strokeStyle = '#10231F';
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = '#D6249F';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Sun accent bar
    ctx.fillStyle = '#FFC400';
    ctx.fillRect(W / 2 - 140, 70, 280, 10);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#10231F';
    ctx.font = '800 16px "Unbounded", sans-serif';
    ctx.fillText('LOGICCRAFT · POWERED BY SYRA SOLUTIONS', W / 2, 118);

    ctx.fillStyle = '#10231F';
    ctx.font = '800 42px "Unbounded", sans-serif';
    ctx.fillText('Certificate of Completion', W / 2, 185);

    ctx.fillStyle = '#455A55';
    ctx.font = '600 18px "Figtree", sans-serif';
    ctx.fillText('This certifies that', W / 2, 240);

    ctx.fillStyle = '#D6249F';
    ctx.font = '800 44px "Unbounded", sans-serif';
    ctx.fillText(studentName || 'Learner', W / 2, 305);

    ctx.fillStyle = '#10231F';
    ctx.fillRect(W / 2 - 190, 324, 380, 3);

    ctx.fillStyle = '#455A55';
    ctx.font = '600 18px "Figtree", sans-serif';
    ctx.fillText('has completed the 12-unit visual track', W / 2, 368);

    ctx.fillStyle = '#10231F';
    ctx.font = '700 24px "Unbounded", sans-serif';
    ctx.fillText('Python Basics — Logic & Problem Solving', W / 2, 412);

    // Footer metadata
    ctx.textAlign = 'left';
    ctx.fillStyle = '#455A55';
    ctx.font = '700 12px "Figtree", sans-serif';
    ctx.fillText('ISSUED ON', 84, 492);
    ctx.fillStyle = '#10231F';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText(issuedDate || '2027-01-01', 84, 516);

    ctx.fillStyle = '#455A55';
    ctx.font = '700 12px "Figtree", sans-serif';
    ctx.fillText('CERTIFICATE ID', 260, 492);
    ctx.fillStyle = '#FF5436';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText(certCode || 'LC-2027-PY-SAMPLE', 260, 516);

    // Scannable QR opening /verify/<id>
    const qx = 710, qy = 438, qSize = 96;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qx - 8, qy - 8, qSize + 16, qSize + 16);
    ctx.strokeStyle = '#10231F';
    ctx.lineWidth = 2;
    ctx.strokeRect(qx - 8, qy - 8, qSize + 16, qSize + 16);

    if (typeof global.qrcode === 'function') {
      const qr = global.qrcode(0, 'M');
      qr.addData(verifyUrl || certCode || 'https://logiccraft.syra/verify');
      qr.make();
      const count = qr.getModuleCount();
      const cell = qSize / count;
      ctx.fillStyle = '#10231F';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(qx + c * cell, qy + r * cell, Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#10231F';
    ctx.font = '700 10px "Figtree", sans-serif';
    ctx.fillText('SCAN TO VERIFY', qx + qSize / 2, qy + qSize + 20);
  }

  global.LogicCraftQR = { drawCertificateWithQR };
})(window);
