// === EL MÉTODO · GAMIFICATION SYSTEM ===
// XP, levels, achievements, streaks

class Gamification {
  // Calculate XP based on task priority and area
  static calculateXP(task) {
    const basePriority = {
      high: 50,
      normal: 20,
      low: 10
    };
    
    const areaMultiplier = {
      salud: 1.2,      // Health tasks give 20% bonus
      trabajo: 1.1,    // Work tasks give 10% bonus
      rel: 1.15,       // Relationships give 15% bonus
      ahorro: 1.1,     // Savings give 10% bonus
      proyectos: 1.25, // Projects give 25% bonus
      metodo: 1.0
    };
    
    const base = basePriority[task.priority] || 20;
    const multiplier = areaMultiplier[task.area] || 1.0;
    
    return Math.round(base * multiplier);
  }

  // Calculate XP needed for next level (exponential growth)
  static getXPForLevel(level) {
    return Math.round(100 * level * 1.2);
  }

  // Get current level based on total XP
  static getLevelFromXP(totalXP) {
    let level = 1;
    let neededXP = 100;
    let currentXP = 0;
    
    while (currentXP + neededXP <= totalXP) {
      currentXP += neededXP;
      level++;
      neededXP = this.getXPForLevel(level);
    }
    
    return {
      level,
      currentLevelXP: totalXP - currentXP,
      nextLevelXP: neededXP,
      totalXP
    };
  }

  // Achievement definitions
  static achievements = {
    'first-task': {
      id: 'first-task',
      emoji: '🎯',
      name: 'Primer paso',
      description: 'Completar tu primera tarea',
      condition: 'completedTasks >= 1',
      reward: 25
    },
    'tasks-10': {
      id: 'tasks-10',
      emoji: '💪',
      name: 'Empezador',
      description: '10 tareas completadas',
      condition: 'completedTasks >= 10',
      reward: 50
    },
    'tasks-50': {
      id: 'tasks-50',
      emoji: '🔥',
      name: 'Trabajador',
      description: '50 tareas completadas',
      condition: 'completedTasks >= 50',
      reward: 200
    },
    'tasks-100': {
      id: 'tasks-100',
      emoji: '⚡',
      name: 'Máquina de tareas',
      description: '100 tareas completadas',
      condition: 'completedTasks >= 100',
      reward: 500
    },
    'streak-7': {
      id: 'streak-7',
      emoji: '🔥',
      name: 'Una semana',
      description: 'Hábito de 7 días seguidos',
      condition: 'maxHabitStreak >= 7',
      reward: 100
    },
    'streak-30': {
      id: 'streak-30',
      emoji: '🌟',
      name: 'Mes completo',
      description: 'Hábito de 30 días seguidos',
      condition: 'maxHabitStreak >= 30',
      reward: 300
    },
    'streak-100': {
      id: 'streak-100',
      emoji: '💎',
      name: 'Leyenda',
      description: 'Hábito de 100 días seguidos',
      condition: 'maxHabitStreak >= 100',
      reward: 1000
    },
    'level-5': {
      id: 'level-5',
      emoji: '⭐',
      name: 'Nivel 5',
      description: 'Alcanzar nivel 5',
      condition: 'level >= 5',
      reward: 150
    },
    'level-10': {
      id: 'level-10',
      emoji: '👑',
      name: 'Nivel 10',
      description: 'Alcanzar nivel 10',
      condition: 'level >= 10',
      reward: 500
    },
    'early-bird': {
      id: 'early-bird',
      emoji: '🌅',
      name: 'Madrugador',
      description: 'Completar 5 tareas antes de las 9 AM',
      condition: 'earlyBirdTasks >= 5',
      reward: 100
    },
    'night-owl': {
      id: 'night-owl',
      emoji: '🌙',
      name: 'Noctámbulo',
      description: 'Completar 5 tareas después de las 8 PM',
      condition: 'nightOwlTasks >= 5',
      reward: 100
    },
    'weekend-warrior': {
      id: 'weekend-warrior',
      emoji: '⛷️',
      name: 'Guerrero del fin de semana',
      description: 'Completar 10 tareas en fin de semana',
      condition: 'weekendTasks >= 10',
      reward: 150
    },
    'perfectionist': {
      id: 'perfectionist',
      emoji: '✨',
      name: 'Perfeccionista',
      description: 'Completar 100% de tareas de un día',
      condition: 'perfectDays >= 1',
      reward: 200
    }
  };

  // Check for new achievements
  static async checkAchievements(stats, user, unlockedIds) {
    const newAchievements = [];
    
    for (const [key, achievement] of Object.entries(this.achievements)) {
      if (unlockedIds.includes(achievement.id)) {
        continue; // Already unlocked
      }
      
      // Evaluate condition
      if (this.evaluateCondition(achievement.condition, stats, user)) {
        newAchievements.push(achievement);
      }
    }
    
    return newAchievements;
  }

  // Evaluate achievement condition
  static evaluateCondition(condition, stats, user) {
    // Replace variables with actual values
    let expr = condition
      .replace('completedTasks', stats.completedTasks)
      .replace('maxHabitStreak', stats.maxHabitStreak || 0)
      .replace('level', user.level)
      .replace('earlyBirdTasks', stats.earlyBirdTasks || 0)
      .replace('nightOwlTasks', stats.nightOwlTasks || 0)
      .replace('weekendTasks', stats.weekendTasks || 0)
      .replace('perfectDays', stats.perfectDays || 0);
    
    try {
      return Function('"use strict"; return (' + expr + ')')();
    } catch (e) {
      console.error('Error evaluating condition:', condition, e);
      return false;
    }
  }

  // Get achievement by ID
  static getAchievement(id) {
    return this.achievements[id];
  }

  // Get all achievements
  static getAllAchievements() {
    return Object.values(this.achievements);
  }

  // Calculate rewards from achievements
  static calculateAchievementReward(achievementIds) {
    let totalXP = 0;
    
    achievementIds.forEach(id => {
      const achievement = this.getAchievement(id);
      if (achievement) {
        totalXP += achievement.reward;
      }
    });
    
    return totalXP;
  }
}
