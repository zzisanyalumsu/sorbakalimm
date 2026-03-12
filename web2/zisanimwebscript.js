/* =====================================================
 * ÇIFT SORULARI — Premium Script 2026
 * by Claude Sonnet 4.6
 * ===================================================== */
(function () {
  'use strict';

  /* ── SCROLL PROGRESS ─────────────────────────── */
  const prog = document.getElementById('scroll-progress');
  if (prog) {
    document.addEventListener('scroll', () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      prog.style.width = Math.min(pct, 100) + '%';
    }, { passive: true });
  }

  /* ── BACK TO TOP ─────────────────────────────── */
  const btt = document.getElementById('back-to-top');
  if (btt) {
    window.addEventListener('scroll', () => {
      btt.classList.toggle('visible', window.scrollY > 380);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── TOAST ───────────────────────────────────── */
  const toastEl = document.getElementById('toast');
  function toast(msg, dur = 2000) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), dur);
  }

  /* ── THEME TOGGLE ────────────────────────────── */
  const themeBtn = document.getElementById('theme-toggle');
  const THEME_KEY = 'cift_theme';
  function applyTheme(theme) {
    document.body.classList.toggle('light-mode', theme === 'light');
    if (themeBtn) themeBtn.textContent = theme === 'light' ? '🌙 Karanlık' : '☀️ Aydınlık';
  }
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.body.classList.contains('light-mode') ? 'dark' : 'light';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  /* ── MOBILE NAV ──────────────────────────────── */
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.navbar-menu');
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('active');
      mobileToggle.classList.toggle('active', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    document.addEventListener('click', (e) => {
      if (!mobileToggle.contains(e.target) && !navMenu.contains(e.target)) {
        navMenu.classList.remove('active');
        mobileToggle.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── ACTIVE NAV LINK ─────────────────────────── */
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-menu a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ── FAVORITES ───────────────────────────────── */
  const FAV_KEY = 'cift_sorular_favs';
  let favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
  function saveFavs() { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); }
  function renderFavPanel() {
    const panel = document.getElementById('favs-panel');
    if (!panel) return;
    const badge = document.querySelector('.fav-badge');
    if (badge) badge.textContent = favs.length > 0 ? favs.length : '';
    panel.innerHTML = '<h4>❤️ Favoriler</h4>' +
      (favs.length === 0
        ? '<p class="fav-panel-empty">Henüz favori yok</p>'
        : favs.map(q => `<div class="fav-panel-item">${q}</div>`).join(''));
  }
  renderFavPanel();

  const favFab = document.getElementById('fav-fab');
  const favsPanel = document.getElementById('favs-panel');
  if (favFab && favsPanel) {
    favFab.addEventListener('click', (e) => {
      e.stopPropagation();
      favsPanel.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!favsPanel.contains(e.target) && !favFab.contains(e.target)) {
        favsPanel.classList.remove('open');
      }
    });
  }

  /* ── QUESTION ACTIONS (Copy / WhatsApp / Fav / Correct / Wrong / Timer) ─ */
  function buildActionButtons(item) {
    const text = item.querySelector('.question-text');
    const qText = text ? text.textContent.trim() : item.textContent.trim();
    const isGK = !!item.closest('[id^="turkiye-"], [id^="dunya-"], [id^="tarih-"], [id^="spor-"], [id^="cografya-"], [id^="bilim-"], [id^="sanat-"]');
    const isDare = item.closest('.dare-category') !== null;
    const answer = item.dataset.answer || null;

    let html = '';
    // Fav
    const isFav = favs.includes(qText);
    html += `<button class="q-btn q-btn-fav${isFav ? ' active' : ''}" title="Favori">❤</button>`;
    // Copy
    html += `<button class="q-btn q-btn-copy" title="Kopyala">📋</button>`;
    // WhatsApp
    html += `<button class="q-btn q-btn-wa" title="WhatsApp">💬</button>`;
    // Correct / Wrong (only GK)
    if (isGK || item.closest('[data-scored]')) {
      html += `<button class="q-btn q-btn-correct" title="Doğru">✓</button>`;
      html += `<button class="q-btn q-btn-wrong" title="Yanlış">✗</button>`;
    }
    // Answer reveal (only if data-answer exists)
    if (answer) {
      html += `<button class="answer-btn" title="Cevabı gör">👁 Cevap</button>`;
    }
    // Timer (dare)
    if (isDare) {
      html += `<button class="timer-btn" data-sec="30">⏱ 30s</button>`;
    }
    return html;
  }

  function initQuestionItems() {
    document.querySelectorAll('.question-item').forEach(item => {
      // Ensure question-text wrapper exists
      if (!item.querySelector('.question-text')) {
        const txt = item.textContent.trim();
        item.innerHTML = `<span class="question-text">${item.innerHTML}</span>`;
      }
      // Create actions div
      if (!item.querySelector('.question-actions')) {
        const actions = document.createElement('div');
        actions.className = 'question-actions';
        actions.innerHTML = buildActionButtons(item);
        item.appendChild(actions);

        // Answer reveal container
        if (item.dataset.answer) {
          const rev = document.createElement('div');
          rev.className = 'answer-reveal';
          rev.textContent = '✓ ' + item.dataset.answer;
          item.appendChild(rev);
        }
      }
    });

    // Event delegation on document
    document.addEventListener('click', (e) => {
      const item = e.target.closest('.question-item');
      if (!item) return;
      const qText = item.querySelector('.question-text')?.textContent.trim() || item.textContent.trim();

      if (e.target.classList.contains('q-btn-fav')) {
        const idx = favs.indexOf(qText);
        if (idx === -1) { favs.push(qText); toast('❤️ Favorilere eklendi!'); }
        else { favs.splice(idx, 1); toast('💔 Favorilerden çıkarıldı'); }
        e.target.classList.toggle('active', favs.includes(qText));
        saveFavs(); renderFavPanel();
      }
      if (e.target.classList.contains('q-btn-copy')) {
        navigator.clipboard?.writeText(qText).then(() => toast('📋 Kopyalandı!'));
      }
      if (e.target.classList.contains('q-btn-wa')) {
        window.open('https://wa.me/?text=' + encodeURIComponent(qText), '_blank');
      }
      if (e.target.classList.contains('q-btn-correct')) {
        if (!e.target.classList.contains('scored')) {
          e.target.classList.add('scored');
          item.querySelector('.q-btn-wrong')?.classList.remove('scored');
          updateScore(1, 0);
          toast('✅ Doğru!');
        }
      }
      if (e.target.classList.contains('q-btn-wrong')) {
        if (!e.target.classList.contains('scored')) {
          e.target.classList.add('scored');
          item.querySelector('.q-btn-correct')?.classList.remove('scored');
          updateScore(0, 1);
          toast('❌ Yanlış');
        }
      }
      if (e.target.classList.contains('answer-btn')) {
        const rev = item.querySelector('.answer-reveal');
        if (rev) rev.classList.toggle('show');
      }
      if (e.target.classList.contains('timer-btn')) {
        handleTimer(e.target);
      }
    });
  }

  /* ── SCORE SYSTEM ────────────────────────────── */
  let scoreCorrect = 0, scoreWrong = 0;
  function updateScore(c, w) {
    scoreCorrect += c; scoreWrong += w;
    const el = document.getElementById('score-bar');
    if (!el) return;
    document.getElementById('score-num-correct').textContent = scoreCorrect;
    document.getElementById('score-num-wrong').textContent = scoreWrong;
    document.getElementById('score-num-total').textContent = scoreCorrect + scoreWrong;
  }
  const resetBtn = document.getElementById('score-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      scoreCorrect = 0; scoreWrong = 0; updateScore(0, 0);
      document.querySelectorAll('.q-btn.scored').forEach(b => b.classList.remove('scored'));
      document.querySelectorAll('.answer-reveal.show').forEach(r => r.classList.remove('show'));
      toast('🔄 Skor sıfırlandı');
    });
  }

  /* ── TIMER ───────────────────────────────────── */
  let activeTimer = null;
  function handleTimer(btn) {
    if (activeTimer && activeTimer.btn !== btn) {
      clearInterval(activeTimer.id);
      activeTimer.btn.textContent = '⏱ 30s';
      activeTimer.btn.className = 'timer-btn';
    }
    if (activeTimer?.btn === btn && activeTimer.running) {
      clearInterval(activeTimer.id);
      activeTimer = null;
      btn.textContent = '⏱ 30s';
      btn.className = 'timer-btn';
      return;
    }
    let sec = parseInt(btn.dataset.sec) || 30;
    btn.classList.add('running');
    btn.textContent = `⏱ ${sec}s`;
    const id = setInterval(() => {
      sec--;
      btn.textContent = `⏱ ${sec}s`;
      if (sec <= 0) {
        clearInterval(id);
        btn.className = 'timer-btn expired';
        btn.textContent = '⏰ Süre doldu!';
        activeTimer = null;
        toast('⏰ Süre doldu!');
      }
    }, 1000);
    activeTimer = { btn, id, running: true };
  }

  /* ── GENEL KÜLTÜR ANSWERS ────────────────────── */
  const gkAnswers = {
    'turkiye': ['Ankara','İstanbul','Atatürk','1923','İzmir','Boğaziçi','Marmara','Van Gölü','Fırat','Kapadokya','Ankara','Samsun','1071','Sakarya','Osmanlı','Topkapı'],
    'dunya': ['Paris','Amazon','Nil','Çin','Japonya','Afrika','Pluton','Everest','Pasifik','Hindistan','Brezilya','Mısır','Leonardo da Vinci','Newton','Einstein','Shakespeare','Picasso','Mozart','Hürriyet'],
    'tarih': ['Roma','Napolyon','MÖ 3000','Sümerliler','Mağara Resimleri','Kolomb','1789','I. Dünya Savaşı','II. Dünya Savaşı','Hitler','Atatürk','Fatih','Kanuni','Yıldırım Beyazıt','Mete Han','Cengiz Han','Timur','İskender','Julius Caesar','Kleopatra'],
    'spor': ['Futbol','Ronaldo','Messi','NBA','Federer','Usain Bolt','Michael Phelps','Olympics','FIFA','UEFA','Beşiktaş','Galatasaray','Fenerbahçe','Trabzonspor','Türkiye','Formula 1','Rafael Nadal','LeBron James','Serena Williams','Maradona'],
    'cografya': ['Everest','Nil','Amazon','Pasifik','Rusya','Vatikan','Çin','Antarktika','Baykal','Çad Gölü','Grönland','İzlanda','Japonya','İngiltere','Avustralya','Yeni Zelanda','Madagaskar','ABD','Kanada','Brezilya'],
    'bilim': ['H2O','Einstein','Evrim','DNA','Karadelik','Oksijen','Karbon','Newton','Atom','Elektron','Proton','Nötron','Güneş','Mars','Jüpiter','Satürn','Venüs','Merkür','Uranüs','Neptün'],
    'sanat': ['Mona Lisa','Van Gogh','Picasso','Beethoven','Mozart','Shakespeare','Michelangelo','Raffaello','Dali','Monet','Manet','Rembrandt','Da Vinci','Bach','Chopin','Tchaikovsky','Dostoyevski','Tolstoy','Kafka','Orhan Pamuk']
  };

  function injectGKAnswers() {
    Object.keys(gkAnswers).forEach(cat => {
      const sec = document.getElementById(cat + '-cat');
      if (!sec) return;
      const items = sec.querySelectorAll('.question-item');
      items.forEach((item, i) => {
        if (gkAnswers[cat][i]) item.dataset.answer = gkAnswers[cat][i];
      });
    });
  }

  /* ── CATEGORY TABS ───────────────────────────── */
  function initCatTabs() {
    const tabs = document.querySelectorAll('.cat-tab');
    if (!tabs.length) return;
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.target;
        document.querySelectorAll('.question-category').forEach(cat => {
          if (target === 'all') {
            cat.style.display = '';
          } else {
            cat.style.display = cat.id === target ? '' : 'none';
          }
        });
      });
    });
  }

  /* ── RANDOM MODAL ────────────────────────────── */
  const rmOverlay = document.getElementById('random-modal-overlay');
  const rmClose = document.getElementById('rm-close');
  const rmCatBadge = document.getElementById('rm-category');
  const rmText = document.getElementById('rm-question-text');
  const rmNext = document.getElementById('rm-next');
  const rmCopy = document.getElementById('rm-copy');
  const rmWA = document.getElementById('rm-whatsapp');
  const randomFab = document.getElementById('random-fab');

  function getAllQuestions() {
    return Array.from(document.querySelectorAll('.question-item')).map(el => ({
      text: el.querySelector('.question-text')?.textContent.trim() || el.textContent.trim(),
      cat: el.closest('.question-category')?.querySelector('h2')?.textContent.trim() || 'Soru'
    }));
  }

  function showRandomQuestion() {
    const all = getAllQuestions();
    if (!all.length || !rmText) return;
    const q = all[Math.floor(Math.random() * all.length)];
    if (rmText) rmText.textContent = q.text;
    if (rmCatBadge) rmCatBadge.textContent = q.cat;
    if (rmOverlay) rmOverlay.classList.add('open');
  }

  if (randomFab) randomFab.addEventListener('click', showRandomQuestion);
  if (rmClose)   rmClose.addEventListener('click', () => rmOverlay?.classList.remove('open'));
  if (rmOverlay) rmOverlay.addEventListener('click', e => { if (e.target === rmOverlay) rmOverlay.classList.remove('open'); });
  if (rmNext)    rmNext.addEventListener('click', showRandomQuestion);
  if (rmCopy)    rmCopy.addEventListener('click', () => {
    const t = rmText?.textContent;
    if (t) navigator.clipboard?.writeText(t).then(() => toast('📋 Kopyalandı!'));
  });
  if (rmWA) rmWA.addEventListener('click', () => {
    const t = rmText?.textContent;
    if (t) window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
  });

  /* ── GAME MODE ───────────────────────────────── */
  const gmOverlay = document.getElementById('game-mode-overlay');
  const gmClose = document.getElementById('gm-close');
  const gmQuestion = document.getElementById('gm-question');
  const gmType = document.getElementById('gm-type');
  const gmCatName = document.getElementById('gm-cat-name');
  const gmProgress = document.getElementById('gm-progress-fill');
  const gmPrev = document.getElementById('gm-prev');
  const gmNext = document.getElementById('gm-next');
  const gmShuffle = document.getElementById('gm-shuffle');
  const gmCounter = document.getElementById('gm-counter');
  const gmCatSel = document.getElementById('gm-cat-select');

  let gmQuestions = [];
  let gmIndex = 0;

  function buildGameQuestions(catId) {
    const src = catId === 'all'
      ? document.querySelectorAll('.question-item')
      : (document.querySelector('#' + catId)?.querySelectorAll('.question-item') || document.querySelectorAll('.question-item'));
    return Array.from(src).map(el => {
      const cat = el.closest('.question-category');
      const catTitle = cat?.querySelector('h2')?.textContent?.trim() || '';
      const isDare = cat?.classList.contains('dare-category');
      const isTruth = cat?.classList.contains('truth-category');
      const type = isDare ? 'dare' : isTruth ? 'truth' : 'question';
      return {
        text: el.querySelector('.question-text')?.textContent.trim() || el.textContent.trim(),
        cat: catTitle,
        type
      };
    });
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function renderGameCard() {
    if (!gmQuestion || !gmQuestions.length) return;
    const q = gmQuestions[gmIndex];
    gmQuestion.classList.remove('entering');
    void gmQuestion.offsetWidth; // reflow
    gmQuestion.classList.add('entering');
    gmQuestion.textContent = q.text;
    if (gmType) {
      gmType.className = 'gm-type ' + q.type;
      gmType.textContent = q.type === 'dare' ? '⚡ Cesaret' : q.type === 'truth' ? '💬 Doğruluk' : '❓ Soru';
    }
    if (gmCatName) gmCatName.textContent = q.cat;
    if (gmProgress) gmProgress.style.width = ((gmIndex + 1) / gmQuestions.length * 100) + '%';
    if (gmCounter) gmCounter.textContent = `${gmIndex + 1} / ${gmQuestions.length}`;
  }

  function openGameMode(catId) {
    if (!gmOverlay) return;
    gmQuestions = buildGameQuestions(catId || 'all');
    if (!gmQuestions.length) { toast('Bu kategoride soru bulunamadı'); return; }
    gmIndex = 0;
    if (gmCatSel) {
      gmCatSel.value = catId || 'all';
    }
    renderGameCard();
    gmOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  // Game mode open buttons
  document.querySelectorAll('[data-game-mode]').forEach(btn => {
    btn.addEventListener('click', () => openGameMode(btn.dataset.gameMode));
  });

  if (gmClose) gmClose.addEventListener('click', () => {
    gmOverlay?.classList.remove('open');
    document.body.style.overflow = '';
  });
  if (gmOverlay) gmOverlay.addEventListener('click', e => {
    if (e.target === gmOverlay) { gmOverlay.classList.remove('open'); document.body.style.overflow = ''; }
  });
  if (gmNext) gmNext.addEventListener('click', () => {
    if (gmIndex < gmQuestions.length - 1) { gmIndex++; renderGameCard(); }
    else { toast('🎉 Son soru! Oyun bitti'); }
  });
  if (gmPrev) gmPrev.addEventListener('click', () => {
    if (gmIndex > 0) { gmIndex--; renderGameCard(); }
  });
  if (gmShuffle) gmShuffle.addEventListener('click', () => {
    gmQuestions = shuffleArray([...gmQuestions]);
    gmIndex = 0; renderGameCard(); toast('🔀 Karıştırıldı!');
  });
  if (gmCatSel) gmCatSel.addEventListener('change', () => openGameMode(gmCatSel.value));

  /* ── ZODIAC COMPATIBILITY ────────────────────── */
  const zodiacData = {
    koc:     {koc:85,boga:45,ikizler:80,yengec:60,aslan:95,basak:65,terazi:75,akrep:78,yay:92,oglak:50,kova:72,balik:62},
    boga:    {koc:48,boga:88,ikizler:50,yengec:90,aslan:58,basak:95,terazi:82,akrep:88,yay:48,oglak:92,kova:55,balik:86},
    ikizler: {koc:78,boga:52,ikizler:82,yengec:55,aslan:82,basak:60,terazi:92,akrep:55,yay:85,oglak:50,kova:88,balik:58},
    yengec:  {koc:62,boga:88,ikizler:56,yengec:85,aslan:62,basak:86,terazi:68,akrep:92,yay:58,oglak:78,kova:55,balik:95},
    aslan:   {koc:92,boga:60,ikizler:80,yengec:65,aslan:82,basak:68,terazi:88,akrep:65,yay:88,oglak:58,kova:78,balik:65},
    basak:   {koc:65,boga:95,ikizler:60,yengec:88,aslan:68,basak:80,terazi:72,akrep:90,yay:62,oglak:92,kova:68,balik:85},
    terazi:  {koc:72,boga:82,ikizler:92,yengec:70,aslan:88,basak:72,terazi:78,akrep:72,yay:82,oglak:68,kova:88,balik:74},
    akrep:   {koc:75,boga:88,ikizler:55,yengec:92,aslan:65,basak:90,terazi:70,akrep:85,yay:68,oglak:90,kova:62,balik:95},
    yay:     {koc:90,boga:50,ikizler:85,yengec:58,aslan:88,basak:62,terazi:82,akrep:68,yay:86,oglak:62,kova:88,balik:62},
    oglak:   {koc:52,boga:92,ikizler:50,yengec:78,aslan:58,basak:92,terazi:68,akrep:90,yay:62,oglak:84,kova:72,balik:86},
    kova:    {koc:75,boga:55,ikizler:88,yengec:55,aslan:78,basak:68,terazi:88,akrep:62,yay:88,oglak:72,kova:82,balik:70},
    balik:   {koc:62,boga:86,ikizler:58,yengec:95,aslan:65,basak:85,terazi:74,akrep:95,yay:62,oglak:86,kova:70,balik:88}
  };
  const zodiacLabels = {
    90:['💜 Mükemmel Uyum','Bu çift adeta takım yıldızları gibi — her şeyde birbirini tamamlıyor.'],
    75:['💙 Çok İyi Uyum','Ortak noktalarınız çok, küçük farklılıklar ilişkiyi zenginleştirir.'],
    60:['💛 İyi Uyum','Çaba ile güzel bir ilişki kurabilirsiniz. Anlayış anahtardır.'],
    0:['🤍 Tamamlayıcı Zıtlar','Farklılıklarınız sizi daha güçlü kılabilir — açık iletişim şart!']
  };

  const signEmoji = {
    koc:'♈',boga:'♉',ikizler:'♊',yengec:'♋',aslan:'♌',basak:'♍',
    terazi:'♎',akrep:'♏',yay:'♐',oglak:'♑',kova:'♒',balik:'♓'
  };
  const signName = {
    koc:'Koç',boga:'Boğa',ikizler:'İkizler',yengec:'Yengeç',
    aslan:'Aslan',basak:'Başak',terazi:'Terazi',akrep:'Akrep',
    yay:'Yay',oglak:'Oğlak',kova:'Kova',balik:'Balık'
  };

  /* Türkçe günlük yorum havuzu — her tıklamada farklı metin */
  const signHoroscopes = {
    koc: [
      'Bugün güçlü bir enerjiyle dolup taşıyorsunuz. Uzun süredir ertelediğiniz kararı almak için tam zamanı.',
      'Öne çıkma ihtiyacı hissediyorsunuz. Liderlik vasıflarınızı ön plana çıkarın, çevrenizdekiler sizi dinlemeye hazır.',
      'İçinizdeki ateş bugün özellikle parlıyor. Aşkta cesur adımlar atmak sizi ödüllendirecek.',
      'Beklediğiniz fırsat kapınızı çalıyor. Düşünmeden değil, hissederek hareket edin bugün.',
      'Enerjinizi doğru kanalize ederseniz bugün mucizeler yaratabilirsiniz. Hedeflerinize odaklanın.'
    ],
    boga: [
      'Sabır ve kararlılığınız bugün meyvelerini veriyor. Maddi konularda olumlu gelişmeler kapıda.',
      'Güzellik ve lükse olan tutkunuz bugün dorukta. Sevdiğiniz biriyle özel bir an paylaşın.',
      'Bugün sadık kişiliğiniz ön plana çıkıyor. Ektiğiniz tohumlar filizlenmeye başlıyor.',
      'Huzur ve istikrar arayışınız sizi doğru yerlere götürüyor. İlişkilerinizde derinlik kazanıyorsunuz.',
      'Dokunsal zevkleriniz bugün canlanıyor. Kendinizi şımartmak için harika bir gün.'
    ],
    ikizler: [
      'Zihinsel merakınız zirveye çıkıyor. Yeni fikirleri denemek için cesaret buluyorsunuz bugün.',
      'İletişim yeteneğiniz bugün en güçlü halinizde. Söylemek istediklerinizi açıkça ifade edin.',
      'Sosyal enerji yüksek, yeni tanışmalar bereketli olabilir. Konuşmaya açık olun.',
      'Merak duygunuz sizi heyecan verici keşiflere sürüklüyor. Aklınızın derin köşelerini dinleyin.',
      'Uyum yeteneğiniz bugün eşsiz. İki farklı dünyayı bir arada götürebilirsiniz.'
    ],
    yengec: [
      'Sezgileriniz bugün son derece güçlü. İçinizden gelen sesi dinleyin, yanıltmaz.',
      'Sevdiklerinize karşı şefkatiniz bugün özellikle derin. Duygusal bağlarınızı güçlendirin.',
      'Ev ve aile konularında olumlu bir rüzgar esiyor. Yakınlarınızla kaliteli an paylaşın.',
      'Duygusal açıdan hassas bir gün. Kendinize nazik davranın, sınırlarınızı koruyun.',
      'Koruyucu yapınız bugün çevrenizdekilere güven veriyor. Sevginin enerjisi etrafınızı sarıyor.'
    ],
    aslan: [
      'Bugün sahneye çıkma zamanı! Parlayan karizmanızla çevrenizi büyülüyorsunuz.',
      'Yaratıcılığınız patlamaya hazır. Sanatsal veya ifadesel bir şeyler yapın bugün.',
      'Liderlik doğanız bugün tam anlamıyla ortaya çıkıyor. Öne geçin, o koltuk size ait.',
      'Kalbinizdeki asalet bugün her halınızdan belli. Sevdiklerinize olan bağlılığınız güçleniyor.',
      'Güneş sizin için parlıyor bugün. Cömertliğiniz ve sıcaklığınız herkesi etkiliyor.'
    ],
    basak: [
      'Dikkat ve özen gerektiren bir gün. Detaylar büyük farklar yaratıyor bugün.',
      'Analitik zekanız zirvede. Karmaşık sorunları çözme konusunda takdire değer bir başarı yakalayacaksınız.',
      'Sağlık ve rutine verdiğiniz önem bugün size huzur getiriyor. Küçük adımlar büyük değişimler yaratır.',
      'Yardımsever doğanız bugün parılıyor. Birileri size ihtiyaç duyuyor, fark edeceksiniz.',
      'Mükemmeliyetçi yanınız bugün sizi öne taşıyor. Her şeyi yerli yerine oturtuyorsunuz.'
    ],
    terazi: [
      'Denge ve uyum arayışınız bugün somut karşılık buluyor. İlişkilerinizde güzel bir denge kuruyorsunuz.',
      'Estetik duyarlılığınız bugün zirveye çıkıyor. Güzel şeyler size ilham veriyor.',
      'Adalet duygunuz bugün rehberiniz. Zor kararlarınızı yüreğinizle ve aklınızla birlikte alın.',
      'Romantizm havasında bir gün sizi bekliyor. Partnerinizle kaliteli zaman geçirin.',
      'Diplomatik yetenekleriniz bugün parlıyor. Çatışmaları uyum içinde çözüyorsunuz.'
    ],
    akrep: [
      'Derin sezgileriniz bugün gerçekleri gün yüzüne çıkarıyor. Güvendiğiniz içgüdülerinizi takip edin.',
      'Tutkunuz ve kararlılığınız bugün güçlü. İstediğiniz şeyin peşine düşün.',
      'Gizemli havanız insanları size çekiyor. Duygusal derinliğiniz bir güç kaynağı.',
      'Dönüşüm enerjisi üzerinizde yoğun. Bırakmanız gerekenleri serbest bırakın.',
      'İçgüdüsel bilgeliğiniz bugün size rehberlik ediyor. Yüzeyin altına bakın, asıl gerçek orada.'
    ],
    yay: [
      'Özgürlük ve macera ruhu içinizde kabarıyor. Yeni ufuklar sizi davet ediyor.',
      'Optimizminiz bugün bulaşıcı. Çevrenizdekilere ilham kaynağı oluyorsunuz.',
      'Felsefi düşünceleriniz yoğunlaşıyor. Hayatın büyük sorularını bugün içinizde hissediyorsunuz.',
      'Yeni yerler, yeni deneyimler… Maceraya atılmak için cesaretiniz bugün zirveye çıkıyor.',
      'Dürüstlüğünüz ve açık yürekliliğiniz bugün size güven kazandırıyor. Gerçeği söylemekten çekinmeyin.'
    ],
    oglak: [
      'Sabır ve azminiz bugün meyvelerini veriyor. Uzun vadeli hedeflerinize emin adımlarla ilerliyorsunuz.',
      'Sorumluluk duygunuz bugün size saygınlık kazandırıyor. Güvenilirliğiniz paha biçilemez.',
      'Kariyer konularında olumlu gelişmeler var. Kontrolü elinizde tutun, başarı yakın.',
      'Pratik zekanız bugün çözüm bulmanıza yardımcı oluyor. Adım adım, taş taş örüyorsunuz.',
      'Disiplin ve çalışkanlığınız bugün çevrenize örnek oluyor. Hedefe kilitli kalın.'
    ],
    kova: [
      'Yenilikçi fikirleriniz bugün parlıyor. Alışılmışın dışına çıkmaktan çekinmeyin.',
      'İnsancıl yanınız bugün ön plana çıkıyor. Kolektif faydayı düşünen kararlar alıyorsunuz.',
      'Bağımsız ruhunuz bugün özgürce dolaşıyor. Kendi yolunuzu çizin, iz sürücüler izlesin.',
      'Teknoloji ve sanat arasındaki köprüyü siz kuruyorsunuz bugün. Yaratıcılığınız sınır tanımıyor.',
      'Geleceğe bakışınız bugün netleşiyor. Devrimci düşünceleriniz çevrenizi etkiliyor.'
    ],
    balik: [
      'Sezgileriniz bugün çok güçlü. Hayal gücünüz gerçekleştirebileceğiniz bir vizyona dönüşüyor.',
      'Empati yeteneğiniz bugün zirveye çıkıyor. Çevrenizdekiler sizi anlayan biri olarak görüyor.',
      'Yaratıcılık dalgası sizi etkiliyor. Sanatsal bir şeyler yaratmak için harika bir gün.',
      'Romantik ruhunuz bugün herkese bulaşıyor. Aşkı hayatınızın her alanında hissediyorsunuz.',
      'Mistik bir his içinizi sarıyor. Rüyalarınız ve sezgileriniz bugün özellikle anlamlı.'
    ]
  };

  const _moods    = ['Romantik 💕','Enerjik ⚡','Sakin 😌','Heyecanlı 🌟','Tutkulu 🔥','Mutlu 😊','Meraklı 🔍','Oyuncu 🎭','Özgüvenli 💪','Sezgisel 🔮','Yaratıcı 🎨','İyimser ☀️'];
  const _colors   = ['Mor','Kırmızı','Mavi','Yeşil','Altın','Pembe','Turuncu','Lacivert','Gümüş','Bordo','Turkuaz','Lila'];
  const _signKeys = ['koc','boga','ikizler','yengec','aslan','basak','terazi','akrep','yay','oglak','kova','balik'];

  function _rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function getRandomDailyData(turkSign) {
    const filtered = _signKeys.filter(k => k !== turkSign);
    return {
      mood:          _rnd(_moods),
      color:         _rnd(_colors),
      lucky_number:  Math.floor(Math.random() * 90) + 1,
      compatibility: signName[_rnd(filtered)]
    };
  }

  function getZodiacLabel(score) {
    const key = parseInt(Object.keys(zodiacLabels).sort((a,b)=>b-a).find(k => score >= k));
    return zodiacLabels[key] || zodiacLabels[0];
  }

  /* Cinsiyet bazlı enerji modifiyesi — her burç erkek/kız farklı */
  const genderMod = {
    koc:     {kiz:3, erkek:5}, boga:    {kiz:5, erkek:2},
    ikizler: {kiz:2, erkek:4}, yengec:  {kiz:5, erkek:2},
    aslan:   {kiz:3, erkek:5}, basak:   {kiz:4, erkek:3},
    terazi:  {kiz:4, erkek:3}, akrep:   {kiz:4, erkek:4},
    yay:     {kiz:2, erkek:4}, oglak:   {kiz:3, erkek:4},
    kova:    {kiz:3, erkek:3}, balik:   {kiz:5, erkek:2}
  };

  function getDailyScore(s1, g1, s2, g2) {
    const base   = zodiacData[s1]?.[s2] || zodiacData[s2]?.[s1] || 70;
    const today  = new Date();
    const day    = Math.floor((today - new Date(today.getFullYear(),0,0)) / 86400000);
    const i1     = _signKeys.indexOf(s1), i2 = _signKeys.indexOf(s2);
    const dailyV = ((day * 7 + i1 * 13 + i2 * 11) % 21) - 10; /* -10..+10, her gün değişir */
    const gBonus = (genderMod[s1]?.[g1] || 0) + (genderMod[s2]?.[g2] || 0);
    return Math.min(99, Math.max(25, base + gBonus + dailyV));
  }

  function renderSignCard(sign, gender) {
    const d      = getRandomDailyData(sign);
    const text   = _rnd(signHoroscopes[sign] || ['Bugün enerjiniz yoğun ve odaklı.']);
    const gIcon  = gender === 'erkek' ? '👨' : '👩';
    const gLabel = gender === 'erkek' ? 'Erkek' : 'Kız';
    return `
      <div class="zodiac-sign-card">
        <div class="zsc-header">
          <span class="zsc-emoji">${signEmoji[sign]}</span>
          <strong>${gIcon} ${signName[sign]}</strong>
          <span class="zsc-source">${gLabel}</span>
        </div>
        <div class="zsc-row"><span>Bugünkü Ruh Hali</span><b>${d.mood}</b></div>
        <div class="zsc-row"><span>Şanslı Renk</span><b>${d.color}</b></div>
        <div class="zsc-row"><span>Şanslı Sayı</span><b>${d.lucky_number}</b></div>
        <div class="zsc-row"><span>Uyumlu Burç (bugün)</span><b>${d.compatibility}</b></div>
        <p class="zsc-horoscope">${text}</p>
      </div>`;
  }

  const z1 = document.getElementById('zodiac-sel-1');
  const z2 = document.getElementById('zodiac-sel-2');
  const zBtn = document.getElementById('zodiac-btn');
  const zResult = document.getElementById('zodiac-result');
  const zScore = document.getElementById('zodiac-score');
  const zLbl = document.getElementById('zodiac-lbl');
  const zDesc = document.getElementById('zodiac-desc');
  const zHearts = document.getElementById('zodiac-hearts');

  let gender1 = 'kiz', gender2 = 'erkek';

  document.querySelectorAll('.gender-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.for;
      document.querySelectorAll(`.gender-btn[data-for="${target}"]`).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (target === '1') gender1 = btn.dataset.gender;
      else                gender2 = btn.dataset.gender;
    });
  });

  if (zBtn && z1 && z2) {
    zBtn.addEventListener('click', () => {
      const s1 = z1.value, s2 = z2.value;
      if (!s1 || !s2) { toast('Lütfen iki burç seçin'); return; }

      /* Uyum skoru — cinsiyet + günlük varyasyon */
      const pct = getDailyScore(s1, gender1, s2, gender2);
      const [lbl, desc] = getZodiacLabel(pct);
      if (zScore) zScore.textContent = pct + '%';
      if (zLbl)   zLbl.textContent   = lbl;
      if (zDesc)  zDesc.textContent  = desc;
      if (zHearts) {
        const filled = Math.round(pct / 10);
        zHearts.innerHTML = Array.from({length:10},(_,i)=>`<span>${i<filled?'♥':'♡'}</span>`).join('');
      }
      if (zResult) zResult.classList.add('show');

      /* Günlük enerji — yerel rastgele yorum */
      const apiInfo = document.getElementById('zodiac-api-info');
      if (!apiInfo) return;
      apiInfo.style.display = 'grid';
      apiInfo.innerHTML = renderSignCard(s1, gender1) + renderSignCard(s2, gender2);
    });
  }

  /* ── LOVE LANGUAGE QUIZ ──────────────────────── */
  const llQuestions = [
    { q: 'Sevgiliniz sizi nasıl mutlu eder?', opts: [['Sarılıp öpüşür','touch'],['Güzel sözler söyler','words'],['Seninle vakit geçirir','time'],['Yardımında bulunur','service'],['Sürpriz hediye getirir','gifts']] },
    { q: 'Sevgililerin en büyük hata nedir?', opts: [['Fiziksel yakınlığı ihmal etmek','touch'],['Takdirini ifade etmemek','words'],['Kaliteli zaman harcamamak','time'],['Küçük şeylerde yardım etmemek','service'],['Özel günleri unutmak','gifts']] },
    { q: 'Uzun bir günün ardından sizi en çok ne ruhata kavuşturur?', opts: [['Sevgilinizin kucağında uzanmak','touch'],['Harika olduğunuzu duymak','words'],['Beraber film izlemek','time'],['Yemeği o hazırlamış bulmak','service'],['Küçük bir sürpriz bulmak','gifts']] },
    { q: 'Sevgilinizle kavga ettiğinizde ne hissettirirse barışırsınız?', opts: [['El tutmak, sarılmak','touch'],['Özür ve tatlı sözler','words'],['Birlikte yürüyüşe çıkmak','time'],['Bir şeyler yaparak göstermek','service'],['Bir şey getirmek','gifts']] },
    { q: 'Sizi en çok ne mutlu eder?', opts: [['Dokunuş ve sevgi gösterisi','touch'],['Teşekkür ve takdir','words'],['Planlanmış özel an','time'],['Önceden düşünüp yardım','service'],['Düşünülmüş hediye','gifts']] }
  ];
  const llResults = {
    touch:   { icon:'🤗', title:'Fiziksel Temas', desc:'Sarılmak, el tutmak ve dokunuş seni en çok mutlu eder. Yakınlık senin için her şeyden değerli.' },
    words:   { icon:'💌', title:'Sözel Onay', desc:'Teşekkür, övgü ve tatlı sözler kalbine doğrudan ulaşır. Takdir edilmek sana güç verir.' },
    time:    { icon:'⏰', title:'Kaliteli Zaman', desc:'Sevdiğinle birlikte, telefon kapalı, tamamen var olmak — bu senin için paha biçilmez.' },
    service: { icon:'🛠', title:'Hizmet Eylemi', desc:'Birisinin seni düşünerek bir şeyler yapması, sözden çok daha derin bir sevgi ifadesidir.' },
    gifts:   { icon:'🎁', title:'Hediye Alma', desc:'Sürpriz ve düşünülmüş hediyeler senin için derin bir ilgi ve sevgi sembolüdür.' }
  };

  let llAnswers = {};
  let llStep = 0;

  function renderLLQuestion() {
    const qEl = document.getElementById('ll-question');
    const optsEl = document.getElementById('ll-options');
    const dots = document.querySelectorAll('.quiz-dot');
    if (!qEl || !optsEl) return;
    if (llStep >= llQuestions.length) { showLLResult(); return; }
    const q = llQuestions[llStep];
    qEl.textContent = q.q;
    optsEl.innerHTML = q.opts.map(([lbl, val]) =>
      `<button class="quiz-opt" data-val="${val}">${lbl}</button>`
    ).join('');
    dots.forEach((d, i) => {
      d.classList.remove('active','done');
      if (i < llStep) d.classList.add('done');
      if (i === llStep) d.classList.add('active');
    });
  }

  function showLLResult() {
    const max = Object.entries(llAnswers).reduce((a,b) => b[1] > a[1] ? b : a, ['touch',0])[0];
    const r = llResults[max];
    const qw = document.getElementById('ll-quiz-wrap');
    const resEl = document.getElementById('ll-result');
    const riEl = document.getElementById('ll-result-icon');
    const rtEl = document.getElementById('ll-result-title');
    const rdEl = document.getElementById('ll-result-desc');
    if (qw) qw.style.display = 'none';
    if (resEl) resEl.classList.add('show');
    if (riEl) riEl.textContent = r.icon;
    if (rtEl) rtEl.textContent = r.title;
    if (rdEl) rdEl.textContent = r.desc;
    document.querySelectorAll('.quiz-dot').forEach(d => { d.classList.remove('active'); d.classList.add('done'); });
  }

  document.addEventListener('click', e => {
    if (e.target.classList.contains('quiz-opt')) {
      const val = e.target.dataset.val;
      llAnswers[val] = (llAnswers[val] || 0) + 1;
      llStep++;
      renderLLQuestion();
    }
    if (e.target.classList.contains('quiz-restart')) {
      llAnswers = {}; llStep = 0;
      const qw = document.getElementById('ll-quiz-wrap');
      const resEl = document.getElementById('ll-result');
      if (qw) qw.style.display = '';
      if (resEl) resEl.classList.remove('show');
      renderLLQuestion();
    }
  });

  /* ── INIT ────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    injectGKAnswers();
    initQuestionItems();
    initCatTabs();
    renderLLQuestion();
  });

  // Also init on load in case DOMContentLoaded already fired
  if (document.readyState !== 'loading') {
    injectGKAnswers();
    initQuestionItems();
    initCatTabs();
    renderLLQuestion();
  }

})();
