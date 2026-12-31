// What the simulations share: sliders, canvases, a map with a point to drag, lines over time, the clock.

const $ = id => document.getElementById(id);

// Writes a row (icon, name, slider, value) around <input type="range" id="T" data-name="T" data-icon="heat">
for (const input of document.querySelectorAll('input[type="range"][data-name]')) {
    const row = document.createElement('label'), value = document.createElement('output');
    row.className = 'row';
    row.title = input.title;
    input.removeAttribute('title');
    input.setAttribute('aria-label', row.title);
    row.innerHTML = `<span class="sign">${icon(input.dataset.icon)}${input.dataset.name}</span>`;
    value.className = 'val';
    input.before(row);
    row.append(input, value);
}

// Follows a slider: change(value) at once and at every move. Returns set(value), which moves it by code
function slider(id, change) {
    const input = $(id), digits = (input.step.split('.')[1] || '').length;
    const follow = () => {
        const value = parseFloat(input.value);
        input.nextElementSibling.textContent = value.toFixed(digits) + (input.dataset.unit || '');
        change(value);
    };
    input.addEventListener('input', follow);
    follow();
    return value => { input.value = value; follow(); };
}

// A canvas as sharp as the screen: s.ctx, s.w, s.h; s.draw() after a change of size or theme
function sheet(canvas, draw) {
    const s = { canvas, ctx: canvas.getContext('2d'), w: 0, h: 0 };
    const fit = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); // more is not seen, and slow
        if (!w || !h) return;
        s.w = w;
        s.h = h;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        s.draw();
    };
    s.draw = () => {
        if (!s.w) return;
        s.ctx.clearRect(0, 0, s.w, s.h);
        draw(s);
    };
    new ResizeObserver(() => requestAnimationFrame(fit)).observe(canvas);
    sheets.push(s);
    return s;
}
const sheets = [];
onTheme = () => sheets.forEach(s => s.draw());

function text(ctx, words, x, y, { align = 'center', colour = C.muted, size = 11, over = false } = {}) {
    ctx.font = `${size}px "Space Mono", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (over) { // on a drawing: an outline keeps it readable
        ctx.strokeStyle = C.bg;
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
        ctx.strokeText(words, x, y);
    }
    ctx.fillStyle = colour;
    ctx.fillText(words, x, y);
}

// A plane with axes x: [name, min, max, ticks], y: the same, and a point to drag. draw(ctx, X, Y, box) fills it;
// move(x, y) is called while dragging; at() says where the point is
function plane(canvas, { x, y, draw, move, at }) {
    const left = 34, right = 12, top = 26, bottom = 34;
    let X, Y;
    const s = sheet(canvas, ({ ctx, w, h }) => {
        const box = { x: left, y: top, w: w - left - right, h: h - top - bottom };
        if (box.w < 20 || box.h < 20) return;
        X = v => box.x + (v - x[1]) / (x[2] - x[1]) * box.w;
        Y = v => box.y + box.h - (v - y[1]) / (y[2] - y[1]) * box.h;
        ctx.save();
        ctx.beginPath();
        ctx.rect(box.x, box.y, box.w, box.h);
        ctx.clip();
        draw(ctx, X, Y, box);
        ctx.restore();

        ctx.strokeStyle = C.muted;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(box.x + 0.5, box.y);
        ctx.lineTo(box.x + 0.5, box.y + box.h + 0.5);
        ctx.lineTo(box.x + box.w, box.y + box.h + 0.5);
        for (const v of x[3]) { ctx.moveTo(X(v), box.y + box.h); ctx.lineTo(X(v), box.y + box.h + 4); }
        for (const v of y[3]) { ctx.moveTo(box.x, Y(v)); ctx.lineTo(box.x - 4, Y(v)); }
        ctx.stroke();
        for (const v of x[3]) text(ctx, String(v).replace('-', '−'), X(v), box.y + box.h + 12);
        for (const v of y[3]) text(ctx, String(v).replace('-', '−'), box.x - 7, Y(v), { align: 'right' });
        text(ctx, x[0], box.x + box.w, box.y + box.h + 25, { align: 'right', colour: C.ink });
        text(ctx, y[0], box.x - 7, 9, { align: 'right', colour: C.ink });

        const [px, py] = at();
        ctx.beginPath();
        ctx.arc(X(px), Y(py), 6.5, 0, 2 * Math.PI);
        ctx.fillStyle = C.bg;
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();
    });

    const within = (v, [, min, max]) => Math.max(min, Math.min(max, v));
    let held = null;
    const follow = e => {
        const box = canvas.getBoundingClientRect(), w = box.width - left - right, h = box.height - top - bottom;
        move(within(x[1] + (e.clientX - box.left - left) / w * (x[2] - x[1]), x), within(y[1] + (top + h - e.clientY + box.top) / h * (y[2] - y[1]), y));
    };
    canvas.addEventListener('pointerdown', e => {
        if (held !== null || e.button) return;
        held = e.pointerId;
        canvas.setPointerCapture(held);
        follow(e);
    });
    canvas.addEventListener('pointermove', e => { if (e.pointerId === held) follow(e); });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => { if (e.pointerId === held) held = null; });
    return s;
}

// Lines over time: add(values) takes one number for each colour
function strip(canvas, { min = 0, max = 1, colours, length = 600 }) {
    let past = [];
    const s = sheet(canvas, ({ ctx, w, h }) => {
        const Y = v => h - 8 - (Math.max(min, Math.min(max, v)) - min) / (max - min) * (h - 16);
        ctx.strokeStyle = C.border;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const v of [min, (min + max) / 2, max]) { ctx.moveTo(30, Math.round(Y(v)) + 0.5); ctx.lineTo(w, Math.round(Y(v)) + 0.5); }
        ctx.stroke();
        for (const v of [min, max]) text(ctx, String(v), 23, Y(v), { align: 'right' });
        colours.forEach((colour, k) => {
            ctx.strokeStyle = C[colour];
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            past.forEach((values, i) => ctx.lineTo(w - (past.length - 1 - i) / length * (w - 30), Y(values[k])));
            ctx.stroke();
        });
    });
    s.add = values => {
        past.push(values);
        if (past.length > length) past.shift();
        s.draw();
    };
    s.clear = () => { past = []; s.draw(); };
    return s;
}

// The clock: step() at every frame, until the button #pause (or the space bar) stops it
function run(step) {
    const button = $('pause');
    let on = true, last = 0, due = 0;
    // 60 steps a second at most: on a faster screen everything would run faster
    const frame = now => {
        if (!on) return;
        requestAnimationFrame(frame);
        due += Math.min(100, now - last) * 60 / 1000;
        last = now;
        if (due < 0.9) return;
        due = Math.max(0, Math.min(1, due - 1));
        step();
    };
    const toggle = () => {
        on = !on;
        button.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
        button.title = on ? 'Pause' : 'Play';
        button.setAttribute('aria-label', button.title);
        if (on) requestAnimationFrame(frame);
    };
    button.addEventListener('click', toggle);
    addEventListener('keydown', e => {
        if (e.code !== 'Space' || e.target.closest('button, a, input[type="checkbox"], input[type="number"]')) return;
        e.preventDefault();
        toggle();
    });
    requestAnimationFrame(frame);
}

// Buttons that lead to a state: <button data-go="T=1.5 mu=0">
function shortcuts(sliders, then = () => {}) {
    for (const button of document.querySelectorAll('[data-go]')) {
        button.addEventListener('click', () => {
            for (const part of button.dataset.go.split(' ')) {
                const [id, value] = part.split('=');
                sliders[id](parseFloat(value));
            }
            then(button);
        });
    }
}
