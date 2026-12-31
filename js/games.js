/* =========================================================
 * Interactive Learning Games & Creative Studio Views
 * (Smart non-repeating picker + per-item DB progress tracking)
 * ========================================================= */
const GameViews = (() => {
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  let letterTab = 'syllable';
  let selectedLetterIdx = 0;
  let letterQuizMode = 'sound';
  let currentLetterQ = null;
  let currentSyllable = null;
  let syllPick = { onset: '', vowel: '', tone: 'ngang' };
  let currentReading = null;

  let mathTab = 'calc';
  let mathRange = 10;
  let currentMathQ = null;
  let countTouched = new Set();

  let storyTab = 'stories';
  let activeStoryId = null;
  let readingSentenceIdx = -1;
  let storyTimer = null;

  let creativeTab = 'coloring';
  let activeColoringId = 'castle';
  let activeColor = '#ff7bb3';
  let memorySize = 8;
  let memoryTheme = 'animals';
  let memoryCards = [];
  let memoryFlipped = [];
  let memoryLocked = false;
  let activeSongId = 'star';
  let songStep = 0;

  let selectedStickerId = null;

  const praiseMsgs = [
    'Giỏi quá trời luôn! ⭐',
    'Xuất sắc! Siêu đẳng quá! 💖',
    'Đúng rồi! Tặng con một ngôi sao! 🌟',
    'Thông minh quá đi thôi! 🧚',
    'Hoan hô! Con làm được rồi! 🎉'
  ];
  const retryMsgs = [
    'Suýt đúng rồi, mình thử lại nhé! 💪',
    'Chưa sao đâu, con nhìn kỹ thêm xíu nhé! 🌸',
    'Cố lên nào, sắp đúng rồi đó! ✨'
  ];

  function buildSyllable(onset, vowel, tone) {
    if (!onset && !vowel) return '';
    if (!vowel) return onset;
    const v = (AppData.toneMap[vowel] && AppData.toneMap[vowel][tone]) || vowel;
    return onset + v;
  }

  function clearStoryTimer() {
    if (storyTimer) {
      clearTimeout(storyTimer);
      storyTimer = null;
    }
    readingSentenceIdx = -1;
    AudioEngine.stopSpeak();
  }

  function masteredSet(app, category) {
    return new Set(
      (app.state.progress || [])
        .filter((p) => p.category === category && p.mastered_at)
        .map((p) => p.item_key)
    );
  }

  function seenSet(app, category) {
    return new Set(
      (app.state.progress || [])
        .filter((p) => p.category === category)
        .map((p) => p.item_key)
    );
  }

  // Expose sub-tab setter so Home daily mission cards jump directly
  function setTab(view, tab, itemId = null) {
    if (view === 'letters' && tab) {
      letterTab = tab;
      currentSyllable = null;
      currentReading = null;
      currentLetterQ = null;
    } else if (view === 'math' && tab) {
      mathTab = tab;
      currentMathQ = null;
      countTouched = new Set();
    } else if (view === 'story' && tab) {
      storyTab = tab;
      activeStoryId = itemId || null;
    } else if (view === 'creative' && tab) {
      creativeTab = tab;
    }
  }

  // ============ 1. ĐẢO CHỮ CÁI (TIẾNG VIỆT) ============
  function renderLetters(container, app) {
    clearStoryTimer();
    container.innerHTML = `
      <div class="view-header">
        <div class="view-title-wrap">
          <div class="view-emoji">🌸</div>
          <div>
            <h1 class="view-title">Đảo Chữ Cái Phép Màu</h1>
            <p class="view-sub">Tự ưu tiên bài chưa học • Lưu tiến độ từng chữ & từng tiếng</p>
          </div>
        </div>
        <button class="big-btn btn-soft" data-go="home">⬅ Bản đồ</button>
      </div>

      <div class="sub-tabs">
        <button class="tab-btn ${letterTab === 'board' ? 'active' : ''}" data-ltab="board">🔤 Bảng 29 chữ</button>
        <button class="tab-btn ${letterTab === 'quiz' ? 'active' : ''}" data-ltab="quiz">🎧 Nghe tìm chữ</button>
        <button class="tab-btn ${letterTab === 'syllable' ? 'active' : ''}" data-ltab="syllable">🧩 Ghép vần (${masteredSet(app, 'syllable').size}/${AppData.syllablePuzzles.length})</button>
        <button class="tab-btn ${letterTab === 'reading' ? 'active' : ''}" data-ltab="reading">📖 Đọc câu vui (${masteredSet(app, 'reading').size}/${AppData.readingQuiz.length})</button>
      </div>

      <div class="panel" id="letter-panel"></div>
    `;

    container.querySelector('[data-go="home"]').onclick = () => app.go('home');
    container.querySelectorAll('[data-ltab]').forEach((btn) => {
      btn.onclick = () => {
        AudioEngine.pop();
        letterTab = btn.dataset.ltab;
        renderLetters(container, app);
      };
    });

    const panel = container.querySelector('#letter-panel');
    if (letterTab === 'board') renderLetterBoard(panel, app);
    else if (letterTab === 'quiz') renderLetterQuiz(panel, app);
    else if (letterTab === 'syllable') renderSyllableGame(panel, app);
    else renderReadingGame(panel, app);
  }

  function renderLetterBoard(panel, app) {
    const item = AppData.alphabet[selectedLetterIdx];
    const seen = seenSet(app, 'letter');
    panel.innerHTML = `
      <div class="letter-spotlight">
        <div class="spotlight-glyph">
          <div class="big">${item.ch}</div>
          <div class="small">In hoa: ${item.up}</div>
        </div>
        <div class="spotlight-info">
          <h3>Chữ <strong>${item.ch}</strong> — đọc là “${item.sound}”</h3>
          <div class="spotlight-word">${item.word}</div>
          <p class="prompt-hint">${item.tip}</p>
          <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap;">
            <button class="speak-btn" id="btn-speak-letter">🔊 Nghe đọc mẫu</button>
            <span class="island-cta" style="background:#e9fbf4;color:#1d8768;">Đã làm quen: ${seen.size}/29</span>
          </div>
        </div>
        <div class="spotlight-emoji">${item.emoji}</div>
      </div>

      <div class="alphabet-grid">
        ${AppData.alphabet.map((l, i) => `
          <button class="letter-tile ${l.type === 'vowel' ? 'vowel' : ''} ${seen.has(`letter_${l.ch}`) ? 'seen' : ''} ${i === selectedLetterIdx ? 'active' : ''}" data-lidx="${i}">
            <span class="letter-main">${l.ch}</span>
            <span class="letter-upper">${l.up}</span>
          </button>
        `).join('')}
      </div>
    `;

    panel.querySelector('#btn-speak-letter').onclick = () => {
      AudioEngine.speak(`Chữ ${item.sound}. ${item.word}.`, { force: true });
    };

    panel.querySelectorAll('[data-lidx]').forEach((btn) => {
      btn.onclick = async () => {
        selectedLetterIdx = Number(btn.dataset.lidx);
        const l = AppData.alphabet[selectedLetterIdx];
        const key = `letter_${l.ch}`;
        AudioEngine.pop();
        AudioEngine.speak(`${l.sound}. ${l.word}`);
        if (!seen.has(key)) {
          const bonus = (seen.size + 1) % 5 === 0 ? 1 : 0;
          await app.recordLesson('letter', key, true, bonus);
          if (bonus) await app.addStars(1, `Bé đã khám phá ${seen.size + 1} chữ cái! +1⭐`, btn);
        }
        renderLetterBoard(panel, app);
      };
    });
  }

  function makeLetterQuestion(app) {
    const target = DataAPI.pickSmartItem(
      AppData.alphabet,
      (x) => `letter_${x.ch}`,
      'letter',
      app.state.progress,
      app.state.logs
    ) || pick(AppData.alphabet);
    const distractors = shuffle(AppData.alphabet.filter((x) => x.ch !== target.ch)).slice(0, 3);
    currentLetterQ = { target, options: shuffle([target, ...distractors]), mode: letterQuizMode };
  }

  function renderLetterQuiz(panel, app) {
    if (!currentLetterQ) makeLetterQuestion(app);
    const { target, options, mode } = currentLetterQ;
    const isCase = mode === 'case';
    const promptSpeech = isCase
      ? `Con hãy tìm chữ in hoa của chữ ${target.sound}`
      : `Con hãy tìm chữ ${target.sound}, trong từ ${target.word}`;

    panel.innerHTML = `
      <div class="mode-pills">
        <button class="mode-pill ${mode === 'sound' ? 'active' : ''}" data-lqmode="sound">🎧 Nghe tìm chữ</button>
        <button class="mode-pill ${mode === 'case' ? 'active' : ''}" data-lqmode="case">Aa Ghép hoa – thường</button>
      </div>

      <div class="prompt-banner">
        <div>
          <div class="prompt-text">${isCase ? `Tìm chữ in hoa của chữ “${target.ch}” nhé!` : `Bé hãy chọn chữ “${target.sound}” (${target.emoji} ${target.word})`}</div>
          <div class="prompt-hint">Hệ thống tự chọn chữ bé chưa học hoặc cần ôn lại ✨</div>
        </div>
        <button class="speak-btn" id="btn-lq-speak">🔊 Nghe lại</button>
      </div>

      <div class="options-grid">
        ${options.map((opt) => `
          <button class="option-card" data-ans="${opt.ch}">
            <span>${isCase ? opt.up : opt.ch}</span>
            <span class="opt-sub">${isCase ? 'chữ in hoa' : opt.up}</span>
          </button>
        `).join('')}
      </div>

      <div class="feedback-line" id="lq-feedback"></div>
      <div style="text-align:center; margin-top:14px;">
        <button class="big-btn btn-lavender" id="btn-lq-next">Câu tiếp theo ➜</button>
      </div>
    `;

    panel.querySelector('#btn-lq-speak').onclick = () => AudioEngine.speak(promptSpeech, { force: true });
    panel.querySelectorAll('[data-lqmode]').forEach((b) => {
      b.onclick = () => {
        letterQuizMode = b.dataset.lqmode;
        makeLetterQuestion(app);
        renderLetterQuiz(panel, app);
      };
    });
    panel.querySelector('#btn-lq-next').onclick = () => {
      AudioEngine.pop();
      makeLetterQuestion(app);
      renderLetterQuiz(panel, app);
    };

    const fb = panel.querySelector('#lq-feedback');
    let solved = false;
    panel.querySelectorAll('.option-card').forEach((card) => {
      card.onclick = () => {
        if (solved) return;
        const key = `letter_${target.ch}`;
        if (card.dataset.ans === target.ch) {
          solved = true;
          card.classList.add('correct');
          fb.className = 'feedback-line good';
          fb.textContent = pick(praiseMsgs);
          AudioEngine.correct();
          app.recordLesson('letter', key, true, 1);
          app.addStars(1, pick(praiseMsgs), card);
          setTimeout(() => {
            if (letterTab === 'quiz' && document.body.contains(panel)) {
              makeLetterQuestion(app);
              renderLetterQuiz(panel, app);
            }
          }, 1250);
        } else {
          card.classList.add('wrong');
          fb.className = 'feedback-line retry';
          fb.textContent = pick(retryMsgs);
          AudioEngine.retry();
          app.recordLesson('letter', key, false, 0);
          setTimeout(() => card.classList.remove('wrong'), 480);
        }
      };
    });
  }

  function makeSyllablePuzzle(app) {
    currentSyllable = DataAPI.pickSmartItem(
      AppData.syllablePuzzles,
      (x) => x.key,
      'syllable',
      app.state.progress,
      app.state.logs
    ) || pick(AppData.syllablePuzzles);
    syllPick = { onset: '', vowel: '', tone: 'ngang' };
  }

  function renderSyllableGame(panel, app) {
    if (!currentSyllable) makeSyllablePuzzle(app);
    const p = currentSyllable;
    const isMastered = masteredSet(app, 'syllable').has(p.key);
    const allOnsets = ['b', 'c', 'd', 'đ', 'g', 'gh', 'gi', 'h', 'k', 'kh', 'l', 'm', 'n', 'ng', 'ngh', 'nh', 'ph', 'r', 's', 't', 'th', 'tr', 'v', 'x', 'ch'];
    const onsetPool = shuffle([p.onset, ...shuffle(allOnsets.filter((x) => x !== p.onset)).slice(0, 4)]);
    const vowelPool = shuffle([p.vowel, ...shuffle(['a', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư'].filter((x) => x !== p.vowel)).slice(0, 4)]);
    const composed = buildSyllable(syllPick.onset, syllPick.vowel, syllPick.tone);

    panel.innerHTML = `
      <div class="prompt-banner">
        <div>
          <div class="prompt-text">
            Ghép tiếng: ${p.emoji} <strong>“${p.target}”</strong> (${p.clue})
            ${isMastered ? '<span class="story-done-badge" style="margin-left:8px;">Ôn tập</span>' : '<span class="story-done-badge" style="background:#fff0f7;color:#c93d7a;margin-left:8px;">Bài mới ✨</span>'}
          </div>
          <div class="prompt-hint">Đã thuộc <strong>${masteredSet(app, 'syllable').size}/${AppData.syllablePuzzles.length}</strong> tiếng — mỗi ngày tự chọn từ mới!</div>
        </div>
        <button class="speak-btn" id="btn-sy-speak">🔊 Nghe tiếng</button>
      </div>

      <div class="syllable-target">
        <div class="target-pic">${p.emoji}</div>
        <div class="target-slots">
          <div class="slot-box ${syllPick.onset ? 'filled' : ''}" id="slot-onset">${syllPick.onset || '?'}</div>
          <span class="slot-plus">+</span>
          <div class="slot-box ${syllPick.vowel ? 'filled' : ''}" id="slot-vowel">${syllPick.vowel || '?'}</div>
          <span class="slot-plus">=</span>
          <div class="slot-result" id="slot-result">${composed || '...'}</div>
        </div>
      </div>

      <div class="picker-row">
        <div class="picker-label">1️⃣ Chọn phụ âm đầu:</div>
        <div class="chip-list">
          ${onsetPool.map((o) => `<button class="chip-btn ${syllPick.onset === o ? 'selected' : ''}" data-onset="${o}">${o}</button>`).join('')}
        </div>
      </div>

      <div class="picker-row">
        <div class="picker-label">2️⃣ Chọn nguyên âm:</div>
        <div class="chip-list">
          ${vowelPool.map((v) => `<button class="chip-btn ${syllPick.vowel === v ? 'selected' : ''}" data-vowel="${v}">${v}</button>`).join('')}
        </div>
      </div>

      <div class="picker-row">
        <div class="picker-label">3️⃣ Chọn dấu thanh:</div>
        <div class="chip-list">
          ${AppData.tones.map((t) => `<button class="chip-btn ${syllPick.tone === t.id ? 'selected' : ''}" data-tone="${t.id}" style="font-size:15px;">${t.mark} ${t.label}</button>`).join('')}
        </div>
      </div>

      <div class="feedback-line" id="sy-feedback"></div>
      <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:12px;">
        <button class="big-btn btn-pink" id="btn-sy-check">✨ Kiểm tra ngay</button>
        <button class="big-btn btn-soft" id="btn-sy-next">Từ mới khác ➜</button>
      </div>
    `;

    function updatePreview() {
      const s = buildSyllable(syllPick.onset, syllPick.vowel, syllPick.tone);
      const so = panel.querySelector('#slot-onset');
      const sv = panel.querySelector('#slot-vowel');
      const sr = panel.querySelector('#slot-result');
      so.textContent = syllPick.onset || '?';
      so.classList.toggle('filled', !!syllPick.onset);
      sv.textContent = syllPick.vowel || '?';
      sv.classList.toggle('filled', !!syllPick.vowel);
      sr.textContent = s || '...';
      if (syllPick.onset && syllPick.vowel) AudioEngine.speak(s);
    }

    panel.querySelector('#btn-sy-speak').onclick = () => AudioEngine.speak(`Con hãy ghép tiếng ${p.target}. ${p.clue}`, { force: true });
    panel.querySelectorAll('[data-onset]').forEach((b) => {
      b.onclick = () => {
        AudioEngine.pop();
        syllPick.onset = b.dataset.onset;
        panel.querySelectorAll('[data-onset]').forEach((x) => x.classList.toggle('selected', x === b));
        updatePreview();
      };
    });
    panel.querySelectorAll('[data-vowel]').forEach((b) => {
      b.onclick = () => {
        AudioEngine.pop();
        syllPick.vowel = b.dataset.vowel;
        panel.querySelectorAll('[data-vowel]').forEach((x) => x.classList.toggle('selected', x === b));
        updatePreview();
      };
    });
    panel.querySelectorAll('[data-tone]').forEach((b) => {
      b.onclick = () => {
        AudioEngine.pop();
        syllPick.tone = b.dataset.tone;
        panel.querySelectorAll('[data-tone]').forEach((x) => x.classList.toggle('selected', x === b));
        updatePreview();
      };
    });

    panel.querySelector('#btn-sy-check').onclick = (e) => {
      const fb = panel.querySelector('#sy-feedback');
      const s = buildSyllable(syllPick.onset, syllPick.vowel, syllPick.tone);
      if (!syllPick.onset || !syllPick.vowel) {
        fb.className = 'feedback-line retry';
        fb.textContent = 'Con nhớ chọn cả phụ âm và nguyên âm nhé! 🌸';
        return;
      }
      if (s === p.target) {
        fb.className = 'feedback-line good';
        fb.textContent = `Chuẩn xác! “${p.target}” ${p.emoji} — ${pick(praiseMsgs)}`;
        AudioEngine.correct();
        app.recordLesson('syllable', p.key, true, 2);
        app.addStars(2, `Ghép đúng tiếng “${p.target}”! +2⭐`, e.currentTarget);
        setTimeout(() => {
          if (letterTab === 'syllable' && document.body.contains(panel)) {
            makeSyllablePuzzle(app);
            renderLetters(document.getElementById('stage'), app);
          }
        }, 1450);
      } else {
        fb.className = 'feedback-line retry';
        fb.textContent = `Con vừa ghép ra “${s}”. Mình thử chỉnh lại thành “${p.target}” nhé!`;
        AudioEngine.retry();
        app.recordLesson('syllable', p.key, false, 0);
      }
    };

    panel.querySelector('#btn-sy-next').onclick = () => {
      AudioEngine.pop();
      makeSyllablePuzzle(app);
      renderSyllableGame(panel, app);
    };
  }

  function makeReadingQ(app) {
    currentReading = DataAPI.pickSmartItem(
      AppData.readingQuiz,
      (x) => x.key,
      'reading',
      app.state.progress,
      app.state.logs
    ) || pick(AppData.readingQuiz);
  }

  function renderReadingGame(panel, app) {
    if (!currentReading) makeReadingQ(app);
    const q = currentReading;
    const isDone = masteredSet(app, 'reading').has(q.key);
    panel.innerHTML = `
      <div class="prompt-banner" style="background:linear-gradient(135deg,#fff8e6,#ffedf5);">
        <div>
          <div style="font-size:14px;font-weight:800;color:#9b5f00;">
            Đọc to câu này nhé: ${isDone ? '<span class="story-done-badge">Ôn tập</span>' : '<span class="story-done-badge" style="background:#fff0f7;color:#c93d7a;">Câu mới ✨</span>'}
          </div>
          <div class="prompt-text" style="font-size:28px;color:#b83d76;margin-top:4px;">“${q.sentence}”</div>
          <div class="prompt-hint" style="font-size:17px;margin-top:8px;color:#3c2b56;">❓ ${q.question}</div>
        </div>
        <button class="speak-btn" id="btn-rq-speak">🔊 Nghe câu</button>
      </div>

      <div class="options-grid cols-3">
        ${q.options.map((opt, idx) => `
          <button class="option-card" data-rq="${opt}">
            <span style="font-size:48px;">${q.emojis[idx]}</span>
            <span class="opt-sub" style="font-size:18px;color:#3c2b56;">${opt}</span>
          </button>
        `).join('')}
      </div>

      <div class="feedback-line" id="rq-feedback"></div>
      <div style="text-align:center; margin-top:14px;">
        <button class="big-btn btn-mint" id="btn-rq-next">Câu đọc mới ➜</button>
      </div>
    `;

    panel.querySelector('#btn-rq-speak').onclick = () => AudioEngine.speak(`${q.sentence} ${q.question}`, { force: true });
    panel.querySelector('#btn-rq-next').onclick = () => {
      AudioEngine.pop();
      makeReadingQ(app);
      renderReadingGame(panel, app);
    };
    const fb = panel.querySelector('#rq-feedback');
    let solved = false;
    panel.querySelectorAll('[data-rq]').forEach((card) => {
      card.onclick = () => {
        if (solved) return;
        if (card.dataset.rq === q.answer) {
          solved = true;
          card.classList.add('correct');
          fb.className = 'feedback-line good';
          fb.textContent = pick(praiseMsgs);
          AudioEngine.correct();
          app.recordLesson('reading', q.key, true, 1);
          app.addStars(1, pick(praiseMsgs), card);
          setTimeout(() => {
            if (letterTab === 'reading' && document.body.contains(panel)) {
              makeReadingQ(app);
              renderLetters(document.getElementById('stage'), app);
            }
          }, 1300);
        } else {
          card.classList.add('wrong');
          fb.className = 'feedback-line retry';
          fb.textContent = pick(retryMsgs);
          AudioEngine.retry();
          app.recordLesson('reading', q.key, false, 0);
          setTimeout(() => card.classList.remove('wrong'), 480);
        }
      };
    });
  }

  // ============ 2. ĐẢO CON SỐ (TOÁN TƯ DUY) ============
  function renderMath(container, app) {
    clearStoryTimer();
    container.innerHTML = `
      <div class="view-header">
        <div class="view-title-wrap">
          <div class="view-emoji">🦋</div>
          <div>
            <h1 class="view-title">Đảo Con Số Kỳ Diệu</h1>
            <p class="view-sub">Tự ưu tiên phép tính mới, không lặp lại bài vừa làm hôm qua!</p>
          </div>
        </div>
        <button class="big-btn btn-soft" data-go="home">⬅ Bản đồ</button>
      </div>

      <div class="sub-tabs">
        <button class="tab-btn ${mathTab === 'count' ? 'active' : ''}" data-mtab="count">🔢 Đếm 1–10</button>
        <button class="tab-btn ${mathTab === 'calc' ? 'active' : ''}" data-mtab="calc">➕➖ Cộng trừ vui</button>
        <button class="tab-btn ${mathTab === 'bond' ? 'active' : ''}" data-mtab="bond">🔗 Tách – Gộp & So sánh</button>
        <button class="tab-btn ${mathTab === 'pattern' ? 'active' : ''}" data-mtab="pattern">🪐 Quy luật vũ trụ</button>
      </div>

      <div class="panel" id="math-panel"></div>
    `;

    container.querySelector('[data-go="home"]').onclick = () => app.go('home');
    container.querySelectorAll('[data-mtab]').forEach((btn) => {
      btn.onclick = () => {
        AudioEngine.pop();
        mathTab = btn.dataset.mtab;
        currentMathQ = null;
        countTouched = new Set();
        renderMath(container, app);
      };
    });

    const panel = container.querySelector('#math-panel');
    if (mathTab === 'count') renderMathCount(panel, app);
    else if (mathTab === 'calc') renderMathCalc(panel, app);
    else if (mathTab === 'bond') renderMathBond(panel, app);
    else renderMathPattern(panel, app);
  }

  function makeCountQ(app) {
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const n = DataAPI.pickSmartItem(nums, (x) => `count_${x}`, 'math', app.state.progress, app.state.logs) || (1 + rand(10));
    const emo = pick(['🍓', '🌸', '🦋', '⭐', '🧁', '🐥', '🪐', '🍎']);
    const opts = new Set([n]);
    while (opts.size < 4) opts.add(1 + rand(10));
    countTouched = new Set();
    currentMathQ = { key: `count_${n}`, n, emo, options: shuffle([...opts]) };
  }

  function renderMathCount(panel, app) {
    if (!currentMathQ) makeCountQ(app);
    const { key, n, emo, options } = currentMathQ;
    panel.innerHTML = `
      <div class="prompt-banner">
        <div>
          <div class="prompt-text">Có tất cả bao nhiêu bạn ${emo}?</div>
          <div class="prompt-hint">Chạm vào từng bạn để đếm cùng cô nhé (đã chạm: <strong>${countTouched.size}</strong>)</div>
        </div>
        <button class="speak-btn" id="btn-mc-speak">🔊 Nghe câu hỏi</button>
      </div>

      <div class="math-stage" style="gap:10px;">
        ${Array.from({ length: n }).map((_, i) => `
          <button class="count-item-btn ${countTouched.has(i) ? 'counted' : ''}" data-cidx="${i}">
            ${emo}
            ${countTouched.has(i) ? `<span class="count-badge">${[...countTouched].indexOf(i) + 1}</span>` : ''}
          </button>
        `).join('')}
      </div>

      <div class="options-grid">
        ${options.map((o) => `<button class="option-card" data-ans="${o}">${o}</button>`).join('')}
      </div>
      <div class="feedback-line" id="mc-feedback"></div>
    `;

    panel.querySelector('#btn-mc-speak').onclick = () => AudioEngine.speak('Bé hãy đếm xem có tất cả bao nhiêu hình nhé!', { force: true });
    panel.querySelectorAll('[data-cidx]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.cidx);
        if (!countTouched.has(idx)) {
          countTouched.add(idx);
          AudioEngine.playXylo(Math.min(countTouched.size - 1, 7));
          AudioEngine.speak(String(countTouched.size));
          renderMathCount(panel, app);
        }
      };
    });

    const fb = panel.querySelector('#mc-feedback');
    let solved = false;
    panel.querySelectorAll('[data-ans]').forEach((card) => {
      card.onclick = () => {
        if (solved) return;
        if (Number(card.dataset.ans) === n) {
          solved = true;
          card.classList.add('correct');
          fb.className = 'feedback-line good';
          fb.textContent = `Đúng rồi! Có ${n} ${emo} — ${pick(praiseMsgs)}`;
          AudioEngine.correct();
          app.recordLesson('math', key, true, 1);
          app.addStars(1, pick(praiseMsgs), card);
          setTimeout(() => {
            if (mathTab === 'count' && document.body.contains(panel)) {
              makeCountQ(app);
              renderMathCount(panel, app);
            }
          }, 1250);
        } else {
          card.classList.add('wrong');
          fb.className = 'feedback-line retry';
          fb.textContent = pick(retryMsgs);
          AudioEngine.retry();
          app.recordLesson('math', key, false, 0);
          setTimeout(() => card.classList.remove('wrong'), 480);
        }
      };
    });
  }

  function makeCalcQ(app) {
    const candidates = [];
    for (let a = 1; a <= mathRange; a++) {
      for (let b = 1; b <= mathRange; b++) {
        if (a + b <= mathRange) candidates.push({ key: `add_${a}_${b}`, isAdd: true, a, b, ans: a + b });
        if (a > b && a <= mathRange) candidates.push({ key: `sub_${a}_${b}`, isAdd: false, a, b, ans: a - b });
      }
    }
    const chosen = DataAPI.pickSmartItem(candidates, (x) => x.key, 'math', app.state.progress, app.state.logs) || pick(candidates);
    const emo = pick(['🍎', '🌸', '⭐', '🍓', '🍬', '🦋']);
    const opts = new Set([chosen.ans]);
    while (opts.size < 4) {
      const c = Math.max(0, Math.min(mathRange, chosen.ans + (rand(5) - 2)));
      opts.add(c === chosen.ans ? rand(mathRange + 1) : c);
    }
    currentMathQ = { ...chosen, emo, options: shuffle([...opts]) };
  }

  function renderMathCalc(panel, app) {
    if (!currentMathQ) makeCalcQ(app);
    const { key, isAdd, a, b, ans, emo, options } = currentMathQ;
    const eqText = `${a} ${isAdd ? '+' : '−'} ${b} = ?`;

    panel.innerHTML = `
      <div class="mode-pills">
        <button class="mode-pill ${mathRange === 10 ? 'active' : ''}" data-rng="10">🌼 Phạm vi 10</button>
        <button class="mode-pill ${mathRange === 20 ? 'active' : ''}" data-rng="20">🚀 Thử thách 20</button>
      </div>

      <div class="math-stage">
        ${isAdd ? `
          <div class="math-group">
            <div class="math-items">${emo.repeat(a)}</div>
            <div class="math-num">${a}</div>
          </div>
          <div class="math-op">+</div>
          <div class="math-group">
            <div class="math-items">${emo.repeat(b)}</div>
            <div class="math-num">${b}</div>
          </div>
        ` : `
          <div class="math-group" style="max-width:340px;">
            <div class="math-items">
              ${Array.from({ length: a }).map((_, i) => `<span class="${i >= a - b ? 'crossed' : ''}">${emo}</span>`).join('')}
            </div>
            <div class="math-num">Có ${a}, bớt đi ${b}</div>
          </div>
        `}
      </div>

      <div class="math-eq-text">${eqText}</div>
      <div style="text-align:center; margin-bottom:10px;">
        <button class="speak-btn" id="btn-calc-speak">🔊 Nghe phép tính</button>
      </div>

      <div class="options-grid">
        ${options.map((o) => `<button class="option-card" data-ans="${o}">${o}</button>`).join('')}
      </div>
      <div class="feedback-line" id="calc-feedback"></div>
    `;

    panel.querySelector('#btn-calc-speak').onclick = () => {
      AudioEngine.speak(`${a} ${isAdd ? 'cộng' : 'trừ'} ${b} bằng mấy?`, { force: true });
    };
    panel.querySelectorAll('[data-rng]').forEach((b) => {
      b.onclick = () => {
        mathRange = Number(b.dataset.rng);
        makeCalcQ(app);
        renderMathCalc(panel, app);
      };
    });

    const fb = panel.querySelector('#calc-feedback');
    let solved = false;
    panel.querySelectorAll('[data-ans]').forEach((card) => {
      card.onclick = () => {
        if (solved) return;
        const stars = mathRange === 20 ? 2 : 1;
        if (Number(card.dataset.ans) === ans) {
          solved = true;
          card.classList.add('correct');
          fb.className = 'feedback-line good';
          fb.textContent = `${a} ${isAdd ? '+' : '−'} ${b} = ${ans}! ${pick(praiseMsgs)}`;
          AudioEngine.correct();
          app.recordLesson('math', key, true, stars);
          app.addStars(stars, pick(praiseMsgs), card);
          setTimeout(() => {
            if (mathTab === 'calc' && document.body.contains(panel)) {
              makeCalcQ(app);
              renderMathCalc(panel, app);
            }
          }, 1250);
        } else {
          card.classList.add('wrong');
          fb.className = 'feedback-line retry';
          fb.textContent = pick(retryMsgs);
          AudioEngine.retry();
          app.recordLesson('math', key, false, 0);
          setTimeout(() => card.classList.remove('wrong'), 480);
        }
      };
    });
  }

  function makeBondQ(app) {
    const candidates = [];
    for (let w = 4; w <= 10; w++) {
      for (let p1 = 1; p1 < w; p1++) {
        candidates.push({ key: `bond_${w}_${p1}`, mode: 'bond', whole: w, part1: p1, ans: w - p1 });
      }
    }
    for (let i = 0; i < 18; i++) {
      const l = 1 + rand(10);
      const r = 1 + rand(10);
      candidates.push({ key: `cmp_${l}_${r}`, mode: 'compare', left: l, right: r, ans: l > r ? '>' : l < r ? '<' : '=' });
    }
    const q = DataAPI.pickSmartItem(candidates, (x) => x.key, 'math', app.state.progress, app.state.logs) || pick(candidates);
    if (q.mode === 'bond') {
      const opts = new Set([q.ans]);
      while (opts.size < 4) opts.add(rand(q.whole + 1));
      currentMathQ = { ...q, options: shuffle([...opts]) };
    } else {
      currentMathQ = { ...q, emo: pick(['🌷', '🧁', '🐥', '⭐']) };
    }
  }

  function renderMathBond(panel, app) {
    if (!currentMathQ) makeBondQ(app);
    const q = currentMathQ;

    if (q.mode === 'bond') {
      panel.innerHTML = `
        <div class="prompt-banner">
          <div>
            <div class="prompt-text">Tách số <strong>${q.whole}</strong> thành <strong>${q.part1}</strong> và mấy?</div>
            <div class="prompt-hint">Số nào cộng với ${q.part1} sẽ được ${q.whole} nhé?</div>
          </div>
          <button class="speak-btn" id="btn-bond-speak">🔊 Nghe gợi ý</button>
        </div>
        <div class="bond-diagram">
          <div class="bond-circle bond-top">${q.whole}</div>
          <div class="bond-bottom">
            <div class="bond-circle bond-part">${q.part1}</div>
            <div class="bond-circle bond-part mystery">?</div>
          </div>
        </div>
        <div class="options-grid">
          ${q.options.map((o) => `<button class="option-card" data-ans="${o}">${o}</button>`).join('')}
        </div>
        <div class="feedback-line" id="bond-feedback"></div>
      `;
      panel.querySelector('#btn-bond-speak').onclick = () =>
        AudioEngine.speak(`Có ${q.whole}, tách ra ${q.part1} thì còn mấy?`, { force: true });
    } else {
      panel.innerHTML = `
        <div class="prompt-banner">
          <div>
            <div class="prompt-text">Chọn dấu đúng: lớn hơn (&gt;), bé hơn (&lt;), bằng (=)</div>
            <div class="prompt-hint">Miệng cá sấu luôn há về phía bên NHIỀU hơn nha!</div>
          </div>
          <button class="speak-btn" id="btn-bond-speak">🔊 Nghe gợi ý</button>
        </div>
        <div class="math-stage">
          <div class="math-group">
            <div class="math-items">${q.emo.repeat(q.left)}</div>
            <div class="math-num">${q.left}</div>
          </div>
          <div class="math-op" style="min-width:44px;text-align:center;">?</div>
          <div class="math-group">
            <div class="math-items">${q.emo.repeat(q.right)}</div>
            <div class="math-num">${q.right}</div>
          </div>
        </div>
        <div class="options-grid cols-3">
          ${['>', '=', '<'].map((sym) => `
            <button class="option-card" data-ans="${sym}">
              <span>${sym}</span>
              <span class="opt-sub">${sym === '>' ? 'Lớn hơn' : sym === '<' ? 'Bé hơn' : 'Bằng nhau'}</span>
            </button>
          `).join('')}
        </div>
        <div class="feedback-line" id="bond-feedback"></div>
      `;
      panel.querySelector('#btn-bond-speak').onclick = () =>
        AudioEngine.speak(`So sánh ${q.left} và ${q.right}`, { force: true });
    }

    const fb = panel.querySelector('#bond-feedback');
    let solved = false;
    panel.querySelectorAll('[data-ans]').forEach((card) => {
      card.onclick = () => {
        if (solved) return;
        if (String(card.dataset.ans) === String(q.ans)) {
          solved = true;
          card.classList.add('correct');
          fb.className = 'feedback-line good';
          fb.textContent = pick(praiseMsgs);
          AudioEngine.correct();
          app.recordLesson('math', q.key, true, 1);
          app.addStars(1, pick(praiseMsgs), card);
          setTimeout(() => {
            if (mathTab === 'bond' && document.body.contains(panel)) {
              makeBondQ(app);
              renderMathBond(panel, app);
            }
          }, 1250);
        } else {
          card.classList.add('wrong');
          fb.className = 'feedback-line retry';
          fb.textContent = pick(retryMsgs);
          AudioEngine.retry();
          app.recordLesson('math', q.key, false, 0);
          setTimeout(() => card.classList.remove('wrong'), 480);
        }
      };
    });
  }

  function makePatternQ(app) {
    const sets = [
      { key: 'pat_star_moon', unit: ['🌟', '🌙'] },
      { key: 'pat_flower_bf', unit: ['🌸', '🦋'] },
      { key: 'pat_rocket_sat', unit: ['🚀', '🪐'] },
      { key: 'pat_fruit3', unit: ['🍓', '🧁', '🍋'] },
      { key: 'pat_animals3', unit: ['🐱', '🐰', '🐥'] },
      { key: 'pat_crown_heart', unit: ['👑', '💖'] }
    ];
    const chosen = DataAPI.pickSmartItem(sets, (x) => x.key, 'math', app.state.progress, app.state.logs) || pick(sets);
    const seq = [];
    for (let i = 0; i < 6; i++) seq.push(chosen.unit[i % chosen.unit.length]);
    const ans = seq[5];
    const opts = shuffle([ans, ...shuffle(['🌟', '🌙', '🌸', '🦋', '🚀', '🪐', '🍎', '🐱'].filter((x) => x !== ans)).slice(0, 2)]);
    currentMathQ = { key: chosen.key, shown: seq.slice(0, 5), ans, opts };
  }

  function renderMathPattern(panel, app) {
    if (!currentMathQ) makePatternQ(app);
    const { key, shown, ans, opts } = currentMathQ;
    panel.innerHTML = `
      <div class="prompt-banner">
        <div>
          <div class="prompt-text">Hình nào đi tiếp theo quy luật nhỉ?</div>
          <div class="prompt-hint">Quan sát thứ tự lặp lại của các bạn nhỏ nhé!</div>
        </div>
        <button class="speak-btn" id="btn-pat-speak">🔊 Nghe câu hỏi</button>
      </div>
      <div class="pattern-strip">
        ${shown.map((e) => `<div class="pattern-cell">${e}</div>`).join('')}
        <div class="pattern-cell missing">?</div>
      </div>
      <div class="options-grid cols-3">
        ${opts.map((e) => `<button class="option-card" data-ans="${e}" style="font-size:48px;">${e}</button>`).join('')}
      </div>
      <div class="feedback-line" id="pat-feedback"></div>
    `;

    panel.querySelector('#btn-pat-speak').onclick = () => AudioEngine.speak('Theo quy luật này, hình tiếp theo là hình nào?', { force: true });
    const fb = panel.querySelector('#pat-feedback');
    let solved = false;
    panel.querySelectorAll('[data-ans]').forEach((card) => {
      card.onclick = () => {
        if (solved) return;
        if (card.dataset.ans === ans) {
          solved = true;
          card.classList.add('correct');
          fb.className = 'feedback-line good';
          fb.textContent = pick(praiseMsgs);
          AudioEngine.correct();
          app.recordLesson('math', key, true, 1);
          app.addStars(1, pick(praiseMsgs), card);
          setTimeout(() => {
            if (mathTab === 'pattern' && document.body.contains(panel)) {
              makePatternQ(app);
              renderMathPattern(panel, app);
            }
          }, 1250);
        } else {
          card.classList.add('wrong');
          fb.className = 'feedback-line retry';
          fb.textContent = pick(retryMsgs);
          AudioEngine.retry();
          app.recordLesson('math', key, false, 0);
          setTimeout(() => card.classList.remove('wrong'), 480);
        }
      };
    });
  }

  // ============ 3. ĐẢO TRUYỆN KỂ & KHÁM PHÁ ============
  function renderStory(container, app) {
    const readStories = masteredSet(app, 'story');
    const seenFacts = seenSet(app, 'fact');
    container.innerHTML = `
      <div class="view-header">
        <div class="view-title-wrap">
          <div class="view-emoji">📖</div>
          <div>
            <h1 class="view-title">Đảo Truyện Kể & Khám Phá</h1>
            <p class="view-sub">Đánh dấu từng truyện đã đọc để hôm sau chọn truyện mới!</p>
          </div>
        </div>
        <button class="big-btn btn-soft" data-go="home">⬅ Bản đồ</button>
      </div>

      <div class="sub-tabs">
        <button class="tab-btn ${storyTab === 'stories' ? 'active' : ''}" data-stab="stories">📚 Truyện ngắn (${readStories.size}/${AppData.stories.length})</button>
        <button class="tab-btn ${storyTab === 'facts' ? 'active' : ''}" data-stab="facts">🪐 Khám phá (${seenFacts.size}/${AppData.facts.length})</button>
      </div>

      <div class="panel" id="story-panel"></div>
    `;

    container.querySelector('[data-go="home"]').onclick = () => {
      clearStoryTimer();
      app.go('home');
    };
    container.querySelectorAll('[data-stab]').forEach((btn) => {
      btn.onclick = () => {
        clearStoryTimer();
        AudioEngine.pop();
        storyTab = btn.dataset.stab;
        activeStoryId = null;
        renderStory(container, app);
      };
    });

    const panel = container.querySelector('#story-panel');
    if (storyTab === 'stories') {
      if (activeStoryId) renderStoryReader(panel, app);
      else renderStoryList(panel, app);
    } else {
      panel.innerHTML = `
        <div class="fact-grid">
          ${AppData.facts.map((f, idx) => `
            <div class="fact-card">
              <div class="emoji">${f.emoji}</div>
              <h4>${f.title}</h4>
              <p>${f.text}</p>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <button class="speak-btn" data-fidx="${idx}">🔊 Nghe kể</button>
                ${seenFacts.has(f.key) ? '<span class="story-done-badge" style="margin:0;">✓ Đã nghe</span>' : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
      panel.querySelectorAll('[data-fidx]').forEach((b) => {
        b.onclick = async () => {
          const f = AppData.facts[Number(b.dataset.fidx)];
          AudioEngine.speak(`${f.title}. ${f.text}`, { force: true });
          const isNew = !seenFacts.has(f.key);
          await app.recordLesson('fact', f.key, true, isNew ? 1 : 0);
          if (isNew) {
            await app.addStars(1, `Biết thêm điều thú vị mới! +1⭐`, b);
            renderStory(container, app);
          }
        };
      });
    }
  }

  function renderStoryList(panel, app) {
    const doneSet = masteredSet(app, 'story');
    panel.innerHTML = `
      <div class="story-grid">
        ${AppData.stories.map((s) => {
          const done = doneSet.has(s.id);
          return `
            <button class="story-card" data-sid="${s.id}">
              <div class="story-card-emoji">${s.emoji}</div>
              <div class="story-card-title">${s.title}</div>
              <span class="story-card-tag">${s.tag}</span>
              ${done ? '<span class="story-done-badge">✓ Đã đọc</span>' : '<span class="story-done-badge" style="background:#fff0f7;color:#c93d7a;">Truyện mới ✨</span>'}
            </button>
          `;
        }).join('')}
      </div>
    `;
    panel.querySelectorAll('[data-sid]').forEach((btn) => {
      btn.onclick = () => {
        AudioEngine.pop();
        activeStoryId = btn.dataset.sid;
        renderStoryReader(panel, app);
      };
    });
  }

  function renderStoryReader(panel, app) {
    const story = AppData.stories.find((s) => s.id === activeStoryId);
    if (!story) return renderStoryList(panel, app);
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <button class="big-btn btn-soft" id="btn-back-stories" style="min-height:44px;padding:8px 16px;font-size:15px;">⬅ Chọn truyện khác</button>
        <button class="big-btn btn-lavender" id="btn-read-all" style="min-height:44px;padding:8px 18px;font-size:15px;">🔊 Đọc cả truyện</button>
      </div>

      <div class="story-reader">
        <div style="text-align:center;font-size:48px;margin-bottom:6px;">${story.emoji}</div>
        <h2 style="text-align:center;margin:0 0 14px;font-size:26px;font-weight:900;">${story.title}</h2>
        ${story.sentences.map((line, i) => `
          <div class="story-sentence ${i === readingSentenceIdx ? 'reading' : ''}" data-sline="${i}">
            ${line}
          </div>
        `).join('')}
      </div>

      <h3 style="margin:0 0 10px;font-size:20px;font-weight:900;">💬 Câu hỏi nhỏ sau khi đọc:</h3>
      <div>
        ${story.questions.map((qq, qi) => `
          <div style="background:#f9f5ff;padding:14px;border-radius:18px;margin-bottom:12px;">
            <div style="font-weight:900;font-size:17px;margin-bottom:10px;">${qi + 1}. ${qq.q}</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              ${qq.opts.map((o) => `
                <button class="chip-btn" style="font-size:15px;" data-sq="${qi}" data-so="${o}">${o}</button>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    panel.querySelector('#btn-back-stories').onclick = () => {
      clearStoryTimer();
      activeStoryId = null;
      renderStory(document.getElementById('stage'), app);
    };

    const highlightLine = (idx) => {
      readingSentenceIdx = idx;
      panel.querySelectorAll('[data-sline]').forEach((el, i) => el.classList.toggle('reading', i === idx));
    };

    panel.querySelectorAll('[data-sline]').forEach((el) => {
      el.onclick = () => {
        clearStoryTimer();
        const idx = Number(el.dataset.sline);
        highlightLine(idx);
        AudioEngine.speak(story.sentences[idx], { force: true });
      };
    });

    panel.querySelector('#btn-read-all').onclick = () => {
      clearStoryTimer();
      const stepRead = (idx) => {
        if (!document.body.contains(panel) || idx >= story.sentences.length) {
          highlightLine(-1);
          return;
        }
        highlightLine(idx);
        AudioEngine.speak(story.sentences[idx], {
          force: true,
          onEnd: () => {
            storyTimer = setTimeout(() => stepRead(idx + 1), 350);
          }
        });
      };
      stepRead(0);
    };

    const answered = new Set();
    panel.querySelectorAll('[data-sq]').forEach((btn) => {
      btn.onclick = () => {
        const qi = Number(btn.dataset.sq);
        const val = btn.dataset.so;
        if (answered.has(qi)) return;
        if (val === story.questions[qi].ans) {
          answered.add(qi);
          btn.style.background = '#c8f7e4';
          btn.style.borderColor = '#229c79';
          AudioEngine.correct();
          const allAnswered = answered.size === story.questions.length;
          if (allAnswered) {
            app.recordLesson('story', story.id, true, 2);
            app.addStars(2, `Hoàn thành truyện “${story.title}”! +2⭐`, btn);
          } else {
            app.addStars(1, pick(praiseMsgs), btn);
          }
        } else {
          AudioEngine.retry();
          app.showToast('Thử đọc lại câu chuyện xem nhé! 🧚', '🧚');
        }
      };
    });
  }

  // ============ 4. KHU SÁNG TẠO & GIẢI TRÍ ============
  function renderCreative(container, app) {
    clearStoryTimer();
    container.innerHTML = `
      <div class="view-header">
        <div class="view-title-wrap">
          <div class="view-emoji">🎨</div>
          <div>
            <h1 class="view-title">Khu Sáng Tạo & Âm Nhạc</h1>
            <p class="view-sub">Tô màu phép màu • Lật thẻ trí nhớ • Đàn cầu vồng</p>
          </div>
        </div>
        <button class="big-btn btn-soft" data-go="home">⬅ Bản đồ</button>
      </div>

      <div class="sub-tabs">
        <button class="tab-btn ${creativeTab === 'coloring' ? 'active' : ''}" data-ctab="coloring">🖍️ Tô màu</button>
        <button class="tab-btn ${creativeTab === 'memory' ? 'active' : ''}" data-ctab="memory">🃏 Lật thẻ trí nhớ</button>
        <button class="tab-btn ${creativeTab === 'music' ? 'active' : ''}" data-ctab="music">🎹 Đàn cầu vồng</button>
      </div>

      <div class="panel" id="creative-panel"></div>
    `;

    container.querySelector('[data-go="home"]').onclick = () => app.go('home');
    container.querySelectorAll('[data-ctab]').forEach((btn) => {
      btn.onclick = () => {
        AudioEngine.pop();
        creativeTab = btn.dataset.ctab;
        renderCreative(container, app);
      };
    });

    const panel = container.querySelector('#creative-panel');
    if (creativeTab === 'coloring') renderColoring(panel, app);
    else if (creativeTab === 'memory') renderMemory(panel, app);
    else renderMusic(panel, app);
  }

  function renderColoring(panel, app) {
    const swatches = [
      '#ff7bb3', '#ff9f68', '#ffd452',
      '#69db7c', '#4ecdc4', '#55a9ff',
      '#9e7bff', '#f0a6ca', '#b8f2e6',
      '#ffe5b4', '#d6b4fc', '#ffffff'
    ];
    const page = AppData.coloringPages.find((p) => p.id === activeColoringId) || AppData.coloringPages[0];
    panel.innerHTML = `
      <div class="mode-pills">
        ${AppData.coloringPages.map((p) => `
          <button class="mode-pill ${p.id === activeColoringId ? 'active' : ''}" data-cpage="${p.id}">${p.emoji} ${p.title}</button>
        `).join('')}
      </div>

      <div class="coloring-layout">
        <div class="canvas-wrap">${page.svg}</div>
        <div class="palette-box">
          <h4>🎨 Chọn màu phép màu:</h4>
          <div class="swatch-grid">
            ${swatches.map((hex) => `
              <button class="swatch-btn ${activeColor === hex ? 'active' : ''}" style="background:${hex};" data-color="${hex}" aria-label="Màu ${hex}"></button>
            `).join('')}
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="big-btn btn-gold" id="btn-color-done" style="min-height:46px;font-size:15px;">✨ Con tô xong rồi!</button>
            <button class="big-btn btn-soft" id="btn-color-reset" style="min-height:42px;font-size:14px;">🔄 Tô lại từ đầu</button>
          </div>
        </div>
      </div>
    `;

    panel.querySelectorAll('[data-cpage]').forEach((b) => {
      b.onclick = () => {
        AudioEngine.pop();
        activeColoringId = b.dataset.cpage;
        renderColoring(panel, app);
      };
    });
    panel.querySelectorAll('[data-color]').forEach((b) => {
      b.onclick = () => {
        AudioEngine.pop();
        activeColor = b.dataset.color;
        panel.querySelectorAll('[data-color]').forEach((x) => x.classList.toggle('active', x === b));
      };
    });
    panel.querySelectorAll('.paintable').forEach((shape) => {
      shape.onclick = () => {
        shape.setAttribute('fill', activeColor);
        AudioEngine.playXylo(rand(8));
      };
    });
    panel.querySelector('#btn-color-reset').onclick = () => {
      AudioEngine.pop();
      renderColoring(panel, app);
    };
    panel.querySelector('#btn-color-done').onclick = (e) => {
      app.recordLesson('coloring', `color_${page.id}`, true, 2);
      AudioEngine.fanfare();
      app.addStars(2, 'Bức tranh đẹp như họa sĩ! +2⭐', e.currentTarget);
    };
  }

  function initMemory() {
    const pools = {
      animals: ['🐱', '🐰', '🦋', '🐥', '🐬', '🐸', '🦊', '🦄'],
      space: ['🚀', '🪐', '🌙', '⭐', '🌍', '☄️', '👽', '🌈'],
      letters: ['a', 'b', 'c', 'd', 'đ', 'e', 'o', 'm']
    };
    const need = memorySize / 2;
    const chosen = shuffle(pools[memoryTheme] || pools.animals).slice(0, need);
    memoryCards = shuffle([...chosen, ...chosen]).map((val, idx) => ({
      id: idx, val, flipped: false, matched: false
    }));
    memoryFlipped = [];
    memoryLocked = false;
  }

  function renderMemory(panel, app) {
    if (!memoryCards.length) initMemory();
    panel.innerHTML = `
      <div class="mode-pills" style="justify-content:center;">
        <button class="mode-pill ${memoryTheme === 'animals' ? 'active' : ''}" data-mth="animals">🐱 Động vật</button>
        <button class="mode-pill ${memoryTheme === 'space' ? 'active' : ''}" data-mth="space">🚀 Vũ trụ</button>
        <button class="mode-pill ${memoryTheme === 'letters' ? 'active' : ''}" data-mth="letters">🔤 Chữ cái</button>
        <button class="mode-pill ${memorySize === 8 ? 'active' : ''}" data-msz="8">Dễ (4×2)</button>
        <button class="mode-pill ${memorySize === 12 ? 'active' : ''}" data-msz="12">Vừa (4×3)</button>
      </div>
      <div class="memory-grid">
        ${memoryCards.map((c) => `
          <button class="memory-card ${c.flipped || c.matched ? 'flipped' : ''} ${c.matched ? 'matched' : ''}" data-mid="${c.id}">
            ${c.flipped || c.matched ? c.val : '✨'}
          </button>
        `).join('')}
      </div>
      <div style="text-align:center;margin-top:16px;">
        <button class="big-btn btn-soft" id="btn-mem-new">🔄 Xáo bài chơi lại</button>
      </div>
    `;

    panel.querySelectorAll('[data-mth]').forEach((b) => {
      b.onclick = () => {
        memoryTheme = b.dataset.mth;
        initMemory();
        renderMemory(panel, app);
      };
    });
    panel.querySelectorAll('[data-msz]').forEach((b) => {
      b.onclick = () => {
        memorySize = Number(b.dataset.msz);
        initMemory();
        renderMemory(panel, app);
      };
    });
    panel.querySelector('#btn-mem-new').onclick = () => {
      AudioEngine.pop();
      initMemory();
      renderMemory(panel, app);
    };

    panel.querySelectorAll('[data-mid]').forEach((btn) => {
      btn.onclick = () => {
        if (memoryLocked) return;
        const card = memoryCards[Number(btn.dataset.mid)];
        if (card.flipped || card.matched) return;
        AudioEngine.pop();
        card.flipped = true;
        memoryFlipped.push(card);
        renderMemory(panel, app);
        if (memoryFlipped.length === 2) {
          const [c1, c2] = memoryFlipped;
          if (c1.val === c2.val) {
            c1.matched = true;
            c2.matched = true;
            memoryFlipped = [];
            AudioEngine.sparkle();
            const allDone = memoryCards.every((x) => x.matched);
            renderMemory(panel, app);
            if (allDone) {
              app.recordLesson('memory', `mem_${memoryTheme}_${memorySize}`, true, 2);
              AudioEngine.fanfare();
              app.addStars(2, 'Trí nhớ siêu phàm! +2⭐', panel);
            }
          } else {
            memoryLocked = true;
            setTimeout(() => {
              c1.flipped = false;
              c2.flipped = false;
              memoryFlipped = [];
              memoryLocked = false;
              if (creativeTab === 'memory' && document.body.contains(panel)) {
                renderMemory(panel, app);
              }
            }, 680);
          }
        }
      };
    });
  }

  function renderMusic(panel, app) {
    const names = ['Đô', 'Rê', 'Mi', 'Fa', 'Son', 'La', 'Si', 'Đố'];
    const colors = ['#ff6b9d', '#ff9c6e', '#ffcf4d', '#5fd68a', '#4ecdc4', '#5aa9ff', '#9c7bff', '#d978ff'];
    const heights = [230, 214, 198, 184, 170, 156, 144, 132];
    const song = AppData.songs.find((s) => s.id === activeSongId) || AppData.songs[0];
    const nextNote = song.notes[songStep];

    panel.innerHTML = `
      <div class="mode-pills" style="justify-content:center;">
        ${AppData.songs.map((s) => `
          <button class="mode-pill ${s.id === activeSongId ? 'active' : ''}" data-song="${s.id}">${s.emoji} ${s.title}</button>
        `).join('')}
      </div>

      <p style="text-align:center;font-weight:800;color:#6f5d8a;margin:4px 0 12px;">
        Chạm vào phím đang nhấp nháy vàng để đàn bài <strong>${song.title}</strong> nhé! 🎶
      </p>

      <div class="xylo-wrap">
        ${names.map((n, i) => `
          <button class="xylo-key ${i === nextNote ? 'guide' : ''}" data-note="${i}"
            style="background:${colors[i]};height:${heights[i]}px;">
            <span>${n}</span>
          </button>
        `).join('')}
      </div>

      <div class="song-notes-strip">
        ${song.notes.map((n, idx) => `
          <span class="song-dot ${idx < songStep ? 'done' : idx === songStep ? 'current' : ''}">${names[n]}</span>
        `).join('')}
      </div>
    `;

    panel.querySelectorAll('[data-song]').forEach((b) => {
      b.onclick = () => {
        activeSongId = b.dataset.song;
        songStep = 0;
        AudioEngine.pop();
        renderMusic(panel, app);
      };
    });

    panel.querySelectorAll('[data-note]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.note);
        AudioEngine.playXylo(idx);
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 160);
        if (idx === nextNote) {
          songStep += 1;
          if (songStep >= song.notes.length) {
            songStep = 0;
            app.recordLesson('song', `song_${song.id}`, true, 2);
            AudioEngine.fanfare();
            app.addStars(2, `Nghệ sĩ nhí đàn xong bài “${song.title}”! +2⭐`, btn);
          }
          renderMusic(panel, app);
        }
      };
    });
  }

  // ============ 5. LÂU ĐÀI SAO & STICKER ============
  function renderCastle(container, app) {
    clearStoryTimer();
    const unlocked = app.state.unlockedStickers || [];
    const placed = app.state.child.placed_stickers || [];

    container.innerHTML = `
      <div class="view-header">
        <div class="view-title-wrap">
          <div class="view-emoji">🏰</div>
          <div>
            <h1 class="view-title">Lâu Đài Sao của ${app.state.child.name}</h1>
            <p class="view-sub">Dùng sao phép màu mở khóa sticker và tự trang trí lâu đài riêng!</p>
          </div>
        </div>
        <button class="big-btn btn-soft" data-go="home">⬅ Bản đồ</button>
      </div>

      <div class="castle-scene" id="castle-scene">
        <div class="scene-castle-bg">🏰</div>
        <div class="scene-hint">${selectedStickerId ? 'Chạm vào bầu trời hoặc bãi cỏ để dán sticker nhé! ✨' : 'Chọn 1 sticker đã mở khóa bên dưới để trang trí nhé!'}</div>
        ${placed.map((p, idx) => `
          <span class="placed-sticker" data-pidx="${idx}" style="left:${p.x}%;top:${p.y}%;" title="Chạm để gỡ">${p.emoji}</span>
        `).join('')}
      </div>

      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:20px;font-weight:900;">✨ Bộ sưu tập Sticker (${unlocked.length}/${AppData.stickers.length})</h3>
          <button class="big-btn btn-soft" id="btn-clear-scene" style="min-height:40px;font-size:13px;padding:6px 14px;">Dọn sạch sân</button>
        </div>
        <div class="sticker-shop-grid">
          ${AppData.stickers.map((s) => {
            const isOpen = unlocked.includes(s.id);
            return `
              <button class="sticker-card ${isOpen ? 'unlocked' : ''} ${selectedStickerId === s.id ? 'selected' : ''}" data-st="${s.id}">
                <span class="emo" style="${isOpen ? '' : 'filter:grayscale(0.9);opacity:0.45;'}">${s.emoji}</span>
                <span class="name">${s.name}</span>
                <span class="cost">${isOpen ? (selectedStickerId === s.id ? 'Đang chọn' : 'Đã mở') : `${s.cost} ⭐`}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelector('[data-go="home"]').onclick = () => app.go('home');
    container.querySelector('#btn-clear-scene').onclick = async () => {
      await app.savePlacedStickers([]);
      renderCastle(container, app);
    };

    const scene = container.querySelector('#castle-scene');
    scene.onclick = async (e) => {
      if (e.target.classList.contains('placed-sticker')) {
        const idx = Number(e.target.dataset.pidx);
        const next = placed.filter((_, i) => i !== idx);
        AudioEngine.pop();
        await app.savePlacedStickers(next);
        renderCastle(container, app);
        return;
      }
      if (!selectedStickerId) return;
      const st = AppData.stickers.find((x) => x.id === selectedStickerId);
      if (!st) return;
      const rect = scene.getBoundingClientRect();
      const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(16, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));
      AudioEngine.sparkle();
      await app.savePlacedStickers([...placed, { emoji: st.emoji, x, y }]);
      renderCastle(container, app);
    };

    container.querySelectorAll('[data-st]').forEach((btn) => {
      btn.onclick = async () => {
        const st = AppData.stickers.find((x) => x.id === btn.dataset.st);
        if (!st) return;
        if (unlocked.includes(st.id)) {
          selectedStickerId = selectedStickerId === st.id ? null : st.id;
          AudioEngine.pop();
          renderCastle(container, app);
        } else if (app.state.child.stars >= st.cost) {
          await app.purchaseSticker(st);
          selectedStickerId = st.id;
          AudioEngine.fanfare();
          app.showToast(`Mở khóa ${st.emoji} ${st.name}! Chạm lên lâu đài để dán nha!`, st.emoji);
          renderCastle(container, app);
        } else {
          AudioEngine.retry();
          app.showToast(`Cần ${st.cost}⭐ để mở ${st.name}. Mình đi học thêm nhé!`, '⭐');
        }
      };
    });
  }

  // ============ 6. GÓC BỐ MẸ (BÁO CÁO 7 NGÀY & QUẢN LÝ NHIỀU BÉ) ============
  function renderParent(container, app) {
    clearStoryTimer();
    const c = app.state.child;
    const progress = app.state.progress || [];
    const logs = app.state.logs || [];

    const countMastered = (cat) => progress.filter((p) => p.category === cat && p.mastered_at).length;

    // 7-day activity stats
    const dayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
      const ds = DataAPI.daysAgoStr(i);
      const dObj = new Date(ds + 'T00:00:00');
      const cnt = logs.filter((l) => l.study_date === ds && l.is_correct).length;
      weekData.push({ ds, label: i === 0 ? 'Hôm nay' : dayLabels[dObj.getDay()], cnt });
    }
    const maxCnt = Math.max(5, ...weekData.map((d) => d.cnt));

    let chosenAvatar = c.avatar || '👑';

    container.innerHTML = `
      <div class="view-header">
        <div class="view-title-wrap">
          <div class="view-emoji">👨‍👧</div>
          <div>
            <h1 class="view-title">Góc Bố Mẹ</h1>
            <p class="view-sub">Tài khoản: <strong>${app.state.user?.email || ''}</strong> • ${DataAPI.isCloud() ? 'Đồng bộ Supabase Cloud ☁️' : 'Đang lưu cục bộ trên máy 💾'}</p>
          </div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="big-btn btn-soft" data-go="home">⬅ Về bản đồ</button>
          <button class="big-btn btn-pink" id="btn-logout" style="min-height:46px;font-size:15px;">🚪 Đăng xuất</button>
        </div>
      </div>

      <div class="parent-grid">
        <div class="parent-card">
          <h3>⚙️ Cài đặt hồ sơ: ${c.avatar} ${c.name}</h3>
          <div class="form-row">
            <label for="inp-name">Tên gọi của bé:</label>
            <input id="inp-name" class="text-input" type="text" value="${c.name}" maxlength="24" />
          </div>
          <div class="form-row">
            <label>Ảnh đại diện:</label>
            <div class="avatar-picker" id="p-avatar-picker">
              ${AppData.avatars.map((av) => `
                <button type="button" class="avatar-choice ${av === chosenAvatar ? 'selected' : ''}" data-av="${av}">${av}</button>
              `).join('')}
            </div>
          </div>
          <div class="form-row">
            <label for="sel-limit">Giới hạn thời gian học/lần (nhắc nghỉ mắt):</label>
            <select id="sel-limit" class="select-input">
              <option value="10" ${c.daily_limit_min === 10 ? 'selected' : ''}>10 phút</option>
              <option value="15" ${c.daily_limit_min === 15 ? 'selected' : ''}>15 phút (khuyên dùng)</option>
              <option value="20" ${c.daily_limit_min === 20 ? 'selected' : ''}>20 phút (khuyên dùng)</option>
              <option value="30" ${c.daily_limit_min === 30 ? 'selected' : ''}>30 phút</option>
              <option value="0" ${c.daily_limit_min === 0 ? 'selected' : ''}>Không giới hạn</option>
            </select>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="big-btn btn-mint" id="btn-save-parent" style="min-height:46px;font-size:15px;">💾 Lưu cài đặt</button>
            <button class="big-btn btn-soft" id="btn-reset-timer" style="min-height:46px;font-size:14px;">⏱ Đặt lại đồng hồ</button>
          </div>
        </div>

        <div class="parent-card">
          <h3>📊 Tiến độ tích lũy của ${c.name}</h3>
          <div class="stats-mini-grid">
            <div class="stat-box"><div class="val">${c.total_stars_earned}</div><div class="lbl">Tổng sao tích lũy</div></div>
            <div class="stat-box"><div class="val">${seenSet(app, 'letter').size}/29</div><div class="lbl">Chữ cái đã học</div></div>
            <div class="stat-box"><div class="val">${countMastered('syllable')}/${AppData.syllablePuzzles.length}</div><div class="lbl">Tiếng đã ghép đúng</div></div>
            <div class="stat-box"><div class="val">${countMastered('reading')}/${AppData.readingQuiz.length}</div><div class="lbl">Câu đọc hiểu</div></div>
            <div class="stat-box"><div class="val">${countMastered('story')}/${AppData.stories.length}</div><div class="lbl">Truyện đã đọc</div></div>
            <div class="stat-box"><div class="val">${countMastered('math')}</div><div class="lbl">Bài toán đã giải</div></div>
          </div>
          <h4 style="margin:14px 0 6px;font-size:14px;font-weight:900;color:#6f5d8a;">📅 Số bài hoàn thành 7 ngày gần nhất</h4>
          <div class="week-chart">
            ${weekData.map((d) => `
              <div class="day-col">
                <span class="day-count">${d.cnt}</span>
                <div class="day-bar" style="height:${Math.max(8, Math.round((d.cnt / maxCnt) * 86))}px;"></div>
                <span class="day-label">${d.label}</span>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:10px;text-align:right;">
            <button class="soft-link-btn" id="btn-reset-all" style="color:#c93d6d;">Xóa tiến độ của bé này</button>
          </div>
        </div>

        <div class="parent-card">
          <h3>👧👦 Danh sách hồ sơ các bé (${app.state.children.length})</h3>
          ${app.state.children.map((ch) => `
            <div class="child-manage-row">
              <div><strong>${ch.avatar} ${ch.name}</strong> <span style="font-size:13px;color:#6f5d8a;">(${ch.total_stars_earned}⭐)</span></div>
              <div style="display:flex;gap:6px;">
                <button class="chip-btn" style="min-height:36px;min-width:auto;padding:4px 10px;font-size:13px;" data-switch="${ch.id}">${ch.id === c.id ? 'Đang chọn' : 'Chuyển'}</button>
                ${app.state.children.length > 1 ? `<button class="chip-btn" style="min-height:36px;min-width:auto;padding:4px 10px;font-size:13px;color:#c93d6d;" data-del="${ch.id}">Xóa</button>` : ''}
              </div>
            </div>
          `).join('')}
          <button class="big-btn btn-lavender" id="btn-go-profiles" style="min-height:44px;font-size:14px;width:100%;margin-top:10px;">➕ Quản lý / Thêm bé mới</button>
        </div>

        <div class="parent-card">
          <h3>🌿 Gợi ý chơi cùng con ngoài màn hình</h3>
          <ul class="offline-list">
            ${AppData.offlineTips.map((t) => `<li>${t}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;

    container.querySelector('[data-go="home"]').onclick = () => app.go('home');
    container.querySelector('#btn-logout').onclick = () => app.logout();
    container.querySelector('#btn-go-profiles').onclick = () => app.go('profiles');

    container.querySelectorAll('#p-avatar-picker .avatar-choice').forEach((b) => {
      b.onclick = () => {
        chosenAvatar = b.dataset.av;
        container.querySelectorAll('#p-avatar-picker .avatar-choice').forEach((x) => x.classList.toggle('selected', x === b));
      };
    });

    container.querySelector('#btn-save-parent').onclick = async () => {
      const nameVal = container.querySelector('#inp-name').value.trim() || c.name;
      const lim = Number(container.querySelector('#sel-limit').value);
      await app.updateChildSettings({ name: nameVal, avatar: chosenAvatar, daily_limit_min: lim });
      AudioEngine.correct();
      app.showToast('Đã lưu cài đặt cho bé! 💖', '✅');
      renderParent(container, app);
    };

    container.querySelector('#btn-reset-timer').onclick = () => {
      app.resetTimer(c.daily_limit_min);
      AudioEngine.pop();
      app.showToast('Đã đặt lại đồng hồ nghỉ mắt!', '⏰');
    };

    container.querySelector('#btn-reset-all').onclick = async () => {
      if (confirm(`Bố mẹ có chắc muốn xóa toàn bộ sao và lịch sử học của ${c.name} không?`)) {
        await app.resetCurrentChild();
        renderParent(container, app);
      }
    };

    container.querySelectorAll('[data-switch]').forEach((b) => {
      b.onclick = () => app.selectChild(b.dataset.switch);
    });
    container.querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = async () => {
        const target = app.state.children.find((x) => x.id === b.dataset.del);
        if (target && confirm(`Xóa hồ sơ bé “${target.name}” và toàn bộ dữ liệu học của bé?`)) {
          await app.deleteChild(target.id);
          renderParent(container, app);
        }
      };
    });
  }

  return {
    setTab,
    renderLetters,
    renderMath,
    renderStory,
    renderCreative,
    renderCastle,
    renderParent
  };
})();
