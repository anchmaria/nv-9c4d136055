// Тема оформления: ставится до отрисовки страницы, чтобы не было вспышки светлого фона.
// Подключать в <head> обычным <script> (без defer). Выбор человека хранится только в его браузере
// (localStorage, ключ navara-theme) — это настройка вида, не слежка, на сервер не уходит.
(function () {
  var t = null;
  try { t = localStorage.getItem('navara-theme'); } catch (e) {}
  if (t !== 'day' && t !== 'dusk' && t !== 'night') {
    // Страница может задать свою тему для тех, кто ещё не выбирал: <html data-theme-default="night"> (карта центров)
    t = document.documentElement.getAttribute('data-theme-default') ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
  }
  document.documentElement.setAttribute('data-theme', t);
})();
