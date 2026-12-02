export class NavigationController {
    constructor(buttonSelector, navSelector) {
        this.button = document.querySelector(buttonSelector);
        this.nav = document.querySelector(navSelector);
        this.init();
    }

    init() {
        if (!this.button || !this.nav) {
            return;
        }

        this.button.addEventListener('click', () => {
            const isOpen = this.nav.classList.toggle('open');
            this.button.classList.toggle('open', isOpen);
            this.button.setAttribute('aria-expanded', String(isOpen));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && this.nav.classList.contains('open')) {
                this.nav.classList.remove('open');
                this.button.classList.remove('open');
                this.button.setAttribute('aria-expanded', 'false');
                this.button.focus();
            }
        });
    }
}

export class FooterController {
    static populateDates() {
        const yearSpan = document.querySelector('#currentyear');
        const modifiedParagraph = document.querySelector('#lastModified');

        if (yearSpan) {
            yearSpan.textContent = String(new Date().getFullYear());
        }

        if (modifiedParagraph) {
            modifiedParagraph.textContent = `Last Modified: ${document.lastModified}`;
        }
    }
}