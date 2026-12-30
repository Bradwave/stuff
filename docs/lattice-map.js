// The map of the phases for lattice.js, measured in the background: for each square of the plane (T, μ) a small
// lattice settles, then its density and its chequered order are averaged. Large squares first, then finer ones.

const L = 24, ALL = L * L, SWEEPS = 160;
const cells = new Int8Array(ALL);
const near = [], diagonal = [];
for (let i = 0; i < ALL; i++) {
    const x = i % L, y = i / L | 0, at = (dx, dy) => (x + dx + L) % L + (y + dy + L) % L * L;
    near.push([at(-1, 0), at(1, 0), at(0, -1), at(0, 1)]);
    diagonal.push([at(-1, -1), at(1, -1), at(-1, 1), at(1, 1)]);
}
const shade = i => (i % L + (i / L | 0)) % 2 ? 1 : -1;

let current = 0;

onmessage = async ({ data }) => {
    const { job, N, J1, J2, field, tMax, muMax } = data;
    current = job;
    for (const step of [8, 4, 2, 1]) {
        for (let i = 0; i < N; i += step) {
            const found = [];
            // Full and empty play the same part, so the half with μ < 0 mirrors the other
            for (let j = 0; j < N / 2; j += step) {
                const T = (i + step / 2) / N * tMax, mu = (1 - 2 * (j + step / 2) / N) * muMax;
                const [rho, order] = measure(J1, J2, mu * field, T);
                found.push({ i, j, step, rho, order }, { i, j: N - step - j, step, rho: 1 - rho, order });
            }
            postMessage({ job, step, found });
            await new Promise(next => setTimeout(next)); // a newer request may have come
            if (current !== job) return;
        }
    }
};

function measure(J1, J2, h, T) {
    // From the state of least energy, so that a small lattice does not get stuck in the wrong one
    const chequered = 2 * J1 - 2 * J2 < -2 * J1 - 2 * J2 - Math.abs(h);
    for (let i = 0; i < ALL; i++) cells[i] = chequered ? shade(i) : h < 0 ? -1 : 1;
    let full = 0, order = 0;
    for (let s = 0; s < SWEEPS; s++) {
        for (let n = 0; n < ALL; n++) {
            const i = Math.random() * ALL | 0, a = near[i], b = diagonal[i];
            const cost = 2 * cells[i] * (J1 * (cells[a[0]] + cells[a[1]] + cells[a[2]] + cells[a[3]]) + J2 * (cells[b[0]] + cells[b[1]] + cells[b[2]] + cells[b[3]]) + h);
            if (cost <= 0 || Math.random() < Math.exp(-cost / T)) cells[i] = -cells[i];
        }
        if (s < SWEEPS / 2) continue;
        let sum = 0, stagger = 0;
        for (let i = 0; i < ALL; i++) { sum += cells[i]; stagger += shade(i) * cells[i]; }
        full += (1 + sum / ALL) / 2;
        order += Math.abs(stagger) / ALL;
    }
    return [full / (SWEEPS / 2), order / (SWEEPS / 2)];
}
