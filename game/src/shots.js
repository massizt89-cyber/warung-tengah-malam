// Warung Tengah Malam — shots.js
// Adegan deterministik untuk screenshot (?shot=start|play|rush|end).
// Dipakai juga oleh self-test untuk memverifikasi tiap layar.
'use strict';

function applyShot(world, name) {
  var seed = 1;
  if (name === 'start') {
    // Layar judul: shift belum jalan, order board terisi contoh.
    world.phase = 'title';
    world.timeLeft = WarungConfig.SHIFT_SECONDS;
    world.score = 0; world.coins = 0; world.streak = 0;
    world.served = 0; world.failed = 0; world.spawned = 0;
    world.orders = []; world.plate = []; world.readyDish = null;
    while (world.orders.length < WarungConfig.ACTIVE_ORDERS) spawnOrder(world);
    return;
  }
  if (name === 'play') {
    // Tengah main: 2 bahan sudah di piring, satu pesanan hampir habis sabarnya.
    startShift(world);
    addIngredient(world, 'noodle');
    addIngredient(world, 'chicken');
    world.timeLeft = 132;
    world.orders[0].patience = 6;
    world.score = 20; world.coins = 20; world.served = 2; world.streak = 2;
    return;
  }
  if (name === 'rush') {
    // Momen payoff (COVER): hidangan lengkap di piring, siap disajikan,
    // timer menipis, kombo x3, pesanan menumpuk.
    startShift(world);
    addIngredient(world, 'rice');
    addIngredient(world, 'egg');
    addIngredient(world, 'soy');
    world.timeLeft = 35;
    world.orders[0].patience = 9;
    world.orders[1].patience = 14;
    world.orders[2].patience = 21;
    world.score = 148; world.coins = 148; world.served = 9; world.streak = 5;
    return;
  }
  if (name === 'end') {
    // Layar akhir: shift selesai, ringkasan skor.
    startShift(world);
    world.timeLeft = 0;
    world.phase = 'end';
    world.score = 214; world.coins = 214; world.served = 11; world.failed = 1;
    world.bestStreak = 6; world.streak = 0;
    world.plate = []; world.readyDish = null;
    return;
  }
}
