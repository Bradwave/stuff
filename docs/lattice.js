// The gas on a lattice: each cell is full (+1) or empty (−1), and Metropolis moves decide which.
// Energy: −J1 Σ(neighbours) − J2 Σ(diagonal neighbours) − field Σ. Used by phase-transition.html, where J1 = 1 and
// J2 = 0 are fixed, and by phase-transition-solid.html, where they have their sliders.
// The map of the phases is not drawn by hand: lattice-map.js measures it on small copies of the same model.

const model = { J1: 1, J2: 0, T: 1, mu: 0, field: 1, ...MODEL };
let size = 0, cells, picture, pixels, speed = 1;

const image = document.createElement('canvas');

function fill() {
    cells = Int8Array.from({ length: size * size }, () => Math.random() < 0.5 ? 1 : -1);
    image.width = image.height = size;
    picture = image.getContext('2d').createImageData(size, size);
    pixels = new Uint32Array(picture.data.buffer);
    density?.clear();
}

function sweep() {
    const { J1, J2, T } = model, field = model.mu * model.field, all = size * size;
    for (let n = 0; n < all; n++) {
        const i = Math.random() * all | 0, x = i % size, row = i - x;
        const l = x ? x - 1 : size - 1, r = x < size - 1 ? x + 1 : 0;
        const up = row ? row - size : all - size, down = row < all - size ? row + size : 0;
        const near = cells[row + l] + cells[row + r] + cells[up + x] + cells[down + x];
        const diagonal = J2 ? cells[up + l] + cells[up + r] + cells[down + l] + cells[down + r] : 0;
        const cost = 2 * cells[i] * (J1 * near + J2 * diagonal + field);
        if (cost <= 0 || Math.random() < Math.exp(-cost / T)) cells[i] = -cells[i];
    }
}

// A full cell with empty neighbours and full diagonals is part of a solid; the two shades are the two ways
// in which the chequered pattern can settle
function paint() {
    const abgr = (hex, alpha) => { const a = rgb(hex), b = rgb(C.bg), [R, G, B] = a.map((v, k) => Math.round(b[k] + (v - b[k]) * alpha)); return (255 << 24 | B << 16 | G << 8 | R) >>> 0; };
    const empty = abgr(C.bg, 1), full = abgr(C.accent, 1), solid = [abgr(C.second, 1), abgr(C.second, 0.6)], all = size * size;
    let count = 0, order = 0;
    for (let i = 0; i < all; i++) {
        const x = i % size, row = i - x, shade = (x + row / size) % 2;
        order += shade ? cells[i] : -cells[i];
        if (cells[i] < 0) { pixels[i] = empty; continue; }
        count++;
        const l = x ? x - 1 : size - 1, r = x < size - 1 ? x + 1 : 0;
        const up = row ? row - size : all - size, down = row < all - size ? row + size : 0;
        const near = cells[row + l] + cells[row + r] + cells[up + x] + cells[down + x];
        const diagonal = cells[up + l] + cells[up + r] + cells[down + l] + cells[down + r];
        pixels[i] = near <= -2 && diagonal >= 2 ? solid[shade] : full;
    }
    image.getContext('2d').putImageData(picture, 0, 0);
    gas.draw();
    return [count / all, Math.abs(order) / all];
}

let density = null;

const gas = sheet($('gas'), ({ ctx, w, h }) => {
    const side = Math.min(w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, (w - side) / 2, (h - side) / 2, side, side);
});

/* ---- The map ---- */

const N = 48; // squares on a side
let measured = [], solidAt = null;

const map = plane($('map'), {
    x: ['T', 0, MODEL.tMax, MODEL.tTicks],
    y: ['μ', -MODEL.muMax, MODEL.muMax, MODEL.muTicks],
    at: () => [model.T, model.mu],
    move: (T, mu) => { go.T(T); go.mu(mu); },
    draw(ctx, X, Y, box) {
        const w = box.w / N, h = box.h / N;
        for (const { i, j, step, rho, order } of measured) {
            const solid = order > 0.35;
            ctx.fillStyle = solid ? fade(C.second, 0.15 + 0.4 * order) : fade(C.accent, 0.03 + 0.6 * rho * rho);
            const [x0, x1] = [i, i + step].map(n => Math.round(box.x + n * w)), [y0, y1] = [j, j + step].map(n => Math.round(box.y + n * h));
            ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
            ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        }
        const write = (words, T, mu) => text(ctx, words, X(T), Y(mu), { colour: C.ink, over: true });
        for (const [words, T, mu] of MODEL.labels) write(words, T, mu);
        if (solidAt) write('solid', ...solidAt);
        if (MODEL.critical) {
            ctx.fillStyle = C.ink;
            ctx.beginPath();
            ctx.arc(X(MODEL.critical), Y(0), 3.5, 0, 2 * Math.PI);
            ctx.fill();
            write('critical point', MODEL.critical, 0.17 * MODEL.muMax);
        }
    }
});

const surveyor = new Worker('lattice-map.js');
let job = 0, waiting = 0;

function survey() {
    clearTimeout(waiting);
    waiting = setTimeout(() => {
        measured = [];
        surveyor.postMessage({ job: ++job, N, J1: model.J1, J2: model.J2, field: model.field, tMax: MODEL.tMax, muMax: MODEL.muMax });
    }, 150);
}

surveyor.onmessage = ({ data }) => {
    if (data.job !== job) return;
    measured.push(...data.found);
    const solid = measured.filter(s => s.step === data.step && s.order > 0.35), sum = key => solid.reduce((a, s) => a + s[key] + s.step / 2, 0) / solid.length;
    solidAt = solid.length * data.step ** 2 > 60 ? [sum('i') / N * MODEL.tMax, (1 - 2 * sum('j') / N) * MODEL.muMax] : null;
    map.draw();
};

/* ---- Controls ---- */

const go = {
    T: slider('T', v => { model.T = Math.max(0.01, v); map.draw(); }),
    mu: slider('mu', v => { model.mu = v; map.draw(); }),
    size: slider('size', v => { size = v; fill(); }),
    speed: slider('speed', v => { speed = v; })
};
for (const id of ['J1', 'J2']) if ($(id)) go[id] = slider(id, v => { model[id] = v; survey(); });
if (!$('J1')) survey();

density = strip($('density'), { colours: MODEL.solid ? ['accent', 'second'] : ['accent'] });

shortcuts(go, button => { if (button.dataset.mix !== undefined) fill(); });
$('again').addEventListener('click', fill);

run(() => {
    for (let n = 0; n < speed; n++) sweep();
    const [rho, order] = paint();
    density.add([rho, order]);
    $('rho').textContent = rho.toFixed(2);
    if ($('order')) $('order').textContent = order.toFixed(2);
});
