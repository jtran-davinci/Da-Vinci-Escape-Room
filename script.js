var go_arrow = document.getElementById("goArrow")
var classroom = document.getElementById("classroom")
var teacher = document.getElementById("teacher")
var pattie = document.getElementById("pattie")
var dialogue = document.getElementById("dialogue")
var dialogue_text = document.getElementById("dialogue-text")
var agenda = document.getElementById("agenda")
var agenda_modal = document.getElementById("agenda-modal")
var note = document.getElementById("note")
var note_modal = document.getElementById("note-modal")
var notebook = document.getElementById("notebook")
var notebook_modal = document.getElementById("notebook-modal")
var duo = document.getElementById("duo")
var duo_modal = document.getElementById("duo-modal")
var open_phone = document.getElementById("open-phone")
var duo_front = document.getElementById("duo-front")
var duo_inner = document.getElementById("duo-inner")
var duo_img = document.getElementById("duo-img")
var create_pass = document.getElementById("create-pass")
var captcha = document.getElementById("captcha")
var smartpass_timer = document.getElementById("smartpass-timer")
var smartpass_time = document.getElementById("smartpass-time")
var bg_audio = document.getElementById("bg-audio")
var click = new Audio('audio/click.wav')

var totalSeconds = 10 * 60;

var next_URL = "https://en.wikipedia.org/wiki/Jensen_Huang"

var grids = [
    "grid-one",
    "grid-two",
    "grid-three",
    "grid-four",
    "grid-five",
    "grid-six",
    "grid-seven",
    "grid-eight",
    "grid-nine"
]

var rotations = [90, 180, 270]

duo_opened = false;
active_modal = null;

go_arrow.addEventListener("click", () => {
    if (dialogue_text.dataset.stage == "created") {
        window.location.href = `${next_URL}?time=${totalSeconds}`
    } else {
        classroom.style.display = "none";
        teacher.style = null;
        setTimeout(() => {
            pattie.style = null;
            document.getElementById("scare-audio").play()
        }, 1000);
        setTimeout(() => {
            dialogue.style = null;
        }, 2000);
    }
})

dialogue.addEventListener("click", () => {
    click.play()
    if (dialogue_text.dataset.stage == "where-smartpass") {
        dialogue_text.textContent = "Go back and make your SmartPass!"
        dialogue_text.dataset.stage = "go-back"
    } else if (dialogue_text.dataset.stage == "go-back") {
        dialogue.style.display = "none";
        classroom.style = null;
        teacher.style.display = "none";
        pattie.style.display = "none";
        dialogue_text.dataset.stage = "go-back"
        duo.classList.add("interactable")
        duo.classList.remove("disabled")

        duo.addEventListener("click", () => {
            duo_modal.style = null;
            active_modal = duo_modal;
        })
    }
})

agenda.addEventListener("click", () => {
    click.play()
    agenda_modal.style = null;
    active_modal = agenda_modal;
})

note.addEventListener("click", () => {
    click.play()
    note_modal.style = null;
    active_modal = note_modal;
})

notebook.addEventListener("click", () => {
    click.play()
    notebook_modal.style = null;
    active_modal = notebook_modal;
})

open_phone.addEventListener("click", () => {
    click.play()
    duo_front.style.display = "none";
    duo_inner.style = null;
    duo_img.src = "images/duo/duo_inner.png"
    duo_opened = true;
})

duo_img.addEventListener("click", () => {
    click.play()
    if (!duo_opened) {
        duo_front.style.display = "none";
        duo_inner.style = null;
        duo_img.src = "images/duo/duo_inner.png"
        duo_opened = true;
    } else {
        duo_inner.style.display = "none";
        duo_front.style = null;
        duo_img.src = "images/duo/duo_folded.png"
        duo_opened = false;
    }
})

create_pass.addEventListener("click", () => {
    captcha.style = null;
})

function closeModal() {
    if (active_modal) {
        click.play()
        active_modal.style.display = "none";
        duo_inner.style.display = "none";
        duo_front.style = null;
        duo_img.src = "images/duo/duo_folded.png"
        duo_opened = false;
        active_modal = null;
    }
}

function mix() {
    for (var cell of grids) {
        var randomDeg = rotations[Math.floor(Math.random() * rotations.length)]
        document.getElementById(cell).style.transform = "rotate(" + randomDeg + "deg)"; 
    }
}

function check() {
    var notRight = false
    for (var cell of grids) {
        var theCell = document.getElementById(cell)
        var match = theCell.style.transform.match(/rotate\((-?\d+)deg\)/);
        var currentAngle = match ? parseInt(match[1], 10) : 0;

        if (currentAngle != 0) {
            console.log("nope")
            notRight = true
            return
        }
    }

    if (!notRight) {
        console.log("done")
        for (var cell of grids) {
            document.getElementById(cell).classList.remove("interactable")
            document.getElementById(cell).onclick = null;
        }
        captcha.style.display = "none";
        document.querySelector("#create-pass h1").textContent = "Your pass has been started"
        create_pass.classList.remove("interactable")
        captcha = null;
        smartpass_timer.style = null;
        dialogue_text.dataset.stage = "created";
        startTimer();
    }
}

function rotate(cell) {
    click.play()
    var match = cell.style.transform.match(/rotate\((-?\d+)deg\)/);
    var currentAngle = match ? parseInt(match[1], 10) : 0;
    var newAngle = (currentAngle + 90) % 360;

    cell.style.transform = `rotate(${newAngle}deg)`;
    check()
} 

function startTimer() {
    setInterval(() => {
        totalSeconds--;

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        const formattedSeconds = String(seconds).padStart(2, "0");

        if (totalSeconds >= 0) {
            smartpass_time.textContent = `${minutes}:${formattedSeconds} remaining`;
        } else {
            smartpass_time.textContent = "Someone is looking for you...";
            clearInterval(timer);
        }
    }, 1000);
}

var startBGAudio = () => {
    bg_audio.play()
    .then(() => {
        ['click', 'keydown', 'touchstart'].forEach(event => {
          document.removeEventListener(event, startBGAudio);
        });
    })
}

['click', 'keydown', 'touchstart'].forEach(event => {
    document.addEventListener(event, startBGAudio);
});

mix()