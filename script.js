
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    // ELEMENTOS PRINCIPALES
    const welcome = $("welcome");
    const puzzle = $("puzzle");
    const letter = $("letter");
    const flowers = $("flowers");

    const scenes = [welcome, puzzle, letter, flowers];

    const required = [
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
      console.error("Faltan elementos del HTML:", missing);
      return;
    }

    function showScene(scene) {
      scenes.forEach(item => {
        item.classList.toggle("active", item === scene);
      });
    }


    // ==========================================
    // 1. BIENVENIDA
    // ==========================================

    document.querySelectorAll("#welcomeTitle span")
      .forEach((letter, index) => {
        letter.style.setProperty("--i", index + 1);
      });


    // ==========================================
    // 2. ROMPECABEZAS DE MIRACULOUS
    // ==========================================

    const board = $("puzzleBoard");
    const SIZE = 4;
    const TOTAL = SIZE * SIZE;

    const puzzleImage = "./assets/miraculous-puzzle.jpg";

    let pieces = [];
    let selected = null;
    let completed = false;
    let transitionTimer = null;

    function shufflePieces() {
      pieces = Array.from(
        { length: TOTAL },
        (_, index) => index
      );

      // Mezcla más difícil mediante intercambios.
      for (let i = 0; i < 100; i++) {
        const a = Math.floor(Math.random() * TOTAL);
        const b = Math.floor(Math.random() * TOTAL);

        [pieces[a], pieces[b]] = [
          pieces[b],
          pieces[a]
        ];
      }

      if (pieces.every((piece, index) => piece === index)) {
        [pieces[0], pieces[1]] = [pieces[1], pieces[0]];
      }

      selected = null;
      completed = false;

      $("puzzleStatus").textContent =
        "16 piezas · toca dos piezas para intercambiarlas";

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
          "Pieza " + (position + 1)
        );

        tile.style.backgroundImage = `url("${puzzleImage}")`;

        const row = Math.floor(piece / SIZE);
        const column = piece % SIZE;

        tile.style.backgroundSize = "400% 400%";

        tile.style.backgroundPosition =
          `${column * 100 / 3}% ${row * 100 / 3}%`;

        if (selected === position) {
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
      if (completed) return;

      if (selected === null) {
        selected = position;
        renderPuzzle();
        return;
      }

      if (selected === position) {
        selected = null;
        renderPuzzle();
        return;
      }

      // Intercambiar las piezas seleccionadas.
      const temporary = pieces[selected];

      pieces[selected] = pieces[position];
      pieces[position] = temporary;

      selected = null;

      renderPuzzle();
      checkPuzzle();
    }

    function checkPuzzle() {
      const isComplete = pieces.every(
        (piece, index) => piece === index
      );

      if (!isComplete) return;

      completed = true;

      $("puzzleStatus").textContent =
        "¡Lo armaste!";

      clearTimeout(transitionTimer);

      transitionTimer = setTimeout(() => {
        showScene(letter);
      }, 1300);
    }

    // Botón de bienvenida.
    $("startBtn").addEventListener("click", () => {
      clearTimeout(transitionTimer);
      shufflePieces();
      showScene(puzzle);
    });

    // Volver a mezclar.
    $("shufflePuzzle").addEventListener("click", () => {
      shufflePieces();
    });


    // ==========================================
    // 3. GERBERAS Y AUDIO
    // ==========================================

    const audio = $("gerberaAudio");
    const bouquet = $("gerberaImage");

    const hotspots = [
      ...document.querySelectorAll(".flower-hotspot")
    ];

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
    let audioStarting = false;

    function resetFlowers() {
      bouquet.classList.remove("drawn");

      bouquet.style.transition = "none";
      bouquet.style.clipPath = "inset(100% 0 0 0)";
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

      // Progreso de aparición durante los primeros 6 segundos.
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

    function stopFlowerTimer() {
      if (flowerTimer !== null) {
        clearInterval(flowerTimer);
        flowerTimer = null;
      }
    }

    async function playFlowerAudio() {
      stopFlowerTimer();
      resetFlowers();

      audioStarting = true;

      audio.pause();
      audio.currentTime = 0;

      try {
        await audio.play();

        audioStarting = false;

        // Sincronización de la animación con el audio.
        flowerTimer = setInterval(() => {
          if (!audio.paused) {
            updateFlowerAnimation();
          }
        }, 50);

      } catch (error) {
        audioStarting = false;

        $("flowerPhrase").textContent =
          "Pulsa Escuchar de nuevo para reproducir el audio";

        console.error("Error al reproducir el audio:", error);
      }
    }

    // Repetición automática sincronizada.
    audio.addEventListener("ended", () => {
      if (!audioLoop) return;

      if (!flowers.classList.contains("active")) {
        return;
      }

      playFlowerAudio();
    });

    // Pasar de la carta a las flores.
    $("toFlowers").addEventListener("click", () => {
      showScene(flowers);
      playFlowerAudio();
    });

    // Escuchar nuevamente.
    $("playAudio").addEventListener("click", () => {
      if (flowers.classList.contains("active")) {
        playFlowerAudio();
      }
    });


    // ==========================================
    // 4. FRASES AL TOCAR LAS FLORES
    // ==========================================

    hotspots.forEach(button => {
      button.addEventListener("click", () => {
        if (!button.classList.contains("ready")) {
          return;
        }

        const index = Number(button.dataset.flower);

        if (
          !Number.isInteger(index) ||
          index < 0 ||
          index >= messages.length
        ) {
          return;
        }

        $("flowerPhrase").textContent = messages[index];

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
            duration: 350,
            easing: "ease-out"
          }
        );
      });
    });


    // ==========================================
    // 5. INICIO
    // ==========================================

    showScene(welcome);

    console.log(
      "Jardín para Mafer: todos los controles están preparados."
    );

  });

})();
