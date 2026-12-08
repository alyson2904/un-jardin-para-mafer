
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const $ = id => document.getElementById(id);

    const welcome = $("welcome");
    const puzzle = $("puzzle");
    const letter = $("letter");
    const flowers = $("flowers");

    const scenes = [welcome, puzzle, letter, flowers];

    // Verificar que el HTML y el JavaScript coincidan.
    const required = [
      "welcomeTitle",
      "startBtn",
      "puzzleBoard",
      "puzzleStatus",
      "shufflePuzzle",
      "toFlowers",
      "floatingDecorations"
    ];

    const missing = required.filter(id => !$(id));

    if (missing.length) {
      console.error("Faltan elementos en index.html:", missing);
      return;
    }

    // CAMBIAR DE ESCENA
    function showScene(target) {
      scenes.forEach(scene => {
        scene.classList.toggle("active", scene === target);
      });
    }

    // TÍTULO
    $("welcomeTitle").textContent = "Nuestro primer mes";


    // =====================================
    // ROMPECABEZAS
    // =====================================

    const board = $("puzzleBoard");
    const status = $("puzzleStatus");

    const SIZE = 4;
    const TOTAL = SIZE * SIZE;

    const puzzleImage = "./assets/miraculous-puzzle.jpg";

    let pieces = [];
    let selected = null;
    let completed = false;
    let completionTimer = null;

    function shufflePuzzle() {
      clearTimeout(completionTimer);

      pieces = Array.from(
        { length: TOTAL },
        (_, index) => index
      );

      // Mezclar las piezas.
      for (let i = 0; i < 120; i++) {
        const first = Math.floor(Math.random() * TOTAL);
        const second = Math.floor(Math.random() * TOTAL);

        [pieces[first], pieces[second]] =
          [pieces[second], pieces[first]];
      }

      // Evitar que se genere resuelto.
      if (pieces.every((piece, index) => piece === index)) {
        [pieces[0], pieces[1]] =
          [pieces[1], pieces[0]];
      }

      selected = null;
      completed = false;

      status.textContent =
        "Toca la pieza que quieres mover y después toca el lugar donde quieres colocarla";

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

        const row = Math.floor(piece / SIZE);
        const column = piece % SIZE;

        tile.style.backgroundImage =
          `url("${puzzleImage}")`;

        tile.style.backgroundSize = "400% 400%";

        tile.style.backgroundPosition =
          `${column * 100 / 3}% ${row * 100 / 3}%`;

        if (selected === position) {
          tile.classList.add("selected");
          tile.setAttribute("aria-pressed", "true");
        } else {
          tile.setAttribute("aria-pressed", "false");
        }

        tile.addEventListener("click", () => {
          selectPiece(position);
        });

        board.appendChild(tile);
      });
    }

    function selectPiece(position) {
      if (completed) return;

      // Primer toque: elegir la pieza.
      if (selected === null) {
        selected = position;

        status.textContent =
          "Ahora toca el lugar donde quieres colocar esa pieza";

        renderPuzzle();
        return;
      }

      // Si toca la misma pieza, cancelar selección.
      if (selected === position) {
        selected = null;

        status.textContent =
          "Selecciona la pieza que quieres mover";

        renderPuzzle();
        return;
      }

      // Segundo toque: intercambiar las piezas.
      const temporary = pieces[selected];

      pieces[selected] = pieces[position];
      pieces[position] = temporary;

      selected = null;

      renderPuzzle();
      checkPuzzle();
    }

    function checkPuzzle() {
      const isSolved = pieces.every(
        (piece, index) => piece === index
      );

      if (!isSolved) return;

      completed = true;

      status.textContent =
        "¡Lo lograste!";

      completionTimer = setTimeout(() => {
        showScene(letter);
      }, 1400);
    }

    // BOTÓN DE BIENVENIDA
    $("startBtn").addEventListener("click", () => {
      shufflePuzzle();
      showScene(puzzle);
    });

    // VOLVER A MEZCLAR
    $("shufflePuzzle").addEventListener("click", () => {
      shufflePuzzle();
    });


    // =====================================
    // CARTA Y GERBERAS
    // =====================================

    $("toFlowers").addEventListener("click", () => {
      showScene(flowers);
      startFloatingDecorations();
    });


    // =====================================
    // CORAZONES FLOTANTES
    // =====================================

    const decorationArea = $("floatingDecorations");

    const symbols = [
      "♡",
      "♥",
      "✧",
      "❤",
      "❀",
      "✦",
      "ღ",
      "❥"
    ];

    let decorationInterval = null;

    function createDecoration() {
      if (!flowers.classList.contains("active")) {
        return;
      }

      const item = document.createElement("span");

      item.className = "floating-decoration";

      item.textContent =
        symbols[Math.floor(Math.random() * symbols.length)];

      item.style.left =
        `${Math.random() * 96 + 2}%`;

      item.style.setProperty(
        "--size",
        `${12 + Math.random() * 18}px`
      );

      item.style.setProperty(
        "--duration",
        `${8 + Math.random() * 7}s`
      );

      item.style.setProperty(
        "--drift",
        `${-45 + Math.random() * 90}px`
      );

      decorationArea.appendChild(item);

      // Eliminar el elemento cuando termina su animación.
      item.addEventListener("animationend", () => {
        item.remove();
      }, { once: true });
    }

    function startFloatingDecorations() {
      if (decorationInterval !== null) {
        clearInterval(decorationInterval);
      }

      decorationArea.replaceChildren();

      // Crear algunos corazones desde el inicio.
      for (let i = 0; i < 14; i++) {
        setTimeout(createDecoration, i * 230);
      }

      // Seguir creando detalles durante la escena.
      decorationInterval = setInterval(
        createDecoration,
        650
      );
    }


    // =====================================
    // INICIO
    // =====================================

    showScene(welcome);

    console.log("Nuestro primer mes: página lista.");

  });
})();
    
