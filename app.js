// Task Manager Application - Modern UI with Calendar, Notepad, Dark Mode

// Elements
const taskList = document.getElementById('task-list');
const addTaskBtn = document.getElementById('add-task-btn');
const addTaskModal = document.getElementById('add-task-modal');
const addTaskForm = document.getElementById('add-task-form');
const addCategoryBtn = document.getElementById('add-category-btn');
const addCategoryModal = document.getElementById('add-category-modal');
const addCategoryForm = document.getElementById('add-category-form');
const loginBtn = document.getElementById('login-btn');
const loginModal = document.getElementById('login-modal');
const loginForm = document.getElementById('login-form');
const registerLink = document.getElementById('register-link');
const registerModal = document.getElementById('register-modal');
const registerForm = document.getElementById('register-form');
const categoryList = document.querySelector('.category-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const sortSelect = document.getElementById('sort-select');
const closeBtns = document.querySelectorAll('.close-btn');
const tabBtns = document.querySelectorAll('.tab-btn');
const tasksView = document.getElementById('tasks-view');
const calendarView = document.getElementById('calendar-view');
const notepadView = document.getElementById('notepad-view');
const themeToggleInput = document.getElementById('theme-toggle');

// Toolbar elements
const searchInput = document.getElementById('search-input');
const progressText = document.getElementById('progress-text');
const progressFill = document.getElementById('progress-fill');

// Assistant removed

// Calendar elements
const calendarTitle = document.getElementById('calendar-title');
const calendarGrid = document.getElementById('calendar-grid');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');

// Notepad elements
const notepadText = document.getElementById('notepad-text');
const notepadStatus = document.getElementById('notepad-status');
const clearNotepadBtn = document.getElementById('clear-notepad');

// Popover elements
const definitionPopover = document.getElementById('definition-popover');
const popoverText = document.getElementById('popover-text');
const popoverClose = document.getElementById('close-popover');

// State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let categories = JSON.parse(localStorage.getItem('categories')) || ['work', 'personal', 'shopping', 'other'];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let currentFilter = 'all';
let currentCategory = 'all';
let currentSort = 'date-desc';
let searchQuery = '';
let calendarMonth; // 0-11
let calendarYear;  // full year

// Theme
function getInitialTheme() {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
}
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggleInput.checked = theme === 'dark';
    localStorage.setItem('theme', theme);
}

// Init
function init() {
    applyTheme(getInitialTheme());
    updateLoginButton();
    renderCategories();
    renderTasks();
    initCalendar();
    renderCalendar();
    initNotepad();
}

// Event Listeners
addTaskBtn.addEventListener('click', () => { addTaskModal.style.display = 'flex'; });
addTaskForm.addEventListener('submit', (e) => { e.preventDefault(); addTask(); });
addCategoryBtn.addEventListener('click', () => { addCategoryModal.style.display = 'flex'; });
addCategoryForm.addEventListener('submit', (e) => { e.preventDefault(); addCategory(); });

loginBtn.addEventListener('click', () => { currentUser ? logout() : loginModal.style.display = 'flex'; });
loginForm.addEventListener('submit', (e) => { e.preventDefault(); login(); });
registerLink.addEventListener('click', (e) => { e.preventDefault(); loginModal.style.display = 'none'; registerModal.style.display = 'flex'; });
registerForm.addEventListener('submit', (e) => { e.preventDefault(); register(); });

categoryList.addEventListener('click', (e) => {
    if (e.target.tagName === 'LI') {
        currentCategory = e.target.dataset.category;
        document.querySelectorAll('.category-list li').forEach(li => li.classList.remove('active'));
        e.target.classList.add('active');
        renderTasks();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderTasks();
    });
});

sortSelect.addEventListener('change', () => { currentSort = sortSelect.value; renderTasks(); });
closeBtns.forEach(btn => { btn.addEventListener('click', () => { btn.closest('.modal').style.display = 'none'; }); });
window.addEventListener('click', (e) => { if (e.target.classList.contains('modal')) e.target.style.display = 'none'; });

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
        const view = btn.dataset.view;
        tasksView.classList.toggle('hidden', view !== 'tasks');
        calendarView.classList.toggle('hidden', view !== 'calendar');
        notepadView.classList.toggle('hidden', view !== 'notepad');
    });
});

themeToggleInput.addEventListener('change', () => {
    applyTheme(themeToggleInput.checked ? 'dark' : 'light');
});

popoverClose.addEventListener('click', () => { hideDefinitionPopover(); });
definitionPopover.addEventListener('click', (e) => { if (e.target === definitionPopover) hideDefinitionPopover(); });

// Search
if (searchInput) {
    searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        renderTasks();
    });
}

