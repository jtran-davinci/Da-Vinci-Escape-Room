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
var click = preloaded_audio["audio/click.wav"]
var scare = preloaded_audio["audio/scare.wav"]
var gobackaudio = preloaded_audio["audio/GoBack.wav"]
var wheressmartpass = preloaded_audio["audio/WheresYourSmartpass.wav"]
var yawn = preloaded_audio["audio/yawn.mp3"]

var intro = document.getElementById("intro")
var intro_text = document.getElementById("intro-text")
var intro_zs = intro.querySelectorAll(".intro-z")
var zs_left = intro_zs.length

for (let z of intro_zs) {
    z.style.setProperty("--z-x", Math.random() * 100 + "%")
    z.style.setProperty("--z-y", Math.random() * 100 + "%")

    var z_image = new Image()
    z_image.alt = ""
    z_image.addEventListener("load", event => {
        z.replaceChildren(event.target)
    })
    z_image.src = "images/z.gif"

    z.addEventListener("click", () => {
        click.currentTime = 0
        click.play().catch(() => {})
        z.remove()
        zs_left--
        if (zs_left > 0) return

        startBGAudio()
        intro_text.textContent = "Where am I?"
        intro_text.classList.add("visible")
        yawn.play().catch(() => {})
        setTimeout(() => {
            intro.classList.add("fade-out")
        }, 3000)
    }, {once: true})
}

intro.addEventListener("animationend", () => {
    intro.remove()
    classroom.inert = false
    if (current_track) {
        current_track.currentTime = 0
        current_track.muted = false
    }
    if (music_gain) music_gain.gain.value = 1
    startBGAudio()
}, {once: true})

var passDuration = 10 * 60;

var next_URL = "https://romtem519.github.io/EscapeRoom/room-2/"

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
var tiles = grids.map(id => document.getElementById(id))
var pieces = tiles.map((tile, index) => ({src: tile.getAttribute("src"), home: index, angle: 0}))
var buttons = tiles.map(tile => tile.parentElement)
var drag = null
var solved = false

for (var i = 0; i < tiles.length; i++) {
    let index = i
    var button = tiles[index].parentElement
    button.setAttribute("aria-label", "Tile " + (index + 1))
    button.addEventListener("click", event => {
        if (event.detail == 0) rotateTile(index)
    })
    button.addEventListener("pointerdown", event => startDrag(event, index))
    button.addEventListener("pointermove", moveDrag)
    button.addEventListener("pointerup", endDrag)
    button.addEventListener("pointercancel", cancelDrag)
    button.addEventListener("lostpointercapture", cancelDrag)
    button.addEventListener("keydown", event => keyboardSwap(event, index))
}

duo_opened = false;
active_modal = null;
var viewed_items = new Set()

go_arrow.addEventListener("pointerenter", event => {
    if (event.pointerType != "touch" && dialogue_text.dataset.stage == "created" && !leaving) muffleMusic(true)
})

go_arrow.addEventListener("pointerleave", () => {
    if (dialogue_text.dataset.stage == "created" && !leaving) muffleMusic(false)
})

go_arrow.addEventListener("click", () => {
    if (viewed_items.size < 3) return
    if (dialogue_text.dataset.stage == "created") {
        if (leaving) return
        const leaveRoom = () => {
            window.location.href = window.SmartPassTimer.withTime(next_URL)
        }
        leaving = true
        if (current_track && !current_track.paused && music_context?.state == "running") {
            muffleMusic(true)
            changeMusicParam(music_gain.gain, 0, 0.5)
            setTimeout(leaveRoom, 500)
        } else {
            leaveRoom()
        }
    } else {
        muffleMusic(true)
        classroom.style.display = "none";
        teacher.style = null;
        setTimeout(() => {
            pattie.style = null;
            scare.play()
        }, 1000);
        setTimeout(() => {
            dialogue.style = null;
            if (dialogue_text.dataset.stage == "go-back") {
                gobackaudio.play();
            } else {
                wheressmartpass.play();
            }
        }, 3000);
    }
})

dialogue.addEventListener("click", () => {
    click.play()
    if (dialogue_text.dataset.stage == "where-smartpass") {
        dialogue_text.textContent = "Go back to class and get your SmartPass!"
        dialogue_text.dataset.stage = "go-back"
        gobackaudio.play();
    } else if (dialogue_text.dataset.stage == "go-back") {
        dialogue.style.display = "none";
        classroom.style = null;
        teacher.style.display = "none";
        pattie.style.display = "none";
        muffleMusic(false)
        dialogue_text.dataset.stage = "go-back"
        duo.classList.add("interactable")
        duo.classList.remove("disabled")

        duo.addEventListener("click", () => {
            duo_modal.style = null;
            active_modal = duo_modal;
        })
    }
})

