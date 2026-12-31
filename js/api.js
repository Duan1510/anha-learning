/* =========================================================
 * Data & Auth Layer (Supabase Cloud + Local Multi-Child Fallback)
 * ========================================================= */
const DataAPI = (() => {
  const LOCAL_DB_KEY = 'magical_garden_local_db_v2';
  const SESSION_KEY = 'magical_garden_session_v2';
  const DEFAULT_STICKERS = ['crown', 'flower', 'star'];
  const DEFAULT_PLACED = [
    { emoji: '🌈', x: 24, y: 34 },
    { emoji: '🌸', x: 76, y: 76 },
    { emoji: '⭐', x: 78, y: 26 }
  ];

  const cfg = window.APP_CONFIG || {};
  const hasSupabaseCfg = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const sb = hasSupabaseCfg ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

  const isCloud = () => !!sb;

  const todayStr = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const daysAgoStr = (days) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const genId = () => (crypto && crypto.randomUUID ? crypto.randomUUID() : `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`);

  // Password hash nhẹ cho chế độ demo local (không dùng cho server thực)
  async function simpleHash(str) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return btoa(unescape(encodeURIComponent(str)));
  }

  function loadLocalDB() {
    try {
      const raw = localStorage.getItem(LOCAL_DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      users: [],
      children: [],
      child_stickers: [],
      lesson_progress: [],
      study_logs: [],
      daily_plans: []
    };
  }

  function saveLocalDB(db) {
    try {
      localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    } catch {}
  }

  function getLocalSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setLocalSession(sess) {
    try {
      if (sess) localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      else localStorage.removeItem(SESSION_KEY);
    } catch {}
  }

  // ============ AUTH ============
  async function getSessionUser() {
    if (sb) {
      const { data, error } = await sb.auth.getSession();
      if (error || !data || !data.session) return null;
      return { id: data.session.user.id, email: data.session.user.email };
    }
    return getLocalSession();
  }

  async function signUp(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password || password.length < 6) {
      throw new Error('Vui lòng nhập email hợp lệ và mật khẩu từ 6 ký tự trở lên.');
    }
    if (sb) {
      const { data, error } = await sb.auth.signUp({ email: cleanEmail, password });
      if (error) throw new Error(error.message || 'Không thể đăng ký tài khoản.');
      if (!data.session) {
        return { user: data.user, needsEmailConfirm: true };
      }
      return { user: { id: data.user.id, email: data.user.email }, needsEmailConfirm: false };
    }
    const db = loadLocalDB();
    if (db.users.some((u) => u.email === cleanEmail)) {
      throw new Error('Email này đã được đăng ký rồi, bố mẹ hãy chuyển sang Đăng nhập nhé!');
    }
    const user = {
      id: genId(),
      email: cleanEmail,
      password_hash: await simpleHash(password),
      created_at: new Date().toISOString()
    };
    db.users.push(user);
    saveLocalDB(db);
    const sess = { id: user.id, email: user.email };
    setLocalSession(sess);
    return { user: sess, needsEmailConfirm: false };
  }

  async function signIn(email, password) {
    const cleanEmail = email.trim().toLowerCase();
    if (sb) {
      const { data, error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) throw new Error('Email hoặc mật khẩu chưa đúng. Bố mẹ kiểm tra lại nhé!');
      return { id: data.user.id, email: data.user.email };
    }
    const db = loadLocalDB();
    const hash = await simpleHash(password);
    const found = db.users.find((u) => u.email === cleanEmail && u.password_hash === hash);
    if (!found) {
      throw new Error('Email hoặc mật khẩu chưa đúng. Nếu chưa có tài khoản, bố mẹ bấm “Tạo tài khoản” nhé!');
    }
    const sess = { id: found.id, email: found.email };
    setLocalSession(sess);
    return sess;
  }

  async function signOut() {
    if (sb) await sb.auth.signOut();
    setLocalSession(null);
  }

  // ============ CHILDREN PROFILES ============
  async function listChildren(userId) {
    if (sb) {
      const { data, error } = await sb
        .from('children')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data || [];
    }
    const db = loadLocalDB();
    return db.children.filter((c) => c.user_id === userId);
  }

  async function createChild(userId, { name, avatar, birth_year }) {
    const payload = {
      user_id: userId,
      name: (name || 'Bé Yêu').trim().slice(0, 24),
      avatar: avatar || '👑',
      birth_year: birth_year ? Number(birth_year) : 2021,
      stars: 3,
      total_stars_earned: 3,
      daily_limit_min: 20,
      voice_enabled: true,
      sfx_enabled: true,
      placed_stickers: DEFAULT_PLACED
    };
    if (sb) {
      const { data, error } = await sb.from('children').insert(payload).select().single();
      if (error) throw error;
      await sb.from('child_stickers').insert(
        DEFAULT_STICKERS.map((s) => ({ child_id: data.id, sticker_id: s }))
      );
      return data;
    }
    const db = loadLocalDB();
    const child = { id: genId(), ...payload, created_at: new Date().toISOString() };
    db.children.push(child);
    DEFAULT_STICKERS.forEach((s) => {
      db.child_stickers.push({ id: genId(), child_id: child.id, sticker_id: s, unlocked_at: new Date().toISOString() });
    });
    saveLocalDB(db);
    return child;
  }

  async function updateChild(childId, patch) {
    if (sb) {
      const { data, error } = await sb.from('children').update(patch).eq('id', childId).select().single();
      if (error) throw error;
      return data;
    }
    const db = loadLocalDB();
    const idx = db.children.findIndex((c) => c.id === childId);
    if (idx === -1) return null;
    db.children[idx] = { ...db.children[idx], ...patch, updated_at: new Date().toISOString() };
    saveLocalDB(db);
    return db.children[idx];
  }

  async function deleteChild(childId) {
    if (sb) {
      const { error } = await sb.from('children').delete().eq('id', childId);
      if (error) throw error;
      return;
    }
    const db = loadLocalDB();
    db.children = db.children.filter((c) => c.id !== childId);
    db.child_stickers = db.child_stickers.filter((s) => s.child_id !== childId);
    db.lesson_progress = db.lesson_progress.filter((p) => p.child_id !== childId);
    db.study_logs = db.study_logs.filter((l) => l.child_id !== childId);
    db.daily_plans = db.daily_plans.filter((p) => p.child_id !== childId);
    saveLocalDB(db);
  }

  // ============ LOAD FULL CHILD WORKSPACE ============
  async function loadChildBundle(childId) {
    const sinceDate = daysAgoStr(14);
    if (sb) {
      const [stickersRes, progressRes, logsRes, planRes] = await Promise.all([
        sb.from('child_stickers').select('sticker_id').eq('child_id', childId),
        sb.from('lesson_progress').select('*').eq('child_id', childId),
        sb.from('study_logs').select('*').eq('child_id', childId).gte('study_date', sinceDate).order('created_at', { ascending: false }),
        sb.from('daily_plans').select('*').eq('child_id', childId).eq('plan_date', todayStr()).maybeSingle()
      ]);
      return {
        unlockedStickers: (stickersRes.data || []).map((r) => r.sticker_id),
        progress: progressRes.data || [],
        logs: logsRes.data || [],
        dailyPlan: planRes.data || null
      };
    }
    const db = loadLocalDB();
    return {
      unlockedStickers: db.child_stickers.filter((s) => s.child_id === childId).map((s) => s.sticker_id),
      progress: db.lesson_progress.filter((p) => p.child_id === childId),
      logs: db.study_logs.filter((l) => l.child_id === childId && l.study_date >= sinceDate),
      dailyPlan: db.daily_plans.find((p) => p.child_id === childId && p.plan_date === todayStr()) || null
    };
  }

  async function unlockSticker(childId, stickerId) {
    if (sb) {
      await sb.from('child_stickers').upsert({ child_id: childId, sticker_id: stickerId }, { onConflict: 'child_id,sticker_id' });
      return;
    }
    const db = loadLocalDB();
    if (!db.child_stickers.some((s) => s.child_id === childId && s.sticker_id === stickerId)) {
      db.child_stickers.push({ id: genId(), child_id: childId, sticker_id: stickerId, unlocked_at: new Date().toISOString() });
      saveLocalDB(db);
    }
  }

  // ============ RECORD LESSON ATTEMPT (HISTORY + LOG) ============
  async function recordAttempt(childId, { category, itemKey, isCorrect, starsEarned = 0, existingProgress = null }) {
    const nowIso = new Date().toISOString();
    const today = todayStr();
    const nextAttempts = (existingProgress ? existingProgress.attempts : 0) + 1;
    const nextCorrect = (existingProgress ? existingProgress.correct_count : 0) + (isCorrect ? 1 : 0);
    const masteredAt = isCorrect ? (existingProgress?.mastered_at || nowIso) : (existingProgress?.mastered_at || null);

    const progressRow = {
      child_id: childId,
      category,
      item_key: itemKey,
      attempts: nextAttempts,
      correct_count: nextCorrect,
      last_seen_at: nowIso,
      mastered_at: masteredAt
    };

    const logRow = {
      child_id: childId,
      study_date: today,
      category,
      item_key: itemKey,
      is_correct: !!isCorrect,
      stars_earned: starsEarned,
      created_at: nowIso
    };

    if (sb) {
      await Promise.all([
        sb.from('lesson_progress').upsert(progressRow, { onConflict: 'child_id,category,item_key' }),
        sb.from('study_logs').insert(logRow)
      ]);
      return { progressRow, logRow };
    }

    const db = loadLocalDB();
    const pIdx = db.lesson_progress.findIndex(
      (p) => p.child_id === childId && p.category === category && p.item_key === itemKey
    );
    if (pIdx >= 0) db.lesson_progress[pIdx] = { ...db.lesson_progress[pIdx], ...progressRow };
    else db.lesson_progress.push({ id: genId(), ...progressRow });
    db.study_logs.push({ id: genId(), ...logRow });
    saveLocalDB(db);
    return { progressRow, logRow };
  }

  async function saveDailyPlan(childId, tasksJson, completedCount) {
    const planDate = todayStr();
    const row = {
      child_id: childId,
      plan_date: planDate,
      tasks_json: tasksJson,
      completed_count: completedCount
    };
    if (sb) {
      await sb.from('daily_plans').upsert(row, { onConflict: 'child_id,plan_date' });
      return row;
    }
    const db = loadLocalDB();
    const idx = db.daily_plans.findIndex((p) => p.child_id === childId && p.plan_date === planDate);
    if (idx >= 0) db.daily_plans[idx] = { ...db.daily_plans[idx], ...row };
    else db.daily_plans.push({ id: genId(), ...row, created_at: new Date().toISOString() });
    saveLocalDB(db);
    return row;
  }

  async function resetChildProgress(childId) {
    if (sb) {
      await Promise.all([
        sb.from('lesson_progress').delete().eq('child_id', childId),
        sb.from('study_logs').delete().eq('child_id', childId),
        sb.from('daily_plans').delete().eq('child_id', childId),
        sb.from('child_stickers').delete().eq('child_id', childId)
      ]);
      await sb.from('child_stickers').insert(DEFAULT_STICKERS.map((s) => ({ child_id: childId, sticker_id: s })));
      await updateChild(childId, { stars: 3, total_stars_earned: 3, placed_stickers: DEFAULT_PLACED });
      return;
    }
    const db = loadLocalDB();
    db.lesson_progress = db.lesson_progress.filter((p) => p.child_id !== childId);
    db.study_logs = db.study_logs.filter((l) => l.child_id !== childId);
    db.daily_plans = db.daily_plans.filter((p) => p.child_id !== childId);
    db.child_stickers = db.child_stickers.filter((s) => s.child_id !== childId);
    DEFAULT_STICKERS.forEach((s) => db.child_stickers.push({ id: genId(), child_id: childId, sticker_id: s, unlocked_at: new Date().toISOString() }));
    saveLocalDB(db);
    await updateChild(childId, { stars: 3, total_stars_earned: 3, placed_stickers: DEFAULT_PLACED });
  }

  // ============ SMART PICKER (TRÁNH LẶP BÀI HÔM QUA!) ============
  function pickSmartItem(items, getKey, category, progressList, recentLogs) {
    if (!items.length) return null;
    const yesterday = daysAgoStr(1);
    const today = todayStr();

    const progMap = new Map();
    progressList.filter((p) => p.category === category).forEach((p) => progMap.set(p.item_key, p));

    const recentKeys = new Set(
      recentLogs
        .filter((l) => l.category === category && (l.study_date === today || l.study_date === yesterday))
        .map((l) => l.item_key)
    );

    // 1. Ưu tiên bài chưa từng học
    const unseen = items.filter((it) => !progMap.has(getKey(it)));
    if (unseen.length > 0) {
      return unseen[Math.floor(Math.random() * unseen.length)];
    }

    // 2. Ưu tiên bài chưa làm đúng (cần ôn) & không phải vừa làm hôm nay/hôm qua
    const needsReview = items.filter((it) => {
      const k = getKey(it);
      const p = progMap.get(k);
      return p && !p.mastered_at && !recentKeys.has(k);
    });
    if (needsReview.length > 0) {
      return needsReview[Math.floor(Math.random() * needsReview.length)];
    }

    // 3. Tránh các bài vừa học hôm nay & hôm qua, ưu tiên bài lâu nhất chưa ôn
    const notRecent = items.filter((it) => !recentKeys.has(getKey(it)));
    const pool = notRecent.length > 0 ? notRecent : items;
    pool.sort((a, b) => {
      const ta = new Date(progMap.get(getKey(a))?.last_seen_at || 0).getTime();
      const tb = new Date(progMap.get(getKey(b))?.last_seen_at || 0).getTime();
      return ta - tb;
    });
    const topSlice = pool.slice(0, Math.min(3, pool.length));
    return topSlice[Math.floor(Math.random() * topSlice.length)];
  }

  return {
    isCloud,
    todayStr,
    daysAgoStr,
    getSessionUser,
    signUp,
    signIn,
    signOut,
    listChildren,
    createChild,
    updateChild,
    deleteChild,
    loadChildBundle,
    unlockSticker,
    recordAttempt,
    saveDailyPlan,
    resetChildProgress,
    pickSmartItem
  };
})();
