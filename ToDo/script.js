// Focus Mode State
const focusState = {
  timer: null,
  timeLeft: 25 * 60,
  isRunning: false,
  isFocus: true,
  focusDuration: 25,
  breakDuration: 5,
  sessionsCompleted: 0,
  totalFocusTime: 0
};

// Focus Mode Functions
function updateTimerDisplay() {
  const minutes = Math.floor(focusState.timeLeft / 60);
  const seconds = focusState.timeLeft % 60;
  document.getElementById('time').textContent = 
    `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
  if (focusState.timer) clearInterval(focusState.timer);
  
  focusState.isRunning = true;
  focusState.timer = setInterval(() => {
    focusState.timeLeft--;
    updateTimerDisplay();
    
    if (focusState.timeLeft <= 0) {
      clearInterval(focusState.timer);
      if (!state.isMuted) sounds.focusStart.play();
      
      if (focusState.isFocus) {
        focusState.sessionsCompleted++;
        focusState.totalFocusTime += focusState.focusDuration;
        focusState.isFocus = false;
        focusState.timeLeft = focusState.breakDuration * 60;
        showNotification('Focus session complete! Take a break.', 'success');
      } else {
        focusState.isFocus = true;
        focusState.timeLeft = focusState.focusDuration * 60;
        showNotification('Break over! Ready for another focus session?', 'info');
      }
      
      updateStats();
      startTimer();
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(focusState.timer);
  focusState.isRunning = false;
  focusState.timeLeft = focusState.isFocus ? 
    focusState.focusDuration * 60 : 
    focusState.breakDuration * 60;
  updateTimerDisplay();
}

function updateFocusStats() {
  document.getElementById('sessions-completed').textContent = focusState.sessionsCompleted;
  document.getElementById('total-focus-time').textContent = focusState.totalFocusTime;
}

// Initialize Focus Mode
function initFocusMode() {
  updateTimerDisplay();
  updateFocusStats();
  
  // Event listeners
  document.getElementById('start-timer').addEventListener('click', () => {
    if (focusState.isRunning) {
      clearInterval(focusState.timer);
      focusState.isRunning = false;
      document.getElementById('start-timer').innerHTML = '<i class="fas fa-play"></i>';
    } else {
      startTimer();
      document.getElementById('start-timer').innerHTML = '<i class="fas fa-pause"></i>';
    }
  });

  document.getElementById('reset-timer').addEventListener('click', resetTimer);

  document.getElementById('focus-duration').addEventListener('input', (e) => {
    focusState.focusDuration = Number(e.target.value);
    document.getElementById('focus-value').textContent = e.target.value;
    if (!focusState.isRunning) {
      focusState.timeLeft = focusState.isFocus ? 
        focusState.focusDuration * 60 : 
        focusState.breakDuration * 60;
      updateTimerDisplay();
    }
  });

  document.getElementById('break-duration').addEventListener('input', (e) => {
    focusState.breakDuration = Number(e.target.value);
    document.getElementById('break-value').textContent = e.target.value;
    if (!focusState.isRunning && !focusState.isFocus) {
      focusState.timeLeft = focusState.breakDuration * 60;
      updateTimerDisplay();
    }
  });
}
// Habit Tracker State
const habitState = {
  habits: JSON.parse(localStorage.getItem('habits')) || [],
  currentMonth: new Date().getMonth(),
  currentYear: new Date().getFullYear()
};

// Habit Functions
function renderHabits() {
  const habitsList = document.getElementById('habits-list');
  habitsList.innerHTML = '';

  if (habitState.habits.length === 0) {
    document.querySelector('.habits-container .empty-state').style.display = 'block';
    return;
  }

  document.querySelector('.habits-container .empty-state').style.display = 'none';

  habitState.habits.forEach(habit => {
    const habitEl = document.createElement('div');
    habitEl.className = 'habit-item';
    habitEl.innerHTML = `
      <div class="habit-info">
        <div class="habit-name">${habit.name}</div>
        <div class="habit-streak">${habit.streak} day streak</div>
      </div>
      <div class="habit-actions">
        <button class="habit-complete" data-id="${habit.id}">
          <i class="fas fa-check"></i>
        </button>
        <button class="habit-delete" data-id="${habit.id}">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;
    habitsList.appendChild(habitEl);
  });

  renderCalendar();
}

