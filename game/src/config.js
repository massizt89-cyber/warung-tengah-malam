// Warung Tengah Malam — config.js
// Satu-satunya tempat angka-angka game didefinisikan: bahan, hidangan,
// waktu shift, dan aturan streak. File lain hanya membaca dari sini.
'use strict';

var WarungConfig = (function () {
  // 9 bahan di counter, masing-masing satu mangkuk berwarna.
  var INGREDIENTS = [
    { id: 'rice',    name: 'Nasi',   short: 'NS', color: 0xf5f0dc, css: '#f5f0dc', emoji: '🍚' },
    { id: 'egg',     name: 'Telur',  short: 'TL', color: 0xffd23f, css: '#ffd23f', emoji: '🥚' },
    { id: 'soy',     name: 'Kecap',  short: 'KC', color: 0x5b3a1e, css: '#5b3a1e', emoji: '🧂' },
    { id: 'noodle',  name: 'Mie',    short: 'MI', color: 0xf2c14e, css: '#f2c14e', emoji: '🍜' },
    { id: 'chicken', name: 'Ayam',   short: 'AY', color: 0xe08e45, css: '#e08e45', emoji: '🍗' },
    { id: 'peanut',  name: 'Kacang', short: 'KG', color: 0xb0793a, css: '#b0793a', emoji: '🥜' },
    { id: 'tea',     name: 'Teh',    short: 'TH', color: 0x8b4513, css: '#c98a4b', emoji: '🍵' },
    { id: 'ice',     name: 'Es',     short: 'ES', color: 0xbfe8ff, css: '#bfe8ff', emoji: '🧊' },
    { id: 'sugar',   name: 'Gula',   short: 'GL', color: 0xffffff, css: '#ffffff', emoji: '🍬' },
  ];

  // 5 hidangan, masing-masing tepat 3 bahan. Tidak ada dua hidangan yang
  // memakai kombinasi sama, jadi satu piring hanya cocok ke satu pesanan.
  var DISHES = [
    { id: 'nasi-goreng', name: 'NASI GORENG', ingredients: ['rice', 'egg', 'soy'],     color: 0xd97b29, css: '#d97b29', emoji: '🍛', price: 10 },
    { id: 'mie-ayam',    name: 'MIE AYAM',    ingredients: ['noodle', 'chicken', 'egg'], color: 0xe8a33d, css: '#e8a33d', emoji: '🍜', price: 10 },
    { id: 'sate-ayam',   name: 'SATE AYAM',   ingredients: ['chicken', 'peanut', 'rice'], color: 0xc96a2b, css: '#c96a2b', emoji: '🍢', price: 10 },
    { id: 'es-teh',      name: 'ES TEH',      ingredients: ['tea', 'ice', 'sugar'],     color: 0x7fb069, css: '#7fb069', emoji: '🥤', price: 10 },
    { id: 'mie-goreng',  name: 'MIE GORENG',  ingredients: ['noodle', 'peanut', 'soy'],  color: 0xa8542a, css: '#a8542a', emoji: '🍝', price: 10 },
  ];

  // 3 pelanggan tetap warung — karakter bernama, bukan siluet anonim.
  var CUSTOMERS = [
    { name: 'Pak RT',   shirt: 0xc94f3d, hat: 'cap',  hatColor: 0x8a2f2f },
    { name: 'Mbak Sari', shirt: 0x2e8b8b, hat: 'cone', hatColor: 0xd9b36a },
    { name: 'Bang Jago', shirt: 0xe8a33d, hat: 'band', hatColor: 0xd93a2b },
  ];

  return {
    INGREDIENTS: INGREDIENTS,
    DISHES: DISHES,
    CUSTOMERS: CUSTOMERS,
    CHEF_NAME: 'Pendekar Wajan',
    SHIFT_SECONDS: 180,      // satu shift = 3 menit
    TOTAL_ORDERS: 12,        // 12 pesanan per shift
    ACTIVE_ORDERS: 3,        // 3 pesanan tampil bersamaan di order board
    PATIENCE_SECONDS: 30,    // tiap pesanan sabar ~30 detik
    BASE_PAY: 10,            // bayaran dasar per hidangan
    PATIENCE_BONUS_MAX: 10,  // bonus bila disajikan saat patience masih penuh
    STREAK_X2_AT: 3,         // streak >= 3 -> tips x2
    STREAK_X3_AT: 5,         // streak >= 5 -> tips x3
    BOWL_KEYS: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
  };
})();

// RNG deterministik (mulberry32) supaya shot screenshot bisa diulang.
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
