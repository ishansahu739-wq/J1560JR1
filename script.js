// State Management
const state = {
    currentUser: JSON.parse(localStorage.getItem('currentUser')) || { name: 'Guest', email: 'guest@example.com', history: [] },
    currentQuestionIndex: 0,
    answers: {},
    scores: { science: 0, commerce: 0, arts: 0 },
    currentGame: null,
    gameScore: 0,
    tempSignupData: null
};

// --- INNOVATION: Toast Notifications ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="background:none;border:none;color:white;cursor:pointer;">&times;</button>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function createToastContainer() {
    const div = document.createElement('div');
    div.id = 'toast-container';
    div.className = 'toast-container';
    document.body.appendChild(div);
    return div;
}

// --- INNOVATION: AI Chat Widget ---
const botResponses = {
    'hello': "Hi there! I'm your Career AI Assistant. Ask me about streams like 'Science' or 'Commerce'!",
    'hi': "Hello! How can I help you choose your career path today?",
    'science': "Science is great for curious minds! It leads to careers in Engineering, Medicine, and Research. Do you like Math or Biology?",
    'commerce': "Commerce is perfect for business-minded students. Think Finance, Banking, and Entrepreneurship!",
    'arts': "Arts allows for creativity and critical thinking. It's the path to Law, Journalism, and Design.",
    'confused': "It's okay to be confused! That's why we built the Interest Quiz. Have you tried it yet?",
    'quiz': "You can take the quiz from the Home page to get a personalized recommendation.",
    'ias': "To become an IAS officer, you can choose ANY stream! Arts is popular because of subjects like History and Polity.",
    'doctor': "To become a Doctor, you need to choose Science with Biology (PCB) in 11th and 12th.",
    'engineer': "For Engineering, you need Science with Mathematics (PCM).",
    'default': "I'm not sure about that, but I can help you understand Science, Commerce, or Arts. Try asking about those!"
};

function toggleChat() {
    const win = document.getElementById('chat-window');
    win.classList.toggle('closed');
}

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim().toLowerCase();
    if (!msg) return;

    addMessage(input.value, 'user');
    input.value = '';

    // Simulate AI delay
    setTimeout(() => {
        let response = botResponses['default'];
        for (const key in botResponses) {
            if (msg.includes(key)) {
                response = botResponses[key];
                break;
            }
        }
        addMessage(response, 'bot');
    }, 800);
}

function addMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

// --- Authentication Logic ---

function updateNav() {
    const navAuth = document.getElementById('nav-auth');
    if (!navAuth) return;

    if (state.currentUser && state.currentUser.name !== 'Guest') {
        navAuth.innerHTML = `
            <span style="margin-right: 15px;">Hi, ${state.currentUser.name}</span>
            <a href="#" onclick="logout()" class="btn btn-outline">Logout</a>
        `;
    } else {
        navAuth.innerHTML = `<a href="auth.html" class="btn btn-primary">Sign Up</a>`;
    }
}

function signup(name, email, password) {
    if (!name || !email || !password) {
        showToast('Please fill in all fields', 'error');
        return false;
    }
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.email === email)) {
        showToast('User already exists!', 'error');
        return false;
    }

    const newUser = { name, email, password, history: [] };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    state.currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(state.currentUser));

    showToast('Account created! Redirecting...', 'success');
    setTimeout(() => window.location.href = 'index.html', 1500);
    return true;
}

function logout() {
    localStorage.removeItem('currentUser');
    state.currentUser = null;
    window.location.href = 'index.html'; // Redirect to home which will show Sign Up
}

function login(email, password) {
    if (!email || !password) {
        showToast('Please enter email and password', 'error');
        return false;
    }
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        state.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showToast('Login successful!', 'success');
        setTimeout(() => window.location.href = 'index.html', 1000);
        return true;
    }
    showToast('Invalid credentials!', 'error');
    return false;
}



// --- Quiz Logic ---

function startQuiz() {
    // Auth check removed for guest access
    // if (!state.currentUser) { ... }
    state.currentQuestionIndex = 0;
    state.scores = { science: 0, commerce: 0, arts: 0 };
    renderQuestion();

}

