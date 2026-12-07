
const $ = (id) => document.getElementById(id);

const celebration = new Date(2026, 11, 12, 0, 0, 0);

function updateCounter() {
  const now = new Date();
  const difference = Math.max(0, celebration.getTime() - now.getTime());

  const values = {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference % 86400000) / 3600000),
    minutes: Math.floor((difference % 3600000) / 60000),
    seconds: Math.floor((difference % 60000) / 1000)
  };

  Object.entries(values).forEach(([id, value]) => {
    $(id).textContent = String(value).padStart(2, '0');
  });

  $('counterCaption').textContent = now >= celebration
    ? '¡Feliz primer mes! Que sigamos construyendo recuerdos juntas.'
    : 'Cuenta regresiva para celebrar nuestro primer mes.';
}

updateCounter();
setInterval(updateCounter, 1000);

// Flores interactivas
$('flowerField').addEventListener('click', (event) => {
  const flower = event.target.closest('.flower');
  if (!flower) return;

  $('flowerMessage').textContent = flower.dataset.message;

  flower.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.12)' },
      { transform: 'scale(1)' }
    ],
    { duration: 420 }
  );
});

// Abrir y cerrar la carta
$('openLetter').addEventListener('click', () => {
  const paper = $('letterContent');
  const opening = paper.hidden;

  paper.hidden = !opening;

  $('openLetter').setAttribute('aria-expanded', String(opening));

  $('openLetter').querySelector('.envelope-label').textContent =
    opening ? 'Cerrar mi carta' : 'Abrir mi carta';

  if (opening) {
    paper.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }
});

// Sorpresa de iconos flotantes
$('heartRain').addEventListener('click', () => {
  $('surpriseResponse').textContent =
    'Gracias por este primer mes. Quiero que vengan muchos más recuerdos contigo.';

  createPetalRain(34);
});

function createPetalRain(amount) {
  const symbols = ['i-heart', 'i-sparkle', 'i-flower'];

  for (let i = 0; i < amount; i++) {
    const particle = document.createElement('span');
    particle.className = 'heart-particle';

    const symbol = symbols[
      Math.floor(Math.random() * symbols.length)
    ];

    particle.innerHTML = `
      <svg class="icon" aria-hidden="true">
        <use href="#${symbol}"></use>
      </svg>
    `;

    particle.style.left = `${Math.random() * 100}vw`;

    particle.style.setProperty(
      '--dx',
      `${Math.random() * 180 - 90}px`
    );

    particle.style.animationDelay =
      `${Math.random() * 0.8}s`;

    document.body.appendChild(particle);

    setTimeout(() => particle.remove(), 3500);
  }
}
