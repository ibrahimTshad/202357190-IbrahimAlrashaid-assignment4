const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { runInNewContext } = require('node:vm');

const source = readFileSync(resolve(__dirname, '../js/script.js'), 'utf8');

// A small DOM adapter runs the actual script without installing a test framework.
// Browser rendering and real HTML validation are checked separately in Chrome.
class Element {
    constructor(id = '') {
        Object.assign(this, { id, dataset: {}, attributes: {}, listeners: {}, children: [],
            textContent: '', value: '', hidden: false, disabled: false, maxLength: 100,
            validity: { typeMismatch: false } });
    }
    addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
    async fire(type) { await Promise.all((this.listeners[type] || []).map(fn => fn({ preventDefault() {} }))); }
    setAttribute(key, value) { this.attributes[key] = value; }
    removeAttribute(key) { delete this.attributes[key]; }
    focus() { this.focused = true; }
    append(...items) {
        for (const item of items) {
            if (item.fragment) { this.append(...[...item.children]); continue; }
            if (item.parent) item.parent.children = item.parent.children.filter(child => child !== item);
            if (typeof item === 'object') item.parent = this;
            this.children.push(item);
        }
    }
    replaceChildren(...items) { this.children = []; this.append(...items); }
    get childElementCount() { return this.children.filter(child => typeof child === 'object').length; }
}

function setup(options = {}) {
    const ids = ['storage-status', 'theme-toggle', 'project-search', 'project-sort', 'project-count',
        'empty-state', 'reset-filters', 'project-controls', 'contact-form', 'name', 'email', 'message',
        'form-status', 'name-error', 'email-error', 'message-error', 'contact-submit', 'current-year',
        'github', 'repo-list', 'repo-status', 'refresh-repos'];
    const elements = Object.fromEntries(ids.map(id => [id, new Element(id)]));
    elements.github.dataset.username = 'ibrahimTshad';
    elements.email.maxLength = 254;
    elements.message.maxLength = 2000;
    const root = new Element('root');
    const grid = new Element('grid');
    const projects = [['hardware', 'Five-Stage Pipelined CPU', 'Verilog Logisim'],
        ['design', 'Assignment Tracker', 'Figma']].map(([category, title, keywords]) => {
        const card = new Element();
        card.dataset.category = category;
        card.textContent = `${title} ${keywords}`;
        card.querySelector = () => ({ textContent: title });
        return card;
    });
    grid.append(...projects);
    grid.querySelectorAll = () => projects;
    const filters = ['all', 'hardware', 'design'].map(category => {
        const button = new Element(); button.dataset.filter = category; return button;
    });
    const local = new Map(Object.entries(options.local || {}));
    const session = new Map(Object.entries(options.session || {}));
    const storage = map => ({
        getItem(key) { if (options.blockStorage) throw Error('blocked'); return map.get(key) ?? null; },
        setItem(key, value) { if (options.blockStorage) throw Error('blocked'); map.set(key, value); }
    });
    let observer;
    let timer;
    let requests = 0;
    const media = { matches: false, addEventListener(type, callback) { this.callback = callback; } };
    class Observer {
        constructor(callback) { this.callback = callback; observer = this; }
        observe() {}
        disconnect() {}
    }
    const fetchMock = options.fetch || (async () => ({ ok: true, json: async () => [] }));
    runInNewContext(source, {
        document: {
            documentElement: root,
            getElementById: id => elements[id],
            querySelector: () => grid,
            querySelectorAll: () => filters,
            createElement: () => new Element(),
            createDocumentFragment: () => Object.assign(new Element(), { fragment: true })
        },
        window: { matchMedia: () => media, IntersectionObserver: Observer },
        IntersectionObserver: Observer,
        localStorage: storage(local), sessionStorage: storage(session),
        fetch: (...args) => { requests++; return fetchMock(...args); },
        AbortController, TypeError,
        setTimeout: callback => { timer = callback; return 1; }, clearTimeout() {}
    });
    const tick = () => new Promise(resolve => setImmediate(resolve));
    return { elements, root, grid, projects, filters, local, session, media,
        get requests() { return requests; },
        async load() { observer.callback([{ isIntersecting: true }]); await tick(); },
        async timeout() { timer(); await tick(); }
    };
}

