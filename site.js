const whatsapp = '5519987391153';
const messages = {
  particular: 'Olá! Gostaria de um orçamento para restauração dos faróis em Piracicaba. Vou enviar o modelo do carro, meu bairro e fotos dos faróis.',
  loja: 'Olá! Tenho uma loja de veículos em Piracicaba e gostaria de consultar as condições especiais para lojistas.'
};

document.querySelectorAll('[data-wa]').forEach((link) => {
  if (whatsapp) {
    link.href = 'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(messages[link.dataset.wa]);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
});
document.querySelector('#contact-status').hidden = Boolean(whatsapp);

const range = document.querySelector('.compare input');
range.addEventListener('input', () => range.parentElement.style.setProperty('--split', range.value + '%'));

const galleryDialog = document.querySelector('dialog');
const galleryImage = galleryDialog.querySelector('img');
document.querySelectorAll('[data-photo]').forEach((button) => {
  button.addEventListener('click', () => {
    const thumbnail = button.querySelector('img');
    galleryImage.src = thumbnail.src;
    galleryImage.alt = thumbnail.alt;
    galleryDialog.showModal();
  });
});
galleryDialog.addEventListener('click', (event) => {
  if (event.target === galleryDialog) galleryDialog.close();
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('visible');
      observer.unobserve(target);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('[data-reveal]').forEach((element) => {
    element.classList.add('will-reveal');
    observer.observe(element);
  });
}

const studioVideos = [
  { src: 'assets/video-1.mp4', poster: 'assets/farol-carro-prata-antes-restauracao.webp', title: 'Restauração de faróis · vídeo 1' },
  { src: 'assets/video-2.mp4', poster: 'assets/antes-depois-farol-carro-branco.webp', title: 'Restauração de faróis · vídeo 2' },
  { src: 'assets/video-3.mp4', poster: 'assets/antes-depois-farol-carro-vermelho.webp', title: 'Restauração de faróis · vídeo 3' }
];
if (studioVideos.length) {
  document.querySelector('#videos').hidden = false;
  document.querySelector('#videos-nav').hidden = false;
  const feed = document.querySelector('.video-feed');
  studioVideos.forEach(({ src, poster, title }) => {
    const item = document.createElement('figure');
    const video = document.createElement('video');
    video.src = src;
    video.poster = poster;
    video.controls = true;
    video.defaultMuted = true;
    video.muted = true;
    video.addEventListener('play', () => {
      feed.querySelectorAll('video').forEach((other) => {
        if (other !== video) other.pause();
      });
    });
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', title);
    item.append(video);
    feed.append(item);
  });

  const previous = document.querySelector('[data-video-step="-1"]');
  const next = document.querySelector('[data-video-step="1"]');
  const updateControls = () => {
    previous.parentElement.hidden = feed.scrollWidth <= feed.clientWidth + 2;
    previous.disabled = feed.scrollLeft <= 2;
    next.disabled = feed.scrollLeft >= feed.scrollWidth - feed.clientWidth - 2;
  };
  [previous, next].forEach((button) => {
    button.addEventListener('click', () => {
      const step = feed.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(feed).columnGap);
      feed.scrollBy({ left: step * Number(button.dataset.videoStep) });
    });
  });
  feed.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);
  updateControls();
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const facts = document.querySelector('.facts');
  const formatNumber = new Intl.NumberFormat('pt-BR');
  const countObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    countObserver.disconnect();
    const metrics = [...facts.querySelectorAll('[data-count]')].map((element) => {
      element.parentElement.setAttribute('aria-label', element.textContent);
      element.setAttribute('aria-hidden', 'true');
      return { element, target: Number(element.dataset.count), prefix: element.dataset.prefix || '', suffix: element.dataset.suffix || '' };
    });
    const start = performance.now();
    function updateNumbers(now) {
      const progress = Math.min(1, Math.max(0, (now - start) / 1050));
      const eased = 1 - (1 - progress) ** 3;
      metrics.forEach(({ element, target, prefix, suffix }) => {
        element.textContent = prefix + formatNumber.format(Math.round(eased * target)) + suffix;
      });
      if (progress < 1) requestAnimationFrame(updateNumbers);
    }
    requestAnimationFrame(updateNumbers);
  }, { threshold: 0.35 });
  countObserver.observe(facts);
}
