// Shared by everything in stuff: light and dark, colours for the drawings, icons and their labels, the top strip.
// Loaded first thing in the body, so theme and icons are ready before the page is drawn.
// <script src="../shared/ui.js" data-title="Lancio dadi"> also writes the top strip; data-controls adds the button
// that shows and hides the controls.

// Without storage (some embedded pages) everything still works, it just forgets
const store = (() => { try { localStorage.getItem(''); return localStorage; } catch (e) { return { getItem: () => null, setItem() {}, removeItem() {} }; } })();

const THEME_KEY = 'bradwave-theme'; // shared with bradwave.github.io
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const C = {}; // colours of the plots, from the stylesheet
let onTheme = () => {}; // each tool redraws here what is not redrawn at every frame

{
    const theme = store.getItem(THEME_KEY);
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
}
readColours();

function readColours() {
    const css = getComputedStyle(document.documentElement);
    for (const name of ['bg', 'border', 'muted', 'ink', 'accent', 'second', 'thumb']) C[name] = css.getPropertyValue('--' + name).trim();
}

function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
}

function fade(hex, alpha) {
    return `rgba(${rgb(hex).join(', ')}, ${alpha})`;
}

function toggleTheme() {
    const now = document.documentElement.dataset.theme || (darkQuery.matches ? 'dark' : 'light');
    const theme = now === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    store.setItem(THEME_KEY, theme);
    readColours();
    onTheme();
}

darkQuery.addEventListener('change', () => { readColours(); onTheme(); });

// What was kept by this page, or the given value when there is nothing or it cannot be read
function recall(key, otherwise) {
    try {
        return JSON.parse(store.getItem(key)) ?? otherwise;
    } catch (e) {
        return otherwise;
    }
}

const ICONS = {
    cube: '<path d="M12 2.500L20.500 7V17L12 21.500L3.500 17V7ZM3.500 7L12 11.500L20.500 7M12 11.500V21.500"/>',
    picture: '<path d="M3 5H21V19H3ZM3 16L9 10L15 16L18 13L21 16"/>',
    save: '<path d="M12 3V15M7 10L12 15L17 10M4 20H20"/>',
    open: '<path d="M12 15V3M7 8L12 3L17 8M4 20H20"/>',
    again: '<path d="M20 12A8 8 0 1 1 17 5.800M17.5 1.500V6.300H12.7"/>',
    bin: '<path d="M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17"/>',
    check: '<path d="M4 12.500L10 18L20 6"/>',
    pause: '<path d="M8 5V19M16 5V19"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 6.500V12L16 14"/>',
    freq: '<path d="M1.5 12C2.5 4 4 4 5 12S7.5 20 8.5 12S11 4 12 12S14.5 20 15.5 12S18 4 19 12S21.5 20 22.5 12"/>',
    amp: '<path d="M12 2.500V21.500M7.5 7L12 2.500L16.5 7M7.5 17L12 21.500L16.5 17"/>',
    size: '<path d="M4 4H20V20H4ZM14 14H20M14 14V20"/>',
    panel: '<path d="M3 4H21V20H3Z"/><path class="pane" d="M3 4H9.5V20H3Z"/>',
    full: '<path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/>',
    unfull: '<path d="M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20"/>',
    ice: '<path d="M12 2.500V21.500M3.800 7.250L20.200 16.750M20.200 7.250L3.800 16.750M9 4L12 6.500L15 4M9 20L12 17.500L15 20"/>',
    drop: '<path d="M12 3L17.500 11.500A6.500 6.500 0 1 1 6.500 11.500Z"/>',
    drops: '<path d="M8.500 3L12.500 9.500A4.700 4.700 0 1 1 4.500 9.500ZM17.500 12L20 16A3 3 0 1 1 15 16Z"/>',
    gas: '<circle cx="5" cy="7" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="13" r="2"/><circle cx="4.500" cy="19" r="2"/><circle cx="20" cy="18" r="2"/>',
    solid: '<path d="M3 3H9V9H3ZM15 3H21V9H15ZM9 9H15V15H9ZM3 15H9V21H3ZM15 15H21V21H15Z"/>',
    critical: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    omega: '<path d="M4 20H9V17A7.500 7.500 0 1 1 15 17V20H20"/>',
    close: '<path d="M5 5L19 19M19 5L5 19"/>',
    play: '<path d="M7 4L19 12L7 20Z"/>',
    copy: '<path d="M8 8H20V20H8Z"/><path d="M4 15V4H15"/>',
    prev: '<path d="M20 12H4M10 6L4 12L10 18"/>',
    next: '<path d="M4 12H20M14 6L20 12L14 18"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    eye: '<path d="M2 12C6 5 18 5 22 12C18 19 6 19 2 12Z"/><circle cx="12" cy="12" r="2.6"/>',
    heat: '<path d="M9 14V5A2.500 2.500 0 0 1 14 5V14A4.200 4.200 0 1 1 9 14ZM11.5 9V17"/>',
    mu: '<path d="M12 21V8M7 13L12 8L17 13M4 4H20"/>',
    near: '<path d="M3 9H8V15H3ZM16 9H21V15H16ZM10 12H14"/>',
    diagonal: '<path d="M3 15H9V21H3ZM15 3H21V9H15ZM10 14L14 10"/>',
    speed: '<path d="M4 6L11 12L4 18ZM13 6L20 12L13 18Z"/>',
    grid: '<path d="M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21"/>',
    dense: '<path d="M5 5V5.1M12 5V5.1M19 5V5.1M5 12V12.1M12 12V12.1M19 12V12.1M5 19V19.1M12 19V19.1M19 19V19.1" stroke-width="4"/>',
    box: '<path d="M4 4H20V20H4ZM8 12H16M10.5 9.500L8 12L10.500 14.500M13.500 9.500L16 12L13.500 14.500"/>',
    molecule: '<circle cx="12" cy="9" r="4.5"/><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="17" r="2.5"/>',
    fall: '<path d="M12 3V19M6 13L12 19L18 13"/>',
    wrap: '<path d="M4 9V4H20V9M4 15V20H20V15M1 12H8M16 12H23M5.500 9.500L8 12L5.500 14.500M18.500 9.500L16 12L18.500 14.500"/>',
    bond: '<path d="M3 12H6M10.500 12H13.500M18 12H21"/><circle cx="3" cy="12" r="1"/><circle cx="21" cy="12" r="1"/>',
    depth: '<path d="M3 4H7C10 4 9 19 12 19S14 8 21 8"/>',
    charge: '<path d="M3 8H9M6 5V11M15 16H21M10 20L14 4"/>',
    tube: '<path d="M2 7H20M2 17H20M2 7V17"/>',
    lid: '<path d="M2 7H20V17H2"/>',
    die: '<path d="M4 4H20V20H4Z"/><path d="M8.500 8.500V8.600M12 12V12.100M15.500 15.500V15.600" stroke-width="3"/>',
    faces: '<path d="M12 2.500L20.500 7.500V16.500L12 21.500L3.500 16.500V7.500ZM12 8L17 16H7Z"/>',
    once: '<path d="M4 6H14M4 12H14M4 18H10M15 15L20 20M20 15L15 20"/>',
    chart: '<path d="M4 20H20M6 20V12M12 20V5M18 20V9"/>'
};

