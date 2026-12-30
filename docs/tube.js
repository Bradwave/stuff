// Sound in a tube seen from the side: the wave equation for the pressure on a grid, and particles pushed by it.

const W = 200, H = 120;
const EDGE = 20;       // cells at the border that absorb the sound, as if the room went on
const HALF = 8;        // half the width of the tube
const MID = H / 2;
const COURANT = 0.45;  // (speed of sound × time step / cell)², at most 0.5 to be stable
const SPONGE = 0.12;   // how strongly: too much, and the border sends an echo
const KEEP = 0.992;    // of the motion at each step: with no loss a closed tube would grow louder forever
const STEPS = 3;       // at every frame

let now = new Float32Array(W * H), before = new Float32Array(W * H), after = new Float32Array(W * H);
const walls = new Uint8Array(W * H), damping = new Float32Array(W * H);
const loudest = new Float32Array(W); // the highest pressure lately, along the axis
let freq = 1.85, amp = 1, percent = 60, closed = false, push = 40, end = 0, time = 0, phase = 0;

for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const deep = Math.max(0, EDGE - Math.min(x, W - 1 - x, y, H - 1 - y)) / EDGE;
    damping[x + y * W] = Math.exp(-SPONGE * deep * deep);
}

function build() {
    end = Math.floor((W - 2 * EDGE) * percent / 100) + EDGE;
    walls.fill(0);
    for (let x = EDGE; x <= end; x++) walls[x + (MID - HALF) * W] = walls[x + (MID + HALF) * W] = 1;
    for (let y = MID - HALF; y <= MID + HALF; y++) {
        walls[EDGE + y * W] = 1;
        if (closed) walls[end + y * W] = 1;
    }
    for (const grid of [now, before, after]) grid.fill(0);
    loudest.fill(0);
    time = phase = 0;
}

function wave() {
    time++;
    for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
            const i = x + y * W;
            if (walls[i]) continue;
            // At a wall the pressure has no slope: the wave comes back as it is
            const p = now[i];
            const around = (walls[i - 1] ? p : now[i - 1]) + (walls[i + 1] ? p : now[i + 1]) + (walls[i - W] ? p : now[i - W]) + (walls[i + W] ? p : now[i + W]);
            after[i] = (p + (p - before[i]) * KEEP * damping[i] + COURANT * (around - 4 * p)) * damping[i];
        }
    }
    // From silence, and as a cosine: a sine would leave more and more pressure in a closed tube
    phase += 0.05 * freq;
    const source = Math.cos(phase) * amp * freq * 0.12 * Math.min(1, time / 200);
    for (let y = MID - HALF + 1; y < MID + HALF; y++) after[EDGE + 1 + y * W] += source;
    [before, now, after] = [now, after, before];
    for (let x = 0; x < W; x++) loudest[x] = Math.max(loudest[x] * 0.995, Math.abs(now[x + MID * W]));
}

/* ---- Particles: each swings around its own place ---- */

let count = 0, home, at, speed; // x and y one after the other

function scatter(n) {
    count = n;
    home = new Float32Array(2 * n);
    speed = new Float32Array(2 * n);
    for (let i = 0; i < n; i++) {
        const normal = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.sin(2 * Math.PI * Math.random());
        home[2 * i] = EDGE + Math.random() * (W - 2 * EDGE);
        // Most of them close to the axis of the tube
        home[2 * i + 1] = Math.random() < 0.7 ? Math.max(EDGE, Math.min(H - EDGE, MID + normal * 12)) : EDGE + Math.random() * (H - 2 * EDGE);
    }
    at = home.slice();
}

function swing() {
    const force = push * 0.002;
    for (let i = 0; i < count; i++) {
        const a = 2 * i, b = a + 1, cell = Math.floor(home[a]) + Math.floor(home[b]) * W;
        speed[a] = (speed[a] - (now[cell + 1] - now[cell - 1]) / 2 * force - (at[a] - home[a]) * 0.05) * 0.85;
        speed[b] = (speed[b] - (now[cell + W] - now[cell - W]) / 2 * force - (at[b] - home[b]) * 0.05) * 0.85;
        at[a] += speed[a];
        at[b] += speed[b];
    }
}

/* ---- Drawings ---- */

const image = document.createElement('canvas');
image.width = W;
image.height = H;
const picture = image.getContext('2d').createImageData(W, H);
let place = { x: 0, y: 0, scale: 1 }; // of the grid on the canvas

