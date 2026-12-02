import { NavigationController, FooterController } from './ui-controllers.mjs';

document.addEventListener('DOMContentLoaded', async () => {
    new NavigationController('#ham-btn', '#nav-bar');
    FooterController.populateDates();

    if (document.querySelector('#weather-widget')) {
        const { initWeatherWidget } = await import('./weather.mjs');
        initWeatherWidget();
    }

    if (document.querySelector('#cuts-grid')) {
        const { initCutsPage } = await import('./cuts.mjs');
        initCutsPage();
    }

    if (document.querySelector('#submission-summary')) {
        const { initThankYouPage } = await import('./events-form.mjs');
        initThankYouPage();
    }

    if (document.querySelector('#truco-board')) {
        const { initTraditionsPage } = await import('./truco-mate.mjs');
        initTraditionsPage();
    }
});