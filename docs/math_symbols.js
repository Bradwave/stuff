// Symbols to copy: [symbol, Italian name, other words to find it with], in groups.

const SYMBOLS = [
    ["Esponenti e indici", [
        ["⁰", "esponente 0", "super 0 zero power exponent"],
        ["¹", "esponente 1", "super 1 one power exponent"],
        ["²", "esponente 2", "super 2 two power exponent squared"],
        ["³", "esponente 3", "super 3 three power exponent cubed"],
        ["⁴", "esponente 4", "super 4 four power exponent"],
        ["⁵", "esponente 5", "super 5 five power exponent"],
        ["⁶", "esponente 6", "super 6 six power exponent"],
        ["⁷", "esponente 7", "super 7 seven power exponent"],
        ["⁸", "esponente 8", "super 8 eight power exponent"],
        ["⁹", "esponente 9", "super 9 nine power exponent"],
        ["⁺", "esponente più", "super plus positive charge"],
        ["⁻", "esponente meno", "super minus negative charge"],
        ["⁼", "esponente uguale", "super equal"],
        ["⁽", "esponente parentesi aperta", "super open paren"],
        ["⁾", "esponente parentesi chiusa", "super close paren"],
        ["ⁿ", "esponente n", "super n power"],
        ["ⁱ", "esponente i", "super i power"],
        ["₀", "indice 0", "sub 0 zero index base"],
        ["₁", "indice 1", "sub 1 one index base"],
        ["₂", "indice 2", "sub 2 two index base"],
        ["₃", "indice 3", "sub 3 three index base"],
        ["₄", "indice 4", "sub 4 four index base"],
        ["₅", "indice 5", "sub 5 five index base"],
        ["₆", "indice 6", "sub 6 six index base"],
        ["₇", "indice 7", "sub 7 seven index base"],
        ["₈", "indice 8", "sub 8 eight index base"],
        ["₉", "indice 9", "sub 9 nine index base"],
        ["₊", "indice più", "sub plus"],
        ["₋", "indice meno", "sub minus"],
        ["₌", "indice uguale", "sub equal"],
        ["₍", "indice parentesi aperta", "sub open paren"],
        ["₎", "indice parentesi chiusa", "sub close paren"],
        ["ₐ", "indice a", "sub a"],
        ["ₑ", "indice e", "sub e"],
        ["ₕ", "indice h", "sub h"],
        ["ᵢ", "indice i", "sub i index"],
        ["ⱼ", "indice j", "sub j index"],
        ["ₖ", "indice k", "sub k index"],
        ["ₗ", "indice l", "sub l"],
        ["ₘ", "indice m", "sub m"],
        ["ₙ", "indice n", "sub n index"],
        ["ₒ", "indice o", "sub o"],
        ["ₚ", "indice p", "sub p"],
        ["ᵣ", "indice r", "sub r"],
        ["ₛ", "indice s", "sub s"],
        ["ₜ", "indice t", "sub t"],
        ["ᵤ", "indice u", "sub u"],
        ["ᵥ", "indice v", "sub v"],
        ["ₓ", "indice x", "sub x"]
    ]],
    ["Operatori", [
        ["+", "più", "plus add"],
        ["-", "meno", "minus subtract"],
        ["×", "per, moltiplicato", "multiply times cross product"],
        ["·", "per, prodotto scalare", "dot multiply product"],
        ["÷", "diviso", "divide"],
        ["±", "più o meno", "plus minus tolerance"],
        ["∓", "meno o più", "minus plus"],
        ["√", "radice quadrata", "square root radical"],
        ["∛", "radice cubica", "cube root"],
        ["∜", "radice quarta", "fourth root"],
        ["∞", "infinito", "infinity"],
        ["!", "fattoriale", "factorial"],
        ["%", "percento", "percent"],
        ["‰", "per mille", "per mille"],
        ["⁄", "barra di frazione", "fraction slash"]
    ]],
    ["Relazioni", [
        ["=", "uguale", "equal"],
        ["≠", "diverso", "not equal"],
        ["≈", "circa uguale", "approximate"],
        ["≃", "asintotico", "asymptotically equal"],
        ["≅", "congruente", "congruent"],
        ["≡", "identico, equivalente", "identical defined"],
        ["≢", "non identico", "not identical"],
        ["<", "minore", "less than"],
        [">", "maggiore", "greater than"],
        ["≤", "minore o uguale", "less equal"],
        ["≥", "maggiore o uguale", "greater equal"],
        ["≪", "molto minore", "much less"],
        ["≫", "molto maggiore", "much greater"],
        ["∝", "proporzionale", "proportional"],
        ["∼", "simile", "similar tilde"]
    ]],
    ["Frecce", [
        ["→", "freccia destra, tende a", "right arrow to limit"],
        ["←", "freccia sinistra", "left arrow"],
        ["↔", "freccia doppia", "left right arrow"],
        ["↑", "freccia su", "up arrow"],
        ["↓", "freccia giù", "down arrow"],
        ["↕", "freccia su e giù", "up down arrow"],
        ["⇒", "implica", "implies double arrow"],
        ["⇐", "implicato da", "implied by"],
        ["⇔", "se e solo se", "iff equivalent double arrow"],
        ["↦", "associa", "maps to function"],
        ["↗", "freccia crescente", "north east arrow"],
        ["↘", "freccia decrescente", "south east arrow"]
    ]],
    ["Insiemi e logica", [
        ["∀", "per ogni", "for all universal"],
        ["∃", "esiste", "exists existential"],
        ["∄", "non esiste", "not exists"],
        ["∈", "appartiene", "element of in"],
        ["∉", "non appartiene", "not element of"],
        ["∋", "contiene", "contains"],
        ["⊂", "sottoinsieme proprio, incluso", "subset strict"],
        ["⊆", "sottoinsieme, incluso", "subset"],
        ["⊄", "non incluso", "not subset"],
        ["∪", "unione", "union"],
        ["∩", "intersezione", "intersection"],
        ["∅", "insieme vuoto", "empty set null"],
        ["∖", "differenza di insiemi", "set minus"],
        ["∧", "e logico, vettoriale", "and logical wedge"],
        ["∨", "o logico", "or logical vee"],
        ["¬", "negazione, non", "not logical negation"],
        ["∴", "quindi", "therefore"],
        ["∵", "poiché", "because"],
        ["∎", "fine della dimostrazione, CVD", "end proof QED"]
    ]],
    ["Parentesi", [
        ["⟨", "parentesi angolare sinistra", "angle bracket left bra"],
        ["⟩", "parentesi angolare destra", "angle bracket right ket"],
        ["⌊", "parte intera inferiore, sinistra", "floor left"],
        ["⌋", "parte intera inferiore, destra", "floor right"],
        ["⌈", "parte intera superiore, sinistra", "ceil left"],
        ["⌉", "parte intera superiore, destra", "ceil right"],
        ["|", "modulo, valore assoluto, barra", "pipe vertical bar absolute"],
        ["‖", "norma, doppia barra", "double vertical bar norm"],
        ["{", "graffa sinistra", "curly brace left"],
        ["}", "graffa destra", "curly brace right"]
    ]],
    ["Calcolo e geometria", [
        ["∫", "integrale", "integral"],
        ["∬", "integrale doppio", "double integral"],
        ["∭", "integrale triplo", "triple integral"],
        ["∮", "integrale di linea chiusa, circuitazione", "contour integral"],
        ["∂", "derivata parziale", "partial derivative delta"],
        ["∇", "nabla, gradiente", "nabla del gradient"],
        ["∑", "sommatoria", "summation sigma sum"],
        ["∏", "produttoria", "product pi"],
        ["∆", "incremento, differenza", "delta difference"],
        ["′", "primo, minuti", "prime derivative"],
        ["″", "secondo, secondi", "double prime"],
        ["∠", "angolo", "angle"],
        ["⊥", "perpendicolare", "perpendicular orthogonal"],
        ["∥", "parallelo", "parallel"],
        ["°", "grado", "degree"],
        ["π", "pi greco", "pi"]
    ]],
    ["Greco minuscolo", [
        ["α", "alfa", "alpha"],
        ["β", "beta", "beta"],
        ["γ", "gamma", "gamma"],
        ["δ", "delta", "delta"],
        ["ε", "epsilon", "epsilon"],
        ["ζ", "zeta", "zeta"],
        ["η", "eta", "eta"],
        ["θ", "theta, teta", "theta"],
        ["ι", "iota", "iota"],
        ["κ", "kappa, cappa", "kappa"],
        ["λ", "lambda", "lambda"],
        ["μ", "mu, mi", "mu micro"],
        ["ν", "nu, ni", "nu"],
        ["ξ", "xi, csi", "xi"],
        ["ο", "omicron", "omicron"],
        ["π", "pi", "pi"],
        ["ρ", "rho", "rho"],
        ["ς", "sigma finale", "sigma final"],
        ["σ", "sigma", "sigma"],
        ["τ", "tau", "tau"],
        ["υ", "upsilon, ipsilon", "upsilon"],
        ["φ", "phi, fi", "phi"],
        ["χ", "chi", "chi"],
        ["ψ", "psi", "psi"],
        ["ω", "omega", "omega"],
        ["ϕ", "phi, fi, variante", "phi variant"],
        ["ϑ", "theta, teta, variante", "theta variant"]
    ]],
    ["Greco maiuscolo", [
        ["Γ", "gamma maiuscola", "Gamma"],
        ["Δ", "delta maiuscola", "Delta"],
        ["Θ", "theta, teta maiuscola", "Theta"],
        ["Λ", "lambda maiuscola", "Lambda"],
        ["Ξ", "xi, csi maiuscola", "Xi"],
        ["Π", "pi maiuscola", "Pi"],
        ["Σ", "sigma maiuscola", "Sigma"],
        ["Φ", "phi, fi maiuscola", "Phi"],
        ["Ψ", "psi maiuscola", "Psi"],
        ["Ω", "omega maiuscola", "Omega"]
    ]],
    ["Vari", [
        ["ℏ", "acca tagliata, Planck", "h bar planck"],
        ["†", "croce, aggiunto", "dagger hermitian"],
        ["‡", "doppia croce", "double dagger"],
        ["…", "puntini", "ellipsis"],
        ["•", "punto elenco", "bullet"],
        ["★", "stella", "star"],
        ["©", "copyright", "copyright"],
        ["®", "marchio registrato", "registered"],
        ["™", "marchio", "trademark"],
        ["ℵ", "aleph, cardinalità", "aleph"],
        ["ℜ", "parte reale", "real part"],
        ["ℑ", "parte immaginaria", "imaginary part"],
        ["ℓ", "elle corsiva", "script l"],
        ["℘", "p di Weierstrass", "weierstrauss p"]
    ]]
];

