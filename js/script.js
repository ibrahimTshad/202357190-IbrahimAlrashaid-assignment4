// Deferred script: initialize after the portfolio markup has been parsed.
(() => {
    'use strict';

    const storageStatus = document.getElementById('storage-status');
    const state = { theme: null, category: 'all', query: '', sort: 'original' };
    const categories = ['all', 'hardware', 'design'];
    const sorts = ['original', 'title-asc', 'title-desc'];
    const stateKey = 'portfolio-v3';

    try {
        const saved = JSON.parse(localStorage.getItem(stateKey));
        if (saved && typeof saved === 'object') {
            if (['light', 'dark'].includes(saved.theme)) state.theme = saved.theme;
            if (categories.includes(saved.category)) state.category = saved.category;
            if (typeof saved.query === 'string') state.query = saved.query.slice(0, 100);
            if (sorts.includes(saved.sort)) state.sort = saved.sort;
        }
        // Retain a theme previously selected in Assignment 2.
        if (!state.theme) {
            const previous = localStorage.getItem('theme');
            if (['light', 'dark'].includes(previous)) state.theme = previous;
        }
    } catch {
        storageStatus.textContent = 'Saved preferences could not be loaded. All controls still work for this visit.';
    }

    function saveState() {
        try {
            localStorage.setItem(stateKey, JSON.stringify(state));
            storageStatus.textContent = '';
        } catch {
            storageStatus.textContent = 'Preferences changed for this visit only. Browser storage is unavailable.';
        }
    }

    const root = document.documentElement;
    const themeButton = document.getElementById('theme-toggle');
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme(theme) {
        root.dataset.theme = theme;
        themeButton.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
        themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
    }

    applyTheme(state.theme || (media.matches ? 'dark' : 'light'));
    themeButton.addEventListener('click', () => {
        state.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(state.theme);
        saveState();
    });
    if (media.addEventListener) {
        media.addEventListener('change', event => {
            if (!state.theme) applyTheme(event.matches ? 'dark' : 'light');
        });
    }

    const grid = document.querySelector('.project-grid');
    const cards = [...grid.querySelectorAll('.project-card')];
    const filterButtons = [...document.querySelectorAll('[data-filter]')];
    const search = document.getElementById('project-search');
    const sort = document.getElementById('project-sort');
    const count = document.getElementById('project-count');
    const empty = document.getElementById('empty-state');
    const collator = new Intl.Collator('en', { sensitivity: 'base' });
    const projects = cards.map((card, index) => ({
        card, index,
        title: card.querySelector('h3').textContent,
        text: card.textContent.toLowerCase(),
        category: card.dataset.category
    }));

    function updateProjects() {
        const query = state.query.trim().toLowerCase();
        const ordered = [...projects].sort((a, b) => {
            if (state.sort === 'original') return a.index - b.index;
            const result = collator.compare(a.title, b.title);
            return state.sort === 'title-desc' ? -result : result;
        });
        let visible = 0;
        const fragment = document.createDocumentFragment();
        ordered.forEach(project => {
            const matchesCategory = state.category === 'all' || project.category === state.category;
            project.card.hidden = !(matchesCategory && project.text.includes(query));
            if (!project.card.hidden) visible += 1;
            fragment.append(project.card);
        });
        grid.append(fragment);
        count.textContent = `${visible} of ${projects.length} projects shown`;
        empty.hidden = visible > 0;
        filterButtons.forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.filter === state.category));
        });
    }

    filterButtons.forEach(button => button.addEventListener('click', () => {
        state.category = button.dataset.filter;
        updateProjects();
        saveState();
    }));
    search.value = state.query;
    search.maxLength = 100;
    sort.value = state.sort;
    search.addEventListener('input', () => {
        state.query = search.value;
        updateProjects();
        saveState();
    });
    sort.addEventListener('change', () => {
        state.sort = sort.value;
        updateProjects();
        saveState();
    });
    document.getElementById('reset-filters').addEventListener('click', () => {
        Object.assign(state, { category: 'all', query: '', sort: 'original' });
        search.value = '';
        sort.value = 'original';
        updateProjects();
        saveState();
        search.focus();
    });
    document.getElementById('project-controls').hidden = false;
    updateProjects();

    const form = document.getElementById('contact-form');
    const fields = ['name', 'email', 'message'].map(id => document.getElementById(id));
    const formStatus = document.getElementById('form-status');
    form.noValidate = true;
    form.addEventListener('submit', event => {
        event.preventDefault(); // This local demo never sends or stores contact information.
        let firstInvalid = null;
        fields.forEach(field => {
            let error = '';
            const value = field.value.trim();
            if (!value) error = `Please enter your ${field.id}.`;
            else if (field.id === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
                error = 'Enter a valid email address, such as name@example.com.';
            } else if (field.id === 'message' && value.length < 10) {
                error = 'Please write at least 10 characters in your message.';
            } else if (value.length > field.maxLength) {
                error = `Use no more than ${field.maxLength} characters.`;
            }
            field.setAttribute('aria-invalid', String(Boolean(error)));
            document.getElementById(`${field.id}-error`).textContent = error;
            if (error && !firstInvalid) firstInvalid = field;
        });
        formStatus.dataset.state = firstInvalid ? 'error' : 'success';
        formStatus.textContent = firstInvalid
            ? 'Please fix the highlighted fields and try again.'
            : `Thanks, ${fields[0].value.trim()}! Your message passed validation. This is a demo: nothing was sent or saved. Use the GitHub link above to connect.`;
        if (firstInvalid) firstInvalid.focus();
    });
    fields.forEach(field => field.addEventListener('input', () => {
        field.removeAttribute('aria-invalid');
        document.getElementById(`${field.id}-error`).textContent = '';
        formStatus.textContent = '';
    }));
    document.getElementById('contact-submit').disabled = false;
    document.getElementById('current-year').textContent = new Date().getFullYear();

    const github = document.getElementById('github');
    const username = github.dataset.username;
    const repoList = document.getElementById('repo-list');
    const repoStatus = document.getElementById('repo-status');
    const refresh = document.getElementById('refresh-repos');
    const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&direction=desc&per_page=6`;
    const cacheKey = `portfolio-repos-${username}`;
    const cacheLifetime = 5 * 60 * 1000;
    let loading = false;
    let started = false;

    function isRepositoryList(value) {
        return Array.isArray(value) && value.every(repo => repo &&
            typeof repo.name === 'string' && /^[A-Za-z0-9._-]+$/.test(repo.name) &&
            typeof repo.updated_at === 'string' && Number.isFinite(Date.parse(repo.updated_at)) &&
            (repo.description === null || typeof repo.description === 'string') &&
            (repo.language === null || typeof repo.language === 'string') &&
            Number.isInteger(repo.stargazers_count) && repo.stargazers_count >= 0);
    }

    function renderRepositories(repos) {
        const fragment = document.createDocumentFragment();
        repos.slice(0, 6).forEach(repo => {
            const card = document.createElement('article');
            card.className = 'repo-card';
            const heading = document.createElement('h3');
            const link = document.createElement('a');
            // Build a trusted GitHub URL; API text is never inserted as HTML.
            link.href = `https://github.com/${encodeURIComponent(username)}/${encodeURIComponent(repo.name)}`;
            link.textContent = repo.name;
            heading.append(link);
            const description = document.createElement('p');
            description.textContent = repo.description || 'No description provided for this repository.';
            const meta = document.createElement('p');
            meta.className = 'repo-meta';
            meta.textContent = `${repo.language || 'Language not listed'} · ${repo.stargazers_count} stars`;
            const updated = document.createElement('p');
            updated.className = 'repo-meta';
            const time = document.createElement('time');
            time.dateTime = repo.updated_at;
            time.textContent = new Date(repo.updated_at).toLocaleDateString('en', {
                year: 'numeric', month: 'short', day: 'numeric'
            });
            updated.append('Updated ', time);
            card.append(heading, description, meta, updated);
            fragment.append(card);
        });
        repoList.replaceChildren(fragment);
    }

    async function loadRepositories(force = false) {
        if (loading) return;
        started = true;
        if (!force) {
            try {
                const cached = JSON.parse(sessionStorage.getItem(cacheKey));
                const age = cached && Date.now() - cached.savedAt;
                if (cached && Number.isFinite(age) && age >= 0 && age < cacheLifetime && isRepositoryList(cached.repos)) {
                    renderRepositories(cached.repos);
                    repoStatus.textContent = cached.repos.length
                        ? 'Repositories loaded from this session’s recent results. Refresh to check for changes.'
                        : 'No public repositories found in this session’s recent results. Refresh to check again.';
                    return;
                }
            } catch { /* A missing, invalid, or blocked cache must not prevent a live request. */ }
        }
        loading = true;
        refresh.disabled = true;
        refresh.textContent = 'Loading…';
        repoList.setAttribute('aria-busy', 'true');
        repoStatus.dataset.state = 'loading';
        repoStatus.textContent = 'Loading public repositories from GitHub…';
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        try {
            const response = await fetch(endpoint, {
                signal: controller.signal,
                headers: { Accept: 'application/vnd.github+json' },
                credentials: 'omit',
                referrerPolicy: 'no-referrer'
            });
            if (!response.ok) {
                if ([403, 429].includes(response.status)) throw new Error('GitHub is limiting requests. Please wait a few minutes and try again.');
                if (response.status === 404) throw new Error('This GitHub profile could not be found. Please use the profile link above.');
                throw new Error('GitHub is temporarily unavailable. Please try again later.');
            }
            let repos;
            try {
                repos = await response.json();
            } catch {
                throw new Error('GitHub returned an unreadable response. Please try again later.');
            }
            if (!isRepositoryList(repos)) throw new Error('GitHub returned an unexpected response. Please try again later.');
            renderRepositories(repos);
            repoStatus.dataset.state = 'success';
            repoStatus.textContent = repos.length
                ? `${Math.min(repos.length, 6)} public repositories loaded from GitHub.`
                : 'No public repositories are available yet. My featured projects are shown above.';
            try {
                sessionStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), repos: repos.slice(0, 6) }));
            } catch { /* Repositories remain usable when session storage is blocked. */ }
        } catch (error) {
            const message = error.name === 'AbortError'
                ? 'GitHub took too long to respond. Please try again.'
                : error instanceof TypeError
                    ? 'Could not connect to GitHub. Check your connection and try again.'
                    : error.message;
            repoStatus.dataset.state = 'error';
            repoStatus.textContent = `${message}${repoList.childElementCount ? ' Previously loaded repositories are still shown.' : ''}`;
        } finally {
            clearTimeout(timeout);
            loading = false;
            refresh.disabled = false;
            refresh.textContent = repoStatus.dataset.state === 'error' ? 'Retry loading repositories' : 'Refresh repositories';
            repoList.setAttribute('aria-busy', 'false');
        }
    }

    refresh.hidden = false;
    refresh.addEventListener('click', () => loadRepositories(true));
    repoStatus.textContent = 'Repositories load when you reach this section. You can also load them with the refresh button.';
    // Avoid an unnecessary network request until this section approaches the viewport.
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                observer.disconnect();
                if (!started) loadRepositories();
            }
        }, { rootMargin: '200px' });
        observer.observe(github);
    } else {
        loadRepositories();
    }
})();
