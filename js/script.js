// ---------- Reveal on scroll ----------
const revealEls = document.querySelectorAll('[data-reveal]');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach((el) => revealObserver.observe(el));

// ---------- Scroll-driven product rotation ----------
const showcase = document.querySelector('.showcase');
const rotateImg = document.getElementById('rotateImg');
const steps = document.querySelectorAll('.showcase-step');

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function updateShowcase() {
  if (!showcase || !rotateImg) return;

  const rect = showcase.getBoundingClientRect();
  const scrollable = rect.height - window.innerHeight;
  const progress = clamp(-rect.top / scrollable, 0, 1);

  // Kept within a believable turntable range (never edge-on) since this
  // is a single rendered angle, not a multi-frame 3D sequence.
  const rotateY = -22 + progress * 44;
  const rotateX = 8 - progress * 16;
  const scale = 0.92 + progress * 0.16;

  rotateImg.style.transform =
    `rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`;

  const stepIndex = clamp(Math.floor(progress * steps.length), 0, steps.length - 1);
  steps.forEach((step, i) => {
    step.classList.toggle('is-active', i === stepIndex);
  });
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      updateShowcase();
      ticking = false;
    });
    ticking = true;
  }
});

window.addEventListener('resize', updateShowcase);
updateShowcase();

// ---------- Notify form (Formspree) ----------
const notifyForm = document.getElementById('notifyForm');
const formNote = document.getElementById('formNote');

if (notifyForm) {
  notifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = notifyForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    formNote.textContent = '';

    try {
      const response = await fetch(notifyForm.action, {
        method: 'POST',
        body: new FormData(notifyForm),
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        formNote.textContent = "Thanks — we'll let you know when we launch.";
        notifyForm.reset();
      } else {
        formNote.textContent = 'Something went wrong — please try again.';
      }
    } catch {
      formNote.textContent = 'Something went wrong — please try again.';
    } finally {
      submitBtn.disabled = false;
    }
  });
}