const $ = id => document.getElementById(id);
const KEY = 'stuff_math_symbols_v1', MOST = 16;
const used = { recent: [], counts: {}, ...recall(KEY, {}) };
const all = new Map(SYMBOLS.flatMap(([, items]) => items.map(item => [item[0], item])));

const button = ([symbol, name]) => `<button type="button" class="symbol" data-symbol="${symbol === '<' ? '&lt;' : symbol}" title="${name}">${symbol === '<' ? '&lt;' : symbol}</button>`;
const group = (title, items) => items.length ? `<h2>${title}</h2><div class="symbols">${items.map(button).join('')}</div>` : '';

function drawUsed() {
    const known = list => list.filter(s => all.has(s)).slice(0, MOST).map(s => all.get(s));
    const often = Object.entries(used.counts).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([s]) => s);
    $('used').innerHTML = group('Recenti', known(used.recent)) + group('Più usati', known(often));
    $('forget').hidden = !used.recent.length;
}

const simple = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function draw() {
    const words = simple($('find').value).split(/\s+/).filter(Boolean), typed = $('find').value.trim();
    const fits = ([symbol, name, also]) => symbol === typed || words.every(w => simple(name + ' ' + also).includes(w));
    $('all').innerHTML = SYMBOLS.map(([title, items]) => group(title, items.filter(fits))).join('') || '<p class="lead">Nessun simbolo trovato.</p>';
    $('used').hidden = words.length > 0;
}