function viewItem(modal) {
    click.play()
    modal.style = null;
    active_modal = modal;
    viewed_items.add(modal)
    if (viewed_items.size == 3) {
        go_arrow.classList.remove("locked")
        go_arrow.classList.add("interactable")
        go_arrow.removeAttribute("aria-disabled")
    }
}

agenda.addEventListener("click", () => {
    viewItem(agenda_modal)
})

note.addEventListener("click", () => {
    viewItem(note_modal)
})

notebook.addEventListener("click", () => {
    viewItem(notebook_modal)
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
        clearDrag()
        duo_inner.style.display = "none";
        duo_front.style = null;
        duo_img.src = "images/duo/duo_folded.png"
        duo_opened = false;
    }
})

create_pass.addEventListener("click", () => {
    if (!solved) {
        captcha.style = null;
    }
})

function closeModal() {
    if (active_modal) {
        clearDrag()
        click.play()
        active_modal.style.display = "none";
        duo_inner.style.display = "none";
        duo_front.style = null;
        duo_img.src = "images/duo/duo_folded.png"
        duo_opened = false;
        active_modal = null;
    }
}

document.addEventListener("keydown", event => {
    if (event.key == "Escape" && active_modal) {
        event.preventDefault()
        closeModal()
    }
})

for (var modal of [agenda_modal, note_modal, notebook_modal, duo_modal]) {
    modal.addEventListener("click", event => {
        if (event.target == event.currentTarget || event.target.matches(".modal-body, .duo-container")) {
            closeModal()
        }
    })
}

function mix() {
    var slots = grids.map((id, index) => index)
    for (var i = 0; i < slots.length; i++) {
        var randomSlot = i + Math.floor(Math.random() * (slots.length - i))
        var slot = slots[i]
        slots[i] = slots[randomSlot]
        slots[randomSlot] = slot
    }
    var scrambledSlots = slots.slice(3)
    for (const slot of scrambledSlots) {
        pieces[slot].angle = rotations[Math.floor(Math.random() * rotations.length)]
    }
    for (var i = 1; i < scrambledSlots.length; i++) {
        swapTiles(scrambledSlots[i - 1], scrambledSlots[i])
    }
    for (var i = 0; i < tiles.length; i++) {
        showTile(i)
    }
}

function swapTiles(first, second) {
    var piece = pieces[first]
    pieces[first] = pieces[second]
    pieces[second] = piece
}

function showTile(index) {
    tiles[index].src = pieces[index].src
    tiles[index].style.transform = "rotate(" + pieces[index].angle + "deg)"
}

function startDrag(event, index) {
    if (solved || drag || !event.isPrimary || event.button != 0) return
    drag = {index, id: event.pointerId, x: event.clientX, y: event.clientY, preview: null, target: -1}
    buttons[index].setPointerCapture(event.pointerId)
}

function moveDrag(event) {
    if (!drag || event.pointerId != drag.id) return
    if (!drag.preview) {
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return
        var tile = tiles[drag.index]
        var preview = document.createElement("img")
        preview.src = tile.src
        preview.alt = ""
        preview.className = "drag-preview"
        preview.style.width = tile.offsetWidth + "px"
        preview.style.height = tile.offsetHeight + "px"
        preview.style.transform = "translate(-50%, -50%) " + tile.style.transform
        document.body.appendChild(preview)
        drag.preview = preview
    }
    drag.preview.style.left = event.clientX + "px"
    drag.preview.style.top = event.clientY + "px"
    if (drag.target != -1) buttons[drag.target].classList.remove("drop-target")
    var hit = document.elementFromPoint(event.clientX, event.clientY)
    var target = buttons.indexOf(hit?.closest(".puzzle-img"))
    drag.target = target == drag.index ? -1 : target
    if (drag.target != -1) buttons[drag.target].classList.add("drop-target")
}

function clearDrag() {
    if (!drag) return
    var gesture = drag
    drag = null
    if (gesture.preview) gesture.preview.remove()
    if (gesture.target != -1) buttons[gesture.target].classList.remove("drop-target")
    var button = buttons[gesture.index]
    if (button.hasPointerCapture(gesture.id)) button.releasePointerCapture(gesture.id)
}

function cancelDrag(event) {
    if (drag && event.pointerId == drag.id) clearDrag()
}

function endDrag(event) {
    if (!drag || event.pointerId != drag.id) return
    moveDrag(event)
    var {index, preview, target} = drag
    clearDrag()
    if (!preview) rotateTile(index)
    else if (target != -1) moveTile(index, target)
}