document.body.insertAdjacentHTML('afterbegin', `
    <svg hidden>
        <symbol id="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></symbol>
        <symbol id="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"><circle cx="12" cy="12" r="4"></circle> <line x1="12" y1="2" x2="12" y2="5"></line> <line x1="12" y1="19" x2="12" y2="22"></line> <line x1="2" y1="12" x2="5" y2="12"></line> <line x1="19" y1="12" x2="22" y2="12"></line> <line x1="4.9" y1="4.9" x2="7.1" y2="7.1"></line> <line x1="16.9" y1="16.9" x2="19.1" y2="19.1"></line> <line x1="4.9" y1="19.1" x2="7.1" y2="16.9"></line> <line x1="16.9" y1="7.1" x2="19.1" y2="4.9"></line></symbol>
        ${Object.entries(ICONS).map(([name, shape]) => `<symbol id="i-${name}" class="line" viewBox="0 0 24 24">${shape}</symbol>`).join('')}
        <symbol id="logo" viewBox="0 0 64 64"><rect width="64" height="64" fill="var(--accent)"/><g fill="none" stroke="var(--on-accent)" stroke-width="4" stroke-linejoin="round"><path d="M14 27V45L32 54L50 45V27L32 36ZM32 36V54"/><path d="M14 27L32 18L50 27M14 27L6 35L25 45L32 36M50 27L58 35L39 45L32 36"/></g></symbol>
    </svg>`);

const icon = name => `<svg class="ic"><use href="#i-${name}"></use></svg>`;
const italian = document.documentElement.lang === 'it';
const say = (it, en) => italian ? it : en;

/* ---- Top strip ---- */

