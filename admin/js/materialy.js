// Материалы (materialy.html): список файлов в каждой папке и «Добавить файл».
// Макет: сам файл никуда не загружается, запоминаются только имя и размер, пока открыта вкладка.
(function () {
  var D = window.NavaraDemo;
  if (!D) return;
  var ACCESS = { all: 'Видят ученики', team: 'Только команда' };

  function size(bytes) {
    return bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + ' КБ' : (bytes / 1048576).toFixed(1).replace('.', ',') + ' МБ';
  }

  D.on(function (state) {
    document.querySelectorAll('[data-files]').forEach(function (list) {
      list.textContent = '';
      state.files.filter(function (f) { return f.folder === list.getAttribute('data-files'); }).forEach(function (f) {
        var item = D.el('li', '');
        item.appendChild(D.el('span', '', f.name));
        item.appendChild(D.el('small', '', f.size + ' · ' + ACCESS[f.access].toLowerCase()));
        var off = item.appendChild(D.el('button', 'quiet', 'Убрать'));
        off.type = 'button';
        off.setAttribute('aria-label', 'Убрать ' + f.name);
        off.addEventListener('click', function () {
          D.change(function (s) { s.files = s.files.filter(function (x) { return x.id !== f.id; }); });
        });
        list.appendChild(item);
      });
      if (!list.children.length) list.appendChild(D.el('li', '', 'Пока пусто.'));
    });
  });

  document.querySelectorAll('[data-upload]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var files = Array.prototype.slice.call(form.elements.file.files);
      if (!files.length) return;
      D.change(function (state) {
        files.forEach(function (f) {
          state.files.push({ id: D.id(), folder: form.getAttribute('data-upload'), name: f.name, size: size(f.size), access: form.elements.access.value });
        });
      });
      form.querySelector('[role="status"]').textContent = files.length === 1 ? 'Добавлен: ' + files[0].name : 'Добавлено файлов: ' + files.length;
      form.reset();
    });
  });
})();
