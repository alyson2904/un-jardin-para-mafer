
const $ = (id) => document.getElementById(id);

// Fecha en que comenzamos nuestra relación
const anniversary = new Date(2026, 10, 12);

// Celebración del primer mes: 12 de diciembre de 2026
const celebration = new Date(2026, 11, 12);

function updateCounter() {
  const now = new Date();
  const diff = Math.max(0, celebration - now);

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  $('days').textContent = String(days).padStart(2, '0');
  $('hours').textContent = String(hours).padStart(2, '0');
  $('minutes').textContent = String(minutes).padStart(2, '0');
  $('seconds').textContent = String(seconds).padStart(2, '0');

  $('counterCaption').textContent = now >= celebration
    ? '¡Feliz primer mes, Mafer! Que sigamos floreciendo juntas ♡'
    : 'Cuenta regresiva para celebrar nuestro primer mes ♡';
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
      { transform: 'scale(1.18)' },
      { transform: 'scale(1)' }
    ],
    { duration: 420 }
  );
});

// Abrir y cerrar la carta
$('openLetter').addEventListener('click', () => {
  const button = $('openLetter');
  const paper = $('letterContent');

  const opening = paper.hidden;
  paper.hidden = !opening;

  button.classList.toggle('open', opening);
  button.setAttribute('aria-expanded', String(opening));

  button.querySelector('.envelope-label').textContent =
    opening ? 'Carta abierta ♡' : 'Toca para abrir';

  if (opening) {
    paper.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }
});

// Sorpresa de corazones y girasoles
$('heartRain').addEventListener('click', () => {
  $('surpriseResponse').textContent =
    '¡Entonces que este sea solo el primero de muchísimos! Te quiero, Mafer 🌻';

  heartRain(55);
});

function heartRain(amount) {
  const symbols = ['♡', '♥', '🌻', '✿', '💗'];

  for (let i = 0; i < amount; i++) {
    const el = document.createElement('span');

    el.className = 'heart-particle';
    el.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    el.style.left = Math.random() * 100 + 'vw';
    el.style.bottom = '-30px';

    el.style.setProperty(
      '--dx',
      (Math.random() * 220 - 110) + 'px'
    );

    el.style.animationDelay = Math.random() * 0.9 + 's';

    document.body.appendChild(el);

    setTimeout(() => el.remove(), 3400);
  }
}

// Mensajes emergentes
function toast(message) {
  const el = $('toast');

  el.textContent = message;
  el.classList.add('show');

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    el.classList.remove('show');
  }, 2800);
}

// Estrellitas animadas en el cielo de París
const sparkles = $('sparkles');

for (let i = 0; i < 32; i++) {
  const star = document.createElement('span');

  star.textContent = Math.random() > 0.5 ? '✦' : '·';

  star.style.cssText = `
    position: absolute;
    left: ${Math.random() * 100}%;
    top: ${Math.random() * 70}%;
    color: #fff;
    font-size: ${8 + Math.random() * 12}px;
    opacity: ${0.25 + Math.random() * 0.65};
    animation: float ${3 + Math.random() * 5}s ease-in-out infinite;
    animation-delay: ${Math.random() * 3}s;
  `;

  sparkles.appendChild(star);
                            }
    
