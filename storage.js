// === EL MÉTODO · STORAGE MANAGER ===
// IndexedDB con auto-migración desde localStorage
// DB Name: MetodoDB, Version: 1

class StorageManager {
  constructor() {
    this.dbName = 'MetodoDB';
    this.version = 1;
    this.db = null;
    this.ready = this.init();
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        this.migrateFromLocalStorage();
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        this.createObjectStores(db);
      };
    });
  }

  createObjectStores(db) {
    // userData: Perfil del usuario
    if (!db.objectStoreNames.contains('userData')) {
      db.createObjectStore('userData');
    }

    // tasks: Tareas diarias
    if (!db.objectStoreNames.contains('tasks')) {
      const taskStore = db.createObjectStore('tasks', { keyPath: 'id', autoIncrement: true });
      taskStore.createIndex('dateIndex', 'date', { unique: false });
      taskStore.createIndex('statusIndex', 'status', { unique: false });
      taskStore.createIndex('areaIndex', 'area', { unique: false });
    }

    // habits: Hábitos y streaks
    if (!db.objectStoreNames.contains('habits')) {
      const habitStore = db.createObjectStore('habits', { keyPath: 'id', autoIncrement: true });
      habitStore.createIndex('areaIndex', 'area', { unique: false });
      habitStore.createIndex('frequencyIndex', 'frequency', { unique: false });
    }

    // goals: Objetivos a largo plazo
    if (!db.objectStoreNames.contains('goals')) {
      const goalStore = db.createObjectStore('goals', { keyPath: 'id', autoIncrement: true });
      goalStore.createIndex('statusIndex', 'status', { unique: false });
      goalStore.createIndex('dueDateIndex', 'dueDate', { unique: false });
    }

    // achievements: Logros desbloqueados
    if (!db.objectStoreNames.contains('achievements')) {
      const achievStore = db.createObjectStore('achievements', { keyPath: 'id', autoIncrement: true });
      achievStore.createIndex('unlockedAtIndex', 'unlockedAt', { unique: false });
    }

    // activityLog: Datos para heatmap (365 días)
    if (!db.objectStoreNames.contains('activityLog')) {
      const actStore = db.createObjectStore('activityLog', { keyPath: 'date' });
      actStore.createIndex('levelIndex', 'level', { unique: false });
    }
  }

  migrateFromLocalStorage() {
    const migrated = localStorage.getItem('metodo-migrated-v1');
    if (migrated) return; // Ya fue migrado

    console.log('[Storage] Migrando desde localStorage a IndexedDB...');

    // Migrar datos existentes
    const userData = localStorage.getItem('metodo-user');
    if (userData) {
      this.setUserData(JSON.parse(userData));
    }

    const tasks = localStorage.getItem('metodo-tasks');
    if (tasks) {
      JSON.parse(tasks).forEach(task => this.addTask(task));
    }

    const habits = localStorage.getItem('metodo-habits');
    if (habits) {
      JSON.parse(habits).forEach(habit => this.addHabit(habit));
    }

    const goals = localStorage.getItem('metodo-goals');
    if (goals) {
      JSON.parse(goals).forEach(goal => this.addGoal(goal));
    }

    localStorage.setItem('metodo-migrated-v1', 'true');
    console.log('[Storage] ✅ Migración completada');
  }

  // === USUARIO ===
  async getUserData() {
    return this.transaction('userData', 'readonly', store => store.get('user'));
  }

  async setUserData(data) {
    const user = {
      id: 'user',
      name: data.name || 'Usuario',
      level: data.level || 1,
      xp: data.xp || 0,
      xpToNextLevel: data.xpToNextLevel || 100,
      theme: data.theme || 'default',
      notificationsEnabled: data.notificationsEnabled !== false,
      notificationTime: data.notificationTime || '09:00',
      streak: data.streak || 0,
      lastActiveDate: data.lastActiveDate || new Date().toISOString().split('T')[0],
      createdAt: data.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    return this.transaction('userData', 'readwrite', store => store.put(user, 'user'));
  }

  // === TAREAS ===
  async addTask(task) {
    const newTask = {
      title: task.title || '',
      date: task.date || new Date().toISOString().split('T')[0],
      status: task.status || 'pending', // pending, completed, cancelled
      area: task.area || 'metodo', // trabajo, salud, rel, ahorro, proyectos
      recurring: task.recurring || false,
      priority: task.priority || 'normal', // normal, high, low
      description: task.description || '',
      createdAt: task.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    return this.transaction('tasks', 'readwrite', store => store.add(newTask));
  }

  async getAllTasks() {
    return this.transaction('tasks', 'readonly', store => store.getAll());
  }

  async getTasksByDate(date) {
    return this.transaction('tasks', 'readonly', store => 
      store.index('dateIndex').getAll(date)
    );
  }

  async getTasksByStatus(status) {
    return this.transaction('tasks', 'readonly', store => 
      store.index('statusIndex').getAll(status)
    );
  }

  async getTasksByArea(area) {
    return this.transaction('tasks', 'readonly', store => 
      store.index('areaIndex').getAll(area)
    );
  }

  async updateTask(id, updates) {
    const task = await this.transaction('tasks', 'readonly', store => store.get(id));
    const updated = { ...task, ...updates, updatedAt: Date.now() };
    return this.transaction('tasks', 'readwrite', store => store.put(updated));
  }

  async completeTask(id) {
    return this.updateTask(id, { status: 'completed', completedAt: Date.now() });
  }

  async deleteTask(id) {
    return this.transaction('tasks', 'readwrite', store => store.delete(id));
  }

  // === HÁBITOS ===
  async addHabit(habit) {
    const newHabit = {
      name: habit.name || '',
      area: habit.area || 'salud',
      frequency: habit.frequency || 'daily', // daily, weekly, monthly
      emoji: habit.emoji || '💪',
      streak: habit.streak || 0,
      longestStreak: habit.longestStreak || 0,
      lastCompletedDate: habit.lastCompletedDate || null,
      completionDates: habit.completionDates || [],
      createdAt: habit.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    return this.transaction('habits', 'readwrite', store => store.add(newHabit));
  }

  async getAllHabits() {
    return this.transaction('habits', 'readonly', store => store.getAll());
  }

  async getHabitsByArea(area) {
    return this.transaction('habits', 'readonly', store => 
      store.index('areaIndex').getAll(area)
    );
  }

  async completeHabit(id) {
    const habit = await this.transaction('habits', 'readonly', store => store.get(id));
    const today = new Date().toISOString().split('T')[0];
    const isNewDay = habit.lastCompletedDate !== today;
    
    const updated = {
      ...habit,
      lastCompletedDate: today,
      completionDates: [...(habit.completionDates || []), today],
      streak: isNewDay ? (habit.streak || 0) + 1 : (habit.streak || 0),
      longestStreak: Math.max(habit.longestStreak || 0, isNewDay ? (habit.streak || 0) + 1 : (habit.streak || 0)),
      updatedAt: Date.now()
    };
    return this.transaction('habits', 'readwrite', store => store.put(updated));
  }

  async updateHabit(id, updates) {
    const habit = await this.transaction('habits', 'readonly', store => store.get(id));
    const updated = { ...habit, ...updates, updatedAt: Date.now() };
    return this.transaction('habits', 'readwrite', store => store.put(updated));
  }

  async deleteHabit(id) {
    return this.transaction('habits', 'readwrite', store => store.delete(id));
  }

  // === METAS ===
  async addGoal(goal) {
    const newGoal = {
      title: goal.title || '',
      description: goal.description || '',
      status: goal.status || 'active', // active, completed, abandoned
      dueDate: goal.dueDate || null,
      progress: goal.progress || 0, // 0-100
      area: goal.area || 'metodo',
      priority: goal.priority || 'normal',
      createdAt: goal.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    return this.transaction('goals', 'readwrite', store => store.add(newGoal));
  }

  async getAllGoals() {
    return this.transaction('goals', 'readonly', store => store.getAll());
  }

  async getGoalsByStatus(status) {
    return this.transaction('goals', 'readonly', store => 
      store.index('statusIndex').getAll(status)
    );
  }

  async updateGoal(id, updates) {
    const goal = await this.transaction('goals', 'readonly', store => store.get(id));
    const updated = { ...goal, ...updates, updatedAt: Date.now() };
    return this.transaction('goals', 'readwrite', store => store.put(updated));
  }

  async completeGoal(id) {
    return this.updateGoal(id, { status: 'completed', completedAt: Date.now(), progress: 100 });
  }

  async deleteGoal(id) {
    return this.transaction('goals', 'readwrite', store => store.delete(id));
  }

  // === LOGROS ===
  async addAchievement(achievement) {
    const newAchievement = {
      name: achievement.name || '',
      emoji: achievement.emoji || '🏆',
      description: achievement.description || '',
      condition: achievement.condition || '', // ej: 'streak-7', 'tasks-50'
      unlockedAt: achievement.unlockedAt || Date.now()
    };
    return this.transaction('achievements', 'readwrite', store => store.add(newAchievement));
  }

  async getAllAchievements() {
    return this.transaction('achievements', 'readonly', store => store.getAll());
  }

  async deleteAchievement(id) {
    return this.transaction('achievements', 'readwrite', store => store.delete(id));
  }

  // === ACTIVITY LOG (para heatmap) ===
  async logActivity(date, level, tasksCompleted) {
    const entry = {
      date,
      level: Math.min(4, Math.max(0, level)), // 0-4
      tasksCompleted,
      loggedAt: Date.now()
    };
    return this.transaction('activityLog', 'readwrite', store => store.put(entry));
  }

  async getYearActivity() {
    const allLogs = await this.transaction('activityLog', 'readonly', store => store.getAll());
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    return allLogs.filter(log => new Date(log.date) >= oneYearAgo);
  }

  async getActivityByDate(date) {
    return this.transaction('activityLog', 'readonly', store => store.get(date));
  }

  // === BACKUP & RESTORE ===
  async exportAllData() {
    const [user, tasks, habits, goals, achievements, activity] = await Promise.all([
      this.transaction('userData', 'readonly', store => store.getAll()),
      this.transaction('tasks', 'readonly', store => store.getAll()),
      this.transaction('habits', 'readonly', store => store.getAll()),
      this.transaction('goals', 'readonly', store => store.getAll()),
      this.transaction('achievements', 'readonly', store => store.getAll()),
      this.transaction('activityLog', 'readonly', store => store.getAll())
    ]);

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        userData: user,
        tasks,
        habits,
        goals,
        achievements,
        activityLog: activity
      }
    };
  }

  async importAllData(backup) {
    if (backup.version !== 1) {
      throw new Error('Incompatible backup version');
    }

    const { data } = backup;

    if (data.userData && data.userData.length > 0) {
      await this.transaction('userData', 'readwrite', store => 
        data.userData.forEach(item => store.put(item))
      );
    }

    if (data.tasks && data.tasks.length > 0) {
      await this.transaction('tasks', 'readwrite', store => 
        data.tasks.forEach(item => store.add(item))
      );
    }

    if (data.habits && data.habits.length > 0) {
      await this.transaction('habits', 'readwrite', store => 
        data.habits.forEach(item => store.add(item))
      );
    }

    if (data.goals && data.goals.length > 0) {
      await this.transaction('goals', 'readwrite', store => 
        data.goals.forEach(item => store.add(item))
      );
    }

    if (data.achievements && data.achievements.length > 0) {
      await this.transaction('achievements', 'readwrite', store => 
        data.achievements.forEach(item => store.add(item))
      );
    }

    if (data.activityLog && data.activityLog.length > 0) {
      await this.transaction('activityLog', 'readwrite', store => 
        data.activityLog.forEach(item => store.put(item))
      );
    }
  }

  // === UTILIDADES ===
  async getStats() {
    const [tasks, habits, goals, achievements] = await Promise.all([
      this.getAllTasks(),
      this.getAllHabits(),
      this.getAllGoals(),
      this.getAllAchievements()
    ]);

    return {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'completed').length,
      totalHabits: habits.length,
      totalGoals: goals.length,
      completedGoals: goals.filter(g => g.status === 'completed').length,
      achievements: achievements.length,
      dbVersion: this.version,
      dbName: this.dbName
    };
  }

  async clearAll() {
    const stores = ['userData', 'tasks', 'habits', 'goals', 'achievements', 'activityLog'];
    
    for (const storeName of stores) {
      await this.transaction(storeName, 'readwrite', store => store.clear());
    }

    console.log('[Storage] ✅ Base de datos limpiada');
  }

  // === HELPERS ===
  transaction(storeName, mode, callback) {
    return new Promise((resolve, reject) => {
      const txn = this.db.transaction(storeName, mode);
      const store = txn.objectStore(storeName);
      const request = callback(store);

      txn.onerror = () => reject(txn.error);
      txn.oncomplete = () => resolve(request.result);
    });
  }
}

// Instancia global
const storage = new StorageManager();
