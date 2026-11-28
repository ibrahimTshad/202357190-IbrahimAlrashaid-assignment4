const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { runInNewContext } = require('node:vm');

const source = readFileSync(resolve(__dirname, '../js/dice.js'), 'utf8');

function setup(randomValues, reducedMotion = false) {
    const elements = new Map();
    function element() {
        const attributes = new Map();
        const classes = new Set();
        return {
            dataset: {}, textContent: '', disabled: true, children: [],
            classList: { add: value => classes.add(value), remove: value => classes.delete(value), contains: value => classes.has(value) },
            setAttribute: (name, value) => attributes.set(name, value),
            removeAttribute: name => attributes.delete(name),
            getAttribute: name => attributes.get(name),
            addEventListener(type, callback) { this[type] = callback; },
            append(child) { this.children.push(child); },
            replaceChildren(fragment) { this.children = fragment.children; }
        };
    }
    const timers = [];
    let calls = 0;
    runInNewContext(source, {
        document: {
            getElementById(id) { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); },
            createElement: element,
            createDocumentFragment: element
        },
        window: { matchMedia: () => ({ matches: reducedMotion }), setTimeout: callback => timers.push(callback) },
        Math: { floor: Math.floor, random: () => randomValues[calls++] }
    });
    return {
        button: elements.get('roll-dice'), die: elements.get('dice-face'),
        result: elements.get('dice-result'), history: elements.get('dice-history'),
        get calls() { return calls; },
        get pending() { return timers.length; },
        finish() { const callback = timers.shift(); assert.ok(callback, 'a roll is pending'); callback(); }
    };
}

test('random boundaries produce 1 and 6, never 0 or 7', () => {
    const app = setup([0, 0.9999999999999999]);
    app.button.click(); app.finish();
    assert.equal(app.die.dataset.value, '1');
    app.button.click(); app.finish();
    assert.equal(app.die.dataset.value, '6');
});

test('all six faces produce matching visible and accessible results', () => {
    const app = setup([0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6]);
    for (let value = 1; value <= 6; value++) {
        app.button.click(); app.finish();
        assert.equal(app.die.dataset.value, String(value));
        assert.equal(app.die.getAttribute('aria-label'), `Die showing ${value}`);
        assert.equal(app.result.textContent, `You rolled a ${value}.`);
    }
});

test('rapid clicks create a single pending roll and retain a focusable control', () => {
    const app = setup([0.5]);
    app.button.click(); app.button.click(); app.button.click();
    assert.equal(app.pending, 1);
    assert.equal(app.button.disabled, false);
    assert.equal(app.button.getAttribute('aria-disabled'), 'true');
    assert.equal(app.die.classList.contains('is-rolling'), true);
    app.finish();
    assert.equal(app.calls, 1);
    assert.equal(app.history.children.length, 1);
    assert.equal(app.button.getAttribute('aria-disabled'), undefined);
    assert.equal(app.die.classList.contains('is-rolling'), false);
});

test('history keeps only five actual results in newest-first order', () => {
    const app = setup([0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6]);
    for (let i = 0; i < 6; i++) { app.button.click(); app.finish(); }
    assert.deepEqual([...app.history.children].map(item => item.textContent), ['6', '5', '4', '3', '2']);
    assert.equal(app.history.children[0].getAttribute('aria-label'), 'Latest roll: 6');
});

test('reduced motion resolves immediately with no timer or animation', () => {
    const app = setup([0.5], true);
    app.button.click();
    assert.equal(app.pending, 0);
    assert.equal(app.result.textContent, 'You rolled a 4.');
    assert.equal(app.die.classList.contains('is-rolling'), false);
    assert.equal(app.button.getAttribute('aria-disabled'), undefined);
});
