// Draws two questions from different groups, and counts how many times each has come out.
// The page gives KEY (where the counts are kept) and QUESTIONS.

const questions = [];
for (const line of QUESTIONS.split('\n')) {
    const start = line.match(/^\s*(\d+)\.\s*(?:\*\*)?\{([^}]+)\}(?:\*\*)?\s*(.*)/);
    if (start) questions.push({ number: +start[1], group: start[2].trim(), text: start[3].trim() });
    else if (line.trim() && questions.length) questions[questions.length - 1].text += ' ' + line.trim();
}
let counts = recall(KEY, {});

document.currentScript.insertAdjacentHTML('beforebegin', `<main>
    <div class="actions">
        <button type="button" class="btn main" id="draw" title="Barra spaziatrice" data-key>${icon('die')}Estrai due domande</button>
    </div>
    <div class="drawn" id="drawn" aria-live="polite"></div>
    <div class="section-head">
        <h2>Quante volte sono uscite</h2>
        <button type="button" class="btn" id="many">${icon('speed')}10 000 estrazioni</button>
        <button type="button" class="icon-btn" id="clear" title="Azzera" aria-label="Azzera">${icon('bin')}</button>
    </div>
    <div class="bars asked" id="asked"></div>
</main>`);

const $ = id => document.getElementById(id);

// A little Markdown: pictures, bold, italic, code
const format = text => text
    .replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1">')
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.*?)\*/g, '<i>$1</i>')
    .replace(/`(.*?)`/g, '<code>$1</code>');
const card = q => `<article class="question"><header><b>${q.number}</b><span>gruppo ${q.group}</span></header><p>${format(q.text)}</p></article>`;

function pair() {
    const any = () => questions[Math.floor(Math.random() * questions.length)];
    let a, b;
    do [a, b] = [any(), any()]; while (a.group === b.group); // every page has more than one group
    return [a, b];
}

function count(times) {
    for (let n = 0; n < times; n++) for (const q of pair()) counts[q.number] = (counts[q.number] || 0) + 1;
}

function show() {
    const top = Math.max(1, ...Object.values(counts)), open = new Set([...document.querySelectorAll('.asked [open]')].map(d => d.dataset.number));
    $('asked').innerHTML = questions.map(q => `<details data-number="${q.number}"${open.has(String(q.number)) ? ' open' : ''}><summary class="bar"><span>${q.number}</span><i style="--part: ${(counts[q.number] || 0) / top}"></i><span>${counts[q.number] || ''}</span></summary>${card(q)}</details>`).join('');
}

const keep = () => { store.setItem(KEY, JSON.stringify(counts)); show(); };

function draw() {
    const two = pair();
    $('drawn').innerHTML = two.map(card).join('');
    for (const q of two) counts[q.number] = (counts[q.number] || 0) + 1;
    keep();
}

$('draw').addEventListener('click', draw);
$('many').addEventListener('click', () => { count(10000); keep(); });
$('clear').addEventListener('click', async () => {
    if (!Object.keys(counts).length || !await ask('Azzerare i conteggi?', 'Azzera')) return;
    counts = {};
    keep();
});
addEventListener('keydown', e => {
    if (e.code !== 'Space' || e.target.closest('button, a, summary, dialog')) return;
    e.preventDefault();
    draw();
});

// A figure opens as large as the window; a click or Esc closes it
document.addEventListener('click', e => {
    if (!e.target.matches('.question img')) return;
    const box = document.createElement('dialog');
    box.className = 'large';
    box.append(e.target.cloneNode());
    box.addEventListener('click', () => box.close());
    box.addEventListener('close', () => box.remove());
    document.body.append(box);
    box.showModal();
});
show();
