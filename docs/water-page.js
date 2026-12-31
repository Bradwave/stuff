// Controls and small plots of the two pages about water. The page gives draw().

const bondsLine = strip($('bonds'), { min: 0, max: D === 2 ? 3 : 5, colours: ['accent'] });

// The energy of two oxygens at a distance r
const well = sheet($('well'), ({ ctx, w, h }) => {
    const { depth, size, charge } = world, X = r => (r - 10) / 70 * w, Y = v => h * 0.7 - v / 1500 * h * 0.7;
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, Math.round(Y(0)) + 0.5);
    ctx.lineTo(w, Math.round(Y(0)) + 0.5);
    ctx.stroke();
    ctx.strokeStyle = C.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let r = 10; r <= 80; r += 0.5) {
        const s6 = (size / r) ** 6;
        ctx.lineTo(X(r), Math.max(-10, Y(4 * depth * (s6 * s6 - s6) + (CHARGE[0] * charge) ** 2 / r)));
    }
    ctx.stroke();
    text(ctx, 'energy', w, 8, { align: 'right' });
    text(ctx, 'distance O–O', w, Y(0) - 9, { align: 'right' });
});

let side = SIDE; // where the walls are going: they move, they do not jump, or they would fling the molecules

const go = {
    T: slider('T', v => { world.T = v; }),
    box: slider('box', v => { side = SIDE * v; }),
    n: slider('n', v => { world.box = side; arrange(v); }),
    gravity: slider('gravity', v => { world.gravity = v; }),
    depth: slider('depth', v => { world.depth = v; well.draw(); }),
    size: slider('size', v => { world.size = v; well.draw(); }),
    charge: slider('charge', v => { world.charge = v; well.draw(); })
};
shortcuts(go);

const restart = () => { world.box = side; arrange(); bondsLine.clear(); };
restart();
$('again').addEventListener('click', restart);
$('wrap').addEventListener('change', e => {
    world.wrap = e.target.checked;
    $('gravity').disabled = world.wrap; // with no walls there is no floor
    restart();
});
$('reset').addEventListener('click', () => {
    for (const id of Object.keys(go)) go[id]($(id).defaultValue);
    if ($('wrap').checked) $('wrap').click(); else restart();
});

run(() => {
    world.box = Math.abs(side - world.box) < 0.5 ? side : world.box + (side - world.box) * 0.05;
    // With many molecules fewer steps: better slow than jerky
    const late = performance.now() + 12;
    for (let n = 0; n < STEPS && performance.now() < late; n++) move();
    if (!Number.isFinite(world.potential)) return restart();
    draw();
    const each = bonds.length / world.n;
    bondsLine.add([each]);
    $('each').textContent = each.toFixed(1);
    $('time').textContent = world.time.toFixed(1);
});
