// === EL MÉTODO · APPLICATION CORE ===
// Main app logic, navigation, and event handling

class App {
  constructor() {
    this.currentTab = 'hoy';
    this.today = new Date().toISOString().split('T')[0];
    this.user = null;
    this.todayTasks = [];
    this.habits = [];
    this.goals = [];
    this.achievements = [];
  }

  async init() {
    console.log('🚀 Iniciando El Método...');
    
    // Esperar a que storage esté listo
    await storage.ready;
    
    // Cargar o crear usuario
    this.user = await storage.getUserData();
    if (!this.user) {
      await storage.setUserData({ name: 'Usuario' });
      this.user = await storage.getUserData();
    }

    // Setup listeners
    this.setupEventListeners();
    
    // Actualizar activity log de hoy
    await this.updateTodayActivity();
    
    // Render inicial
    await this.loadDashboard();
    
    console.log('✅ App iniciada');
  }

  setupEventListeners() {
    // Tab navigation
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchTab(e.target.closest('[data-tab]').dataset.tab);
      });
    });

    // Menu toggle
    document.getElementById('menuBtn').addEventListener('click', () => {
      this.toggleMenu();
    });

    // Search
    document.getElementById('searchBtn').addEventListener('click', () => {
      this.toggleSearch();
    });

    document.getElementById('searchClose').addEventListener('click', () => {
      this.toggleSearch();
    });

    document.getElementById('searchInput').addEventListener('input', (e) => {
      this.handleSearch(e.target.value);
    });

    // Menu actions
    document.getElementById('settingsBtn').addEventListener('click', () => {
      this.showSettings();
    });

    document.getElementById('exportBtn').addEventListener('click', () => {
      this.exportData();
    });

    document.getElementById('importBtn').addEventListener('click', () => {
      this.importData();
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
      this.logout();
    });

    // Close menu/search on overlay click
    document.getElementById('menuOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'menuOverlay') {
        this.toggleMenu();
      }
    });

    document.getElementById('searchOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'searchOverlay') {
        this.toggleSearch();
      }
    });

    // Delegated event listeners for content
    document.getElementById('mainContent').addEventListener('click', (e) => {
      // Task complete
      if (e.target.matches('[data-task-complete]')) {
        this.completeTask(parseInt(e.target.dataset.taskComplete));
      }
      // Task delete
      if (e.target.matches('[data-task-delete]')) {
        this.deleteTask(parseInt(e.target.dataset.taskDelete));
      }
      // Habit complete
      if (e.target.matches('[data-habit-complete]')) {
        this.completeHabit(parseInt(e.target.dataset.habitComplete));
      }
      // Add new item
      if (e.target.matches('[data-add-task]')) {
        this.showAddTaskForm();
      }
    });
  }

  async switchTab(tab) {
    this.currentTab = tab;
    
    // Update UI
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.classList.remove('on');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('on');
    
    // Close menu if open
    document.getElementById('menuOverlay').classList.remove('open');

    // Load content
    switch(tab) {
      case 'hoy':
        await this.loadTodayView();
        break;
      case 'semana':
        await this.loadWeekView();
        break;
      case 'metas':
        await this.loadGoalsView();
        break;
      case 'logros':
        await this.loadAchievementsView();
        break;
    }
  }

  async loadDashboard() {
    await this.loadTodayView();
  }

  async loadTodayView() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div style="padding: 20px; text-align: center;">Cargando...</div>';
    
    // Fetch data
    this.todayTasks = await storage.getTasksByDate(this.today);
    this.habits = await storage.getAllHabits();
    const activityToday = await storage.getActivityByDate(this.today);
    const allActivity = await storage.getYearActivity();
    
    // Calculate completion percentage
    const completed = this.todayTasks.filter(t => t.status === 'completed').length;
    const total = this.todayTasks.length || 1;
    const completionPct = Math.round((completed / total) * 100);
    
    // Get user streak
    const streakHabits = this.habits.filter(h => h.streak > 0);
    const maxStreak = streakHabits.length > 0 ? Math.max(...streakHabits.map(h => h.streak)) : 0;
    
    // Render
    content.innerHTML = UI.renderTodayView({
      user: this.user,
      tasks: this.todayTasks,
      habits: this.habits,
      completionPct,
      maxStreak,
      activityToday,
      allActivity,
      today: this.today
    });
  }

  async loadWeekView() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div style="padding: 20px; text-align: center;">Cargando semana...</div>';
    
    // Get tasks for last 7 days
    const weekTasks = [];
    const stats = {};
    
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayTasks = await storage.getTasksByDate(dateStr);
      
      const completed = dayTasks.filter(t => t.status === 'completed').length;
      stats[dateStr] = {
        total: dayTasks.length,
        completed,
        percentage: dayTasks.length > 0 ? Math.round((completed / dayTasks.length) * 100) : 0
      };
    }
    
    content.innerHTML = UI.renderWeekView(stats);
  }

  async loadGoalsView() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div style="padding: 20px; text-align: center;">Cargando metas...</div>';
    
    this.goals = await storage.getAllGoals();
    const activeGoals = this.goals.filter(g => g.status === 'active');
    const completedGoals = this.goals.filter(g => g.status === 'completed');
    
    content.innerHTML = UI.renderGoalsView({
      activeGoals,
      completedGoals
    });
  }

  async loadAchievementsView() {
    const content = document.getElementById('mainContent');
    content.innerHTML = '<div style="padding: 20px; text-align: center;">Cargando logros...</div>';
    
    this.achievements = await storage.getAllAchievements();
    
    const allPossibleAchievements = [
      { id: 'first-task', emoji: '🎯', name: 'Primer paso', desc: 'Completar tu primer tarea' },
      { id: 'streak-7', emoji: '🔥', name: 'En racha', desc: 'Hábito de 7 días' },
      { id: 'streak-30', emoji: '🌟', name: 'Mes completo', desc: 'Hábito de 30 días' },
      { id: 'tasks-50', emoji: '💪', name: 'Trabajador', desc: '50 tareas completadas' },
      { id: 'level-5', emoji: '⭐', name: 'Nivel 5', desc: 'Alcanzar nivel 5' }
    ];
    
    content.innerHTML = UI.renderAchievementsView({
      unlockedIds: this.achievements.map(a => a.id),
      allAchievements: allPossibleAchievements
    });
  }

  async completeTask(taskId) {
    try {
      // Complete task
      await storage.completeTask(taskId);
      
      // Award XP
      const task = this.todayTasks.find(t => t.id === taskId);
      const xpGain = Gamification.calculateXP(task);
      
      this.user.xp += xpGain;
      
      // Check level up
      while (this.user.xp >= this.user.xpToNextLevel) {
        this.user.level++;
        this.user.xp -= this.user.xpToNextLevel;
        this.user.xpToNextLevel = Math.round(100 * this.user.level * 1.2);
        UI.showLevelUp(this.user.level);
      }
      
      await storage.setUserData(this.user);
      
      // Check achievements
      await this.checkAchievements();
      
      // Reload view
      await this.loadTodayView();
      
      UI.showToast(`+${xpGain} XP`);
    } catch (err) {
      console.error('Error completing task:', err);
    }
  }

  async completeHabit(habitId) {
    try {
      const habit = await storage.completeHabit(habitId);
      
      // Award XP
      const xpGain = 25;
      this.user.xp += xpGain;
      
      await storage.setUserData(this.user);
      
      // Check achievements
      await this.checkAchievements();
      
      // Reload view
      await this.loadTodayView();
      
      UI.showToast(`+${xpGain} XP 🔥 Racha: ${habit.streak}`);
    } catch (err) {
      console.error('Error completing habit:', err);
    }
  }

  async deleteTask(taskId) {
    if (confirm('¿Eliminar esta tarea?')) {
      try {
        await storage.deleteTask(taskId);
        await this.loadTodayView();
      } catch (err) {
        console.error('Error deleting task:', err);
      }
    }
  }

  async checkAchievements() {
    // Check for new achievements
    const stats = await storage.getStats();
    const existingIds = this.achievements.map(a => a.id);
    
    const toUnlock = [];
    
    if (stats.completedTasks === 1 && !existingIds.includes('first-task')) {
      toUnlock.push({ id: 'first-task', emoji: '🎯', name: 'Primer paso' });
    }
    
    if (stats.completedTasks >= 50 && !existingIds.includes('tasks-50')) {
      toUnlock.push({ id: 'tasks-50', emoji: '💪', name: 'Trabajador' });
    }
    
    if (this.user.level >= 5 && !existingIds.includes('level-5')) {
      toUnlock.push({ id: 'level-5', emoji: '⭐', name: 'Nivel 5' });
    }
    
    // Check streaks
    for (const habit of this.habits) {
      if (habit.streak === 7 && !existingIds.includes('streak-7')) {
        toUnlock.push({ id: 'streak-7', emoji: '🔥', name: 'En racha' });
      }
      if (habit.streak === 30 && !existingIds.includes('streak-30')) {
        toUnlock.push({ id: 'streak-30', emoji: '🌟', name: 'Mes completo' });
      }
    }
    
    // Save new achievements
    for (const achievement of toUnlock) {
      await storage.addAchievement(achievement);
      UI.showToast(`🏆 ${achievement.name}!`);
    }
  }

  async updateTodayActivity() {
    try {
      const tasks = await storage.getTasksByDate(this.today);
      const completed = tasks.filter(t => t.status === 'completed').length;
      const level = Utils.getActivityLevel(completed);
      
      await storage.logActivity(this.today, level, completed);
    } catch (err) {
      console.error('Error updating activity:', err);
    }
  }

  toggleMenu() {
    document.getElementById('menuOverlay').classList.toggle('open');
  }

  toggleSearch() {
    document.getElementById('searchOverlay').classList.toggle('show');
    if (document.getElementById('searchOverlay').classList.contains('show')) {
      document.getElementById('searchInput').focus();
    }
  }

  async handleSearch(query) {
    const results = document.getElementById('searchResults');
    
    if (query.length === 0) {
      results.innerHTML = '<div class="search-empty">Escribe para buscar...</div>';
      return;
    }
    
    const allTasks = await storage.getAllTasks();
    const habits = await storage.getAllHabits();
    const goals = await storage.getAllGoals();
    
    const q = query.toLowerCase();
    const matchedTasks = allTasks.filter(t => t.title.toLowerCase().includes(q));
    const matchedHabits = habits.filter(h => h.name.toLowerCase().includes(q));
    const matchedGoals = goals.filter(g => g.title.toLowerCase().includes(q));
    
    let html = '';
    
    if (matchedTasks.length > 0) {
      html += '<div class="search-group-title">Tareas</div>';
      matchedTasks.forEach(task => {
        html += `
          <div class="search-result" onclick="app.switchTab('hoy')">
            <span class="search-result-emoji">✓</span>
            <span class="search-result-text">${this.highlightMatch(task.title, q)}</span>
          </div>
        `;
      });
    }
    
    if (matchedHabits.length > 0) {
      html += '<div class="search-group-title">Hábitos</div>';
      matchedHabits.forEach(habit => {
        html += `
          <div class="search-result" onclick="app.switchTab('hoy')">
            <span class="search-result-emoji">${habit.emoji}</span>
            <span class="search-result-text">${this.highlightMatch(habit.name, q)}</span>
          </div>
        `;
      });
    }
    
    if (matchedGoals.length > 0) {
      html += '<div class="search-group-title">Metas</div>';
      matchedGoals.forEach(goal => {
        html += `
          <div class="search-result" onclick="app.switchTab('metas')">
            <span class="search-result-emoji">🎯</span>
            <span class="search-result-text">${this.highlightMatch(goal.title, q)}</span>
          </div>
        `;
      });
    }
    
    if (html === '') {
      results.innerHTML = '<div class="search-empty">No se encontraron resultados</div>';
    } else {
      results.innerHTML = html;
    }
  }

  highlightMatch(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  showSettings() {
    const name = prompt('Tu nombre:', this.user.name);
    if (name) {
      this.user.name = name;
      storage.setUserData(this.user);
      document.getElementById('menuName').textContent = name;
      document.getElementById('menuAvatar').textContent = name[0].toUpperCase();
    }
  }

  async exportData() {
    try {
      const backup = await storage.exportAllData();
      const json = JSON.stringify(backup, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `metodo-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      UI.showToast('✅ Datos exportados');
    } catch (err) {
      UI.showToast('❌ Error al exportar');
    }
  }

  async importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      try {
        const file = e.target.files[0];
        const text = await file.text();
        const backup = JSON.parse(text);
        await storage.importAllData(backup);
        UI.showToast('✅ Datos importados');
        location.reload();
      } catch (err) {
        UI.showToast('❌ Error al importar');
      }
    };
    input.click();
  }

  logout() {
    if (confirm('¿Cerrar sesión? Se mantendrán tus datos.')) {
      localStorage.clear();
      location.reload();
    }
  }
}

// Iniciar app cuando DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
    app.init();
  });
} else {
  window.app = new App();
  app.init();
}
