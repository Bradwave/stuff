// A test: questions with options or with a blank to fill, answers kept on this device, then the marks and a review.
// The page gives KEY (where the answers are kept) and QUESTIONS.

const main = document.createElement('main');
main.className = 'narrow';
document.currentScript.before(main);

const fresh = () => ({
    userAnswers: {},
    currentIndex: 0,
    shuffledOptionsMap: Object.fromEntries(QUESTIONS.filter(q => q.options).map(q => [q.id, shuffle(q.options)])),
    isReviewMode: false,
    isSubmitted: false
});

function shuffle(list) {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
}

// What was left here, if it belongs to these questions: the two tests used to share the same place
function load() {
    const saved = recall(KEY, null);
    const fits = saved && saved.userAnswers && QUESTIONS[saved.currentIndex] && QUESTIONS.every(q => !q.options ||
        [...(saved.shuffledOptionsMap?.[q.id] || [])].sort().join('\n') === [...q.options].sort().join('\n'));
    return fits ? { ...fresh(), ...saved } : fresh();
}

let state = load();
const keep = () => store.setItem(KEY, JSON.stringify(state));
const answered = () => QUESTIONS.filter(q => state.userAnswers[q.id]).length;

function isRight(q) {
    const answer = state.userAnswers[q.id];
    if (!answer) return false;
    if (q.type === 'multiple') return answer === q.correct;
    const [given, wanted] = [answer, q.correct].map(t => t.trim().toLowerCase());
    if (given === wanted) return true;
    const [a, b] = [given, wanted].map(t => t && Number(t.replace(',', '.'))); // 3,2 and 3.20 are the same
    return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 0.0001;
}

const button = (does, words, sign = '', extra = '') => `<button type="button" class="btn ${extra}" data-does="${does}">${sign && icon(sign)}${words}</button>`;

function start() {
    main.innerHTML = `<p class="lead">${QUESTIONS.length} domande tratte dall’esame di fisica del semestre filtro di medicina. Potete saltare da una all’altra, e cambiare le risposte fino alla consegna.</p>
        <div class="actions start">${button('begin', 'Inizia', 'next', 'main')}</div>`;
}

function question() {
    const { currentIndex: i, isReviewMode: review, userAnswers } = state, q = QUESTIONS[i], right = isRight(q);
    main.innerHTML = `
        <div class="numbers">${QUESTIONS.map((other, n) => `<button type="button" data-go="${n}" class="${review ? isRight(other) ? 'right' : 'wrong' : userAnswers[other.id] ? 'answered' : ''}"${n === i ? ' aria-current="step"' : ''} aria-label="Domanda ${n + 1}">${n + 1}</button>`).join('')}</div>
        <p class="asks">${q.text}</p>
        ${q.type === 'multiple' ? `<div class="options">${state.shuffledOptionsMap[q.id].map((option, n) => {
            const mine = userAnswers[q.id] === option, mark = !review ? '' : option === q.correct ? 'right' : mine ? 'wrong' : '';
            return `<button type="button" class="option ${mark}" data-option="${n}" aria-pressed="${mine}"${review ? ' disabled' : ''}><b>${'ABCDEFGH'[n]}</b><span>${option}</span><small>${mark === 'right' ? mine ? 'giusta' : 'era questa' : mark ? 'la vostra' : ''}</small></button>`;
        }).join('')}</div>` : `<input type="text" class="blank" placeholder="La vostra risposta" aria-label="La vostra risposta" autocomplete="off"${review ? ' disabled' : ''}>
        ${review ? `<p class="verdict ${right ? 'right' : 'wrong'}">${right ? 'Giusta' : `Risposta corretta: <b>${q.correct}</b>`}</p>` : ''}`}
        <div class="actions">
            <button type="button" class="btn" data-go="${i - 1}"${i ? '' : ' disabled'} title="Precedente" aria-label="Precedente">${icon('prev')}</button>
            <button type="button" class="btn" data-go="${i + 1}"${i < QUESTIONS.length - 1 ? '' : ' disabled'} title="Successiva" aria-label="Successiva">${icon('next')}</button>
            <span class="space"></span>
            ${review ? button('results', 'Risultati') : button('submit', 'Consegna', 'check', i === QUESTIONS.length - 1 ? 'main' : '')}
        </div>`;
    const blank = main.querySelector('.blank');
    if (blank) blank.value = userAnswers[q.id] || '';
}

function results() {
    const right = QUESTIONS.filter(isRight), points = list => list.reduce((sum, q) => sum + q.points, 0);
    const mark = Math.round(points(right) / points(QUESTIONS) * 100);
    main.innerHTML = `<p class="score">${mark}%</p>
        <p class="lead">${right.length} giuste su ${QUESTIONS.length}. ${mark >= 90 ? 'Eccellente!' : mark >= 70 ? 'Ottimo lavoro.' : mark >= 50 ? 'Superato, ma c’è spazio per migliorare.' : 'Non mollate: ripassate e riprovate.'}</p>
        <div class="actions start">${button('review', 'Rivedi le risposte', 'eye', 'main')}${button('again', 'Ricomincia', 'again')}</div>`;
}

function show() {
    keep();
    if (state.isSubmitted && !state.isReviewMode) results();
    else question();
}

function go(index) {
    if (!QUESTIONS[index]) return;
    state.currentIndex = index;
    show();
}

const actions = {
    begin() { state = fresh(); show(); },
    async submit() {
        const missing = QUESTIONS.length - answered();
        if (!await ask(missing ? `${missing === 1 ? 'Manca una risposta' : `Mancano ${missing} risposte`}. Consegnare comunque?` : 'Dopo la consegna le risposte non si possono cambiare.', 'Consegna')) return;
        state.isSubmitted = true;
        show();
    },
    review() { state.isReviewMode = true; state.currentIndex = 0; show(); },
    results() { state.isReviewMode = false; show(); },
    async again() {
        if (!await ask('Ricominciare? Le risposte date andranno perse.', 'Ricomincia')) return;
        state = fresh();
        store.removeItem(KEY);
        start();
    }
};

main.addEventListener('click', e => {
    const pressed = e.target.closest('button');
    if (!pressed) return;
    const { does, go: to, option } = pressed.dataset;
    if (does) actions[does]();
    if (to) go(+to);
    if (option) {
        const q = QUESTIONS[state.currentIndex];
        state.userAnswers[q.id] = state.shuffledOptionsMap[q.id][option];
        show();
        main.querySelector(`[data-option="${option}"]`).focus();
    }
});
main.addEventListener('input', e => {
    const { id } = QUESTIONS[state.currentIndex];
    state.userAnswers[id] = e.target.value;
    main.querySelector('[aria-current]').classList.toggle('answered', Boolean(e.target.value));
    keep();
});
addEventListener('keydown', e => {
    if (e.target.matches('input') || document.querySelector('dialog') || !main.querySelector('.numbers')) return;
    if (e.key === 'ArrowLeft') go(state.currentIndex - 1);
    if (e.key === 'ArrowRight') go(state.currentIndex + 1);
});

if (state.isSubmitted || answered()) show();
else start();
