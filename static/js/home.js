(function () {
    // Cache homepage controls used by the chat, solution finder, tabs, and dashboard.
    const aiForm = document.querySelector('[data-ai-form]');
    const aiInput = document.querySelector('[data-ai-input]');
    const aiResponse = document.querySelector('[data-ai-response]');
    const aiSend = document.querySelector('[data-chat-send]');
    const aiStatus = document.querySelector('[data-chat-status]');
    const clearChat = document.querySelector('[data-chat-clear]');
    const suggestions = document.querySelector('[data-chat-suggestions]');
    const solutionAnswer = document.querySelector('[data-solution-answer]');
    const stats = document.querySelectorAll('[data-stat-target]');
    const chatHistory = [];
    const welcomeMessage = "Hi! I'm Michoe AI, your intelligent assistant from Michoe Tech Labs. How can I help you today?";

    // Escape user or API text before placing it into the transcript as HTML.
    const escapeHtml = (value) => value.replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[character]));

    // Draw the conversation and keep the newest message visible.
    const renderChat = () => {
        if (!aiResponse) return;
        aiResponse.innerHTML = chatHistory.length
            ? chatHistory.map((message) => `<div class="chat-message chat-${message.role}"><span>${message.role === 'user' ? 'YOU' : 'MICHOE AI'}</span><p>${escapeHtml(message.content).replace(/\n/g, '<br>')}</p></div>`).join('')
            : `<div class="chat-message chat-assistant"><span>MICHOE AI</span><p>${welcomeMessage}</p></div>`;
        aiResponse.scrollTop = aiResponse.scrollHeight;
    };

    // Show a temporary thinking message while the server waits for OpenAI.
    const setLoading = (loading) => {
        if (aiSend) aiSend.disabled = loading;
        if (aiInput) aiInput.disabled = loading;
        if (aiStatus) aiStatus.textContent = loading ? 'Michoe AI is thinking...' : '';
        if (loading && aiResponse) {
            aiResponse.insertAdjacentHTML('beforeend', '<div class="chat-message chat-assistant chat-thinking"><span>MICHOE AI</span><p><i></i><i></i><i></i> Michoe AI is thinking...</p></div>');
            aiResponse.scrollTop = aiResponse.scrollHeight;
        }
    };

    // Send the current message and recent browser history to Flask.
    const sendMessage = async (message) => {
        const trimmedMessage = message.trim();
        if (!trimmedMessage || !aiForm || aiForm.dataset.busy === 'true') return;
        aiForm.dataset.busy = 'true';
        chatHistory.push({ role: 'user', content: trimmedMessage });
        renderChat();
        aiInput.value = '';
        setLoading(true);
        try {
            const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: trimmedMessage, history: chatHistory.slice(0, -1) }) });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(payload.error || 'Chat request failed');
            chatHistory.push({ role: 'assistant', content: payload.response });
        } catch (error) {
            chatHistory.push({ role: 'assistant', content: error.message === 'Failed to fetch' ? 'Sorry, Michoe AI is temporarily unavailable. Please try again.' : (error.message || 'Sorry, Michoe AI is temporarily unavailable. Please try again.') });
        } finally {
            aiForm.dataset.busy = 'false';
            setLoading(false);
            renderChat();
            if (aiInput) aiInput.focus();
        }
    };

    // Handle normal submissions without reloading the page.
    if (aiForm && aiInput) aiForm.addEventListener('submit', (event) => { event.preventDefault(); sendMessage(aiInput.value); });

    // Enter submits; Shift+Enter keeps a multiline message.
    if (aiInput) aiInput.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); aiForm.requestSubmit(); } });

    // Let visitors send one of the prepared questions with a single click.
    if (suggestions) suggestions.querySelectorAll('[data-suggestion]').forEach((button) => button.addEventListener('click', () => sendMessage(button.dataset.suggestion)));

    // Clear browser-only conversation memory and restore the welcome message.
    if (clearChat) clearChat.addEventListener('click', () => { chatHistory.length = 0; renderChat(); if (aiStatus) aiStatus.textContent = ''; });
    renderChat();

    // Store recommendation text separately from the solution buttons.
    const solutionCopy = { ai: ['You may need an AI Solution.', 'We can help you explore the right use case, prototype an intelligent experience, and build toward something useful.'], data: ['You may need a Data Analytics Solution.', 'We can turn scattered information into clear signals, useful dashboards, and better decisions.'], automation: ['You may need an Automation Solution.', 'We can map repetitive steps, connect the workflow, and give your team more room for valuable work.'], web: ['You may need a Digital Product Solution.', 'We can shape a reliable web experience that makes your service easier to discover, use, and grow.'] };
    // Update the recommendation panel when a visitor chooses a problem type.
    document.querySelectorAll('[data-solution]').forEach((button) => button.addEventListener('click', () => { document.querySelectorAll('[data-solution]').forEach((option) => { option.classList.toggle('is-active', option === button); option.setAttribute('aria-selected', String(option === button)); }); if (solutionAnswer) { const [heading, description] = solutionCopy[button.dataset.solution]; solutionAnswer.querySelector('strong').textContent = heading; solutionAnswer.querySelector('p').textContent = description; } }));

    // Store and display the explanation for each technology tab.
    const technologyCopy = { python: ['Python', 'Our flexible foundation for analysis, automation, and intelligent applications.'], flask: ['Flask', 'A lightweight way to turn focused ideas into fast, dependable web experiences.'], javascript: ['JavaScript', 'We use it to make digital products responsive, expressive, and useful in the browser.'], sql: ['SQL', 'The language we use to make structured data accessible, reliable, and ready to work.'], 'machine-learning': ['Machine learning', 'Models that learn from useful data and support clearer, more informed decisions.'], analytics: ['Data analytics', 'A practical bridge between raw information and the decisions people need to make.'], ai: ['Artificial intelligence', 'We explore AI as a tool for extending human capability, not replacing human judgment.'] };
    const technologyAnswer = document.querySelector('[data-technology-answer]');
    // Update the technology explanation when a tab is selected.
    document.querySelectorAll('[data-technology]').forEach((button) => button.addEventListener('click', () => { document.querySelectorAll('[data-technology]').forEach((option) => { option.classList.toggle('is-active', option === button); option.setAttribute('aria-selected', String(option === button)); }); if (technologyAnswer) { const [heading, description] = technologyCopy[button.dataset.technology]; technologyAnswer.querySelector('span').textContent = heading; technologyAnswer.querySelector('p').textContent = description; } }));

    // Expand or collapse each solution card.
    document.querySelectorAll('[data-card] .card-trigger').forEach((button) => button.addEventListener('click', () => { const card = button.closest('[data-card]'); const open = card.classList.toggle('is-open'); button.setAttribute('aria-expanded', String(open)); }));
    // Reveal extra project information without leaving the homepage.
    document.querySelectorAll('[data-project-toggle]').forEach((button) => button.addEventListener('click', () => { const card = button.closest('.project-card'); const expanded = card.classList.toggle('is-expanded'); button.textContent = expanded ? 'Hide details -' : 'View details +'; }));

    // Animate dashboard metrics when the dashboard enters the viewport.
    const animateStats = () => stats.forEach((stat) => { const target = Number(stat.dataset.statTarget); let value = 0; const step = Math.max(1, Math.ceil(target / 35)); const counter = window.setInterval(() => { value = Math.min(target, value + step); stat.textContent = `${value}${target === 100 ? '%' : '+'}`; if (value === target) window.clearInterval(counter); }, 35); });
    const statsSection = document.querySelector('.dashboard-section');
    if (statsSection && 'IntersectionObserver' in window) { const observer = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { animateStats(); observer.disconnect(); } }, { threshold: .25 }); observer.observe(statsSection); } else if (statsSection) animateStats();
})();
