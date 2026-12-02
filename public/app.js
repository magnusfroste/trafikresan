/* Trafikresan – app.js */
(function () {
  'use strict';

  var P = { papper:'#FBF7EF', himmel:'#E4EEF4', mark:'#E6EEE2', vag:'#8B8B88',
            trottoar:'#DED6C7', vit:'#FFFFFF', bläck:'#2E2A26', accent:'#1F6FB2',
            guld:'#F2B01E', grön:'#3E8E5A', röd:'#C4453C', kotte:'#A9693C', kotteMörk:'#7E4B27' };

  var S = { niva: 1, idx: 0, stjarnor: 0, fel: 0, ljud: true, lage: 'start', lista: [], lastat: 0 };

  var duk = document.getElementById('duk');
  var ctx = duk.getContext('2d');
  var fragText = document.getElementById('fragText');
  var svarText = document.getElementById('svarText');
  var valBox = document.getElementById('val');
  var hud = document.getElementById('hud');
  var spel = document.getElementById('spel');
  var startskarm = document.getElementById('startskarm');
  var ruta = document.getElementById('ruta');
  var rutaText = document.getElementById('rutaText');
  var rutaSiffra = document.getElementById('rutaSiffra');
  var prickar = document.getElementById('prickar');
  var stjarnText = document.getElementById('stjarnText');
  var nivaKnapp = document.getElementById('nivaKnapp');

  function spår(ev, data) {
    try { if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, data); } catch (e) {}
  }

  /* ---------------- ljud ---------------- */
  var ac = null;
  function blip(frekvens, längd, typ) {
    if (!S.ljud) return;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = typ || 'sine';
      o.frequency.value = frekvens;
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.16, ac.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (längd || 0.18));
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + (längd || 0.18) + 0.02);
    } catch (e) {}
  }

  function tala(text) {
    if (!S.ljud || !text) return;
    try { if (window.__rost && window.__rost(text)) return; } catch (e) {}
    try {
      
    } catch (e) {}
  }

  /* ---------------- Kotten – Skolappar's official pictures (kotten/*.svg) ---------------- */
  function kottenSVG(mood) {
    var bild = { glad: 'hej', firar: 'jublar' }[mood] || 'hej';
    return '<img src="kotten/' + bild + '.svg" alt="" width="120" height="120">';
  }

  document.getElementById('startkotte').innerHTML = kottenSVG('glad');
  document.getElementById('rutaKotte').innerHTML = kottenSVG('firar');

  /* ---------------- ritteknik ---------------- */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function bil(c, x, y, s, färg, vänd) {
    c.save(); c.translate(x, y); if (vänd) c.scale(-1, 1); c.scale(s, s);
    c.fillStyle = färg || '#D9534F';
    rr(c, -70, -34, 140, 40, 12); c.fill();
    c.beginPath();
    c.moveTo(-40, -34); c.quadraticCurveTo(-24, -62, 8, -62);
    c.quadraticCurveTo(38, -62, 48, -34); c.closePath();
    c.fillStyle = '#F2F2F0'; c.fill();
    c.fillStyle = '#5E6A72';
    c.beginPath(); c.moveTo(-30, -36); c.quadraticCurveTo(-18, -54, 2, -54); c.lineTo(2, -36); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(8, -36); c.lineTo(8, -54); c.quadraticCurveTo(26, -54, 34, -36); c.closePath(); c.fill();
    c.fillStyle = '#2E2A26';
    c.beginPath(); c.arc(-38, 6, 13, 0, 7); c.fill();
    c.beginPath(); c.arc(40, 6, 13, 0, 7); c.fill();
    c.fillStyle = '#B9BEC2';
    c.beginPath(); c.arc(-38, 6, 6, 0, 7); c.fill();
    c.beginPath(); c.arc(40, 6, 6, 0, 7); c.fill();
    c.fillStyle = '#F7E08A';
    c.beginPath(); c.ellipse(-68, -18, 5, 7, 0, 0, 7); c.fill();
    c.restore();
  }

  function buss(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#2F7FA8';
    rr(c, -110, -86, 220, 92, 12); c.fill();
    c.fillStyle = '#DCEEF7';
    for (var i = 0; i < 4; i++) { rr(c, -92 + i * 48, -72, 38, 30, 5); c.fill(); }
    c.fillStyle = '#F2E9D6'; rr(c, -92, -34, 184, 10, 4); c.fill();
    c.fillStyle = '#2E2A26';
    c.beginPath(); c.arc(-66, 8, 15, 0, 7); c.fill();
    c.beginPath(); c.arc(66, 8, 15, 0, 7); c.fill();
    c.fillStyle = '#B9BEC2';
    c.beginPath(); c.arc(-66, 8, 7, 0, 7); c.fill();
    c.beginPath(); c.arc(66, 8, 7, 0, 7); c.fill();
    c.fillStyle = '#F7E08A';
    rr(c, -110, -56, 8, 14, 3); c.fill();
    c.restore();
  }

  /* Kotten in the scenes: Skolappar's official pictures, drawn onto the board */
  var KOTTEN_BILD = {};
  ['hej-utan', 'vantar-utan', 'forsok-utan'].forEach(function (namn) {
    var im = new Image();
    im.onload = function () { if (S.lista.length) rita(); };
    // the file has only a viewBox: give it a size so every browser can draw it on a canvas
    fetch('kotten/' + namn + '.svg').then(function (r) { return r.text(); }).then(function (t) {
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t.replace('<svg ', '<svg width="240" height="240" '));
    }).catch(function () { /* the scene works without her */ });
    KOTTEN_BILD[namn] = im;
  });

  function kotte(c, x, y, s, mood) {
    var im = KOTTEN_BILD[mood === 'orolig' ? 'forsok-utan' : mood === 'tanker' ? 'vantar-utan' : 'hej-utan'];
    if (!im.complete || !im.naturalWidth) return;
    var h = 112 * s;   // as tall as the old figure, feet on the same line
    c.drawImage(im, x - h / 2, y + 33 * s - h, h, h);
  }

  function zebra(c, x1, x2, y1, y2) {
    c.fillStyle = '#F6F4EF';
    for (var x = x1; x < x2; x += 26) { rr(c, x, y1, 14, y2 - y1, 3); c.fill(); }
  }

  function ljusstolpe(c, x, y, grön) {
    c.fillStyle = '#6E6E6A';
    rr(c, x - 4, y - 130, 8, 130, 3); c.fill();
    c.fillStyle = '#3A3A38';
    rr(c, x - 22, y - 210, 44, 86, 10); c.fill();
    c.fillStyle = grön ? '#3E8E5A' : '#3A3A38';
    c.beginPath(); c.arc(x, y - 186, 13, 0, 7); c.fill();
    c.fillStyle = grön ? '#3A3A38' : '#C4453C';
    c.beginPath(); c.arc(x, y - 156, 13, 0, 7); c.fill();
    // gubbe i vald färg
    c.save();
    c.translate(x, grön ? y - 186 : y - 156);
    c.strokeStyle = grön ? '#EAF6EE' : '#FBE7E5'; c.fillStyle = c.strokeStyle; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.arc(0, -6, 3.4, 0, 7); c.fill();
    c.beginPath(); c.moveTo(0, -3); c.lineTo(0, 5); c.moveTo(-5, 0); c.lineTo(5, 1); c.moveTo(0, 5); c.lineTo(-4, 11); c.moveTo(0, 5); c.lineTo(4, 11); c.stroke();
    c.restore();
  }

  function cykel(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#2E2A26'; c.lineWidth = 4;
    c.beginPath(); c.arc(-26, 0, 15, 0, 7); c.stroke();
    c.beginPath(); c.arc(26, 0, 15, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(-4, -22); c.lineTo(26, 0); c.lineTo(-4, -22); c.lineTo(-14, 0);
    c.moveTo(-4, -22); c.lineTo(2, -30); c.moveTo(-26, 0); c.lineTo(-14, 0); c.stroke();
    c.restore();
  }

  function reflexikon(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(242,176,30,.35)';
    c.beginPath(); c.arc(0, 6, 40, 0, 7); c.fill();
    c.strokeStyle = '#2E2A26'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -36); c.stroke();
    c.fillStyle = '#6E6E6A'; rr(c, -5, -44, 10, 10, 3); c.fill();
    c.fillStyle = '#F2B01E';
    c.beginPath(); c.arc(0, 6, 20, 0, 7); c.fill();
    c.strokeStyle = '#C98A10'; c.lineWidth = 2;
    for (var a = 0; a < 6; a++) { c.beginPath(); c.moveTo(0, 6); c.lineTo(Math.cos(a * Math.PI / 3) * 20, 6 + Math.sin(a * Math.PI / 3) * 20); c.stroke(); }
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(-7, -1, 5, 0, 7); c.fill();
    c.restore();
  }

  function bas(c, W, H, opts) {
    opts = opts || {};
    c.fillStyle = opts.mörk ? '#1E2A3A' : P.himmel;
    c.fillRect(0, 0, W, H * 0.62);
    c.fillStyle = opts.mörk ? '#22301F' : P.mark;
    c.fillRect(0, H * 0.55, W, H * 0.45);
    c.fillStyle = opts.mörk ? '#3A3A38' : P.trottoar;
    c.fillRect(0, H * 0.55, W, H * 0.12);
    c.fillStyle = opts.mörk ? '#2A2A28' : P.vag;
    c.fillRect(0, H * 0.67, W, H * 0.20);
    c.fillStyle = opts.mörk ? '#57564F' : '#F2EEE4';
    for (var x = 10; x < W; x += 60) c.fillRect(x, H * 0.765, 34, 4);
    c.fillStyle = opts.mörk ? '#3A3A38' : P.trottoar;
    c.fillRect(0, H * 0.87, W, H * 0.13);
  }

  function ritaScen(item) {
    var W = duk.width, H = duk.height;
    var sc = item.scen;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var mörk = sc === 'morker';
    bas(ctx, W, H, { mörk: mörk });
    var hy = H * 0.70;   // vägens mittlinje

    if (sc === 'overgang') {
      zebra(ctx, W * 0.30, W * 0.62, H * 0.67, H * 0.87);
      bil(ctx, W * 0.80, hy + H * 0.02, W / 900 * 0.95, '#D9534F', true);
      kotte(ctx, W * 0.14, H * 0.95, W / 900 * 0.72, 'tanker');
    } else if (sc === 'ljus') {
      zebra(ctx, W * 0.24, W * 0.56, H * 0.67, H * 0.87);
      ljusstolpe(ctx, W * 0.66, H * 0.69, false);
      kotte(ctx, W * 0.16, H * 0.95, W / 900 * 0.72, 'tanker');
    } else if (sc === 'grus') {
      ctx.fillStyle = '#C9BFA8';
      ctx.fillRect(0, H * 0.55, W * 0.16, H * 0.12);
      bil(ctx, W * 0.68, hy - H * 0.10, W / 900 * 0.9, '#4A7FA8', true);
      bil(ctx, W * 0.84, hy + H * 0.05, W / 900 * 0.85, '#D9A441', false);
      kotte(ctx, W * 0.10, H * 0.95, W / 900 * 0.68, 'tanker');
      ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(W * 0.16, H * 0.94); ctx.lineTo(W * 0.30, H * 0.94); ctx.stroke();
      ctx.setLineDash([]);
    } else if (sc === 'cykel') {
      cykel(ctx, W * 0.68, H * 0.82, W / 900 * 1.5);
      kotte(ctx, W * 0.26, H * 0.95, W / 900 * 0.78, 'tanker');
      ctx.save();
      var tx = W * 0.50, ty = H * 0.34, tr = H * 0.11;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(tx, ty, tr, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(tx - tr * 1.05, ty + tr * 1.05, tr * 0.22, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(tx - tr * 1.5, ty + tr * 1.6, tr * 0.13, 0, 7); ctx.fill();
      ctx.fillStyle = '#1F6FB2';
      ctx.beginPath(); ctx.arc(tx, ty + tr * 0.25, tr * 0.62, Math.PI, 0); ctx.fill();
      ctx.fillRect(tx - tr * 0.72, ty + tr * 0.2, tr * 1.44, tr * 0.16);
      ctx.strokeStyle = '#DCEEF7'; ctx.lineWidth = Math.max(2, tr * 0.1);
      ctx.beginPath(); ctx.arc(tx, ty + tr * 0.25, tr * 0.4, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = Math.max(2, tr * 0.06);
      ctx.beginPath(); ctx.moveTo(tx - tr * 0.5, ty + tr * 0.36); ctx.quadraticCurveTo(tx - tr * 0.45, ty + tr * 0.75, tx, ty + tr * 0.78);
      ctx.quadraticCurveTo(tx + tr * 0.45, ty + tr * 0.75, tx + tr * 0.5, ty + tr * 0.36); ctx.stroke();
      ctx.fillStyle = '#2E2A26'; ctx.fillRect(tx - tr * 0.08, ty + tr * 0.72, tr * 0.16, tr * 0.12);
      ctx.restore();
    } else if (sc === 'parkerad') {
      bil(ctx, W * 0.55, H * 0.635, W / 900 * 0.72, '#7C8B96', false);
      bil(ctx, W * 0.75, H * 0.635, W / 900 * 0.72, '#5C6B76', false);
      bil(ctx, W * 0.95, H * 0.635, W / 900 * 0.72, '#8A9AA5', false);
      zebra(ctx, W * 0.10, W * 0.32, H * 0.67, H * 0.87);
      kotte(ctx, W * 0.70, H * 0.95, W / 900 * 0.66, 'tanker');
    } else if (sc === 'morker') {
      ctx.fillStyle = 'rgba(12,20,34,.55)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(247,224,138,.22)';
      ctx.beginPath(); ctx.moveTo(W * 0.78, H * 0.30); ctx.lineTo(W * 0.56, H * 0.95); ctx.lineTo(W * 1.0, H * 0.95); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6E6E6A'; ctx.fillRect(W * 0.78, H * 0.28, 7, H * 0.52);
      ctx.fillStyle = '#F7E08A'; ctx.beginPath(); ctx.arc(W * 0.785, H * 0.28, 9, 0, 7); ctx.fill();
      bil(ctx, W * 0.40, hy, W / 900 * 0.85, '#3E4A56', true);
      kotte(ctx, W * 0.16, H * 0.95, W / 900 * 0.7, 'tanker');
    } else if (sc === 'mobil') {
      bil(ctx, W * 0.78, hy, W / 900 * 0.95, '#D9534F', true);
      kotte(ctx, W * 0.30, H * 0.95, W / 900 * 0.78, 'tanker');
      ctx.fillStyle = '#2E2A26'; rr(ctx, W * 0.415, H * 0.70, W * 0.045, H * 0.11, 4); ctx.fill();
      ctx.fillStyle = '#9FD8F5'; rr(ctx, W * 0.419, H * 0.715, W * 0.037, H * 0.095, 3); ctx.fill();
      ctx.fillStyle = 'rgba(159,216,245,.35)';
      ctx.beginPath(); ctx.arc(W * 0.437, H * 0.76, H * 0.09, 0, 7); ctx.fill();
    } else if (sc === 'bil') {
      ctx.fillStyle = '#C9D4DA';
      rr(ctx, W * 0.18, H * 0.18, W * 0.64, H * 0.74, 24); ctx.fill();
      ctx.fillStyle = '#7C8B96';
      rr(ctx, W * 0.18, H * 0.18, W * 0.64, H * 0.14, 24); ctx.fill();
      ctx.fillStyle = '#E4EEF4';
      rr(ctx, W * 0.21, H * 0.36, W * 0.13, H * 0.22, 12); ctx.fill();
      rr(ctx, W * 0.66, H * 0.36, W * 0.13, H * 0.22, 12); ctx.fill();
      ctx.fillStyle = '#8A9AA5';
      rr(ctx, W * 0.37, H * 0.36, W * 0.26, H * 0.56, 20); ctx.fill();
      ctx.fillStyle = '#6E7E89';
      rr(ctx, W * 0.33, H * 0.80, W * 0.34, H * 0.12, 12); ctx.fill();
      kotte(ctx, W * 0.50, H * 0.78, W / 900 * 1.0, 'tanker');
      ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = 8; ctx.setLineDash([14, 9]);
      ctx.beginPath(); ctx.moveTo(W * 0.30, H * 0.36); ctx.lineTo(W * 0.62, H * 0.86); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#C4453C'; rr(ctx, W * 0.60, H * 0.83, W * 0.04, H * 0.06, 4); ctx.fill();
    } else if (sc === 'buss') {
      buss(ctx, W * 0.62, hy + H * 0.02, W / 900 * 0.95);
      kotte(ctx, W * 0.16, H * 0.95, W / 900 * 0.72, 'tanker');
      ctx.fillStyle = '#F2EEE4'; rr(ctx, W * 0.06, H * 0.56, W * 0.10, H * 0.04, 3); ctx.fill();
    } else if (sc === 'overgang-cykel') {
      zebra(ctx, W * 0.30, W * 0.66, H * 0.67, H * 0.87);
      cykel(ctx, W * 0.48, H * 0.80, W / 900 * 1.6);
      kotte(ctx, W * 0.16, H * 0.95, W / 900 * 0.66, 'tanker');
    } else if (sc === 'boll') {
      ctx.fillStyle = '#D9534F';
      ctx.beginPath(); ctx.arc(W * 0.62, H * 0.72, H * 0.055, 0, 7); ctx.fill();
      ctx.strokeStyle = '#FBF7EF'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W * 0.62, H * 0.72, H * 0.03, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(217,83,79,.5)'; ctx.lineWidth = 4; ctx.setLineDash([8, 10]);
      ctx.beginPath(); ctx.moveTo(W * 0.46, H * 0.92); ctx.quadraticCurveTo(W * 0.54, H * 0.78, W * 0.60, H * 0.73); ctx.stroke();
      ctx.setLineDash([]);
      kotte(ctx, W * 0.20, H * 0.95, W / 900 * 0.74, 'orolig');
    } else if (sc === 'musik') {
      bil(ctx, W * 0.80, hy - H * 0.10, W / 900 * 0.9, '#4A7FA8', true);
      kotte(ctx, W * 0.28, H * 0.95, W / 900 * 0.8, 'tanker');
      ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      var hx = W * 0.28, hyy = H * 0.95 - (W / 900) * 0.8 * 48;
      ctx.beginPath(); ctx.arc(hx, hyy, 26, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = '#2E2A26';
      ctx.beginPath(); ctx.arc(hx - 26, hyy, 7, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx + 26, hyy, 7, 0, 7); ctx.fill();
    }
  }

  /* ---------------- ikoner på brickorna ---------------- */
  function ritaIkon(c, typ, w, h) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    var s = Math.min(w / 190, h / 95);
    c.scale(s, s);
    c.lineCap = 'round'; c.lineJoin = 'round';

    function gubbe(x, färg, spring) {
      c.save(); c.translate(x, 6); c.strokeStyle = färg; c.fillStyle = färg; c.lineWidth = 5;
      c.beginPath(); c.arc(0, -26, 7, 0, 7); c.fill();
      c.beginPath(); c.moveTo(0, -19); c.lineTo(spring ? -3 : 0, 0);
      c.moveTo(0, 0); c.lineTo(spring ? -14 : -10, 18); c.moveTo(0, 0); c.lineTo(spring ? 12 : 10, 18);
      c.moveTo(0, -13); c.lineTo(spring ? 14 : 11, spring ? -2 : -4);
      c.moveTo(0, -13); c.lineTo(spring ? -14 : -11, spring ? -2 : -4);
      c.stroke(); c.restore();
    }
    function pil(riktning, färg) {
      c.save(); c.scale(riktning, 1);
      c.fillStyle = färg;
      rr(c, -44, -9, 56, 18, 6); c.fill();
      c.beginPath(); c.moveTo(12, -26); c.lineTo(48, 0); c.lineTo(12, 26); c.closePath(); c.fill();
      c.restore();
    }
    function huvud(hjälm) {
      c.fillStyle = '#F2C9A0'; c.beginPath(); c.arc(0, 4, 26, 0, 7); c.fill();
      c.fillStyle = '#2E2A26';
      c.beginPath(); c.arc(-9, 0, 3.4, 0, 7); c.fill();
      c.beginPath(); c.arc(9, 0, 3.4, 0, 7); c.fill();
      c.strokeStyle = '#2E2A26'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 8, 9, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      if (hjälm) {
        c.fillStyle = '#1F6FB2';
        c.beginPath(); c.arc(0, 0, 29, Math.PI, 0); c.fill();
        c.fillRect(-33, -2, 66, 7);
        c.fillStyle = '#17537f'; c.fillRect(-33, 3, 12, 4);
      } else {
        c.fillStyle = '#7E4B27';
        c.beginPath(); c.arc(0, -6, 26, Math.PI, 0); c.fill();
      }
    }

    if (typ === 'spring') gubbe(0, '#C4453C', true);
    else if (typ === 'stanna') {
      c.fillStyle = '#C4453C';
      rr(c, -18, -26, 36, 46, 12); c.fill();
      for (var i = 0; i < 4; i++) { c.fillRect(-18 + i * 9, -40 + Math.abs(i - 1.5) * 5, 8, 20); }
      c.fillStyle = '#E9A09B'; rr(c, -30, -8, 14, 26, 7); c.fill();
    } else if (typ === 'ga') { gubbe(-8, '#3E8E5A', false); c.fillStyle = '#3E8E5A'; c.beginPath(); c.arc(46, 0, 18, 0, 7); c.fill(); }
    else if (typ === 'vanta') { gubbe(-8, '#C4453C', false); c.strokeStyle = '#C4453C'; c.lineWidth = 6; c.beginPath(); c.arc(46, 0, 18, 0, 7); c.stroke(); c.beginPath(); c.moveTo(46, 0); c.lineTo(46, -11); c.moveTo(46, 0); c.lineTo(56, 4); c.stroke(); }
    else if (typ === 'vanster') pil(-1, '#3E8E5A');
    else if (typ === 'hoger') pil(1, '#C4453C');
    else if (typ === 'hjalme') huvud(true);
    else if (typ === 'huvud') huvud(false);
    else if (typ === 'reflex') reflexikon(c, 0, 0, 1);
    else if (typ === 'mork') { c.fillStyle = '#3A3A38'; c.beginPath(); c.arc(0, 4, 26, 0, 7); c.fill(); c.fillStyle = '#6E6E6A'; c.beginPath(); c.arc(-9, 0, 4, 0, 7); c.fill(); c.beginPath(); c.arc(9, 0, 4, 0, 7); c.fill(); }
    else if (typ === 'mobil') { c.fillStyle = '#2E2A26'; rr(c, -18, -32, 36, 64, 7); c.fill(); c.fillStyle = '#9FD8F5'; rr(c, -14, -27, 28, 50, 4); c.fill(); }
    else if (typ === 'vag') { c.fillStyle = '#8B8B88'; rr(c, -60, -22, 120, 44, 6); c.fill(); c.fillStyle = '#F2EEE4'; for (var j = 0; j < 3; j++) c.fillRect(-46 + j * 34, -3, 20, 6); }
    else if (typ === 'balte' || typ === 'losa') {
      // a car seat with a child in it, seen from the front
      c.fillStyle = '#7C8B96'; rr(c, -30, -40, 60, 70, 12); c.fill();
      c.fillStyle = '#5C6B76'; rr(c, -38, 14, 76, 20, 8); c.fill();
      c.fillStyle = '#F2C9A0'; c.beginPath(); c.arc(0, -20, 12, 0, 7); c.fill();
      c.fillStyle = '#1F6FB2'; rr(c, -16, -8, 32, 28, 8); c.fill();
      if (typ === 'balte') {
        c.strokeStyle = '#2E2A26'; c.lineWidth = 6;
        c.beginPath(); c.moveTo(-14, -8); c.lineTo(16, 20); c.moveTo(-16, 18); c.lineTo(16, 18); c.stroke();
        c.fillStyle = '#C4453C'; rr(c, 12, 12, 12, 12, 3); c.fill();
      } else {
        c.strokeStyle = '#2E2A26'; c.lineWidth = 6;
        c.beginPath(); c.moveTo(-34, -30); c.lineTo(-34, 10); c.stroke();
        c.fillStyle = '#B9BEC2'; rr(c, -40, 8, 12, 12, 3); c.fill();
      }
    }
    else if (typ === 'parkerad') { bil(c, -40, 8, 0.36, '#7C8B96', false); bil(c, 40, 8, 0.36, '#5C6B76', false); c.strokeStyle = '#C4453C'; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, -34); c.lineTo(-6, 34); c.stroke(); }
    else if (typ === 'overgang') { c.fillStyle = '#8B8B88'; rr(c, -62, -30, 124, 60, 8); c.fill(); c.fillStyle = '#F6F4EF'; for (var k = 0; k < 5; k++) c.fillRect(-52 + k * 22, -24, 12, 48); }
    else if (typ === 'bussfram') {
      // the bus from the front, a child walking out in front of it
      c.fillStyle = '#2E2A26'; rr(c, -30, 22, 12, 12, 3); c.fill(); rr(c, 18, 22, 12, 12, 3); c.fill();
      c.fillStyle = '#2F7FA8'; rr(c, -34, -36, 68, 62, 8); c.fill();
      c.fillStyle = '#DCEEF7'; rr(c, -26, -28, 52, 24, 4); c.fill();
      c.fillStyle = '#F7E08A'; c.beginPath(); c.arc(-22, 14, 5, 0, 7); c.fill(); c.beginPath(); c.arc(22, 14, 5, 0, 7); c.fill();
      gubbe(0, '#C4453C', true);
    }
    else if (typ === 'bussvanta') { c.fillStyle = '#2F7FA8'; rr(c, -56, -30, 72, 54, 8); c.fill(); c.fillStyle = '#DCEEF7'; rr(c, -48, -22, 56, 18, 4); c.fill(); c.fillStyle = '#2E2A26'; c.beginPath(); c.arc(-38, 24, 8, 0, 7); c.fill(); c.beginPath(); c.arc(-2, 24, 8, 0, 7); c.fill(); gubbe(46, '#3E8E5A', false); }
    else if (typ === 'cykla') { cykel(c, -14, 14, 1.0); gubbe(6, '#C4453C', false); }
    else if (typ === 'leda') { cykel(c, 16, 16, 0.95); gubbe(-34, '#3E8E5A', false); }
    else if (typ === 'boll') { c.fillStyle = '#D9534F'; c.beginPath(); c.arc(-24, 16, 20, 0, 7); c.fill(); gubbe(30, '#C4453C', true); }
    else if (typ === 'vuxen') { c.fillStyle = '#3E8E5A'; c.beginPath(); c.arc(-16, -26, 9, 0, 7); c.fill(); rr(c, -27, -16, 22, 40, 8); c.fill(); c.fillStyle = '#F2C9A0'; c.beginPath(); c.arc(22, -10, 8, 0, 7); c.fill(); c.fillStyle = '#1F6FB2'; rr(c, 12, -2, 20, 26, 7); c.fill(); }
    else if (typ === 'horlurar') { huvud(false); c.strokeStyle = '#2E2A26'; c.lineWidth = 6; c.beginPath(); c.arc(0, 4, 32, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.fillStyle = '#2E2A26'; c.beginPath(); c.arc(-32, 4, 9, 0, 7); c.fill(); c.beginPath(); c.arc(32, 4, 9, 0, 7); c.fill(); }
    else if (typ === 'utanhorlurar') { huvud(false); c.strokeStyle = '#3E8E5A'; c.lineWidth = 5; c.beginPath(); c.arc(38, 4, 10, -0.6, 0.6); c.stroke(); c.beginPath(); c.arc(38, 4, 18, -0.5, 0.5); c.stroke(); }
    else { c.fillStyle = '#C4453C'; c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fill(); }
    c.restore();
  }

  /* ---------------- spel ---------------- */
  function nivaLista(n) { return window.UPPGIFTER.filter(function (u) { return u.niva === n; }); }

  function ritaScenLogisk(item, W, H) {
    var sc = item.scen;
    var mörk = sc === 'morker';
    bas(ctx, W, H, { mörk: mörk });
    var hy = H * 0.70;
    var sk = W / 900;

    if (sc === 'overgang') {
      zebra(ctx, W * 0.30, W * 0.62, H * 0.67, H * 0.87);
      bil(ctx, W * 0.80, hy + H * 0.02, sk * 0.95, '#D9534F', true);
      kotte(ctx, W * 0.14, H * 0.95, sk * 0.72, 'tanker');
    } else if (sc === 'ljus') {
      zebra(ctx, W * 0.24, W * 0.56, H * 0.67, H * 0.87);
      ljusstolpe(ctx, W * 0.66, H * 0.69, false);
      kotte(ctx, W * 0.16, H * 0.95, sk * 0.72, 'tanker');
    } else if (sc === 'grus') {
      ctx.fillStyle = '#C9BFA8'; ctx.fillRect(0, H * 0.55, W * 0.16, H * 0.12);
      bil(ctx, W * 0.68, hy - H * 0.10, sk * 0.9, '#4A7FA8', true);
      bil(ctx, W * 0.86, hy + H * 0.05, sk * 0.85, '#D9A441', false);
      kotte(ctx, W * 0.10, H * 0.95, sk * 0.68, 'tanker');
      ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(W * 0.16, H * 0.94); ctx.lineTo(W * 0.30, H * 0.94); ctx.stroke();
      ctx.setLineDash([]);
    } else if (sc === 'cykel') {
      cykel(ctx, W * 0.68, H * 0.82, sk * 1.5);
      kotte(ctx, W * 0.26, H * 0.95, sk * 0.78, 'tanker');
      ctx.fillStyle = '#F2B01E';
      ctx.beginPath(); ctx.arc(W * 0.50, H * 0.30, H * 0.07, 0, 7); ctx.fill();
      ctx.fillStyle = '#7E4B27';
      ctx.beginPath(); ctx.arc(W * 0.50, H * 0.30, H * 0.05, Math.PI, 0); ctx.fill();
    } else if (sc === 'parkerad') {
      bil(ctx, W * 0.55, H * 0.635, sk * 0.72, '#7C8B96', false);
      bil(ctx, W * 0.75, H * 0.635, sk * 0.72, '#5C6B76', false);
      zebra(ctx, W * 0.10, W * 0.32, H * 0.67, H * 0.87);
      kotte(ctx, W * 0.92, H * 0.95, sk * 0.62, 'tanker');
    } else if (sc === 'morker') {
      ctx.fillStyle = 'rgba(12,20,34,.55)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(247,224,138,.20)';
      ctx.beginPath(); ctx.moveTo(W * 0.78, H * 0.30); ctx.lineTo(W * 0.56, H * 0.95); ctx.lineTo(W, H * 0.95); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6E6E6A'; ctx.fillRect(W * 0.78, H * 0.28, 7, H * 0.52);
      ctx.fillStyle = '#F7E08A'; ctx.beginPath(); ctx.arc(W * 0.785, H * 0.28, 9, 0, 7); ctx.fill();
      bil(ctx, W * 0.38, hy, sk * 0.85, '#3E4A56', true);
      kotte(ctx, W * 0.16, H * 0.95, sk * 0.7, 'tanker');
    } else if (sc === 'mobil') {
      bil(ctx, W * 0.78, hy, sk * 0.95, '#D9534F', true);
      kotte(ctx, W * 0.30, H * 0.95, sk * 0.78, 'tanker');
      ctx.fillStyle = '#2E2A26'; rr(ctx, W * 0.415, H * 0.70, W * 0.045, H * 0.11, 4); ctx.fill();
      ctx.fillStyle = '#9FD8F5'; rr(ctx, W * 0.419, H * 0.715, W * 0.037, H * 0.095, 3); ctx.fill();
      ctx.fillStyle = 'rgba(159,216,245,.30)';
      ctx.beginPath(); ctx.arc(W * 0.437, H * 0.76, H * 0.09, 0, 7); ctx.fill();
    } else if (sc === 'bil') {
      ctx.fillStyle = '#C9D4DA'; rr(ctx, W * 0.18, H * 0.16, W * 0.64, H * 0.76, 24); ctx.fill();
      ctx.fillStyle = '#7C8B96'; rr(ctx, W * 0.18, H * 0.16, W * 0.64, H * 0.14, 24); ctx.fill();
      kotte(ctx, W * 0.50, H * 0.80, sk * 1.0, 'tanker');
      ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = 8; ctx.setLineDash([14, 9]);
      ctx.beginPath(); ctx.moveTo(W * 0.30, H * 0.34); ctx.lineTo(W * 0.62, H * 0.88); ctx.stroke();
      ctx.setLineDash([]);
    } else if (sc === 'buss') {
      buss(ctx, W * 0.62, hy + H * 0.02, sk * 0.95);
      kotte(ctx, W * 0.16, H * 0.95, sk * 0.72, 'tanker');
    } else if (sc === 'overgang-cykel') {
      zebra(ctx, W * 0.30, W * 0.66, H * 0.67, H * 0.87);
      cykel(ctx, W * 0.48, H * 0.80, sk * 1.6);
      kotte(ctx, W * 0.14, H * 0.95, sk * 0.64, 'tanker');
    } else if (sc === 'boll') {
      ctx.fillStyle = '#D9534F';
      ctx.beginPath(); ctx.arc(W * 0.62, H * 0.72, H * 0.055, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(217,83,79,.5)'; ctx.lineWidth = 4; ctx.setLineDash([8, 10]);
      ctx.beginPath(); ctx.moveTo(W * 0.46, H * 0.92); ctx.quadraticCurveTo(W * 0.54, H * 0.78, W * 0.60, H * 0.73); ctx.stroke();
      ctx.setLineDash([]);
      kotte(ctx, W * 0.20, H * 0.95, sk * 0.74, 'orolig');
    } else if (sc === 'musik') {
      bil(ctx, W * 0.80, hy - H * 0.10, sk * 0.9, '#4A7FA8', true);
      kotte(ctx, W * 0.28, H * 0.95, sk * 0.8, 'tanker');
      var hx = W * 0.28, hyy = H * 0.95 - sk * 0.8 * 48;
      ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(hx, hyy, 26 * sk, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = '#2E2A26';
      ctx.beginPath(); ctx.arc(hx - 26 * sk, hyy, 7 * sk, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx + 26 * sk, hyy, 7 * sk, 0, 7); ctx.fill();
    }
  }

  function rita() {
    var box = document.getElementById('scen');
    var r = box.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(320, Math.round(r.width));
    var h = Math.max(150, Math.round(r.height));
    duk.width = Math.round(w * dpr);
    duk.height = Math.round(h * dpr);
    duk.style.width = w + 'px';
    duk.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var item = S.lista[S.idx];
    if (item) ritaScenLogisk(item, w, h);
  }

  function ritaPrickar() {
    prickar.innerHTML = '';
    S.lista.forEach(function (_, i) {
      var el = document.createElement('i');
      if (i < S.idx) el.className = 'klar';
      else if (i === S.idx) el.className = 'nu';
      prickar.appendChild(el);
    });
  }

  function visaUppgift() {
    var item = S.lista[S.idx];
    if (!item) return;
    S.fel = 0;
    S.lage = 'spel';
    fragText.textContent = item.fraga;
    svarText.textContent = '';
    svarText.className = '';
    stjarnText.textContent = S.stjarnor;
    nivaKnapp.textContent = 'Nivå ' + S.niva;
    valBox.innerHTML = '';

    var ordning = item.val.slice();
    // blanda så rätt svar inte alltid ligger först
    if (Math.random() < 0.5) ordning.reverse();

    ordning.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'valknapp';
      b.setAttribute('aria-label', v.ord);
      var cv = document.createElement('canvas');
      cv.width = 380; cv.height = 190;
      var c2 = cv.getContext('2d');
      ritaIkon(c2, v.ikon, 380, 190);
      var sp = document.createElement('span');
      sp.textContent = v.ord;
      b.appendChild(cv);
      b.appendChild(sp);
      b.addEventListener('click', function () { svara(b, v); });
      valBox.appendChild(b);
    });

    ritaPrickar();
    rita();
    tala(item.tal || item.fraga);
    spår('level', S.niva);
  }

  function svara(knapp, val) {
    if (S.lage !== 'spel') return;
    var item = S.lista[S.idx];
    if (val.ratt) {
      S.lage = 'svar';
      knapp.classList.add('ratt');
      S.stjarnor++;
      stjarnText.textContent = S.stjarnor;
      blip(880, 0.16, 'sine');
      setTimeout(function () { blip(1180, 0.2, 'sine'); }, 110);
      svarText.className = '';
      svarText.textContent = item.forklaring;
      tala(item.forklaring);
      spår('hint');
      setTimeout(nästa, 2200);
    } else {
      S.fel++;
      knapp.classList.add('fel', 'skaka');
      setTimeout(function () { knapp.classList.remove('skaka'); }, 400);
      svarText.className = 'fel';
      svarText.textContent = item.tips;
      tala(item.tips);
      blip(220, 0.22, 'triangle');
      spår('hint');
      if (S.fel >= 2) {
        Array.prototype.forEach.call(valBox.children, function (b, i) {
          if (b !== knapp) b.classList.add('puls');
        });
      }
    }
  }

  function nästa() {
    S.idx++;
    if (S.idx >= S.lista.length) { klarNiva(); return; }
    visaUppgift();
  }

  function klarNiva() {
    S.lage = 'ruta';
    var sista = S.niva >= 3;
    rutaText.textContent = sista ? 'Hela resan klar!' : 'Nivå ' + S.niva + ' klar!';
    rutaSiffra.textContent = '★ ' + S.stjarnor;
    ruta.hidden = false;
    blip(660, 0.14); setTimeout(function () { blip(880, 0.14); }, 140);
    setTimeout(function () { blip(1100, 0.24); }, 290);
    tala(sista ? 'Hela resan klar! Du kan trafiken.' : 'Nivå ' + S.niva + ' klar. ' + S.stjarnor + (S.stjarnor === 1 ? ' stjärna!' : ' stjärnor!'));
    spår('round_done', Math.round((S.stjarnor / S.lista.length) * 100));
    spår('level', S.niva);
    if (!sista) document.getElementById('rutaKnapp').dataset.nästa = '1';
    else delete document.getElementById('rutaKnapp').dataset.nästa;
  }

  function startaNiva(n) {
    S.niva = n;
    S.idx = 0;
    S.stjarnor = 0;
    S.lista = nivaLista(n);
    ruta.hidden = true;
    visaUppgift();
  }

  /* ---------------- start ---------------- */
  function starta() {
    startskarm.hidden = true;
    hud.hidden = false;
    spel.hidden = false;
    requestAnimationFrame(function () { startaNiva(1); });
    spår('round_start');
  }

  document.getElementById('spela').addEventListener('click', starta);
  document.getElementById('rutaKnapp').addEventListener('click', function () {
    if (this.dataset.nästa) startaNiva(S.niva + 1);
    else { startaNiva(1); }
  });
  nivaKnapp.addEventListener('click', function () {
    var n = S.niva >= 3 ? 1 : S.niva + 1;
    startaNiva(n);
  });
  document.getElementById('ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(S.ljud));
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      try { if (window.__rostStopp) window.__rostStopp(); } catch (e) {}
      try { window.__rostStopp && window.__rostStopp(); } catch (e) {}
      spår('sound_off');
    }
  });

  window.addEventListener('resize', function () { if (S.lista.length) rita(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { if (S.lista.length) rita(); }, 250); });

  // dev/test-hake
  window.__game = { S: S, starta: starta, startaNiva: startaNiva, svara: svara, nästa: nästa, rita: rita };
})();
