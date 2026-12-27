// 고르는 것 둘: 언어(한국어는 태그 안, 영어는 data-en)와 비즈니스|인플루언서(.biz / .inf 두 벌, <html data-for>).
// 둘 다 주소(?lang= · ?for=creator)에 남기고 다른 페이지로 가는 링크([data-page])에도 붙인다. 처음 온 사람은 비즈니스
// 문의 메일 주소는 여기 한 곳. 따옴표 안에 넣으면 세 페이지의 사전 신청 버튼이 모두 살아난다. 비어 있으면 버튼은 흐린 '신청 준비 중'(<html class="shut">, site.css)이 되고,
// 신청을 받는다고 적은 문장은 그 태그의 data-off(한국어) · data-off-en(영어)으로 바뀌며 '문의 메일 준비 중'이 보인다
const CONTACT_EMAIL = 'jisenmov@gmail.com';
(() => {
  const $ = s => [...document.querySelectorAll(s)], root = document.documentElement, texts = $('[data-en]'), labelled = $('[data-en-label]');
  // 메일 제목은 data-mail 값으로 나눈다: 비어 있으면 편집 서비스, class 묶음(마스터 클래스 + 스킬 파일), class-only 마스터 클래스만, skill-only 스킬 파일만, free 시험 제작 한 편 무료(본문 틀 BODY 도 함께 넣는다)
  const SUBJECT = {
    ko: {'': '[서포트라이트] 사전 신청', 'class': '[서포트라이트 마스터 클래스] 사전 신청: 마스터 클래스 + 스킬 파일', 'class-only': '[서포트라이트 마스터 클래스] 사전 신청: 마스터 클래스만', 'skill-only': '[서포트라이트 마스터 클래스] 사전 신청: 스킬 파일만', 'free': '[서포트라이트] 무료 한 편 신청'},
    en: {'': '[SupportLight] Early sign-up', 'class': '[SupportLight Master Class] Early sign-up: Master Class + Skill Files', 'class-only': '[SupportLight Master Class] Early sign-up: Master Class only', 'skill-only': '[SupportLight Master Class] Early sign-up: Skill files only', 'free': '[SupportLight] Free video request'}
  };
  const BODY = {ko: {free: '하시는 일: \r\n알리고 싶은 것: \r\n원본 영상(첨부 또는 공유 링크): \r\n'}, en: {free: 'What you do: \r\nWhat you want people to know: \r\nYour raw clips (attach or share a link): \r\n'}};
  if (CONTACT_EMAIL) {
    $('[data-contact]').forEach(a => { a.href = 'mailto:' + CONTACT_EMAIL; a.removeAttribute('role'); a.removeAttribute('aria-disabled'); });
    $('[data-contact-note]').forEach(e => e.hidden = true);
  } else {
    root.classList.add('shut');
    const narrow = matchMedia('(max-width:700px)').matches; // 좁은 화면 상단에는 영어 두 단어가 들어가지 않는다
    $('[data-off]').forEach(e => { e.textContent = e.dataset.off; e.dataset.en = e.dataset.offEn; });
    $('[data-contact]').forEach(a => {
      a.textContent = '신청 준비 중'; a.dataset.en = narrow && a.closest('.bar') ? 'Soon' : 'Coming soon';
      if (a.dataset.enLabel) { a.setAttribute('aria-label', a.getAttribute('aria-label').replace('사전 신청', '신청 준비 중')); a.dataset.enLabel = a.dataset.enLabel.replace('Sign up', 'Coming soon'); }
    });
  }
  texts.forEach(e => e.dataset.ko = e.textContent);
  labelled.forEach(e => e.dataset.koLabel = e.getAttribute('aria-label'));
  let saved; try { saved = localStorage.getItem('lang'); } catch (e) {}
  let lang = (new URLSearchParams(location.search).get('lang') || saved) === 'en' ? 'en' : 'ko', who = root.dataset.for === 'creator' ? 'creator' : 'biz';
  const show = () => {
    root.lang = lang; root.dataset.for = who;
    texts.forEach(e => e.textContent = e.dataset[lang]);
    labelled.forEach(e => e.setAttribute('aria-label', e.dataset[lang + 'Label']));
    $('[data-mail][href]').forEach(a => a.href = a.href.split('?')[0] + '?subject=' + encodeURIComponent(SUBJECT[lang][a.dataset.mail]) + (BODY[lang][a.dataset.mail] ? '&body=' + encodeURIComponent(BODY[lang][a.dataset.mail]) : ''));
    $('[data-page]').forEach(a => { const [page, hash] = a.dataset.page.split('#'); a.href = page + '?lang=' + lang + (who === 'creator' ? '&for=creator' : '') + (hash ? '#' + hash : ''); });
    $('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    $('.aud button').forEach(b => b.setAttribute('aria-pressed', b.dataset.for === who));
    // 각주: 지금 보이는 본문에 나온 순서로 번호를 다시 매기고, 본문에 없는 각주는 숨긴다(인플루언서 화면에는 가격 비교가 없다)
    const used = [];
    $('sup a').filter(a => a.getClientRects().length).forEach(a => {
      const note = document.getElementById(a.hash.slice(1));
      if (!used.includes(note)) used.push(note);
      a.textContent = '\u2060' + (used.indexOf(note) + 1);
    });
    $('.fn li').forEach(li => li.hidden = !used.includes(li));
    used.forEach(li => li.parentNode.append(li));
  };
  const keep = (key, value) => { try { const u = new URL(location); value ? u.searchParams.set(key, value) : u.searchParams.delete(key); history.replaceState(history.state, '', u); } catch (e) {} };
  $('.lang button').forEach(b => b.onclick = () => { lang = b.dataset.lang; show(); keep('lang', lang); try { localStorage.setItem('lang', lang); } catch (e) {} });
  $('.aud button').forEach(b => b.onclick = () => { who = b.dataset.for; show(); keep('for', who === 'creator' && who); });
  show();
})();