function renderQuestion() {
    const container = document.getElementById('question-box');
    const progressBar = document.getElementById('progress-fill');
    const question = careerData.questions[state.currentQuestionIndex];

    if (!container) return;

    // Update Progress
    const progress = ((state.currentQuestionIndex) / careerData.questions.length) * 100;
    progressBar.style.width = `${progress}%`;

    container.innerHTML = `
        <h3>Question ${state.currentQuestionIndex + 1} of ${careerData.questions.length}</h3>
        <p style="font-size: 1.2rem; margin: 20px 0;">${question.text}</p>
        <div class="options">
            <button onclick="answerQuestion(5)" class="option-btn">Strongly Agree</button>
            <button onclick="answerQuestion(3)" class="option-btn">Agree</button>
            <button onclick="answerQuestion(1)" class="option-btn">Neutral</button>
            <button onclick="answerQuestion(0)" class="option-btn">Disagree</button>
        </div>
    `;
}

function answerQuestion(weightMultiplier) {
    if (state.currentQuestionIndex >= careerData.questions.length) return;

    const question = careerData.questions[state.currentQuestionIndex];

    state.scores.science += question.weights.science * weightMultiplier;
    state.scores.commerce += question.weights.commerce * weightMultiplier;
    state.scores.arts += question.weights.arts * weightMultiplier;

    state.currentQuestionIndex++;

    if (state.currentQuestionIndex < careerData.questions.length) {
        renderQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    let maxScore = -1;
    let recommendedStream = '';
    for (const [stream, score] of Object.entries(state.scores)) {
        if (score > maxScore) {
            maxScore = score;
            recommendedStream = stream;
        }
    }

    if (state.currentUser) {
        // Handle Guest User separately or ensure history exists
        if (state.currentUser.email === 'guest@example.com') {
            if (!state.currentUser.history) state.currentUser.history = [];
            state.currentUser.history.push({
                date: new Date().toISOString(),
                result: recommendedStream,
                scores: state.scores
            });
        } else {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const userIndex = users.findIndex(u => u.email === state.currentUser.email);
            if (userIndex !== -1) {
                if (!users[userIndex].history) users[userIndex].history = [];
                users[userIndex].history.push({
                    date: new Date().toISOString(),
                    result: recommendedStream,
                    scores: state.scores
                });
                localStorage.setItem('users', JSON.stringify(users));
                state.currentUser = users[userIndex];
            }
        }
        localStorage.setItem('currentUser', JSON.stringify(state.currentUser));
    }
    localStorage.setItem('currentUser', JSON.stringify(state.currentUser));

    // Show Result on Quiz Page
    const quizContainer = document.getElementById('quiz-container');
    // Always redirect to results page
    window.location.href = `results.html?stream=${recommendedStream}`;
}

// --- Results Page Logic ---

function loadResults() {
    const params = new URLSearchParams(window.location.search);
    const streamKey = params.get('stream');

    if (!streamKey || !careerData.streams[streamKey]) {
        document.getElementById('result-content').innerHTML = '<p>No result found. Please take the quiz.</p>';
        return;
    }

    const stream = careerData.streams[streamKey];

    document.getElementById('stream-title').textContent = stream.title;
    document.getElementById('stream-desc').textContent = stream.description;

    const subjectsHtml = stream.subjects.map(sub => `<span class="stream-badge">${sub}</span>`).join(' ');
    document.getElementById('stream-subjects').innerHTML = subjectsHtml;

    const roleModels = careerData.roleModels.filter(rm => rm.stream === streamKey);
    const roleModelsContainer = document.getElementById('role-models-grid');

    roleModelsContainer.innerHTML = roleModels.map(rm => `
        <div class="card">
            <h3>${rm.name}</h3>
            <p style="color: var(--primary); font-weight: bold; margin-bottom: 10px;">${rm.profession}</p>
            <p style="font-size: 0.9rem; color: var(--text-secondary);">${rm.bio}</p>
        </div>
    `).join('');

    renderRoadmap(streamKey);
    renderTimeTable(streamKey);

    // Render Detailed Report
    const reportContainer = document.getElementById('detailed-report-container');
    if (reportContainer) {
        reportContainer.innerHTML = `
            <h2 class="text-center mb-4">Detailed Career Report 📊</h2>
            <div class="card mb-4" style="border-left: 4px solid var(--secondary);">
                <h3>Recommended Path: ${stream.title}</h3>
                <p class="mt-4"><strong>Best Subjects to Choose:</strong> ${stream.subjects.join(', ')}</p>
                <p class="mt-2"><strong>Required Percentage (Cutoff):</strong> ${stream.cutoff}</p>
                <p class="mt-2"><strong>Potential Jobs:</strong> ${stream.jobs.join(', ')}</p>
            </div>

            <div class="card mb-4">
                <h3>💡 Hobby Improvement Tips</h3>
                <ul>
                    ${stream.hobbyTips.map(tip => `<li style="margin: 10px 0;">${tip}</li>`).join('')}
                </ul>
            </div>
        `;
    }
}

function renderRoadmap(streamKey) {
    const roadmapContainer = document.getElementById('roadmap-timeline');
    if (!roadmapContainer) return;

    // Use growthPlans if available, else fallback
    const steps = careerData.growthPlans[streamKey] || [];

    roadmapContainer.innerHTML = steps.map((step, index) => `
        <div class="timeline-item ${index % 2 === 0 ? 'left' : 'right'}">
            <div class="timeline-content">
                <h3>${step.age}</h3>
                <p>${step.focus}</p>
            </div>
        </div>
    `).join('');
}

function renderTimeTable(streamKey) {
    const container = document.getElementById('timetable-container');
    if (!container) return;

    const timetable = careerData.streams[streamKey].timetable;
    container.innerHTML = `
        <h3 class="mb-4 text-center">Sample Daily Schedule</h3>
        <div class="card">
            ${timetable.map(slot => `
                <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
                    <span style="color: var(--primary); font-weight: bold;">${slot.time}</span>
                    <span>${slot.activity}</span>
                </div>
            `).join('')}
        </div>
    `;
}

// --- Explorer Logic ---

function loadExplorer() {
    const list = document.getElementById('stream-list');
    if (!list) return;

    list.innerHTML = Object.entries(careerData.streams).map(([key, data]) => `
        <div class="card" onclick="showStreamDetail('${key}')" style="cursor: pointer;">
            <h3>${data.title}</h3>
            <p>${data.description.substring(0, 60)}...</p>
        </div>
    `).join('');
}

function showStreamDetail(key) {
    const data = careerData.streams[key];
    const detailDiv = document.getElementById('stream-detail');

    detailDiv.innerHTML = `
        <div class="card" style="border-color: var(--primary);">
            <h2>${data.title}</h2>
            <p class="mb-4">${data.description}</p>
            <h4>Key Subjects:</h4>
            <div class="mb-4">
                ${data.subjects.map(s => `<span class="stream-badge">${s}</span>`).join(' ')}
            </div>
            <button onclick="document.getElementById('stream-detail').innerHTML = ''" class="btn btn-outline">Close</button>
        </div>
    `;
    detailDiv.scrollIntoView({ behavior: 'smooth' });
}

// --- NEW FEATURES LOGIC ---

// Parent Dashboard
function loadParentDashboard() {
    const container = document.getElementById('parent-content');
    if (!container) return;

    // Auth check removed
    /* if (!state.currentUser) {
        container.innerHTML = `<div class="card text-center"><p>Please login to view reports.</p><a href="auth.html" class="btn btn-primary mt-4">Login</a></div>`;
        return;
    } */


    const history = state.currentUser.history;
    if (!history || history.length === 0) {
        container.innerHTML = `<div class="card text-center"><p>No quiz data found. Please ask your child to take the quiz first.</p></div>`;
        return;
    }

    const latest = history[history.length - 1];
    const stream = careerData.streams[latest.result];
    const traits = stream.traits;

    container.innerHTML = `
        <div class="card-grid">
            <div class="stat-card">
                <h3>Recommended Stream</h3>
                <div class="stat-number">${stream.title}</div>
            </div>
            <div class="stat-card">
                <h3>Quiz Score</h3>
                <div class="stat-number">${Math.max(latest.scores.science, latest.scores.commerce, latest.scores.arts)}</div>
            </div>
        </div>

        <div class="card mt-4">
            <h3>Personality Development Analysis</h3>
            <p class="mb-4">Based on the quiz results, your child exhibits the following traits:</p>
            <div>
                ${traits.map(t => `<span class="trait-tag">${t}</span>`).join('')}
            </div>
            <div class="mt-4">
                <h4>Strengths</h4>
                <p>Strong aptitude for ${latest.result === 'science' ? 'Logic & Analysis' : latest.result === 'commerce' ? 'Numbers & Strategy' : 'Creativity & Expression'}.</p>
            </div>
        </div>
    `;
}

// Profile Page
function loadProfile() {
    const container = document.getElementById('profile-content');
    if (!container) return;

    // Auth check removed
    /* if (!state.currentUser) {
        container.innerHTML = `<div class="card text-center"><p>Please login to view your profile.</p><a href="auth.html" class="btn btn-primary mt-4">Login</a></div>`;
        return;
    } */


    const history = state.currentUser.history || [];
    const quizCount = history.length;

    // Determine Badges
    const badges = [
        { name: "Newbie", icon: "🌱", unlocked: true },
        { name: "Quiz Master", icon: "🎓", unlocked: quizCount >= 3 },
        { name: "Explorer", icon: "🧭", unlocked: quizCount >= 1 },
        { name: "Pro Planner", icon: "📅", unlocked: quizCount >= 5 }
    ];

    // Get latest result for detailed report
    let reportHtml = '';
    if (history.length > 0) {
        const latest = history[history.length - 1];
        const stream = careerData.streams[latest.result];
        const growth = careerData.growthPlans[latest.result];

        reportHtml = `
            <h2 class="mb-4 mt-4">Detailed Career Report 📊</h2>
            <div class="card mb-4" style="border-left: 4px solid var(--secondary);">
                <h3>Recommended Path: ${stream.title}</h3>
                <p class="mt-4"><strong>Best Subjects to Choose:</strong> ${stream.subjects.join(', ')}</p>
                <p class="mt-2"><strong>Required Percentage (Cutoff):</strong> ${stream.cutoff}</p>
                <p class="mt-2"><strong>Potential Jobs:</strong> ${stream.jobs.join(', ')}</p>
            </div>

            <div class="card mb-4">
                <h3>💡 Hobby Improvement Tips</h3>
                <ul>
                    ${stream.hobbyTips.map(tip => `<li style="margin: 10px 0;">${tip}</li>`).join('')}
                </ul>
            </div>

            <h2 class="mb-4">Your Growth Plan (Age 15-25) 🚀</h2>
            <div class="timeline">
                ${growth.map((step, index) => `
                    <div class="timeline-item ${index % 2 === 0 ? 'left' : 'right'}">
                        <div class="timeline-content">
                            <h3>${step.age}</h3>
                            <p>${step.focus}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    container.innerHTML = `
        <div class="profile-header">
            <div class="profile-avatar">${state.currentUser.name.charAt(0).toUpperCase()}</div>
            <div>
                <h1>${state.currentUser.name}</h1>
                <p style="color: var(--text-secondary);">${state.currentUser.email}</p>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">${state.currentUser.phone || ''}</p>
            </div>
        </div>

        ${reportHtml}

        <h2 class="mb-4">Your Achievements</h2>
        <div class="badge-grid">
            ${badges.map(b => `
                <div class="badge-card ${b.unlocked ? 'unlocked' : ''}">
                    <span class="badge-icon">${b.icon}</span>
                    <h4>${b.name}</h4>
                    ${!b.unlocked ? '<p style="font-size:0.8rem;">Locked</p>' : ''}
                </div>
            `).join('')}
        </div>

        <h2 class="mb-4">Activity History</h2>
        ${history.length === 0 ? '<p>No history yet.</p>' : `
            <ul class="history-list">
                ${history.map(h => `
                    <li class="history-item">
                        <span>${new Date(h.date).toLocaleDateString()}</span>
                        <strong>${h.result.toUpperCase()}</strong>
                    </li>
                `).join('')}
            </ul>
        `}
    `;
}

// Myth Busters
function loadMyths() {
    const grid = document.getElementById('myths-grid');
    if (!grid) return;

    grid.innerHTML = careerData.myths.map(m => `
        <div class="flip-card" onclick="this.classList.toggle('flipped')">
            <div class="flip-card-inner">
                <div class="flip-card-front">
                    <h3>MYTH ❌</h3>
                    <p>${m.myth}</p>
                    <p style="font-size: 0.8rem; margin-top: 10px; color: var(--text-secondary);">(Click to reveal truth)</p>
                </div>
                <div class="flip-card-back">
                    <h3>FACT ✅</h3>
                    <p>${m.fact}</p>
                </div>
            </div>
        </div>
    `).join('');
}

// Games & Hobbies
function loadGames() {
    const hobbyTags = document.getElementById('hobby-tags');
    if (hobbyTags) {
        hobbyTags.innerHTML = careerData.hobbies.map(h => `
            <span class="hobby-tag" onclick="showHobbyCareers('${h.name}')">${h.name}</span>
        `).join('');
    }
}

function showHobbyCareers(hobbyName) {
    const hobby = careerData.hobbies.find(h => h.name === hobbyName);
    const resultDiv = document.getElementById('hobby-results');

    document.querySelectorAll('.hobby-tag').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');

    resultDiv.classList.remove('hidden');
    resultDiv.innerHTML = `
        <h3>Careers for "${hobbyName}" Lovers</h3>
        <div class="mt-4">
            ${hobby.careers.map(c => `<span class="stream-badge">${c}</span>`).join(' ')}
        </div>
    `;
}

function startGame(type) {
    const gameArea = document.getElementById('game-area');
    const questions = careerData.miniGames[type];
    state.currentGame = { type, questions, index: 0, score: 0 };

    gameArea.classList.remove('hidden');
    renderGameQuestion();
    gameArea.scrollIntoView({ behavior: 'smooth' });
}

function renderGameQuestion() {
    const gameArea = document.getElementById('game-area');
    const q = state.currentGame.questions[state.currentGame.index];

    gameArea.innerHTML = `
        <div class="game-container">
            <div style="display:flex; justify-content:space-between; margin-bottom: 20px;">
                <span>Question ${state.currentGame.index + 1}/${state.currentGame.questions.length}</span>
                <span>Score: ${state.currentGame.score}</span>
            </div>
            <h3>${q.q}</h3>
            <div class="mt-4">
                ${q.a.map((opt, i) => `
                    <button class="game-option" onclick="checkGameAnswer(${i})">${opt}</button>
                `).join('')}
            </div>
        </div>
    `;
}

function checkGameAnswer(selectedIndex) {
    const q = state.currentGame.questions[state.currentGame.index];
    const options = document.querySelectorAll('.game-option');

    if (selectedIndex === q.correct) {
        options[selectedIndex].classList.add('correct');
        state.currentGame.score++;
        showToast('Correct! 🎉', 'success');
    } else {
        options[selectedIndex].classList.add('wrong');
        options[q.correct].classList.add('correct');
        showToast('Oops! Wrong answer.', 'error');
    }

    setTimeout(() => {
        state.currentGame.index++;
        if (state.currentGame.index < state.currentGame.questions.length) {
            renderGameQuestion();
        } else {
            endGame();
        }
    }, 1500);
}

function endGame() {
    const gameArea = document.getElementById('game-area');
    gameArea.innerHTML = `
        <div class="game-container text-center">
            <h2>Game Over! 🎮</h2>
            <p class="mb-4">You scored ${state.currentGame.score} out of ${state.currentGame.questions.length}</p>
            <button onclick="document.getElementById('game-area').classList.add('hidden')" class="btn btn-primary">Close</button>
        </div>
    `;
}

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    updateNav();

    // Page specific init
    if (window.location.pathname.includes('quiz.html')) {
        startQuiz();
    } else if (window.location.pathname.includes('results.html')) {
        loadResults();
    } else if (window.location.pathname.includes('explore.html')) {
        loadExplorer();
    } else if (window.location.pathname.includes('parent.html')) {
        loadParentDashboard();
    } else if (window.location.pathname.includes('myths.html')) {
        loadMyths();
    } else if (window.location.pathname.includes('games.html')) {
        loadGames();
    } else if (window.location.pathname.includes('profile.html')) {
        loadProfile();
    }

    // Auth Form Listeners
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = e.target.querySelector('input[type="email"]').value;
            const pass = e.target.querySelector('input[type="password"]').value;
            login(email, pass);
        });
    }

    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = e.target.querySelector('input[type="text"]').value;
            const email = e.target.querySelector('input[type="email"]').value;
            const phone = e.target.querySelector('input[type="tel"]').value;
            const pass = e.target.querySelector('input[type="password"]').value;
            signup(name, email, phone, pass);
        });
    }

    // Chat Widget Init
    if (state.currentUser) {
        const chatWidget = document.createElement('div');
        chatWidget.className = 'chat-widget';
        chatWidget.innerHTML = `
            <button class="chat-btn" onclick="toggleChat()">💬</button>
            <div class="chat-window closed" id="chat-window">
                <div class="chat-header">
                    <span>Career AI Assistant</span>
                    <span onclick="toggleChat()" style="cursor:pointer;">&times;</span>
                </div>
                <div class="chat-messages" id="chat-messages">
                    <div class="message bot">Hello ${state.currentUser.name}! I'm here to help. Ask me about notes, bootcamps, or streams!</div>
                </div>
                <div class="chat-input-area">
                    <input type="text" id="chat-input" placeholder="Type a message...">
                    <button onclick="sendChatMessage()" class="btn btn-primary" style="padding: 5px 15px;">Send</button>
                </div>
            </div>
        `;
        document.body.appendChild(chatWidget);

        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') sendChatMessage();
            });
        }
    }
});

