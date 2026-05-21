// === EL MÉTODO · UI COMPONENTS ===
// Reusable UI rendering functions

class UI {
  static renderTodayView(data) {
    const { user, tasks, habits, completionPct, maxStreak, activityToday, allActivity, today } = data;
    
    const tasksHtml = tasks.map(task => this.renderTaskItem(task)).join('');
    const habitsHtml = habits.map(habit => this.renderHabitItem(habit)).join('');
    const heatmapHtml = this.renderHeatmap(allActivity);
    
    return `
      <div class="hero">
        <div class="hero-top">
          <div>
            <div class="greeting">Hola, ${user.name}</div>
            <div class="date">${Utils.formatDate(today)}</div>
          </div>
          <div class="level-badge">
            <div class="lvl-num">${user.level}</div>
            <div class="lvl-label">NIVEL</div>
          </div>
        </div>
        
        <div class="ring-row">
          <div class="ring-pct">${completionPct}%</div>
          <div>
            <div class="ring-detail">Completado hoy</div>
            <div class="ring-detail" style="font-size: 11px; margin-top: 4px;">${tasks.filter(t => t.status === 'completed').length}/${tasks.length} tareas</div>
          </div>
        </div>
        
        <div class="xp-bar">
          <div class="xp-fill" style="width: ${Math.round((user.xp / user.xpToNextLevel) * 100)}%"></div>
        </div>
        <div style="font-size: 11px; color: var(--text-tertiary); margin-top: 6px;">XP: ${user.xp}/${user.xpToNextLevel}</div>
        
        ${maxStreak > 0 ? `
          <div class="streak-row">
            <div class="chip chip-fire"><span>🔥</span> <span class="chip-num">${maxStreak}</span> día${maxStreak !== 1 ? 's' : ''}</div>
          </div>
        ` : ''}
      </div>
      
      <div style="margin: 16px 0;">
        <h3 style="margin-bottom: 8px;">📅 Tareas de hoy</h3>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${tasksHtml || '<div class="empty-fun"><span class="e-emoji">✨</span>Sin tareas por ahora</div>'}
        </div>
        <button data-add-task style="width: 100%; margin-top: 8px; padding: 10px; background: var(--primary-bg); color: var(--primary-fg); border: 0.5px dashed var(--primary); border-radius: var(--r-md); font-family: inherit; cursor: pointer; font-size: 13px; font-weight: 500;">+ Agregar tarea</button>
      </div>
      
      ${habits.length > 0 ? `
        <div style="margin: 16px 0;">
          <h3 style="margin-bottom: 8px;">🔥 Hábitos</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            ${habitsHtml}
          </div>
        </div>
      ` : ''}
      
      <div class="heatmap-block">
        <div class="heatmap-title">Actividad del año</div>
        ${heatmapHtml}
      </div>
    `;
  }

  static renderTaskItem(task) {
    const areaEmoji = {
      metodo: '🟣',
      salud: '🟠',
      rel: '🟢',
      trabajo: '🔵',
      ahorro: '🟡',
      proyectos: '🩷'
    }[task.area] || '•';
    
    return `
      <div class="mt-item ${task.status === 'completed' ? 'done' : ''}" data-task-id="${task.id}">
        <button data-task-complete="${task.id}" style="background: none; border: none; cursor: pointer; padding: 0; font-size: 16px;">
          ${task.status === 'completed' ? '✅' : '⭕'}
        </button>
        <span class="txt" style="flex: 1;">${task.title}</span>
        <span style="font-size: 11px; color: var(--text-tertiary);">${areaEmoji}</span>
        <button data-task-delete="${task.id}" class="x" title="Eliminar">✕</button>
      </div>
    `;
  }

  static renderHabitItem(habit) {
    return `
      <div style="background: var(--bg-secondary); border: 0.5px solid var(--border-secondary); border-radius: var(--r-md); padding: 12px; cursor: pointer; transition: all 0.2s;" data-habit-complete="${habit.id}" onclick="app.completeHabit(${habit.id})">
        <div style="font-size: 20px; margin-bottom: 6px;">${habit.emoji}</div>
        <div style="font-size: 12px; font-weight: 500; color: var(--text-primary);">${habit.name}</div>
        <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">
          🔥 <strong>${habit.streak}</strong> días
        </div>
      </div>
    `;
  }

  static renderHeatmap(allActivity) {
    if (!allActivity || allActivity.length === 0) {
      return '<div style="color: var(--text-tertiary); font-size: 12px; padding: 20px; text-align: center;">Sin datos de actividad</div>';
    }
    
    // Create 52 weeks (columns) x 7 days (rows)
    const weeks = {};
    const today = new Date();
    
    // Initialize all dates from last year to today
    for (let i = 364; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const weekNum = Math.floor(i / 7);
      
      if (!weeks[weekNum]) weeks[weekNum] = [];
      
      const activity = allActivity.find(a => a.date === dateStr);
      const level = activity ? activity.level : 0;
      
      weeks[weekNum].push({
        date: dateStr,
        level,
        dayOfWeek: date.getDay()
      });
    }
    
    let html = '<div class="heatmap-grid">';
    
    Object.keys(weeks).sort((a, b) => a - b).forEach(weekNum => {
      html += '<div class="heatmap-col">';
      weeks[weekNum].forEach(day => {
        html += `<div class="heatmap-cell lvl-${day.level}" title="${day.date}: nivel ${day.level}"></div>`;
      });
      html += '</div>';
    });
    
    html += '</div>';
    
    return html;
  }

