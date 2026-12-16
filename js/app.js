/* =========================================================
   Landing «Test de nivel de inglés» · Open English España
   PROTOTIPO FUNCIONAL. No envía datos a ningún servidor:
   submitLead() simula el envío y deja el payload en la consola.

   Banco de preguntas, ruteo adaptativo y puntaje copiados de la
   landing actual (config «oe-campaign-quiz-cards», versión 0ab1f8e8):
   - 2 formas (A/B) al azar, 4 preguntas de arranque y 4 según los
     aciertos del arranque (≤1 → bloque bajo, 4 → alto, resto → medio).
   - Puntaje = suma de pesos acertados / 26 × 100.
   - Niveles: inicial (0+), básico (25+), intermedio (55+).
   Textos en js/i18n.js (es/en). PDF del reporte en js/report-pdf.js.
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- Configuración ---------------- */
  var PHONE = { show: '+34 919 617 101', tel: '+34919617101' };
  var STORE = 'oe_nivel_test_v1';          // progreso del test (sessionStorage, sin email ni móvil)
  var CONSENT = 'oe_cookie_consent_v1';    // elección de cookies (localStorage)
  var ATTRIB = 'oe_nivel_attrib_v1';       // UTM y click IDs de la visita (sessionStorage)
  var LANG_KEY = 'oe_nivel_lang_v1';       // idioma elegido (localStorage)

  var SKILLS = ['grammar', 'vocabulary', 'reading'];
  var META = [{ id: 'trabajo', icon: 'briefcase' }, { id: 'viajar', icon: 'plane' }, { id: 'estudiar', icon: 'cap' }, { id: 'para-mi', icon: 'chat' }];
  var NIVEL = ['casi-no', 'me-bloqueo', 'me-defiendo', 'hablo-bien'];

  // Tipo de pregunta (el texto de cada tipo está en i18n.js → kind.*). Las preguntas en sí van en inglés.
  var K_FILL = 'fill', K_READ = 'read', K_PICK = 'pick', K_MARK = 'mark';
  var ITEMS = {
    'a-s1-1': { skill: 'grammar', w: 1, answer: 2, kind: K_FILL, q: 'She ___ from Mexico.', opts: ['am', 'be', 'is', 'are'] },
    'a-s1-2': { skill: 'vocabulary', w: 2, answer: 1, kind: K_FILL, q: "I'm hungry. Let's get something to ___.", opts: ['sleep', 'eat', 'wear', 'read'] },
    'a-s1-3': { skill: 'reading', w: 3, answer: 0, kind: K_READ, msg: "Hi, this is Laura from the dental clinic. I'm calling to move your appointment from Tuesday to Thursday, at the same time. Please call us back to confirm.", q: 'Why is Laura calling?', opts: ['To change the day of the appointment', 'To cancel the appointment', 'To change the time of the appointment', 'To ask for a payment'] },
    'a-s1-4': { skill: 'grammar', w: 4, answer: 3, kind: K_FILL, q: 'If I had known about the traffic, I ___ earlier.', opts: ['would leave', 'had left', 'will leave', 'would have left'] },
    'a-lo-1': { skill: 'vocabulary', w: 1, answer: 1, kind: K_FILL, q: 'There are seven ___ in a week.', opts: ['years', 'days', 'months', 'hours'] },
    'a-lo-2': { skill: 'grammar', w: 1, answer: 0, kind: K_PICK, q: 'Choose the correct sentence.', opts: ['She works every day.', 'She work every day.', 'She working every day.', 'She is work every day.'] },
    'a-lo-3': { skill: 'reading', w: 2, answer: 3, kind: K_READ, msg: 'The store opens at nine in the morning and closes at six in the evening. On Sundays, it is closed.', q: 'When is the store closed?', opts: ['At nine in the morning', 'At six in the evening', 'On Saturdays', 'On Sundays'] },
    'a-lo-4': { skill: 'grammar', w: 2, answer: 2, kind: K_FILL, q: 'Yesterday I ___ a meeting with my manager.', opts: ['has', 'having', 'had', 'have'] },
    'a-mi-1': { skill: 'vocabulary', w: 2, answer: 0, kind: K_MARK, q: 'Can you <mark>turn off</mark> the lights, please?', opts: ['switch them off', 'switch them on', 'change them', 'fix them'] },
    'a-mi-2': { skill: 'grammar', w: 3, answer: 3, kind: K_FILL, q: "I've lived here ___ 2019.", opts: ['for', 'from', 'during', 'since'] },
    'a-mi-3': { skill: 'reading', w: 3, answer: 2, kind: K_READ, msg: "Hi Sarah. I'm calling about tomorrow's meeting. We planned to meet at nine, but my flight arrives late tonight. Could we move the meeting to eleven instead?", q: 'What does the speaker want?', opts: ['To book a flight', 'To meet tonight', 'To meet later', 'To cancel the meeting'] },
    'a-mi-4': { skill: 'vocabulary', w: 4, answer: 1, kind: K_MARK, q: 'We need to <mark>come up with</mark> a new plan.', opts: ['explain', 'think of', 'cancel', 'follow'] },
    'a-hi-1': { skill: 'vocabulary', w: 3, answer: 3, kind: K_MARK, q: "I'm <mark>looking forward to</mark> my vacation.", opts: ['worried about', 'planning to cancel', 'tired of', 'excited about'] },
    'a-hi-2': { skill: 'grammar', w: 4, answer: 2, kind: K_FILL, q: 'The report ___ by the time the meeting starts.', opts: ['has finished', 'is finishing', 'will have been finished', 'will finish'] },
    'a-hi-3': { skill: 'reading', w: 4, answer: 1, kind: K_READ, msg: "I've been working from home for almost three years. At first, I loved the flexibility, but lately I've realized that I miss talking to my colleagues. That's why I've decided to start going to the office twice a week.", q: 'Why is she going back to the office?', opts: ['She has a new job', 'She misses her colleagues', 'Her company requires it', 'Working from home is expensive'] },
    'a-hi-4': { skill: 'grammar', w: 5, answer: 0, kind: K_FILL, q: 'Hardly ___ the office when it started to rain.', opts: ['had I left', 'I had left', 'did I leave', 'I left'] },
    'b-s1-1': { skill: 'grammar', w: 1, answer: 3, kind: K_FILL, q: 'They ___ my friends.', opts: ['is', 'am', 'be', 'are'] },
    'b-s1-2': { skill: 'vocabulary', w: 2, answer: 2, kind: K_FILL, q: "It's cold outside. Wear your ___.", opts: ['sandals', 'swimsuit', 'jacket', 'sunglasses'] },
    'b-s1-3': { skill: 'reading', w: 3, answer: 1, kind: K_READ, msg: "Good morning, everyone. Today's training will start at ten instead of nine, because the trainer's train is delayed. Coffee will be served in room B while you wait.", q: 'Why does the training start later?', opts: ['It was cancelled', 'The trainer is delayed', 'The room is busy', 'There is no coffee'] },
    'b-s1-4': { skill: 'grammar', w: 4, answer: 0, kind: K_FILL, q: 'If she had studied harder, she ___ the exam.', opts: ['would have passed', 'would pass', 'had passed', 'will pass'] },
    'b-lo-1': { skill: 'vocabulary', w: 1, answer: 2, kind: K_FILL, q: 'There are twelve ___ in a year.', opts: ['weeks', 'hours', 'months', 'days'] },
    'b-lo-2': { skill: 'grammar', w: 1, answer: 1, kind: K_PICK, q: 'Choose the correct sentence.', opts: ['He is have two brothers.', 'He has two brothers.', 'He have two brothers.', 'He having two brothers.'] },
    'b-lo-3': { skill: 'reading', w: 2, answer: 0, kind: K_READ, msg: 'The bus to the airport leaves every thirty minutes. The first bus is at six in the morning, and the trip takes forty minutes.', q: 'How long is the trip?', opts: ['Forty minutes', 'Thirty minutes', 'Six minutes', 'One hour'] },
    'b-lo-4': { skill: 'grammar', w: 2, answer: 3, kind: K_FILL, q: 'Last weekend we ___ to the beach.', opts: ['go', 'goes', 'going', 'went'] },
    'b-mi-1': { skill: 'vocabulary', w: 2, answer: 1, kind: K_MARK, q: 'Please <mark>fill in</mark> this form.', opts: ['send', 'complete', 'sign', 'read'] },
    'b-mi-2': { skill: 'grammar', w: 3, answer: 0, kind: K_FILL, q: "I haven't seen him ___ three weeks.", opts: ['for', 'since', 'from', 'during'] },
    'b-mi-3': { skill: 'reading', w: 3, answer: 3, kind: K_READ, msg: "Hi Tom, it's Ana. I can't make it to lunch today because my daughter is sick. Can we have lunch on Friday instead?", q: 'What does Ana want?', opts: ['To cancel lunch for good', 'To bring her daughter to lunch', 'To have lunch earlier today', 'To have lunch another day'] },
    'b-mi-4': { skill: 'vocabulary', w: 4, answer: 2, kind: K_MARK, q: 'We had to <mark>put off</mark> the launch until May.', opts: ['celebrate', 'announce', 'delay', 'cancel'] },
    'b-hi-1': { skill: 'vocabulary', w: 3, answer: 0, kind: K_MARK, q: "She's <mark>in charge of</mark> the sales team.", opts: ['responsible for', 'afraid of', 'tired of', 'new to'] },
    'b-hi-2': { skill: 'grammar', w: 4, answer: 3, kind: K_FILL, q: 'By next year, I ___ here for ten years.', opts: ['will work', 'have worked', 'am working', 'will have worked'] },
    'b-hi-3': { skill: 'reading', w: 4, answer: 2, kind: K_READ, msg: 'When I moved to Toronto, I thought my English was good enough. But in meetings everyone spoke so fast that I hardly said a word. After six months of daily practice, I finally feel comfortable sharing my ideas.', q: 'What changed after six months?', opts: ['His meetings became shorter', 'He stopped going to meetings', 'He feels comfortable speaking in meetings', 'He moved to another city'] },
    'b-hi-4': { skill: 'grammar', w: 5, answer: 1, kind: K_FILL, q: 'Not only ___ late, but he also forgot the documents.', opts: ['arrived he', 'did he arrive', 'he arrived', 'he did arrive'] }
  };
  var FORMS = {
    a: { stage1: ['a-s1-1', 'a-s1-2', 'a-s1-3', 'a-s1-4'], low: ['a-lo-1', 'a-lo-2', 'a-lo-3', 'a-lo-4'], mid: ['a-mi-1', 'a-mi-2', 'a-mi-3', 'a-mi-4'], high: ['a-hi-1', 'a-hi-2', 'a-hi-3', 'a-hi-4'] },
    b: { stage1: ['b-s1-1', 'b-s1-2', 'b-s1-3', 'b-s1-4'], low: ['b-lo-1', 'b-lo-2', 'b-lo-3', 'b-lo-4'], mid: ['b-mi-1', 'b-mi-2', 'b-mi-3', 'b-mi-4'], high: ['b-hi-1', 'b-hi-2', 'b-hi-3', 'b-hi-4'] }
  };
  var ROUTING = { low: 1, high: 4 };
  var MAX_RAW = 26, RAPID_MS = 1500, RAPID_LIMIT = 3, TOTAL = 10;

  // TODO: falta un nivel «avanzado»; hoy quien saca 100 ve «intermedio» (igual que la landing actual).
  var LEVELS = [{ id: 'en-ceros', min: 0 }, { id: 'basico', min: 25 }, { id: 'intermedio', min: 55 }];
  var PDF = 'https://www.openenglish.es/lp/_assets/a-160fd12622e4/optimized/';
  var GUIDE_PDF = {
    'en-ceros': PDF + 'nivel-de-ingles-guia-nivel-en-ceros-f58d03b0d4ec0b50.pdf',
    basico: PDF + 'nivel-de-ingles-guia-nivel-basico-ed3124ed3671d924.pdf',
    intermedio: PDF + 'nivel-de-ingles-guia-nivel-intermedio-e657f38b7ea41f14.pdf'
  };
  var BONUS = [
    { icon: 'briefcase', href: PDF + 'nivel-de-ingles-bonus-entrevistas-de-trabajo-e70647336ef42499.pdf' },
    { icon: 'chat', href: PDF + 'nivel-de-ingles-bonus-ingles-entre-amigos-c0b94177c39f6ec8.pdf' },
    { icon: 'plane', href: PDF + 'nivel-de-ingles-bonus-frases-para-viajar-b43e113614d28ca2.pdf' }
  ];
  // «¿Dónde escuchaste de Open English?»: mismos valores e índices que la landing actual.
  // El valor es igual en todos los idiomas (es lo que llega a analítica); el texto del botón sale de i18n.js → attr.
  var ATTR = ['Redes sociales - Meta (Instagram o Facebook)', 'Publicidad TV, radio o streaming', 'Recomendación de amigo, familiar o colega',
    'Búsqueda en Google', 'Ya fue estudiante', 'Redes sociales - Tik Tok', 'Redes sociales - Youtube', 'Convenio empresarial', 'ChatGPT u otra IA',
    'Influenciador o creador de contenido', 'WhatsApp', 'Referido de estudiante', 'Evento o feria', 'Otro medio', 'No recuerda'];
  var ATTR_PINNED = [13, 14];              // «Otro» y «No recuerdo» siempre al final; el resto se baraja
  var CC = [
    ['+34', 'ES'], ['+351', 'PT'], ['+33', 'FR'], ['+44', 'UK'], ['+49', 'DE'], ['+39', 'IT'], ['+41', 'CH'],
    ['+1', 'US'], ['+52', 'MX'], ['+57', 'CO'], ['+54', 'AR'], ['+58', 'VE'], ['+51', 'PE'], ['+56', 'CL'], ['+593', 'EC']
  ];
  var MAIL_FIX = {
    'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.es': 'gmail.com', 'gmaill.com': 'gmail.com',
    'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmil.com': 'hotmail.com',
    'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'outllok.com': 'outlook.com',
    'yaho.com': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'yaho.es': 'yahoo.es'
  };

  /* ---------------- Utilidades ---------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(name, size) { return '<svg class="ic s' + (size || 20) + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function arrowBtn(label, attrs) { return '<button class="btn full" ' + (attrs || '') + '><span class="lbl">' + label + '</span><span class="arr">' + icon('arrow', 20) + '</span></button>'; }
  function read(store, key) { try { return JSON.parse(store.getItem(key)); } catch (e) { return null; } }
  function write(store, key, val) { try { store.setItem(key, JSON.stringify(val)); } catch (e) { /* modo privado */ } }
  var toastTimer;
  function toast(msg) { var el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2500); }

  // Eventos para GTM. Sin datos personales; GTM aplica el consentimiento.
  function track(name, data) {
    window.dataLayer = window.dataLayer || [];
    var ev = { event: 'nivel_test_' + name, lang: LANG };
    for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) ev[k] = data[k];
    window.dataLayer.push(ev);
  }

  /* ---------------- Idioma ---------------- */
  // Cambia el idioma en la misma página, sin recargar ni perder el avance del test.
  // ?lang=en o ?lang=pt en la URL fuerza el idioma (útil para anuncios); si no, se usa la última elección.
  var I18N = window.OE_I18N, LANGS = ['es', 'en', 'pt'], HTML_LANG = { es: 'es-ES', en: 'en', pt: 'pt-BR' };
  var LANG = (function () {
    var q = /[?&]lang=(es|en|pt)\b/.exec(location.search), saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* modo privado */ }
    return q ? q[1] : LANGS.indexOf(saved) > -1 ? saved : 'es';
  })();
  function t(key) {
    var v = I18N.ui[LANG][key];
    if (v == null) v = I18N.ui.es[key];
    if (v == null) return key;
    if (typeof v !== 'string') return v;
    var args = arguments;
    return v.replace(/\{(\d)\}/g, function (m, i) { var a = args[+i + 1]; return a == null ? '' : a; });
  }

  // Textos fijos del HTML: se traducen nodo por nodo con i18n.js → page. El original en español se guarda
  // para volver a él. Lo que está dentro de [data-dyn] lo escribe app.js con t().
  var origText = new WeakMap(), origAttr = new WeakMap(), TATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
  function norm(s) { return String(s).replace(/[\s ]+/g, ' ').trim(); }
  function translatePage() {
    var dict = I18N.page[LANG] || null, nodes = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (nd) {
        var p = nd.parentNode;
        if (!p || p.closest('script,style,svg,[data-dyn]')) return NodeFilter.FILTER_REJECT;
        return norm(nd.nodeValue) || origText.has(nd) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (nd) {
      if (!origText.has(nd)) origText.set(nd, nd.nodeValue);
      var orig = origText.get(nd), tr = dict && dict[norm(orig)];
      if (!tr) { nd.nodeValue = orig; return; }
      var ws = /^(\s*)[\s\S]*?(\s*)$/.exec(orig);
      nd.nodeValue = (/^[?!.,:;)]/.test(tr) ? '' : ws[1]) + tr + ws[2];
    });
    $$('[' + TATTRS.join('],[') + ']').forEach(function (el) {
      if (el.closest('[data-dyn]')) return;
      var o = origAttr.get(el);
      if (!o) { o = {}; TATTRS.forEach(function (a) { if (el.hasAttribute(a)) o[a] = el.getAttribute(a); }); origAttr.set(el, o); }
      Object.keys(o).forEach(function (a) { el.setAttribute(a, (dict && dict[norm(o[a])]) || o[a]); });
    });
    var m = I18N.meta[LANG];
    document.documentElement.lang = HTML_LANG[LANG];
    document.title = m.title;
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', m.desc);
  }
  function setLang(l, byUser) {
    if (LANGS.indexOf(l) < 0) return;
    if (byUser && l !== LANG) keepTyped();
    LANG = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* modo privado */ }
    $('#toast').classList.remove('show');            // un aviso en el idioma anterior no debe quedar a la vista
    translatePage();
    $$('[data-lang]').forEach(function (b) { var on = b.getAttribute('data-lang') === l; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
    updateHero(); updateSticky(); updateCookieBtn(); updateGarantia();
    if (!quiz.hidden) render();
    if (byUser) track('language', { lang: l });
  }
  // Si cambia el idioma con un formulario a medio llenar, no se pierde lo escrito
  function keepTyped() {
    var f1 = $('#f-data1'), f2 = $('#f-data2');
    if (f1) { LEAD = LEAD || {}; LEAD.firstName = f1.firstName.value; LEAD.lastName = f1.lastName.value; LEAD.emailAddress = f1.emailAddress.value; }
    if (f2) { LEAD = LEAD || {}; LEAD.cc = f2.cc.value; LEAD.phone = f2.phone.value; LEAD.marketing = f2.marketing.checked; }
  }

  /* ---------------- Atribución (UTM y click IDs) ---------------- */
  (function captureAttribution() {
    var p = new URLSearchParams(location.search), keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'];
    var found = {};
    keys.forEach(function (k) { if (p.get(k)) found[k] = p.get(k); });
    if (Object.keys(found).length || !read(sessionStorage, ATTRIB)) {
      found.country = (p.get('country') || 'es').toLowerCase();
      found.landing = location.origin + location.pathname;
      found.referrer = document.referrer || '';
      write(sessionStorage, ATTRIB, found);
    }
  })();

  /* ---------------- Estado del test ---------------- */
  function fresh() { return { form: Math.random() < 0.5 ? 'a' : 'b', cur: 'meta', meta: null, nivel: null, ans: {}, firstName: '', done: false, result: null }; }
  var S = read(sessionStorage, STORE) || fresh();
  var LEAD = null;                  // nombre, apellido y correo solo en memoria
  function save() { write(sessionStorage, STORE, S); }

  function stage1() { return FORMS[S.form].stage1; }
  function stage1Done() { return stage1().every(function (id) { return S.ans[id]; }); }
  function band() {
    if (!stage1Done()) return null;
    var c = stage1().filter(function (id) { return S.ans[id].ok; }).length;
    return c <= ROUTING.low ? 'low' : c >= ROUTING.high ? 'high' : 'mid';
  }
  function testIds() { var b = band(); return b ? stage1().concat(FORMS[S.form][b]) : stage1().slice(); }
  function sequence() { return ['meta', 'nivel'].concat(testIds(), ['data1', 'data2', 'result']); }
  function answeredCount() { return (S.meta ? 1 : 0) + (S.nivel ? 1 : 0) + testIds().filter(function (id) { return S.ans[id]; }).length; }

  function score() {
    var raw = 0, per = {}, rapid = 0;
    testIds().forEach(function (id) {
      var it = ITEMS[id], a = S.ans[id];
      per[it.skill] = per[it.skill] || { ok: 0, n: 0 };
      per[it.skill].n++;
      if (a && a.ok) { raw += it.w; per[it.skill].ok++; }
      if (a && a.ms < RAPID_MS) rapid++;
    });
    var points = Math.round(100 * raw / MAX_RAW), level = LEVELS[0];
    LEVELS.forEach(function (l) { if (points >= l.min) level = l; });
    var gap = null, lo = 2, hi = -1;
    SKILLS.forEach(function (s) { var p = per[s]; if (p && p.n) { var r = p.ok / p.n; if (r < lo) { lo = r; gap = s; } if (r > hi) hi = r; } });
    if (!(lo < hi)) gap = null;
    return { points: points, raw: raw, level: level.id, gap: gap, per: per, rapid: rapid, valid: rapid < RAPID_LIMIT, band: band(), form: S.form };
  }
  // Texto del área de mejora: la más floja; si van parejas, «base» (puntaje inicial) o «none»
  function gapKey(r) { return r.gap || (r.level === 'en-ceros' ? 'base' : 'none'); }

  /* ---------------- Ventana del test ---------------- */
  var quiz = $('#quiz'), body = $('#quiz-body'), backBtn = $('#quiz-back'), lastFocus = null, busy = false, shownAt = 0;

  function openQuiz(opener) {
    if (S.done) S.cur = 'result';
    if ((S.cur === 'data2') && !LEAD) S.cur = 'data1';     // tras recargar se piden de nuevo los datos
    if (!S.started) { S.started = true; track('start', { form: S.form }); }
    save();
    lastFocus = opener || document.activeElement;
    quiz.hidden = false;
    document.body.classList.add('locked');
    render();
    updateSticky();
  }
  function closeQuiz() {
    quiz.hidden = true;
    document.body.classList.remove('locked');
    updateHero();
    updateSticky();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function go(id, dir) { S.cur = id; save(); render(dir); }
  function next() { var seq = sequence(), i = seq.indexOf(S.cur); go(seq[Math.min(i + 1, seq.length - 1)], 'fwd'); }
  function prev() { var seq = sequence(), i = seq.indexOf(S.cur); if (i > 0) go(seq[i - 1], 'back'); }

  function setStepper() {
    var segs = $$('#quiz-stepper .seg'), c = S.cur, test = Math.max(6, Math.round(answeredCount() / TOTAL * 100));
    var data = c === 'data1' ? 50 : (c === 'data2' || c === 'result') ? 100 : 0;
    var res = c === 'result' ? 100 : 0;
    [test, data, res].forEach(function (w, i) { segs[i].querySelector('i').style.width = w + '%'; });
    segs.forEach(function (s) { s.classList.remove('on'); });
    segs[c === 'data1' || c === 'data2' ? 1 : c === 'result' ? 2 : 0].classList.add('on');
  }

  function render(dir) {
    var c = S.cur, html;
    if (c === 'meta' || c === 'nivel') html = viewSelf(c);
    else if (ITEMS[c]) html = viewItem(c);
    else if (c === 'data1') html = viewData1();
    else if (c === 'data2') html = viewData2();
    else html = viewResult();
    body.innerHTML = '<div class="qstep' + (dir === 'back' ? ' back' : '') + (c === 'result' ? ' result' : '') + '">' + html + '</div>';
    body.scrollTop = 0;
    backBtn.classList.toggle('ghost', c === 'meta' || c === 'result');
    setStepper();
    bindStep();
    shownAt = performance.now();
    busy = false;
    var h = $('h2', body);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    if (c === 'result') animateResult();
  }

  /* ----- Vistas ----- */
  function hint() { return '<p class="hint">' + icon('clock', 16) + esc(t('hint')) + '</p>'; }

  function viewSelf(c) {
    var isMeta = c === 'meta', chosen = isMeta ? S.meta : S.nivel;
    var list = isMeta ? META : NIVEL.map(function (id) { return { id: id }; });
    return '<span class="qeyebrow">' + t('self.eyebrow', isMeta ? 1 : 2) + '</span>' +
      '<h2 id="qh">' + t(isMeta ? 'self.metaQ' : 'self.nivelQ') + '</h2>' +
      '<div class="ans" role="group" aria-labelledby="qh">' + list.map(function (o) {
        var sel = chosen === o.id;
        return '<button type="button" class="an' + (sel ? ' sel' : '') + '" aria-pressed="' + sel + '" data-self="' + o.id + '">' +
          (o.icon ? '<span class="lead-ic">' + icon(o.icon, 20) + '</span>' : '') +
          '<span class="txt">' + esc(t((isMeta ? 'meta.' : 'nivel.') + o.id)) + '</span><span class="rd">' + icon('check', 14) + '</span></button>';
      }).join('') + '</div>' + hint();
  }

  function viewItem(id) {
    var it = ITEMS[id], n = testIds().indexOf(id) + 1, a = S.ans[id];
    return '<div class="qrow"><span class="qeyebrow">' + t('item.eyebrow', n) + '</span><span class="chip bl">' + t('skill.' + it.skill) + '</span></div>' +
      '<span class="kind">' + t('kind.' + it.kind) + '</span>' +
      (it.msg ? '<blockquote class="msg" lang="en">' + esc(it.msg) + '</blockquote>' : '') +
      '<h2 id="qh" lang="en">' + it.q + '</h2>' +                       // q es contenido fijo (puede llevar <mark>)
      '<div class="ans" role="group" aria-labelledby="qh">' + it.opts.map(function (o, i) {
        var sel = a && a.choice === i;
        return '<button type="button" class="an' + (sel ? ' sel' : '') + '" aria-pressed="' + sel + '" data-ans="' + i + '" lang="en">' +
          '<span class="txt">' + esc(o) + '</span><span class="rd">' + icon('check', 14) + '</span></button>';
      }).join('') + '</div>' + hint();
  }

  function privacyLink() { return '<a href="https://www.openenglish.es/politica-de-privacidad/" target="_blank" rel="noopener">' + t('privacy') + '</a>'; }

  function viewData1() {
    var L = LEAD || {};
    return '<span class="chip bl" style="align-self:flex-start">' + t('d1.chip') + '</span>' +
      '<h2>' + t('d1.h') + '</h2>' +
      '<form class="qform" id="f-data1" novalidate>' +
      '<div class="frow">' +
      field('firstName', t('f.firstName'), 'text', L.firstName || S.firstName, 'autocomplete="given-name" autocapitalize="words" maxlength="40" enterkeyhint="next"') +
      field('lastName', t('f.lastName'), 'text', L.lastName, 'autocomplete="family-name" autocapitalize="words" maxlength="80" enterkeyhint="next"') +
      '</div>' +
      field('emailAddress', t('f.email'), 'email', L.emailAddress, 'inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="80" enterkeyhint="next" placeholder="' + t('f.emailPh') + '"', '<p class="suggest" id="emailAddress-sug" hidden></p>') +
      arrowBtn(t('btn.continue'), 'type="submit"') +
      '<p class="legal">' + t('d1.legal', privacyLink()) + '</p>' +
      '</form>';
  }

  function viewData2() {
    var L = LEAD || {};
    return '<div class="teaser"><span class="tbadge">' + icon('award', 24) + '</span><div><small>' + t('d2.small') + '</small><b>' + t('lv.' + score().level) + '</b><span>' + t('d2.teaser') + '</span></div></div>' +
      '<h2>' + t('d2.h') + '</h2>' +
      '<span class="kind" style="margin-top:-8px">' + t('d2.sub') + '</span>' +
      '<form class="qform" id="f-data2" novalidate>' +
      '<div class="field"><label for="phone">' + t('f.phone') + '</label>' +
      '<div class="telrow"><select class="inp cc" name="cc" id="cc" aria-label="' + t('f.cc') + '">' +
      CC.map(function (c) { return '<option value="' + c[0] + '"' + ((L.cc || '+34') === c[0] ? ' selected' : '') + '>' + c[1] + ' ' + c[0] + '</option>'; }).join('') +
      '</select><input class="inp" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" enterkeyhint="send" placeholder="' + t('f.phonePh') + '" value="' + esc(L.phone || '') + '" aria-describedby="phone-help phone-err"></div>' +
      '<span class="help" id="phone-help">' + t('f.phoneHelp') + '</span><p class="err" id="phone-err" aria-live="polite"></p></div>' +
      '<label class="chk"><input type="checkbox" name="marketing" id="marketing"' + (L.marketing ? ' checked' : '') + '><span>' + t('f.marketing') + '</span></label>' +
      arrowBtn(t('btn.seeResult'), 'type="submit"') +
      '<p class="legal">' + t('d2.legal', privacyLink()) + '</p>' +
      '</form>';
  }

  function field(name, label, type, value, attrs, extra) {
    return '<div class="field"><label for="' + name + '">' + label + '</label>' +
      '<input class="inp" id="' + name + '" name="' + name + '" type="' + type + '" value="' + esc(value || '') + '" ' + (attrs || '') + ' aria-describedby="' + name + '-err">' +
      '<p class="err" id="' + name + '-err" aria-live="polite"></p>' + (extra || '') + '</div>';
  }

  function viewResult() {
    var r = S.result || score(), g = gapKey(r), name = S.firstName ? ', ' + esc(S.firstName) : '';
    var areas = SKILLS.filter(function (s) { return r.per[s]; }).map(function (s) {
      var p = r.per[s], pct = Math.round(p.ok / p.n * 100);
      return '<div class="area"><span>' + t('skill.' + s) + '</span><div class="track"><i' + (s === r.gap ? ' class="low"' : '') + ' data-w="' + pct + '" style="width:0"></i></div><em>' + p.ok + '/' + p.n + '</em></div>';
    }).join('');
    var weeks = t('plan.' + r.level).map(function (w, i) {
      return '<li><i aria-hidden="true">' + (i + 1) + '</i><div><b>' + t('week', i + 1) + '</b><span>' + esc(w) + '</span></div></li>';
    }).join('');
    return '<h2>' + t('res.h', name) + '</h2>' +
      '<div class="report">' +
      '<div class="rtop"><div class="ringwrap"><svg viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="56" class="ring-bg"/><circle cx="66" cy="66" r="56" class="ring-fg" id="ring-fg" style="stroke-dasharray:0 352;opacity:0"/></svg>' +
      '<div class="score"><b>' + r.points + '</b><span>' + t('of100') + '</span></div></div>' +
      '<div class="lvl"><small>' + t('yourLevel') + '</small><b>' + t('lv.' + r.level) + '</b><p>' + t('lvd.' + r.level) + '</p></div></div>' +
      '<div class="areas"><span class="areas-t">' + t('areas') + '</span>' + areas + '</div>' +
      '<div class="callout">' + icon('target', 20) + '<p><b>' + t('gap.' + g) + '</b> ' + t('gapd.' + g) + '</p></div>' +
      '<div class="rplan"><span class="areas-t">' + t('plan.t') + '</span>' +
      (S.meta ? '<span class="goal">' + t('plan.goal', t('goal.' + S.meta)) + ' · ' + t('plan.weeks').toLowerCase() + '</span>' : '<span class="goal">' + t('plan.weeks') + '</span>') +
      '<ol class="weeks">' + weeks + '</ol></div>' +
      '</div>' +
      (r.valid ? '' : '<p class="validity">' + t('res.valid') + '</p>') +
      '<button type="button" class="btn full blue" id="dl-report"><span class="lbl">' + t('btn.pdf') + '</span><span class="arr">' + icon('download', 20) + '</span></button>' +
      '<div class="callme"><span class="ci">' + icon('phone', 20) + '</span><div><b>' + t('call.t') + '</b><span>' + t('call.d', '<a href="tel:' + PHONE.tel + '">' + PHONE.show + '</a>') + '</span></div></div>' +
      '<h3>' + t('dls') + '</h3>' +
      '<div class="dls">' +
      dl(t('dl.guide'), 'book', GUIDE_PDF[r.level], 'guide-' + r.level) +
      BONUS.map(function (b, i) { return dl(t('bonus.' + (i + 1)), b.icon, b.href, 'bonus-' + (i + 1)); }).join('') +
      '</div>' +
      (t('dls.note') ? '<p class="dls-note">' + t('dls.note') + '</p>' : '') +
      viewAsk();
  }
  function dl(label, ic, href, id) {
    return '<a class="dl" href="' + href + '" target="_blank" rel="noopener" data-dl="' + id + '"><span class="di">' + icon(ic, 18) + '</span><b>' + label + '</b><span class="dn">' + icon('download', 20) + '</span></a>';
  }

  // Pregunta final opcional: «¿Dónde escuchaste de Open English?» (como en la landing actual)
  function viewAsk() {
    if (!S.attrOrder) {
      var free = ATTR.map(function (v, i) { return i; }).filter(function (i) { return ATTR_PINNED.indexOf(i) < 0; });
      for (var j = free.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), tmp = free[j]; free[j] = free[k]; free[k] = tmp; }
      S.attrOrder = free.concat(ATTR_PINNED); save();
    }
    var labels = t('attr');
    return '<div class="askq" role="group" aria-labelledby="askq-t"><b id="askq-t">' + t('ask.q') + '</b><div class="achips">' +
      S.attrOrder.map(function (i) { return '<button type="button" class="achip" data-attr="' + i + '" aria-pressed="' + (S.attribution === i) + '">' + esc(labels[i]) + '</button>'; }).join('') +
      '</div><p class="thanks" aria-live="polite">' + (S.attribution != null ? thanksHtml() : '') + '</p></div>';
  }
  function thanksHtml() { return icon('check', 16) + '<span>' + esc(t('ask.thanks')) + '</span>'; }
  function chooseAttr(b, pos) {
    var i = +b.getAttribute('data-attr');
    S.attribution = i; save();
    $$('[data-attr]', body).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    $('.askq .thanks', body).innerHTML = thanksHtml();
    // Mismo evento y campos que la landing actual, para que GTM y los reportes lo lean igual
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'oe_quiz_cards_attribution', oe_quiz_cards_attribution: i, oe_quiz_cards_attribution_label: b.textContent,
      oe_quiz_cards_attribution_value: ATTR[i], oe_quiz_cards_attribution_position: pos, lang: LANG });
  }

  function animateResult() {
    var r = S.result || score(), C = 2 * Math.PI * 56;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var ring = $('#ring-fg'); if (ring && r.points > 0) { ring.style.opacity = '1'; ring.style.strokeDasharray = (r.points / 100 * C).toFixed(1) + ' ' + C.toFixed(1); }
        $$('.track i[data-w]', body).forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
      });
    });
  }

  /* ----- Reporte en PDF (se arma en el navegador, ver report-pdf.js) ----- */
  function reportData() {
    var r = S.result || score(), g = gapKey(r), who = [S.firstName, LEAD && LEAD.lastName].filter(Boolean).join(' '), date;
    try { date = new Intl.DateTimeFormat(t('locale'), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) { date = new Date().toLocaleDateString(); }
    return {
      title: t('pdf.title'), date: t('pdf.date', date), greeting: who ? t('pdf.hi', who) : t('pdf.hiAnon'), intro: t('pdf.intro'),
      points: r.points, of: t('of100'), levelLabel: t('pdf.levelLabel'), level: t('lv.' + r.level), sentence: t('lvd.' + r.level),
      areasTitle: t('areas'),
      areas: SKILLS.filter(function (s) { return r.per[s]; }).map(function (s) { var p = r.per[s]; return { label: t('skill.' + s), value: p.ok + '/' + p.n, pct: p.n ? p.ok / p.n : 0, low: s === r.gap }; }),
      gapTitle: t('gap.' + g), gapText: t('gapd.' + g),
      planTitle: t('plan.t') + (S.meta ? ' · ' + t('plan.goal', t('goal.' + S.meta)) : ''), weeksTitle: t('plan.weeks'),
      weeks: t('plan.' + r.level).map(function (w, i) { return { label: t('week', i + 1), text: w }; }),
      nextTitle: t('pdf.nextT'), nextText: t('pdf.nextD', PHONE.show.replace(/ /g, ' ')),
      warn: r.valid ? '' : t('pdf.warn'), note: t('pdf.note'), site: 'openenglish.es'
    };
  }
  function downloadReport() {
    try {
      window.OEReportPDF.download(reportData(), t('pdf.file') + '.pdf');
      track('download', { file: 'report' });
      toast(t('pdf.ok'));
    } catch (e) {
      if (window.console) console.error('[Reporte PDF]', e);
      track('download_error', { file: 'report' });
      toast(t('pdf.err'));
    }
  }

  /* ----- Interacción de cada paso ----- */
  function bindStep() {
    $$('[data-self]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return; busy = true;
        if (S.cur === 'meta') S.meta = b.getAttribute('data-self'); else S.nivel = b.getAttribute('data-self');
        mark(b); track('answer', { step: S.cur, value: b.getAttribute('data-self') });
        setTimeout(next, 280);
      });
    });
    $$('[data-ans]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return; busy = true;
        var id = S.cur, choice = +b.getAttribute('data-ans'), before = band();
        S.ans[id] = { choice: choice, ok: choice === ITEMS[id].answer, ms: Math.round(performance.now() - shownAt) };
        if (stage1().indexOf(id) > -1 && band() !== before) prune();
        mark(b); track('answer', { step: 'q' + (testIds().indexOf(id) + 1) });
        setTimeout(next, 280);
      });
    });
    var f1 = $('#f-data1', body), f2 = $('#f-data2', body);
    if (f1) bindData1(f1);
    if (f2) bindData2(f2);
    var rep = $('#dl-report', body);
    if (rep) rep.addEventListener('click', downloadReport);
    $$('[data-dl]', body).forEach(function (a) { a.addEventListener('click', function () { track('download', { file: a.getAttribute('data-dl') }); }); });
    $$('[data-attr]', body).forEach(function (b, pos) { b.addEventListener('click', function () { chooseAttr(b, pos); }); });
  }
  function mark(btn) { $$('.an', body).forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); btn.classList.add('sel'); btn.setAttribute('aria-pressed', 'true'); }
  // Si cambia el bloque (por corregir una del arranque), se borran las respuestas del bloque viejo
  function prune() { var keep = testIds(); Object.keys(S.ans).forEach(function (k) { if (keep.indexOf(k) < 0) delete S.ans[k]; }); }

  function setErr(input, msg) {
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    var e = document.getElementById(input.id + '-err'); if (e) e.textContent = msg || '';
  }

  function bindData1(f) {
    var email = f.emailAddress, sug = $('#emailAddress-sug', f);
    function checkMail() {
      var v = email.value.trim().toLowerCase(), dom = v.split('@')[1], fix = dom && MAIL_FIX[dom];
      if (fix) { sug.hidden = false; sug.innerHTML = t('suggest', '<button type="button">' + esc(v.split('@')[0] + '@' + fix) + '</button>'); }
      else sug.hidden = true;
    }
    email.addEventListener('blur', checkMail);
    sug.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') { email.value = e.target.textContent; sug.hidden = true; setErr(email, ''); } });
    $$('input', f).forEach(function (i) { i.addEventListener('input', function () { if (i.getAttribute('aria-invalid') === 'true') setErr(i, ''); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fn = f.firstName.value.trim(), ln = f.lastName.value.trim(), em = email.value.trim(), bad = null;
      setErr(f.firstName, fn ? '' : t('err.firstName')); if (!fn) bad = bad || f.firstName;
      setErr(f.lastName, ln ? '' : t('err.lastName')); if (!ln) bad = bad || f.lastName;
      var okMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);
      setErr(email, !em ? t('err.email') : okMail ? '' : t('err.emailBad')); if (!okMail) bad = bad || email;
      if (bad) { bad.focus(); return; }
      LEAD = LEAD || {};
      LEAD.firstName = fn; LEAD.lastName = ln; LEAD.emailAddress = em;
      S.firstName = fn; save();
      track('data1');
      next();
    });
  }

  function bindData2(f) {
    var phone = f.phone, cc = f.cc;
    function digits() { return phone.value.replace(/\D/g, ''); }
    function valid() { var d = digits(); return cc.value === '+34' ? /^[67]\d{8}$/.test(d) : /^\d{6,14}$/.test(d); }
    phone.addEventListener('input', function () { if (phone.getAttribute('aria-invalid') === 'true' && valid()) setErr(phone, ''); });
    phone.addEventListener('blur', function () { var d = digits(); if (cc.value === '+34' && d.length === 9) phone.value = d.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = digits();
      if (!d) { setErr(phone, t('err.phone')); phone.focus(); return; }
      if (!valid()) { setErr(phone, t(cc.value === '+34' ? 'err.phoneES' : 'err.phoneBad')); phone.focus(); return; }
      setErr(phone, '');
      LEAD = LEAD || {};
      LEAD.cc = cc.value; LEAD.phone = d; LEAD.marketing = f.marketing.checked;
      var btn = $('button[type=submit]', f);
      btn.disabled = true; $('.lbl', btn).textContent = t('sending'); $('.arr', btn).innerHTML = '<span class="spin" aria-hidden="true"></span>';
      var r = score();
      submitLead(buildPayload(r)).then(function () {
        S.result = r; S.done = true; save();
        track('complete', { level: r.level, points: r.points, gap: r.gap || 'none', band: r.band, form: r.form, valid: r.valid });
        next();
      }).catch(function () {
        btn.disabled = false; $('.lbl', btn).textContent = t('btn.seeResult'); $('.arr', btn).innerHTML = icon('arrow', 20);
        setErr(phone, t('err.send'));
      });
    });
  }

  function buildPayload(r) {
    return {
      firstName: LEAD.firstName, lastName: LEAD.lastName, emailAddress: LEAD.emailAddress,
      cc: LEAD.cc, phone: LEAD.phone, marketing: LEAD.marketing, language: LANG,
      quiz: {
        slug: 'nivel-de-ingles', version: 'proto-sp-2', meta: S.meta, nivel: S.nivel,
        form: r.form, band: r.band, points: r.points, raw: r.raw, level: r.level, gap: r.gap, rapid: r.rapid, valid: r.valid,
        responses: testIds().map(function (id) { var a = S.ans[id]; return { id: id, answer: a.choice, ok: a.ok, ms: a.ms }; })
      },
      tracking: read(sessionStorage, ATTRIB) || {},
      consent: read(localStorage, CONSENT)
    };
  }

  // ===== INTEGRACIÓN PENDIENTE =====
  // Conectar aquí con el mismo endpoint que usa hoy la landing (campos firstName, lastName,
  // emailAddress, cc, phone, marketing + datos del test). Debe devolver una Promise.
  function submitLead(payload) {
    console.info('[Prototipo] Lead que se enviaría (no se envió nada):', payload);
    return new Promise(function (resolve) { setTimeout(resolve, 700); });
  }

  /* ---------------- Tarjeta de la portada ---------------- */
  function updateHero() {
    var start = $('#hero-start'), resume = $('#hero-resume'), started = !!S.meta, k;
    start.hidden = started; resume.hidden = !started;
    if (!started) return;
    if (S.done) {
      $('#resume-eyebrow').textContent = t('h.done.e');
      $('#resume-title').textContent = t('h.done.t', S.result.points);
      $('#resume-txt').textContent = t('h.done.d', t('lv.' + S.result.level));
      $('#resume-btn').textContent = t('h.done.b');
      $('#restart').textContent = t('h.redo');
      return;
    }
    k = S.cur === 'data1' || S.cur === 'data2' ? 'h.data.' : 'h.mid.';
    $('#resume-eyebrow').textContent = t(k + 'e');
    $('#resume-title').textContent = t(k + 't', Math.min(answeredCount() + 1, TOTAL), TOTAL);
    $('#resume-txt').textContent = t(k + 'd');
    $('#resume-btn').textContent = t(k + 'b');
    $('#restart').textContent = t('h.restart');
  }

  /* ---------------- Barra fija (móvil) ---------------- */
  var heroVisible = true, endVisible = false, sticky = $('#sticky');
  function updateSticky() {
    var show = !heroVisible && !endVisible && quiz.hidden && $('#cookie').hidden;
    sticky.classList.toggle('show', show);
    sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    $('button', sticky).tabIndex = show ? 0 : -1;
    $('.sticky-label', sticky).textContent = t(S.done ? 'st.done' : S.meta ? 'st.cont' : 'st.start');
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; updateSticky(); }, { threshold: 0.15 }).observe($('#hero-card'));
    var endIO = new IntersectionObserver(function (es) { endVisible = es.some(function (e) { return e.isIntersecting; }); updateSticky(); });
    endIO.observe($('.final-sec')); endIO.observe($('.ftr'));
  }

  /* ---------------- Cookies ---------------- */
  // TODO: reemplazar por la CMP oficial. Si se mantiene esta, cargar etiquetas solo tras «oe:consent».
  var cookie = $('#cookie'), dim = $('#cookie-dim'), prefs = $('#cookie-prefs'), cfgBtn = $('#cookie-config');
  function updateCookieBtn() { cfgBtn.textContent = t(prefs.hidden ? 'ck.config' : 'ck.save'); }
  function showCookie(withPrefs) {
    var c = read(localStorage, CONSENT);
    $('#ck-analytics').checked = !!(c && c.analytics); $('#ck-ads').checked = !!(c && c.ads);
    prefs.hidden = !withPrefs; updateCookieBtn();
    cookie.hidden = false; dim.hidden = false; updateSticky();
  }
  function saveConsent(analytics, ads) {
    var c = { necessary: true, analytics: analytics, ads: ads, ts: new Date().toISOString(), v: 1 };
    write(localStorage, CONSENT, c);
    cookie.hidden = true; dim.hidden = true; updateSticky();
    window.dispatchEvent(new CustomEvent('oe:consent', { detail: c }));
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'consent_update', analytics_storage: analytics ? 'granted' : 'denied', ad_storage: ads ? 'granted' : 'denied' });
    toast(t(analytics || ads ? 'ck.yes' : 'ck.no'));
  }
  $$('[data-consent]', cookie).forEach(function (b) { b.addEventListener('click', function () { var yes = b.getAttribute('data-consent') === 'accept'; saveConsent(yes, yes); }); });
  cfgBtn.addEventListener('click', function () {
    if (prefs.hidden) { prefs.hidden = false; updateCookieBtn(); }
    else saveConsent($('#ck-analytics').checked, $('#ck-ads').checked);
  });
  $('#cookie-open').addEventListener('click', function () { showCookie(true); });

  /* ---------------- Garantía ---------------- */
  function updateGarantia() {
    var b = $('#garantia-btn');
    b.firstChild.textContent = t(b.getAttribute('aria-expanded') === 'true' ? 'g.hide' : 'g.show');
  }
  $('#garantia-btn').addEventListener('click', function () {
    var open = this.getAttribute('aria-expanded') === 'true';
    this.setAttribute('aria-expanded', String(!open)); $('#garantia-cond').hidden = open;
    updateGarantia();
  });

  /* ---------------- Aviso de salida ---------------- */
  // Igual que la landing actual: una sola vez por sesión, cuando el mouse sale por arriba de la ventana (escritorio)
  // o al subir rápido la página (pantallas táctiles). No sale con el test abierto, con resultado o con el aviso de cookies a la vista.
  var exitBox = $('#exit'), EXIT_KEY = 'oe_nivel_exit_v1', exitFrom = null, ups = [];
  function maybeExit(reason) {
    if (!exitBox.hidden || !quiz.hidden || S.done || !cookie.hidden) return;
    try { if (sessionStorage.getItem(EXIT_KEY)) return; sessionStorage.setItem(EXIT_KEY, '1'); } catch (e) { return; }
    exitFrom = document.activeElement;
    exitBox.hidden = false;
    $('[data-exit-cta]', exitBox).focus({ preventScroll: true });
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'oe_quiz_cards_exit', oe_quiz_cards_exit: reason, lang: LANG });
  }
  function closeExit(restore) {
    if (exitBox.hidden) return;
    exitBox.hidden = true;
    if (restore !== false && exitFrom && exitFrom.focus) exitFrom.focus({ preventScroll: true });
  }
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY < 8) maybeExit('exit-intent'); });
  // Mismo umbral que la landing actual (subir 700 px en menos de 300 ms), pero medido en esa ventana de tiempo:
  // en un celular cada evento de scroll avanza poco, y comparar solo dos eventos seguidos casi nunca lo dispara.
  // Solo en pantallas táctiles: en escritorio ya avisa el mouse, y subir rápido con la rueda no es querer irse.
  var touchOnly = window.matchMedia('(hover: none), (pointer: coarse)');
  window.addEventListener('scroll', function () {
    if (!touchOnly.matches) return;
    var y = window.scrollY || window.pageYOffset || 0, now = Date.now(), top = y;
    ups.push([y, now]);
    while (ups.length && now - ups[0][1] > 300) ups.shift();
    ups.forEach(function (p) { if (p[0] > top) top = p[0]; });
    if (top - y > 700 && y > 600) maybeExit('scroll-up');
  }, { passive: true });
  exitBox.addEventListener('click', function (e) { if (e.target === exitBox || e.target.closest('[data-exit-close]')) closeExit(); });

  /* ---------------- Eventos generales ---------------- */
  $$('#hero-start [data-meta]').forEach(function (b) {
    b.addEventListener('click', function () {
      S.meta = b.getAttribute('data-meta'); S.cur = 'nivel'; save();
      track('answer', { step: 'meta', value: S.meta, from: 'hero' });
      openQuiz(b);
    });
  });
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open-quiz]');
    if (o && o.closest('#exit')) { closeExit(false); openQuiz(exitFrom); }
    else if (o) openQuiz(o);
    var l = e.target.closest('[data-lang]');
    if (l) setLang(l.getAttribute('data-lang'), true);
  });
  $('#restart').addEventListener('click', function () {
    var keep = { attribution: S.attribution, attrOrder: S.attrOrder };   // la pregunta final no se repite
    S = fresh(); S.attribution = keep.attribution; S.attrOrder = keep.attrOrder;
    LEAD = null; save(); updateHero(); updateSticky(); $('#hero-start .opt').focus();
  });
  $('#quiz-close').addEventListener('click', closeQuiz);
  backBtn.addEventListener('click', prev);
  quiz.addEventListener('click', function (e) { if (e.target === quiz) closeQuiz(); });
  document.addEventListener('keydown', function (e) {
    if (!exitBox.hidden) {                                   // aviso de salida: Esc lo cierra y el foco no sale de él
      if (e.key === 'Escape') { closeExit(); return; }
      if (e.key === 'Tab') {
        var xb = $$('button', exitBox);
        if (e.shiftKey && document.activeElement === xb[0]) { e.preventDefault(); xb[xb.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === xb[xb.length - 1]) { e.preventDefault(); xb[0].focus(); }
      }
      return;
    }
    if (quiz.hidden) return;
    if (e.key === 'Escape') { closeQuiz(); return; }
    if (e.key === 'Tab') {                                   // foco atrapado dentro del test
      var f = $$('button:not([disabled]), a[href], input, select, [tabindex="0"]', quiz).filter(function (x) { return x.offsetParent !== null && !x.classList.contains('ghost'); });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------- Inicio ---------------- */
  if (!read(localStorage, CONSENT)) showCookie(false);
  setLang(LANG, false);            // traduce si hace falta y pinta portada, barra fija, cookies y garantía
})();