function renderCalendar() {
  const daysInMonth = new Date(habitState.currentYear, habitState.currentMonth + 1, 0).getDate();
  const firstDay = new Date(habitState.currentYear, habitState.currentMonth, 1).getDay();
  
  document.getElementById('current-month').textContent = 
    new Date(habitState.currentYear, habitState.currentMonth).toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });

  const calendarGrid = document.getElementById('calendar-grid');
  calendarGrid.innerHTML = '';

  // Add empty cells for days before the first day of month
  for (let i = 0; i < firstDay; i++) {
    const emptyDay = document.createElement('div');
    emptyDay.className = 'calendar-day empty';
    calendarGrid.appendChild(emptyDay);
  }

  // Add days of month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    dayEl.textContent = day;
    calendarGrid.appendChild(dayEl);
  }
}

// Initialize Habit Tracker
function initHabitTracker() {
  renderHabits();
  
  // Event listeners
  document.getElementById('new-habit-btn').addEventListener('click', () => {
    // Show modal
  });

  document.getElementById('prev-month').addEventListener('click', () => {
    habitState.currentMonth--;
    if (habitState.currentMonth < 0) {
      habitState.currentMonth = 11;
      habitState.currentYear--;
    }
    renderCalendar();
  });

  document.getElementById('next-month').addEventListener('click', () => {
    habitState.currentMonth++;
    if (habitState.currentMonth > 11) {
      habitState.currentMonth = 0;
      habitState.currentYear++;
    }
    renderCalendar();
  });
}
// DOM Elements
const elements = {
  taskInput: document.getElementById('new-task'),
  addBtn: document.getElementById('add-btn'),
  taskList: document.getElementById('task-list'),
  streakCount: document.getElementById('streak-count'),
  completedCount: document.getElementById('completed-count'),
  productivityScore: document.getElementById('productivity-score'),
  muteBtn: document.getElementById('mute-btn'),
  themeBtn: document.getElementById('theme-btn'),
  aiSuggestBtn: document.getElementById('ai-suggest-btn'),
  quickAddBtn: document.getElementById('quick-add-btn'),
  searchInput: document.getElementById('search-task'),
  taskCategory: document.getElementById('task-category'),
  dueDateInput: document.getElementById('due-date'),
  taskEnergy: document.getElementById('task-energy'),
  xpProgress: document.querySelector('.xp-progress'),
  xpText: document.querySelector('.xp-text'),
  notification: document.getElementById('notification'),
  emptyState: document.querySelector('.empty-state'),
  installPrompt: document.getElementById('install-prompt'),
  installCancelBtn: document.getElementById('install-cancel-btn'),
  installConfirmBtn: document.getElementById('install-confirm-btn'),
  filterButtons: document.querySelectorAll('.filter-btn'),
  navButtons: document.querySelectorAll('.nav-btn'),
  views: document.querySelectorAll('.view')
};

// Audio Elements
const sounds = {
  complete: document.getElementById('complete-sound'),
  delete: document.getElementById('delete-sound'),
  levelup: document.getElementById('levelup-sound'),
  achievement: document.getElementById('achievement-sound'),
  focusStart: document.getElementById('focus-start-sound')
};

// App State
const state = {
  tasks: JSON.parse(localStorage.getItem('tasks')) || [],
  isMuted: localStorage.getItem('isMuted') === 'true',
  xp: parseInt(localStorage.getItem('xp')) || 0,
  level: parseInt(localStorage.getItem('level')) || 1,
  streak: parseInt(localStorage.getItem('streak')) || 0,
  lastCompletedDate: localStorage.getItem('lastCompletedDate') || null,
  currentFilter: 'all',
  currentView: 'tasks',
  theme: localStorage.getItem('theme') || 'dark',
  deferredPrompt: null,
  achievements: JSON.parse(localStorage.getItem('achievements')) || {
    firstTask: false,
    firstCompletion: false,
    threeDayStreak: false,
    levelFive: false,
    tenTasks: false,
    fiftyTasks: false
  }
};

