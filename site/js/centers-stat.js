// Цифра «N стран» и подпись к ней в блоке «Что такое Навара» — из js/centers-data.js.
// Подключать после centers-data.js и до text-roll.js: перекат строит буквы из готового текста.
(function () {
  var data = window.NAVARA_CENTERS;
  var item = document.querySelector('[data-centers-stat]');
  if (!data || !item) return;

  var seen = {};
  var countries = [];
  data.list.forEach(function (c) {
    if (!seen[c.country]) { seen[c.country] = true; countries.push(c.country); }
  });

  var n = countries.length;
  var word = (n % 10 === 1 && n % 100 !== 11) ? 'страна'
    : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? 'страны'
    : 'стран';
  item.querySelector('.stat-value').textContent = n + ' ' + word;

  var label = item.querySelector('.stat-label');
  if (data.countriesConfirmed) {
    label.textContent = countries.join(', ');
  } else {
    var todo = document.createElement('span');
    todo.className = 'todo';
    todo.textContent = data.countriesTodo;
    label.textContent = '';
    label.appendChild(todo);
  }
})();