// Assistant removed

// Tasks
function addTask() {
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-description').value.trim();
    const category = document.getElementById('task-category').value;
    const priority = document.getElementById('task-priority').value;
    const dueDate = document.getElementById('task-due-date').value;
    const important = document.getElementById('task-important').checked;
    const definition = document.getElementById('task-definition').value.trim();

    if (!title) return;

    const newTask = {
        id: Date.now(), title, description, category, priority, dueDate,
        important, definition, completed: false, createdAt: new Date().toISOString(),
        userId: currentUser ? currentUser.id : null
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    addTaskForm.reset();
    addTaskModal.style.display = 'none';
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    // Pre-fill form
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-description').value = task.description || '';
    document.getElementById('task-category').value = task.category;
    document.getElementById('task-priority').value = task.priority;
    document.getElementById('task-due-date').value = task.dueDate || '';
    document.getElementById('task-important').checked = !!task.important;
    document.getElementById('task-definition').value = task.definition || '';

    // Remove old before saving edited
    tasks = tasks.filter(t => t.id !== id);
    addTaskModal.style.display = 'flex';
}

function deleteTask(id) { tasks = tasks.filter(t => t.id !== id); saveTasks(); renderTasks(); renderCalendar(); }
function toggleTaskCompletion(id) { const t = tasks.find(t => t.id === id); if (t) { t.completed = !t.completed; saveTasks(); renderTasks(); renderCalendar(); } }
function saveTasks() { localStorage.setItem('tasks', JSON.stringify(tasks)); }

function renderTasks() {
    let filtered = tasks;
    if (currentUser) filtered = filtered.filter(t => t.userId === currentUser.id);
    if (currentCategory !== 'all') filtered = filtered.filter(t => t.category === currentCategory);
    if (currentFilter === 'active') filtered = filtered.filter(t => !t.completed);
    if (currentFilter === 'completed') filtered = filtered.filter(t => t.completed);
    if (searchQuery) filtered = filtered.filter(t =>
        (t.title && t.title.toLowerCase().includes(searchQuery)) ||
        (t.description && t.description.toLowerCase().includes(searchQuery))
    );
    filtered = sortTasks(filtered, currentSort);

    taskList.innerHTML = '';
    if (filtered.length === 0) { taskList.innerHTML = '<div class="no-tasks">No tasks found</div>'; return; }

    filtered.forEach(task => {
        const el = document.createElement('div');
        el.className = 'task-item' + (task.completed ? ' completed' : '');
        const formattedDue = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '';
        el.innerHTML = `
            <div class="task-content">
                <div class="task-title">${task.important ? '<i class="fa-solid fa-star important" title="Important"></i>' : ''}${escapeHtml(task.title)}</div>
                ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                <div class="task-meta">
                    <span class="task-category">${escapeHtml(task.category)}</span>
                    <span class="task-priority ${task.priority}">${task.priority}</span>
                    ${task.dueDate ? `<span class="task-due-date"><i class="fa-solid fa-calendar"></i> ${formattedDue}</span>` : ''}
                    ${task.definition ? `<button class="icon-btn definition-btn" title="View Definition"><i class="fa-solid fa-circle-info"></i></button>` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="complete-btn" title="Toggle Completion"><i class="fa-solid ${task.completed ? 'fa-times-circle' : 'fa-check-circle'}"></i></button>
                <button class="edit-btn" title="Edit Task"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="delete-btn" title="Delete Task"><i class="fa-solid fa-trash"></i></button>
            </div>`;

        el.querySelector('.complete-btn').addEventListener('click', () => toggleTaskCompletion(task.id));
        el.querySelector('.edit-btn').addEventListener('click', () => editTask(task.id));
        el.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
        const defBtn = el.querySelector('.definition-btn');
        if (defBtn) defBtn.addEventListener('click', () => showDefinitionPopover(task.definition));
        taskList.appendChild(el);
    });

    updateProgress(filtered);
}

function sortTasks(list, sortBy) {
    return [...list].sort((a, b) => {
        switch (sortBy) {
            case 'date-asc': return new Date(a.createdAt) - new Date(b.createdAt);
            case 'date-desc': return new Date(b.createdAt) - new Date(a.createdAt);
            case 'priority': {
                const order = { high: 0, medium: 1, low: 2 }; return order[a.priority] - order[b.priority];
            }
            case 'due-date': {
                if (!a.dueDate) return 1; if (!b.dueDate) return -1; return new Date(a.dueDate) - new Date(b.dueDate);
            }
            default: return 0;
        }
    });
}

// Categories
function addCategory() {
    const name = document.getElementById('category-name').value.trim().toLowerCase();
    if (name && !categories.includes(name)) {
        categories.push(name); saveCategories(); renderCategories();
        const option = document.createElement('option'); option.value = name; option.textContent = capitalize(name);
        document.getElementById('task-category').appendChild(option);
        addCategoryForm.reset(); addCategoryModal.style.display = 'none';
    }
}
function saveCategories() { localStorage.setItem('categories', JSON.stringify(categories)); }
function renderCategories() {
    categoryList.innerHTML = `<li class="active" data-category="all">All Tasks</li>`;
    categories.forEach(cat => { const li = document.createElement('li'); li.textContent = capitalize(cat); li.dataset.category = cat; categoryList.appendChild(li); });
    const select = document.getElementById('task-category'); select.innerHTML = '';
    categories.forEach(cat => { const opt = document.createElement('option'); opt.value = cat; opt.textContent = capitalize(cat); select.appendChild(opt); });
}

// Auth (demo localStorage only)
function register() {
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm-password').value;
    if (password !== confirm) return alert('Passwords do not match');
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.some(u => u.username === username)) return alert('Username already exists');
    if (users.some(u => u.email === email)) return alert('Email already exists');
    const user = { id: Date.now(), username, email, password };
    users.push(user); localStorage.setItem('users', JSON.stringify(users));
    alert('Registration successful! Please login.'); registerModal.style.display = 'none'; loginModal.style.display = 'flex';
}
function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) return alert('Invalid username or password');
    const { password: _, ...lite } = user; currentUser = lite; localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateLoginButton(); loginModal.style.display = 'none'; renderTasks(); renderCalendar();
}
function logout() { currentUser = null; localStorage.removeItem('currentUser'); updateLoginButton(); renderTasks(); renderCalendar(); }
function updateLoginButton() { loginBtn.textContent = currentUser ? `Logout (${currentUser.username})` : 'Login'; }