// Initialize the app
function init() {
  // Set up particles.js background
  if (window.particlesJS) {
    particlesJS('particles-js', {
      particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: "#64f0ff" },
        shape: { type: "circle" },
        opacity: { value: 0.5, random: true },
        size: { value: 3, random: true },
        line_linked: { enable: true, distance: 150, color: "#6b66ff", opacity: 0.4, width: 1 },
        move: { enable: true, speed: 2, direction: "none", random: true, straight: false, out_mode: "out" }
      },
      interactivity: {
        detect_on: "canvas",
        events: {
          onhover: { enable: true, mode: "repulse" },
          onclick: { enable: true, mode: "push" }
        }
      }
    });
  }

  // Initialize date picker
  if (window.flatpickr) {
    flatpickr("#due-date", {
      dateFormat: "Y-m-d",
      minDate: "today",
      allowInput: true
    });
  }

  // Set initial theme
  setTheme(state.theme);

  // Set up event listeners
  setupEventListeners();

  // Load tasks
  renderTasks();

  // Update stats
  updateStats();

  // Initialize audio
  initAudio();

  // Hide loading screen
  setTimeout(() => {
    document.querySelector('.loading-screen').style.opacity = '0';
    setTimeout(() => {
      document.querySelector('.loading-screen').style.display = 'none';
    }, 300);
  }, 1000);

  // Check for PWA install prompt
  window.addEventListener('beforeinstallprompt', handleInstallPrompt);

  // Initialize Habit Tracker
  initHabitTracker();

  // Initialize Focus Mode
  initFocusMode();

  // Initialize Analytics
  initAnalytics();
// =====================
// Analytics Functions
// =====================
function initAnalytics() {
  // Load Chart.js from CDN if not already loaded
  if (typeof Chart === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    script.onload = renderCharts;
    document.head.appendChild(script);
  } else {
    renderCharts();
  }

  const periodSelect = document.getElementById('time-period');
  if (periodSelect) {
    periodSelect.addEventListener('change', renderCharts);
  }
}

function renderCharts() {
  const periodSelect = document.getElementById('time-period');
  const timePeriod = periodSelect ? periodSelect.value : 'week';
  // Get data
  const taskData = getTaskCompletionData(timePeriod);
  const habitData = getHabitConsistencyData(timePeriod);
  const focusData = getFocusSessionData(timePeriod);

  // Update summary
  const totalTasksEl = document.getElementById('total-tasks');
  const totalHabitsEl = document.getElementById('total-habits');
  const totalFocusEl = document.getElementById('total-focus');
  const prodScoreEl = document.getElementById('productivity-score');
  if (totalTasksEl) totalTasksEl.textContent = taskData.total;
  if (totalHabitsEl) totalHabitsEl.textContent = habitData.total;
  if (totalFocusEl) totalFocusEl.textContent = focusData.total;
  if (prodScoreEl) {
    prodScoreEl.textContent =
      Math.round((taskData.total * 0.4 + habitData.total * 0.3 + focusData.total * 0.3) * 10) + '%';
  }

  // Render charts
  renderTaskChart(taskData);
  renderHabitChart(habitData);
  renderFocusChart(focusData);
}

function renderTaskChart(data) {
  const chartEl = document.getElementById('tasks-chart');
  if (!chartEl) return;
  const ctx = chartEl.getContext('2d');
  if (window.taskChart) window.taskChart.destroy();
  window.taskChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Tasks Completed',
        data: data.values,
        backgroundColor: '#6b66ff',
        borderColor: '#4a45e0',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });
}

function renderHabitChart(data) {
  const chartEl = document.getElementById('habits-chart');
  if (!chartEl) return;
  const ctx = chartEl.getContext('2d');
  if (window.habitChart) window.habitChart.destroy();
  window.habitChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Habit Consistency %',
        data: data.values,
        backgroundColor: 'rgba(100, 240, 255, 0.2)',
        borderColor: '#64f0ff',
        borderWidth: 2,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true, max: 100 } }
    }
  });
}

function renderFocusChart(data) {
  const chartEl = document.getElementById('focus-chart');
  if (!chartEl) return;
  const ctx = chartEl.getContext('2d');
  if (window.focusChart) window.focusChart.destroy();
  window.focusChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Focus Time', 'Break Time'],
      datasets: [{
        data: [data.total, data.breakTotal],
        backgroundColor: ['#6b66ff', '#64f0ff'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      cutout: '70%'
    }
  });
}

// Data aggregation for analytics
function getTaskCompletionData(period) {
  // Example: aggregate completed tasks by weekday for the current week
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const values = Array(7).fill(0);
  let total = 0;
  state.tasks.forEach(task => {
    if (task.completed && task.completedAt) {
      const completedDate = new Date(task.completedAt);
      if (period === 'week') {
        // Only count tasks completed this week
        if (completedDate >= startOfWeek && completedDate <= now) {
          values[completedDate.getDay()]++;
          total++;
        }
      } else {
        // For 'month', count all in current month
        if (
          completedDate.getMonth() === now.getMonth() &&
          completedDate.getFullYear() === now.getFullYear()
        ) {
          values[completedDate.getDay()]++;
          total++;
        }
      }
    }
  });
  return { labels, values, total };
}