  static renderWeekView(stats) {
    const days = ['Hoy', 'Ayer', 'Hace 2 días', 'Hace 3 días', 'Hace 4 días', 'Hace 5 días', 'Hace 6 días'];
    
    const dates = Object.keys(stats).sort().reverse();
    
    let html = `
      <div class="section-head">
        <h1>📊 Semana</h1>
      </div>
    `;
    
    html += '<div style="padding: 0 16px;">';
    
    dates.forEach((date, idx) => {
      const stat = stats[date];
      const barWidth = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;
      
      html += `
        <div style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px;">
            <span style="color: var(--text-secondary);">${days[idx]}</span>
            <span style="color: var(--text-primary); font-weight: 500;">${stat.completed}/${stat.total}</span>
          </div>
          <div style="height: 20px; background: var(--bg-secondary); border-radius: 999px; overflow: hidden;">
            <div style="height: 100%; width: ${barWidth}%; background: linear-gradient(90deg, var(--primary), var(--primary-fg)); transition: width 0.3s;"></div>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    
    return html;
  }

  static renderGoalsView(data) {
    const { activeGoals, completedGoals } = data;
    
    let html = `
      <div class="section-head">
        <h1>🎯 Metas</h1>
      </div>
    `;
    
    if (activeGoals.length > 0) {
      html += '<div style="padding: 0 16px;">';
      html += '<h3 style="margin-bottom: 8px; font-size: 14px; color: var(--text-secondary);">ACTIVAS</h3>';
      
      activeGoals.forEach(goal => {
        const daysLeft = goal.dueDate ? Math.ceil((new Date(goal.dueDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
        
        html += `
          <div style="background: var(--bg-secondary); border: 0.5px solid var(--border-secondary); border-radius: var(--r-md); padding: 12px; margin-bottom: 8px;">
            <div style="font-weight: 500; margin-bottom: 6px;">${goal.title}</div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 8px;">${goal.description || 'Sin descripción'}</div>
            <div style="height: 6px; background: rgba(0,0,0,0.1); border-radius: 999px; overflow: hidden;">
              <div style="height: 100%; width: ${goal.progress}%; background: var(--primary); transition: width 0.3s;"></div>
            </div>
            <div style="font-size: 11px; color: var(--text-tertiary); margin-top: 6px; display: flex; justify-content: space-between;">
              <span>${goal.progress}%</span>
              ${daysLeft !== null ? `<span>${daysLeft} días</span>` : '<span>Sin fecha</span>'}
            </div>
          </div>
        `;
      });
      
      html += '</div>';
    }
    
    if (completedGoals.length > 0) {
      html += '<div style="padding: 0 16px; margin-top: 16px;">';
      html += '<h3 style="margin-bottom: 8px; font-size: 14px; color: var(--text-secondary);">COMPLETADAS</h3>';
      
      completedGoals.forEach(goal => {
        html += `
          <div style="background: var(--rel-bg); border: 0.5px solid var(--rel); border-radius: var(--r-md); padding: 12px; margin-bottom: 8px; opacity: 0.7;">
            <div style="font-weight: 500; text-decoration: line-through; color: var(--rel-fg);">✅ ${goal.title}</div>
          </div>
        `;
      });
      
      html += '</div>';
    }
    
    if (activeGoals.length === 0 && completedGoals.length === 0) {
      html += '<div class="empty-fun" style="padding: 40px 20px;"><span class="e-emoji">🎯</span>Sin metas aún. ¡Crea una!</div>';
    }
    
    return html;
  }

  static renderAchievementsView(data) {
    const { unlockedIds, allAchievements } = data;
    
    let html = `
      <div class="section-head">
        <h1>🏆 Logros</h1>
      </div>
      <div style="padding: 0 16px;">
    `;
    
    allAchievements.forEach(ach => {
      const isUnlocked = unlockedIds.includes(ach.id);
      
      html += `
        <div style="background: ${isUnlocked ? 'var(--primary-bg)' : 'var(--bg-secondary)'}; border: 0.5px solid ${isUnlocked ? 'var(--primary)' : 'var(--border-secondary)'}; border-radius: var(--r-md); padding: 12px; margin-bottom: 8px; opacity: ${isUnlocked ? '1' : '0.5'}; transition: all 0.2s;">
          <div style="display: flex; gap: 10px; align-items: center;">
            <div style="font-size: 24px;">${ach.emoji}</div>
            <div style="flex: 1;">
              <div style="font-weight: 500; color: var(--text-primary);">${ach.name}</div>
              <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">${ach.desc}</div>
              ${!isUnlocked ? '<div style="font-size: 10px; color: var(--text-tertiary); margin-top: 4px;">🔒 Bloqueado</div>' : ''}
            </div>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    
    return html;
  }

  static showLevelUp(level) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, var(--primary), var(--primary-fg));
      color: white;
      padding: 16px 20px;
      border-radius: var(--r-md);
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(127,119,221,0.3);
      z-index: 9999;
      animation: slideIn 0.3s ease;
    `;
    toast.innerHTML = `⭐ ¡NIVEL ${level}! ⭐`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  static showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      bottom: 100px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--bg-secondary);
      color: var(--text-primary);
      padding: 12px 16px;
      border-radius: var(--r-md);
      border: 0.5px solid var(--border-secondary);
      font-size: 13px;
      z-index: 9999;
      animation: slideUp 0.3s ease;
    `;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideDown 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }
}

// Add animations to style
const style = document.createElement('style');
style.innerHTML = `
  @keyframes slideIn {
    from { opacity: 0; transform: translateX(100%); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes slideOut {
    from { opacity: 1; transform: translateX(0); }
    to { opacity: 0; transform: translateX(100%); }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateX(-50%) translateY(10px); }
    to { opacity: 1; transform: translateX(-50%) translateY(0); }
  }
  @keyframes slideDown {
    from { opacity: 1; transform: translateX(-50%) translateY(0); }
    to { opacity: 0; transform: translateX(-50%) translateY(10px); }
  }
`;
document.head.appendChild(style);
