/* =========================================================
   Reporte de nivel en PDF, armado en el navegador.
   Sin librerías ni servidor: escribe el PDF a mano (1 página A4)
   con Helvetica, que todo lector de PDF trae (no se incrusta).
   Los textos llegan ya traducidos desde app.js.
   ========================================================= */
(function (w) {
  'use strict';

  // Anchos de Helvetica y Helvetica-Bold (códigos 32–255, WinAnsi, en milésimas de em).
  // Sacados de Arial, que tiene las mismas medidas.
  var W1 = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,0,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500];
  var W2 = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,0,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556];
  // Logo de Open English (assets/img/logo.svg, 129×48) en operadores de trazado PDF.
  var LOGO = '64.31 23.84 m 64.31 23.1 63.96 21.73 62.43 21.73 c 61.01 21.73 60.45 23.02 60.37 23.84 c 64.31 23.84 l h 60.7 26.46 m 60.83 27.34 62.15 27.84 63.59 27.84 c 64.67 27.84 65.68 27.73 66.69 27.41 c 67.22 30.13 l 65.87 30.68 64.4 30.86 63 30.86 c 59.02 30.86 56.77 28.68 56.77 25.14 c 56.77 22.53 58.47 19.2 62.63 19.2 c 66.28 19.2 67.84 21.85 67.84 24.92 c 67.84 25.6 67.75 26.19 67.68 26.46 c 60.7 26.46 l h f* 69.32 23.32 m 69.32 21.82 69.27 20.5 69.23 19.45 c 72.73 19.45 l 72.91 20.91 l 73 20.91 l 73.4 20.31 74.46 19.2 76.31 19.2 c 78.91 19.2 80.31 21.01 80.31 24.14 c 80.31 30.86 l 76.24 30.86 l 76.24 24.65 l 76.24 23.32 75.79 22.56 74.82 22.56 c 74.03 22.56 73.67 23.12 73.49 23.56 c 73.4 23.77 73.38 24.09 73.38 24.39 c 73.38 30.86 l 69.32 30.86 l 69.32 23.32 l h f* 89.22 24.15 m 89.22 23.98 89.2 23.78 89.18 23.61 c 88.99 22.81 88.47 22.32 87.71 22.32 c 86.73 22.32 85.88 23.29 85.88 25.09 c 85.88 26.57 86.57 27.66 87.71 27.66 c 88.47 27.66 89.02 27.15 89.15 26.53 c 89.22 26.3 89.22 25.93 89.22 25.67 c 89.22 24.15 l h 93.34 29.16 m 93.34 31.17 92.95 33.05 91.6 34.25 c 90.3 35.36 88.58 35.66 86.84 35.66 c 85.29 35.66 83.7 35.36 82.65 34.83 c 83.43 31.68 l 84.12 32.05 85.4 32.49 86.68 32.49 c 88.15 32.49 89.29 31.71 89.29 29.93 c 89.29 29.42 l 89.24 29.42 l 88.56 30.3 87.55 30.69 86.43 30.69 c 83.68 30.69 81.69 28.47 81.69 25.16 c 81.69 21.58 83.98 19.2 86.8 19.2 c 88.17 19.2 89.11 19.73 89.7 20.66 c 89.75 20.66 l 89.89 19.45 l 93.46 19.45 l 93.39 20.15 93.34 21.14 93.34 22.97 c 93.34 29.16 l h f* q 0 48 m 128.29 48 l 128.29 0 l 0 0 l 0 48 l h W* n 95.54 30.86 m 99.69 30.86 l 99.69 15.09 l 95.54 15.09 l 95.54 30.86 l h f* 107.3 27.18 m 107.94 27.57 109.41 28.02 110.44 28.02 c 111.31 28.02 111.65 27.82 111.65 27.41 c 111.65 27 111.4 26.82 110.19 26.44 c 107.71 25.66 106.87 24.33 106.89 23.03 c 106.89 20.81 108.79 19.2 111.74 19.2 c 113.14 19.2 114.38 19.49 115.11 19.83 c 114.44 22.6 l 113.92 22.35 112.86 21.99 111.95 21.99 c 111.24 21.99 110.83 22.17 110.83 22.63 c 110.83 22.99 111.19 23.21 112.52 23.65 c 114.74 24.37 115.59 25.5 115.61 27.12 c 115.61 29.25 113.94 30.86 110.46 30.86 c 108.9 30.86 107.51 30.52 106.61 30.07 c 107.3 27.18 l h f* 117 15.09 m 121.09 15.09 l 121.09 20.76 l 121.14 20.76 l 121.52 20.3 121.96 19.93 122.45 19.7 c 122.96 19.45 123.57 19.31 124.16 19.31 c 126.69 19.31 128.07 21.12 128.07 24.31 c 128.07 30.86 l 123.98 30.86 l 123.98 24.77 l 123.98 23.44 123.55 22.64 122.52 22.64 c 121.75 22.64 121.39 23.1 121.2 23.53 c 121.11 23.72 121.09 24.02 121.09 24.2 c 121.09 30.86 l 117 30.86 l 117 15.09 l h f* 101.07 30.86 m 105.23 30.86 l 105.23 19.89 l 101.07 19.89 l 101.07 30.86 l h f* 101.07 18.51 m 105.23 18.51 l 105.23 15.09 l 101.07 15.09 l 101.07 18.51 l h f* 4.4 25.03 m 4.4 26.68 4.97 27.98 6.29 27.98 c 7.43 27.98 8.06 26.82 8.06 25.03 c 8.06 23.49 7.54 22.08 6.27 22.08 c 4.87 22.08 4.4 23.55 4.4 25.03 c 12.46 24.91 m 12.46 28.97 9.43 30.86 6.17 30.86 c 2.7 30.86 0 28.73 0 25.1 c 0 21.56 2.44 19.2 6.41 19.2 c 10.05 19.2 12.46 21.56 12.46 24.91 c f* 33.85 23.84 m 33.85 23.1 33.5 21.73 31.97 21.73 c 30.55 21.73 29.99 23.02 29.91 23.84 c 33.85 23.84 l h 30.24 26.46 m 30.37 27.34 31.68 27.84 33.13 27.84 c 34.21 27.84 35.22 27.73 36.23 27.41 c 36.76 30.13 l 35.41 30.68 33.94 30.86 32.53 30.86 c 28.56 30.86 26.31 28.68 26.31 25.14 c 26.31 22.53 28.01 19.2 32.17 19.2 c 35.82 19.2 37.38 21.85 37.38 24.91 c 37.38 25.6 37.29 26.19 37.22 26.46 c 30.24 26.46 l h f* 38.86 23.33 m 38.86 21.82 38.81 20.5 38.77 19.46 c 42.26 19.46 l 42.44 20.92 l 42.54 20.92 l 42.94 20.31 44 19.2 45.85 19.2 c 48.45 19.2 49.84 21.01 49.84 24.14 c 49.84 30.86 l 45.78 30.86 l 45.78 24.65 l 45.78 23.33 45.33 22.56 44.36 22.56 c 43.57 22.56 43.21 23.12 43.03 23.56 c 42.94 23.77 42.92 24.09 42.92 24.39 c 42.92 30.86 l 38.86 30.86 l 38.86 23.33 l h f* 19.18 27.99 m 18.32 27.99 17.68 27.36 17.51 26.61 c 17.46 26.4 17.44 26.17 17.44 25.91 c 17.44 24.49 l 17.44 24.3 17.44 24.12 17.49 23.96 c 17.63 23.14 18.37 22.46 19.23 22.46 c 20.59 22.46 21.25 23.63 21.25 25.24 c 21.25 26.89 20.47 27.99 19.18 27.99 c 19.18 27.99 l h 13.15 35.66 m 17.44 35.66 l 17.44 30.08 l 17.49 30.08 l 17.92 30.67 18.94 31.18 20.27 31.18 c 22.82 31.18 25.61 29.24 25.61 25.05 c 25.61 21.32 23.23 19.2 20.78 19.2 c 19.28 19.2 18.31 19.72 17.43 20.7 c 17.44 19.46 l 13.15 19.46 l 13.15 35.66 l h f* 55.38 0 m 13.15 7.6 l 13.15 17.46 l 17.28 17.46 l 17.28 10.9 l 51.3 4.77 l 51.3 43.31 l 13.15 37.11 l 13.15 41.09 l 55.38 48 l 55.38 0 l h f* Q';

  var PW = 595.28, PH = 841.89, M = 48;
  var C = {
    blue: [0, 0.4, 1], navy: [0, 0, 0.4], orange: [1, 0.4, 0], soft: [0.898, 0.961, 1],
    ink: [0.22, 0.267, 0.478], muted: [0.42, 0.459, 0.6], track: [0.87, 0.91, 0.96],
    peach: [1, 0.941, 0.898], white: [1, 1, 1]
  };
  // Caracteres de Windows-1252 fuera de Latin-1 (€, comillas tipográficas, rayas…)
  var CP = { 8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 710: 136, 8240: 137, 352: 138, 8249: 139, 338: 140, 381: 142,
    8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 732: 152, 8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159 };

  function code(ch) { var c = ch.charCodeAt(0); if (c === 160) return 32; if ((c >= 32 && c < 127) || (c >= 161 && c <= 255)) return c; return CP[c] || 63; }
  function width(s, bold, size) { var t = 0, W = bold ? W2 : W1; for (var i = 0; i < s.length; i++) t += W[code(s[i]) - 32] || 0; return t * size / 1000; }
  function pdfStr(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) { var c = code(s[i]); o += (c === 40 || c === 41 || c === 92 ? '\\' : '') + String.fromCharCode(c); }
    return '(' + o + ')';
  }
  function wrap(s, bold, size, maxW) {
    // Corta solo en espacios normales: el espacio duro (\u00A0) mantiene unido, por ejemplo, el teléfono
    var words = String(s || '').split(/[ \t\r\n]+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (!cur || width(t, bold, size) <= maxW) cur = t; else { lines.push(cur); cur = wd; } });
    if (cur) lines.push(cur);
    return lines;
  }
  function n(v) { return String(Math.round(v * 100) / 100); }
  function rgb(c) { return n(c[0]) + ' ' + n(c[1]) + ' ' + n(c[2]); }
  function Y(y) { return PH - y; }                                   // se dibuja con y desde arriba

  function Doc() { this.o = []; }
  Doc.prototype.text = function (s, x, y, size, bold, col, align) {
    s = String(s || ''); if (!s) return;
    if (align === 'right') x -= width(s, bold, size); else if (align === 'center') x -= width(s, bold, size) / 2;
    this.o.push('BT /' + (bold ? 'F2' : 'F1') + ' ' + n(size) + ' Tf ' + rgb(col) + ' rg ' + n(x) + ' ' + n(Y(y)) + ' Td ' + pdfStr(s) + ' Tj ET');
  };
  Doc.prototype.lines = function (ls, x, y, size, bold, col, lead) { var self = this; ls.forEach(function (l, i) { self.text(l, x, y + i * lead, size, bold, col); }); };
  Doc.prototype.rrect = function (x, y, wd, h, r, col) {
    var k = 0.5523 * r, X0 = x, X1 = x + wd, T = Y(y), B = Y(y + h);
    this.o.push(rgb(col) + ' rg ' + [n(X0 + r), n(B), 'm', n(X1 - r), n(B), 'l', n(X1 - r + k), n(B), n(X1), n(B + r - k), n(X1), n(B + r), 'c',
      n(X1), n(T - r), 'l', n(X1), n(T - r + k), n(X1 - r + k), n(T), n(X1 - r), n(T), 'c',
      n(X0 + r), n(T), 'l', n(X0 + r - k), n(T), n(X0), n(T - r + k), n(X0), n(T - r), 'c',
      n(X0), n(B + r), 'l', n(X0), n(B + r - k), n(X0 + r - k), n(B), n(X0 + r), n(B), 'c', 'h f'].join(' '));
  };
  // Arco en sentido horario desde las 12 (sweep en grados), en tramos de ≤90° con Bézier
  function arcPath(cx, cy, r, sweep) {
    var CY = Y(cy), segs = Math.max(1, Math.ceil(sweep / 90)), step = sweep / segs, k = 4 / 3 * Math.tan(step * Math.PI / 720);
    var pt = function (deg) { var a = deg * Math.PI / 180; return [cx + r * Math.cos(a), CY + r * Math.sin(a)]; };
    var p = pt(90), ops = [n(p[0]) + ' ' + n(p[1]) + ' m'];
    for (var i = 0; i < segs; i++) {
      var t0 = 90 - i * step, t1 = t0 - step, a0 = t0 * Math.PI / 180, a1 = t1 * Math.PI / 180, A = pt(t0), B = pt(t1);
      ops.push([n(A[0] + k * r * Math.sin(a0)), n(A[1] - k * r * Math.cos(a0)), n(B[0] - k * r * Math.sin(a1)), n(B[1] + k * r * Math.cos(a1)), n(B[0]), n(B[1]), 'c'].join(' '));
    }
    return ops.join(' ');
  }
  Doc.prototype.arc = function (cx, cy, r, sweep, col, lw, round) {
    this.o.push('q ' + rgb(col) + ' RG ' + n(lw) + ' w ' + (round ? '1' : '0') + ' J ' + arcPath(cx, cy, r, sweep) + ' S Q');
  };
  Doc.prototype.dot = function (cx, cy, r, col) { this.o.push(rgb(col) + ' rg ' + arcPath(cx, cy, r, 360) + ' h f'); };
  Doc.prototype.line = function (x1, y1, x2, y2, col, lw) { this.o.push('q ' + rgb(col) + ' RG ' + n(lw) + ' w ' + n(x1) + ' ' + n(Y(y1)) + ' m ' + n(x2) + ' ' + n(Y(y2)) + ' l S Q'); };
  Doc.prototype.logo = function (x, y, h) { var s = h / 48; this.o.push('q ' + rgb(C.blue) + ' rg ' + n(s) + ' 0 0 ' + n(-s) + ' ' + n(x) + ' ' + n(Y(y)) + ' cm ' + LOGO + ' Q'); };

  function hex16(s) { var o = '<FEFF'; for (var i = 0; i < s.length; i++) o += ('000' + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4); return o + '>'; }

  /* d = { title, date, greeting, intro, points, of, levelLabel, level, sentence, areasTitle,
           areas:[{label,value,pct,low}], gapTitle, gapText, planTitle, weeksTitle, weeks:[{label,text}],
           nextTitle, nextText, warn, note, site } */
  function build(d) {
    var doc = new Doc(), y, inner = PW - 2 * M;

    // Cabecera
    doc.logo(M, 38, 30);
    doc.text(d.title, PW - M, 52, 11, true, C.navy, 'right');
    doc.text(d.date, PW - M, 67, 9, false, C.muted, 'right');
    doc.line(M, 90, PW - M, 90, C.track, 1);

    // Saludo
    doc.text(d.greeting, M, 128, 22, true, C.navy);
    doc.text(d.intro, M, 148, 11, false, C.muted);

    // Puntaje y nivel
    var top = 168, tx = M + 160, tw = PW - M - 24 - tx;
    var sl = wrap(d.sentence, false, 11, tw), ch = Math.max(150, 96 + sl.length * 15 + 24);
    doc.rrect(M, top, inner, ch, 16, C.soft);
    var cx = M + 80, cy = top + ch / 2;
    doc.arc(cx, cy, 50, 360, C.white, 12, false);
    if (d.points > 0) doc.arc(cx, cy, 50, Math.min(d.points, 100) * 3.6, C.blue, 12, d.points < 100);
    doc.text(String(d.points), cx, cy + 9, 30, true, C.navy, 'center');
    doc.text(d.of, cx, cy + 25, 9, false, C.muted, 'center');
    var ly = top + (ch - (64 + sl.length * 15)) / 2;
    doc.text(d.levelLabel, tx, ly + 10, 9, true, C.blue);
    doc.text(d.level, tx, ly + 36, 20, true, C.navy);
    doc.lines(sl, tx, ly + 58, 11, false, C.ink, 15);

    // Aciertos por área
    y = top + ch + 36;
    doc.text(d.areasTitle, M, y, 13, true, C.navy);
    y += 26;
    d.areas.forEach(function (a) {
      var bx = M + 110, bw = PW - M - 46 - bx;
      doc.text(a.label, M, y, 11, false, C.ink);
      doc.rrect(bx, y - 8, bw, 8, 4, C.track);
      if (a.pct > 0) doc.rrect(bx, y - 8, Math.max(8, bw * a.pct), 8, 4, a.low ? C.orange : C.blue);
      doc.text(a.value, PW - M, y, 11, true, C.navy, 'right');
      y += 25;
    });

    // Área de mejora
    y += 2;
    var gl = wrap(d.gapText, false, 10.5, inner - 32), gh = 40 + gl.length * 14 + 6;
    doc.rrect(M, y, inner, gh, 12, C.peach);
    doc.text(d.gapTitle, M + 16, y + 24, 11.5, true, C.navy);
    doc.lines(gl, M + 16, y + 42, 10.5, false, C.ink, 14);
    y += gh + 34;

    // Plan de 90 días
    doc.text(d.planTitle, M, y, 13, true, C.navy);
    y += 17; doc.text(d.weeksTitle, M, y, 10, false, C.muted);
    y += 26;
    d.weeks.forEach(function (wk, i) {
      doc.dot(M + 11, y - 4, 11, C.soft);
      doc.text(String(i + 1), M + 11, y, 10, true, C.blue, 'center');
      doc.text(wk.label, M + 32, y, 10.5, true, C.navy);
      var lx = M + 32 + width(wk.label, true, 10.5) + 8, wl = wrap(wk.text, false, 10.5, PW - M - lx);
      doc.lines(wl, lx, y, 10.5, false, C.ink, 14);
      y += Math.max(28, wl.length * 14 + 14);
    });

    // Siguiente paso
    y += 4;
    var nl = wrap(d.nextText, false, 10, inner - 40), nh = 44 + nl.length * 13;
    doc.rrect(M, y, inner, nh, 14, C.navy);
    doc.text(d.nextTitle, M + 20, y + 25, 12, true, C.white);
    doc.lines(nl, M + 20, y + 43, 10, false, C.white, 13);

    // Pie
    var fy = PH - 44, fl = wrap(d.note, false, 8.5, inner - 90);
    if (d.warn) { var wl2 = wrap(d.warn, true, 8.5, inner); doc.lines(wl2, M, fy - 14 * wl2.length - 4, 8.5, true, C.orange, 11); }
    doc.lines(fl, M, fy, 8.5, false, C.muted, 11);
    doc.text(d.site, PW - M, fy, 8.5, true, C.blue, 'right');

    // Ensamblado del archivo
    var content = doc.o.join('\n');
    var objs = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
      '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream',
      '<< /Title ' + hex16(d.title) + ' /Author ' + hex16('Open English') + ' /Producer (Open English) >>'
    ];
    var pdf = '%PDF-1.4\n%âãÏÓ\n', offs = [];
    objs.forEach(function (b, i) { offs.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + b + '\nendobj\n'; });
    var xref = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (x) { pdf += ('000000000' + x).slice(-10) + ' 00000 n \n'; });
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R /Info 7 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    var bytes = new Uint8Array(pdf.length);
    for (var i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 255;
    return bytes;
  }

  function download(d, filename) {
    var url = URL.createObjectURL(new Blob([build(d)], { type: 'application/pdf' })), a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 4000);
  }

  w.OEReportPDF = { build: build, download: download };
})(window);
