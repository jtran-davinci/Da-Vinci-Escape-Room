(() => {
    if (window.SmartPassMusic) return

    var tracks = (document.currentScript?.dataset.tracks || "")
        .split(",")
        .map(path => path.trim())
        .filter(Boolean)
        .map(path => new URL(path, document.baseURI).href)
    if (!tracks.length) return

    var audio = new Audio()
    var failed = new Set()
    var index = 0
    var leaving = false
    var started = !document.currentScript.hasAttribute("data-manual")
    var context
    var filter
    var frame

    function restore() {
        var position = 0
        var params = new URLSearchParams(window.location.search)
        var track = params.get("musicTrack")
        var time = params.get("musicTime")
        if (/^\d+$/.test(track) && Number(track) < tracks.length &&
            time?.trim() && Number.isFinite(Number(time)) && Number(time) >= 0) {
            index = Number(track)
            position = Number(time)
        }
        audio.src = tracks[index]
        audio.currentTime = position
        audio.volume = 0
    }

    function fade(volume) {
        cancelAnimationFrame(frame)
        var from = audio.volume
        var start = performance.now()
        function step(now) {
            var progress = Math.max(0, Math.min(1, (now - start) / 500))
            audio.volume = from + (volume - from) * progress
            if (progress < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
    }

    function play() {
        if (leaving || !started) return
        if (context?.state == "suspended") context.resume().catch(() => {})
        if (!audio.paused || failed.has(tracks[index])) return
        if (audio.ended) return next()
        audio.play().catch(() => {})
    }

    function start() {
        started = true
        play()
    }

    function muffle(enabled) {
        if (leaving) return
        var AudioContext = window.AudioContext || window.webkitAudioContext
        if (!AudioContext) return
        if (!context) {
            context = new AudioContext()
            filter = context.createBiquadFilter()
            filter.type = "lowpass"
            filter.Q.value = -3
            filter.frequency.value = context.sampleRate / 2
            context.createMediaElementSource(audio).connect(filter)
            filter.connect(context.destination)
        }
        if (context.state == "suspended") context.resume().catch(() => {})
        filter.frequency.setTargetAtTime(enabled ? 650 : context.sampleRate / 2, context.currentTime, 0.04)
    }

    function next() {
        if (leaving || tracks.every(track => failed.has(track))) return
        do {
            index = (index + 1) % tracks.length
        } while (failed.has(tracks[index]))
        audio.src = tracks[index]
        play()
    }

    function skip() {
        if (!audio.error) return
        failed.add(tracks[index])
        next()
    }

    function navigate(destination) {
        if (leaving) return
        leaving = true
        function leave() {
            var url = new URL(destination, document.baseURI)
            url.searchParams.set("musicTrack", index)
            url.searchParams.set("musicTime", audio.currentTime)
            window.location.assign(url.href)
        }
        if (audio.paused || audio.volume == 0) return leave()
        fade(0)
        setTimeout(leave, 500)
    }

    window.SmartPassMusic = {start, muffle, navigate}
    audio.addEventListener("ended", next)
    audio.addEventListener("error", skip)
    audio.addEventListener("playing", () => {
        if (!leaving) fade(1)
    })
    for (var event of ["click", "keydown", "touchend"]) {
        document.addEventListener(event, play)
    }
    document.addEventListener("click", event => {
        var link = event.target.closest?.("a[href]")
        if (!link || event.defaultPrevented || event.button != 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute("download")) return
        var target = link.getAttribute("target") || document.querySelector("base[target]")?.target
        if (target && target.toLowerCase() != "_self") return
        var url = new URL(link.href, document.baseURI)
        if (!["http:", "https:"].includes(url.protocol) || url.origin != location.origin) return
        if (url.pathname == location.pathname && url.search == location.search) return
        event.preventDefault()
        navigate(url.href)
    })
    window.addEventListener("pagehide", () => {
        leaving = true
        audio.pause()
        cancelAnimationFrame(frame)
    })
    window.addEventListener("pageshow", event => {
        if (!event.persisted) return
        leaving = false
        audio.volume = 0
        play()
    })
    restore()
    play()
})()
