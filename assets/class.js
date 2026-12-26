// 마스터 클래스 페이지: 링크 장면(그림 시연, 요청 없음), 변신 장면(스크롤 → r0~r5), 화면에 들어온 구역만 움직이기.
// 동작 줄이기면 <html>에 .mo 를 붙이지 않는다. 그러면 링크 장면은 분석이 끝나 다 적힌 모습, 변신 장면은 고정하지 않은 한 화면(.flat)으로 보인다
(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)], id = s => document.getElementById(s), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window);

  // 글자표 하나가 from 에서 to 로 휙 날아간다(분석 결과 → 규칙 종이). host 는 position:relative
  const fly = (host, from, to, text) => {
    const h = host.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), s = document.createElement('b');
    s.className = 'tok'; s.setAttribute('aria-hidden', 'true'); s.textContent = text; host.append(s);
    const x = a.left - h.left + (a.width - s.offsetWidth) / 2, y = a.top - h.top + (a.height - s.offsetHeight) / 2, u = b.left - h.left, v = b.top - h.top + 6;
    s.animate([{transform: `translate(${x}px,${y}px)`, easing: 'cubic-bezier(.5,0,.3,1)'}, {transform: `translate(${u}px,${v}px) scale(.8)`, opacity: 1, offset: .85}, {transform: `translate(${u}px,${v}px) scale(.5)`, opacity: 0}], 300).onfinish = () => s.remove();
  };

  const shot = (el, s) => { el.dataset.s = ''; el.offsetWidth; el.dataset.s = s; };
  if (still) return;

  root.classList.add('mo');
  $('.pn').forEach(p => p.setAttribute('pathLength', 1));
  const seen = (el, f, threshold) => new IntersectionObserver(es => f(es[es.length - 1].isIntersecting), {threshold}).observe(el);
  // .on = 지금 보이는 동안만(되풀이 움직임), .drawn = 한 번 보이면 남는다(선·파일)
  $('[data-on]').forEach(el => { seen(el, v => el.classList.toggle('on', v), .05); seen(el, v => v && el.classList.add('drawn'), .35); });

  // 첫 화면: 제목의 색 띠를 한 박자마다 한 칸 민다
  const h1 = $('h1')[0]; let beat = 0;
  setInterval(() => { if (scrollY < innerHeight && !document.hidden) h1.style.setProperty('--k', ++beat); }, 2600);

  // 링크 장면: 붙여넣은 링크의 글자가 하나씩 색 조각이 되어 날아가 영상 네 편을 채운다. AI가 편마다 영상을 훑어 재고(.scan) 결과 하나가 나오면(.lbl), 바로 밑 규칙 종이에 그 규칙이 한 줄 적힌다. 한 번만 돌고(처음부터 끝까지 4초 안) 단추로 다시 본다
  const pull = id('pull'), again = $('.again')[0], tiles = $('.rt', pull), lines = $('.paper li', pull);
  $('.tx1 b', pull).forEach(b => b.replaceChildren(...[...b.textContent].map(c => Object.assign(document.createElement('i'), {textContent: c}))));
  let waits = [], anims = [];
  const later = (ms, f) => waits.push(setTimeout(f, ms));
  const reset = () => {
    waits.forEach(clearTimeout); anims.forEach(a => a.cancel()); waits = []; anims = [];
    $('.piece,.tok', pull).forEach(e => e.remove()); tiles.forEach(e => e.classList.remove('fil', 'scan', 'lbl')); lines.forEach(e => e.classList.remove('wr'));
    pull.classList.remove('pst', 'opn'); pull.classList.add('pre');
  };
  const unfold = () => {
    pull.classList.add('opn');
    const p = pull.getBoundingClientRect(), chars = $('.tx1 i', pull).filter(e => e.offsetWidth), left = tiles.map(() => 0), N = tiles.length;
    chars.forEach((c, i) => {
      const k = i % N, m = Math.ceil((chars.length - k) / N), n = left[k]++, vid = tiles[k].firstElementChild, v = vid.getBoundingClientRect(), a = c.getBoundingClientRect(), h = v.height / m, delay = i * 20;
      const s = document.createElement('i'), col = getComputedStyle(vid), rad = col.borderRadius, x = a.left - v.left, y = a.top - v.top - n * h;
      s.className = 'piece';
      s.style.cssText = `left:${v.left - p.left}px;top:${v.top - p.top + n * h}px;width:${v.width}px;height:${h + 1}px;background:${col.backgroundColor};border-radius:${n ? 0 : rad} ${n ? 0 : rad} ${n === m - 1 ? rad : 0} ${n === m - 1 ? rad : 0}`;
      pull.append(s);
      anims.push(c.animate([{transform: 'none', color: col.backgroundColor}, {transform: 'translateY(-10px) rotateX(80deg)', opacity: 0, color: col.backgroundColor}], {duration: 180, delay, fill: 'forwards'}));
      s.animate([{transform: `translate(${x}px,${y}px) scale(${a.width / v.width},${a.height / h})`, opacity: 1, easing: 'cubic-bezier(.3,0,.5,1)'}, {transform: `translate(${x * .45}px,${y * .4}px) rotate(${(k - 1.5) * -10}deg) scale(.5,.8)`, opacity: 1, offset: .5, easing: 'cubic-bezier(.2,.9,.3,1)'}, {transform: 'none', opacity: 1}], {duration: 460, delay, fill: 'forwards'});
      if (n === m - 1) later(delay + 470, () => tiles[k].classList.add('fil'));
    });
    const end = chars.length * 20 + 540, gap = 420, scan = 500; // scan = class.css 의 훑는 시간(--sc)
    later(end, () => $('.piece', pull).forEach(e => e.remove()));
    tiles.forEach((t, k) => {
      const res = $('.rz strong', t)[0], at = end + k * gap, got = at + scan;
      later(at, () => t.classList.add('scan'));
      later(got, () => { t.classList.remove('scan'); t.classList.add('lbl'); });
      later(got + 60, () => {
        fly(pull, res, lines[k], res.innerText.trim());
        lines[k].animate([{background: 'rgba(255,255,255,0)'}, {background: '#fff', offset: .3}, {background: '#fff', offset: .65}, {background: 'rgba(255,255,255,0)'}], {duration: 700, delay: 200});
      });
      later(got + 270, () => lines[k].classList.add('wr'));
    });
    later(end + (N - 1) * gap + scan + 580, () => { anims.forEach(a => a.reverse()); anims = []; pull.classList.remove('pre', 'pst', 'opn'); again.style.visibility = ''; });
  };
  const demo = () => { reset(); later(150, () => pull.classList.add('pst')); later(650, unfold); };
  reset(); again.hidden = false; again.style.visibility = 'hidden'; again.onclick = () => { again.style.visibility = 'hidden'; demo(); };
  const watch = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { watch.disconnect(); demo(); } }, {threshold: .6}); watch.observe($('.paper', pull)[0]); // 규칙 종이가 보일 때 시작해야 적히는 순간을 놓치지 않는다

  // 변신 장면: 스크롤한 만큼을 여섯 단계로 나눠 클래스 하나로 바꾼다. 거꾸로 올려도 같은 자리면 같은 모습
  const st = id('st'), pin = st.parentNode, film = id('film'), at = [.08, .24, .4, .56, .8], ink = ['tomato', 'sky', 'grape', 'leaf', 'bubble', 'sun'];
  let now = 0, due = 0, next = 0, shown = false, run;
  // 큰 영상과 재생 막대는 늘 같은 조각에 있다. 작업마다 다르게 튼다: r0 첫 장면에 머물고, r1 쉬는 구간 없이 이어지고, r2 제일 좋은 장면에서 시작하고,
  // r3 자막이 붙고, r4 색을 입은 완성본이 처음부터 끝까지 되풀이된다. r5 는 나란히 선 다섯 편 가운데 하나라 첫 장면만 되풀이한다
  const head = $('.hdl', st)[0], play = i => {
    clearTimeout(next);
    if (!shown) return;
    const s = (now < 2 ? [1, 2, 3, 4, 5, 6] : [5, 1, 2, 3, 4, 6])[i % 6], c = getComputedStyle($('.tc.c' + s, st)[0]), l = parseFloat(c.getPropertyValue('--l')), w = parseFloat(c.getPropertyValue('--w'));
    const ms = !now ? 7000 : now === 1 ? 900 : now === 5 ? 2400 : s === 5 ? 1500 : 1000, end = now ? l + w : 20;
    film.style.setProperty('--ms', ms + 'ms'); shot(film, s);
    run?.cancel(); run = head.animate([{transform: `translateX(${l - 99.6}%)`}, {transform: `translateX(${end - 100}%)`}], {duration: ms, fill: 'forwards'});
    if (now === 1 || now > 2) next = setTimeout(play, ms, now === 5 ? 0 : i + 1);
  };
  const burst = () => {
    const r = film.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let n = 0; n < 22; n++) {
      const s = document.createElement('i'), a = (n / 22 + Math.random() * .04) * 2 * Math.PI, d = r.height * (.62 + Math.random() * .3);
      s.className = 'bit'; s.style.cssText = `left:${x}px;top:${y}px;background:var(--${ink[n % 6]});border-radius:${['50%', '5px', '50% 0'][n % 3]}`; st.append(s);
      s.animate([{transform: 'scale(.3)', easing: 'cubic-bezier(.1,.8,.3,1)'}, {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${220 * Math.random()}deg)`, offset: .6, easing: 'ease-in'}, {transform: `translate(${Math.cos(a) * d * 1.08}px,${Math.sin(a) * d * 1.08 + 24}px) scale(0)`}], 1250).onfinish = () => s.remove();
    }
  };
  const step = () => {
    due = 0;
    const r = pin.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), n = at.filter(q => p >= q).length;
    pin.classList.toggle('stk', r.top <= 1); // 화면 위에 붙은 뒤에야 작업 목록이 나타난다(앞 장면의 규칙 종이와 한 화면에 겹쳐 보이지 않게)
    if (n === now) return;
    if (n === 4 && now === 3) burst();
    now = n; st.className = 'st r' + n;
    play(n === 1 ? 1 : 0);
    if (n === 1) film.animate([{transform: 'scale(.94)'}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)'});
  };
  const queue = () => { due = due || requestAnimationFrame(step); };
  addEventListener('scroll', queue, {passive: true}); addEventListener('resize', queue); step();
  seen(st, v => { shown = v; play(0); }, .3);
})();
