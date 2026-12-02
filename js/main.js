/**
 * mcbuildsdev Portfolio Interactions
 * - Interactive 3D perspective tilt on Case Study cards
 * - Before / After conversion switcher
 * - One-click Copy Email button
 * - Contact brief form feedback
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. 3D Card Tilt Effect for Case Studies
  const tiltCards = document.querySelectorAll('.tilt-card');
  tiltCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (-y * 6).toFixed(2);
      const rotateY = (x * 6).toFixed(2);
      card.style.transform = `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });

  // 2. Before / After Conversion Preview Switcher
  const tabBtns = document.querySelectorAll('[data-preview-tab]');
  const previewPanels = document.querySelectorAll('[data-preview-panel]');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-preview-tab');

      tabBtns.forEach((b) => {
        b.classList.remove('bg-[#0b1630]', 'text-white', 'shadow-sm');
        b.classList.add('text-slate-600', 'hover:text-slate-900');
      });
      btn.classList.add('bg-[#0b1630]', 'text-white', 'shadow-sm');
      btn.classList.remove('text-slate-600', 'hover:text-slate-900');

      previewPanels.forEach((panel) => {
        if (panel.getAttribute('data-preview-panel') === target) {
          panel.classList.remove('hidden');
        } else {
          panel.classList.add('hidden');
        }
      });
    });
  });

  // 3. Copy Email Button
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('mcbuilds.dev@gmail.com');
        const old = copyLabel.textContent;
        copyLabel.textContent = 'Copied!';
        setTimeout(() => {
          copyLabel.textContent = old;
        }, 1800);
      } catch {
        copyLabel.textContent = 'mcbuilds.dev@gmail.com';
      }
    });
  }

  // 4. Inquiry Form Handler
  const form = document.getElementById('inquiry-form');
  const statusEl = document.getElementById('form-status');

  if (form && statusEl) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const action = form.getAttribute('action');
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      if (!action || action.includes('YOUR_FORM_ID')) {
        setTimeout(() => {
          statusEl.textContent =
            'Demo mode: Add your Formspree endpoint in index.html, or email mcbuilds.dev@gmail.com directly.';
          statusEl.className = 'mt-3 text-xs font-medium text-blue-600';
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }, 350);
        return;
      }

      try {
        const res = await fetch(action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          form.reset();
          statusEl.textContent = 'Brief received! I will reply within 12 hours.';
          statusEl.className = 'mt-3 text-xs font-medium text-emerald-700';
        } else {
          throw new Error('Submission failed');
        }
      } catch {
        statusEl.textContent = 'Could not send right now. Please email mcbuilds.dev@gmail.com or DM @mcbuildsdev on X.';
        statusEl.className = 'mt-3 text-xs font-medium text-rose-600';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }
});
