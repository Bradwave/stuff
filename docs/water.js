// Molecular dynamics of water, in 2 or 3 dimensions: three atoms for each molecule, kept together by springs.
// Different molecules feel the charges of all their atoms and the Lennard-Jones force between oxygens.
// The page sets `D` (2 or 3); water-2d.js and water-3d.js draw. Atoms are stored as O, H, H for each molecule;
// lengths are about tenths of an ångström, the other units are chosen so that it moves well on a screen.

const MASS = [16, 1, 1], CHARGE = [-0.834 * 8, 0.417 * 8, 0.417 * 8], RADIUS = [7, 4, 4];
const OH = 10, HH = 15.8, SPRING = 1500;        // the lengths of the sides, and how stiff they are
const TOUCH = { depth: 200, size: 8 };          // pairs with a hydrogen only repel, so that charges cannot fuse
const CUT = 100, WALL = 2000, DT = 0.002, STEPS = 20;
const SIDE = 400;                               // of the box, when its slider is at 1
const FASTEST = 707;

const world = { n: 0, T: 150, box: SIDE, gravity: 0, depth: 600, size: 24, charge: 1, wrap: false, time: 0, potential: 0, kinetic: 0 };
let at, speed, force;     // D numbers for each atom
let bonds = [];           // pairs of atoms (H, O) of different molecules, close enough to be a hydrogen bond

function arrange(n = world.n) {
    world.n = n;
    world.time = 0;
    at = new Float64Array(3 * n * D);
    speed = Float64Array.from(at, () => (Math.random() - 0.5) * 20);
    force = new Float64Array(at.length);
    const gap = Math.min(32, world.box / Math.ceil(n ** (1 / D))), row = Math.ceil(n ** (1 / D));
    for (let m = 0; m < n; m++) {
        const middle = Array.from({ length: D }, (_, d) => ((Math.floor(m / row ** d) % row) - (row - 1) / 2) * gap + (Math.random() - 0.5) * 6);
        // Two directions at right angles, turned at random: the hydrogens are in their plane, 104.5° apart
        const [u, v] = axes(), a = 104.5 * Math.PI / 180;
        for (let d = 0; d < D; d++) {
            const o = 3 * m * D + d;
            at[o] = middle[d];
            at[o + D] = middle[d] + OH * u[d];
            at[o + 2 * D] = middle[d] + OH * (Math.cos(a) * u[d] + Math.sin(a) * v[d]);
        }
    }
    // No motion of the whole: with no walls to stop it, all the water would sail away together
    for (let d = 0; d < D; d++) {
        let sum = 0;
        for (let a = 0; a < 3 * n; a++) sum += MASS[a % 3] * speed[a * D + d];
        for (let a = 0; a < 3 * n; a++) speed[a * D + d] -= sum / (18 * n);
    }
    feel();
}

function axes() {
    if (D === 2) {
        const a = Math.random() * 2 * Math.PI;
        return [[Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]];
    }
    const random = () => Array.from({ length: 3 }, () => Math.random() - 0.5), unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
    const u = unit(random()), w = random(), along = u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
    return [u, unit(w.map((c, d) => c - along * u[d]))];
}

