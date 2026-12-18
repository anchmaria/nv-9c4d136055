// «Сделать ссылку»: собирает адрес сайта с метками канала (UTM).
// Метки попадают в скрытые поля форм сайта (site/js/forms.js), а оттуда — в CRM: видно, откуда пришёл человек.
// Ничего не сохраняет и никуда не отправляет.
(function () {
  var form = document.querySelector('[data-link-maker]');
  if (!form) return;
  var result = form.querySelector('.link-result');
  var copy = form.querySelector('[data-copy]');
  var status = form.querySelector('[role="status"]');

  function clean(text) {
    return text.trim().toLowerCase().replace(/\s+/g, '-');
  }

  function link() {
    var channel = form.elements.channel.value.split('/'); // «метка/вид»
    var site = form.elements.site.value.trim().replace(/\/+$/, '');
    if (site && !/^https?:\/\//.test(site)) site = 'https://' + site;
    var url = (site || '[адрес сайта]') + '/' + form.elements.page.value +
      '?utm_source=' + channel[0] + '&utm_medium=' + channel[1];
    var campaign = clean(form.elements.campaign.value);
    if (campaign) url += '&utm_campaign=' + encodeURIComponent(campaign);
    return url;
  }

  function show() {
    result.textContent = link();
    status.textContent = '';
  }

  form.addEventListener('input', show);
  form.addEventListener('submit', function (event) { event.preventDefault(); });
  copy.addEventListener('click', function () {
    var text = link();
    if (!navigator.clipboard) { status.textContent = 'Выделите ссылку и скопируйте вручную.'; return; }
    navigator.clipboard.writeText(text).then(function () {
      status.textContent = 'Ссылка скопирована.';
    }, function () {
      status.textContent = 'Выделите ссылку и скопируйте вручную.';
    });
  });
  show();
})();
