var go_arrow = document.getElementById("goArrow")
var classroom = document.getElementById("classroom")
var teacher = document.getElementById("teacher")
var pattie = document.getElementById("pattie")
var dialogue = document.getElementById("dialogue")
var dialogue_text = document.getElementById("dialogue-text")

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
    if (dialogue.dataset.stage == "where_smartpass") {
        dialogue_text.textContent = "Go back and make your SmartPass!"
    }
})