function getHabitConsistencyData(period) {
  // Example: mock consistency per day (replace with real logic as needed)
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const values = Array(7).fill(0);
  let total = 0;
  // For each habit, count streaks or completions per weekday
  habitState.habits.forEach(habit => {
    // For demo, just add streak to total
    total += habit.streak;
    // Optionally, you could track per-day completions
  });
  // For now, fill with mock data for visual
  for (let i = 0; i < 7; i++) {
    values[i] = habitState.habits.length ? Math.round(100 * Math.random()) : 0;
  }
  return { labels, values, total };
}

function getFocusSessionData(period) {
  // Example: focus time and break time for the period
  // For now, use totalFocusTime and sessionsCompleted
  return {
    total: focusState.totalFocusTime,
    breakTotal: focusState.sessionsCompleted * focusState.breakDuration
  };
}
}

// Initialize audio elements
function initAudio() {
  Object.values(sounds).forEach(sound => {
    sound.muted = state.isMuted;
    sound.load().catch(e => console.error('Error loading sound:', e));
  });
  elements.muteBtn.textContent = state.isMuted ? "🔇" : "🔊";
}

// Set up event listeners
function setupEventListeners() {
  // Task management
  elements.addBtn.addEventListener('click', addTask);
  elements.quickAddBtn.addEventListener('click', () => {
    elements.taskInput.focus();
  });
  elements.taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
  
  // UI interactions
  elements.muteBtn.addEventListener('click', toggleMute);
  elements.themeBtn.addEventListener('click', toggleTheme);
  elements.aiSuggestBtn.addEventListener('click', suggestAI);
  elements.searchInput.addEventListener('input', () => filterTasks(elements.searchInput.value));
  
  // Filters
  elements.filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentFilter = btn.dataset.filter;
      filterTasks(elements.searchInput.value);
    });
  });
  
  // Navigation
  elements.navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentView = btn.dataset.view;
      switchView(state.currentView);
    });
  });
  
  // PWA installation
  elements.installCancelBtn.addEventListener('click', () => {
    elements.installPrompt.classList.remove('show');
  });
  
  elements.installConfirmBtn.addEventListener('click', handleInstallConfirm);
}

// Handle install prompt
function handleInstallPrompt(e) {
  e.preventDefault();
  state.deferredPrompt = e;
  
  // Only show prompt if no tasks exist (better UX)
  if (state.tasks.length === 0) {
    setTimeout(() => {
      elements.installPrompt.classList.add('show');
    }, 3000);
  }
}

// Handle install confirmation
async function handleInstallConfirm() {
  elements.installPrompt.classList.remove('show');
  if (state.deferredPrompt) {
    state.deferredPrompt.prompt();
    const { outcome } = await state.deferredPrompt.userChoice;
    console.log(`User ${outcome} the install prompt`);
    state.deferredPrompt = null;
  }
}

// Switch between views
function switchView(view) {
  elements.views.forEach(v => v.classList.remove('active-view'));
  document.querySelector(`.${view}-view`).classList.add('active-view');
  state.currentView = view;
  // Special handling for analytics view
  if (view === 'analytics') {
    renderCharts();
  } else if (view === 'tasks') {
    renderTasks();
  }
}

// Add a new task
function addTask() {
  const text = elements.taskInput.value.trim();
  if (text) {
    // Parse natural language for due date
    const parsedDate = parseNaturalLanguageDate(text);
    const dueDate = parsedDate ? parsedDate : elements.dueDateInput.value || null;
    
    const newTask = {
      id: Date.now().toString(),
      text,
      completed: false,
      priority: false,
      category: elements.taskCategory.value,
      energy: elements.taskEnergy.value || 'medium',
      createdAt: new Date().toISOString(),
      dueDate,
      completedAt: null
    };
    
    state.tasks.unshift(newTask);
    saveTasks();
    clearInputs();
    renderTasks();
    
    // Add XP and check achievements
    addXP(5);
    checkAchievement('firstTask');
    checkTaskCountAchievement();
    
    showNotification('Task added!', 'success');
  }
}

