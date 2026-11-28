(() => {
    'use strict';

    const button = document.getElementById('roll-dice');
    const die = document.getElementById('dice-face');
    const result = document.getElementById('dice-result');
    const historyList = document.getElementById('dice-history');
    const emptyHistory = document.getElementById('dice-history-empty');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const history = [];
    let rolling = false;

    function finishRoll() {
        const value = Math.floor(Math.random() * 6) + 1;
        die.dataset.value = String(value);
        die.setAttribute('aria-label', `Die showing ${value}`);
        die.classList.remove('is-rolling');
        result.textContent = `You rolled a ${value}.`;

        history.unshift(value);
        history.splice(5);
        const fragment = document.createDocumentFragment();
        history.forEach((roll, index) => {
            const item = document.createElement('li');
            item.textContent = String(roll);
            item.setAttribute('aria-label', `${index === 0 ? 'Latest roll' : `Previous roll ${index}`}: ${roll}`);
            fragment.append(item);
        });
        historyList.replaceChildren(fragment);
        emptyHistory.textContent = 'Newest first. History resets when you reload the page.';
        button.textContent = 'Roll again';
        button.removeAttribute('aria-disabled');
        rolling = false;
    }

    button.addEventListener('click', () => {
        // A single pending roll prevents overlapping results and duplicate history entries.
        if (rolling) return;
        rolling = true;
        button.setAttribute('aria-disabled', 'true');
        button.textContent = 'Rolling…';
        die.setAttribute('aria-label', 'Die rolling');
        result.textContent = 'Rolling…';

        // Reduced-motion visitors get the same result immediately, without movement.
        if (reducedMotion.matches) {
            finishRoll();
        } else {
            die.classList.add('is-rolling');
            window.setTimeout(finishRoll, 650);
        }
    });

    button.disabled = false;
})();
