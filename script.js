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

duo_opened = false;
active_modal = null;

go_arrow.addEventListener("click", () => {
    classroom.style.display = "none";
    teacher.style = null;
    setTimeout(() => {
        pattie.style = null;
    }, 500);
    setTimeout(() => {
        dialogue.style = null;
    }, 1000);
})

dialogue.addEventListener("click", () => {
    console.log(dialogue_text.dataset.stage)
    if (dialogue_text.dataset.stage == "where-smartpass") {
        dialogue_text.textContent = "Go back and make your SmartPass!"
        dialogue_text.dataset.stage = "go-back"
    } else if (dialogue_text.dataset.stage == "go-back") {
        dialogue.style.display = "none";
        classroom.style = null;
        teacher.style.display = "none";
        pattie.style.display = "none";
        dialogue_text.dataset.stage = "go-back"
    }
})

agenda.addEventListener("click", () => {
    agenda_modal.style = null;
    active_modal = agenda_modal;
})

note.addEventListener("click", () => {
    note_modal.style = null;
    active_modal = note_modal;
})

notebook.addEventListener("click", () => {
    notebook_modal.style = null;
    active_modal = notebook_modal;
})

duo.addEventListener("click", () => {
    duo_modal.style = null;
    active_modal = duo_modal;
})

open_phone.addEventListener("click", () => {
    duo_front.style.display = "none";
    duo_inner.style = null;
    duo_img.src = "images/duo/duo_inner.png"
    duo_opened = true;
})

duo_img.addEventListener("click", () => {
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
        active_modal.style.display = "none";
        duo_inner.style.display = "none";
        duo_front.style = null;
        duo_img.src = "images/duo/duo_folded.png"
        duo_opened = false;
        active_modal = null;
    }
}