const air = sheet($('air'), ({ ctx, w, h }) => {
    // The absorbing border is not worth showing in full
    const scale = Math.min(w / (W - EDGE), h / (H - EDGE)), x0 = (w - W * scale) / 2, y0 = (h - H * scale) / 2;
    place = { x: x0, y: y0, scale };
    const high = rgb(C.second), low = rgb(C.accent), { data } = picture;
    for (let i = 0; i < W * H; i++) {
        const p = now[i], colour = p > 0 ? high : low;
        data[4 * i] = colour[0];
        data[4 * i + 1] = colour[1];
        data[4 * i + 2] = colour[2];
        data[4 * i + 3] = 150 * (1 - Math.exp(-0.45 * Math.abs(p)));
    }
    image.getContext('2d').putImageData(picture, 0, 0);
    ctx.drawImage(image, x0, y0, W * scale, H * scale);

    const X = x => x0 + x * scale, Y = y => y0 + y * scale, dot = Math.max(1, 0.35 * scale);
    ctx.fillStyle = C.ink;
    for (let i = 0; i < count; i++) if (i % 100) ctx.fillRect(X(at[2 * i]), Y(at[2 * i + 1]), dot, dot);
    ctx.fillStyle = C.second;
    for (let i = 0; i < count; i += 100) {
        ctx.beginPath();
        ctx.arc(X(at[2 * i]), Y(at[2 * i + 1]), Math.max(2.5, 0.8 * scale), 0, 2 * Math.PI);
        ctx.fill();
    }

    ctx.strokeStyle = C.ink;
    ctx.lineWidth = scale;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(X(end + 0.5), Y(MID - HALF + 0.5));
    ctx.lineTo(X(EDGE + 0.5), Y(MID - HALF + 0.5));
    ctx.moveTo(X(end + 0.5), Y(MID + HALF + 0.5));
    ctx.lineTo(X(EDGE + 0.5), Y(MID + HALF + 0.5));
    if (closed) ctx.lineTo(X(end + 0.5), Y(MID + HALF + 0.5));
    if (closed) { ctx.moveTo(X(end + 0.5), Y(MID - HALF + 0.5)); ctx.lineTo(X(end + 0.5), Y(MID + HALF + 0.5)); }
    ctx.stroke();
    ctx.strokeStyle = C.second; // the loudspeaker
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(X(EDGE + 0.5), Y(MID - HALF + 2));
    ctx.lineTo(X(EDGE + 0.5), Y(MID + HALF - 1));
    ctx.stroke();
});

const pressure = sheet($('pressure'), ({ ctx, h }) => {
    const X = x => place.x + (x + 0.5) * place.scale, top = Math.max(1.5, ...loudest) * 1.1, Y = p => h / 2 - p / top * (h / 2 - 8);
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.border;
    ctx.beginPath();
    ctx.moveTo(X(EDGE), h / 2);
    ctx.lineTo(X(W - EDGE), h / 2);
    ctx.stroke();
    ctx.strokeStyle = C.thumb;
    ctx.beginPath();
    for (const x of closed ? [EDGE, end] : [EDGE]) { ctx.moveTo(X(x), 6); ctx.lineTo(X(x), h - 6); }
    ctx.stroke();
    if (!closed) {
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(X(end), 6);
        ctx.lineTo(X(end), h - 6);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    // How far the pressure goes at each point: the shape of the standing wave
    ctx.fillStyle = C.accent;
    ctx.globalAlpha = 0.13;
    ctx.beginPath();
    for (let x = EDGE + 1; x < W - EDGE; x++) if (x !== end || !closed) ctx.lineTo(X(x), Y(loudest[x]));
    for (let x = W - EDGE - 1; x > EDGE; x--) if (x !== end || !closed) ctx.lineTo(X(x), Y(-loudest[x]));
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = EDGE + 1; x < W - EDGE; x++) if (x !== end || !closed) ctx.lineTo(X(x), Y(now[x + MID * W]));
    ctx.stroke();
});

/* ---- Controls ---- */

// The frequency whose half wavelength is as long as the tube. With both ends closed (the loudspeaker counts as one)
// its multiples are the standing waves. An open end this wide sends little back: there they are not marked
const step = () => Math.PI * Math.sqrt(COURANT) / 0.05 / (end - EDGE - 1);
const range = $('freq');

function notches() {
    const box = $('notches');
    box.replaceChildren();
    for (let n = 1; closed && n * step() <= +range.max; n++) {
        const f = n * step();
        if (f < +range.min) continue;
        const notch = document.createElement('button');
        notch.type = 'button';
        notch.title = 'Standing wave ' + n;
        notch.setAttribute('aria-label', notch.title);
        notch.style.left = (f - range.min) / (range.max - range.min) * 100 + '%';
        notch.addEventListener('click', () => go.freq(f));
        box.append(notch);
    }
    ratio();
}

function ratio() {
    const waves = freq / step() / 2;
    $('ratio').textContent = `the tube is ${waves.toFixed(2)} wavelengths long`;
}

const go = {
    freq: slider('freq', v => { freq = v; ratio(); }),
    amp: slider('amp', v => { amp = v; }),
    length: slider('length', v => { percent = v; build(); notches(); }),
    count: slider('count', scatter),
    push: slider('push', v => { push = v; })
};

function shut(is) {
    closed = is;
    $('closed').setAttribute('aria-pressed', is);
    $('open').setAttribute('aria-pressed', !is);
    build();
    notches();
}
$('open').addEventListener('click', () => shut(false));
$('closed').addEventListener('click', () => shut(true));
$('again').addEventListener('click', build);
shut(false);

run(() => {
    for (let n = 0; n < STEPS; n++) wave();
    swing();
    air.draw();
    pressure.draw();
});