// Parse natural language for dates
function parseNaturalLanguageDate(text) {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  // Simple patterns
  const patterns = [
    { regex: /\b(today|now)\b/i, date: today },
    { regex: /\b(tomorrow)\b/i, date: tomorrow },
    { regex: /\b(next week)\b/i, date: new Date(today.setDate(today.getDate() + 7)) },
    { regex: /\b(\d{1,2})\/(\d{1,2})\b/, handler: (match) => {
      const month = parseInt(match[1]) - 1;
      const day = parseInt(match[2]);
      return new Date(today.getFullYear(), month, day);
    }},
    { regex: /\b(\w+) (\d{1,2})(?:st|nd|rd|th)?\b/, handler: (match) => {
      const monthNames = ["january", "february", "march", "april", "may", "june",
                         "july", "august", "september", "october", "november", "december"];
      const month = monthNames.indexOf(match[1].toLowerCase());
      if (month === -1) return null;
      const day = parseInt(match[2]);
      return new Date(today.getFullYear(), month, day);
    }}
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern.regex);
    if (match) {
      if (pattern.date) return pattern.date.toISOString().split('T')[0];
      if (pattern.handler) {
        const date = pattern.handler(match);
        if (date) return date.toISOString().split('T')[0];
      }
    }
  }

  return null;
}

// Clear input fields
function clearInputs() {
  elements.taskInput.value = '';
  elements.dueDateInput.value = '';
  elements.taskInput.focus();
}

// Delete a task
function deleteTask(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) return;
  
  if (!state.isMuted) sounds.delete.play().catch(e => console.error('Error playing sound:', e));
  
  const taskElement = document.querySelector(`.task-item[data-id="${taskId}"]`);
  if (taskElement) {
    taskElement.classList.add('task-complete-animation');
    setTimeout(() => {
      state.tasks = state.tasks.filter(task => task.id !== taskId);
      saveTasks();
      renderTasks();
      showNotification('Task deleted', 'warning');
      addXP(-3);
    }, 500);
  }
}

// Toggle task completion
function toggleTask(taskId) {
  const task = state.tasks.find(task => task.id === taskId);
  if (!task) return;
  
  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date().toISOString() : null;
  
  if (task.completed) {
    if (!state.isMuted) sounds.complete.play().catch(e => console.error('Error playing sound:', e));
    triggerConfetti();
    addXP(10);
    updateStreak();
    checkAchievement('firstCompletion');
    showNotification('Task completed!', 'success');
  } else {
    addXP(-5);
  }
  
  saveTasks();
  renderTasks();
}

// Toggle task priority
function togglePriority(taskId) {
  const task = state.tasks.find(task => task.id === taskId);
  if (task) {
    task.priority = !task.priority;
    saveTasks();
    renderTasks();
    showNotification(task.priority ? 'Marked as important' : 'Marked as normal', 'info');
  }
}

// Filter tasks
function filterTasks(searchTerm = '') {
  let filteredTasks = [...state.tasks];
  
  // Apply current filter
  switch (state.currentFilter) {
    case 'today':
      filteredTasks = filteredTasks.filter(task => 
        task.dueDate && new Date(task.dueDate).toDateString() === new Date().toDateString()
      );
      break;
    case 'important':
      filteredTasks = filteredTasks.filter(task => task.priority && !task.completed);
      break;
    case 'completed':
      filteredTasks = filteredTasks.filter(task => task.completed);
      break;
    default:
      // 'all' filter - show incomplete tasks first
      filteredTasks.sort((a, b) => a.completed - b.completed);
  }
  
  // Apply search term
  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    filteredTasks = filteredTasks.filter(task => 
      task.text.toLowerCase().includes(term) ||
      (task.category && task.category.toLowerCase().includes(term))
    );
  }
  
  renderTaskList(filteredTasks);
}

// Render tasks
function renderTasks() {
  if (state.tasks.length === 0) {
    renderEmptyState();
  } else {
    filterTasks(elements.searchInput.value);
  }
  updateStats();
}

// Render empty state
function renderEmptyState() {
  elements.taskList.innerHTML = '';
  elements.emptyState.style.display = 'block';
  updateStats();
}

