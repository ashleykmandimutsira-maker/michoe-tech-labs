(function () {
    // Find the shared mobile menu controls on every page.
    const toggle = document.querySelector('.nav-toggle');
    const navigation = document.querySelector('.site-nav');
    // Pages without the new navigation do not need menu behavior.
    if (!toggle || !navigation) return;
    // Toggle the mobile navigation and keep its accessibility state accurate.
    toggle.addEventListener('click', () => {
        const open = navigation.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
    });
    // Close the menu after a visitor selects a navigation destination.
    navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
        navigation.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
    }));
})();
