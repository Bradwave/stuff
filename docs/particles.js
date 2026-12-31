// Lennard-Jones particles in a periodic square, moved by the Metropolis rule. Units: diameter σ = 1, depth ε = 1.

const N = 400, CUT2 = 2.5 ** 2, NEAR2 = 1.4 ** 2;
const SHIFT = 4 * (CUT2 ** -6 - CUT2 ** -3); // so that the energy is 0 at the cut
const xs = new Float64Array(N), ys = new Float64Array(N);
const near = new Uint8Array(N); // how many neighbours each one has
let T = 0.45, rho = 0.3, side = Math.sqrt(N / rho), energy = 0, reach = 0.5;

const energyAt = r2 => { const s6 = 1 / (r2 * r2 * r2); return 4 * (s6 * s6 - s6) - SHIFT; };

// Distance squared between nearest images
function apart(dx, dy) {
    dx = Math.abs(dx);
    dy = Math.abs(dy);
    if (dx > side / 2) dx = side - dx;
    if (dy > side / 2) dy = side - dy;
    return dx * dx + dy * dy;
}

function total() {
    energy = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) {
        const r2 = apart(xs[i] - xs[j], ys[i] - ys[j]);
        if (r2 < CUT2) energy += energyAt(r2);
    }
}

function arrange() {
    const rows = Math.ceil(Math.sqrt(N)), gap = side / rows;
    for (let i = 0; i < N; i++) {
        const row = Math.floor(i / rows);
        xs[i] = ((i % rows + 0.5 + (row % 2) / 2) * gap) % side;
        ys[i] = (row + 0.5) * gap;
    }
    total();
}

// Squeezed particles overlap, with energies so high that a sum of changes loses its digits: now and then it is redone
let since = 0;

function sweep() {
    if (++since % 100 === 0) total();
    let accepted = 0;
    for (let n = 0; n < N; n++) {
        const i = Math.random() * N | 0, x = xs[i], y = ys[i];
        const nx = (x + (Math.random() - 0.5) * reach + side) % side, ny = (y + (Math.random() - 0.5) * reach + side) % side;
        let change = 0;
        for (let j = 0; j < N; j++) {
            if (j === i) continue;
            const before = apart(x - xs[j], y - ys[j]), after = apart(nx - xs[j], ny - ys[j]);
            if (before < CUT2) change -= energyAt(before);
            if (after < CUT2) change += energyAt(after);
        }
        if (change <= 0 || Math.random() < Math.exp(-change / T)) {
            xs[i] = nx;
            ys[i] = ny;
            energy += change;
            accepted++;
        }
    }
    // Moves of a size that is accepted about 4 times in 10
    if (accepted > 0.5 * N) reach = Math.min(side / 2, reach * 1.05);
    else if (accepted < 0.3 * N) reach *= 0.95;
}

// Squeezes or stretches the box with the particles in it
function setDensity(value) {
    const scale = Math.sqrt(N / value) / side;
    rho = value;
    side *= scale;
    for (let i = 0; i < N; i++) {
        xs[i] *= scale;
        ys[i] *= scale;
    }
    total();
}

/* ---- Drawings ---- */

const gas = sheet($('gas'), ({ ctx, w, h }) => {
    const size = Math.min(w, h), scale = size / side;
    ctx.save();
    ctx.translate((w - size) / 2, (h - size) / 2);
    ctx.beginPath();
    ctx.rect(0, 0, size, size);
    ctx.clip();
    for (let i = 0; i < N; i++) {
        ctx.fillStyle = near[i] >= 6 ? C.second : near[i] >= 3 ? C.accent : C.muted;
        // At the edges also the images from the other side, so nothing is cut
        for (const x of [xs[i], xs[i] < 1 ? xs[i] + side : xs[i] > side - 1 ? xs[i] - side : null]) {
            for (const y of [ys[i], ys[i] < 1 ? ys[i] + side : ys[i] > side - 1 ? ys[i] - side : null]) {
                if (x === null || y === null) continue;
                ctx.beginPath();
                ctx.arc(x * scale, y * scale, 0.45 * scale, 0, 2 * Math.PI);
                ctx.fill();
            }
        }
    }
    ctx.restore();
});

// Approximate points of the diagram of this fluid in two dimensions: (ρ, T)
const CRITICAL = [0.35, 0.46], TRIPLE = 0.41, AT_TRIPLE = { gas: 0.05, liquid: 0.7, solid: 0.82 };

