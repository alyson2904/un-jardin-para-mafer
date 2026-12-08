
(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const sceneIds = ["welcome", "puzzle", "letter", "flowers"];

  const show = id => {
    sceneIds.forEach(name => {
      $(name).classList.toggle("active", name === id);
    });
  };

  // ROMPECABEZAS 4 x 4
  const board = $("puzzleBoard");
  const total = 16;

  let order = [];
  let selected = null;
  let solved = false;

  function makePuzzle() {
    order = Array.from(
      { length: total },
      (_, i) => i
    );

    do {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [order[i], order[j]] = [
          order[j],
          order[i]
        ];
      }
    } while (order.every((v, i) => v === i));

    selected = null;
    solved = false;

    $("puzzleStatus").textContent =
      "16 piezas · toca una pieza y luego otra";

    drawPuzzle();
  }

  function drawPuzzle() {
    board.replaceChildren();

    order.forEach((piece, position) => {
      const tile = document.createElement("button");

      tile.type = "button";
      tile.className = "puzzle-piece";

      tile.setAttribute(
        "aria-label",
        `Pieza ${position + 1}`
      );

      tile.style.backgroundPosition =
        `${(piece % 4) * 33.3333}% ${Math.floor(piece / 4) * 33.3333}%`;

      if (selected === position) {
        tile.classList.add("selected");
      }

      if (piece === position) {
        tile.classList.add("correct");
      }

      tile.addEventListener("click", () => {
        tapTile(position);
      });

      board.appendChild(tile);
    });
  }

  function tapTile(position) {
    if (solved) return;

    if (selected === null) {
      selected = position;
      drawPuzzle();
      return;
    }

    if (selected === position) {
      selected = null;
      drawPuzzle();
      return;
    }

    [
      order[selected],
      order[position]
    ] = [
      order[position],
      order[selected]
    ];

    selected = null;
    drawPuzzle();

    if (order.every((piece, index) => piece === index)) {
      solved = true;

      $("puzzleStatus").textContent =
        "¡Lo lograste! Sabía que podrías armarlo";

      setTimeout(() => {
        show("letter");
      }, 1300);
    }
  }

  // BOTONES Y TRANSICIONES

  $("startBtn").addEventListener("click", () => {
    makePuzzle();
    show("puzzle");
  });

  $("shufflePuzzle").addEventListener(
    "click",
    makePuzzle
  );

  $("toFlowers").addEventListener("click", () => {
    show("flowers");
    startFlowerSequence();
  });

  // GERBERAS Y AUDIO

  const audio = $("gerberaAudio");
  const flowerImage = $("gerberaImage");
  const phrase = $("flowerPhrase");

  const messages = [
    "Me gustas más de lo que imaginas",
    "Eres el amor de mi vida",
    "Vamos por muchos meses más",
    "Te amo con todo mi corazón",
    "Quiero seguir eligiéndote cada día",
    "Eres una de mis cosas favoritas"
  ];

  let flowerTimer = null;
  let audioLoop = true;

  function syncFlowerDrawing() {
    const t = audio.currentTime;

    if (t >= 6) {
      flowerImage.classList.add("drawn");

      document
        .querySelectorAll(".flower-hotspot")
        .forEach(button => {
          button.classList.add("ready");
        });

    } else {
      flowerImage.classList.remove("drawn");

      document
        .querySelectorAll(".flower-hotspot")
        .forEach(button => {
          button.classList.remove("ready");
        });

      const progress = Math.max(
        0,
        Math.min(1, t / 6)
      );

      flowerImage.style.clipPath =
        `inset(${100 - progress * 100}% 0 0 0)`;

      flowerImage.style.opacity =
        progress > 0 ? "1" : "0";
    }

    if (t >= 9) {
      $("flowerMessage").textContent =
        "Estoy enamorada de ti";
    } else {
      $("flowerMessage").textContent =
        "Seis flores para ti";
    }
  }

  async function startFlowerSequence() {
    if (flowerTimer) {
      clearInterval(flowerTimer);
    }

    phrase.textContent = "";

    flowerImage.classList.remove("drawn");

    flowerImage.style.clipPath =
      "inset(100% 0 0 0)";

    flowerImage.style.opacity = "0";

    document
      .querySelectorAll(".flower-hotspot")
      .forEach(button => {
        button.classList.remove("ready");
      });

    audio.pause();
    audio.currentTime = 0;

    try {
      await audio.play();
    } catch (err) {
      phrase.textContent =
        "Toca «Escuchar de nuevo» para escuchar el audio";
    }

    flowerTimer = setInterval(
      syncFlowerDrawing,
      80
    );
  }

  // REPETIR AUDIO Y ANIMACIÓN

  audio.addEventListener("ended", async () => {
    if (
      !audioLoop ||
      !$("flowers").classList.contains("active")
    ) {
      return;
    }

    phrase.textContent = "";

    flowerImage.classList.remove("drawn");

    flowerImage.style.clipPath =
      "inset(100% 0 0 0)";

    flowerImage.style.opacity = "0";

    document
      .querySelectorAll(".flower-hotspot")
      .forEach(button => {
        button.classList.remove("ready");
      });

    audio.currentTime = 0;

    try {
      await audio.play();
    } catch (err) {
      // El usuario puede tocar reproducir nuevamente.
    }
  });

  // FRASES AL TOCAR CADA FLOR

  document
    .querySelectorAll(".flower-hotspot")
    .forEach(button => {

      button.addEventListener("click", () => {
        const index = Number(button.dataset.flower);

        phrase.textContent = messages[index];

        button.animate(
          [
            {
              transform:
                "translate(-50%,-50%) scale(1)"
            },
            {
              transform:
                "translate(-50%,-50%) scale(1.18)"
            },
            {
              transform:
                "translate(-50%,-50%) scale(1)"
            }
          ],
          {
            duration: 360
          }
        );
      });
    });

  // VOLVER A ESCUCHAR

  $("playAudio").addEventListener(
    "click",
    startFlowerSequence
  );

  // ESCENA INICIAL

  show("welcome");

  console.info("Jardín para Mafer: listo");

})();
