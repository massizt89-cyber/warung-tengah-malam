// Warung Tengah Malam — world.js
// Logika murni, tanpa DOM dan tanpa three.js: state shift, pesanan,
// piring, skor, streak. Bisa diuji sinkron lewat ?selftest=1.
'use strict';

function findIngredient(id) {
  for (var i = 0; i < WarungConfig.INGREDIENTS.length; i++) {
    if (WarungConfig.INGREDIENTS[i].id === id) return WarungConfig.INGREDIENTS[i];
  }
  return null;
}

function findDish(id) {
  for (var i = 0; i < WarungConfig.DISHES.length; i++) {
    if (WarungConfig.DISHES[i].id === id) return WarungConfig.DISHES[i];
  }
  return null;
}

// Hidangan yang cocok dengan tepat 3 bahan di piring (urutan bebas).
function dishForPlate(plate) {
  if (plate.length !== 3) return null;
  for (var d = 0; d < WarungConfig.DISHES.length; d++) {
    var dish = WarungConfig.DISHES[d];
    var ok = true;
    for (var k = 0; k < 3; k++) {
      if (plate.indexOf(dish.ingredients[k]) === -1) { ok = false; break; }
    }
    if (ok) return dish;
  }
  return null;
}

function createWorld(seed) {
  var rng = mulberry32(seed || 1);
  var w = {
    seed: seed || 1,
    rng: rng,
    phase: 'title', // title | play | end
    timeLeft: WarungConfig.SHIFT_SECONDS,
    score: 0,
    coins: 0,
    streak: 0,
    bestStreak: 0,
    served: 0,
    failed: 0,
    spawned: 0,
    orders: [],   // {dish, patience, maxPatience, id}
    plate: [],    // ingredient id, maks 3
    readyDish: null, // dish yang sudah lengkap di piring
    lastEvent: null, // {kind:'serve'|'wrong'|'fail'|'streak', text, points}
    elapsed: 0,
  };
  return w;
}

function spawnOrder(w) {
  if (w.spawned >= WarungConfig.TOTAL_ORDERS) return false;
  var dish = WarungConfig.DISHES[Math.floor(w.rng() * WarungConfig.DISHES.length)];
  w.orders.push({
    id: w.spawned + 1,
    dish: dish,
    patience: WarungConfig.PATIENCE_SECONDS,
    maxPatience: WarungConfig.PATIENCE_SECONDS,
  });
  w.spawned++;
  return true;
}

function startShift(w) {
  w.phase = 'play';
  w.timeLeft = WarungConfig.SHIFT_SECONDS;
  w.score = 0; w.coins = 0; w.streak = 0; w.bestStreak = 0;
  w.served = 0; w.failed = 0; w.spawned = 0;
  w.orders = []; w.plate = []; w.readyDish = null; w.lastEvent = null;
  w.elapsed = 0;
  while (w.orders.length < WarungConfig.ACTIVE_ORDERS) spawnOrder(w);
}

function streakMultiplier(w) {
  if (w.streak >= WarungConfig.STREAK_X3_AT) return 3;
  if (w.streak >= WarungConfig.STREAK_X2_AT) return 2;
  return 1;
}

// Klik mangkuk (atau tombol 1-9). Return {ok, reason}.
function addIngredient(w, id) {
  if (w.phase !== 'play') return { ok: false, reason: 'not-playing' };
  if (w.plate.length >= 3) return { ok: false, reason: 'plate-full' };
  if (!findIngredient(id)) return { ok: false, reason: 'unknown' };
  w.plate.push(id);
  if (w.plate.length === 3) {
    var dish = dishForPlate(w.plate);
    if (dish) {
      w.readyDish = dish;
      w.lastEvent = { kind: 'ready', text: dish.name + ' SIAP! Klik piring untuk sajikan.', points: 0 };
      return { ok: true, reason: 'dish-ready', dish: dish };
    }
    // 3 bahan tapi bukan resep mana pun: piring dibuang, kombo putus.
    w.plate = [];
    w.readyDish = null;
    w.streak = 0;
    w.lastEvent = { kind: 'wrong', text: 'Bukan resep! Piring dibuang, kombo putus.', points: 0 };
    return { ok: false, reason: 'wrong-recipe' };
  }
  return { ok: true, reason: 'added' };
}

// Sajikan piring yang sudah lengkap. Return {ok, served, points}.
function servePlate(w) {
  if (w.phase !== 'play') return { ok: false, reason: 'not-playing' };
  if (!w.readyDish) return { ok: false, reason: 'not-ready' };
  var dish = w.readyDish;
  var idx = -1;
  for (var i = 0; i < w.orders.length; i++) {
    if (w.orders[i].dish.id === dish.id) { idx = i; break; }
  }
  if (idx === -1) return { ok: false, reason: 'no-order' };
  var order = w.orders[idx];
  var patienceFrac = order.patience / order.maxPatience;
  var bonus = Math.round(WarungConfig.PATIENCE_BONUS_MAX * patienceFrac);
  w.streak++;
  if (w.streak > w.bestStreak) w.bestStreak = w.streak;
  var mult = streakMultiplier(w);
  var points = (WarungConfig.BASE_PAY + bonus) * mult;
  w.score += points;
  w.coins += points;
  w.served++;
  w.orders.splice(idx, 1);
  w.plate = [];
  w.readyDish = null;
  w.lastEvent = {
    kind: 'serve',
    text: dish.name + ' tersaji! +' + points + (mult > 1 ? ' (kombo x' + mult + ')' : ''),
    points: points,
  };
  spawnOrder(w);
  return { ok: true, served: dish, points: points };
}

function worldTick(w, dt) {
  if (w.phase !== 'play') return;
  w.elapsed += dt;
  w.timeLeft -= dt;
  if (w.timeLeft <= 0) {
    w.timeLeft = 0;
    w.phase = 'end';
    return;
  }
  for (var i = w.orders.length - 1; i >= 0; i--) {
    var o = w.orders[i];
    o.patience -= dt;
    if (o.patience <= 0) {
      // Pesanan kabur: kombo putus, pesanan baru masuk.
      w.orders.splice(i, 1);
      w.failed++;
      w.streak = 0;
      w.lastEvent = { kind: 'fail', text: 'Pelanggan ' + o.dish.name + ' kabur! Kombo putus.', points: 0 };
      spawnOrder(w);
    }
  }
  if (w.served + w.failed >= WarungConfig.TOTAL_ORDERS && w.orders.length === 0) {
    w.phase = 'end';
  }
}
