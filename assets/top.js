/* 늘 맨 위에서 시작: 새로고침·뒤로 가기 때 브라우저가 예전 스크롤 위치를 되살리는 것을 막고, 주소에 남은 #… 을 지운다.
   열린 뒤에는 되돌려, 각주를 보고 뒤로 가면 읽던 자리로 간다. */
(h => {
  h.scrollRestoration = 'manual';
  if (location.hash && !(location.hash === '#free' && performance.getEntriesByType('navigation')[0]?.type === 'navigate')) try { h.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  addEventListener('load', () => setTimeout(() => h.scrollRestoration = 'auto', 100));
  addEventListener('pagehide', () => h.scrollRestoration = 'manual');
  addEventListener('pageshow', e => { if (e.persisted) { scrollTo(0, 0); h.scrollRestoration = 'auto'; } });
})(history);
/* 인플루언서로 온 사람에게 비즈니스 화면이 먼저 비치지 않게, 그리기 전에 정한다 */
if (/^(creator|influencer)$/.test(new URLSearchParams(location.search).get('for'))) document.documentElement.dataset.for = 'creator';