const repository = (overrides = {}) => ({ name: 'portfolio', description: '<b>Plain text</b>',
    language: 'JavaScript', updated_at: '2026-11-20T12:00:00Z', stargazers_count: 2, ...overrides });

test('filter and search combine, and reset restores both projects', async () => {
    const app = setup();
    await app.filters[1].fire('click');
    app.elements['project-search'].value = 'Figma';
    await app.elements['project-search'].fire('input');
    assert.equal(app.elements['project-count'].textContent, '0 of 2 projects shown');
    assert.equal(app.elements['empty-state'].hidden, false);
    await app.elements['reset-filters'].fire('click');
    assert.ok(app.projects.every(project => !project.hidden));
    assert.equal(app.elements['project-sort'].value, 'original');
});

test('ascending and descending sorting change DOM order', async () => {
    const app = setup();
    app.elements['project-sort'].value = 'title-asc';
    await app.elements['project-sort'].fire('change');
    assert.equal(app.grid.children[0], app.projects[1]);
    app.elements['project-sort'].value = 'title-desc';
    await app.elements['project-sort'].fire('change');
    assert.equal(app.grid.children[0], app.projects[0]);
});

test('theme, category, search and sort restore across initialization', async () => {
    const first = setup();
    await first.filters[2].fire('click');
    first.elements['project-search'].value = 'Figma';
    await first.elements['project-search'].fire('input');
    first.elements['project-sort'].value = 'title-asc';
    await first.elements['project-sort'].fire('change');
    await first.elements['theme-toggle'].fire('click');
    const second = setup({ local: Object.fromEntries(first.local) });
    assert.equal(second.root.dataset.theme, 'dark');
    assert.equal(second.filters[2].attributes['aria-pressed'], 'true');
    assert.equal(second.elements['project-search'].value, 'Figma');
    assert.equal(second.elements['project-sort'].value, 'title-asc');
});

test('legacy Assignment 2 theme is preserved', () => {
    assert.equal(setup({ local: { theme: 'dark' } }).root.dataset.theme, 'dark');
});

test('malformed preferences and blocked storage do not stop initialization', async () => {
    assert.equal(setup({ local: { 'portfolio-v3': '{broken' } }).elements['contact-submit'].disabled, false);
    const app = setup({ blockStorage: true });
    await app.elements['theme-toggle'].fire('click');
    assert.equal(app.root.dataset.theme, 'dark');
    assert.match(app.elements['storage-status'].textContent, /this visit only/);
    await app.load();
    assert.equal(app.requests, 1);
});

test('invalid stored state values fall back to defaults', () => {
    const app = setup({ local: { 'portfolio-v3': JSON.stringify({ theme: 'bad', category: 'x', query: 3, sort: 'bad' }) } });
    assert.equal(app.root.dataset.theme, 'light');
    assert.equal(app.elements['project-sort'].value, 'original');
    assert.equal(app.elements['project-search'].value, '');
});

test('automatic OS theme follows changes until an explicit choice', async () => {
    const app = setup();
    app.media.callback({ matches: true });
    assert.equal(app.root.dataset.theme, 'dark');
    await app.elements['theme-toggle'].fire('click');
    app.media.callback({ matches: true });
    assert.equal(app.root.dataset.theme, 'light');
});

test('contact validation rejects whitespace, invalid email and a short message', async () => {
    const app = setup();
    app.elements.name.value = '   ';
    app.elements.email.value = 'user@invalid';
    app.elements.message.value = 'short';
    await app.elements['contact-form'].fire('submit');
    for (const field of ['name', 'email', 'message']) assert.equal(app.elements[field].attributes['aria-invalid'], 'true');
    assert.equal(app.elements.name.focused, true);
    assert.equal(app.requests, 0);
});

test('valid contact message is checked locally and not stored or transmitted', async () => {
    const app = setup();
    app.elements.name.value = '<script>Visitor</script>';
    app.elements.email.value = 'visitor@example.com';
    app.elements.message.value = 'A valid message with enough characters.';
    await app.elements['contact-form'].fire('submit');
    assert.equal(app.elements['form-status'].dataset.state, 'success');
    assert.match(app.elements['form-status'].textContent, /nothing was sent or saved/);
    assert.equal(app.requests, 0);
    assert.equal(app.local.size, 0);
});

