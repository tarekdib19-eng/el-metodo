// === EL MÉTODO · UTILITIES ===
// Helper functions for dates, formatting, calculations

class Utils {
  // Format date in Spanish
  static formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (dateStr === todayStr) {
      return 'Hoy';
    }
    if (dateStr === yesterdayStr) {
      return 'Ayer';
    }
    
    return date.toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  }

  // Format date with time
  static formatDateTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Get day of week
  static getDayOfWeek(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[date.getDay()];
  }

  // Check if date is today
  static isToday(dateStr) {
    return dateStr === new Date().toISOString().split('T')[0];
  }

  // Check if date is in past
  static isPast(dateStr) {
    return new Date(dateStr) < new Date();
  }

  // Check if date is in future
  static isFuture(dateStr) {
    return new Date(dateStr) > new Date();
  }

  // Get days until date
  static daysUntil(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    const diff = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
    return diff;
  }

  // Get activity level (0-4) based on completed tasks
  static getActivityLevel(tasksCompleted) {
    if (tasksCompleted === 0) return 0;
    if (tasksCompleted <= 2) return 1;
    if (tasksCompleted <= 5) return 2;
    if (tasksCompleted <= 10) return 3;
    return 4;
  }

  // Calculate streak from completion dates
  static calculateStreak(completionDates) {
    if (!completionDates || completionDates.length === 0) return 0;
    
    let streak = 0;
    let currentDate = new Date();
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
    
    const sortedDates = completionDates.map(d => new Date(d + 'T00:00:00')).sort((a, b) => b - a);
    
    for (const date of sortedDates) {
      const diff = Math.ceil((currentDate - date) / (1000 * 60 * 60 * 24));
      
      if (diff === 0 || diff === 1) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return streak;
  }

  // Format duration in human readable format
  static formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d`;
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
  }

  // Debounce function
  static debounce(func, delay) {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  }

  // Throttle function
  static throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Get random element from array
  static randomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Get random number between min and max
  static randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // Color from area
  static getAreaColor(area) {
    const colors = {
      metodo: '#7F77DD',
      salud: '#D85A30',
      rel: '#1D9E75',
      trabajo: '#3B82F6',
      ahorro: '#EF9F27',
      proyectos: '#EC4899'
    };
    return colors[area] || '#7F77DD';
  }

  // Get area emoji
  static getAreaEmoji(area) {
    const emojis = {
      metodo: '🟣',
      salud: '🟠',
      rel: '🟢',
      trabajo: '🔵',
      ahorro: '🟡',
      proyectos: '🩷'
    };
    return emojis[area] || '•';
  }

  // Get area name
  static getAreaName(area) {
    const names = {
      metodo: 'El Método',
      salud: 'Salud',
      rel: 'Relaciones',
      trabajo: 'Trabajo',
      ahorro: 'Ahorro',
      proyectos: 'Proyectos'
    };
    return names[area] || 'Otro';
  }

  // Validate email
  static isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  // Clone object deeply
  static deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Merge objects
  static merge(obj1, obj2) {
    return { ...obj1, ...obj2 };
  }
}
