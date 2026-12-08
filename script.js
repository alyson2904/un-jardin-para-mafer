
const $ = id => document.getElementById(id);

// Animación de las letras de bienvenida
document.querySelectorAll("#welcomeTitle span").forEach((el, i) => {
    el.style.setProperty("--i", i + 1);
});

// Control de las escenas
const scenes = ["welcome", "game", "beach", "letter", "flowers"].map($);

function show(id) {
    scenes.forEach(scene => {
        scene.classList.toggle("active", scene.id === id);
    });
}

// Comenzar minijuego
$("startBtn").addEventListener("click", () => {
    show("game");
    beginGame();
});

// Preguntas de Ladybug y Cat Noir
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
        a: ["Rena Rouge", "Queen Bee", "Ladybug", "Vesperia"],
        c: 2
    },
    {
        q: "¿Qué objeto usa Cat Noir como arma?",
        a: ["Un bastón", "Un yo-yo", "Un látigo", "Un escudo"],
        c: 0
    }
];

let qi = 0;
let score = 0;
let time = 15;
let tick = null;
let locked = false;

function beginGame() {
    qi = 0;
    score = 0;

    $("score").textContent = score;

    renderQ();
}

function renderQ() {
    if (qi >= questions.length) {
        clearInterval(tick);

        $("question").textContent = "¡Terminaste!";

        $("answers").innerHTML = `
            <button class="answer correct" id="finishGame">
                Ver lo que preparé para ti
            </button>
        `;

        $("questionNo").textContent =
            `Resultado: ${score} de ${questions.length}`;

        $("feedback").textContent = "";
        $("timer").textContent = "";
        $("timerBar").style.width = "0";

        $("finishGame").onclick = () => {
            show("beach");
        };

        return;
    }

    locked = false;
    time = 15;

    const q = questions[qi];

    $("questionNo").textContent =
        `Pregunta ${qi + 1} de ${questions.length}`;

    $("question").textContent = q.q;
    $("feedback").textContent = "";
    $("timer").textContent = time;
    $("timerBar").style.width = "100%";

    $("answers").innerHTML = "";

    q.a.forEach((answerText, i) => {
        const button = document.createElement("button");

        button.className = "answer";
        button.textContent = answerText;

        button.onclick = () => answer(i);

        $("answers").appendChild(button);
    });

    clearInterval(tick);

    tick = setInterval(() => {
        time--;

        $("timer").textContent = time;
        $("timerBar").style.width = (time / 15 * 100) + "%";

        if (time <= 0) {
            answer(-1);
        }
    }, 1000);
}

function answer(i) {
    if (locked) return;

    locked = true;

    clearInterval(tick);

    const q = questions[qi];

    [...$("answers").children].forEach((button, j) => {
        button.disabled = true;

        if (j === q.c) {
            button.classList.add("correct");
        }

        if (j === i && i !== q.c) {
            button.classList.add("wrong");
        }
    });

    if (i === q.c) {
        score++;

        $("score").textContent = score;
        $("feedback").textContent = "¡Correcto!";
    } else {
        $("feedback").textContent =
            "¡La respuesta era " + q.a[q.c] + "!";
    }

    setTimeout(() => {
        qi++;
        renderQ();
    }, 1050);
}

// Transición de playa a carta
$("toLetter").onclick = () => {
    show("letter");
};

// Transición de carta a gerberas
$("toFlowers").onclick = () => {
    show("flowers");
    startFlowers();
};

// Crear los pétalos de las seis gerberas
document.querySelectorAll(".gerbera").forEach(flower => {
    const svg = flower.querySelector("svg");
    const petals = flower.querySelector(".petals");

    for (let k = 0; k < 16; k++) {
        const angle = k * Math.PI / 8;

        const x = 60 + Math.cos(angle) * 26;
        const y = 55 + Math.sin(angle) * 26;

        const petal = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "ellipse"
        );

        petal.setAttribute("cx", x);
        petal.setAttribute("cy", y);
        petal.setAttribute("rx", "7");
        petal.setAttribute("ry", "22");

        petal.setAttribute(
            "transform",
            `rotate(${k * 22.5} 60 55)`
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

// Sincronización del audio y las seis gerberas
let flowerTimer = null;
let flowerLoop = false;

const audio = $("gerberaAudio");

function resetFlowers() {
    document.querySelectorAll(".gerbera").forEach(flower => {
        flower.classList.remove("show");
    });

    $("flowerMessage").textContent = "Seis flores para ti";
}

function startFlowers() {
    clearInterval(flowerTimer);

    flowerLoop = true;

    audio.pause();
    audio.currentTime = 0;

    resetFlowers();

    audio.play().catch(() => {
        console.log("El navegador necesita permitir la reproducción del audio.");
    });

    syncFlowers();

    audio.onended = () => {
        if (flowerLoop) {
            audio.currentTime = 0;

            resetFlowers();

            audio.play().catch(() => {});

            syncFlowers();
        }
    };
}

function syncFlowers() {
    clearInterval(flowerTimer);

    flowerTimer = setInterval(() => {
        const t = audio.currentTime;

        // A partir del segundo 6 aparecen las seis flores
        if (t >= 6) {
            const numberOfFlowers = Math.min(
                6,
                Math.floor((t - 6) / 0.48) + 1
            );

            document.querySelectorAll(".gerbera").forEach((flower, i) => {
                flower.classList.toggle(
                    "show",
                    i < numberOfFlowers
                );
            });
        }

        // A partir del segundo 9 aparece el mensaje
        if (t >= 9) {
            $("flowerMessage").textContent =
                "Estoy enamorada de ti";
        } else {
            $("flowerMessage").textContent =
                "Seis flores para ti";
        }

    }, 100);
}

// Botón para volver a escuchar la narración
$("playAudio").onclick = () => {
    if (!$("flowers").classList.contains("active")) {
        return;
    }

    startFlowers();
};
          
