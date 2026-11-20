(() => {
    if (window.SmartPassTimer) return;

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
                    left: 50%;
                    transform: translateX(-50%);
                    z-index: 9;
                }
                section {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                    box-sizing: border-box;
                    width: min(220px, 90vw);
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
            <section>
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
        `;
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
        const seconds = remaining();
        ring.hidden = seconds === 0;
        expired.hidden = seconds !== 0;
        if (seconds === 0) {
            expired.textContent = "Someone is looking for you...";
            clearInterval(interval);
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
        duration = Math.max(parsedSeconds, fullDuration);
        deadline = Date.now() + parsedSeconds * 1000;
        show();
    }

    function withTime(destination) {
        const url = new URL(destination, document.baseURI);
        if (deadline !== undefined) {
            url.searchParams.set("time", remaining());
            url.searchParams.set("duration", duration);
        }
        return url.href;
    }

    function initialize() {
        if (deadline !== undefined) {
            show();
            return;
        }
        const params = new URLSearchParams(window.location.search);
        const seconds = parseSeconds(params.get("time"));
        if (seconds !== undefined) start(seconds, parseSeconds(params.get("duration")));
    }

    window.SmartPassTimer = { start: seconds => start(seconds), withTime };
    document.addEventListener("visibilitychange", () => {
        if (host && !document.hidden) render();
    });
    if (document.body) initialize();
    else document.addEventListener("DOMContentLoaded", initialize, { once: true });
})();
