const TRUCO_STORAGE_KEY = 'penaDelFuegoTrucoScore';
const MAX_POINTS = 30;

const MATE_CURING_GUIDES = {
    calabash:
        'Cure a natural calabash gourd before first use by filling it with damp used yerba and warm water for 24 hours, then scraping the inner membrane gently with a spoon.',
    wood:
        'Coat the inside of an algarrobo or palo santo mate lightly with neutral oil or unsalted butter, let it absorb overnight, and cure with damp used yerba for 12 hours to prevent cracking.',
    steel:
        'Stainless steel and ceramic mates require no curing and never retain moisture—simply rinse with warm water after each session.'
};

let matchScore = {
    nosotros: 0,
    ellos: 0
};

function loadSavedScore() {
    try {
        const raw = localStorage.getItem(TRUCO_STORAGE_KEY);
        if (!raw) {
            return;
        }
        const parsed = JSON.parse(raw);
        if (typeof parsed.nosotros === 'number' && typeof parsed.ellos === 'number') {
            matchScore.nosotros = Math.min(MAX_POINTS, Math.max(0, parsed.nosotros));
            matchScore.ellos = Math.min(MAX_POINTS, Math.max(0, parsed.ellos));
        }
    } catch {
        matchScore = { nosotros: 0, ellos: 0 };
    }
}

function persistScore() {
    localStorage.setItem(TRUCO_STORAGE_KEY, JSON.stringify(matchScore));
}

function buildHalfMarkup(label, pointsInHalf) {
    const boxes = [0, 1, 2]
        .map((boxIndex) => {
            const count = Math.min(5, Math.max(0, pointsInHalf - boxIndex * 5));
            const classes = ['match-box'];
            if (count >= 1) classes.push('s-top');
            if (count >= 2) classes.push('s-right');
            if (count >= 3) classes.push('s-bottom');
            if (count >= 4) classes.push('s-left');
            if (count >= 5) classes.push('s-diag');
            return `<div class="${classes.join(' ')}" title="${count} of 5 points"></div>`;
        })
        .join('');

    return `
        <div>
            <p class="half-label">${label} (${pointsInHalf}/15)</p>
            <div class="boxes-row">${boxes}</div>
        </div>
    `;
}

function renderTeamBoard(teamKey) {
    const score = matchScore[teamKey];
    const scoreEl = document.querySelector(`#${teamKey}-score`);
    const stageEl = document.querySelector(`#${teamKey}-stage`);
    const matchesEl = document.querySelector(`#${teamKey}-matches`);

    if (!scoreEl || !stageEl || !matchesEl) {
        return;
    }

    const malasPoints = Math.min(15, score);
    const buenasPoints = Math.max(0, score - 15);

    scoreEl.textContent = `${score} / 30`;
    stageEl.textContent = score > 15 ? 'Buenas (16–30)' : 'Malas (0–15)';

    matchesEl.innerHTML =
        buildHalfMarkup('Malas', malasPoints) +
        buildHalfMarkup('Buenas', buenasPoints);
}

function updateMatchStatus() {
    const statusEl = document.querySelector('#truco-status');
    if (!statusEl) {
        return;
    }

    if (matchScore.nosotros >= MAX_POINTS) {
        statusEl.textContent = 'Nosotros won the match (30 points)! Click Reset Match to start a new game.';
    } else if (matchScore.ellos >= MAX_POINTS) {
        statusEl.textContent = 'Ellos won the match (30 points)! Click Reset Match to start a new game.';
    } else if (matchScore.nosotros > 15 || matchScore.ellos > 15) {
        statusEl.textContent = 'Buenas stage active — first team to reach 30 points takes the table.';
    } else {
        statusEl.textContent = 'Match in progress — first team to 30 points wins.';
    }
}

function renderFullBoard() {
    renderTeamBoard('nosotros');
    renderTeamBoard('ellos');
    updateMatchStatus();
}

function initMateSelector() {
    const buttonsBox = document.querySelector('#mate-material-buttons');
    const textEl = document.querySelector('#mate-curing-text');
    if (!buttonsBox || !textEl) {
        return;
    }

    buttonsBox.addEventListener('click', (event) => {
        const btn = event.target.closest('.mat-btn');
        if (!btn) {
            return;
        }

        buttonsBox.querySelectorAll('.mat-btn').forEach((item) => {
            item.classList.remove('active');
        });
        btn.classList.add('active');

        const key = btn.dataset.material || 'calabash';
        textEl.textContent = MATE_CURING_GUIDES[key] || MATE_CURING_GUIDES.calabash;
    });
}

function initScoreboardEvents() {
    const board = document.querySelector('#truco-board');
    const resetBtn = document.querySelector('#reset-truco-btn');
    if (!board) {
        return;
    }

    board.addEventListener('click', (event) => {
        const button = event.target.closest('.btn-score');
        if (!button) {
            return;
        }

        const team = button.dataset.team;
        const delta = Number(button.dataset.delta);
        if (!team || Number.isNaN(delta)) {
            return;
        }

        const nextValue = Math.min(MAX_POINTS, Math.max(0, matchScore[team] + delta));
        matchScore[team] = nextValue;
        persistScore();
        renderFullBoard();
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            matchScore = { nosotros: 0, ellos: 0 };
            persistScore();
            renderFullBoard();
        });
    }
}

export function initTraditionsPage() {
    if (!document.querySelector('#truco-board')) {
        return;
    }

    loadSavedScore();
    initMateSelector();
    initScoreboardEvents();
    renderFullBoard();
}