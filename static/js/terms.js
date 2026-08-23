(function () {
    // Cache policy sections and their toolbar controls.
    const sections = [...document.querySelectorAll('.terms-section')];
    const search = document.querySelector('[data-terms-search]');
    const expandButton = document.querySelector('[data-expand-all]');
    const printButton = document.querySelector('[data-print-terms]');
    const emptyState = document.querySelector('[data-terms-empty]');
    const backToTop = document.querySelector('[data-back-to-top]');

    // Keep the expand/collapse button label aligned with the current sections.
    const updateExpandButton = () => {
        expandButton.textContent = sections.every((section) => section.open) ? 'Collapse all' : 'Expand all';
    };

    // Refresh the toolbar whenever a policy section opens or closes.
    sections.forEach((section) => section.addEventListener('toggle', updateExpandButton));

    // Expand or collapse all visible policy sections at once.
    expandButton.addEventListener('click', () => {
        const shouldExpand = sections.some((section) => !section.open);
        sections.forEach((section) => {
            if (!section.hidden) section.open = shouldExpand;
        });
        updateExpandButton();
    });

    // Filter policy sections as the visitor types a search query.
    search.addEventListener('input', () => {
        const query = search.value.trim().toLowerCase();
        let visibleSections = 0;
        sections.forEach((section) => {
            const matches = !query || section.textContent.toLowerCase().includes(query);
            section.hidden = !matches;
            if (matches) {
                visibleSections += 1;
                if (query) section.open = true;
            }
        });
        emptyState.hidden = visibleSections !== 0;
    });

    // Provide print and back-to-top actions from the policy toolbar.
    printButton.addEventListener('click', () => window.print());
    window.addEventListener('scroll', () => { backToTop.hidden = window.scrollY < 400; }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    updateExpandButton();
})();