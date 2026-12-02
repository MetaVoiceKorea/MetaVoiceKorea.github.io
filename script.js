/* 메타보이스 랜딩 페이지 동작 */
(() => {
  document.documentElement.classList.add('js'); // JS가 동작할 때만 스크롤 등장 효과용으로 숨김
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 헤더 · 모바일 메뉴 · 현재 섹션 ---------- */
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
  $$('a', nav).forEach(a => a.addEventListener('click', closeNav));

  const navLinks = $$('a', nav);
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-current', a.hash === '#' + e.target.id));
    $$('.nav__group', nav).forEach(g => g.classList.toggle('is-current', !!$('.nav__sub a.is-current', g)));
  }), { rootMargin: '-45% 0px -50% 0px' });
  new Set(navLinks.map(a => a.hash)).forEach(h => { const t = $(h); if (t) secObs.observe(t); });
  // 하위 메뉴를 누르면 드롭다운이 바로 닫히도록 포커스 해제
  $$('.nav__sub a', nav).forEach(a => a.addEventListener('click', () => a.blur()));

  /* ---------- 숫자 카운트업 ---------- */
  const countUp = el => {
    if (el.dataset.done) return; el.dataset.done = 1;
    const end = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end.toLocaleString() + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const tick = now => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString() + suf;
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
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revObs.observe(el));
  setTimeout(() => $$('.hero [data-count]').forEach(countUp), 900);

  /* ---------- 히어로 빗살 패널: 마우스 따라 살짝 움직임 ---------- */
  const strokes = $('#strokes');
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    const hero = $('.hero');
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      strokes.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      strokes.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    hero.addEventListener('mouseleave', () => { strokes.style.setProperty('--mx', 0); strokes.style.setProperty('--my', 0); });
  }

  /* ---------- 서비스 목록 + 상세 ---------- */
  const ic = p => `<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const services = [
    { title: '온라인 조사', icon: ic('<rect x="6" y="8" width="36" height="24" rx="3"/><path d="M18 40h12M24 32v8"/><path d="M16 20l5 5 11-10"/>'),
      body: '웹·모바일 설문을 직접 제작·배포하고, 응답 현황을 실시간으로 관리합니다. 패널 조사와 링크 배포 모두 가능합니다.',
      list: ['짧은 기간에 많은 표본이 필요할 때', '복잡한 분기·로테이션 문항이 있을 때', '이미지·영상 자극물을 보여줘야 할 때'],
      time: '2~4주', out: '원자료 · 통계표 · 보고서' },
    { title: '전화 조사', icon: ic('<path d="M12 6h8l3 9-5 3a24 24 0 0 0 12 12l3-5 9 3v8a3 3 0 0 1-3 3A36 36 0 0 1 9 9a3 3 0 0 1 3-3"/>'),
      body: '숙련된 면접원이 CATI 시스템으로 조사합니다. 유선·무선 RDD, 명부 기반 조사를 지원합니다.',
      list: ['고령층 등 온라인 접근이 어려운 대상', '지역 단위 대표성이 중요한 여론조사', '명부 기반 만족도 조사'],
      time: '1~3주', out: '원자료 · 통계표 · 콜 현황' },
    { title: '정성 조사', icon: ic('<circle cx="17" cy="16" r="6"/><circle cx="33" cy="18" r="5"/><path d="M5 40c0-7 5-12 12-12s12 5 12 12M28 40c0-4 2-9 7-9s8 5 8 9"/>'),
      body: 'FGI·심층 인터뷰로 숫자만으로는 알 수 없는 이유와 맥락을 찾습니다. 리크루팅부터 녹취 정리까지 맡습니다.',
      list: ['정량조사 전 가설을 세울 때', '결과의 이유와 맥락을 알고 싶을 때', '정책·서비스 개선 아이디어가 필요할 때'],
      time: '2~5주', out: '녹취록 · 요약 · 결과 보고서' },
    { title: '데이터 처리', icon: ic('<ellipse cx="24" cy="10" rx="15" ry="5"/><path d="M9 10v12c0 3 7 5 15 5s15-2 15-5V10M9 22v12c0 3 7 5 15 5s15-2 15-5V22"/>'),
      body: '데이터 클리닝, 코딩, 가중치 부여, 통계표 작성까지 검수 기준에 따라 꼼꼼히 처리합니다.',
      list: ['이미 수집한 데이터를 정리해야 할 때', '가중치·교차분석 기준이 필요할 때', '반복 조사의 통계표를 표준화할 때'],
      time: '3일~2주', out: '정제 데이터 · 가중치 · 통계표' },
    { title: '분석 · 보고서', icon: ic('<path d="M8 40V22M18 40V10M28 40V26M38 40V16M4 40h40"/>'),
      body: '교차분석과 고급 통계분석으로 핵심을 짚고, 바로 쓸 수 있는 보고서와 발표 자료로 정리합니다.',
      list: ['결과를 정책·사업 자료로 써야 할 때', '집단별 차이를 통계적으로 검증할 때', '경영진·위원회 발표 자료가 필요할 때'],
      time: '1~3주', out: '분석 보고서 · 발표 자료' }
  ];
  const items = $$('.svc__item'), panel = $('#svcPanel');
  let svcIdx = -1;
  const renderSvc = (i, animate = true) => {
    if (i === svcIdx) return; svcIdx = i;
    items.forEach((b, k) => { b.classList.toggle('is-active', k === i); b.setAttribute('aria-selected', k === i); });
    const s = services[i];
    const apply = () => {
      $('#svcIcon').innerHTML = s.icon;
      $('#svcTitle').textContent = s.title;
      $('#svcBody').textContent = s.body;
      $('#svcList2').innerHTML = s.list.map(x => `<li>${x}</li>`).join('');
      $('#svcTime').textContent = s.time;
      $('#svcOut').textContent = s.out;
      panel.classList.remove('is-switching');
    };
    if (animate) { panel.classList.add('is-switching'); setTimeout(apply, 220); } else apply();
  };
  items.forEach((b, i) => {
    b.addEventListener('click', () => renderSvc(i));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault();
      const n = (i + d + items.length) % items.length; items[n].focus(); renderSvc(n);
    });
  });
  renderSvc(0, false);

  /* ---------- 강점 가로 아코디언 (자동 순환) ---------- */
  const accs = $$('.acc'), accWrap = $('#accordion');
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

  /* ---------- 고객 후기 (가운데 한 장씩) ---------- */
  const slides = $$('.v-slide'), dotsWrap = $('#vDots'), stage = $('#voiceStage');
  let vIdx = 0, vTimer;
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.setAttribute('aria-label', `${i + 1}번째 후기`);
    d.addEventListener('click', () => { showV(i); vAuto(); });
    dotsWrap.appendChild(d);
  });
  const dots = $$('button', dotsWrap);
  const showV = i => {
    vIdx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === vIdx));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === vIdx));
  };
  const vAuto = () => { clearInterval(vTimer); if (!reduce) vTimer = setInterval(() => showV(vIdx + 1), 5500); };
  $('#vPrev').addEventListener('click', () => { showV(vIdx - 1); vAuto(); });
  $('#vNext').addEventListener('click', () => { showV(vIdx + 1); vAuto(); });
  let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  stage.addEventListener('pointerup', e => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) { showV(vIdx + (dx < 0 ? 1 : -1)); vAuto(); }
  });
  showV(0); vAuto();

  /* ---------- FAQ: 하나만 펼치기 ---------- */
  const faqs = $$('.faq details');
  faqs.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; });
  }));
})();
