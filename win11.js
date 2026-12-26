(() => {
  const windows = Array.from(document.querySelectorAll('.win'));
  const tbButtons = Array.from(document.querySelectorAll('.tb-btn[data-win]'));
  const startMenu = document.getElementById('start-menu');
  const startBtn = document.getElementById('start-btn');
  const startSearch = document.getElementById('start-search');
  const toastEl = document.getElementById('toast');
  let topZ = 20;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  function updateTaskbar() {
    tbButtons.forEach((btn) => {
      const id = btn.dataset.win;
      const win = document.getElementById(id);
      if (!win) return;
      const isOpen = !win.classList.contains('is-hidden');
      const isMin = win.classList.contains('is-minimized');
      btn.classList.toggle('is-open', isOpen);
      btn.classList.toggle('is-active', isOpen && !isMin && Number(win.style.zIndex) === topZ);
    });
  }

  function focusWin(win) {
    topZ += 1;
    win.style.zIndex = String(topZ);
    updateTaskbar();
  }

  function openWin(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.classList.remove('is-hidden', 'is-minimized');
    focusWin(win);
    closeStart();
    if (window.innerWidth <= 760) {
      win.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function closeWin(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.classList.add('is-hidden');
    win.classList.remove('is-minimized', 'is-maximized');
    updateTaskbar();
  }

  function toggleWin(id) {
    const win = document.getElementById(id);
    if (!win) return;
    const isHidden = win.classList.contains('is-hidden');
    const isMin = win.classList.contains('is-minimized');
    if (isHidden || isMin) {
      openWin(id);
    } else if (Number(win.style.zIndex) === topZ) {
      win.classList.add('is-minimized');
      updateTaskbar();
    } else {
      focusWin(win);
    }
  }

  function openStart() {
    startMenu.classList.add('open');
    startBtn.classList.add('is-active');
    if (startSearch) {
      startSearch.value = '';
      document.querySelectorAll('.start-app').forEach((a) => { a.style.display = 'flex'; });
    }
  }
  function closeStart() {
    startMenu.classList.remove('open');
    startBtn.classList.remove('is-active');
  }

  // Wire desktop icons & internal open triggers
  document.querySelectorAll('[data-open]').forEach((el) => {
    el.addEventListener('click', () => openWin(el.dataset.open));
  });

  // Wire taskbar buttons
  tbButtons.forEach((btn) => {
    btn.addEventListener('click', () => toggleWin(btn.dataset.win));
  });

  // Wire start button
  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startMenu.classList.contains('open') ? closeStart() : openStart();
  });
  document.addEventListener('click', (e) => {
    if (!startMenu.contains(e.target) && e.target !== startBtn) closeStart();
  });
  if (startSearch) {
    startSearch.addEventListener('input', () => {
      const q = startSearch.value.toLowerCase();
      document.querySelectorAll('.start-app').forEach((app) => {
        app.style.display = app.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
      });
    });
  }

  // Window controls & dragging
  windows.forEach((win) => {
    win.addEventListener('pointerdown', () => focusWin(win));
    const minBtn = win.querySelector('[data-action="min"]');
    const maxBtn = win.querySelector('[data-action="max"]');
    const closeBtn = win.querySelector('[data-action="close"]');
    if (minBtn) minBtn.addEventListener('click', (e) => { e.stopPropagation(); win.classList.add('is-minimized'); updateTaskbar(); });
    if (maxBtn) maxBtn.addEventListener('click', (e) => { e.stopPropagation(); win.classList.toggle('is-maximized'); focusWin(win); });
    if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeWin(win.id); });

    const bar = win.querySelector('.win-titlebar');
    if (bar) {
      let dragging = false, startX = 0, startY = 0, origL = 0, origT = 0;
      bar.addEventListener('pointerdown', (e) => {
        if (window.innerWidth <= 760 || e.target.closest('button') || win.classList.contains('is-maximized')) return;
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = win.getBoundingClientRect();
        origL = rect.left;
        origT = rect.top;
        bar.setPointerCapture(e.pointerId);
      });
      bar.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        win.style.left = Math.max(0, Math.min(window.innerWidth - 120, origL + dx)) + 'px';
        win.style.top = Math.max(0, Math.min(window.innerHeight - 100, origT + dy)) + 'px';
      });
      bar.addEventListener('pointerup', () => { dragging = false; });
    }
  });

  // Live Abuja (WAT / UTC+1) clock
  const clockTime = document.getElementById('clock-time');
  const clockDate = document.getElementById('clock-date');
  function tickClock() {
    const now = new Date();
    try {
      clockTime.textContent = now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit' }) + ' WAT';
      clockDate.textContent = now.toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos', day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      clockTime.textContent = now.toTimeString().slice(0, 5);
    }
  }
  tickClock();
  setInterval(tickClock, 15000);

  // Copy email buttons
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText('toluoyelola066@gmail.com').then(() => showToast('✓ Copied toluoyelola066@gmail.com'));
    });
  });

  // Interactive TConnect simulator inside window
  const simBtn = document.getElementById('tc-sim-btn');
  const simRows = Array.from(document.querySelectorAll('#tc-sim .sim-row'));
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      if (simBtn.disabled) return;
      simBtn.disabled = true;
      simRows.forEach((r) => { r.classList.remove('run', 'ok'); r.lastElementChild.textContent = 'WAIT'; });
      const ms = ['11ms', '19ms', '138ms', '204ms'];
      simRows.forEach((row, i) => {
        setTimeout(() => {
          row.classList.add('run');
          row.lastElementChild.textContent = 'RUN';
          setTimeout(() => {
            row.classList.remove('run');
            row.classList.add('ok');
            row.lastElementChild.textContent = 'OK · ' + ms[i];
            if (i === simRows.length - 1) {
              simBtn.textContent = 'Replay ₦1,000 Simulation ↻';
              simBtn.disabled = false;
              showToast('TX Settled via signed webhook!');
            }
          }, 280);
        }, i * 380);
      });
    });
  }

  // Initial focus on Welcome window
  const welcome = document.getElementById('win-about');
  if (welcome) focusWin(welcome);
})();