const map = plane($('map'), {
    x: ['ρ', 0, 1, [0, 0.25, 0.5, 0.75, 1]],
    y: ['T', 0, 1.6, [0, 0.4, 0.8, 1.2, 1.6]],
    at: () => [rho, T],
    move: (x, y) => { go.rho(Math.max(0.02, x)); go.T(Math.max(0.05, y)); },
    draw(ctx, X, Y) {
        const region = (points, colour, alpha) => {
            ctx.beginPath();
            for (const [x, y] of points) ctx.lineTo(X(x), Y(y));
            ctx.closePath();
            ctx.fillStyle = fade(C[colour], alpha);
            ctx.strokeStyle = C[colour];
            ctx.lineWidth = 1;
            ctx.fill();
            ctx.stroke();
        };
        const { gas, liquid, solid } = AT_TRIPLE;
        // The dome under which gas and liquid live together: an ellipse on each side of the critical point
        const dome = Array.from({ length: 41 }, (_, i) => {
            const a = Math.PI * (1 - i / 40), width = i < 20 ? CRITICAL[0] - gas : liquid - CRITICAL[0];
            return [CRITICAL[0] + width * Math.cos(a), TRIPLE + (CRITICAL[1] - TRIPLE) * Math.sin(a)];
        });
        region(dome, 'accent', 0.15);
        region([[0, 0], [gas, TRIPLE], [solid, TRIPLE], [0.9, 0]], 'second', 0.06);
        region([[liquid, TRIPLE], [0.72, 1.6], [0.85, 1.6], [solid, TRIPLE]], 'second', 0.14);
        const write = (words, x, y) => text(ctx, words, X(x), Y(y), { colour: C.ink, over: true });
        write('gas', 0.09, 0.75);
        write('fluid', 0.4, 1.1);
        write('liquid', 0.6, 0.55);
        write('solid + gas', 0.42, 0.2);
        write('solid', 0.92, 0.75);
        ctx.fillStyle = C.ink;
        ctx.beginPath();
        ctx.arc(X(CRITICAL[0]), Y(CRITICAL[1]), 3.5, 0, 2 * Math.PI);
        ctx.fill();
        write('critical point', CRITICAL[0] - 0.02, CRITICAL[1] + 0.09);
    }
});

/* ---- g(r) ---- */

const BINS = 200, FAR = 5; // up to 5 diameters
const often = new Float64Array(BINS);

function measure() {
    const now = new Float64Array(BINS);
    near.fill(0);
    for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) {
        const r2 = apart(xs[i] - xs[j], ys[i] - ys[j]);
        if (r2 <= NEAR2) { near[i]++; near[j]++; }
        if (r2 < FAR * FAR) now[Math.sqrt(r2) / FAR * BINS | 0]++;
    }
    for (let k = 0; k < BINS; k++) {
        const dr = FAR / BINS, r = (k + 0.5) * dr, chance = N / 2 * rho * 2 * Math.PI * r * dr;
        often[k] += (now[k] / chance - often[k]) * 0.06;
    }
}

const radial = sheet($('radial'), ({ ctx, w, h }) => {
    const top = Math.max(3, ...often) * 1.05, X = r => 30 + r / FAR * (w - 42), Y = v => h - 20 - v / top * (h - 28);
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const v of [0, 1]) { ctx.moveTo(30, Math.round(Y(v)) + 0.5); ctx.lineTo(w - 12, Math.round(Y(v)) + 0.5); }
    ctx.stroke();
    text(ctx, '1', 23, Y(1), { align: 'right' });
    for (let r = 0; r <= FAR; r++) text(ctx, r === FAR ? 'r' : r, X(r), h - 9);
    ctx.strokeStyle = C.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let k = 0; k < BINS; k++) ctx.lineTo(X((k + 0.5) / BINS * FAR), Y(often[k]));
    ctx.stroke();
});

/* ---- Controls ---- */

arrange();
const go = {
    T: slider('T', v => { T = v; map.draw(); }),
    rho: slider('rho', v => { if (v !== rho) setDensity(v); map.draw(); })
};
shortcuts(go);
$('again').addEventListener('click', arrange);

run(() => {
    // Three moves for each particle, or as many as a slow device can do without jerks
    const late = performance.now() + 10;
    for (let n = 0; n < 3 && (!n || performance.now() < late); n++) sweep();
    measure();
    gas.draw();
    radial.draw();
    $('energy').textContent = (energy / N).toFixed(2).replace('-', '−');
});
