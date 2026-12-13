// Warung Tengah Malam — main.js
// Orkestrasi: loop render, HUD (order board, timer, skor, piring),
// layar title/play/end, bunyi synth, ?selftest=1 dan ?shot=.
'use strict';

(function () {
  window.__errors = [];
  window.addEventListener('error', function (ev) {
    window.__errors.push(String(ev.message || ev.error));
  });

  var params = new URLSearchParams(window.location.search);
  var SELFTEST = params.get('selftest') === '1';
  var SHOT = params.get('shot') || '';
  var SEED = parseInt(params.get('seed') || '1', 10) || 1;

  var world = createWorld(SEED);
  var canvas = document.getElementById('game-canvas');
  var renderer = createRenderer(canvas);
  var handles = buildScene();
  var clockT = 0;
  var lastTs = 0;

  // ---------- bunyi synth (WebAudio, tanpa file) ----------
  var audioCtx = null;
  function beep(freq, dur, type, gain) {
    try {
      if (SELFTEST || SHOT) return; // headless: diam
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* audio opsional */ }
  }
  function sfx(kind) {
    if (kind === 'add') beep(520, 0.07, 'triangle', 0.06);
    else if (kind === 'ready') { beep(660, 0.09, 'sine', 0.08); setTimeout(function () { beep(880, 0.12, 'sine', 0.08); }, 90); }
    else if (kind === 'serve') { beep(784, 0.1, 'sine', 0.09); setTimeout(function () { beep(1046, 0.16, 'sine', 0.09); }, 100); }
    else if (kind === 'wrong') beep(160, 0.18, 'sawtooth', 0.07);
  }

  // ---------- HUD ----------
  var el = {
    timer: document.getElementById('hud-timer'),
    score: document.getElementById('hud-score'),
    coins: document.getElementById('hud-coins'),
    streak: document.getElementById('hud-streak'),
    orders: document.getElementById('orders'),
    plateSlots: document.getElementById('plate-slots'),
    serveBtn: document.getElementById('serve-btn'),
    toast: document.getElementById('toast'),
    titleScreen: document.getElementById('title-screen'),
    endScreen: document.getElementById('end-screen'),
    endScore: document.getElementById('end-score'),
    endServed: document.getElementById('end-served'),
    endStreak: document.getElementById('end-streak'),
    bowlLabels: document.getElementById('bowl-labels'),
    charLabels: document.getElementById('char-labels'),
    payoffBanner: document.getElementById('payoff-banner'),
  };
  var labelDivs = {};
  WarungConfig.INGREDIENTS.forEach(function (ing) {
    var d = document.createElement('div');
    d.className = 'bowl-label';
    d.textContent = ing.emoji + ' ' + ing.name;
    el.bowlLabels.appendChild(d);
    labelDivs[ing.id] = d;
  });
  // Label karakter: koki + 3 pelanggan tetap.
  var charLabelDivs = {};
  var chefDiv = document.createElement('div');
  chefDiv.className = 'char-label chef';
  chefDiv.textContent = '👨‍🍳 ' + WarungConfig.CHEF_NAME;
  el.charLabels.appendChild(chefDiv);
  charLabelDivs.chef = chefDiv;
  WarungConfig.CUSTOMERS.forEach(function (c) {
    var cd = document.createElement('div');
    cd.className = 'char-label';
    cd.textContent = c.name;
    el.charLabels.appendChild(cd);
    charLabelDivs[c.name] = cd;
  });

  var toastTimer = null;
  function showToast(text, good) {
    el.toast.textContent = text;
    el.toast.className = 'show ' + (good ? 'good' : 'bad');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.className = ''; }, 2200);
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.ceil(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function renderOrders() {
    var html = '';
    world.orders.forEach(function (o) {
      var frac = Math.max(0, o.patience / o.maxPatience);
      var dots = o.dish.ingredients.map(function (id) {
        var ing = findIngredient(id);
        return '<span class="ing-dot" style="background:' + ing.css + '" title="' + ing.name + '">' + ing.emoji + '</span>';
      }).join('');
      var low = frac < 0.35 ? ' low' : '';
      html += '<div class="order-card' + low + '">' +
        '<div class="order-name">' + o.dish.emoji + ' ' + o.dish.name + '</div>' +
        '<div class="order-ings">' + dots + '</div>' +
        '<div class="patience"><div class="patience-fill' + low + '" style="width:' + Math.round(frac * 100) + '%"></div></div>' +
        '</div>';
    });
    el.orders.innerHTML = html;
  }

  function renderPlate() {
    var html = '';
    for (var i = 0; i < 3; i++) {
      var id = world.plate[i];
      if (id) {
        var ing = findIngredient(id);
        html += '<span class="plate-slot full" style="background:' + ing.css + '">' + ing.emoji + '</span>';
      } else {
        html += '<span class="plate-slot"></span>';
      }
    }
    el.plateSlots.innerHTML = html;
    el.serveBtn.className = world.readyDish ? 'serve-ready' : '';
    el.serveBtn.textContent = world.readyDish
      ? '🍽 SAJIKAN ' + world.readyDish.name + '!'
      : (world.plate.length > 0 ? 'PIRING: ' + world.plate.length + '/3 BAHAN' : 'PIRING KOSONG');
  }

  function renderHud() {
    el.timer.textContent = '⏱ ' + fmtTime(world.timeLeft);
    el.timer.className = world.timeLeft <= 30 ? 'low' : '';
    el.score.textContent = '⭐ ' + world.score;
    el.coins.textContent = '🪙 ' + world.coins;
    var mult = streakMultiplier(world);
    el.streak.textContent = world.streak > 0 ? '🔥 KOMBO x' + mult + ' (' + world.streak + ')' : '🔥 —';
    el.streak.className = mult >= 3 ? 'hot' : (mult >= 2 ? 'warm' : '');
    renderOrders();
    renderPlate();
    // Spanduk payoff: muncul saat hidangan lengkap di piring.
    if (world.readyDish) {
      var mult2 = streakMultiplier(world);
      el.payoffBanner.textContent = '🔥 ' + world.readyDish.name + ' SIAP!' +
        (world.streak > 0 ? ' — KOMBO x' + mult2 + ' (' + world.streak + ')' : '');
      el.payoffBanner.style.display = 'block';
    } else {
      el.payoffBanner.style.display = 'none';
    }
    el.titleScreen.style.display = world.phase === 'title' ? 'flex' : 'none';
    el.endScreen.style.display = world.phase === 'end' ? 'flex' : 'none';
    if (world.phase === 'end') {
      el.endScore.textContent = world.score;
      el.endServed.textContent = world.served + ' / ' + WarungConfig.TOTAL_ORDERS;
      el.endStreak.textContent = 'x' + world.bestStreak;
    }
  }

  function updateBowlLabels() {
    var w = canvas.clientWidth || 1280;
    var h = canvas.clientHeight || 800;
    var v = new THREE.Vector3();
    WarungConfig.INGREDIENTS.forEach(function (ing) {
      var g = handles.bowls[ing.id];
      if (!g) return;
      v.setFromMatrixPosition(g.matrixWorld);
      v.project(handles.camera);
      var x = (v.x * 0.5 + 0.5) * w;
      var y = (-v.y * 0.5 + 0.5) * h;
      var d = labelDivs[ing.id];
      d.style.transform = 'translate(-50%, 0) translate(' + x.toFixed(0) + 'px,' + (y + 26).toFixed(0) + 'px)';
    });
    // Label karakter di atas kepala koki + pelanggan.
    function placeLabel(obj, yOff, div) {
      v.setFromMatrixPosition(obj.matrixWorld);
      v.project(handles.camera);
      var x = (v.x * 0.5 + 0.5) * w;
      var y = (-v.y * 0.5 + 0.5) * h;
      div.style.transform = 'translate(-50%, 0) translate(' + x.toFixed(0) + 'px,' + (y + yOff).toFixed(0) + 'px)';
    }
    placeLabel(handles.cookHead, -48, charLabelDivs.chef);
    handles.customers.forEach(function (c) {
      placeLabel(c.userData.head, -56, charLabelDivs[c.userData.name]);
    });
  }

  // ---------- aksi ----------
  function onIngredient(id) {
    var r = addIngredient(world, id);
    if (r.ok) sfx(r.reason === 'dish-ready' ? 'ready' : 'add');
    else if (r.reason === 'wrong-recipe') { sfx('wrong'); showToast(world.lastEvent.text, false); }
    renderHud();
  }
  function onServe() {
    var r = servePlate(world);
    if (r.ok) { sfx('serve'); showToast(world.lastEvent.text, true); }
    else if (r.reason === 'not-ready') showToast('Piring belum lengkap — 3 bahan dulu!', false);
    renderHud();
  }
  function onStart() {
    startShift(world);
    showToast('Shift dimulai! Sajikan 12 pesanan sebelum tutup.', true);
    renderHud();
  }

  bindInput(canvas, handles, world, { onIngredient: onIngredient, onServe: onServe, onStart: onStart });
  el.serveBtn.addEventListener('click', function () {
    if (world.phase === 'play') onServe();
  });

  // ---------- loop ----------
  function frame(ts) {
    var dt = Math.min(0.1, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    clockT += dt;
    if (world.phase === 'play') worldTick(world, dt);
    updateScene(handles, world, clockT, dt);
    renderer.render(handles.scene, handles.camera);
    updateBowlLabels();
    if (world.phase === 'play' || world.phase === 'end') renderHud();
    requestAnimationFrame(frame);
  }

  function resize() {
    resizeRenderer(renderer, canvas);
    handles.camera.aspect = (canvas.clientWidth || 1280) / (canvas.clientHeight || 800);
    handles.camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- shot & selftest ----------
  if (SHOT) {
    applyShot(world, SHOT);
    renderHud();
    // Bakar beberapa frame agar uap/lampion settle sebelum screenshot.
    for (var f = 0; f < 5; f++) {
      updateScene(handles, world, clockT + f * 0.05, 0.05);
      renderer.render(handles.scene, handles.camera);
    }
    updateBowlLabels();
    document.title = 'SHOT ' + SHOT;
  } else if (SELFTEST) {
    var result = runSelfTest();
    var div = document.createElement('div');
    div.id = 'selftest-result';
    div.textContent = JSON.stringify(result);
    document.body.appendChild(div);
    document.title = 'SELFTEST ' + (result.pass ? 'PASS' : 'FAIL');
  } else {
    applyShot(world, 'start');
    renderHud();
  }
  requestAnimationFrame(frame);

  // Simulasi sinkron: sajikan 3 pesanan dengan bahan benar, lalu habiskan timer.
  function runSelfTest() {
    var res = { pass: false, served: 0, score: 0, over: false, errors: window.__errors };
    try {
      startShift(world);
      var guard = 0;
      while (world.served < 3 && guard++ < 200) {
        var order = world.orders[0];
        if (!order) break;
        order.dish.ingredients.forEach(function (id) { addIngredient(world, id); });
        var r = servePlate(world);
        if (!r.ok) return Object.assign(res, { failAt: 'serve', reason: r.reason });
        worldTick(world, 0.5);
      }
      res.served = world.served;
      res.score = world.score;
      while (world.phase === 'play') worldTick(world, 5);
      res.over = world.phase === 'end';
      res.pass = res.served >= 3 && res.score > 0 && res.over && window.__errors.length === 0;
    } catch (e) {
      res.exception = String(e && e.message || e);
    }
    return res;
  }

  window.__warung = { world: world, startShift: startShift, addIngredient: addIngredient, servePlate: servePlate };
})();