{
    const { title, controls } = document.currentScript.dataset;
    if (title) {
        document.currentScript.insertAdjacentHTML('afterend', `<header class="topbar">
            ${controls === undefined ? '' : `<button type="button" id="toggle-sidebar-btn" class="icon-btn" aria-controls="main-sidebar">${icon('panel')}</button>`}
            <a href="${location.pathname.includes('/docs/') ? '../' : 'https://bradwave.github.io/'}" title="${location.pathname.includes('/docs/') ? 'STUFF' : 'bradwave.github.io'}" aria-label="${location.pathname.includes('/docs/') ? 'STUFF' : 'bradwave.github.io'}"><svg class="logo"><use href="#logo"></use></svg></a>
            <h1>${title}</h1>
            <span class="space"></span>
            <button type="button" id="theme-toggle" class="icon-btn" title="${say('Chiaro o scuro', 'Light or dark')}" aria-label="${say('Chiaro o scuro', 'Light or dark')}"><svg class="ic moon"><use href="#i-moon"></use></svg><svg class="ic sun"><use href="#i-sun"></use></svg></button>
        </header>`);
        document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    }

    const button = document.getElementById('toggle-sidebar-btn');
    if (button) {
        const label = () => {
            const open = !document.body.classList.contains('sidebar-collapsed');
            button.setAttribute('aria-expanded', open);
            button.title = open ? say('Nascondi i comandi', 'Hide controls') : say('Mostra i comandi', 'Show controls');
            button.setAttribute('aria-label', button.title);
        };
        button.addEventListener('click', () => { document.body.classList.toggle('sidebar-collapsed'); label(); });
        label();
    }
}

// Copies, and says so on the button
function copy(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        const use = button.querySelector('use'), before = use.getAttribute('href');
        if (before === '#i-check') return;
        use.setAttribute('href', '#i-check');
        setTimeout(() => use.setAttribute('href', before), 1200);
    });
}

/* ---- Labels of the icons ---- */

// The title of what is under the pointer, at once and in our own style
{
    const label = document.createElement('div');
    label.className = 'tip';
    label.popover = 'manual';
    label.setAttribute('aria-hidden', 'true');
    let of = null, title = '', timer = 0;

    const hide = () => {
        clearTimeout(timer);
        if (of && !of.title) of.title = title;
        of = null;
        if (label.matches(':popover-open')) label.hidePopover();
    };
    const show = target => {
        hide();
        if (!target?.title) return;
        of = target;
        title = target.title;
        if (!label.isConnected) document.body.append(label);
        timer = setTimeout(() => {
            target.title = ''; // or the browser would show its own as well
            label.textContent = title;
            label.showPopover();
            const box = target.getBoundingClientRect(), w = label.offsetWidth, h = label.offsetHeight;
            label.style.left = Math.max(4, Math.min(innerWidth - w - 4, box.left + box.width / 2 - w / 2)) + 'px';
            label.style.top = (box.bottom + h + 8 < innerHeight ? box.bottom + 6 : box.top - h - 6) + 'px';
        }, 250);
    };
    if (label.showPopover) {
        // With a finger a label only comes up when it is asked for, by keeping the button pressed: a tap shows nothing
        let touched = false, asking = 0, x = 0, y = 0, shown = false;
        document.addEventListener('pointerover', e => {
            if (e.pointerType === 'touch') return;
            const target = e.target.closest?.('[title]') || (of?.contains(e.target) ? of : null);
            if (target !== of) show(target);
        });
        document.addEventListener('pointerdown', e => {
            hide();
            clearTimeout(asking);
            shown = false;
            touched = e.pointerType === 'touch';
            const target = e.target.closest?.('[title]:not([data-key], a)');
            if (!touched || !target) return;
            [x, y] = [e.clientX, e.clientY];
            asking = setTimeout(() => { shown = true; show(target); }, 300);
        });
        document.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 8) clearTimeout(asking); });
        for (const type of ['pointerup', 'pointercancel']) {
            document.addEventListener(type, () => {
                clearTimeout(asking);
                if (shown) setTimeout(hide, 1200);
            });
        }
        // It was a question, not a press
        document.addEventListener('click', e => {
            if (!shown || !e.isTrusted) return;
            shown = false;
            e.preventDefault();
            e.stopPropagation();
        }, true);
        document.addEventListener('keydown', () => { touched = false; });
        document.addEventListener('focusin', e => { if (!touched && e.target.matches(':focus-visible')) show(e.target.closest('[title]')); });
        document.addEventListener('focusout', hide);
        document.addEventListener('scroll', hide, true);
    }
}

/* ---- Files ---- */

// Saves a plot as a picture, on the background of the page
function savePicture(canvas, name) {
    const page = document.createElement('canvas'), ctx = page.getContext('2d');
    page.width = canvas.width;
    page.height = canvas.height;
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, page.width, page.height);
    ctx.drawImage(canvas, 0, 0);
    page.toBlob(blob => download(blob, name + '.png'));
}

function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---- A question before something is lost ---- */

// ask('Azzerare le statistiche?', 'Azzera').then(yes => …)
function ask(question, yes) {
    return new Promise(answer => {
        const box = document.createElement('dialog');
        box.innerHTML = `<form method="dialog"><p></p><div class="actions"><button class="btn" value="">${say('Annulla', 'Cancel')}</button><button class="btn main" value="yes" autofocus></button></div></form>`;
        box.querySelector('p').textContent = question;
        box.querySelector('.main').textContent = yes;
        box.addEventListener('close', () => { box.remove(); answer(box.returnValue === 'yes'); });
        document.body.append(box);
        box.showModal();
    });
}
