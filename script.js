window.addEventListener('load', () => {
  if (!location.hash) setTimeout(() => window.scrollTo(0, 0), 0);
});

const motionSafe = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealSelectors = [
  '.section-header',
  '.card',
  '.theme-visual',
  '.highlight',
  '.timeline-item',
  '.table-wrap',
  '.activity-card',
  '.qubit-card',
  '.conclusion',
  '.toc-item'
].join(',');

const detailRevealObserver = motionSafe && 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        detailRevealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -12% 0px' })
  : null;

const animateDetails = (root) => {
  const elements = Array.from(root.children);

  elements.forEach((element) => {
    element.dataset.revealReady = 'true';
    element.classList.add('reveal-on-scroll');
    element.classList.remove('is-visible');
    element.style.setProperty('--reveal-delay', '0ms');
  });

  if (!motionSafe) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  elements.forEach((element) => {
    detailRevealObserver.observe(element);
  });
};

const revealDetails = (details, button) => {
  if (!details) return;

  animateDetails(details);
  details.classList.add('is-open');

  if (button) {
    button.setAttribute('aria-expanded', 'true');
    button.textContent = 'Ocultar';
  }
};

document.querySelectorAll('main article[id^="tema"]').forEach((article) => {
  if (article.dataset.readMoreApplied === 'true') return;

  const children = Array.from(article.children);
  const introContent = children[1];
  const rest = children.slice(2);

  if (!introContent || rest.length === 0) {
    article.dataset.readMoreApplied = 'true';
    return;
  }

  const details = document.createElement('div');
  details.className = 'topic-details';
  details.append(...rest);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'read-more-btn';
  button.textContent = 'Leer m\u00e1s';
  button.setAttribute('aria-expanded', 'false');

  button.addEventListener('click', () => {
    const wasOpen = details.classList.contains('is-open');
    const articleTop = article.getBoundingClientRect().top + window.scrollY - 76;

    if (!wasOpen) {
      revealDetails(details, button);
    } else if (wasOpen) {
      details.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      button.textContent = 'Leer m\u00e1s';
      details.querySelectorAll('.reveal-on-scroll').forEach((element) => {
        if (detailRevealObserver) detailRevealObserver.unobserve(element);
        element.classList.remove('is-visible');
      });
      requestAnimationFrame(() => {
        window.scrollTo({
          top: Math.max(articleTop, 0),
          behavior: motionSafe ? 'smooth' : 'auto'
        });
      });
    }
  });

  introContent.insertAdjacentElement('afterend', details);
  details.insertAdjacentElement('afterend', button);
  article.dataset.readMoreApplied = 'true';
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;

    const target = document.querySelector(hash);
    const hiddenDetails = target?.closest('.topic-details:not(.is-open)');
    if (!target || !hiddenDetails) return;

    event.preventDefault();
    const article = hiddenDetails.closest('article');
    const button = article?.querySelector('.read-more-btn');
    revealDetails(hiddenDetails, button);

    window.setTimeout(() => {
      target.scrollIntoView({
        block: 'start',
        behavior: motionSafe ? 'smooth' : 'auto'
      });
      history.pushState(null, '', hash);
    }, motionSafe ? 650 : 0);
  });
});
