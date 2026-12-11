// Полюби себя. Все данные только в этом телефоне (localStorage). Опора: Бёрнс (ошибки мышления), Нефф (самосострадание),
// Бранден (отстаивать себя), Клир (маленькие привычки).
(function () {
  var KEY = 'polubi_sebya_v1';
  var BANNED = ['просто', 'повезло', 'ничего особенного', 'подумаешь', 'всего лишь', 'ерунда', 'фигня', 'любой может', 'ничего такого'];
  var DEFAULT_CARE = [
    { id: 'vitd', name: 'Витамин Д', note: 'утром, с едой' },
    { id: 'iron', name: 'Железо', note: 'как назначил врач' },
    { id: 'food', name: 'Нормально поела', note: 'хотя бы один раз' },
    { id: 'look', name: 'Оделась, как мне нравится', note: '' }
  ];
  var DIST = [
    ['Всё или ничего', 'Если не идеально — значит провал. А между «идеально» и «провал» — почти всё.'],
    ['Сверхобобщение', '«Всегда», «никогда», «вечно». Один случай превращается в правило.'],
    ['Фильтр', 'Видишь одну плохую деталь и не видишь всего остального.'],
    ['Обесценивание хорошего', '«Это не считается», «повезло», «любой может». Хорошее вычёркивается.'],
    ['Чтение мыслей', 'Уверена, что другие думают о тебе плохо, хотя тебе этого не говорили.'],
    ['Предсказание', 'Уверена, что всё будет плохо, ещё до того, как попробовала.'],
    ['Преувеличение', 'Ошибка раздувается до катастрофы, свои плюсы сжимаются до нуля.'],
    ['Чувство = факт', '«Я чувствую себя глупой — значит, я глупая». Чувство не доказательство.'],
    ['«Должна»', '«Я должна», «надо было». Вместо поддержки — вина.'],
    ['Ярлык', '«Я глупая», «я некрасивая». Один поступок превращается в приговор себе.'],
    ['Всё из-за меня', 'Берёшь на себя вину за то, что от тебя не зависело.']
  ];
  var NEFF = [
    ['Мне сейчас тяжело. Это момент боли.', 'Заметить, что больно, — без оценки'],
    ['Так бывает у всех людей. Я не одна.', 'Трудности — часть жизни, а не моя поломка'],
    ['Пусть я буду к себе доброй. Что мне сейчас нужно?', 'Сказать себе то, что сказала бы подруге']
  ];
  var KINDS = { merit: { ic: '✦', name: 'Заслуга' }, bound: { ic: '◆', name: 'Отстояла себя' }, critic: { ic: '❝', name: 'Ответ критику' },
    goal: { ic: '➶', name: 'Шаг к цели' }, quit: { ic: '○', name: 'Сдержалась' } };
  var PH = { merit: 'Что я сделала? Например: наточила 10 ножниц, мастер довольна', bound: 'Где я не стала удобной? Например: попросила мастеров убирать за собой' };

  // ---------- данные ----------
  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d || {};
    d.merits = d.merits || []; d.evenings = d.evenings || {}; d.goals = d.goals || []; d.quits = d.quits || [];
    d.me = d.me || { name: '', ava: '🦊', h: '', wlog: [], lvl: 1 };
    d.stems = d.stems || {}; d.kids = d.kids || []; d.kidlog = d.kidlog || {}; d.slips = d.slips || [];
    d.set = d.set || { mini: false, body: true, pin: '' }; d.lastBackup = d.lastBackup || 0; d.sleep = d.sleep || {};
    d.care = d.care || { items: DEFAULT_CARE.slice(), log: {} };
    d.care.items = d.care.items || DEFAULT_CARE.slice(); d.care.log = d.care.log || {};
    d.care.items.forEach(function (it) { if (it.note === 'не запивать чаем и кофе') it.note = 'как назначил врач'; });
    if (d.pills) { Object.keys(d.pills).forEach(function (k) { (d.care.log[k] = d.care.log[k] || {}).pills = 1; }); if (!d.care.items.some(function (i) { return i.id === 'pills'; })) d.care.items.unshift({ id: 'pills', name: 'Таблетки', note: '' }); delete d.pills; }
    d.merits.forEach(function (m) { m.k = m.k || 'merit'; });
    return d;
  }
  var data = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { toast('Не удалось сохранить'); } }

  // ---------- помощники ----------
  function $(id) { return document.getElementById(id); }
  function dk(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d; }
  function human(k) {
    if (k === dk()) return 'Сегодня';
    if (k === dk(daysAgo(1))) return 'Вчера';
    var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function word(n, a, b, c) { var x = n % 10, y = n % 100; if (x === 1 && y !== 11) return a; if (x >= 2 && x <= 4 && (y < 12 || y > 14)) return b; return c; }
  var tt;
  function toast(t) { var el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('show'); }, 1900); }
  function findBanned(text) {
    var low = ' ' + text.toLowerCase().replace(/ё/g, 'е') + ' ';
    for (var i = 0; i < BANNED.length; i++) if (low.indexOf(BANNED[i].replace(/ё/g, 'е')) !== -1) return BANNED[i];
    return null;
  }
  function guard(text, hintEl, msg) {
    var b = findBanned(text);
    if (b && !hintEl.dataset.ok) { hintEl.textContent = msg.replace('%', b); hintEl.classList.add('show'); hintEl.dataset.ok = '1'; return false; }
    hintEl.classList.remove('show'); delete hintEl.dataset.ok; return true;
  }
  function addFact(k, t, extra) {
    var m = { k: k, t: t, d: dk(), ts: Date.now() };
    if (extra) for (var x in extra) m[x] = extra[x];
    data.merits.push(m); save(); checkLevel();
  }

  // ---------- Фраза дня (Бранден, «5% добрее») ----------
  var STEMS = [
    'Если бы я сегодня была на 5% добрее к себе, я бы…',
    'Если бы я на 5% меньше старалась быть удобной для всех…',
    'Если бы я на 5% больше ценила то, что сделала…',
    'Если бы я на 5% внимательнее отнеслась к своему телу…',
    'Если бы я разрешила себе на 5% больше хотеть своего…',
    'Если бы я на 5% спокойнее говорила с детьми…',
    'Если бы я на 5% больше доверяла себе…',
    'Если бы я на 5% меньше ругала себя за ошибки…',
    'Если бы я на 5% чаще говорила «нет»…',
    'Если бы я на 5% больше верила, что достойна хорошего…',
    'Если бы я на 5% честнее говорила о том, что мне нужно…',
    'Если бы я на 5% меньше сравнивала себя с другими…',
    'Если бы я на 5% больше гордилась своим делом…',
    'Если бы я прожила этот день на 5% осознаннее…',
    'Хорошее во мне, которое я обычно не замечаю, — это…',
    'Мне трудно признать, что я…',
    'Если бы я любила себя чуть больше, я бы сегодня…',
    'Я начинаю понимать, что…',
    'Если бы я на 5% больше заботилась о своём отдыхе…',
    'Если бы я на 5% мягче отнеслась к своим чувствам…',
    'Человек, который заботится о себе, сегодня бы…'
  ];
  // номер дня по местному времени (фраза меняется в полночь, а не в 03:00)
  function todayStem() { var d = new Date(); var n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return STEMS[n % STEMS.length]; }
  function renderStem() {
    var s = data.stems[dk()];
    $('stem-q').textContent = s ? s.s : todayStem();
    $('stem-a').value = s ? s.a : '';
    var keys = Object.keys(data.stems).sort().reverse().filter(function (k) { return k !== dk(); }).slice(0, 4);
    $('stem-hist').innerHTML = keys.map(function (k) {
      var x = data.stems[k]; return '<div class="sh">' + human(k) + ': ' + esc(x.s.replace('…', '')) + ' <b>' + esc(x.a) + '</b></div>';
    }).join('');
  }
  $('stem-save').onclick = function () {
    var a = $('stem-a').value.trim(); if (!a) { $('stem-a').focus(); return; }
    var first = !data.stems[dk()];
    data.stems[dk()] = { s: $('stem-q').textContent, a: a }; save(); renderStem(); checkLevel();
    toast(first ? 'Сохранено  +5 опыта' : 'Обновлено');
  };

  // ---------- Сегодня: заслуга / отстояла себя ----------
  $('today-date').textContent = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  var kind = 'merit';
  $('merit').placeholder = PH.merit;
  $('kind').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    kind = b.dataset.k;
    [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); });
    $('merit').placeholder = PH[kind];
  };
  $('merit').oninput = function () { var h = $('merit-hint'); h.classList.remove('show'); delete h.dataset.ok; };
  $('merit-add').onclick = function () {
    var t = $('merit').value.trim(); if (!t) { $('merit').focus(); return; }
    if (!guard(t, $('merit-hint'), 'Убери «%». Назови, что было, без оценки. Если всё-таки так — нажми ещё раз.')) return;
    addFact(kind, t); $('merit').value = '';
    toast(kind === 'bound' ? 'Ты не стала удобной. Записано' : 'В копилке уже ' + data.merits.length);
    renderBank();
  };

  // ---------- Забота о себе ----------
  function renderCare(listOnly) {
    var today = data.care.log[dk()] || {}, yest = data.care.log[dk(daysAgo(1))] || {};
    $('care-list').innerHTML = data.care.items.map(function (it) {
      var dots = '', ever = false;
      for (var i = 6; i >= 0; i--) { var l = data.care.log[dk(daysAgo(i))] || {}; if (l[it.id]) ever = true; dots += '<i' + (l[it.id] ? ' class="on"' : '') + '></i>'; }
      // «Не пропускай дважды» (Клир): напоминание, если вчера пропуск, а сегодня ещё нет отметки
      var note = (!today[it.id] && !yest[it.id] && ever) ? '<small class="miss">Вчера пропустила — главное не пропустить сегодня</small>'
        : (it.after ? '<small>После: ' + esc(it.after) + '</small>' : (it.note ? '<small>' + esc(it.note) + '</small>' : ''));
      return '<div class="care' + (today[it.id] ? ' on' : '') + '" data-id="' + it.id + '"><div class="check">✓</div><div><b>' + esc(it.name) + '</b>' +
        note + '</div><div class="dots">' + dots + '</div></div>';
    }).join('') || '<div class="empty">Добавь, что хочешь отмечать: «Настроить».</div>';
    if (listOnly) return;
    $('care-edit-list').innerHTML = data.care.items.map(function (it) {
      return '<div class="edit-row care-ed"><input type="text" data-id="' + it.id + '" value="' + esc(it.name) + '"><button class="x" data-del="' + it.id + '" aria-label="Удалить">×</button>' +
        '<input type="text" class="aft" data-aft="' + it.id + '" value="' + esc(it.after || '') + '" placeholder="После чего? Например: поставлю чайник"></div>';
    }).join('');
  }
  $('care-list').onclick = function (e) {
    var row = e.target.closest('.care'); if (!row) return;
    var k = dk(), id = row.dataset.id, l = data.care.log[k] = data.care.log[k] || {};
    if (l[id]) delete l[id]; else { l[id] = 1; toast('Забота о себе ✓  +3 опыта'); }
    save(); renderCare(true); renderWeek(); checkLevel();
  };
  $('care-edit').onclick = function () {
    var ed = $('care-editor'), open = ed.hidden; ed.hidden = !open; this.textContent = open ? 'Готово' : 'Настроить';
  };
  $('care-edit-list').oninput = function (e) {
    var inp = e.target; if (!inp.dataset.id && !inp.dataset.aft) return;
    data.care.items.forEach(function (it) {
      if (it.id === inp.dataset.id) it.name = inp.value;
      if (it.id === inp.dataset.aft) it.after = inp.value;
    });
    save(); clearTimeout(this._t); this._t = setTimeout(renderCareListOnly, 400);
  };
  function renderCareListOnly() { renderCare(true); }
  $('care-edit-list').onclick = function (e) {
    var b = e.target.closest('[data-del]'); if (!b) return;
    if (!confirm('Убрать этот пункт? Старые отметки останутся в истории.')) return;
    data.care.items = data.care.items.filter(function (it) { return it.id !== b.dataset.del; }); save(); renderCare();
  };
  $('care-add').onclick = function () {
    var n = $('care-new').value.trim(); if (!n) return;
    data.care.items.push({ id: 'c' + Date.now(), name: n, note: '' }); $('care-new').value = ''; save(); renderCare();
  };

  // ---------- Сон (запись относится к утру, когда встала) ----------
  function sleepHours(bed, wake) {
    var b = bed.split(':'), w = wake.split(':');
    var mins = (+w[0] * 60 + +w[1]) - (+b[0] * 60 + +b[1]); if (mins <= 0) mins += 1440;
    return mins / 60;
  }
  function fmtH(h) { var H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H++; M = 0; } return H + ' ч' + (M ? ' ' + M + ' мин' : ''); }
  function renderSleep() {
    var s = data.sleep[dk()];
    if (s) { $('sl-bed').value = s.bed; $('sl-wake').value = s.wake; }
    var h = sleepHours($('sl-bed').value || '23:30', $('sl-wake').value || '07:00');
    $('sleep-h').innerHTML = '<b>' + fmtH(h) + '</b>' + (s ? 'сохранено' : 'не сохранено');
    var html = '', sum = 0, n = 0;
    for (var i = 6; i >= 0; i--) {
      var d = daysAgo(i), r = data.sleep[dk(d)], hv = r ? sleepHours(r.bed, r.wake) : 0;
      if (r) { sum += hv; n++; }
      html += '<div class="sbar">' + (r ? '<em>' + hv.toFixed(1).replace('.', ',') + '</em>' : '') +
        '<i class="' + (hv >= 7 ? 'ok' : '') + '" style="height:' + Math.min(100, hv / 10 * 100) + '%"></i><span>' + d.toLocaleDateString('ru-RU', { weekday: 'short' }) + '</span></div>';
    }
    $('sbars').innerHTML = html;
    $('sleep-avg').textContent = n ? 'в среднем ' + fmtH(sum / n) : '';
  }
  $('sl-bed').oninput = $('sl-wake').oninput = function () {
    var h = sleepHours($('sl-bed').value || '23:30', $('sl-wake').value || '07:00');
    $('sleep-h').innerHTML = '<b>' + fmtH(h) + '</b>' + (data.sleep[dk()] ? 'изменено, сохрани' : 'не сохранено');
  };
  $('sl-save').onclick = function () {
    var bed = $('sl-bed').value, wake = $('sl-wake').value; if (!bed || !wake) return;
    data.sleep[dk()] = { bed: bed, wake: wake }; save(); renderSleep(); checkLevel();
    var h = sleepHours(bed, wake);
    toast(h >= 7 ? 'Сон сохранён. Хорошая ночь' : 'Сон сохранён. Сегодня будь к себе мягче');
  };

  // ---------- Вечер ----------
  function fillEvening() { var e = data.evenings[dk()] || {}; $('e1').value = e.a || ''; $('e2').value = e.b || ''; $('e3').value = e.c || ''; }
  $('eve-save').onclick = function () {
    var a = $('e1').value.trim(), b = $('e2').value.trim(), c = $('e3').value.trim();
    if (!a && !b && !c) return;
    if (!guard(a + ' ' + b + ' ' + c, $('eve-hint'), 'Тут есть «%». Попробуй без него. Если всё-таки так — нажми ещё раз.')) return;
    data.evenings[dk()] = { a: a, b: b, c: c };
    // «получилось» за сегодня в копилке одно: при правке заменяем, а не добавляем вторую запись
    var old = null; data.merits.forEach(function (m) { if (m.ev && m.d === dk()) old = m; });
    if (old && b) { old.t = b; save(); }
    else if (old && !b) { data.merits = data.merits.filter(function (m) { return m !== old; }); save(); }
    else if (b) addFact('merit', b, { ev: 1 }); else save();
    renderBank(); toast(b ? 'Вечер сохранён, «получилось» — в копилке' : 'Вечер сохранён');
  };

  // ---------- Критик ----------
  var picked = {};
  $('c-dist').innerHTML = DIST.map(function (d, i) { return '<button class="chip" data-i="' + i + '">' + d[0] + '</button>'; }).join('');
  $('c-dist').onclick = function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    var i = +b.dataset.i; if (picked[i]) delete picked[i]; else picked[i] = 1;
    b.classList.toggle('on', !!picked[i]); $('c-dhint').textContent = DIST[i][1];
  };
  $('b0').oninput = function () { $('b0-v').textContent = this.value + '%'; $('b1').value = this.value; $('b1-v').textContent = this.value + '%'; };
  $('b1').oninput = function () { $('b1-v').textContent = this.value + '%'; };
  $('c-save').onclick = function () {
    var th = $('c-thought').value.trim(), an = $('c-answer').value.trim();
    if (!th) { $('c-thought').focus(); return; }
    if (!an) { $('c-answer').focus(); toast('Напиши ответ, как подруге'); return; }
    var ds = Object.keys(picked).map(function (i) { return DIST[i][0]; });
    var b0 = +$('b0').value, b1 = +$('b1').value;
    addFact('critic', an, { th: th, ds: ds, b0: b0, b1: b1 });
    $('c-thought').value = ''; $('c-answer').value = ''; picked = {};
    $('b0').value = 80; $('b1').value = 80; $('b0-v').textContent = '80%'; $('b1-v').textContent = '80%';
    if (b1 < b0) setTimeout(function () { toast('Вера в мысль: ' + b0 + '% → ' + b1 + '%'); }, 2000);
    [].forEach.call(document.querySelectorAll('#c-dist .chip'), function (c) { c.classList.remove('on'); });
    $('c-dhint').textContent = 'Выбери одну или несколько — смотри подсказку.';
    toast('Ответ критику — в копилке'); renderBank();
  };

  // ---------- Копилка и итог недели ----------
  function weekStart() { var d = new Date(); var w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); d.setHours(0, 0, 0, 0); return d; }
  function renderWeek() {
    var ws = weekStart(), from = dk(ws), c = { merit: 0, bound: 0, critic: 0, goal: 0, quit: 0 }, h = 0;
    data.merits.forEach(function (m) { if (m.d >= from) c[m.k] = (c[m.k] || 0) + 1; });
    Object.keys(data.care.log).forEach(function (k) { if (k >= from) h += Object.keys(data.care.log[k]).length; });
    $('w-m').textContent = c.merit; $('w-b').textContent = c.bound; $('w-c').textContent = c.critic; $('w-h').textContent = h;
    $('w-g').textContent = c.goal; $('w-q').textContent = c.quit;
    var sun = new Date().getDay() === 0;
    $('week-card').classList.toggle('sunday', sun);
    $('week-title').textContent = sun ? 'Итог недели' : 'Эта неделя';
    var tot = c.merit + c.bound + c.critic + c.goal + c.quit;
    $('week-sub').textContent = sun
      ? (tot ? 'За неделю ' + tot + ' ' + word(tot, 'факт', 'факта', 'фактов') + ' о тебе. Это сделала ты.' : 'На этой неделе копилка пустая. Начни с одной строки — этого хватит.')
      : 'С понедельника. В воскресенье здесь будет итог.';
  }
  var filter = 'all';
  $('filters').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; filter = b.dataset.f;
    [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); renderList();
  };
  function renderList() {
    var ms = data.merits.filter(function (m) { return filter === 'all' || m.k === filter; }).sort(function (a, b) { return b.ts - a.ts; });
    if (!ms.length) { $('list').innerHTML = '<div class="empty">' + (data.merits.length ? 'Здесь пока пусто.' : 'Пока пусто.<br>Первая запись — на вкладке «Сегодня».') + '</div>'; return; }
    var by = {}, order = [];
    ms.forEach(function (m) { if (!by[m.d]) { by[m.d] = []; order.push(m.d); } by[m.d].push(m); });
    $('list').innerHTML = order.map(function (k) {
      return '<div class="day"><h3>' + human(k) + '</h3>' + by[k].map(function (m) {
        var meta = m.k === 'critic' ? '<span class="meta">Критик: «' + esc(m.th) + '»' + (m.ds && m.ds.length ? ' · ' + esc(m.ds.join(', ')) : '') +
          (m.b0 != null ? ' · верила ' + m.b0 + '% → ' + m.b1 + '%' : '') + '</span>' : '';
        return '<div class="item ' + m.k + '"><span class="ic">' + KINDS[m.k].ic + '</span><span>' + esc(m.t) + meta + '</span><button class="x" data-ts="' + m.ts + '" aria-label="Удалить">×</button></div>';
      }).join('') + '</div>';
    }).join('');
  }
  function renderBank() {
    var n = data.merits.length; $('count').textContent = n; $('count-t').textContent = word(n, 'факт', 'факта', 'фактов') + ' обо мне';
    renderWeek(); renderList(); if (typeof renderMonth === 'function') renderMonth();
  }
  $('list').onclick = function (e) {
    var b = e.target.closest('.x'); if (!b || !confirm('Удалить эту запись?')) return;
    var ts = +b.dataset.ts; data.merits = data.merits.filter(function (m) { return m.ts !== ts; }); save(); renderBank();
  };
  // Отдать файл: на телефоне через «Поделиться» (Telegram, Файлы), иначе скачать
  function giveFile(text, name, type, done) {
    var blob = new Blob([text], { type: type });
    try {
      var file = new File([blob], name, { type: type });
      var mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (mobile && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: name }).then(function () { if (done) done(); }).catch(function () {});
        return;
      }
    } catch (e) {}
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    if (done) done();
  }
  function backup() {
    giveFile(JSON.stringify(data, null, 1), 'polubi-sebya-' + dk() + '.json', 'application/json', function () {
      data.lastBackup = Date.now(); save(); renderBackup(); toast('Копия сохранена');
    });
  }
  $('export').onclick = backup;
  // Читаемая выгрузка для разговора с Claude
  function textExport() {
    var L = [], me = data.me;
    L.push('# Полюби себя — выгрузка ' + dk());
    L.push('');
    L.push('## Персонаж');
    var xp = xpNow(), l = lvlOf(xp);
    L.push('Уровень ' + l + ' (' + TITLES[Math.min(l - 1, TITLES.length - 1)] + '), опыт ' + xp);
    var last = me.wlog[me.wlog.length - 1];
    if (me.h && last) L.push('Рост ' + me.h + ' см, вес ' + last.w + ' кг, ИМТ ' + (last.w / Math.pow(me.h / 100, 2)).toFixed(1));
    if (me.wlog.length > 1) L.push('История веса: ' + me.wlog.map(function (r) { return r.d + ' ' + r.w; }).join('; '));
    L.push('');
    L.push('## Цели');
    data.goals.forEach(function (g) { L.push('- ' + g.name + ' (шагов: ' + countFor('goal', g.id) + ')'); });
    L.push('');
    L.push('## Отказываюсь от');
    data.quits.forEach(function (q) {
      var held = cnt('quit', function (m) { return m.ref === q.id && !m.rep; }), rep = cnt('quit', function (m) { return m.ref === q.id && m.rep; });
      var tc = {}; data.slips.forEach(function (s) { if (s.ref === q.id) tc[s.tr] = (tc[s.tr] || 0) + 1; });
      L.push('- ' + q.name + ': сдержалась ' + held + ', помирилась ' + rep + ', срывы по причинам: ' + (Object.keys(tc).map(function (t) { return t + ' ' + tc[t]; }).join(', ') || 'нет'));
    });
    L.push('');
    L.push('## Забота о себе (отметок за всё время)');
    data.care.items.forEach(function (it) {
      var n = 0; Object.keys(data.care.log).forEach(function (k) { if (data.care.log[k][it.id]) n++; });
      L.push('- ' + it.name + ': ' + n + (it.after ? ' (после: ' + it.after + ')' : ''));
    });
    var sk = Object.keys(data.sleep).sort();
    if (sk.length) {
      L.push('');
      L.push('## Сон');
      var tot = 0; sk.forEach(function (k) { tot += sleepHours(data.sleep[k].bed, data.sleep[k].wake); });
      L.push('В среднем ' + fmtH(tot / sk.length) + ' за ' + sk.length + ' ' + word(sk.length, 'ночь', 'ночи', 'ночей'));
      sk.slice(-30).forEach(function (k) { var s = data.sleep[k]; L.push('- ' + k + ': легла ' + s.bed + ', встала ' + s.wake + ', ' + fmtH(sleepHours(s.bed, s.wake))); });
    }
    if (data.kids.length) {
      L.push('');
      L.push('## Особое время с детьми (дней)');
      data.kids.forEach(function (c) { var n = 0; Object.keys(data.kidlog).forEach(function (k) { if (data.kidlog[k][c.id]) n++; }); L.push('- ' + c.name + ': ' + n); });
    }
    L.push('');
    L.push('## Записи по дням');
    var by = {};
    data.merits.forEach(function (m) { (by[m.d] = by[m.d] || []).push(m); });
    Object.keys(by).concat(Object.keys(data.stems), Object.keys(data.evenings)).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort().forEach(function (k) {
      L.push(''); L.push('### ' + k);
      (by[k] || []).forEach(function (m) {
        var s = '- [' + KINDS[m.k].name + '] ' + m.t;
        if (m.k === 'critic') s += ' | критик: «' + m.th + '»' + (m.ds && m.ds.length ? ', ошибки: ' + m.ds.join(', ') : '') + (m.b0 != null ? ', вера ' + m.b0 + '% → ' + m.b1 + '%' : '');
        L.push(s);
      });
      if (data.stems[k]) L.push('- [Фраза дня] ' + data.stems[k].s.replace('…', '') + ' ' + data.stems[k].a);
      var e = data.evenings[k];
      if (e) L.push('- [Вечер] сделала: ' + (e.a || '—') + '; получилось: ' + (e.b || '—') + '; позаботилась: ' + (e.c || '—'));
    });
    return L.join('\n');
  }
  $('export-txt').onclick = function () {
    giveFile('﻿' + textExport(), 'polubi-sebya-dlya-claude-' + dk() + '.txt', 'text/plain', function () { toast('Готово'); });
  };
  $('import').onclick = function () { $('import-file').click(); };
  $('import-file').onchange = function () {
    var f = this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result); if (!d.merits) throw 0;
        var seen = {}; data.merits.forEach(function (m) { seen[m.ts] = 1; });
        d.merits.forEach(function (m) { m.k = m.k || 'merit'; if (!seen[m.ts]) data.merits.push(m); });
        if (d.care) {
          Object.keys(d.care.log || {}).forEach(function (k) { var l = data.care.log[k] = data.care.log[k] || {}; Object.keys(d.care.log[k]).forEach(function (i) { l[i] = 1; }); });
          (d.care.items || []).forEach(function (it) { if (!data.care.items.some(function (x) { return x.id === it.id; })) data.care.items.push(it); });
        }
        if (d.pills) Object.keys(d.pills).forEach(function (k) { (data.care.log[k] = data.care.log[k] || {}).pills = 1; });
        Object.keys(d.evenings || {}).forEach(function (k) { if (!data.evenings[k]) data.evenings[k] = d.evenings[k]; });
        if (d.me) { if (!data.me.name) data.me.name = d.me.name || ''; if (!data.me.h) data.me.h = d.me.h || ''; if (d.me.ava) data.me.ava = d.me.ava;
          var seenW = {}; data.me.wlog.forEach(function (r) { seenW[r.d] = 1; });
          (d.me.wlog || []).forEach(function (r) { if (!seenW[r.d]) data.me.wlog.push(r); });
          data.me.wlog.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); }
        Object.keys(d.stems || {}).forEach(function (k) { if (!data.stems[k]) data.stems[k] = d.stems[k]; });
        Object.keys(d.sleep || {}).forEach(function (k) { if (!data.sleep[k]) data.sleep[k] = d.sleep[k]; });
        Object.keys(d.kidlog || {}).forEach(function (k) { var l = data.kidlog[k] = data.kidlog[k] || {}; Object.keys(d.kidlog[k]).forEach(function (i) { l[i] = 1; }); });
        var seenS = {}; data.slips.forEach(function (s) { seenS[s.ts] = 1; }); (d.slips || []).forEach(function (s) { if (!seenS[s.ts]) data.slips.push(s); });
        ['goals', 'quits', 'kids'].forEach(function (key) { (d[key] || []).forEach(function (it) { if (!byId(data[key], it.id)) data[key].push(it); }); });
        save(); renderAll(); toast('Копия загружена');
      } catch (e) { toast('Это не тот файл'); }
    };
    r.readAsText(f);
  };

  // ---------- Путь: цели и «отказываюсь от» ----------
  var TRIG = ['Устала', 'Голодна', 'Не выспалась', 'Торопилась', 'Накопилось', 'Шум и хаос', 'Не слушались', 'Другое'];

  // ---------- Особое время с детьми (Маркхэм) ----------
  function renderKids() {
    var t = data.kidlog[dk()] || {};
    $('kids').innerHTML = data.kids.map(function (c) {
      var dots = '';
      for (var i = 6; i >= 0; i--) { var l = data.kidlog[dk(daysAgo(i))] || {}; dots += '<i' + (l[c.id] ? ' class="on"' : '') + '></i>'; }
      return '<div class="care' + (t[c.id] ? ' on' : '') + '" data-kid="' + c.id + '"><div class="check">✓</div><div><b>' + esc(c.name) + '</b>' +
        '<small>' + (t[c.id] ? 'Было сегодня' : 'Ещё не было сегодня') + '</small></div><div class="dots">' + dots + '</div>' +
        '<button class="x" data-kdel="' + c.id + '" aria-label="Удалить">×</button></div>';
    }).join('') || '<div class="empty" style="padding:10px">Добавь детей по имени.</div>';
  }
  $('kids').onclick = function (e) {
    var del = e.target.closest('[data-kdel]');
    if (del) {
      e.stopPropagation();
      if (!confirm('Убрать из списка? Отметки останутся.')) return;
      data.kids = data.kids.filter(function (c) { return c.id !== del.dataset.kdel; }); save(); renderKids(); return;
    }
    var row = e.target.closest('[data-kid]'); if (!row) return;
    var k = dk(), id = row.dataset.kid, l = data.kidlog[k] = data.kidlog[k] || {};
    if (l[id]) delete l[id]; else { l[id] = 1; toast('Особое время ✓  +3 опыта'); }
    save(); renderKids(); checkLevel();
  };
  $('kid-add').onclick = function () {
    var n = $('kid-new').value.trim(); if (!n) return;
    data.kids.push({ id: 'k' + Date.now(), name: n }); $('kid-new').value = ''; save(); renderKids();
  };
  function kidTotal() { var n = 0; Object.keys(data.kidlog).forEach(function (k) { n += Object.keys(data.kidlog[k]).length; }); return n; }
  function kidDays() { return Object.keys(data.kidlog).filter(function (k) { return Object.keys(data.kidlog[k]).length; }).length; }
  function countFor(kind, id, from) {
    return data.merits.filter(function (m) { return m.k === kind && m.ref === id && (!from || m.d >= from); }).length;
  }
  function renderPath() {
    var from = dk(weekStart());
    $('goals').innerHTML = data.goals.map(function (g) {
      var n = countFor('goal', g.id), w = countFor('goal', g.id, from);
      return '<div class="goal-row"><div class="gr-top"><b>' + esc(g.name) + '</b><button class="x" data-gdel="' + g.id + '" aria-label="Удалить">×</button></div>' +
        '<div class="gr-meta">' + (n ? 'Шагов: ' + n + (w ? ' · на этой неделе ' + w : '') : 'Шагов пока нет — первый может быть совсем маленьким') + '</div>' +
        '<div class="gr-btns"><button class="btn soft" data-gstep="' + g.id + '">＋ Сделала шаг</button></div></div>';
    }).join('') || '<div class="empty" style="padding:10px">Запиши одну цель — к чему идёшь.</div>';
    $('quits').innerHTML = data.quits.map(function (q) {
      var held = data.merits.filter(function (m) { return m.k === 'quit' && m.ref === q.id && m.d >= from; });
      var h = held.filter(function (m) { return !m.rep; }).length, r = held.length - h;
      // причины срывов за 30 дней (Маркхэм: замечать, что запускает)
      var since = dk(daysAgo(30)), tc = {};
      data.slips.forEach(function (s) { if (s.ref === q.id && s.d >= since) tc[s.tr] = (tc[s.tr] || 0) + 1; });
      var top = Object.keys(tc).sort(function (a, b) { return tc[b] - tc[a]; }).slice(0, 3);
      var pat = top.length ? '<div class="pattern">Что запускает (30 дней): ' + top.map(function (t) { return esc(t) + ' ' + tc[t]; }).join(', ') + '</div>' : '';
      return '<div class="quit-row" data-q="' + q.id + '"><div class="gr-top"><b>' + esc(q.name) + '</b><button class="x" data-qdel="' + q.id + '" aria-label="Удалить">×</button></div>' +
        '<div class="gr-meta">На этой неделе: сдержалась ' + h + ', помирилась ' + r + '</div>' + pat +
        '<div class="gr-btns"><button class="btn green" data-qheld="' + q.id + '">Сдержалась</button>' +
        '<button class="btn ghost" data-qfail="' + q.id + '">Сорвалась</button>' +
        '<button class="btn vio" data-qrep="' + q.id + '">Помирилась</button></div>' +
        '<div class="hint" id="qh-' + q.id + '"></div></div>';
    }).join('') || '<div class="empty" style="padding:10px">Привычка, от которой хочешь уйти.</div>';
  }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  $('goal-add').onclick = function () {
    var n = $('goal-new').value.trim(); if (!n) return;
    data.goals.push({ id: 'g' + Date.now(), name: n, ts: Date.now() }); $('goal-new').value = ''; save(); renderPath();
  };
  $('quit-add').onclick = function () {
    var n = $('quit-new').value.trim(); if (!n) return;
    data.quits.push({ id: 'q' + Date.now(), name: n, ts: Date.now() }); $('quit-new').value = ''; save(); renderPath();
  };
  $('goals').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.gdel) {
      if (!confirm('Убрать цель? Шаги останутся в копилке.')) return;
      data.goals = data.goals.filter(function (g) { return g.id !== b.dataset.gdel; }); save(); renderPath(); return;
    }
    var g = byId(data.goals, b.dataset.gstep); if (!g) return;
    var s = prompt('Какой шаг? (можно оставить пустым)', '');
    if (s === null) return;
    addFact('goal', (s.trim() ? s.trim() + ' — ' : 'Шаг ') + 'к цели «' + g.name + '»', { ref: g.id });
    toast('Шаг к цели записан'); renderPath(); renderBank();
  };
  $('quits').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.qdel) {
      if (!confirm('Убрать пункт? Записи останутся в копилке.')) return;
      data.quits = data.quits.filter(function (q) { return q.id !== b.dataset.qdel; }); save(); renderPath(); return;
    }
    var id = b.dataset.qheld || b.dataset.qfail || b.dataset.qrep || b.dataset.tq, q = byId(data.quits, id); if (!q) return;
    if (b.dataset.qheld) {
      addFact('quit', 'Сдержалась: не стала «' + q.name + '»', { ref: id });
      toast('Сдержалась. Это сила'); renderPath(); renderBank();
    } else if (b.dataset.qfail) {
      var h = $('qh-' + id);
      h.innerHTML = '<div class="trig"><p>Что было до этого? (это не оправдание, а подсказка на будущее)</p><div class="chips">' +
        TRIG.map(function (t) { return '<button class="chip" data-tr="' + t + '" data-tq="' + id + '">' + t + '</button>'; }).join('') + '</div></div>';
      h.classList.add('show');
    } else if (b.dataset.tr) {
      data.slips.push({ d: dk(), ts: Date.now(), ref: b.dataset.tq, tr: b.dataset.tr }); save();
      var hq = $('qh-' + b.dataset.tq);
      hq.innerHTML = 'Записала: «' + esc(b.dataset.tr) + '». Срыв случился — важно, что будет дальше. Когда остынешь, подойди и скажи:<br><b>«Я накричала. Так нельзя. Ты не виноват(а). Я тебя люблю».</b><br>Потом нажми «Помирилась».';
      return;
    } else {
      addFact('quit', 'Помирилась после срыва: «' + q.name + '»', { ref: id, rep: 1 });
      var hh = $('qh-' + id); if (hh) hh.classList.remove('show');
      toast('Помирилась. Дети запомнят это'); renderPath(); renderBank();
    }
  };

  // ---------- Я: персонаж ----------
  var AVAS = ['🦊', '🌸', '🐱', '🦉', '🌙', '🔥', '🌿', '🦋', '⚔️', '👑', '🐺', '🌻'];
  var TITLES = ['Новичок', 'Ученица', 'Странница', 'Хранительница', 'Мастерица', 'Воительница', 'Мудрая', 'Сияющая', 'Легенда'];
  function careTotal() { var n = 0; Object.keys(data.care.log).forEach(function (k) { n += Object.keys(data.care.log[k]).length; }); return n; }
  function careDays() { return Object.keys(data.care.log).filter(function (k) { return Object.keys(data.care.log[k]).length; }).length; }
  function cnt(k, f) { return data.merits.filter(function (m) { return m.k === k && (!f || f(m)); }).length; }
  function xpNow() { return data.merits.length * 10 + careTotal() * 3 + Object.keys(data.evenings).length * 5 + Object.keys(data.stems).length * 5 + kidTotal() * 3 + Object.keys(data.sleep).length * 2; }
  function lvlOf(xp) { var n = 1; while (25 * (n + 1) * n <= xp) n++; return n; }
  function checkLevel() {
    var l = lvlOf(xpNow());
    if (l > (data.me.lvl || 1)) { data.me.lvl = l; save(); setTimeout(function () { toast('Новый уровень: ' + l + ' · ' + TITLES[Math.min(l - 1, TITLES.length - 1)]); }, 2000); }
  }
  function num(v) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) && v > 0 ? v : null; }
  function bmiInfo(b) {
    if (b < 18.5) return ['Ниже нормы', 'neutral', 'Это не оценка тебя. Это сигнал, что телу нужно больше еды и заботы. Хорошо бы обсудить с врачом.'];
    if (b < 25) {
      var ok = ['В норме. Тело тебе благодарно — и это тоже твоя заслуга.', 'Норма. Еда, сон, витамины — твоя забота работает.', 'В норме. Ты сильнее, чем о себе думаешь.', 'Норма. Береги это: ты о себе заботишься, и это видно.'];
      return ['Норма', 'ok', ok[Math.floor(Math.random() * ok.length)]];
    }
    if (b < 30) return ['Выше нормы', 'neutral', 'ИМТ не учитывает мышцы и сложение. Это ориентир, а не оценка тебя.'];
    return ['Выше нормы', 'neutral', 'Это про здоровье, а не про то, какая ты. Спокойно обсуди с врачом, без спешки.'];
  }
  function renderBmi() {
    var h = num(data.me.h), last = data.me.wlog[data.me.wlog.length - 1], w = last && last.w;
    if (!h || !w) { $('bmi').hidden = true; return; }
    var b = w / Math.pow(h / 100, 2), info = bmiInfo(b);
    $('bmi').hidden = false;
    $('bmi-n').textContent = b.toFixed(1).replace('.', ',');
    $('bmi-cat').textContent = info[0];
    $('bmi-pin').style.left = Math.max(1, Math.min(99, (b - 16) / 19 * 100)) + '%';
    $('bmi-phrase').textContent = info[2]; $('bmi-phrase').className = 'bmi-phrase' + (info[1] === 'neutral' ? ' neutral' : '');
  }
  function renderWlog() {
    var lg = data.me.wlog.slice(-5).reverse();
    $('w-log').innerHTML = lg.map(function (r) { return '<div class="wl"><span>' + human(r.d) + '</span><b>' + String(r.w).replace('.', ',') + ' кг</b></div>'; }).join('');
  }
  function renderMe() {
    var me = data.me, xp = xpNow(), l = lvlOf(xp), base = 25 * l * (l - 1), next = 25 * (l + 1) * l;
    $('ava').textContent = me.ava; $('me-name').value = me.name || '';
    $('me-lvl').textContent = l; $('me-title').textContent = TITLES[Math.min(l - 1, TITLES.length - 1)];
    $('xp-fill').style.width = Math.round((xp - base) / (next - base) * 100) + '%';
    $('xp-t').textContent = 'Опыт ' + xp + ' · до уровня ' + (l + 1) + ' ещё ' + (next - xp);
    var A = [
      ['🌿', 'Забота', careTotal(), 'var(--ok)'], ['◆', 'Смелость', cnt('bound'), 'var(--accent)'],
      ['❝', 'Мудрость', cnt('critic'), 'var(--violet)'], ['🛡', 'Сила воли', cnt('quit'), 'var(--ok)'],
      ['➶', 'Путь', cnt('goal'), 'var(--accent)'], ['✦', 'Дела', cnt('merit'), 'var(--gold)'],
      ['🧸', 'Близость', kidTotal(), 'var(--violet)'], ['🌤', 'Доброта к себе', Object.keys(data.stems).length, 'var(--gold)']
    ];
    var mx = Math.max.apply(null, A.map(function (a) { return a[2]; }).concat([10]));
    $('attrs').innerHTML = A.map(function (a) {
      return '<div class="attr"><span class="ai">' + a[0] + '</span><span class="an">' + a[1] + '</span><span class="ab"><i style="width:' + Math.round(a[2] / mx * 100) + '%;background:' + a[3] + '"></i></span><span class="av">' + a[2] + '</span></div>';
    }).join('');
    $('me-h').value = me.h || '';
    var last = me.wlog[me.wlog.length - 1]; $('me-w').value = last ? String(last.w).replace('.', ',') : '';
    renderBmi(); renderWlog();
    var B = [
      ['🌱', 'Первая запись', data.merits.length >= 1], ['✦', '10 фактов', data.merits.length >= 10], ['🏆', '50 фактов', data.merits.length >= 50],
      ['💊', 'Неделя заботы', careDays() >= 7], ['◆', 'Первая граница', cnt('bound') >= 1], ['❝', 'Спорщица', cnt('critic') >= 3],
      ['🕊', 'Сдержалась 5 раз', cnt('quit', function (m) { return !m.rep; }) >= 5], ['🤝', 'Помирилась', cnt('quit', function (m) { return m.rep; }) >= 1],
      ['➶', 'Первый шаг к цели', cnt('goal') >= 1], ['🌙', '3 вечера', Object.keys(data.evenings).length >= 3],
      ['🧸', 'Неделя особого времени', kidDays() >= 7], ['🌤', '7 фраз «5% добрее»', Object.keys(data.stems).length >= 7],
      ['📉', 'Критик ослаб', cnt('critic', function (m) { return m.b0 != null && m.b0 - m.b1 >= 30; }) >= 1], ['🔍', 'Нашла, что запускает', data.slips.length >= 3],
      ['🔥', 'Уровень 5', l >= 5], ['👑', 'Уровень 10', l >= 10]
    ];
    var got = B.filter(function (b) { return b[2]; }).length;
    $('ach-n').textContent = got + ' из ' + B.length;
    $('ach').innerHTML = B.map(function (b) { return '<div class="badge' + (b[2] ? ' on' : '') + '"><div class="bi">' + b[0] + '</div>' + b[1] + '</div>'; }).join('');
  }
  $('ava').onclick = function () { var p = $('ava-pick'); p.hidden = !p.hidden; };
  $('ava-pick').innerHTML = AVAS.map(function (a) { return '<button>' + a + '</button>'; }).join('');
  $('ava-pick').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; data.me.ava = b.textContent; save(); this.hidden = true; renderMe(); };
  $('me-name').oninput = function () { data.me.name = this.value; save(); };
  $('me-save').onclick = function () {
    var h = num($('me-h').value), w = num($('me-w').value);
    if (!h || h < 100 || h > 230) { toast('Рост — в сантиметрах, например 165'); return; }
    if (!w || w < 25 || w > 300) { toast('Вес — в килограммах, например 58'); return; }
    data.me.h = h;
    var t = dk(), lg = data.me.wlog, last = lg[lg.length - 1];
    if (last && last.d === t) last.w = w; else lg.push({ d: t, w: w });
    save(); renderMe(); toast('Сохранено');
  };

  // ---------- Копия: напоминание раз в неделю ----------
  function hasData() { return data.merits.length + Object.keys(data.care.log).length + Object.keys(data.stems).length > 2; }
  function renderBackup() {
    var lb = data.lastBackup, week = 7 * 864e5;
    $('backup-banner').hidden = !(hasData() && Date.now() - lb > week);
    $('backup-note').textContent = lb
      ? 'Последняя копия: ' + human(dk(new Date(lb))) + '. Отправь её себе в Telegram «Избранное» или в «Файлы».'
      : 'Копию ещё не сохраняла. Записи живут только в этом телефоне — копия спасёт их при смене телефона.';
  }
  $('backup-now').onclick = backup;
  $('backup-me').onclick = backup;
  // просим браузер не стирать данные приложения
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

  // ---------- Настройки ----------
  function applySettings() {
    document.body.classList.toggle('mini', !!data.set.mini);
    document.body.classList.toggle('nobody', data.set.body === false);
    $('set-min').checked = !!data.set.mini; $('set-body').checked = data.set.body !== false; $('set-pin').checked = !!data.set.pin;
    $('pin-note').textContent = data.set.pin ? 'Включён. Приложение спросит код при входе' : 'Чтобы никто не прочитал записи';
  }
  $('set-min').onchange = function () { data.set.mini = this.checked; save(); applySettings(); toast(this.checked ? 'Только главное' : 'Всё включено'); };
  $('set-body').onchange = function () { data.set.body = this.checked; save(); applySettings(); };
  function hashPin(p) { var h = 5381, s = 'polubi:' + p; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
  $('set-pin').onchange = function () {
    if (this.checked) {
      var a = prompt('Придумай код из 4 цифр'); if (a === null || !/^\d{4}$/.test(a)) { toast('Нужно ровно 4 цифры'); applySettings(); return; }
      var b = prompt('Повтори код'); if (b !== a) { toast('Коды не совпали'); applySettings(); return; }
      data.set.pin = hashPin(a); save(); toast('Код включён');
    } else {
      if (!confirm('Выключить код на вход?')) { applySettings(); return; }
      data.set.pin = ''; save();
    }
    applySettings();
  };

  // ---------- Блокировка ----------
  var entered = '';
  $('pad').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(function (d) {
    return '<button class="' + (d === '' ? 'blank' : d === '⌫' ? 'del' : '') + '" data-d="' + d + '">' + d + '</button>';
  }).join('');
  function dots() { [].forEach.call($('pin-dots').children, function (x, i) { x.classList.toggle('on', i < entered.length); }); }
  $('pad').onclick = function (e) {
    var b = e.target.closest('button'); if (!b || !b.dataset.d) return;
    if (b.dataset.d === '⌫') { entered = entered.slice(0, -1); dots(); return; }
    if (entered.length >= 4) return;
    entered += b.dataset.d; dots();
    if (entered.length === 4) {
      if (hashPin(entered) === data.set.pin) { $('lock').hidden = true; entered = ''; dots(); }
      else { var pd = $('pin-dots'); pd.classList.remove('err'); void pd.offsetWidth; pd.classList.add('err'); setTimeout(function () { entered = ''; dots(); }, 400); }
    }
  };
  function lockIfNeeded() { if (data.set.pin) { entered = ''; dots(); $('lock').hidden = false; } }
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > 60000) lockIfNeeded();
  });

  // ---------- Напоминание в календарь (.ics) ----------
  $('rem-make').onclick = function () {
    var t = $('rem-time').value.trim(), m = /^(\d{1,2})[:.](\d{2})$/.exec(t);
    if (!m || +m[1] > 23 || +m[2] > 59) { toast('Время в виде 09:00'); return; }
    var hh = ('0' + m[1]).slice(-2), mm = m[2], d = new Date();
    var day = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    var names = data.care.items.filter(function (i) { return i.id !== 'food' && i.id !== 'look'; }).map(function (i) { return i.name; });
    var title = names.length ? names.join(', ') : 'Забота о себе';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//polubi-sebya//RU', 'BEGIN:VEVENT',
      'UID:polubi-' + Date.now() + '@local', 'DTSTAMP:' + day + 'T000000', 'DTSTART:' + day + 'T' + hh + mm + '00', 'DURATION:PT5M',
      'RRULE:FREQ=DAILY', 'SUMMARY:' + title, 'DESCRIPTION:Отметь в «Полюби себя»',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    giveFile(ics, 'napominanie-vitaminy.ics', 'text/calendar', function () { toast('Открой файл и нажми «Добавить»'); });
  };

  // ---------- Месяц и график веры критику ----------
  function renderMonth() {
    var d = new Date(), from = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-01';
    $('month-title').textContent = d.toLocaleDateString('ru-RU', { month: 'long' }).replace(/^./, function (c) { return c.toUpperCase(); });
    $('mo-all').textContent = data.merits.filter(function (m) { return m.d >= from; }).length;
    $('mo-care').textContent = Object.keys(data.care.log).filter(function (k) { return k >= from && Object.keys(data.care.log[k]).length; }).length;
    $('mo-held').textContent = data.merits.filter(function (m) { return m.d >= from && m.k === 'quit' && !m.rep; }).length;
    $('mo-kids').textContent = Object.keys(data.kidlog).filter(function (k) { return k >= from && Object.keys(data.kidlog[k]).length; }).length;
    var cs = data.merits.filter(function (m) { return m.k === 'critic' && m.b0 != null; }).sort(function (a, b) { return a.ts - b.ts; }).slice(-12);
    $('chart-wrap').hidden = cs.length < 2;
    if (cs.length < 2) return;
    var W = 320, H = 120, P = 10, step = (W - 2 * P) / (cs.length - 1);
    function y(v) { return P + (100 - v) / 100 * (H - 2 * P); }
    function line(key) { return cs.map(function (m, i) { return (P + i * step).toFixed(1) + ',' + y(m[key]).toFixed(1); }).join(' '); }
    var svg = '<line x1="0" x2="320" y1="' + y(50) + '" y2="' + y(50) + '" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="4 4"/>' +
      '<polyline fill="none" stroke="var(--muted)" stroke-opacity=".5" stroke-width="2" points="' + line('b0') + '"/>' +
      '<polyline fill="none" stroke="var(--violet)" stroke-width="3" points="' + line('b1') + '"/>';
    cs.forEach(function (m, i) { svg += '<circle cx="' + (P + i * step) + '" cy="' + y(m.b1) + '" r="4" fill="var(--violet)"/>'; });
    $('chart').innerHTML = svg;
  }

  // ---------- Мне плохо ----------
  $('neff').innerHTML = NEFF.map(function (p, i) { return '<div class="ph" style="animation-delay:' + (i * 0.5) + 's">' + p[0] + '<small>' + p[1] + '</small></div>'; }).join('');
  function renderSos() {
    var box = $('facts'), m = data.merits.slice();
    if (!m.length) { box.innerHTML = '<div class="empty">Копилка пока пустая.<br>Добавь хотя бы одну запись — и здесь будет на что опереться.</div>'; return; }
    for (var i = m.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = m[i]; m[i] = m[j]; m[j] = t; }
    box.innerHTML = m.slice(0, 5).map(function (x, i) {
      return '<div class="fact ' + x.k + '" style="animation-delay:' + (1.5 + i * 0.12) + 's">' + esc(x.t) + '<small>' + KINDS[x.k].name + ' · ' + human(x.d) + '</small></div>';
    }).join('');
  }
  $('more').onclick = function () { renderSos(); [].forEach.call(document.querySelectorAll('.fact'), function (f, i) { f.style.animationDelay = (i * 0.1) + 's'; }); };

  // ---------- вкладки ----------
  [].forEach.call(document.querySelectorAll('.tab'), function (b) {
    b.onclick = function () {
      [].forEach.call(document.querySelectorAll('.tab'), function (x) { x.classList.toggle('on', x === b); });
      [].forEach.call(document.querySelectorAll('.view'), function (x) { x.classList.remove('on'); });
      $('v-' + b.dataset.v).classList.add('on');
      if (b.dataset.v === 'sos') renderSos();
      if (b.dataset.v === 'bank') renderBank();
      if (b.dataset.v === 'path') { renderPath(); renderKids(); }
      if (b.dataset.v === 'me') renderMe();
      window.scrollTo(0, 0);
    };
  });

  function renderAll() { applySettings(); renderStem(); renderCare(); renderSleep(); fillEvening(); renderBank(); renderPath(); renderKids(); renderMe(); renderBackup(); }
  renderAll();
  lockIfNeeded();
})();
