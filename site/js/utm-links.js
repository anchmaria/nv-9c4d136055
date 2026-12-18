// Метки рекламы (utm_…) не теряются при переходе между страницами сайта.
// Человек пришёл по ссылке с меткой на главную, а записывается на другой странице —
// переносим метки в адрес перехода. Ничего не сохраняем: ни cookie, ни localStorage.
(function () {
  var utm = [];
  new URLSearchParams(window.location.search).forEach(function (value, name) {
    if (name.indexOf('utm_') === 0) utm.push([name, value]);
  });
  if (!utm.length) return;

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.getAttribute('href').charAt(0) === '#') return;
    var url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
    utm.forEach(function (pair) { url.searchParams.set(pair[0], pair[1]); });
    link.href = url.href;
  }, true);
})();
