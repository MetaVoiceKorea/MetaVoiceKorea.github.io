/* 메타보이스 홈페이지 동작 (모든 페이지 공통, 없는 요소는 건너뜀) */
(() => {
  document.documentElement.classList.add('js'); // JS가 동작할 때만 스크롤 등장 효과용으로 숨김
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- 헤더 · 모바일 메뉴 · 현재 페이지 ---------- */
  const header = $('.header'), toTop = $('#toTop');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', scrollY > 10);
    toTop.classList.toggle('is-shown', scrollY > 700);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  const burger = $('#burger'), nav = $('#nav');
  const closeNav = () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', false); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('is-open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => { closeNav(); a.blur(); }));
  const pageKey = document.body.dataset.page;
  $$('.nav__group', nav).forEach(g => g.classList.toggle('is-current', g.dataset.page === pageKey));

  /* 하위 페이지 바로가기 탭: 지금 보는 구역 표시 */
  const local = $$('.localnav a');
  if (local.length) {
    const obs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) local.forEach(a => a.classList.toggle('is-current', a.hash === '#' + e.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    // 같은 페이지 안의 구역(#...)만 따라가며 표시 (게시판처럼 다른 페이지로 가는 탭은 제외)
    local.forEach(a => { const t = a.hash && a.pathname === location.pathname ? $(a.hash) : null; if (t) obs.observe(t); });
  }

  /* ---------- 숫자 카운트업 ---------- */
  const countUp = el => {
    if (el.dataset.done) return; el.dataset.done = 1;
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    const fmt = n => el.dataset.plain ? String(n) : n.toLocaleString();
    if (reduce) { el.textContent = fmt(end) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3)))) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- 스크롤 등장 ---------- */
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    $$('[data-count]', e.target).forEach(countUp);
    revObs.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revObs.observe(el));

  /* ---------- 히어로: 목소리 파형 ---------- */
  const wave = $('#wave');
  if (wave) {
    const N = 34;
    for (let i = 0; i < N; i++) {
      const b = document.createElement('i');
      const x = i / (N - 1);
      const h = 18 + 70 * Math.sin(Math.PI * x) * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7)));
      b.style.setProperty('--h', h.toFixed(0) + '%');
      b.style.setProperty('--t', (0.9 + (i % 5) * 0.17).toFixed(2) + 's');
      b.style.setProperty('--dl', (-(i * 0.13) % 1.2).toFixed(2) + 's');
      wave.appendChild(b);
    }
  }
  const stage = $('#strokes'), hero = $('.hero');
  if (stage && hero && !reduce && matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      stage.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    hero.addEventListener('mouseleave', () => { stage.style.setProperty('--mx', 0); stage.style.setProperty('--my', 0); });
  }

  /* ---------- 사업 영역: 조사 서비스 + AX 솔루션 (내용은 build.py에서 만들어 둠) ---------- */
  const panel = $('#svcPanel');
  if (panel) {
    const items = $$('.svc__item'), panes = $$('.svc__pane', panel);
    const show = (i, focus) => {
      items.forEach((b, k) => { const on = k === i; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
      panes.forEach((p, k) => p.classList.toggle('is-active', k === i));
      if (focus) items[i].focus();
    };
    items.forEach((b, i) => {
      b.addEventListener('click', () => show(i));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return; e.preventDefault(); show((i + d + items.length) % items.length, true);
      });
    });
    // 함께 쓰는 AX 솔루션 바로가기
    $$('[data-go]', panel).forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(+a.dataset.go); history.replaceState(null, '', '#svc-' + a.dataset.go); }));
    // services.html#svc-3, #ax 로 들어오면 해당 항목을 펼침
    const fromHash = () => {
      const m = location.hash.match(/^#svc-(\d+)$/);
      const i = m ? +m[1] : location.hash === '#ax' ? 4 : -1;
      if (i >= 0 && items[i]) { show(i); $('#research').scrollIntoView(); }
    };
    fromHash();
    addEventListener('hashchange', fromHash);
  }

  /* ---------- 특장점 가로 아코디언 (자동 순환) ---------- */
  const accWrap = $('#accordion');
  if (accWrap) {
    const accs = $$('.acc', accWrap);
    let accIdx = 0, accTimer;
    const openAcc = i => { accIdx = i; accs.forEach((a, k) => a.classList.toggle('is-open', k === i)); };
    const accAuto = () => { clearInterval(accTimer); if (!reduce) accTimer = setInterval(() => openAcc((accIdx + 1) % accs.length), 6000); };
    accs.forEach((a, i) => {
      a.addEventListener('click', () => openAcc(i));
      a.addEventListener('mouseenter', () => { if (matchMedia('(min-width: 901px)').matches) openAcc(i); });
      a.addEventListener('focus', () => openAcc(i));
      a.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAcc(i); } });
    });
    accWrap.addEventListener('mouseenter', () => clearInterval(accTimer));
    accWrap.addEventListener('mouseleave', accAuto);
    accAuto();
  }

  /* ---------- 연혁: 연도 탭 ---------- */
  const yTabs = $$('.track__tabs button'), yLists = $$('.track__list');
  yTabs.forEach(t => t.addEventListener('click', () => {
    yTabs.forEach(o => { const on = o === t; o.classList.toggle('is-active', on); o.setAttribute('aria-selected', on); });
    yLists.forEach(l => l.classList.toggle('is-active', l.dataset.y === t.dataset.y));
  }));

  /* ---------- 진행 방식: 정량 / 정성 탭 ---------- */
  const pTabs = $$('.proc__tabs button'), pFlows = $$('.flow[data-p]');
  pTabs.forEach(t => t.addEventListener('click', () => {
    pTabs.forEach(o => { const on = o === t; o.classList.toggle('is-active', on); o.setAttribute('aria-selected', on); });
    pFlows.forEach(f => f.classList.toggle('is-active', f.dataset.p === t.dataset.p));
  }));

  /* ---------- 고객 로고 클라우드: 분야 선택 ---------- */
  const cats = $$('.cloud__filter button'), logos = $$('.cloud__logos .cl');
  cats.forEach(b => b.addEventListener('click', () => {
    cats.forEach(o => o.classList.toggle('is-active', o === b));
    const c = b.dataset.cat;
    logos.forEach(l => l.classList.toggle('is-dim', c !== 'all' && l.dataset.cat !== c));
  }));

  /* ---------- FAQ: 하나만 펼치기 ---------- */
  const faqs = $$('.faq details');
  faqs.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; });
  }));

  /* ---------- 유튜브 영상 넣기: 유튜브 주소만 있는 줄 → 페이지 안 재생 화면 ---------- */
  const ytInfo = url => {
    try {
      const u = new URL(url, location.href), h = u.hostname.replace(/^(www|m)\./, '');
      let id = null, short = false;
      if (h === 'youtu.be') id = u.pathname.split('/')[1];
      else if (/^youtube(-nocookie)?\.com$/.test(h)) {
        const m = u.pathname.match(/^\/(shorts|live|embed)\/([\w-]{11})/);
        id = u.searchParams.get('v') || (m && m[2]);
        short = !!(m && m[1] === 'shorts');
      }
      if (!id || !/^[\w-]{11}$/.test(id)) return null;
      const t = (u.searchParams.get('t') || u.searchParams.get('start') || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(\d+)s?$/);
      const start = t ? (+(t[1] || 0)) * 3600 + (+(t[2] || 0)) * 60 + (+t[3]) : 0;
      return { id, short, start };
    } catch (e) { return null; }
  };
  const ytBox = (info, title) => {
    const box = document.createElement('div');
    box.className = 'video' + (info.short ? ' video--short' : '');
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${info.id}${info.start ? '?start=' + info.start : ''}`;
    f.title = title || 'YouTube 영상';
    f.loading = 'lazy';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    box.appendChild(f);
    return box;
  };
  // 글 맨 위 'link:' 칸이 유튜브 주소일 때
  $$('[data-video]').forEach(el => { const info = ytInfo(el.dataset.video); if (info) el.replaceWith(ytBox(info, el.dataset.title)); else el.remove(); });

  /* ---------- 마크다운 글 그리기 (marked 라이브러리) ---------- */
  if (window.marked) {
    $$('[data-md]').forEach(box => {
      const src = box.querySelector('script[type="text/markdown"]');
      if (!src) return;
      const out = document.createElement('div');
      out.className = 'md__out';
      out.innerHTML = marked.parse(src.textContent, { gfm: true, breaks: true });
      $$('a[href^="http"]', out).forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
      // 본문에서 유튜브 주소만 단독으로 쓴 줄은 영상으로 바꿈 (문장 속 링크는 그대로)
      $$('p', out).forEach(p => {
        const a = p.children.length === 1 && p.firstElementChild.tagName === 'A' ? p.firstElementChild : null;
        if (!a || p.textContent.trim() !== a.textContent.trim()) return;
        const info = ytInfo(a.href);
        if (info) p.replaceWith(ytBox(info));
      });
      // 표 모양 지정: 표 바로 위 줄에 <!-- 표: 세로 --> 처럼 씀 (가로·세로·모두·없음)
      const TABLE_STYLE = { '가로': 'row', '세로': 'col', '모두': 'both', '없음': 'plain', row: 'row', col: 'col', both: 'both', plain: 'plain' };
      const walker = document.createTreeWalker(out, NodeFilter.SHOW_COMMENT);
      const marks = [];
      while (walker.nextNode()) marks.push(walker.currentNode);
      marks.forEach(c => {
        // 예: <!-- 표: 세로 -->, <!-- 표: 가로, 세로줄 없음 -->, <!-- 표: 세로줄 없음 -->
        const m = c.nodeValue.trim().match(/^(?:표|table)\s*:\s*(.+)$/i);
        if (!m) return;
        const cls = [];
        m[1].split(/[,，]/).map(s => s.replace(/\s+/g, '').toLowerCase()).forEach(k => {
          if (TABLE_STYLE[k]) cls.push('tbl--' + TABLE_STYLE[k]);
          else if (k === '세로줄없음' || k === 'novline') cls.push('tbl--novline');
        });
        if (!cls.length) return;
        let el = c.nextSibling;
        while (el && el.nodeType !== 1) el = el.nextSibling;
        const t = el && (el.tagName === 'TABLE' ? el : el.querySelector && el.querySelector('table'));
        if (t) t.classList.add(...cls);
      });
      $$('table', out).forEach(t => { const w = document.createElement('div'); w.className = 'md__table'; t.replaceWith(w); w.appendChild(t); });
      box.appendChild(out);
      box.classList.add('is-rendered');
    });
  }

  /* ---------- 게시판 목록: 종류 선택 + 쪽 나누기 (10개씩) ---------- */
  $$('.blist[data-per]').forEach(list => {
    const sec = list.closest('section'), pager = $('.pager', sec), count = $('.blist__count', sec);
    const per = +list.dataset.per, all = $$('li[data-type]', list), chips = $$('.blist__filter button', sec);
    let type = '', pageNo = 1;
    const draw = () => {
      const rows = all.filter(li => !type || li.dataset.type === type);
      const pages = Math.max(1, Math.ceil(rows.length / per));
      pageNo = Math.min(pageNo, pages);
      all.forEach(li => { li.hidden = true; });
      rows.slice((pageNo - 1) * per, pageNo * per).forEach(li => { li.hidden = false; });
      if (count) count.textContent = rows.length;
      pager.innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) =>
        `<button type="button" data-p="${i + 1}"${i + 1 === pageNo ? ' class="is-current" aria-current="page"' : ''}>${i + 1}</button>`).join('');
    };
    pager.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      pageNo = +b.dataset.p; draw(); sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
    chips.forEach(b => b.addEventListener('click', () => {
      chips.forEach(o => o.classList.toggle('is-active', o === b));
      type = b.dataset.type; pageNo = 1; draw();
    }));
    draw();
  });

  /* ---------- 팝업 공지: 공지사항 중 popup: true 인 글 (오늘 하루 보지 않기) ---------- */
  const pop = $('#popup');
  if (pop) {
    // '보지 않기'를 누른 때부터 24시간 동안 숨김 (만료 시각을 저장. 배포·새로고침과 무관)
    const DAY = 24 * 60 * 60 * 1000, key = b => 'mv-pop-' + b.dataset.pop;
    const all = $$('.popup__box', pop);
    all.forEach(b => { const until = Number(store.get(key(b))); if (until && Date.now() < until) b.hidden = true; });
    const open = () => all.filter(b => !b.hidden);
    if (open().length) setTimeout(() => { pop.hidden = false; requestAnimationFrame(() => pop.classList.add('is-open')); }, 600);
    const closeBox = b => {
      if ($('.pop-today', b).checked) store.set(key(b), String(Date.now() + DAY));
      b.hidden = true;
      if (!open().length) { pop.classList.remove('is-open'); setTimeout(() => { pop.hidden = true; }, 300); }
    };
    all.forEach(b => $('.pop-close', b).addEventListener('click', () => closeBox(b)));
    pop.addEventListener('click', e => { if (e.target === pop) open().forEach(closeBox); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) open().forEach(closeBox); });
  }
})();
