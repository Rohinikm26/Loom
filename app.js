document.addEventListener('DOMContentLoaded', () => {
    const dynamicContent = document.getElementById('dynamic-content');
    const navLinks = document.querySelectorAll('.nav-links li');
    const aiTrigger = document.getElementById('ai-trigger');
    const aiChat = document.getElementById('ai-chat');
    const closeChat = document.getElementById('close-chat');
    const sendMsg = document.getElementById('send-msg');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');
    const searchInput = document.getElementById('search-input');

    // Navigation Logic
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            renderPage(link.dataset.page);
        });
    });

    function renderPage(pageId) {
        const data = LOOM_DATA.pages[pageId];
        dynamicContent.innerHTML = '';

        const section = document.createElement('div');
        section.className = 'animate';

        if (pageId === 'home') {
            section.innerHTML = `
                <div class="hero glass">
                    <div class="hero-text">
                        <h1>${data.hero}</h1>
                        <p>${data.subtitle}</p>
                    </div>
                </div>
                <div class="card-grid">
                    ${data.cards.map(card => `
                        <div class="info-card glass clickable-card" data-target="${card.title.toLowerCase()}">
                            <div class="icon" style="font-size: 40px; margin-bottom: 20px;">${card.icon}</div>
                            <h3>${card.title}</h3>
                            <p style="color: var(--text-dim); margin-top: 10px;">${card.desc}</p>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (pageId === 'context') {
            section.innerHTML = `
                <h2 style="margin-bottom: 30px;">${data.title}</h2>
                <div class="card-grid">
                    ${data.sections.map(s => `
                        <div class="info-card glass">
                            <h3>${s.title}</h3>
                            <p style="color: var(--text-dim); margin-top: 15px; line-height: 1.6;">${s.content}</p>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (pageId === 'video') {
            section.innerHTML = `
                <h2 style="margin-bottom: 30px;">${data.title}</h2>
                <div class="card-grid">
                    ${data.playlist.map(v => `
                        <div class="info-card glass" style="padding: 10px;">
                            <iframe width="100%" height="200" src="https://www.youtube.com/embed/${v.id}" 
                                frameborder="0" allowfullscreen style="border-radius: 12px;"></iframe>
                            <h4 style="margin-top: 15px; padding: 10px;">${v.title}</h4>
                        </div>
                    `).join('')}
                </div>
            `;
        } else if (pageId === 'puzzle') {
            section.innerHTML = `
                <h2 style="margin-bottom: 10px;">${data.title}</h2>
                <p style="color: var(--text-dim); margin-bottom: 30px;">Drag and reorder the steps to complete the election cycle.</p>
                <div id="puzzle-container" style="display: flex; flex-direction: column; gap: 10px; max-width: 500px;">
                    ${data.steps.map((step, i) => `
                        <div class="puzzle-item glass" draggable="true" data-index="${i}" style="padding: 15px; cursor: grab; display: flex; align-items: center; gap: 15px;">
                            <span class="step-num" style="color: var(--accent); font-weight: bold;">?</span>
                            ${step}
                        </div>
                    `).join('')}
                </div>
                <button id="check-puzzle" class="btn-ai glass" style="margin-top: 30px; width: 200px;">Check Answer</button>
            `;
            // initPuzzle() moved down
        } else if (pageId === 'mindmap') {
            section.innerHTML = `
                <h2 style="margin-bottom: 10px;">${data.title}</h2>
                <p style="color: var(--text-dim); margin-bottom: 30px;">Interactive structure of the Election Commission.</p>
                <div class="glass" style="height: 500px; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative;">
                    <div id="mindmap-info" class="glass" style="position: absolute; top: 20px; right: 20px; padding: 15px; width: 250px; font-size: 0.9rem; display: none;">
                        <h4 id="node-title"></h4>
                        <p id="node-desc" style="color: var(--text-dim); margin-top: 10px;"></p>
                    </div>
                    <svg width="600" height="400" id="mindmap-svg" style="overflow: visible;">
                        <!-- Connection Lines -->
                        <line x1="300" y1="50" x2="300" y2="150" stroke="var(--accent)" stroke-width="2" />
                        <line x1="300" y1="150" x2="150" y2="250" stroke="var(--accent)" stroke-width="2" />
                        <line x1="300" y1="150" x2="450" y2="250" stroke="var(--accent)" stroke-width="2" />
                        <line x1="150" y1="250" x2="150" y2="350" stroke="var(--accent)" stroke-width="2" />

                        <!-- Nodes -->
                        <g class="node" data-id="eci" style="cursor: pointer;">
                            <circle cx="300" cy="50" r="40" fill="var(--primary-saffron)" />
                            <text x="300" y="55" text-anchor="middle" fill="white" font-weight="bold">ECI</text>
                        </g>
                        <g class="node" data-id="ceo" style="cursor: pointer;">
                            <circle cx="300" cy="150" r="35" fill="var(--text-main)" />
                            <text x="300" y="155" text-anchor="middle" fill="var(--bg-dark)">CEO</text>
                        </g>
                        <g class="node" data-id="deo" style="cursor: pointer;">
                            <circle cx="150" cy="250" r="30" fill="var(--text-main)" />
                            <text x="150" y="255" text-anchor="middle" fill="var(--bg-dark)">DEO</text>
                        </g>
                        <g class="node" data-id="ro" style="cursor: pointer;">
                            <circle cx="450" cy="250" r="30" fill="var(--text-main)" />
                            <text x="450" y="255" text-anchor="middle" fill="var(--bg-dark)">RO</text>
                        </g>
                        <g class="node" data-id="ero" style="cursor: pointer;">
                            <circle cx="150" cy="350" r="30" fill="var(--text-main)" />
                            <text x="150" y="355" text-anchor="middle" fill="var(--bg-dark)">ERO</text>
                        </g>
                    </svg>
                </div>
            `;
            // initMindmap() moved down
        }

        dynamicContent.appendChild(section);

        // Initialize modules after DOM injection
        if (pageId === 'puzzle') initPuzzle();
        if (pageId === 'mindmap') initMindmap();

        // Add listeners for clickable cards
        document.querySelectorAll('.clickable-card').forEach(card => {
            card.addEventListener('click', () => {
                const target = card.dataset.target;
                const pageMap = {
                    'contextual': 'context',
                    'videos': 'video',
                    'puzzles': 'puzzle',
                    'mindmaps': 'mindmap'
                };
                const targetPage = pageMap[target] || target;

                navLinks.forEach(l => l.classList.remove('active'));
                const activeNav = [...navLinks].find(l => l.dataset.page === targetPage);
                if (activeNav) activeNav.classList.add('active');

                renderPage(targetPage);
            });
        });
    }

    // Search Logic
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.info-card');

        cards.forEach(card => {
            const title = card.querySelector('h3, h4')?.textContent.toLowerCase() || "";
            const desc = card.querySelector('p')?.textContent.toLowerCase() || "";

            if (title.includes(query) || desc.includes(query)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });

    // AI Chat Interaction
    aiTrigger.addEventListener('click', () => aiChat.classList.remove('hidden'));
    closeChat.addEventListener('click', () => aiChat.classList.add('hidden'));

    async function handleChat() {
        const text = userInput.value.trim();
        if (!text) return;

        appendMessage('user', text);
        userInput.value = '';

        // Gemini AI Integration Placeholder
        appendMessage('ai', 'Thinking...');

        try {
            const response = await fetchGeminiResponse(text);
            updateLastAiMessage(response);
        } catch (e) {
            updateLastAiMessage("I'm sorry, I'm having trouble connecting to my brain. Please try again later.");
        }
    }

    function appendMessage(role, text) {
        const msg = document.createElement('div');
        msg.className = `message ${role}`;
        msg.textContent = text;
        chatMessages.appendChild(msg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function updateLastAiMessage(text) {
        const messages = chatMessages.querySelectorAll('.message.ai');
        messages[messages.length - 1].textContent = text;
    }

    // Puzzle Logic
    function initPuzzle() {
        const container = document.getElementById('puzzle-container');
        const items = [...container.querySelectorAll('.puzzle-item')];
        let draggedItem = null;

        // Shuffle items initially
        const shuffled = items.sort(() => Math.random() - 0.5);
        container.innerHTML = '';
        shuffled.forEach(item => container.appendChild(item));

        items.forEach(item => {
            item.addEventListener('dragstart', () => {
                draggedItem = item;
                setTimeout(() => item.style.display = 'none', 0);
            });

            item.addEventListener('dragend', () => {
                item.style.display = 'flex';
                draggedItem = null;
            });

            item.addEventListener('dragover', (e) => e.preventDefault());

            item.addEventListener('drop', (e) => {
                e.preventDefault();
                if (item !== draggedItem) {
                    const allItems = [...container.querySelectorAll('.puzzle-item')];
                    const draggedPos = allItems.indexOf(draggedItem);
                    const droppedPos = allItems.indexOf(item);

                    if (draggedPos < droppedPos) {
                        item.after(draggedItem);
                    } else {
                        item.before(draggedItem);
                    }
                }
            });
        });

        document.getElementById('check-puzzle').addEventListener('click', () => {
            const currentOrder = [...container.querySelectorAll('.puzzle-item')].map(item => parseInt(item.dataset.index));
            const isCorrect = currentOrder.every((val, i) => val === i);

            if (isCorrect) {
                alert('Congratulations! You correctly sequenced the Election Process.');
                container.querySelectorAll('.puzzle-item').forEach((item, i) => {
                    item.querySelector('.step-num').textContent = i + 1;
                    item.style.borderColor = 'var(--primary-green)';
                });
            } else {
                alert('Not quite right. Try again!');
            }
        });
    }

    // Mindmap Logic
    function initMindmap() {
        const nodes = document.querySelectorAll('.node');
        const info = document.getElementById('mindmap-info');
        const title = document.getElementById('node-title');
        const desc = document.getElementById('node-desc');

        const nodeData = {
            eci: { name: "Election Commission of India", desc: "The supreme body responsible for conducting elections across the country." },
            ceo: { name: "Chief Electoral Officer", desc: "Supervises the preparation and revision of electoral rolls in a State." },
            deo: { name: "District Election Officer", desc: "Coordinates and supervises all work in the district regarding elections." },
            ro: { name: "Returning Officer", desc: "Responsible for conducting elections in a specific constituency." },
            ero: { name: "Electoral Registration Officer", desc: "Responsible for the preparation of electoral rolls for a constituency." }
        };

        nodes.forEach(node => {
            node.addEventListener('click', () => {
                const id = node.dataset.id;
                const data = nodeData[id];
                title.textContent = data.name;
                desc.textContent = data.desc;
                info.style.display = 'block';

                nodes.forEach(n => n.querySelector('circle').style.stroke = 'none');
                node.querySelector('circle').style.stroke = 'var(--accent)';
                node.querySelector('circle').style.strokeWidth = '4px';
            });
        });
    }

    async function fetchGeminiResponse(prompt) {
        if (!CONFIG.GEMINI_API_KEY) return "Please configure your Gemini API Key in config.js to enable AI chat.";

        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${CONFIG.GEMINI_API_KEY}`;

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: `You are Loom AI, an expert on Indian Elections. Answer the following question briefly and clearly: ${prompt}` }]
                    }]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error("Gemini API Error:", errorData);
                return `Error: ${errorData.error?.message || "Connection failed"}`;
            }

            const data = await response.json();
            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error("Network Error:", error);
            return "Unable to connect to Loom AI. Please check your internet connection.";
        }
    }

    sendMsg.addEventListener('click', handleChat);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChat();
    });

    // Initial Render
    renderPage('home');
});
