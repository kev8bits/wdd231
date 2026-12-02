const CUTS_DATA_URL = 'data/cuts.json';
const SAVED_CUTS_KEY = 'penaDelFuegoSavedCuts';

let allCuts = [];
let activeFilter = 'all';

function getSavedCutIds() {
    try {
        const raw = localStorage.getItem(SAVED_CUTS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveCutIds(ids) {
    localStorage.setItem(SAVED_CUTS_KEY, JSON.stringify(ids));
}

function updateSavedCounter() {
    const counter = document.querySelector('#saved-count');
    if (counter) {
        counter.textContent = String(getSavedCutIds().length);
    }
}

function toggleSavedCut(cutId) {
    const currentIds = getSavedCutIds();
    const exists = currentIds.includes(cutId);
    const updatedIds = exists
        ? currentIds.filter((id) => id !== cutId)
        : [...currentIds, cutId];

    saveCutIds(updatedIds);
    updateSavedCounter();
    applyFilterAndRender();
}

function openCutModal(cut) {
    const dialog = document.querySelector('#cut-dialog');
    if (!dialog) {
        return;
    }

    document.querySelector('#dialog-cut-title').textContent = cut.name;
    const img = document.querySelector('#dialog-cut-image');
    img.src = cut.image;
    img.alt = `${cut.name} prepared over Argentine wood embers`;
    img.width = cut.width;
    img.height = cut.height;

    document.querySelector('#dialog-cut-category').textContent = cut.category;
    document.querySelector('#dialog-cut-heat').textContent = cut.heatLevel;
    document.querySelector('#dialog-cut-time').textContent = cut.cookingTime;
    document.querySelector('#dialog-cut-wood').textContent = cut.woodType;
    document.querySelector('#dialog-cut-doneness').textContent = cut.doneness;
    document.querySelector('#dialog-cut-description').textContent = cut.description;
    document.querySelector('#dialog-cut-pairing').textContent = `Pairing & Finish: ${cut.pairing}`;

    dialog.showModal();
}

function initDialogEvents() {
    const dialog = document.querySelector('#cut-dialog');
    const closeBtn = document.querySelector('#close-cut-dialog');
    if (!dialog || !closeBtn) {
        return;
    }

    closeBtn.addEventListener('click', () => {
        dialog.close();
    });

    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
}

function renderCutCards(cutsList) {
    const grid = document.querySelector('#cuts-grid');
    const status = document.querySelector('#cuts-status');
    if (!grid) {
        return;
    }

    const savedIds = getSavedCutIds();

    if (cutsList.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>Your Grill List is empty</h3>
                <p>Click <strong>Save to Grill List</strong> on any cut card to bookmark it for your next asado.</p>
            </div>
        `;
        if (status) {
            status.textContent = 'Showing 0 cuts';
        }
        return;
    }

    grid.innerHTML = cutsList
        .map((cut, index) => {
            const isSaved = savedIds.includes(cut.id);
            const loadingAttr = index > 1 ? 'loading="lazy"' : 'fetchpriority="high"';
            const saveLabel = isSaved ? 'Saved in List' : 'Save to Grill List';
            const savedClass = isSaved ? ' is-saved' : '';

            return `
                <article class="cut-card">
                    <figure>
                        <img src="${cut.image}" alt="${cut.name} over embers" width="${cut.width}" height="${cut.height}" ${loadingAttr}>
                    </figure>
                    <div class="cut-card-body">
                        <div class="cut-badges">
                            <span class="badge-ember">${cut.category}</span>
                            <span class="badge-iron">${cut.heatLevel}</span>
                        </div>
                        <h2>${cut.name}</h2>
                        <ul class="cut-meta-list">
                            <li><strong>Time:</strong> ${cut.cookingTime}</li>
                            <li><strong>Wood:</strong> ${cut.woodType}</li>
                        </ul>
                        <p>${cut.description}</p>
                        <div class="cut-actions">
                            <button type="button" class="btn-detail" data-action="detail" data-id="${cut.id}">Preparation Guide</button>
                            <button type="button" class="btn-save${savedClass}" data-action="save" data-id="${cut.id}" aria-pressed="${isSaved}">${saveLabel}</button>
                        </div>
                    </div>
                </article>
            `;
        })
        .join('');

    if (status) {
        const label = cutsList.length === 1 ? 'cut' : 'cuts';
        status.textContent = `Showing ${cutsList.length} ${label}`;
    }
}

function applyFilterAndRender() {
    const savedIds = getSavedCutIds();

    let filtered = allCuts;
    if (activeFilter === 'saved') {
        filtered = allCuts.filter((cut) => savedIds.includes(cut.id));
    } else if (activeFilter !== 'all') {
        filtered = allCuts.filter((cut) => cut.category === activeFilter);
    }

    renderCutCards(filtered);
}

function initFilterButtons() {
    const container = document.querySelector('#filter-buttons');
    if (!container) {
        return;
    }

    container.addEventListener('click', (event) => {
        const button = event.target.closest('.filter-btn');
        if (!button) {
            return;
        }

        container.querySelectorAll('.filter-btn').forEach((btn) => {
            btn.classList.remove('active');
        });
        button.classList.add('active');

        activeFilter = button.dataset.filter || 'all';
        applyFilterAndRender();
    });
}

function initCardDelegation() {
    const grid = document.querySelector('#cuts-grid');
    if (!grid) {
        return;
    }

    grid.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) {
            return;
        }

        const cutId = button.dataset.id;
        const action = button.dataset.action;

        if (action === 'save') {
            toggleSavedCut(cutId);
        } else if (action === 'detail') {
            const selectedCut = allCuts.find((item) => item.id === cutId);
            if (selectedCut) {
                openCutModal(selectedCut);
            }
        }
    });
}

export async function initCutsPage() {
    const grid = document.querySelector('#cuts-grid');
    if (!grid) {
        return;
    }

    initDialogEvents();
    initFilterButtons();
    initCardDelegation();
    updateSavedCounter();

    try {
        const response = await fetch(CUTS_DATA_URL);
        if (!response.ok) {
            throw new Error(`HTTP error ${response.status} loading cuts.json`);
        }

        allCuts = await response.json();
        applyFilterAndRender();
    } catch (error) {
        console.error('Failed to load grill cuts catalog:', error);
        grid.innerHTML = `
            <div class="empty-state">
                <h3>Unable to load the cuts catalog</h3>
                <p>Please refresh the page or verify that <code>data/cuts.json</code> is accessible.</p>
            </div>
        `;
    }
}