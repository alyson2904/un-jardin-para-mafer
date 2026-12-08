
(() => {
  "use strict";

  function initPage() {
    const $ = (id) => document.getElementById(id);

    const required = [
      "welcome", "game", "beach", "letter", "flowers",
      "startBtn", "score", "questionNo", "timer", "timerBar",
      "question", "answers", "feedback", "toLetter", "toFlowers",
      "gerberaAudio", "flowerMessage", "playAudio"
    ];

    const missing = required.filter(id => !$(id));

    if (missing.length) {
      console.error("Faltan elementos en index.html:", missing);
      return;
    }

    const sceneIds = [
      "welcome", "game", "beach", "letter", "flowers"
    ];

    function showScene(id) {
      sceneIds.forEach(sceneId => {
        $(sceneId).classList.toggle(
          "active",
          sceneId === id
        );
      });
    }

    // Animación progresiva del título.
    document.querySelectorAll("#welcomeTitle span")
      .forEach((letter, i) => {
        letter.style.setProperty("--i", i + 1);
      });

    // Preguntas del minijuego.
    const questions = [
      {
        q: "¿Cómo se llama el kwami de Ladybug?",
        a: ["Tikki", "Plagg", "Nooroo", "Wayzz"],
        c: 0
      },
      {
        q: "¿Cómo se llama el kwami de Cat Noir?",
        a: ["Trixx", "Plagg", "Tikki", "Duusu"],
        c: 1
      },
      {
        q: "¿Cuál es el arma de Ladybug?",
        a: ["Un bastón", "Un abanico", "Un yo-yo", "Un arco"],
        c: 2
      },
      {
        q: "¿Qué frase dice Cat Noir al transformarse?",
        a: [
          "Tikki, ¡manchas fuera!",
          "Plagg, ¡garra fuera!",
          "A volar",
          "Transformación"
        ],
        c: 1
      },
      {
        q: "¿Cuál es el nombre de Marinette como heroína?",
        a: [
          "Rena Rouge",
          "Queen Bee",
          "Ladybug",
          "Vesperia"
        ],
        c: 2
      },
      {
        q: "¿Qué objeto usa Cat Noir como arma?",
        a: [
          "Un bastón",
          "Un yo-yo",
          "Un látigo",
          "Un escudo"
        ],
        c: 0
      }
    ];

    let questionIndex = 0;
    let score = 0;
    let seconds = 15;
    let countdown = null;
    let answered = false;

    function stopCountdown() {
      if (countdown !== null) {
        clearInterval(countdown);
        countdown = null;
      }
    }

    function renderQuestion() {
      stopCountdown();

      if (questionIndex >= questions.length) {
        $("question").textContent = "¡Terminaste!";

        $("questionNo").textContent =
          `Resultado: ${score} de ${questions.length}`;

        $("timer").textContent = "—";
        $("timerBar").style.width = "0%";
        $("feedback").textContent = "¡Gracias por jugar!";

        $("answers").innerHTML = `
          <button class="answer correct"
                  type="button"
                  data-action="finish-game">
            Ver lo que preparé para ti
          </button>
        `;

        return;
      }

      answered = false;
      seconds = 15;

      const q = questions[questionIndex];

      $("questionNo").textContent =
        `Pregunta ${questionIndex + 1} de ${questions.length}`;

      $("question").textContent = q.q;
      $("timer").textContent = seconds;
      $("timerBar").style.width = "100%";
      $("feedback").textContent = "";

      $("answers").replaceChildren();

      q.a.forEach((answerText, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "answer";
        button.textContent = answerText;
        button.dataset.answer = String(index);

        $("answers").appendChild(button);
      });

      countdown = setInterval(() => {
        seconds -= 1;

        $("timer").textContent = seconds;

        $("timerBar").style.width =
          `${Math.max(0, seconds / 15 * 100)}%`;

        if (seconds <= 0) {
          chooseAnswer(-1);
        }
      }, 1000);
    }

    function chooseAnswer(index) {
      if (answered || questionIndex >= questions.length) {
        return;
      }

      answered = true;
      stopCountdown();

      const q = questions[questionIndex];

      [...$("answers").querySelectorAll(".answer")]
        .forEach((button, i) => {
          button.disabled = true;

          if (i === q.c) {
            button.classList.add("correct");
          }

          if (i === index && index !== q.c) {
            button.classList.add("wrong");
          }
        });

      if (index === q.c) {
        score += 1;
        $("score").textContent = score;
        $("feedback").textContent = "¡Correcto!";
      } else {
        $("feedback").textContent =
          `La respuesta era ${q.a[q.c]}`;
      }

      setTimeout(() => {
        questionIndex += 1;
        renderQuestion();
      }, 950);
    }

    function startGame() {
      questionIndex = 0;
      score = 0;

      $("score").textContent = "0";

      showScene("game");
      renderQuestion();
    }

    // Construcción de las seis gerberas.
    document.querySelectorAll(".gerbera").forEach(flower => {
      const svg = flower.querySelector("svg");
      const petals = flower.querySelector(".petals");

      if (!svg || !petals || petals.children.length) {
        return;
      }

      for (let i = 0; i < 16; i++) {
        const petal = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "ellipse"
        );

        petal.setAttribute("cx", 60);
        petal.setAttribute("cy", 29);
        petal.setAttribute("rx", 7);
        petal.setAttribute("ry", 22);

        petal.setAttribute(
          "transform",
          `rotate(${i * 22.5} 60 55)`
        );

        petal.setAttribute("class", "petal");

        petals.appendChild(petal);
      }

      const stem = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
      );

      stem.setAttribute("d", "M60 75 Q54 112 61 174");
      stem.setAttribute("class", "stem");

      svg.appendChild(stem);
    });

    // Audio y sincronización de las flores.
    const audio = $("gerberaAudio");

    let flowerInterval = null;
    let loopEnabled = false;

    function resetFlowers() {
      document.querySelectorAll(".gerbera").forEach(flower => {
        flower.classList.remove("show");
      });

      $("flowerMessage").textContent = "Seis flores para ti";
    }

    function updateFlowers() {
      const t = audio.currentTime;

      // A los 6 segundos comienzan a aparecer las flores.
      if (t >= 6) {
        const visible = Math.min(
          6,
          Math.floor((t - 6) / 0.48) + 1
        );

        document.querySelectorAll(".gerbera")
          .forEach((flower, index) => {
            flower.classList.toggle("show", index < visible);
          });
      } else {
        document.querySelectorAll(".gerbera").forEach(flower => {
          flower.classList.remove("show");
        });
      }

      // Mensaje a partir del segundo 9.
      $("flowerMessage").textContent =
        t >= 9
          ? "Estoy enamorada de ti"
          : "Seis flores para ti";
    }

    async function playGerberaAudio() {
      if (flowerInterval !== null) {
        clearInterval(flowerInterval);
      }

      loopEnabled = true;

      audio.pause();
      audio.currentTime = 0;

      resetFlowers();

      try {
        await audio.play();
      } catch (error) {
        console.warn(
          "El navegador bloqueó el audio:",
          error
        );

        $("flowerMessage").textContent =
          "Toca «Escuchar de nuevo» para reproducir el audio";
      }

      flowerInterval = setInterval(updateFlowers, 100);
    }

    // Repetición automática al terminar el audio.
    audio.addEventListener("ended", async () => {
      if (!loopEnabled) return;

      resetFlowers();
      audio.currentTime = 0;

      try {
        await audio.play();
      } catch (error) {
        console.warn(
          "No se pudo repetir el audio:",
          error
        );
      }
    });

    // Control de todos los botones.
    document.addEventListener("click", (event) => {
      const button = event.target.closest("button");

      if (!button) return;

      if (button.id === "startBtn") {
        event.preventDefault();
        startGame();

      } else if (button.dataset.answer !== undefined) {
        event.preventDefault();
        chooseAnswer(Number(button.dataset.answer));

      } else if (button.dataset.action === "finish-game") {
        event.preventDefault();
        showScene("beach");

      } else if (button.id === "toLetter") {
        event.preventDefault();
        showScene("letter");

      } else if (button.id === "toFlowers") {
        event.preventDefault();
        showScene("flowers");
        playGerberaAudio();

      } else if (button.id === "playAudio") {
        event.preventDefault();

        if ($("flowers").classList.contains("active")) {
          playGerberaAudio();
        }
      }
    });

    // Mostrar la bienvenida al cargar.
    showScene("welcome");

    console.info(
      "Página de Mafer lista. JavaScript cargado correctamente."
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initPage,
      { once: true }
    );
  } else {
    initPage();
  }
})();
          