document.addEventListener('click', e => {
    const chosen = e.target.closest('.symbol');
    if (!chosen) return;
    const symbol = chosen.dataset.symbol, line = $('line');
    navigator.clipboard?.writeText(symbol).then(() => {
        chosen.classList.add('done');
        setTimeout(() => chosen.classList.remove('done'), 700);
    }, () => {});
    line.setRangeText(symbol, line.selectionStart, line.selectionEnd, 'end');
    used.recent = [symbol, ...used.recent.filter(s => s !== symbol)].slice(0, MOST);
    used.counts[symbol] = (used.counts[symbol] || 0) + 1;
    store.setItem(KEY, JSON.stringify(used));
    if (!chosen.closest('#used')) drawUsed(); // the ones under the pointer stay where they are
});
$('find').addEventListener('input', draw);
$('copy').addEventListener('click', e => { if ($('line').value) copy($('line').value, e.currentTarget); });
$('empty').addEventListener('click', () => { $('line').value = ''; $('line').focus(); });
$('forget').addEventListener('click', async () => {
    if (!await ask('Dimenticare i simboli recenti e i più usati?', 'Dimentica')) return;
    Object.assign(used, { recent: [], counts: {} });
    store.setItem(KEY, JSON.stringify(used));
    drawUsed();
});
drawUsed();
draw();
