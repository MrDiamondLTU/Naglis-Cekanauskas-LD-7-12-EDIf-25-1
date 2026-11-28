/* ===== 12 LD – Įgūdžių progreso modulis ===== */
document.addEventListener('DOMContentLoaded', function () {

  if (!document.getElementById('skills-progress')) return; // tik skills.html puslapyje

  /* ---------- Duomenys ---------- */
  const STATUSES = ['Planuojama', 'Mokomasi', 'Atlikta'];
  const STORAGE_KEY = 'skillStates';

  // Pradinė būsena (XP 20–80, iš viso 375 XP)
  const defaultSkills = [
    { id: 1, name: 'HTML ir CSS',       status: 'Atlikta',    xp: 40 },
    { id: 2, name: 'Git ir GitHub',     status: 'Atlikta',    xp: 30 },
    { id: 3, name: 'MATLAB',            status: 'Atlikta',    xp: 50 },
    { id: 4, name: 'JavaScript',        status: 'Mokomasi',   xp: 60 },
    { id: 5, name: 'Bootstrap',         status: 'Mokomasi',   xp: 25 },
    { id: 6, name: 'Python',            status: 'Planuojama', xp: 70 },
    { id: 7, name: 'SQL duomenų bazės', status: 'Planuojama', xp: 45 },
    { id: 8, name: 'React',             status: 'Planuojama', xp: 55 }
  ];

  // Lygiai ir rangai
  const LEVELS = [
    { level: 1, min: 0,   max: 50,       rank: 'Pradedantysis' },
    { level: 2, min: 50,  max: 150,      rank: 'Praktikantas' },
    { level: 3, min: 150, max: 300,      rank: 'Specialistas' },
    { level: 4, min: 300, max: Infinity, rank: 'Profesionalas' }
  ];

  // Pasiekimai
  const achievements = [
    { title: 'Įgūdžių atradėjas', desc: 'Atlikite bent 1 įgūdį',    icon: 'bi-compass',
      check: function (p) { return p.doneCount >= 1; } },
    { title: 'Įgūdžių meistras',  desc: 'Atlikite bent 4 įgūdžius', icon: 'bi-tools',
      check: function (p) { return p.doneCount >= 4; } },
    { title: 'Įgūdžių ekspertas', desc: 'Pasiekite 4 lygį',          icon: 'bi-trophy',
      check: function (p) { return p.level === 4; } }
  ];

  let skills = loadSkills();

  /* ---------- Local Storage ---------- */
  function loadSkills() {
    const copy = defaultSkills.map(function (s) { return Object.assign({}, s); });
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return copy; // nėra išsaugotų duomenų -> pradinė būsena

    try {
      const states = JSON.parse(saved); // pvz. { "1": "Atlikta", "2": "Mokomasi", ... }
      copy.forEach(function (skill) {
        if (STATUSES.includes(states[skill.id])) skill.status = states[skill.id];
      });
    } catch (e) {
      localStorage.removeItem(STORAGE_KEY);
    }
    return copy;
  }

  function saveSkills() {
    const states = {};
    skills.forEach(function (skill) { states[skill.id] = skill.status; });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
  }

  /* ---------- Kortelių atvaizdavimas ---------- */
  function renderSkills() {
    STATUSES.forEach(function (status) {
      const key = status.toLowerCase();
      const column = document.getElementById('col-' + key);
      column.innerHTML = '';

      const inColumn = skills.filter(function (s) { return s.status === status; });
      document.getElementById('count-' + key).textContent = inColumn.length;

      inColumn.forEach(function (skill) {
        column.appendChild(createSkillCard(skill));
      });
    });
  }

  function createSkillCard(skill) {
    const card = document.createElement('div');
    card.className = 'sp-skill sp-skill-' + skill.status.toLowerCase();

    const top = document.createElement('div');
    top.className = 'sp-skill-top';

    const name = document.createElement('span');
    name.className = 'sp-skill-name';
    name.textContent = skill.name;

    const xp = document.createElement('span');
    xp.className = 'sp-skill-xp';
    xp.textContent = skill.xp + ' XP';

    top.appendChild(name);
    top.appendChild(xp);

    // Būsenos keitimo mygtukai
    const buttons = document.createElement('div');
    buttons.className = 'sp-skill-buttons';
    STATUSES.forEach(function (status) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sp-status-btn';
      btn.textContent = status;
      if (status === skill.status) {
        btn.classList.add('active');
        btn.disabled = true;
      }
      btn.addEventListener('click', function () {
        changeStatus(skill.id, status);
      });
      buttons.appendChild(btn);
    });

    card.appendChild(top);
    card.appendChild(buttons);
    return card;
  }

  /* ---------- Būsenos keitimas ---------- */
  function changeStatus(id, newStatus) {
    const skill = skills.find(function (s) { return s.id === id; });
    skill.status = newStatus;
    saveSkills();
    updateAll();
  }

  /* ---------- XP, lygis, rangas ---------- */
  function calculateXp() {
    return skills
      .filter(function (s) { return s.status === 'Atlikta'; })
      .reduce(function (sum, s) { return sum + s.xp; }, 0);
  }

  function getLevelInfo(xp) {
    if (xp >= 300) {
      return LEVELS[3];
    } else if (xp >= 150) {
      return LEVELS[2];
    } else if (xp >= 50) {
      return LEVELS[1];
    } else {
      return LEVELS[0];
    }
  }

  function updateProgress(xp, levelInfo) {
    document.getElementById('totalXp').textContent = xp;
    document.getElementById('userLevel').textContent = levelInfo.level;
    document.getElementById('userRank').textContent = levelInfo.rank;

    let percent;
    let text;
    if (levelInfo.level === 4) {
      percent = 100;
      text = 'Pasiektas maksimalus lygis!';
    } else {
      percent = Math.round((xp - levelInfo.min) / (levelInfo.max - levelInfo.min) * 100);
      text = xp + ' / ' + levelInfo.max + ' XP iki ' + (levelInfo.level + 1) +
             ' lygio (' + percent + '%)';
    }
    document.getElementById('xpProgressFill').style.width = percent + '%';
    document.getElementById('xpProgressText').textContent = text;
  }

  /* ---------- Ikonėlė pagal lygį ---------- */
  function updateAvatar(level) {
    const avatar = document.getElementById('userAvatar');
    let src;
    if (level === 1) {
      src = 'assets/img/avatar-1.svg';
    } else if (level === 2) {
      src = 'assets/img/avatar-2.svg';
    } else if (level === 3) {
      src = 'assets/img/avatar-3.svg';
    } else {
      src = 'assets/img/avatar-4.svg';
    }
    avatar.src = src;
    avatar.alt = 'Vartotojo ikonėlė – ' + level + ' lygis';
  }

  /* ---------- Statistika ---------- */
  function updateStats() {
    const total = skills.length;
    const done = skills.filter(function (s) { return s.status === 'Atlikta'; }).length;
    const percent = total === 0 ? 0 : Math.round(done / total * 100);

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statDone').textContent = done;
    document.getElementById('statPercent').textContent = percent + '%';
    return done;
  }

  /* ---------- Pasiekimai ---------- */
  function renderAchievements(progress) {
    const box = document.getElementById('achievements');
    box.innerHTML = '';

    achievements.forEach(function (a) {
      const unlocked = a.check(progress);

      const item = document.createElement('div');
      item.className = 'sp-achievement' + (unlocked ? ' unlocked' : '');

      const icon = document.createElement('i');
      icon.className = 'bi ' + (unlocked ? a.icon : 'bi-lock-fill');

      const text = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = a.title;
      const desc = document.createElement('small');
      desc.textContent = unlocked ? 'Atrakinta!' : a.desc;
      text.appendChild(title);
      text.appendChild(desc);

      item.appendChild(icon);
      item.appendChild(text);
      box.appendChild(item);
    });
  }

  /* ---------- Viską atnaujina ---------- */
  function updateAll() {
    renderSkills();
    const xp = calculateXp();
    const levelInfo = getLevelInfo(xp);
    updateProgress(xp, levelInfo);
    updateAvatar(levelInfo.level);
    const doneCount = updateStats();
    renderAchievements({ xp: xp, level: levelInfo.level, doneCount: doneCount });
  }

  // Atstatyti pradinę būseną
  document.getElementById('resetSkills').addEventListener('click', function () {
    localStorage.removeItem(STORAGE_KEY);
    skills = loadSkills();
    updateAll();
  });

  updateAll();
});
