// === STORAGE MANAGER WITH INDEXEDDB ===
// Handles all persistent data with automatic localStorage migration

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
      request.onsuccess = async () => {
        this.db = request.result;
        await this.migrateFromLocalStorage();
        resolve();
      };

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        this.createObjectStores(db);
      };
    });
  }

  createObjectStores(db) {
    // userData: Perfil del usuario
    if (!db.objectStoreNames.contains('userData')) {
      db.createObjectStore('userData', { keyPath: 'id' });
    }

    // tasks: Tareas diarias
    if (!db.objectStoreNames.contains('tasks')) {
      const taskStore = db.createObjectStore('tasks', { keyPath: 'id', autoIncrement: true });
      taskStore.createIndex('date', 'date', { unique: false });
      taskStore.createIndex('status', 'status', { unique: false });
      taskStore.createIndex('area', 'area', { unique: false });
    }

    // habits: Hábitos recurrentes
    if (!db.objectStoreNames.contains('habits')) {
      const habitStore = db.createObjectStore('habits', { keyPath: 'id', autoIncrement: true });
      habitStore.createIndex('area', 'area', { unique: false });
      habitStore.createIndex('frequency', 'frequency', { unique: false });
    }

    // goals: Objetivos a largo plazo
    if (!db.objectStoreNames.contains('goals')) {
      const goalStore = db.createObjectStore('goals', { keyPath: 'id', autoIncrement: true });
      goalStore.createIndex('status', 'status', { unique: false });
      goalStore.createIndex('dueDate', 'dueDate', { unique: false });
    }

    // achievements: Logros desbloqueados
    if (!db.objectStoreNames.contains('achievements')) {
      const achievementStore = db.createObjectStore('achievements', { keyPath: 'id', autoIncrement: true });
      achievementStore.createIndex('unlockedAt', 'unlockedAt', { unique: false });
    }

    // activityLog: Para heatmap (último año)
    if (!db.objectStoreNames.contains('activityLog')) {
      const logStore = db.createObjectStore('activityLog', { keyPath: 'date' });
      logStore.createIndex('level', 'level', { unique: false });
    }
  }

  async migrateFromLocalStorage() {
    const migrationKey = 'metodo-migrated-v1';
    if (localStorage.getItem(migrationKey)) return; // Ya migrado

    try {
      const userData = localStorage.getItem('metodo-user');
      const tasks = localStorage.getItem('metodo-tasks');
      const habits = localStorage.getItem('metodo-habits');
      const goals = localStorage.getItem('metodo-goals');

      if (userData) {
        await this.setUserData(JSON.parse(userData));
      }
      if (tasks) {
        const taskList = JSON.parse(tasks);
        for (const task of taskList) {
          await this.addTask(task);
        }
      }
      if (habits) {
        const habitList = JSON.parse(habits);
        for (const habit of habitList) {
          await this.addHabit(habit);
        }
      }
      if (goals) {
        const goalList = JSON.parse(goals);
        for (const goal of goalList) {
          await this.addGoal(goal);
        }
      }

      localStorage.setItem(migrationKey, 'true');
      console.log('[Storage] Migration from localStorage completed');
    } catch (e) {
      console.warn('[Storage] Migration error:', e);
    }
  }

  // === USER DATA ===
  async getUserData() {
    return this.query('userData', 'get', 'user') || {
      id: 'user',
      name: 'Usuario',
      level: 1,
      xp: 0,
      xpToNextLevel: 100,
      theme: 'default',
      notificationsEnabled: false,
      notificationTime: '09:00',
      streak: 0,
      lastActiveDate: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  async setUserData(userData) {
    return this.query('userData', 'put', { ...userData, updatedAt: Date.now() });
  }

  // === TASKS ===
  async addTask(task) {
    return this.query('tasks', 'add', {
      ...task,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }

  async getAllTasks() {
    return this.query('tasks', 'getAll');
  }

  async getTasksByDate(date) {
    return this.query('tasks', 'index', 'date', IDBKeyRange.only(date));
  }

  async getTasksByStatus(status) {
    return this.query('tasks', 'index', 'status', IDBKeyRange.only(status));
  }

  async updateTask(id, updates) {
    const task = await this.query('tasks', 'get', id);
    return this.query('tasks', 'put', {
      ...task,
      ...updates,
      updatedAt: Date.now()
    });
  }

  async completeTask(id) {
    return this.updateTask(id, { status: 'completed', completedAt: Date.now() });
  }

  async deleteTask(id) {
    return this.query('tasks', 'delete', id);
  }

  // === HABITS ===
  async addHabit(habit) {
    return this.query('habits', 'add', {
      ...habit,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }

  async getAllHabits() {
    return this.query('habits', 'getAll');
  }

  async getHabitsByArea(area) {
    return this.query('habits', 'index', 'area', IDBKeyRange.only(area));
  }

  async updateHabit(id, updates) {
    const habit = await this.query('habits', 'get', id);
    return this.query('habits', 'put', {
      ...habit,
      ...updates,
      updatedAt: Date.now()
    });
  }

  async completeHabit(id) {
    const habit = await this.query('habits', 'get', id);
    const today = new Date().toISOString().split('T')[0];
    const isNewDay = habit.lastCompletedDate !== today;
    const newStreak = isNewDay ? (habit.streak || 0) + 1 : (habit.streak || 0);

    return this.updateHabit(id, {
      lastCompletedDate: today,
      streak: newStreak
    });
  }

  async deleteHabit(id) {
    return this.query('habits', 'delete', id);
  }

  // === GOALS ===
  async addGoal(goal) {
    return this.query('goals', 'add', {
      ...goal,
      status: 'active',
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  }

  async getAllGoals() {
    return this.query('goals', 'getAll');
  }

  async getGoalsByStatus(status) {
    return this.query('goals', 'index', 'status', IDBKeyRange.only(status));
  }

  async updateGoal(id, updates) {
    const goal = await this.query('goals', 'get', id);
    return this.query('goals', 'put', {
      ...goal,
      ...updates,
      updatedAt: Date.now()
    });
  }

  async completeGoal(id) {
    return this.updateGoal(id, { status: 'completed', completedAt: Date.now() });
  }

  async deleteGoal(id) {
    return this.query('goals', 'delete', id);
  }

  // === ACHIEVEMENTS ===
  async addAchievement(achievement) {
    return this.query('achievements', 'add', {
      ...achievement,
      unlockedAt: Date.now()
    });
  }

  async getAllAchievements() {
    return this.query('achievements', 'getAll');
  }

  async deleteAchievement(id) {
    return this.query('achievements', 'delete', id);
  }

  // === ACTIVITY LOG (para heatmap) ===
  async logActivity(date, level, tasksCompleted) {
    return this.query('activityLog', 'put', {
      date,
      level: Math.min(4, Math.max(0, level)),
      tasksCompleted,
      loggedAt: Date.now()
    });
  }

  async getYearActivity() {
    const logs = await this.query('activityLog', 'getAll');
    const yearAgo = new Date();
    yearAgo.setFullYear(yearAgo.getFullYear() - 1);
    return logs.filter(log => new Date(log.date) >= yearAgo);
  }

  async getActivityByDate(date) {
    return this.query('activityLog', 'get', date);
  }

  // === EXPORT / IMPORT ===
  async exportAllData() {
    const data = {};
    const stores = ['userData', 'tasks', 'habits', 'goals', 'achievements', 'activityLog'];

    for (const store of stores) {
      data[store] = await this.query(store, 'getAll');
    }

    return JSON.stringify(data, null, 2);
  }

  async importAllData(jsonString) {
    const data = JSON.parse(jsonString);
    const tx = this.db.transaction(
      ['userData', 'tasks', 'habits', 'goals', 'achievements', 'activityLog'],
      'readwrite'
    );

    for (const [store, items] of Object.entries(data)) {
      if (Array.isArray(items)) {
        for (const item of items) {
          tx.objectStore(store).put(item);
        }
      }
    }

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // === UTILITIES ===
  async getStats() {
    return {
      tasks: (await this.query('tasks', 'getAll')).length,
      habits: (await this.query('habits', 'getAll')).length,
      goals: (await this.query('goals', 'getAll')).length,
      achievements: (await this.query('achievements', 'getAll')).length,
      activityLogs: (await this.query('activityLog', 'getAll')).length
    };
  }

  async clearAll() {
    const stores = ['userData', 'tasks', 'habits', 'goals', 'achievements', 'activityLog'];
    const tx = this.db.transaction(stores, 'readwrite');

    for (const store of stores) {
      tx.objectStore(store).clear();
    }

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // === INTERNAL QUERY HELPER ===
  query(storeName, method, ...args) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, method.includes('put') || method.includes('add') || method.includes('delete') ? 'readwrite' : 'readonly');
      const store = tx.objectStore(storeName);
      let request;

      if (method === 'get') {
        request = store.get(args[0]);
      } else if (method === 'getAll') {
        request = store.getAll();
      } else if (method === 'add') {
        request = store.add(args[0]);
      } else if (method === 'put') {
        request = store.put(args[0]);
      } else if (method === 'delete') {
        request = store.delete(args[0]);
      } else if (method === 'index') {
        const index = store.index(args[0]);
        request = index.getAll(args[1]);
      }

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }
}

// Global instance
const storage = new StorageManager();