// Resources Logic
function loadResources() {
    const bootcampsGrid = document.getElementById('bootcamps-grid');
    const youtubeGrid = document.getElementById('youtube-grid');
    const notesList = document.getElementById('notes-list');

    if (bootcampsGrid) {
        bootcampsGrid.innerHTML = careerData.resources.bootcamps.map(b => `
            <div class="resource-card">
                <span class="resource-tag">${b.duration}</span>
                <h3>${b.title}</h3>
                <p style="color: var(--text-secondary); margin-bottom: 15px; flex-grow: 1;">${b.description}</p>
                <p style="font-size: 0.9rem; margin-bottom: 15px;"><strong>Provider:</strong> ${b.provider}</p>
                <a href="${b.link}" class="btn btn-outline" style="text-align: center;">View Details</a>
            </div>
        `).join('');
    }

    if (youtubeGrid) {
        youtubeGrid.innerHTML = careerData.resources.youtube.map(y => `
            <div class="resource-card">
                <span class="resource-tag" style="background: rgba(255,0,0,0.1); color: #ff4444;">${y.category}</span>
                <h3>${y.name}</h3>
                <p style="color: var(--text-secondary); margin-bottom: 15px; flex-grow: 1;">${y.desc}</p>
                <a href="${y.link}" target="_blank" class="btn btn-primary" style="text-align: center; background: #ff0000;">Watch Now</a>
            </div>
        `).join('');
    }

    if (notesList) {
        notesList.innerHTML = careerData.resources.notes.map(n => `
            <li class="download-item">
                <div>
                    <strong>${n.subject}</strong>
                    <span style="color: var(--text-secondary); font-size: 0.8rem; margin-left: 10px;">${n.size}</span>
                </div>
                <a href="${n.link}" class="download-btn">Download ⬇️</a>
            </li>
        `).join('');
    }
}

// Update Bot Responses
Object.assign(botResponses, {
    'notes': "You can download study notes for Class 10 subjects in the 'Resources' section!",
    'bootcamp': "We have listed some great vocational bootcamps for coding, design, and robotics in the 'Resources' tab.",
    'syllabus': "The syllabus varies by stream. Check the 'Explore' page for detailed subject lists.",
    'help': "I can help you with stream choices, finding notes, or understanding the website features.",
    'profile': "Your profile shows your quiz history, badges, and a personalized growth plan."
});

// Hook into init
const originalInit = window.onload; // Not used, using DOMContentLoaded
// Add to the existing DOMContentLoaded listener by checking path
if (window.location.pathname.includes('resources.html')) {
    document.addEventListener('DOMContentLoaded', loadResources);
}
