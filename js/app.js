/* =========================================================
 * Main App Controller — Vương Quốc Khu Vườn Phép Màu
 * (Parent Login + Multi-Child Profiles + Smart Daily Plan + DB Sync)
 * ========================================================= */
(() => {
  const LAST_CHILD_KEY = 'magical_garden_last_child_v2';

  let state = {
    user: null,
    children: [],
    child: null,
    unlockedStickers: [],
    progress: [],
    logs: [],
    dailyPlan: null
  };

  let remainingSec = 0;
  let timerId = null;
  let gateAnswer = 0;
  let toastTimeout = null;
  let authMode = 'login';
  let addingChild = false;

  const hud = document.getElementById('hud');
  const stage = document.getElementById('stage');

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateSyncBadge() {
    const badge = document.getElementById('sync-badge');
    if (DataAPI.isCloud()) {
      badge.className = 'sync-badge is-cloud';
      badge.textContent = '☁️ Supabase Cloud';
      badge.title = 'Dữ liệu đang đồng bộ tự động trên đám mây Supabase';
    } else {
      badge.className = 'sync-badge';
      badge.textContent = '💾 Lưu trên máy';
      badge.title = 'Chế độ dùng thử trên máy — điền js/config.js để bật Supabase Cloud';
    }
  }

  function updateHud() {
    updateSyncBadge();
    if (!state.child) {
      hud.classList.add('hidden');
      return;
    }
    hud.classList.remove('hidden');
    const c = state.child;
    document.getElementById('star-count').textContent = c.stars;
    document.getElementById('child-avatar').textContent = c.avatar || '👑';
    document.getElementById('child-greeting').textContent = `Chào ${c.name}!`;
    document.getElementById('rest-child-name').textContent = c.name;

    const btnVoice = document.getElementById('btn-voice');
    const btnSfx = document.getElementById('btn-sfx');
    btnVoice.classList.toggle('muted', !c.voice_enabled);
    btnSfx.classList.toggle('muted', !c.sfx_enabled);
    document.getElementById('voice-icon').textContent = c.voice_enabled ? '🗣️' : '🤐';
    document.getElementById('sfx-icon').textContent = c.sfx_enabled ? '🔔' : '🔕';

    const timerPill = document.getElementById('timer-pill');
    const timerDisplay = document.getElementById('timer-display');
    if (c.daily_limit_min === 0) {
      timerPill.classList.add('hidden');
    } else {
      timerPill.classList.remove('hidden');
      timerDisplay.textContent = formatTime(Math.max(0, remainingSec));
      timerPill.classList.toggle('warning', remainingSec <= 120);
    }
  }

  function startTimer() {
    if (timerId) clearInterval(timerId);
    if (!state.child || state.child.daily_limit_min === 0) return;
    timerId = setInterval(() => {
      if (!state.child || state.child.daily_limit_min === 0) return;
      remainingSec = Math.max(0, remainingSec - 1);
      updateHud();
      if (remainingSec === 0) {
        clearInterval(timerId);
        timerId = null;
        showRestModal();
      }
    }, 1000);
  }

  function resetTimer(minutes) {
    if (!state.child) return;
    state.child.daily_limit_min = minutes;
    remainingSec = minutes > 0 ? minutes * 60 : 0;
    updateHud();
    if (minutes > 0) startTimer();
    else if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function showRestModal() {
    AudioEngine.sparkle();
    AudioEngine.speak(`Đến giờ nghỉ mắt rồi! ${state.child?.name || 'Bé'} vươn vai và uống nước nhé!`);
    document.getElementById('rest-modal').classList.remove('hidden');
  }

  function showToast(text, avatar = '🧚') {
    const el = document.getElementById('mascot-toast');
    document.getElementById('toast-avatar').textContent = avatar;
    document.getElementById('toast-text').textContent = text;
    el.classList.remove('hidden');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function burstConfetti(originEl) {
    const layer = document.getElementById('confetti-layer');
    const emojis = ['⭐', '✨', '🌸', '💖', '🌟', '🦋'];
    let ox = window.innerWidth / 2;
    let oy = window.innerHeight / 2;
    if (originEl && originEl.getBoundingClientRect) {
      const r = originEl.getBoundingClientRect();
      ox = r.left + r.width / 2;
      oy = r.top + r.height / 2;
    }
    for (let i = 0; i < 16; i++) {
      const bit = document.createElement('span');
      bit.className = 'confetti-bit';
      bit.textContent = emojis[i % emojis.length];
      bit.style.left = `${ox}px`;
      bit.style.top = `${oy}px`;
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
      const dist = 75 + Math.random() * 110;
      bit.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      bit.style.setProperty('--dy', `${Math.sin(angle) * dist - 40}px`);
      bit.style.setProperty('--rot', `${(Math.random() - 0.5) * 240}deg`);
      layer.appendChild(bit);
      setTimeout(() => bit.remove(), 1200);
    }
  }

  function todayStarsCount() {
    const today = DataAPI.todayStr();
    return (state.logs || [])
      .filter((l) => l.study_date === today)
      .reduce((sum, l) => sum + (l.stars_earned || 0), 0);
  }

  function todayCategoryCount(cat) {
    const today = DataAPI.todayStr();
    return (state.logs || []).filter((l) => l.study_date === today && l.category === cat && l.is_correct).length;
  }

  // ============ DAILY MISSION PLAN (Tự đổi bài mới mỗi ngày) ============
  async function ensureDailyPlan() {
    if (!state.child) return;
    if (state.dailyPlan && state.dailyPlan.plan_date === DataAPI.todayStr()) return;

    const pickedStory = DataAPI.pickSmartItem(
      AppData.stories,
      (s) => s.id,
      'story',
      state.progress,
      state.logs
    ) || AppData.stories[0];

    const tasks = [
      { id: 't_syll', emoji: '🧩', title: 'Ghép 2 tiếng mới', category: 'syllable', goal: 2, view: 'letters', tab: 'syllable' },
      { id: 't_math', emoji: '➕', title: 'Giải 3 bài toán mới', category: 'math', goal: 3, view: 'math', tab: 'calc' },
      { id: 't_read', emoji: '📖', title: 'Đọc 1 câu hiểu nghĩa', category: 'reading', goal: 1, view: 'letters', tab: 'reading' },
      { id: 't_story', emoji: '🌷', title: `Truyện: ${pickedStory.title}`, category: 'story', goal: 1, view: 'story', tab: 'stories', itemId: pickedStory.id }
    ];
    state.dailyPlan = await DataAPI.saveDailyPlan(state.child.id, tasks, 0);
  }

  // ============ RECORD LESSON & UPDATE DB ============
  async function recordLesson(category, itemKey, isCorrect, starsEarned = 0) {
    if (!state.child) return;
    const existing = state.progress.find((p) => p.category === category && p.item_key === itemKey) || null;
    const { progressRow, logRow } = await DataAPI.recordAttempt(state.child.id, {
      category,
      itemKey,
      isCorrect,
      starsEarned,
      existingProgress: existing
    });

    const pIdx = state.progress.findIndex((p) => p.category === category && p.item_key === itemKey);
    if (pIdx >= 0) state.progress[pIdx] = progressRow;
    else state.progress.push(progressRow);
    state.logs.unshift(logRow);

    if (state.dailyPlan && state.dailyPlan.tasks_json) {
      const done = state.dailyPlan.tasks_json.filter((t) => todayCategoryCount(t.category) >= t.goal).length;
      if (done !== state.dailyPlan.completed_count) {
        state.dailyPlan.completed_count = done;
        DataAPI.saveDailyPlan(state.child.id, state.dailyPlan.tasks_json, done);
      }
    }
  }

  async function addStars(amount, message, originEl) {
    if (!state.child) return;
    state.child.stars += amount;
    state.child.total_stars_earned += amount;
    updateHud();
    burstConfetti(originEl);
    if (message) showToast(message, '⭐');
    await DataAPI.updateChild(state.child.id, {
      stars: state.child.stars,
      total_stars_earned: state.child.total_stars_earned
    });
  }

  async function purchaseSticker(sticker) {
    if (!state.child) return;
    state.child.stars -= sticker.cost;
    state.unlockedStickers.push(sticker.id);
    updateHud();
    await Promise.all([
      DataAPI.unlockSticker(state.child.id, sticker.id),
      DataAPI.updateChild(state.child.id, { stars: state.child.stars })
    ]);
  }

  async function savePlacedStickers(list) {
    if (!state.child) return;
    state.child.placed_stickers = list;
    await DataAPI.updateChild(state.child.id, { placed_stickers: list });
  }

  async function updateChildSettings(patch) {
    if (!state.child) return;
    const updated = await DataAPI.updateChild(state.child.id, patch);
    if (updated) {
      state.child = { ...state.child, ...updated };
      const idx = state.children.findIndex((x) => x.id === state.child.id);
      if (idx >= 0) state.children[idx] = state.child;
    } else {
      state.child = { ...state.child, ...patch };
    }
    if (patch.daily_limit_min !== undefined) resetTimer(patch.daily_limit_min);
    updateHud();
  }

  async function resetCurrentChild() {
    if (!state.child) return;
    await DataAPI.resetChildProgress(state.child.id);
    await selectChild(state.child.id);
    showToast('Đã đặt lại hành trình mới cho bé!', '🌱');
  }

  async function deleteChild(childId) {
    await DataAPI.deleteChild(childId);
    state.children = await DataAPI.listChildren(state.user.id);
    if (state.child?.id === childId) {
      if (state.children.length > 0) await selectChild(state.children[0].id);
      else go('profiles');
    }
  }

  // ============ AUTH & PROFILE SCREENS ============
  function renderAuth(errorMsg = '', successMsg = '') {
    state.child = null;
    updateHud();
    const isCloud = DataAPI.isCloud();
    stage.innerHTML = `
      <div class="auth-shell">
        <div class="auth-hero-icon">🏰✨</div>
        <h1 class="auth-title">Vương Quốc Phép Màu</h1>
        <p class="auth-sub">Bố mẹ đăng nhập một lần — mỗi bé có hồ sơ, bộ sticker và lịch sử bài học riêng biệt!</p>
        <div class="auth-mode-note ${isCloud ? 'is-cloud' : ''}">
          ${isCloud ? '☁️ Đang kết nối Supabase Cloud (đồng bộ đa thiết bị)' : '💾 Chế độ dùng thử trên máy (điền js/config.js để bật Supabase)'}
        </div>

        <div class="auth-tabs">
          <button class="auth-tab ${authMode === 'login' ? 'active' : ''}" id="tab-login">Đăng nhập</button>
          <button class="auth-tab ${authMode === 'register' ? 'active' : ''}" id="tab-register">Tạo tài khoản</button>
        </div>

        ${errorMsg ? `<div class="auth-error">${errorMsg}</div>` : ''}
        ${successMsg ? `<div class="auth-success">${successMsg}</div>` : ''}

        <form class="auth-form" id="auth-form">
          <div class="form-row">
            <label for="auth-email">Email phụ huynh:</label>
            <input id="auth-email" type="email" class="text-input" placeholder="vidu: bome@gmail.com" required />
          </div>
          <div class="form-row">
            <label for="auth-pass">Mật khẩu (tối thiểu 6 ký tự):</label>
            <input id="auth-pass" type="password" class="text-input" placeholder="••••••" minlength="6" required />
          </div>
          <button type="submit" class="big-btn btn-pink" style="width:100%;margin-top:6px;">
            ${authMode === 'login' ? '✨ Vào Vương Quốc' : '🌸 Đăng ký & Tạo hồ sơ bé'}
          </button>
        </form>
      </div>
    `;

    stage.querySelector('#tab-login').onclick = () => { authMode = 'login'; renderAuth(); };
    stage.querySelector('#tab-register').onclick = () => { authMode = 'register'; renderAuth(); };
    stage.querySelector('#auth-form').onsubmit = async (e) => {
      e.preventDefault();
      const email = stage.querySelector('#auth-email').value;
      const pass = stage.querySelector('#auth-pass').value;
      try {
        if (authMode === 'login') {
          state.user = await DataAPI.signIn(email, pass);
        } else {
          const res = await DataAPI.signUp(email, pass);
          if (res.needsEmailConfirm) {
            renderAuth('', 'Đã gửi email xác nhận! Bố mẹ kiểm tra hộp thư rồi đăng nhập nhé.');
            return;
          }
          state.user = res.user;
        }
        AudioEngine.correct();
        state.children = await DataAPI.listChildren(state.user.id);
        addingChild = state.children.length === 0;
        go('profiles');
      } catch (err) {
        AudioEngine.retry();
        renderAuth(err.message || 'Có lỗi xảy ra, bố mẹ thử lại nhé!');
      }
    };
  }

  function renderProfiles() {
    if (!state.user) return renderAuth();
    hud.classList.add('hidden');
    let pickedAvatar = AppData.avatars[0];

    stage.innerHTML = `
      <div class="profiles-shell">
        <div style="font-size:52px;margin-bottom:4px;">👑✨</div>
        <h1 class="hero-title" style="margin-bottom:6px;">Hôm nay bé nào học nhỉ?</h1>
        <p class="hero-sub" style="margin-bottom:10px;">
          Tài khoản: <strong>${state.user.email}</strong>
          &nbsp;•&nbsp; <button class="soft-link-btn" id="btn-prof-logout">Đăng xuất</button>
        </p>

        <div class="profiles-grid">
          ${state.children.map((ch) => `
            <button class="profile-card" data-pick-child="${ch.id}">
              <div class="p-avatar">${ch.avatar || '👑'}</div>
              <div class="p-name">${ch.name}</div>
              <div class="p-meta">⭐ ${ch.total_stars_earned} sao</div>
            </button>
          `).join('')}

          <button class="profile-card add-card" id="btn-show-add-child">
            <div class="p-avatar" style="background:#f3ecfc;font-size:38px;">➕</div>
            <div class="p-name">Thêm bé mới</div>
            <div style="font-size:13px;font-weight:700;">Tạo hồ sơ học riêng</div>
          </button>
        </div>

        <div class="panel ${addingChild ? '' : 'hidden'}" id="add-child-panel" style="max-width:460px;margin:0 auto;text-align:left;">
          <h3 style="margin:0 0 12px;font-size:20px;font-weight:900;color:#7450dc;">🌱 Tạo hồ sơ bé mới</h3>
          <form id="add-child-form">
            <div class="form-row">
              <label for="new-child-name">Tên gọi của bé:</label>
              <input id="new-child-name" class="text-input" placeholder="Ví dụ: An Hà, Bống, Bắp..." maxlength="24" required />
            </div>
            <div class="form-row">
              <label for="new-child-year">Năm sinh (tùy chọn):</label>
              <input id="new-child-year" class="text-input" type="number" min="2015" max="2025" value="2021" />
            </div>
            <div class="form-row">
              <label>Chọn bạn đại diện dễ thương:</label>
              <div class="avatar-picker" id="new-avatar-picker">
                ${AppData.avatars.map((av) => `
                  <button type="button" class="avatar-choice ${av === pickedAvatar ? 'selected' : ''}" data-av="${av}">${av}</button>
                `).join('')}
              </div>
            </div>
            <div style="display:flex;gap:10px;margin-top:14px;">
              <button type="submit" class="big-btn btn-mint" style="flex:1;">Bắt đầu học ✨</button>
              ${state.children.length ? `<button type="button" class="big-btn btn-soft" id="btn-cancel-add">Hủy</button>` : ''}
            </div>
          </form>
        </div>
      </div>
    `;

    stage.querySelector('#btn-prof-logout').onclick = logout;
    stage.querySelectorAll('[data-pick-child]').forEach((btn) => {
      btn.onclick = () => selectChild(btn.dataset.pickChild);
    });
    stage.querySelector('#btn-show-add-child').onclick = () => {
      addingChild = true;
      stage.querySelector('#add-child-panel').classList.remove('hidden');
      stage.querySelector('#new-child-name').focus();
    };
    const cancelBtn = stage.querySelector('#btn-cancel-add');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        addingChild = false;
        stage.querySelector('#add-child-panel').classList.add('hidden');
      };
    }
    stage.querySelectorAll('#new-avatar-picker .avatar-choice').forEach((b) => {
      b.onclick = () => {
        pickedAvatar = b.dataset.av;
        stage.querySelectorAll('#new-avatar-picker .avatar-choice').forEach((x) => x.classList.toggle('selected', x === b));
      };
    });
    stage.querySelector('#add-child-form').onsubmit = async (e) => {
      e.preventDefault();
      const name = stage.querySelector('#new-child-name').value.trim();
      const year = stage.querySelector('#new-child-year').value;
      if (!name) return;
      const created = await DataAPI.createChild(state.user.id, { name, avatar: pickedAvatar, birth_year: year });
      state.children.push(created);
      addingChild = false;
      AudioEngine.fanfare();
      await selectChild(created.id);
    };
  }

  async function selectChild(childId) {
    const child = state.children.find((c) => c.id === childId);
    if (!child) return;
    state.child = child;
    try { localStorage.setItem(LAST_CHILD_KEY, childId); } catch {}
    const bundle = await DataAPI.loadChildBundle(childId);
    state.unlockedStickers = bundle.unlockedStickers;
    state.progress = bundle.progress;
    state.logs = bundle.logs;
    state.dailyPlan = bundle.dailyPlan;
    await ensureDailyPlan();

    AudioEngine.setSfx(child.sfx_enabled);
    AudioEngine.setVoice(child.voice_enabled);
    resetTimer(child.daily_limit_min);
    updateHud();
    go('home');
  }

  async function logout() {
    await DataAPI.signOut();
    if (timerId) { clearInterval(timerId); timerId = null; }
    state = { user: null, children: [], child: null, unlockedStickers: [], progress: [], logs: [], dailyPlan: null };
    try { localStorage.removeItem(LAST_CHILD_KEY); } catch {}
    authMode = 'login';
    renderAuth();
  }

  // ============ HOME MAP ============
  function castleSvgArt() {
    return `
      <svg class="castle-svg" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="wallPink" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fff4fa"/>
            <stop offset="100%" stop-color="#ffd5e8"/>
          </linearGradient>
          <linearGradient id="roofLav" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#b79cff"/>
            <stop offset="100%" stop-color="#ff7bb3"/>
          </linearGradient>
          <linearGradient id="doorGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe082"/>
            <stop offset="100%" stop-color="#f7a928"/>
          </linearGradient>
        </defs>
        <circle cx="130" cy="118" r="90" fill="rgba(255,255,255,0.62)"/>
        <text x="38" y="64" font-size="22">✨</text>
        <text x="200" y="54" font-size="20">⭐</text>
        <text x="210" y="138" font-size="18">🌸</text>
        <text x="26" y="152" font-size="18">🦋</text>
        <ellipse cx="130" cy="196" rx="108" ry="20" fill="#a8ebc0"/>
        <rect x="48" y="108" width="44" height="84" rx="6" fill="url(#wallPink)" stroke="#ffffff" stroke-width="3"/>
        <polygon points="40,110 70,62 100,110" fill="url(#roofLav)" stroke="#ffffff" stroke-width="3"/>
        <rect x="168" y="108" width="44" height="84" rx="6" fill="url(#wallPink)" stroke="#ffffff" stroke-width="3"/>
        <polygon points="160,110 190,62 220,110" fill="url(#roofLav)" stroke="#ffffff" stroke-width="3"/>
        <rect x="86" y="88" width="88" height="106" rx="8" fill="url(#wallPink)" stroke="#ffffff" stroke-width="3.5"/>
        <polygon points="76,90 130,24 184,90" fill="url(#roofLav)" stroke="#ffffff" stroke-width="3.5"/>
        <line x1="130" y1="24" x2="130" y2="8" stroke="#9e7bff" stroke-width="4" stroke-linecap="round"/>
        <polygon points="130,9 156,16 130,23" fill="#ffbe3b"/>
        <path d="M108 194 L108 156 Q130 132 152 156 L152 194 Z" fill="url(#doorGold)" stroke="#ffffff" stroke-width="3"/>
        <circle cx="130" cy="116" r="15" fill="#d9f0ff" stroke="#ffffff" stroke-width="3"/>
        <text x="122" y="122" font-size="16">💖</text>
        <rect x="61" y="128" width="18" height="24" rx="9" fill="#d9f0ff" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="181" y="128" width="18" height="24" rx="9" fill="#d9f0ff" stroke="#ffffff" stroke-width="2.5"/>
      </svg>
    `;
  }

  function renderHome() {
    const c = state.child;
    const goal = 10;
    const todayStars = todayStarsCount();
    const pct = Math.min(100, Math.round((todayStars / goal) * 100));
    const tasks = state.dailyPlan?.tasks_json || [];
    const todayLabel = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' });

    stage.innerHTML = `
      <section class="hero-card">
        <div>
          <span class="hero-badge">🧚 Hành trang vui vào lớp 1</span>
          <h1 class="hero-title">Chào mừng <span class="accent">${c.name}</span> đến Vương Quốc Phép Màu!</h1>
          <p class="hero-sub">Hôm nay hệ thống đã chọn sẵn các bài học <strong>mới, không lặp lại hôm qua</strong> để con khám phá thật vui!</p>
          <div class="daily-goal-bar">
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%;"></div>
            </div>
            <span class="daily-goal-text">Mục tiêu hôm nay: ${todayStars}/${goal} ⭐</span>
          </div>
        </div>
        <div class="hero-art">${castleSvgArt()}</div>
      </section>

      <section class="daily-mission-card">
        <div class="mission-head">
          <h2>🎯 Nhiệm vụ hôm nay của ${c.name}</h2>
          <span class="mission-date-pill">📅 ${todayLabel}</span>
        </div>
        <div class="mission-grid">
          ${tasks.map((t, idx) => {
            const doneVal = todayCategoryCount(t.category);
            const isDone = doneVal >= t.goal;
            return `
              <button class="mission-item ${isDone ? 'done' : ''}" data-tidx="${idx}">
                <span class="m-emo">${t.emoji}</span>
                <div>
                  <div class="m-title">${t.title}</div>
                  <div class="m-sub">${Math.min(doneVal, t.goal)}/${t.goal} hoàn thành</div>
                </div>
                <span class="mission-check">${isDone ? '✓' : '➜'}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <section class="islands-grid">
        <button class="island-card island-letters" data-go="letters">
          <span class="island-level-tag">Tiếng Việt</span>
          <div class="island-emoji-badge">🌸</div>
          <h2 class="island-title">Đảo Chữ Cái</h2>
          <p class="island-desc">29 chữ cái, nghe tìm chữ, ${AppData.syllablePuzzles.length} từ ghép vần & ${AppData.readingQuiz.length} câu đọc hiểu</p>
          <span class="island-cta">Bắt đầu ➜</span>
        </button>

        <button class="island-card island-math" data-go="math">
          <span class="island-level-tag">Toán tư duy</span>
          <div class="island-emoji-badge">🦋</div>
          <h2 class="island-title">Đảo Con Số</h2>
          <p class="island-desc">Đếm 1–10, cộng trừ trực quan, tách–gộp & quy luật vũ trụ</p>
          <span class="island-cta">Khám phá ➜</span>
        </button>

        <button class="island-card island-story" data-go="story">
          <span class="island-level-tag">Đọc hiểu</span>
          <div class="island-emoji-badge">📖</div>
          <h2 class="island-title">Đảo Truyện Kể</h2>
          <p class="island-desc">${AppData.stories.length} truyện ngắn có giọng đọc & ${AppData.facts.length} thẻ khám phá</p>
          <span class="island-cta">Nghe kể ➜</span>
        </button>

        <button class="island-card island-creative" data-go="creative">
          <span class="island-level-tag">Giải trí</span>
          <div class="island-emoji-badge">🎨</div>
          <h2 class="island-title">Khu Sáng Tạo</h2>
          <p class="island-desc">Tô màu phép màu, lật thẻ trí nhớ & đàn cầu vồng vui nhộn</p>
          <span class="island-cta">Chơi ngay ➜</span>
        </button>

        <button class="island-card island-castle" data-go="castle">
          <span class="island-level-tag">Phần thưởng</span>
          <div class="island-emoji-badge">🏰</div>
          <h2 class="island-title">Lâu Đài Sao & Sticker (${state.unlockedStickers.length}/${AppData.stickers.length})</h2>
          <p class="island-desc">Dùng những ngôi sao con kiếm được để mở khóa kỳ lân, nàng tiên, tên lửa và tự trang trí lâu đài riêng!</p>
          <span class="island-cta">Trang trí lâu đài ✨</span>
        </button>
      </section>
    `;

    stage.querySelectorAll('[data-go]').forEach((btn) => {
      btn.onclick = () => go(btn.dataset.go);
    });
    stage.querySelectorAll('[data-tidx]').forEach((btn) => {
      btn.onclick = () => {
        const t = tasks[Number(btn.dataset.tidx)];
        if (!t) return;
        GameViews.setTab(t.view, t.tab, t.itemId || null);
        go(t.view);
      };
    });
  }

  function go(view) {
    AudioEngine.pop();
    stage.style.animation = 'none';
    void stage.offsetHeight;
    stage.style.animation = 'viewFadeIn 0.3s ease';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const api = {
      state,
      go,
      showToast,
      updateHud,
      resetTimer,
      recordLesson,
      addStars,
      purchaseSticker,
      savePlacedStickers,
      updateChildSettings,
      resetCurrentChild,
      selectChild,
      deleteChild,
      logout
    };

    if (view === 'auth') renderAuth();
    else if (view === 'profiles') renderProfiles();
    else if (view === 'home') renderHome();
    else if (view === 'letters') GameViews.renderLetters(stage, api);
    else if (view === 'math') GameViews.renderMath(stage, api);
    else if (view === 'story') GameViews.renderStory(stage, api);
    else if (view === 'creative') GameViews.renderCreative(stage, api);
    else if (view === 'castle') GameViews.renderCastle(stage, api);
    else if (view === 'parent') GameViews.renderParent(stage, api);
  }

  function spawnBackgroundParticles() {
    const layer = document.getElementById('floating-layer');
    const items = ['🌸', '✨', '🦋', '🌼', '⭐', '🌷', '💫'];
    for (let i = 0; i < 14; i++) {
      const el = document.createElement('span');
      el.className = 'float-particle';
      el.textContent = items[i % items.length];
      el.style.left = `${Math.random() * 96}%`;
      el.style.top = `${8 + Math.random() * 78}%`;
      el.style.fontSize = `${14 + Math.random() * 14}px`;
      el.style.animationDuration = `${4.5 + Math.random() * 4.5}s`;
      el.style.animationDelay = `${Math.random() * 4}s`;
      layer.appendChild(el);
    }
  }

  function openParentGate() {
    const a = 5 + Math.floor(Math.random() * 6);
    const b = 4 + Math.floor(Math.random() * 6);
    gateAnswer = a + b;
    document.getElementById('gate-question').textContent = `${a} + ${b} = ?`;
    document.getElementById('gate-input').value = '';
    document.getElementById('gate-error').classList.add('hidden');
    document.getElementById('parent-gate-modal').classList.remove('hidden');
    setTimeout(() => document.getElementById('gate-input').focus(), 100);
  }

  // Wire HUD & Modals
  document.getElementById('btn-home').onclick = () => go('home');
  document.getElementById('btn-castle').onclick = () => go('castle');
  document.getElementById('child-pill').onclick = () => go('profiles');
  document.getElementById('btn-parent').onclick = openParentGate;

  document.getElementById('btn-voice').onclick = async () => {
    if (!state.child) return;
    const next = !state.child.voice_enabled;
    AudioEngine.setVoice(next);
    await updateChildSettings({ voice_enabled: next });
    showToast(next ? 'Đã bật giọng đọc hướng dẫn!' : 'Đã tắt giọng đọc', next ? '🗣️' : '🤐');
  };

  document.getElementById('btn-sfx').onclick = async () => {
    if (!state.child) return;
    const next = !state.child.sfx_enabled;
    AudioEngine.setSfx(next);
    await updateChildSettings({ sfx_enabled: next });
    if (next) AudioEngine.pop();
  };

  document.getElementById('btn-gate-cancel').onclick = () => {
    document.getElementById('parent-gate-modal').classList.add('hidden');
  };
  document.getElementById('btn-gate-submit').onclick = () => {
    const val = Number(document.getElementById('gate-input').value);
    if (val === gateAnswer) {
      document.getElementById('parent-gate-modal').classList.add('hidden');
      go('parent');
    } else {
      document.getElementById('gate-error').classList.remove('hidden');
    }
  };
  document.getElementById('gate-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('btn-gate-submit').click();
  });

  document.getElementById('btn-rest-close').onclick = () => {
    document.getElementById('rest-modal').classList.add('hidden');
    go('home');
  };
  document.getElementById('btn-rest-extend').onclick = () => {
    document.getElementById('rest-modal').classList.add('hidden');
    remainingSec = 5 * 60;
    updateHud();
    startTimer();
    showToast('Thêm 5 phút vui chơi nhé! ⏰', '✨');
  };

  // Boot Sequence
  async function boot() {
    spawnBackgroundParticles();
    updateSyncBadge();
    try {
      const user = await DataAPI.getSessionUser();
      if (!user) {
        renderAuth();
        return;
      }
      state.user = user;
      state.children = await DataAPI.listChildren(user.id);
      if (state.children.length === 0) {
        addingChild = true;
        renderProfiles();
        return;
      }
      const lastId = localStorage.getItem(LAST_CHILD_KEY);
      const found = state.children.find((c) => c.id === lastId);
      if (found) {
        await selectChild(found.id);
      } else {
        renderProfiles();
      }
    } catch {
      renderAuth();
    }
  }

  boot();
})();
