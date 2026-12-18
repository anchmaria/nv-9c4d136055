// «Поддержка» (podderzhka.html): показываем обращение в панели, открытой рядом, — макет (js/demo-svyaz.js).
// Отправку и очистку формы делает js/forms.js. Этот файл подключается раньше, пока поля ещё заполнены.
(function () {
  var D = window.NavaraDemo;
  var form = document.querySelector('[data-support]');
  var hint = form.querySelector('[data-hint]');

  function topic() { return form.querySelector('input[name="topic"]:checked').value; }

  form.addEventListener('change', function () { hint.hidden = topic() !== 'problema'; });
  form.addEventListener('reset', function () { hint.hidden = true; });

  form.addEventListener('submit', function () {
    var f = form.elements;
    var email = form.querySelector('input[name="contact_method"]:checked').value === 'email';
    D.change(function (state) {
      state.threads.push({
        id: D.id(),
        kind: topic(),
        name: f.name.value.trim(),
        from: (topic() === 'problema' ? 'Проблема на сайте, ' : 'Вопрос с сайта, ') + (email ? 'e-mail: ' : 'Telegram: ') + f.contact.value.trim(),
        status: 'new',
        messages: [{ by: 'person', text: f.question.value.trim(), at: D.now() }]
      });
    });
  });
})();
