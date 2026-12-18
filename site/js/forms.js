// Формы в демо-режиме: данные никуда не отправляются и нигде не сохраняются.
// Позже здесь будет отправка в CRM Марии через серверную функцию хостинга.
(function () {
  var params = new URLSearchParams(window.location.search);

  document.querySelectorAll('form[data-demo]').forEach(function (form) {
    // UTM-метки из адреса страницы — в скрытые поля формы
    form.querySelectorAll('input[type="hidden"][name^="utm_"]').forEach(function (input) {
      input.value = params.get(input.name) || '';
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      // Пока «отправляется» — снежный шар поверх формы (js/loader.js).
      // В демо отправки нет, ждём 0,9 с; позже здесь будет запрос к CRM, и hide() — по его ответу.
      var wait = window.NavaraLoader
        ? window.NavaraLoader.show(form, { text: 'Отправляем…', immediate: true })
        : { hide: function () {} };
      setTimeout(function () {
        wait.hide();
        form.reset();
        var status = form.querySelector('.form-status');
        if (status) {
          status.hidden = false;
        }
      }, 900);
    });
  });

  // Кнопки «Записаться на созвон» ведут к форме на главной и сразу отмечают в ней нужный вариант.
  // У «Бесплатного первого занятия» своя страница — pervoe-zanyatie.html.
  document.querySelectorAll('[data-choose]').forEach(function (link) {
    link.addEventListener('click', function () {
      var option = document.querySelector('input[name="request_type"][value="' + link.dataset.choose + '"]');
      if (option) {
        option.checked = true;
      }
    });
  });
})();