// The forces on all the atoms, and the potential energy
function feel() {
    const { n, box, wrap, size, depth, charge } = world, gravity = wrap ? 0 : world.gravity;
    const near = v => wrap ? v - box * Math.round(v / box) : v; // from the closest image
    const z = D === 3;
    let potential = 0;
    bonds = [];
    force.fill(0);

    const pull = (a, b, f, dx, dy, dz) => {
        force[a] += f * dx; force[b] -= f * dx;
        force[a + 1] += f * dy; force[b + 1] -= f * dy;
        if (z) { force[a + 2] += f * dz; force[b + 2] -= f * dz; }
    };
    const spring = (a, b, length) => {
        const dx = near(at[a] - at[b]), dy = near(at[a + 1] - at[b + 1]), dz = z ? near(at[a + 2] - at[b + 2]) : 0;
        const r = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001, more = r - length;
        potential += SPRING / 2 * more * more;
        pull(a, b, -SPRING * more / r, dx, dy, dz);
    };

    for (let m = 0; m < n; m++) {
        const o = 3 * m * D;
        spring(o, o + D, OH);
        spring(o, o + 2 * D, OH);
        spring(o + D, o + 2 * D, HH);
        for (let k = 0; k < m; k++) {
            const p = 3 * k * D, ox = near(at[o] - at[p]), oy = near(at[o + 1] - at[p + 1]), oz = z ? near(at[o + 2] - at[p + 2]) : 0;
            // Molecules are in or out as a whole: half of one would have a charge, and pull like nothing real
            if (ox * ox + oy * oy + oz * oz > CUT * CUT) continue;
            for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
                const a = o + i * D, b = p + j * D;
                const dx = near(at[a] - at[b]), dy = near(at[a + 1] - at[b + 1]), dz = z ? near(at[a + 2] - at[b + 2]) : 0;
                const r2 = Math.max(0.001, dx * dx + dy * dy + dz * dz);
                const both = !i && !j, s2 = (both ? size * size : TOUCH.size ** 2) / r2, s6 = s2 * s2 * s2, e = both ? depth : TOUCH.depth;
                const coulomb = CHARGE[i] * CHARGE[j] * charge * charge / Math.sqrt(r2);
                potential += 4 * e * (s6 * s6 - (both ? s6 : 0)) + coulomb;
                pull(a, b, (24 * e * (2 * s6 * s6 - (both ? s6 : 0)) + coulomb) / r2, dx, dy, dz);
                if (!i !== !j && r2 < size * size) bonds.push(i ? [a, b] : [b, a]);
            }
        }
    }

    for (let a = 0; a < 3 * n; a++) {
        const mass = MASS[a % 3];
        force[a * D + 1] -= mass * gravity; // y goes up
        potential += mass * gravity * at[a * D + 1];
        if (wrap) continue;
        for (let d = 0; d < D; d++) {
            const c = a * D + d, beyond = Math.abs(at[c]) - (box / 2 - RADIUS[a % 3]);
            if (beyond <= 0) continue;
            force[c] -= Math.sign(at[c]) * WALL * beyond;
            potential += WALL / 2 * beyond * beyond;
            speed[c] *= 0.8;
        }
    }
    world.potential = potential;
}

// One step of velocity Verlet, then the thermostat (Berendsen) brings the speeds towards the temperature
function move() {
    const { n, box, wrap } = world, atoms = 3 * n;
    for (let a = 0; a < atoms; a++) for (let d = 0; d < D; d++) {
        const c = a * D + d;
        speed[c] += force[c] / MASS[a % 3] * DT / 2;
        at[c] += speed[c] * DT;
    }
    // A molecule goes through the edge all together, with its oxygen
    if (wrap) for (let m = 0; m < n; m++) for (let d = 0; d < D; d++) {
        const o = 3 * m * D + d, shift = -box * Math.round(at[o] / box);
        if (shift) for (let i = 0; i < 3; i++) at[o + i * D] += shift;
    }
    feel();
    let kinetic = 0;
    for (let a = 0; a < atoms; a++) {
        const mass = MASS[a % 3];
        let v2 = 0;
        for (let d = 0; d < D; d++) {
            const c = a * D + d;
            speed[c] += force[c] / mass * DT / 2;
            v2 += speed[c] ** 2;
        }
        if (v2 > FASTEST ** 2) {
            for (let d = 0; d < D; d++) speed[a * D + d] *= FASTEST / Math.sqrt(v2);
            v2 = FASTEST ** 2;
        }
        kinetic += mass * v2 / 2;
    }
    const now = Math.max(1, kinetic / (atoms * D - 3)), wanted = world.T * 5;
    const scale = Math.max(0.95, Math.min(1.05, Math.sqrt(1 + DT / 0.05 * (wanted / now - 1))));
    for (let c = 0; c < speed.length; c++) speed[c] *= scale;
    world.kinetic = kinetic;
    world.time += DT;
}