test('GitHub requests are deferred until the section is visible', async () => {
    const app = setup();
    assert.equal(app.requests, 0);
    await app.load();
    assert.equal(app.requests, 1);
    assert.match(app.elements['repo-status'].textContent, /No public repositories/);
    assert.equal(app.elements['repo-list'].attributes['aria-busy'], 'false');
});

test('valid GitHub data is capped at six cards and uses safe text and URLs', async () => {
    const app = setup({ fetch: async () => ({ ok: true, json: async () => Array.from({ length: 8 }, () => repository()) }) });
    await app.load();
    const cards = app.elements['repo-list'].children;
    assert.equal(cards.length, 6);
    assert.equal(cards[0].children[1].textContent, '<b>Plain text</b>');
    assert.equal(cards[0].children[0].children[0].href, 'https://github.com/ibrahimTshad/portfolio');
    assert.equal(app.elements['refresh-repos'].disabled, false);
});

test('rate limits show friendly feedback and retry recovers', async () => {
    let attempt = 0;
    const app = setup({ fetch: async () => ++attempt === 1 ? { ok: false, status: 429 }
        : { ok: true, json: async () => [repository()] } });
    await app.load();
    assert.match(app.elements['repo-status'].textContent, /limiting requests/);
    assert.equal(app.elements['refresh-repos'].textContent, 'Retry loading repositories');
    await app.elements['refresh-repos'].fire('click');
    assert.equal(app.elements['repo-list'].childElementCount, 1);
});

test('HTTP 404, server errors and malformed responses have error states', async () => {
    for (const response of [{ ok: false, status: 404 }, { ok: false, status: 500 },
        { ok: true, json: async () => { throw new SyntaxError('invalid JSON'); } },
        { ok: true, json: async () => ({ message: 'bad shape' }) },
        { ok: true, json: async () => [repository({ name: 'javascript:bad' })] }]) {
        const app = setup({ fetch: async () => response });
        await app.load();
        assert.equal(app.elements['repo-status'].dataset.state, 'error');
        assert.equal(app.elements['repo-list'].childElementCount, 0);
        assert.equal(app.elements['refresh-repos'].disabled, false);
    }
});

test('network failures and timeouts restore the retry control', async () => {
    const offline = setup({ fetch: async () => { throw new TypeError('offline'); } });
    await offline.load();
    assert.match(offline.elements['repo-status'].textContent, /connection/);
    const slow = setup({ fetch: (_, options) => new Promise((_, reject) => {
        options.signal.addEventListener('abort', () => reject(Object.assign(Error('abort'), { name: 'AbortError' })));
    }) });
    await slow.load();
    await slow.timeout();
    assert.match(slow.elements['repo-status'].textContent, /too long/);
    assert.equal(slow.elements['refresh-repos'].disabled, false);
});

test('fresh cache avoids a request; expired cache fetches again', async () => {
    const key = 'portfolio-repos-ibrahimTshad';
    const fresh = setup({ session: { [key]: JSON.stringify({ savedAt: Date.now(), repos: [repository()] }) } });
    await fresh.load();
    assert.equal(fresh.requests, 0);
    assert.equal(fresh.elements['repo-list'].childElementCount, 1);
    const expired = setup({ session: { [key]: JSON.stringify({ savedAt: Date.now() - 600000, repos: [repository()] }) } });
    await expired.load();
    assert.equal(expired.requests, 1);
});

test('refresh bypasses cache and preserves visible cards if it fails', async () => {
    let attempt = 0;
    const app = setup({ fetch: async () => ++attempt === 1
        ? { ok: true, json: async () => [repository()] } : { ok: false, status: 500 } });
    await app.load();
    await app.elements['refresh-repos'].fire('click');
    assert.equal(app.requests, 2);
    assert.equal(app.elements['repo-list'].childElementCount, 1);
    assert.match(app.elements['repo-status'].textContent, /Previously loaded/);
});
