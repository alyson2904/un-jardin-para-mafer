
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);

    // Comprobar que el HTML contiene los elementos necesarios.
    const required = [
      "welcome",
      "puzzle",
      "letter",
      "flowers",
      "startBtn",
      "puzzleBoard",
      "puzzleStatus",
      "shufflePuzzle",
      "toFlowers",
      "gerberaAudio",
      "gerberaImage",
      "flowerMessage",
      "flowerPhrase",
      "playAudio"
    ];

    const missing = required.filter(id => !$(id));

    if (missing.length) {
      console.error("Faltan elementos en index.html:", missing);
      return;
    }

    // CAMBIO DE ESCENAS
    const scenes = ["welcome", "puzzle", "letter", "flowers"];

    function showScene(id) {
      scenes.forEach(scene => {
        $(scene).classList.toggle("active", scene === id);
      });
    }

    // ANIMACIÓN DEL TÍTULO
    document.querySelectorAll("#welcomeTitle span").forEach((letter, i) => {
      letter.style.setProperty("--i", i + 1);
    });

    // ROMPECABEZAS 4 x 4
    const board = $("puzzleBoard");
    const totalPieces = 16;

    let pieces = [];
    let selectedPiece = null;
    let puzzleCompleted = false;

    function shufflePuzzle() {
      pieces = Array.from(
        { length: totalPieces },
        (_, i) => i
      );

      // Mezcla aleatoria.
      for (let i = pieces.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [pieces[i], pieces[j]] = [
          pieces[j],
          pieces[i]
        ];
      }

      // Evitar que aparezca resuelto.
      if (pieces.every((piece, i) => piece === i)) {
        [pieces[0], pieces[1]] = [pieces[1], pieces[0]];
      }

      selectedPiece = null;
      puzzleCompleted = false;

      $("puzzleStatus").textContent =
        "16 piezas · toca una pieza y después otra para intercambiarlas";

      renderPuzzle();
    }

    function renderPuzzle() {
      board.replaceChildren();

      pieces.forEach((piece, position) => {
        const tile = document.createElement("button");

        tile.type = "button";
        tile.className = "puzzle-piece";

        tile.setAttribute(
          "aria-label",
          `Pieza ${position + 1}`
        );

        const column = piece % 4;
        const row = Math.floor(piece / 4);

        tile.style.backgroundPosition =
          `${column * 33.3333}% ${row * 33.3333}%`;

        if (selectedPiece === position) {
          tile.classList.add("selected");
        }

        if (piece === position) {
          tile.classList.add("correct");
        }

        tile.addEventListener("click", () => {
          selectPiece(position);
        });

        board.appendChild(tile);
      });
    }

    function selectPiece(position) {
      if (puzzleCompleted) return;

      if (selectedPiece === null) {
        selectedPiece = position;
        renderPuzzle();
        return;
      }

      if (selectedPiece === position) {
        selectedPiece = null;
        renderPuzzle();
        return;
      }

      // Intercambiar las dos piezas.
      [pieces[selectedPiece], pieces[position]] = [
        pieces[position],
        pieces[selectedPiece]
      ];

      selectedPiece = null;

      renderPuzzle();

      checkPuzzle();
    }

    function checkPuzzle() {
      const completed = pieces.every(
        (piece, index) => piece === index
      );

      if (!completed) return;

      puzzleCompleted = true;

      $("puzzleStatus").textContent =
        "¡Lo lograste!";

      setTimeout(() => {
        showScene("letter");
      }, 1300);
    }

    // BOTÓN ABRIR SORPRESA
    $("startBtn").addEventListener("click", () => {
      shufflePuzzle();
      showScene("puzzle");
    });

    // VOLVER A MEZCLAR
    $("shufflePuzzle").addEventListener("click", () => {
      shufflePuzzle();
    });

    // GERBERAS Y AUDIO
    const audio = $("gerberaAudio");
    const bouquet = $("gerberaImage");

    const hotspots = [
      ...document.querySelectorAll(".flower-hotspot")
    ];

    const romanticMessages = [
      "Me gustas más de lo que imaginas",
      "Eres el amor de mi vida",
      "Vamos por muchos meses más",
      "Te amo con todo mi corazón",
      "Quiero seguir eligiéndote cada día",
      "Eres una de mis cosas favoritas"
    ];

    let flowerInterval = null;
    let audioLoop = true;

    function resetFlowers() {
      bouquet.classList.remove("drawn");

      bouquet.style.clipPath =
        "inset(100% 0 0 0)";

      bouquet.style.opacity = "0";

      hotspots.forEach(button => {
        button.classList.remove("ready");
      });

      $("flowerMessage").textContent =
        "Seis flores para ti";

      $("flowerPhrase").textContent = "";
    }

    function updateFlowerAnimation() {
      const seconds = audio.currentTime;

      // Dibujar progresivamente el ramo durante los primeros 6 segundos.
      const progress = Math.min(seconds / 6, 1);

      bouquet.style.opacity = progress > 0 ? "1" : "0";

      bouquet.style.clipPath =
        `inset(${100 - progress * 100}% 0 0 0)`;

      // Al llegar al segundo 6 se habilitan las flores.
      if (seconds >= 6) {
        bouquet.classList.add("drawn");

        hotspots.forEach(button => {
          button.classList.add("ready");
        });
      }

      // Mensaje desde el segundo 9.
      if (seconds >= 9) {
        $("flowerMessage").textContent =
          "Estoy enamorada de ti";
      } else {
        $("flowerMessage").textContent =
          "Seis flores para ti";
      }
    }

    async function startFlowerSequence() {
      if (flowerInterval !== null) {
        clearInterval(flowerInterval);
      }

      resetFlowers();

      audio.pause();
      audio.currentTime = 0;

      try {
        await audio.play();
      } catch (error) {
        console.error("No se pudo reproducir el audio:", error);

        $("flowerPhrase").textContent =
          "Pulsa Escuchar de nuevo para reproducir el audio";
      }

      flowerInterval = setInterval(() => {
        if (!audio.paused) {
          updateFlowerAnimation();
        }
      }, 60);
    }

    // REPETIR AUDIO Y ANIMACIÓN
    audio.addEventListener("ended", async () => {
      if (!audioLoop) return;

      if (!$("flowers").classList.contains("active")) {
        return;
      }

      resetFlowers();

      audio.currentTime = 0;

      try {
        await audio.play();
      } catch (error) {
        console.error("No se pudo repetir el audio:", error);
      }
    });

    // BOTÓN PARA PASAR A LAS GERBERAS
    $("toFlowers").addEventListener("click", () => {
      showScene("flowers");
      startFlowerSequence();
    });

    // FRASES AL TOCAR LAS FLORES
    hotspots.forEach(button => {
      button.addEventListener("click", () => {
        if (!button.classList.contains("ready")) return;

        const index = Number(button.dataset.flower);

        if (!Number.isInteger(index) ||
            index < 0 ||
            index >= romanticMessages.length) {
          return;
        }

        $("flowerPhrase").textContent =
          romanticMessages[index];

        button.animate(
          [
            {
              transform: "translate(-50%, -50%) scale(1)"
            },
            {
              transform: "translate(-50%, -50%) scale(1.2)"
            },
            {
              transform: "translate(-50%, -50%) scale(1)"
            }
          ],
          {
            duration: 350
          }
        );
      });
    });

    // VOLVER A ESCUCHAR
    $("playAudio").addEventListener("click", () => {
      if ($("flowers").classList.contains("active")) {
        startFlowerSequence();
      }
    });

    // ESCENA INICIAL
    showScene("welcome");

    console.log("Jardín para Mafer: script cargado correctamente");
  });
})();
    
