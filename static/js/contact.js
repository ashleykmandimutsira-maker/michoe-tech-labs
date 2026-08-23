(function () {
    // Cache the contact form controls used by validation and feedback.
    const form = document.querySelector('.contact-form');
    const message = document.querySelector('#message');
    const counter = document.querySelector('[data-character-count]');
    const newMessageButton = document.querySelector('[data-new-message]');

    // Keep the message character count synchronized with the textarea.
    if (message && counter) {
        const updateCounter = () => {
            counter.textContent = `${message.value.length} / 1000`;
        };

        message.addEventListener('input', updateCounter);
        updateCounter();
    }

    // Validate required fields and prepare a mailto message on submission.
    if (form) {
        form.addEventListener('submit', (event) => {
            // Track the first invalid field so the visitor can correct it quickly.
            let firstInvalidField = null;

            // Apply validation messages and accessibility state to every required field.
            form.querySelectorAll('[required]').forEach((field) => {
                const fieldContainer = field.closest('.form-field');
                const error = fieldContainer.querySelector('.field-error');
                let messageText = '';

                if (!field.value.trim()) {
                    messageText = field.id === 'message'
                        ? 'Please tell us how we can help.'
                        : `Please enter your ${field.id === 'email' ? 'email address' : field.id}.`;
                } else if (field.type === 'email' && !field.validity.valid) {
                    messageText = 'Please enter a valid email address.';
                }

                fieldContainer.classList.toggle('has-error', Boolean(messageText));
                field.setAttribute('aria-invalid', String(Boolean(messageText)));
                error.textContent = messageText;

                if (messageText && !firstInvalidField) {
                    firstInvalidField = field;
                }
            });

            // Stop here when validation found a field that needs attention.
            if (firstInvalidField) {
                event.preventDefault();
                firstInvalidField.focus();
                return;
            }

            // Build an email link locally because the Flask app does not store messages.
            event.preventDefault();
            const formData = new FormData(form);
            const subject = formData.get('subject') || 'New message from the website';
            const body = [
                `Name: ${formData.get('name')}`,
                `Email: ${formData.get('email')}`,
                `Phone: ${formData.get('phone') || 'Not provided'}`,
                `Location: ${formData.get('location') || 'Not provided'}`,
                '',
                formData.get('message')
            ].join('\n');
            const recipient = form.dataset.recipient;
            const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            const submitButton = form.querySelector('.submit-button');
            submitButton.disabled = true;
            submitButton.querySelector('span').textContent = 'Opening email app...';
            window.location.assign(mailtoUrl);

            // Show a fallback link if the device does not open an email application.
            window.setTimeout(() => {
                const fallback = form.querySelector('[data-email-fallback]');
                if (fallback) {
                    fallback.querySelector('a').href = mailtoUrl;
                    fallback.hidden = false;
                }
            }, 1000);
        });
    }

    // Return visitors to the empty form after a successful submission state.
    if (newMessageButton) {
        newMessageButton.addEventListener('click', () => {
            window.location.href = `${window.location.pathname}#form-heading`;
        });
    }
})();