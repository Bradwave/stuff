// The box seen from the front
const view = sheet($('water'), ({ ctx, w, h }) => {
    const { n, box, wrap } = world, scale = Math.min(1.6, (Math.min(w, h) - 16) / box), near = v => v - (wrap ? box * Math.round(v / box) : 0);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, -scale); // y goes up
    ctx.lineWidth = 1 / scale;
    ctx.strokeStyle = C.muted;
    ctx.strokeRect(-box / 2, -box / 2, box, box);

    // Through the edge a bond is drawn from both its ends
    const line = (a, b) => {
        const dx = at[b] - at[a], dy = at[b + 1] - at[a + 1], x = near(dx), y = near(dy);
        ctx.moveTo(at[a], at[a + 1]);
        ctx.lineTo(at[a] + x, at[a + 1] + y);
        if (x !== dx || y !== dy) {
            ctx.moveTo(at[b], at[b + 1]);
            ctx.lineTo(at[b] - x, at[b + 1] - y);
        }
    };
    if ($('show').checked) {
        ctx.strokeStyle = C.accent;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        for (const [a, b] of bonds) line(a, b);
        ctx.stroke();
        ctx.setLineDash([]);
    }
    ctx.strokeStyle = C.thumb;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let m = 0; m < n; m++) for (const i of [1, 2]) line(3 * m * D, (3 * m + i) * D);
    ctx.stroke();
    for (const [first, colour] of [[1, C.thumb], [0, C.second]]) {
        ctx.fillStyle = colour;
        for (let a = 0; a < 3 * n; a++) {
            if (!(a % 3) !== !first) continue;
            ctx.beginPath();
            ctx.arc(at[a * D], at[a * D + 1], RADIUS[a % 3], 0, 2 * Math.PI);
            ctx.fill();
        }
    }
    ctx.restore();
});
const draw = view.draw;
