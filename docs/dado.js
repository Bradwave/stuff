// Dice: how many times each sum has come out stays on this device.

const $ = id => document.getElementById(id);
const between = (value, min, max) => Math.max(min, Math.min(max, Math.trunc(value) || min));

let faces = between(recall('dado_faces', 6), 2, 200), dice = between(recall('dado_dadi', 1), 1, 10);
let counts = recall('dado_stats', {}); // { sum: times }
let left = [];                         // numbers still to come out, with no repetitions

const roll = () => 1 + Math.floor(Math.random() * faces);
const once = () => $('once').checked;
const thrown = () => Object.values(counts).reduce((a, b) => a + b, 0);

function keep() {
    store.setItem('dado_stats', JSON.stringify(counts));
    store.setItem('dado_faces', faces);
    store.setItem('dado_dadi', dice);
}

function clear(says = 'Premete per lanciare') {
    counts = {};
    left = Array.from({ length: faces }, (_, i) => i + 1);
    $('result').textContent = '?';
    $('says').textContent = says;
    keep();
    draw();
}

function throwDice() {
    let result;
    if (once()) {
        if (!left.length) {
            clear('Sono usciti tutti: si ricomincia');
            return;
        }
        [result] = left.splice(Math.floor(Math.random() * left.length), 1);
        $('says').textContent = left.length === 1 ? 'ne resta 1' : `ne restano ${left.length}`;
    } else {
        const each = Array.from({ length: dice }, roll);
        result = each.reduce((a, b) => a + b);
        $('says').textContent = dice > 1 ? each.join(' + ') : '';
    }
    $('result').textContent = result;
    counts[result] = (counts[result] || 0) + 1;
    keep();
    draw();
}

// In how many ways each sum can come out, as a part of all
function chances() {
    let ways = [1];
    for (let d = 0; d < dice; d++) {
        const next = new Array(ways.length + faces).fill(0);
        ways.forEach((w, sum) => { for (let f = 1; f <= faces; f++) next[sum + f] += w / faces; });
        ways = next;
    }
    return ways;
}

function draw() {
    const all = thrown(), expected = chances(), sums = Array.from({ length: dice * faces - dice + 1 }, (_, i) => i + dice);
    const top = Math.max(...sums.map(s => Math.max((counts[s] || 0) / (all || 1), once() ? 0 : expected[s]))) || 1;
    $('total').textContent = all === 1 ? '1 lancio' : `${all.toLocaleString('it')} lanci`;
    $('bars').innerHTML = sums.map(s => {
        const part = (counts[s] || 0) / (all || 1);
        return `<div class="bar" title="${(part * 100).toFixed(1).replace('.', ',')}%${once() ? '' : `, attesa ${(expected[s] * 100).toFixed(1).replace('.', ',')}%`}"><span>${s}</span><i style="--part: ${part / top}${once() ? '' : `; --expected: ${expected[s] / top}`}"></i><span>${counts[s] || ''}</span></div>`;
    }).join('');
}

// A change of dice makes the old counts useless: asks, if there are many
async function change(apply, undo) {
    if (thrown() > 20 && !await ask('Cambiando i dadi si azzerano le frequenze.', 'Cambia')) return undo();
    apply();
    clear();
}

for (const [id, max, set, get] of [['faces', 200, v => { faces = v; }, () => faces], ['dice', 10, v => { dice = v; }, () => dice]]) {
    const input = $(id), show = () => { input.value = get(); };
    show();
    input.addEventListener('change', () => {
        const value = between(input.value, +input.min, max);
        if (value === get()) show();
        else change(() => { set(value); show(); }, show);
    });
}
$('once').addEventListener('change', () => change(() => {
    $('dice').disabled = $('many').disabled = once();
    if (once()) $('dice').value = dice = 1;
}, () => { $('once').checked = !once(); }));

$('throw').addEventListener('click', throwDice);
$('many').addEventListener('click', () => {
    for (let n = 0; n < 10000; n++) {
        let sum = 0;
        for (let d = 0; d < dice; d++) sum += roll();
        counts[sum] = (counts[sum] || 0) + 1;
    }
    keep();
    draw();
});
$('clear').addEventListener('click', async () => { if (thrown() && await ask('Azzerare le frequenze?', 'Azzera')) clear(); });
addEventListener('keydown', e => {
    if (e.code !== 'Space' || e.target.closest('input, button, a, dialog')) return;
    e.preventDefault();
    throwDice();
});
draw();