// Render task list
function renderTaskList(tasks) {
  elements.taskList.innerHTML = '';
  
  if (tasks.length === 0) {
    if (state.currentFilter === 'all' && !elements.searchInput.value) {
      elements.emptyState.style.display = 'block';
    } else {
      elements.taskList.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-search"></i>
          <p>No tasks found matching your criteria</p>
        </div>
      `;
    }
    return;
  }
  
  elements.emptyState.style.display = 'none';
  
  tasks.forEach(task => {
    const taskItem = document.createElement('li');
    taskItem.className = `task-item ${task.priority ? 'high-priority' : ''} ${isOverdue(task.dueDate) ? 'overdue' : ''}`;
    taskItem.dataset.id = task.id;
    taskItem.draggable = true;
    
    const energyIcons = {
      low: '<i class="fas fa-battery-quarter energy-icon"></i>',
      medium: '<i class="fas fa-battery-half energy-icon"></i>',
      high: '<i class="fas fa-battery-full energy-icon"></i>'
    };
    
    taskItem.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
      <div class="task-content">
        <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
        <div class="task-meta">
          <span class="task-category category-${task.category}">${task.category}</span>
          ${task.dueDate ? `
            <span class="task-due ${isOverdue(task.dueDate) ? 'overdue' : ''}">
              <i class="far fa-calendar-alt"></i> ${formatDate(task.dueDate)}
            </span>
          ` : ''}
          ${task.energy ? `
            <span class="task-energy">
              ${energyIcons[task.energy] || ''}
            </span>
          ` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="task-btn priority-btn ${task.priority ? 'high' : ''}" title="${task.priority ? 'Normal priority' : 'High priority'}">
          <i class="fas fa-exclamation"></i>
        </button>
        <button class="task-btn delete-btn" title="Delete task">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;
    
    elements.taskList.appendChild(taskItem);
  });
  
  setupTaskEventListeners();
  setupDragAndDrop();
}

// Set up task event listeners
function setupTaskEventListeners() {
  document.querySelectorAll('.task-checkbox').forEach(checkbox => {
    const taskId = checkbox.closest('.task-item').dataset.id;
    checkbox.addEventListener('change', () => toggleTask(taskId));
  });
  
  document.querySelectorAll('.priority-btn').forEach(btn => {
    const taskId = btn.closest('.task-item').dataset.id;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePriority(taskId);
    });
  });
  
  document.querySelectorAll('.delete-btn').forEach(btn => {
    const taskId = btn.closest('.task-item').dataset.id;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTask(taskId);
    });
  });
}

// Set up drag and drop
function setupDragAndDrop() {
  const taskItems = document.querySelectorAll('.task-item');
  
  taskItems.forEach(item => {
    item.addEventListener('dragstart', () => {
      item.classList.add('dragging');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
    });
  });

  elements.taskList.addEventListener('dragover', e => {
    e.preventDefault();
    const afterElement = getDragAfterElement(elements.taskList, e.clientY);
    const draggingItem = document.querySelector('.dragging');
    if (afterElement == null) {
      elements.taskList.appendChild(draggingItem);
    } else {
      elements.taskList.insertBefore(draggingItem, afterElement);
    }
  });

  elements.taskList.addEventListener('drop', () => {
    const newTasks = [];
    const taskItems = elements.taskList.querySelectorAll('.task-item');
    
    taskItems.forEach(item => {
      const taskId = item.dataset.id;
      const task = state.tasks.find(t => t.id === taskId);
      if (task) newTasks.push(task);
    });
    
    state.tasks = newTasks;
    saveTasks();
  });
}

function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];

  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Update stats
function updateStats() {
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter(task => task.completed).length;
  
  // Calculate productivity score (simplified)
  const productivityScore = Math.min(
    Math.floor((completedTasks / Math.max(totalTasks, 1)) * 100 + state.streak * 5 + state.level * 2),
    100
  );
  
  elements.completedCount.textContent = completedTasks;
  elements.streakCount.textContent = state.streak;
  elements.productivityScore.textContent = productivityScore;
  
  updateXPBar();
}

// Add XP
function addXP(amount) {
  state.xp += amount;
  if (state.xp < 0) state.xp = 0;
  
  const xpForNextLevel = state.level * 100;
  if (state.xp >= xpForNextLevel) {
    levelUp();
  }
  
  localStorage.setItem('xp', state.xp);
  updateXPBar();
}

// Level up
function levelUp() {
  state.xp = 0;
  state.level++;
  localStorage.setItem('level', state.level);
  localStorage.setItem('xp', state.xp);
  
  if (!state.isMuted) sounds.levelup.play().catch(e => console.error('Error playing sound:', e));
  
  showNotification(`Level ${state.level} unlocked!`, 'celebrate');
  triggerConfetti(200);
  
  if (state.level >= 5 && !state.achievements.levelFive) {
    unlockAchievement('levelFive');
  }
}

// Update XP bar
function updateXPBar() {
  const xpForNextLevel = state.level * 100;
  const progress = Math.min((state.xp / xpForNextLevel) * 100, 100);
  elements.xpProgress.style.width = `${progress}%`;
  elements.xpText.textContent = `XP: ${state.xp}/${xpForNextLevel}`;
}

// Update streak
function updateStreak() {
  const today = new Date().toDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (state.lastCompletedDate === today) return;
  
  if (state.lastCompletedDate === yesterday.toDateString()) {
    state.streak++;
  } else {
    state.streak = 1;
  }
  
  state.lastCompletedDate = today;
  localStorage.setItem('streak', state.streak);
  localStorage.setItem('lastCompletedDate', state.lastCompletedDate);
  
  if (state.streak >= 3 && !state.achievements.threeDayStreak) {
    unlockAchievement('threeDayStreak');
  }
  
  updateStats();
}

// Check achievements
function checkAchievement(achievementId) {
  if (!state.achievements[achievementId]) {
    unlockAchievement(achievementId);
  }
}

function checkTaskCountAchievement() {
  if (state.tasks.length >= 10 && !state.achievements.tenTasks) {
    unlockAchievement('tenTasks');
  }
  if (state.tasks.length >= 50 && !state.achievements.fiftyTasks) {
    unlockAchievement('fiftyTasks');
  }
}

// Unlock achievement
function unlockAchievement(achievementId) {
  state.achievements[achievementId] = true;
  localStorage.setItem('achievements', JSON.stringify(state.achievements));
  
  if (!state.isMuted) sounds.achievement.play().catch(e => console.error('Error playing sound:', e));
  
  const achievementNames = {
    firstTask: 'First Task',
    firstCompletion: 'First Completion',
    threeDayStreak: '3-Day Streak',
    levelFive: 'Level 5',
    tenTasks: 'Task Master',
    fiftyTasks: 'Productivity Guru'
  };
  
  showNotification(`Achievement Unlocked: ${achievementNames[achievementId]}`, 'achievement');
}

// AI Task Suggestion (mock implementation)
function suggestAI() {
  const suggestions = [
    "Review your goals for the week",
    "Schedule time for exercise",
    "Clean up your workspace",
    "Reach out to a colleague or friend",
    "Plan meals for the next few days",
    "Review and organize your digital files",
    "Set aside time for learning something new",
    "Check in on your financial goals"
  ];
  
  const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
  
  elements.taskInput.value = suggestion;
  elements.taskInput.focus();
  showNotification('AI suggestion added!', 'info');
}

// Toggle theme
function toggleTheme() {
  const newTheme = state.theme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  elements.themeBtn.innerHTML = theme === 'dark' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
  state.theme = theme;
}

// Toggle mute
function toggleMute() {
  state.isMuted = !state.isMuted;
  elements.muteBtn.textContent = state.isMuted ? "🔇" : "🔊";
  Object.values(sounds).forEach(sound => {
    sound.muted = state.isMuted;
  });
  localStorage.setItem('isMuted', state.isMuted);
}

// Helper functions
function saveTasks() {
  try {
    localStorage.setItem('tasks', JSON.stringify(state.tasks));
  } catch (e) {
    console.error('Failed to save tasks:', e);
    showNotification('Failed to save tasks', 'error');
  }
}

function isOverdue(dueDate) {
  if (!dueDate) return false;
  const today = new Date();
  const due = new Date(dueDate);
  return due < today && due.toDateString() !== today.toDateString();
}

function isDueToday(dueDate) {
  if (!dueDate) return false;
  return new Date(dueDate).toDateString() === new Date().toDateString();
}

function formatDate(dateString) {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

function showNotification(message, type) {
  elements.notification.textContent = message;
  elements.notification.className = `notification ${type}`;
  elements.notification.classList.add('show');
  
  setTimeout(() => {
    elements.notification.classList.remove('show');
  }, 3000);
}

function triggerConfetti(particleCount = 100) {
  if (window.confetti) {
    confetti({
      particleCount,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff6b6b', '#64f0ff', '#6b66ff', '#ffffff'],
      shapes: ['circle', 'star'],
      scalar: 0.8
    });
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);