// Calendar
function initCalendar() {
    const today = new Date(); calendarMonth = today.getMonth(); calendarYear = today.getFullYear();
    prevMonthBtn.addEventListener('click', () => { changeMonth(-1); });
    nextMonthBtn.addEventListener('click', () => { changeMonth(1); });
}
function changeMonth(delta) {
    calendarMonth += delta; if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; } else if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
    renderCalendar();
}
function renderCalendar() {
    if (!calendarGrid) return; // Safety if element missing
    const date = new Date(calendarYear, calendarMonth, 1);
    const monthName = date.toLocaleString(undefined, { month: 'long' });
    calendarTitle.textContent = `${monthName} ${calendarYear}`;

    const startDay = date.getDay();
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const today = new Date(); today.setHours(0,0,0,0);

    calendarGrid.innerHTML = '';
    for (let i = 0; i < startDay; i++) {
        const empty = document.createElement('div'); empty.className = 'calendar-day empty'; calendarGrid.appendChild(empty);
    }
    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('div'); cell.className = 'calendar-day';
        const cellDate = new Date(calendarYear, calendarMonth, d); const iso = cellDate.toISOString().slice(0,10);
        if (cellDate.getTime() === today.getTime()) cell.classList.add('today');
        cell.innerHTML = `<div class="date">${d}</div>`;
        const dayTasks = tasks.filter(t => t.dueDate === iso && (!currentUser || t.userId === currentUser.id));
        if (dayTasks.length) {
            const dot = document.createElement('span'); dot.className = 'task-dot'; cell.appendChild(dot);
            cell.title = `${dayTasks.length} task(s) due`;
        }
        cell.addEventListener('click', () => {
            // Prefill add task modal with selected date
            addTaskModal.style.display = 'flex';
            const input = document.getElementById('task-due-date'); input.value = iso;
        });
        calendarGrid.appendChild(cell);
    }
}

// Notepad
function notepadKey() { return currentUser ? `notepad_${currentUser.id}` : 'notepad_global'; }
function initNotepad() {
    const saved = localStorage.getItem(notepadKey()) || '';
    notepadText.value = saved; notepadStatus.textContent = 'Saved';
    let timer; const save = () => { localStorage.setItem(notepadKey(), notepadText.value); notepadStatus.textContent = 'Saved'; };
    notepadText.addEventListener('input', () => { notepadStatus.textContent = 'Saving...'; clearTimeout(timer); timer = setTimeout(save, 450); });
    clearNotepadBtn.addEventListener('click', () => { if (confirm('Clear notepad?')) { notepadText.value = ''; localStorage.setItem(notepadKey(), ''); notepadStatus.textContent = 'Saved'; } });
}

// Popover definitions
function showDefinitionPopover(text) { popoverText.textContent = text; definitionPopover.classList.remove('hidden'); definitionPopover.classList.add('show'); }
function hideDefinitionPopover() { definitionPopover.classList.remove('show'); definitionPopover.classList.add('hidden'); }

