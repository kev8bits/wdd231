function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function initThankYouPage() {
    const container = document.querySelector('#submission-summary');
    if (!container) {
        return;
    }

    const params = new URLSearchParams(window.location.search);

    if (!params.has('fullName')) {
        container.innerHTML = `
            <p>No active registration parameters were detected. Please submit the form on the <a href="events.html">Events &amp; Join</a> page.</p>
        `;
        return;
    }

    const entries = [
        { label: 'Member Name', value: params.get('fullName') || 'Not provided' },
        { label: 'Email Address', value: params.get('email') || 'Not provided' },
        { label: 'Mobile Phone', value: params.get('phone') || 'Not provided' },
        { label: 'Membership Tier', value: params.get('membershipLevel') || 'Not selected' },
        { label: 'Selected Peña', value: params.get('eventSelection') || 'Not selected' },
        { label: 'Favorite Cut', value: params.get('specialtyCut')?.trim() || 'Open to all cuts' },
        { label: 'Additional Notes', value: params.get('notes')?.trim() || 'None' }
    ];

    const itemsMarkup = entries
        .map(
            (entry) => `
                <div class="summary-item">
                    <dt>${escapeHtml(entry.label)}</dt>
                    <dd>${escapeHtml(entry.value)}</dd>
                </div>
            `
        )
        .join('');

    container.innerHTML = `<dl class="summary-list">${itemsMarkup}</dl>`;
}