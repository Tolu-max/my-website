(() => {
  // 1. Scroll progress bar (GPU scaleX)
  const bar = document.getElementById('scroll-progress');
  if (bar) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, doc.scrollTop / max) : 0})`;
        ticking = false;
      });
    }, { passive: true });
  }

  // 2. Mobile drawer
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // 3. Fast IntersectionObserver reveals
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // 4. Interactive TConnect transaction simulator
  const simBtn = document.getElementById('sim-btn');
  const badge = document.getElementById('tx-badge');
  const txRef = document.getElementById('tx-ref');
  const steps = Array.from(document.querySelectorAll('.sim-step'));

  function runSim() {
    if (!simBtn || simBtn.disabled) return;
    simBtn.disabled = true;
    badge.textContent = 'PROCESSING';
    badge.classList.add('running');
    txRef.textContent = 'REF · TX-2026-' + Math.floor(1000 + Math.random() * 9000);
    steps.forEach((s) => {
      s.classList.remove('active', 'done');
      s.querySelector('.sim-state').textContent = 'WAIT';
    });

    const times = ['11ms', '18ms', '134ms', '196ms'];
    steps.forEach((step, i) => {
      setTimeout(() => {
        step.classList.add('active');
        step.querySelector('.sim-state').textContent = 'RUN';
        setTimeout(() => {
          step.classList.remove('active');
          step.classList.add('done');
          step.querySelector('.sim-state').textContent = 'OK · ' + times[i];
          if (i === steps.length - 1) {
            badge.textContent = 'SETTLED';
            badge.classList.remove('running');
            simBtn.textContent = 'Replay Simulation ↻';
            simBtn.disabled = false;
          }
        }, 320);
      }, i * 420);
    });
  }

  if (simBtn) simBtn.addEventListener('click', runSim);

  // 5. Copy email button
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText('toluoyelola066@gmail.com').then(() => {
        const prev = copyBtn.textContent;
        copyBtn.textContent = '✓ Email Copied!';
        setTimeout(() => { copyBtn.textContent = prev; }, 2200);
      });
    });
  }

  // 6. Command Palette (Ctrl+K / Cmd+K)
  const backdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdItems = Array.from(document.querySelectorAll('.cmd-item'));

  function openCmd() {
    if (!backdrop) return;
    backdrop.classList.add('open');
    cmdInput.value = '';
    cmdItems.forEach((item) => { item.style.display = 'flex'; });
    setTimeout(() => cmdInput.focus(), 20);
  }
  function closeCmd() {
    if (backdrop) backdrop.classList.remove('open');
  }

  document.querySelectorAll('[data-open-cmd]').forEach((btn) => {
    btn.addEventListener('click', openCmd);
  });
  if (backdrop) {
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeCmd(); });
  }
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      backdrop && backdrop.classList.contains('open') ? closeCmd() : openCmd();
    } else if (e.key === 'Escape') {
      closeCmd();
    }
  });
  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.toLowerCase();
      cmdItems.forEach((item) => {
        item.style.display = item.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
      });
    });
  }
  cmdItems.forEach((item) => {
    item.addEventListener('click', () => {
      const href = item.dataset.href;
      const action = item.dataset.action;
      closeCmd();
      if (href) {
        if (href.startsWith('http')) window.open(href, '_blank', 'noopener');
        else window.location.href = href;
      } else if (action === 'sim') {
        document.querySelector('.ledger-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(runSim, 300);
      } else if (action === 'copy') {
        navigator.clipboard.writeText('toluoyelola066@gmail.com');
      }
    });
  });
})();