// Progress
function updateProgress(list) {
    if (!progressText || !progressFill) return;
    const total = list.length;
    const completed = list.filter(t => t.completed).length;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressText.textContent = `${pct}% complete`;
    progressFill.style.width = `${pct}%`;
}

// Assistant helpers
function handleChatSend() {
    const text = chatInput.value.trim();
    if (!text) return;
    appendChatMessage('user', text);
    chatInput.value = '';
    simulateAIResponse('freeform', text);
}

function appendChatMessage(role, text) {
    const msg = document.createElement('div');
    msg.className = `chat-message ${role}`;
    msg.innerHTML = `<div class="bubble">${escapeHtml(text)}</div>`;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatPromptText(type) {
    switch (type) {
        case 'suggest': return 'Can you suggest some task ideas?';
        case 'tips': return 'Share some productivity tips.';
        case 'summary': return 'Summarize my current tasks.';
        case 'prioritize': return 'Help me prioritize my tasks smartly.';
        default: return 'Help me be more productive.';
    }
}

function simulateAIResponse(type, userText = '') {
    // Simulated delay for realism
    appendChatThinking();
    setTimeout(() => {
        removeChatThinking();
        let response = '';
        const userTasks = currentUser ? tasks.filter(t => t.userId === currentUser.id) : tasks;
        const active = userTasks.filter(t => !t.completed);
        const completed = userTasks.filter(t => t.completed);
        const byPriority = [...active].sort((a,b) => ({high:0,medium:1,low:2}[a.priority] - ({high:0,medium:1,low:2}[b.priority])));
        const soonest = [...active].filter(t => !!t.dueDate).sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));

        if (type === 'suggest') {
            response = `Here are a few ideas:\n- Inbox Zero session (15 min)\n- Plan week: outline top 3 outcomes\n- Tidy workspace (10 min)\n- Learn micro-skill related to ${currentCategory !== 'all' ? currentCategory : 'your goals'}\n- Review and schedule 2 deferred tasks`;
        } else if (type === 'tips') {
            response = `Tips that work:\n- Timebox tasks (25–50 min)\n- Start with one high-impact item\n- Write clear definitions for important tasks\n- Batch similar tasks\n- Keep a short daily note in Notepad`;
        } else if (type === 'summary') {
            response = `You have ${userTasks.length} tasks: ${active.length} active, ${completed.length} completed. ` +
                       `${soonest.length ? `Next due: "${soonest[0].title}" on ${new Date(soonest[0].dueDate).toLocaleDateString()}. ` : ''}` +
                       `${byPriority.length ? `Top priority: "${byPriority[0].title}" (${byPriority[0].priority}).` : 'No active tasks.'}`;
        } else if (type === 'prioritize') {
            const top = byPriority.slice(0,3).map(t => `• ${t.title} (${t.priority}${t.dueDate ? `, due ${new Date(t.dueDate).toLocaleDateString()}` : ''})`).join('\n');
            response = top ? `Focus next on:\n${top}` : 'No active tasks to prioritize.';
        } else {
            response = generateFreeformResponse(userText, active, completed);
        }

        appendChatMessage('assistant', response);
    }, 600);
}

function appendChatThinking() {
    if (!chatMessages) return;
    const thinking = document.createElement('div');
    thinking.className = 'chat-message assistant thinking';
    thinking.innerHTML = '<div class="bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>';
    thinking.dataset.thinking = 'true';
    chatMessages.appendChild(thinking);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeChatThinking() {
    if (!chatMessages) return;
    const el = chatMessages.querySelector('[data-thinking="true"]');
    if (el) el.remove();
}

function generateFreeformResponse(text, active, completed) {
    const lc = text.toLowerCase();
    if (lc.includes('idea')) {
        return 'Try a 30-minute brainstorming session and capture ideas in Notepad.';
    }
    if (lc.includes('priorit') || lc.includes('focus')) {
        const byPriority = [...active].sort((a,b) => ({high:0,medium:1,low:2}[a.priority]) - ({high:0,medium:1,low:2}[b.priority]));
        const first = byPriority[0];
        return first ? `Start with "${first.title}" (${first.priority}). Then batch 2 quick wins.` : 'No active items yet — add one high-impact task.';
    }
    if (lc.includes('summary') || lc.includes('overview')) {
        return `Active: ${active.length}. Completed: ${completed.length}. Keep momentum!`;
    }
    return 'Got it. I can suggest ideas, tips, summaries, or prioritization — try the quick prompts above.';
}

// Utils
function escapeHtml(str) { return str.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// Boot
init();