(() => {
    if (window.SmartPassTimer) return;

    const EXPIRY_URL = "https://tri1606.github.io/Escape-room-3/Caught/";
    const expirySetting = document.currentScript?.dataset.expiryUrl?.trim() || EXPIRY_URL.trim();
    let expiryUrl;
    try {
        if (expirySetting) {
            const url = new URL(expirySetting, document.baseURI);
            if (url.protocol === "https:" || url.protocol === "http:") expiryUrl = url.href;
        }
    } catch {}

    let stopped = false;
    let finished = false;
    let collapsed = false;
    let deadline;
    let duration;
    let interval;
    let host;
    let ring;
    let time;
    let progress;
    let expired;

    function mount() {
        host = document.createElement("div");
        host.id = "smartpass-timer";
        const shadow = host.attachShadow({ mode: "open" });
        shadow.innerHTML = `
            <style>
                :host {
                    all: initial;
                    position: fixed;
                    top: 5%;
                    left: 12px;
                    z-index: 102;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    --panel-width: min(220px, calc(100vw - 80px));
                    transition: transform 220ms ease;
                    pointer-events: none;
                }
                button {
                    pointer-events: auto;
                    border: 0;
                    border-radius: 8px;
                    background: #009d73;
                    color: #fff;
                    width: 44px;
                    height: 44px;
                    display: grid;
                    place-items: center;
                    padding: 0;
                    cursor: pointer;
                }
                button svg {
                    width: 18px;
                    height: 18px;
                    stroke: currentColor;
                    stroke-width: 2;
                }
                .panel { pointer-events: auto; }
                .panel[inert] { pointer-events: none; }
                :host([data-collapsed]) {
                    transform: translateX(calc(-1 * (var(--panel-width) + 12px)));
                }
                :host([data-collapsed]) button svg { transform: rotate(180deg); }
                @media (prefers-reduced-motion: reduce) {
                    :host { transition: none; }
                }
                section {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                    box-sizing: border-box;
                    width: var(--panel-width);
                    padding: 12px;
                    border-radius: 16px;
                    background: #009d73;
                    color: #fff;
                    text-align: center;
                    font: 500 18px system-ui, sans-serif;
                }
                h3 { margin: 0; font: inherit; }
                .ring { position: relative; width: min(132px, 24vh); }
                svg {
                    display: block;
                    width: 100%;
                    fill: none;
                    stroke-width: 9;
                    stroke-linecap: round;
                }
                .track { stroke: #d3d3d3; }
                .progress { stroke: #7c3aed; }
                [role="timer"] {
                    position: absolute;
                    inset: 0;
                    display: grid;
                    place-items: center;
                    font-size: clamp(14px, 4vh, 24px);
                    font-variant-numeric: tabular-nums;
                }
            </style>
            <section class="panel" id="timer-panel">
                <h3>Time Remaining:</h3>
                <div class="ring">
                    <svg viewBox="0 0 120 120" aria-hidden="true">
                        <path class="track" d="M 76 14 A 49 49 0 1 1 44 14" />
                        <path class="progress" d="M 76 14 A 49 49 0 1 1 44 14" pathLength="100" />
                    </svg>
                    <h3 role="timer"></h3>
                </div>
                <h3 role="status" hidden></h3>
            </section>
            <button type="button" aria-expanded="true" aria-controls="timer-panel" aria-label="Hide timer">
                <svg viewBox="0 0 18 18" aria-hidden="true">
                    <path d="M 11.5 4 L 6.5 9 L 11.5 14" />
                </svg>
            </button>
        `;
        const toggle = shadow.querySelector("button");
        const panel = shadow.querySelector(".panel");
        function updateVisibility() {
            host.toggleAttribute("data-collapsed", collapsed);
            panel.inert = collapsed;
            toggle.setAttribute("aria-expanded", String(!collapsed));
            toggle.setAttribute("aria-label", collapsed ? "Show timer" : "Hide timer");
        }
        updateVisibility();
        toggle.addEventListener("click", () => {
            collapsed = !collapsed;
            updateVisibility();
        });
        ring = shadow.querySelector(".ring");
        time = shadow.querySelector('[role="timer"]');
        progress = shadow.querySelector(".progress");
        expired = shadow.querySelector('[role="status"]');
        document.body.append(host);
    }

    function parseSeconds(value) {
        if (!/^\d+$/.test(value ?? "")) return undefined;
        const seconds = Number(value);
        if (Number.isSafeInteger(Date.now() + seconds * 1000)) return seconds;
    }

    function remaining() {
        return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    }

    function render() {
        if (!host || finished) return;
        const seconds = remaining();
        ring.hidden = seconds === 0;
        expired.hidden = seconds !== 0;
        if (seconds === 0) {
            expired.textContent = "Someone is looking for you...";
            finished = true;
            clearInterval(interval);
            if (expiryUrl) window.location.href = expiryUrl;
            return;
        }

        time.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
        progress.style.strokeDasharray = `${(seconds / duration) * 100} 100`;
    }

    function show() {
        clearInterval(interval);
        if (!document.body) return;
        if (!host) mount();
        expired.textContent = "";
        if (remaining() > 0) interval = setInterval(render, 1000);
        render();
    }

    function start(seconds, fullDuration = seconds) {
        const parsedSeconds = parseSeconds(String(seconds));
        if (parsedSeconds === undefined) return;
        stopped = false;
        finished = false;
        duration = Math.max(parsedSeconds, fullDuration);
        deadline = Date.now() + parsedSeconds * 1000;
        show();
    }

    function stop() {
        stopped = true;
        collapsed = false;
        clearInterval(interval);
        interval = deadline = duration = undefined;
        host?.remove();
        host = ring = time = progress = expired = undefined;
    }

    function withTime(destination) {
        const url = new URL(destination, document.baseURI);
        if (deadline !== undefined) {
            url.searchParams.set("time", remaining());
            url.searchParams.set("duration", duration);
            url.searchParams.set("timerCollapsed", collapsed ? "1" : "0");
        }
        return url.href;
    }

    function initialize() {
        if (stopped) return;
        if (deadline !== undefined) {
            show();
            return;
        }
        const params = new URLSearchParams(window.location.search);
        const seconds = parseSeconds(params.get("time"));
        if (seconds !== undefined) {
            collapsed = params.get("timerCollapsed") === "1";
            start(seconds, parseSeconds(params.get("duration")));
        }
    }

    window.SmartPassTimer = { start: seconds => start(seconds), stop, withTime };
    document.addEventListener("visibilitychange", () => {
        if (host && !document.hidden) render();
    });
    if (document.body) initialize();
    else document.addEventListener("DOMContentLoaded", initialize, { once: true });
})();