function keyboardSwap(event, index) {
    if (!event.shiftKey || solved) return
    var target = index
    if (event.key == "ArrowLeft" && index % 3 != 0) target--
    if (event.key == "ArrowRight" && index % 3 != 2) target++
    if (event.key == "ArrowUp" && index >= 3) target -= 3
    if (event.key == "ArrowDown" && index < 6) target += 3
    if (!event.key.startsWith("Arrow")) return
    event.preventDefault()
    if (target == index) return
    moveTile(index, target)
    if (!solved) buttons[target].focus()
}

function moveTile(first, second) {
    click.play()
    swapTiles(first, second)
    showTile(first)
    showTile(second)
    check()
}

function rotateTile(index) {
    if (solved) return
    click.play()
    pieces[index].angle = (pieces[index].angle + 90) % 360
    showTile(index)
    check()
}

function check() {
    if (solved) return
    for (var i = 0; i < pieces.length; i++) {
        if (pieces[i].home != i || pieces[i].angle != 0) return
    }

    solved = true
    clearDrag()
    captcha.style.display = "none";
    document.querySelector("#create-pass h1").textContent = "Your pass has been started"
    create_pass.classList.remove("interactable")
    dialogue_text.dataset.stage = "created";
    window.SmartPassTimer.start(passDuration);
}

var bg_tracks = [
    preloaded_audio["audio/new-fade.mp3"],
    preloaded_audio["audio/nice-to-meet-you-roach.mp3"]
].filter(Boolean)
var remaining_tracks = []
var failed_tracks = new Set()
var current_track = null
var last_track = null
var music_context = null
var music_filter = null
var music_gain = null
var music_muffled = false
var leaving = false

function setupMusic() {
    var AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext || !bg_tracks.length) return

    music_context = new AudioContext()
    music_filter = music_context.createBiquadFilter()
    music_filter.type = "lowpass"
    music_filter.Q.value = -3
    music_filter.frequency.value = music_muffled ? 650 : music_context.sampleRate / 2
    music_gain = music_context.createGain()
    music_gain.gain.value = intro.isConnected ? 0 : 1
    music_filter.connect(music_gain)
    music_gain.connect(music_context.destination)

    for (var track of bg_tracks) {
        music_context.createMediaElementSource(track).connect(music_filter)
    }
}

function changeMusicParam(param, value, duration) {
    param.setTargetAtTime(value, music_context.currentTime, duration / 5)
}

function muffleMusic(muffled) {
    music_muffled = muffled
    if (music_filter) {
        changeMusicParam(music_filter.frequency, muffled ? 650 : music_context.sampleRate / 2, 0.2)
    }
}

function startBGAudio() {
    if (leaving || zs_left > 0) return
    if (!music_context) setupMusic()
    if (music_context?.state == "suspended") music_context.resume().catch(() => {})
    if (current_track) return

    if (!remaining_tracks.length) {
        remaining_tracks = bg_tracks.filter(track => !failed_tracks.has(track) && !track.error)
    }
    if (!remaining_tracks.length) return

    var choices = remaining_tracks.filter(track => track != last_track)
    if (!choices.length) choices = remaining_tracks
    var track = choices[Math.floor(Math.random() * choices.length)]
    remaining_tracks.splice(remaining_tracks.indexOf(track), 1)
    current_track = track
    track.currentTime = 0
    track.muted = intro.isConnected && !music_gain
    track.play().then(() => {
        if (current_track == track) last_track = track
    }).catch(error => {
        if (current_track != track) return
        if (error.name == "NotAllowedError") {
            current_track = null
            remaining_tracks.push(track)
        } else {
            skipTrack(track)
        }
    })
}

function skipTrack(track) {
    failed_tracks.add(track)
    remaining_tracks = remaining_tracks.filter(remaining => remaining != track)
    if (current_track != track) return
    track.pause()
    current_track = null
    startBGAudio()
}

for (let track of bg_tracks) {
    track.addEventListener("ended", () => {
        if (current_track != track) return
        last_track = track
        current_track = null
        startBGAudio()
    })
    track.addEventListener("error", () => skipTrack(track))
}

for (var event of ["click", "keydown", "touchend"]) {
    document.addEventListener(event, startBGAudio)
}

window.addEventListener("pageshow", event => {
    if (!event.persisted || !leaving) return
    leaving = false
    muffleMusic(false)
    if (music_gain) changeMusicParam(music_gain.gain, 1, 0.2)
    startBGAudio()
})

mix()
