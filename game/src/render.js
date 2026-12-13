// Warung Tengah Malam — render.js (RE-SKIN v2, 25 Nov 12:50 WIB)
// Scene three.js r149: pasar malam yang PADAT dan HANGAT.
// ATM dari top-5 best-game-01: background = dunia (langit gradasi + bulan +
// skyline berlampu + jalanan), cahaya hangat vs latar dingin, tiap piksel
// punya tekstur, momen payoff di tengah.
// Elemen khas (KEMBANGKAN): API WAJAN — api + bara beterbangan + uap tebal
// sebagai pusat perhatian, lampion bergoyang, dan 3 pelanggan siluet yang
// menunggu di latar. Mekanik TIDAK diubah: file ini hanya visual.
'use strict';

function createRenderer(canvas) {
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  return renderer;
}

// ---------- util: tekstur kanvas ----------
function canvasTexture(w, h, draw) {
  var c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  var t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  return t;
}

function glowTexture() {
  return canvasTexture(128, 128, function (g) {
    var grad = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,190,90,1)');
    grad.addColorStop(0.35, 'rgba(255,140,50,0.55)');
    grad.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  });
}

var GLOW_TEX = null;

function makeGlowSprite(color, scale, opacity) {
  var m = new THREE.SpriteMaterial({
    map: GLOW_TEX, color: color, transparent: true, opacity: opacity,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  var s = new THREE.Sprite(m);
  s.scale.set(scale, scale, 1);
  return s;
}

// ---------- isi mangkuk bertekstur (bukan cakram polos) ----------
function buildFood(ing) {
  var g = new THREE.Group();
  var mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 8),
    new THREE.MeshLambertMaterial({ color: ing.color })
  );
  mound.scale.set(1.18, 0.62, 1.18);
  mound.position.y = 0.12;
  g.add(mound);
  function bit(geo, mat, x, y, z) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  var small = new THREE.BoxGeometry(0.07, 0.05, 0.07);
  var dot = new THREE.SphereGeometry(0.055, 8, 6);
  var white = new THREE.MeshLambertMaterial({ color: 0xffffff });
  var green = new THREE.MeshLambertMaterial({ color: 0x4d9b4d });
  var brown = new THREE.MeshLambertMaterial({ color: 0x8a5a2e });
  var yellow = new THREE.MeshLambertMaterial({ color: 0xffd23f });
  var orange = new THREE.MeshLambertMaterial({ color: 0xe08e45 });
  var red = new THREE.MeshLambertMaterial({ color: 0xd93a2b });
  var blue = new THREE.MeshLambertMaterial({ color: 0x9fd4ff });
  var rng = mulberry32(ing.id.length * 31 + 7);
  switch (ing.id) {
    case 'rice': // butir nasi tersebar
      for (var i = 0; i < 6; i++) bit(small, white, (rng() - 0.5) * 0.4, 0.2, (rng() - 0.5) * 0.4);
      break;
    case 'egg': { // kuning telur utuh
      var yolk = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8),
        new THREE.MeshLambertMaterial({ color: 0xff9d00 }));
      yolk.scale.y = 0.6; yolk.position.y = 0.22; g.add(yolk);
      break;
    }
    case 'soy': { // kecap mengkilap
      var gloss = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16),
        new THREE.MeshPhongMaterial({ color: 0x2e1a08, shininess: 90 }));
      gloss.position.y = 0.2; g.add(gloss);
      break;
    }
    case 'noodle': { // gulungan mie + daun bawang
      var swirl = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16),
        new THREE.MeshLambertMaterial({ color: 0xf2c14e }));
      swirl.rotation.x = Math.PI / 2; swirl.position.y = 0.2; g.add(swirl);
      bit(small, green, 0.12, 0.24, -0.08);
      bit(small, green, -0.1, 0.24, 0.12);
      break;
    }
    case 'chicken': // potongan ayam
      bit(new THREE.BoxGeometry(0.12, 0.09, 0.12), orange, 0.1, 0.2, 0.05);
      bit(new THREE.BoxGeometry(0.1, 0.08, 0.1), orange, -0.12, 0.2, -0.06);
      bit(new THREE.BoxGeometry(0.09, 0.07, 0.09), brown, 0, 0.22, 0.14);
      break;
    case 'peanut': // kacang bulat
      for (var j = 0; j < 4; j++) bit(dot, brown, (rng() - 0.5) * 0.36, 0.2, (rng() - 0.5) * 0.36);
      break;
    case 'tea': { // teh mengkilap + daun
      var tea = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16),
        new THREE.MeshPhongMaterial({ color: 0x6b3a12, shininess: 80 }));
      tea.position.y = 0.2; g.add(tea);
      bit(small, green, 0.1, 0.23, 0.05);
      break;
    }
    case 'ice': // kubus es
      bit(new THREE.BoxGeometry(0.11, 0.11, 0.11), blue, 0.1, 0.22, 0);
      bit(new THREE.BoxGeometry(0.09, 0.09, 0.09), blue, -0.1, 0.21, 0.08);
      break;
    case 'sugar': // kristal gula
      for (var k = 0; k < 5; k++) bit(small, white, (rng() - 0.5) * 0.38, 0.2, (rng() - 0.5) * 0.38);
      break;
    default:
      bit(dot, red, 0, 0.22, 0);
  }
  return g;
}

function buildScene() {
  GLOW_TEX = glowTexture();
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14102a);
  scene.fog = new THREE.Fog(0x14102a, 20, 42);

  var camera = new THREE.PerspectiveCamera(46, 1280 / 800, 0.1, 100);
  camera.position.set(0, 7.6, 11.5);
  camera.lookAt(0, 1.0, 0);

  // ---------- cahaya: hangat vs dingin ----------
  scene.add(new THREE.AmbientLight(0xffe6c0, 0.55));
  var moon = new THREE.DirectionalLight(0x9db8ff, 0.5);
  moon.position.set(-6, 10, 4);
  scene.add(moon);
  var warm = new THREE.PointLight(0xffb347, 1.1, 16);
  warm.position.set(0, 4.2, 2.5);
  scene.add(warm);
  var fireLight = new THREE.PointLight(0xff7b24, 1.4, 9);
  fireLight.position.set(-3.6, 2.2, -0.45);
  scene.add(fireLight);
  var frontWarm = new THREE.PointLight(0xffc27a, 0.55, 12);
  frontWarm.position.set(0, 3.0, 6.0);
  scene.add(frontWarm);

  // ---------- langit: kubah gradasi + bulan + bintang ----------
  var skyTex = canvasTexture(64, 512, function (g, w, h) {
    var grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#0a0d24');
    grad.addColorStop(0.45, '#1b1740');
    grad.addColorStop(0.72, '#4a2a52');
    grad.addColorStop(0.88, '#8a4a2e');
    grad.addColorStop(1.0, '#c97b35');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  var sky = new THREE.Mesh(
    new THREE.SphereGeometry(46, 20, 14),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(sky);

  var moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.6, 24),
    new THREE.MeshBasicMaterial({ color: 0xffeec2, fog: false })
  );
  moonDisc.position.set(8.0, 8.6, -20);
  moonDisc.lookAt(camera.position);
  scene.add(moonDisc);
  var moonHalo = makeGlowSprite(0xffe9a8, 7, 0.5);
  moonHalo.position.set(8.0, 8.6, -19.5);
  scene.add(moonHalo);

  var starGeo = new THREE.BufferGeometry();
  var starPos = [];
  var srng = mulberry32(99);
  for (var s = 0; s < 320; s++) {
    starPos.push((srng() - 0.5) * 70, 7 + srng() * 20, -10 - srng() * 24);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, fog: false })));

  // ---------- skyline: gedung gelap + jendela hangat ----------
  var skylineTex = canvasTexture(1024, 128, function (g, w, h) {
    g.clearRect(0, 0, w, h);
    var brng = mulberry32(42);
    var x = 0;
    while (x < w) {
      var bw = 40 + brng() * 70;
      var bh = 40 + brng() * 80;
      g.fillStyle = '#0b0e22';
      g.fillRect(x, h - bh, bw, bh);
      for (var wy = h - bh + 8; wy < h - 8; wy += 14) {
        for (var wx = x + 6; wx < x + bw - 6; wx += 13) {
          if (brng() < 0.45) {
            g.fillStyle = brng() < 0.7 ? '#ffb347' : '#ffd98a';
            g.fillRect(wx, wy, 5, 7);
          }
        }
      }
      x += bw + 4;
    }
  });
  var skyline = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 8),
    new THREE.MeshBasicMaterial({ map: skylineTex, transparent: true, fog: false })
  );
  skyline.position.set(0, 4.0, -19);
  scene.add(skyline);

  // ---------- jalanan: tanah bertekstur batu + genangan cahaya ----------
  var groundTex = canvasTexture(512, 512, function (g, w, h) {
    g.fillStyle = '#241a12';
    g.fillRect(0, 0, w, h);
    var grng = mulberry32(5);
    for (var y = 0; y < 16; y++) {
      for (var x = 0; x < 16; x++) {
        var v = 26 + grng() * 22;
        g.fillStyle = 'rgb(' + (v + 14 | 0) + ',' + (v | 0) + ',' + (v * 0.62 | 0) + ')';
        var ox = (y % 2) * 16;
        g.fillRect(x * 32 + ox - 16, y * 32, 29, 29);
      }
    }
  });
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
  groundTex.repeat.set(4, 4);
  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshLambertMaterial({ map: groundTex })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  // Genangan cahaya hangat di jalan (cakram datar, bukan sprite).
  [[-3.6, 3.2, 4.5], [0, 2.6, 5.5], [3.4, 3.2, 4.5]].forEach(function (p) {
    var pool = new THREE.Mesh(
      new THREE.CircleGeometry(p[2] / 2, 24),
      new THREE.MeshBasicMaterial({
        map: GLOW_TEX, color: 0xff9a3c, transparent: true, opacity: 0.16,
        depthWrite: false, blending: THREE.AdditiveBlending,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(p[0], 0.06, p[1]);
    scene.add(pool);
  });

  // ---------- pelanggan BERWARNA di latar (karakter, bukan siluet gelap) ----------
  // Tiga pelanggan tetap BER NAMA, berdiri dekat counter supaya wajah
  // terbaca; saat hidangan siap mereka bersorak (lengan terangkat).
  var customers = [];
  var customerStyles = WarungConfig.CUSTOMERS;
  [[-5.6, -4.6, 3.6], [-1.2, -5.0, 4.1], [6.2, -4.6, 3.4]].forEach(function (c, ci) {
    var st = customerStyles[ci];
    var grp = new THREE.Group();
    grp.scale.setScalar(1.15);
    var shirt = new THREE.MeshLambertMaterial({ color: st.shirt });
    var skin = new THREE.MeshLambertMaterial({ color: 0xf2c184 });
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 2.4, 10), shirt);
    body.position.y = 1.5;
    grp.add(body);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), skin);
    head.position.y = 3.05;
    grp.add(head);
    if (st.hat === 'cap') {
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.16, 12),
        new THREE.MeshLambertMaterial({ color: st.hatColor }));
      cap.position.y = 3.38;
      grp.add(cap);
      var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.05, 12),
        new THREE.MeshLambertMaterial({ color: st.hatColor }));
      brim.scale.set(1.15, 1, 1.15);
      brim.position.set(0, 3.32, 0.3);
      grp.add(brim);
    } else if (st.hat === 'cone') {
      var cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.5, 12),
        new THREE.MeshLambertMaterial({ color: st.hatColor }));
      cone.position.y = 3.35;
      grp.add(cone);
    } else {
      var band = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 8, 16),
        new THREE.MeshLambertMaterial({ color: st.hatColor }));
      band.rotation.x = Math.PI / 2;
      band.position.y = 3.18;
      grp.add(band);
    }
    // Mata (dua titik gelap) + senyum supaya terbaca sebagai wajah gembira.
    var eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
    [-0.15, 0.15].forEach(function (ex) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), eyeMat);
      eye.position.set(ex, 3.1, 0.38);
      grp.add(eye);
    });
    var smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.022, 6, 12, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x5b2a18 })
    );
    smile.position.set(0, 2.95, 0.42);
    smile.rotation.z = Math.PI;
    grp.add(smile);
    // Lengan di pivot bahu supaya bisa terangkat saat bersorak.
    var armPivots = [];
    [-0.62, 0.62].forEach(function (ax) {
      var pivot = new THREE.Group();
      pivot.position.set(ax, 2.25, 0.1);
      var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.1, 8),
        new THREE.MeshLambertMaterial({ color: st.shirt }));
      arm.position.y = -0.5;
      pivot.add(arm);
      pivot.rotation.z = ax < 0 ? 0.15 : -0.15;
      grp.add(pivot);
      armPivots.push(pivot);
    });
    // Rim hangat dari belakang (backlit).
    var rim = makeGlowSprite(0xffb347, 2.6, 0.3);
    rim.position.set(0, 1.9, -0.35);
    grp.add(rim);
    grp.position.set(c[0], 0, c[1]);
    grp.userData.phase = ci * 2.1;
    grp.userData.name = st.name;
    grp.userData.head = head;
    grp.userData.armPivots = armPivots;
    grp.userData.cheer = 0;
    scene.add(grp);
    customers.push(grp);
  });

  // ---------- counter kayu bertekstur + spanduk ----------
  var woodTex = canvasTexture(256, 256, function (g, w, h) {
    g.fillStyle = '#7a4a22';
    g.fillRect(0, 0, w, h);
    for (var y = 0; y < 4; y++) {
      g.fillStyle = y % 2 ? '#83521f' : '#74451e';
      g.fillRect(0, y * 64, w, 64);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(0, y * 64, w, 3);
      var wrng = mulberry32(y + 3);
      g.strokeStyle = 'rgba(60,30,8,0.5)';
      for (var i = 0; i < 8; i++) {
        g.beginPath();
        var yy = y * 64 + 8 + wrng() * 48;
        g.moveTo(0, yy);
        g.bezierCurveTo(80, yy + 4, 170, yy - 4, w, yy);
        g.stroke();
      }
    }
  });
  var wood = new THREE.MeshLambertMaterial({ map: woodTex });
  var woodTop = new THREE.MeshLambertMaterial({ color: 0xb07a45 });
  var counter = new THREE.Mesh(new THREE.BoxGeometry(11, 1.0, 3.4), wood);
  counter.position.set(0, 0.5, 0);
  scene.add(counter);
  var counterTop = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 3.8), woodTop);
  counterTop.position.set(0, 1.06, 0);
  scene.add(counterTop);
  // Spanduk merah di depan counter.
  var bannerTex = canvasTexture(512, 64, function (g, w, h) {
    g.fillStyle = '#a02318';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c98a2b';
    g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4);
    g.fillStyle = '#ffd98a';
    g.font = 'bold 34px Trebuchet MS, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('★ WARUNG TENGAH MALAM ★', w / 2, h / 2 + 1);
  });
  var banner = new THREE.Mesh(
    new THREE.PlaneGeometry(10.6, 0.85),
    new THREE.MeshLambertMaterial({ map: bannerTex })
  );
  banner.position.set(0, 0.52, 1.73);
  scene.add(banner);

  // Atap warung + tiang.
  var roof = new THREE.Mesh(
    new THREE.ConeGeometry(8.4, 2.2, 4),
    new THREE.MeshLambertMaterial({ color: 0x8a2f2f })
  );
  roof.position.set(0, 7.6, -0.6);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.62);
  scene.add(roof);
  var postMat = new THREE.MeshLambertMaterial({ color: 0x5d3a1e });
  [-5.2, 5.2].forEach(function (x) {
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.4, 8), postMat);
    post.position.set(x, 3.8, -1.2);
    scene.add(post);
  });

  // ---------- lampion bergoyang + halo + tali lampu ----------
  var lanterns = [];
  [-3.4, 0, 3.4].forEach(function (x, i) {
    var pivot = new THREE.Group();
    pivot.position.set(x, 6.35, 0.6);
    var cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.1, 4),
      new THREE.MeshBasicMaterial({ color: 0x333333 })
    );
    cord.position.y = -0.55;
    pivot.add(cord);
    var lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xff7b24 })
    );
    lamp.position.y = -1.25;
    pivot.add(lamp);
    // v4: halo diperkecil/diredupkan — di v3 halo aditif membuat lampion
    // terbaca sebagai balon putih, bukan lampu oranye hangat.
    var halo = makeGlowSprite(0xff9a3c, 1.35, 0.35);
    halo.position.y = -1.25;
    pivot.add(halo);
    pivot.userData.phase = i * 2.1;
    scene.add(pivot);
    lanterns.push(pivot);
  });
  // Tali lampu kecil melintang di depan atap.
  var bulbGeo = new THREE.SphereGeometry(0.09, 8, 6);
  var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc95e });
  var stringLights = new THREE.Group();
  for (var b = 0; b < 11; b++) {
    var bx = -5 + b * 1.0;
    var by = 6.2 + 0.3 * Math.pow(bx / 5, 2);
    var bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(bx, by, 2.4);
    stringLights.add(bulb);
    var bh = makeGlowSprite(0xffc95e, 0.45, 0.32);
    bh.position.set(bx, by, 2.4);
    stringLights.add(bh);
  }
  scene.add(stringLights);

  // ---------- 9 mangkuk bertekstur ----------
  var bowls = {};
  var bowlGeo = new THREE.CylinderGeometry(0.42, 0.3, 0.3, 16);
  var rimGeo = new THREE.TorusGeometry(0.42, 0.045, 8, 20);
  var bowlMat = new THREE.MeshLambertMaterial({ color: 0x9c5a33 });
  WarungConfig.INGREDIENTS.forEach(function (ing, i) {
    var x = -4 + i * 1.0;
    var group = new THREE.Group();
    var bowl = new THREE.Mesh(bowlGeo, bowlMat);
    bowl.position.y = 0.15;
    group.add(bowl);
    var rim = new THREE.Mesh(rimGeo, new THREE.MeshLambertMaterial({ color: ing.color }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.3;
    group.add(rim);
    var food = buildFood(ing);
    food.position.y = 0.16;
    group.add(food);
    group.position.set(x, 1.13, 1.15);
    group.userData.ingredientId = ing.id;
    scene.add(group);
    bowls[ing.id] = group;
  });

  // ---------- piring + garnish ----------
  var plate = new THREE.Group();
  var plateMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.55, 0.12, 20),
    new THREE.MeshLambertMaterial({ color: 0xf8f8f8 })
  );
  plateMesh.position.y = 0.06;
  plate.add(plateMesh);
  var plateRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.03, 8, 24),
    new THREE.MeshLambertMaterial({ color: 0xd98a3d })
  );
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.12;
  plate.add(plateRim);
  // Hidangan jadi: gundukan BESAR (hampir selebar piring) + topping yang
  // terbaca — kuning telur, potongan ayam, daun bawang, cabai, bawang goreng.
  var dishMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 14, 10),
    new THREE.MeshLambertMaterial({ color: 0xd97b29 })
  );
  dishMound.scale.set(1, 0.5, 1);
  dishMound.position.y = 0.3;
  dishMound.visible = false;
  plate.add(dishMound);
  var garnish = new THREE.Group();
  for (var gi = 0; gi < 5; gi++) {
    var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5),
      new THREE.MeshLambertMaterial({ color: 0x4d9b4d }));
    var ga = gi * 1.256;
    leaf.position.set(Math.cos(ga) * 0.38, 0.55, Math.sin(ga) * 0.38);
    garnish.add(leaf);
  }
  var yolk = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8),
    new THREE.MeshLambertMaterial({ color: 0xff9d00 }));
  yolk.scale.y = 0.6;
  yolk.position.set(0.05, 0.58, 0.05);
  garnish.add(yolk);
  var chickMat = new THREE.MeshLambertMaterial({ color: 0xe08e45 });
  [[-0.28, 0.12], [0.3, -0.1], [0.05, 0.3]].forEach(function (p) {
    var cube = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.16), chickMat);
    cube.position.set(p[0], 0.56, p[1]);
    cube.rotation.y = p[0];
    garnish.add(cube);
  });
  var chiliMat2 = new THREE.MeshLambertMaterial({ color: 0xd93a2b });
  [[-0.18, -0.28], [0.26, 0.24]].forEach(function (p) {
    var ch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.05), chiliMat2);
    ch.position.set(p[0], 0.57, p[1]);
    ch.rotation.y = p[0] * 2;
    garnish.add(ch);
  });
  var shallotMat = new THREE.MeshLambertMaterial({ color: 0x8a5a2e });
  for (var si = 0; si < 4; si++) {
    var sh = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), shallotMat);
    var sa = si * 1.57 + 0.4;
    sh.position.set(Math.cos(sa) * 0.22, 0.56, Math.sin(sa) * 0.22);
    garnish.add(sh);
  }
  garnish.visible = false;
  plate.add(garnish);
  plate.position.set(0, 1.13, -0.35);
  scene.add(plate);
  // v4: halo hangat di atas piring — hanya menyala saat hidangan lengkap,
  // supaya momen payoff (cover) punya titik cahaya sendiri di tengah.
  var plateGlow = makeGlowSprite(0xffb347, 3.4, 0);
  plateGlow.position.set(0, 1.75, -0.35);
  scene.add(plateGlow);

  // ---------- WAJAN API (elemen khas): api + bara + uap tebal ----------
  // Api dibuat BESAR dan di depan wajan supaya terbaca dari kamera.
  var wok = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.4, 0.28, 16),
    new THREE.MeshLambertMaterial({ color: 0x222222 })
  );
  wok.position.set(-3.6, 1.28, -0.6);
  scene.add(wok);
  var fire = new THREE.Mesh(
    new THREE.ConeGeometry(0.4, 0.8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff7b24 })
  );
  fire.position.set(-3.6, 1.5, -0.45);
  scene.add(fire);
  var fireCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.5, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd23f })
  );
  fireCore.position.set(-3.6, 1.45, -0.45);
  scene.add(fireCore);
  // Lidah api (sprite bentuk tetes, aditif) — memecah siluet segitiga kerucut.
  var flameTex = canvasTexture(128, 256, function (g, w, h) {
    var grad = g.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, 'rgba(255,90,20,0.95)');
    grad.addColorStop(0.45, 'rgba(255,160,40,0.85)');
    grad.addColorStop(0.8, 'rgba(255,220,90,0.55)');
    grad.addColorStop(1, 'rgba(255,240,150,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(w / 2, 6);
    g.bezierCurveTo(w * 0.92, h * 0.35, w * 0.78, h * 0.62, w * 0.72, h * 0.82);
    g.bezierCurveTo(w * 0.68, h * 0.97, w * 0.32, h * 0.97, w * 0.28, h * 0.82);
    g.bezierCurveTo(w * 0.22, h * 0.62, w * 0.08, h * 0.35, w / 2, 6);
    g.fill();
  });
  var fireSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: flameTex, transparent: true, opacity: 0.9,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  fireSprite.scale.set(1.5, 2.3, 1);
  fireSprite.position.set(-3.6, 2.1, -0.4);
  scene.add(fireSprite);
  var fireGlow = makeGlowSprite(0xff7b24, 4.0, 0.7);
  fireGlow.position.set(-3.6, 1.95, -0.45);
  scene.add(fireGlow);

  // ---------- PENDEKAR WAJAN: juru masak berkarakter ----------
  // Berdiri di belakang counter dekat wajan. Saat hidangan lengkap (readyDish)
  // dia mengangkat sutilnya — pose heroik yang terlihat di cover (shot rush).
  // Api membesar mengikuti streak (lihat updateScene).
  var cook = new THREE.Group();
  cook.position.set(-2.0, 0, -1.5);
  var cookSkin = new THREE.MeshLambertMaterial({ color: 0xf2c184 });
  var cookShirt = new THREE.MeshLambertMaterial({ color: 0xf5f0e6 });
  var cookRed = new THREE.MeshLambertMaterial({ color: 0xc0392b });
  var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 1.1, 12), cookShirt);
  torso.position.y = 1.75;
  cook.add(torso);
  var apron = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.08), cookRed);
  apron.position.set(0, 1.7, 0.5);
  cook.add(apron);
  var cookHead = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 12), cookSkin);
  cookHead.position.y = 2.85;
  cook.add(cookHead);
  var headband = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.075, 8, 18), cookRed);
  headband.rotation.x = Math.PI / 2;
  headband.position.y = 2.98;
  cook.add(headband);
  var cookRibbons = [];
  [-0.12, 0.12].forEach(function (rx) {
    var rib = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.7, 0.02), cookRed);
    rib.position.set(rx, 2.7, -0.42);
    cook.add(rib);
    cookRibbons.push(rib);
  });
  var cookEyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
  [-0.14, 0.14].forEach(function (ex) {
    var eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), cookEyeMat);
    eye.position.set(ex, 2.9, 0.36);
    cook.add(eye);
  });
  var mustache = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.05),
    new THREE.MeshLambertMaterial({ color: 0x2b1a12 }));
  mustache.position.set(0, 2.72, 0.38);
  cook.add(mustache);
  // Senyum di bawah kumis — Pendekar Wajan tersenyum, bukan cemberut.
  var cookSmile = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.022, 6, 12, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x5b2a18 })
  );
  cookSmile.position.set(0, 2.66, 0.4);
  cookSmile.rotation.z = Math.PI;
  cook.add(cookSmile);
  // Lengan kanan (ke arah wajan) memegang sutil; lengan kiri ke arah piring.
  function makeArm(side) {
    var pivot = new THREE.Group();
    pivot.position.set(side * 0.55, 2.25, 0.1);
    var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.9, 8), cookShirt);
    arm.position.y = -0.42;
    pivot.add(arm);
    return pivot;
  }
  var cookArmR = makeArm(-1);
  var spatula = new THREE.Group();
  var spatHandle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, 0.03),
    new THREE.MeshLambertMaterial({ color: 0x5d3a1e }));
  spatHandle.position.y = -0.2;
  spatula.add(spatHandle);
  var spatHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.03),
    new THREE.MeshLambertMaterial({ color: 0x8a8f96 }));
  spatHead.position.y = -0.68;
  spatula.add(spatHead);
  spatula.position.y = -0.85;
  cookArmR.add(spatula);
  cook.add(cookArmR);
  var cookArmL = makeArm(1);
  cook.add(cookArmL);
  cookArmR.rotation.x = 0.5;
  cookArmL.rotation.x = 0.4;
  scene.add(cook);
  var emberCount = 42;
  var emberPos = new Float32Array(emberCount * 3);
  var emberSeed = [];
  var erng = mulberry32(21);
  for (var e = 0; e < emberCount; e++) {
    emberSeed.push({ x: (erng() - 0.5) * 0.9, y: erng() * 3.2, s: 0.5 + erng() * 0.9, ph: erng() * 6.28 });
  }
  var emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  var embers = new THREE.Points(emberGeo, new THREE.PointsMaterial({
    color: 0xffa63d, size: 0.14, transparent: true, opacity: 0.95,
    map: GLOW_TEX, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(embers);

  // Uap tebal: dari wajan + piring.
  var steamCount = 80;
  var steamPos = new Float32Array(steamCount * 3);
  var steamSeed = [];
  var trng = mulberry32(7);
  for (var p = 0; p < steamCount; p++) {
    steamSeed.push({ x: (trng() - 0.5) * 0.55, y: trng() * 1.8, s: 0.3 + trng() * 0.55, src: p % 2 });
  }
  var steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  var steam = new THREE.Points(steamGeo, new THREE.PointsMaterial({
    color: 0xfff2dd, size: 0.2, transparent: true, opacity: 0.45,
    map: GLOW_TEX, depthWrite: false,
  }));
  scene.add(steam);

  // ---------- prop pengisi counter: piring susun, teko, toples ----------
  var propMat = new THREE.MeshLambertMaterial({ color: 0xf0ead8 });
  for (var pi = 0; pi < 4; pi++) {
    var pl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), propMat);
    pl.position.set(4.6, 1.16 + pi * 0.055, -1.0);
    scene.add(pl);
  }
  var teapot = new THREE.Group();
  var pot = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10),
    new THREE.MeshLambertMaterial({ color: 0x7a4a8a }));
  pot.scale.y = 0.8;
  teapot.add(pot);
  var spout = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.4, 8),
    new THREE.MeshLambertMaterial({ color: 0x7a4a8a }));
  spout.rotation.z = -0.9;
  spout.position.set(0.36, 0.05, 0);
  teapot.add(spout);
  teapot.position.set(-5.0, 1.35, -1.0);
  scene.add(teapot);
  var jar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.55, 12),
    new THREE.MeshPhongMaterial({ color: 0xc96a2b, shininess: 40 }));
  jar.position.set(2.7, 1.4, -1.15);
  scene.add(jar);
  var jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12),
    new THREE.MeshLambertMaterial({ color: 0x5d3a1e }));
  jarLid.position.set(2.7, 1.7, -1.15);
  scene.add(jarLid);

  // ---------- foreground: peti + keranjang di sudut bawah ----------
  var crateMat = new THREE.MeshLambertMaterial({ color: 0x4a2e16 });
  var crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1.1), crateMat);
  crate1.position.set(-5.9, 0.45, 4.3);
  crate1.rotation.y = 0.3;
  scene.add(crate1);
  var crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.7, 0.9), crateMat);
  crate2.position.set(6.0, 0.35, 4.4);
  crate2.rotation.y = -0.35;
  scene.add(crate2);
  var basket = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.4, 12),
    new THREE.MeshLambertMaterial({ color: 0x8a6a35 }));
  basket.position.set(6.0, 0.95, 4.4);
  scene.add(basket);
  var chiliMat = new THREE.MeshLambertMaterial({ color: 0xd93a2b });
  for (var ci2 = 0; ci2 < 6; ci2++) {
    var chili = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), chiliMat);
    chili.scale.set(1, 1, 1.8);
    chili.position.set(6.0 + (mulberry32(ci2 + 11)() - 0.5) * 0.6, 1.18, 4.4 + (mulberry32(ci2 + 31)() - 0.5) * 0.5);
    scene.add(chili);
  }

  // ---------- foreground depan: bangku + karung beras + ember ----------
  // Mengisi lantai bawah yang kosong di screenshot tanpa menutupi counter.
  var stoolMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
  var stoolSeatGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 14);
  var stoolLegGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8);
  // v4: bangku/karung/ember digeser ke dalam + ke depan (z ~5.0, x ±3.6–4.8)
  // — di v3 mereka terpotong di ujung bingkai dan sepertiga bawah layar
  // kosong; kini mereka mengisi sudut bawah tanpa menutupi counter.
  [[-3.6, 5.0, 0.4], [3.7, 5.1, -0.3]].forEach(function (sp) {
    var stool = new THREE.Group();
    var seat = new THREE.Mesh(stoolSeatGeo, stoolMat);
    seat.position.y = 0.55;
    stool.add(seat);
    for (var li = 0; li < 3; li++) {
      var la = li * 2.094 + 0.5;
      var leg = new THREE.Mesh(stoolLegGeo, stoolMat);
      leg.position.set(Math.cos(la) * 0.38, 0.26, Math.sin(la) * 0.38);
      stool.add(leg);
    }
    stool.position.set(sp[0], 0, sp[1]);
    stool.rotation.y = sp[2];
    scene.add(stool);
  });
  // Karung beras (silinder krem + ikatan di atas).
  var sack = new THREE.Group();
  var sackBody = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.95, 12),
    new THREE.MeshLambertMaterial({ color: 0xd9c9a3 }));
  sackBody.position.y = 0.48;
  sack.add(sackBody);
  var sackTie = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.35, 10),
    new THREE.MeshLambertMaterial({ color: 0xbfae87 }));
  sackTie.position.y = 1.1;
  sack.add(sackTie);
  sack.position.set(-4.6, 0, 4.9);
  sack.rotation.y = 0.5;
  scene.add(sack);
  // Ember kayu + gayung.
  var bucket = new THREE.Group();
  var bucketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.6, 12),
    new THREE.MeshLambertMaterial({ color: 0x5d3a1e }));
  bucketBody.position.y = 0.3;
  bucket.add(bucketBody);
  var bucketRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 16),
    new THREE.MeshLambertMaterial({ color: 0x8a6a35 }));
  bucketRim.rotation.x = Math.PI / 2;
  bucketRim.position.y = 0.6;
  bucket.add(bucketRim);
  var ladle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6),
    new THREE.MeshLambertMaterial({ color: 0x8a6a35 }));
  ladle.position.set(0.15, 0.75, 0);
  ladle.rotation.z = 0.4;
  bucket.add(ladle);
  bucket.position.set(4.8, 0, 5.0);
  scene.add(bucket);

  return {
    scene: scene, camera: camera, bowls: bowls, plate: plate,
    dishMound: dishMound, garnish: garnish, steam: steam, steamSeed: steamSeed,
    embers: embers, emberSeed: emberSeed,
    lanterns: lanterns, fire: fire, fireCore: fireCore, fireGlow: fireGlow,
    fireSprite: fireSprite, fireLight: fireLight, warm: warm, customers: customers,
    cook: cook, cookHead: cookHead, cookArmR: cookArmR, cookArmL: cookArmL, cookRibbons: cookRibbons,
    plateGlow: plateGlow,
    cookArmRState: { cur: 0.5 },
  };
}

// Per-frame: uap naik, bara beterbangan, lampion bergoyang, api berkedip,
// pelanggan bergoyang pelan, piring menampilkan hidangan.
function updateScene(h, world, t, dt) {
  var pos = h.steam.geometry.attributes.position.array;
  for (var i = 0; i < h.steamSeed.length; i++) {
    var sd = h.steamSeed[i];
    sd.y += dt * sd.s;
    if (sd.y > 1.9) sd.y = 0;
    var baseX = sd.src === 0 ? -3.6 : 0;
    var baseZ = sd.src === 0 ? -0.6 : -0.35;
    pos[i * 3] = baseX + sd.x + Math.sin((t + i) * 1.3) * 0.14;
    pos[i * 3 + 1] = 1.45 + sd.y;
    pos[i * 3 + 2] = baseZ + Math.cos((t + i) * 0.9) * 0.09;
  }
  h.steam.geometry.attributes.position.needsUpdate = true;

  var epos = h.embers.geometry.attributes.position.array;
  for (var j = 0; j < h.emberSeed.length; j++) {
    var ed = h.emberSeed[j];
    ed.y += dt * ed.s;
    if (ed.y > 3.4) { ed.y = 0; ed.x = (Math.sin(j * 12.9898) * 0.5) * 0.9; }
    epos[j * 3] = -3.6 + ed.x + Math.sin(t * 2 + ed.ph) * 0.22;
    epos[j * 3 + 1] = 1.5 + ed.y;
    epos[j * 3 + 2] = -0.45 + Math.cos(t * 1.6 + ed.ph) * 0.18;
  }
  h.embers.geometry.attributes.position.needsUpdate = true;

  h.lanterns.forEach(function (pivot, li) {
    pivot.rotation.z = Math.sin(t * 0.8 + pivot.userData.phase) * 0.09;
    var s = 1 + Math.sin(t * 2 + li * 2.1) * 0.06;
    pivot.children[1].scale.set(s, s, s);
  });
  // Api membesar mengikuti streak; pose heroik saat hidangan lengkap.
  // Skala mesh dibatasi supaya api tidak jadi piramida raksasa.
  // v4: dorongan streak + hero dinaikkan sedikit (api cover v3 terasa kecil
  // dibanding kombo x3 yang dirayakan).
  var streakBoost = 1 + Math.min(world.streak, 8) * 0.07;
  var heroBoost = world.readyDish ? 1.3 : 1;
  var flick = 1 + Math.sin(t * 9) * 0.22 + Math.sin(t * 23) * 0.08;
  h.fire.scale.set(streakBoost * heroBoost, flick * streakBoost * heroBoost, streakBoost * heroBoost);
  h.fireCore.scale.set(streakBoost, (1 + Math.sin(t * 13) * 0.3) * streakBoost * heroBoost, streakBoost);
  h.fireSprite.material.opacity = 0.75 + Math.sin(t * 11) * 0.15;
  h.fireSprite.scale.set(1.5 * streakBoost, (2.3 + Math.sin(t * 7) * 0.25) * streakBoost * heroBoost, 1);
  h.fireGlow.material.opacity = 0.55 + Math.sin(t * 9) * 0.15;
  h.fireLight.intensity = (1.3 + Math.sin(t * 9) * 0.25 + Math.sin(t * 17) * 0.1) * (1 + Math.min(world.streak, 8) * 0.09) * heroBoost;
  h.embers.material.size = 0.14 + Math.min(world.streak, 8) * 0.012;
  h.warm.intensity = 1.05 + Math.sin(t * 2) * 0.08;

  // Pendekar Wajan: bergoyang pelan; lengan kanan terangkat saat hidangan siap.
  h.cook.position.y = Math.sin(t * 1.1) * 0.05;
  h.cook.rotation.z = Math.sin(t * 0.7) * 0.02;
  var armTarget = world.readyDish ? -2.1 : 0.5;
  var st = h.cookArmRState;
  st.cur += (armTarget - st.cur) * Math.min(1, dt * 5);
  h.cookArmR.rotation.x = st.cur;
  h.cookArmL.rotation.x = 0.4 + Math.sin(t * 1.1) * 0.06;
  h.cookRibbons.forEach(function (rib, ri) {
    rib.rotation.x = Math.sin(t * 1.8 + ri * 1.3) * 0.25;
  });

  h.customers.forEach(function (c) {
    c.position.y = Math.sin(t * 0.9 + c.userData.phase) * 0.06;
    c.rotation.z = Math.sin(t * 0.6 + c.userData.phase) * 0.015;
    // Bersorak saat hidangan siap: lengan terangkat, badan membungkuk girang.
    var cheerTarget = world.readyDish ? 1 : 0;
    c.userData.cheer += (cheerTarget - c.userData.cheer) * Math.min(1, dt * 4);
    var ch = c.userData.cheer;
    c.userData.armPivots[0].rotation.z = 0.15 - ch * 2.6;
    c.userData.armPivots[1].rotation.z = -0.15 + ch * 2.6;
    c.position.y += ch * Math.abs(Math.sin(t * 5)) * 0.22;
  });

  // Piring: tampilkan gundukan hidangan + garnish saat resep lengkap.
  // v4: hidangan DIPERBESAR (+22% lebar, +24% tinggi) + garnish diangkat
  // supaya tetap di atas permukaan gundukan, dan halo piring menyala —
  // di v3 hidangan di cover terlihat kecil di tengah meja.
  if (world.readyDish) {
    h.dishMound.visible = true;
    h.garnish.visible = true;
    h.dishMound.material.color.setHex(world.readyDish.color);
    h.dishMound.scale.set(1.22 + Math.sin(t * 3) * 0.03, 0.62, 1.22 + Math.sin(t * 3) * 0.03);
    h.garnish.position.y = 0.12;
    h.plateGlow.material.opacity = 0.5 + Math.sin(t * 3) * 0.12;
    var pg = 3.4 + Math.sin(t * 3) * 0.25;
    h.plateGlow.scale.set(pg, pg, 1);
    h.steam.material.opacity = 0.65;
  } else {
    h.dishMound.visible = false;
    h.garnish.visible = false;
    h.garnish.position.y = 0;
    h.plateGlow.material.opacity = 0;
    h.steam.material.opacity = 0.45;
  }

  // Mangkuk berisi bahan yang sudah masuk piring sedikit tenggelam (isyarat visual).
  WarungConfig.INGREDIENTS.forEach(function (ing) {
    var g = h.bowls[ing.id];
    if (!g) return;
    var inPlate = world.plate.indexOf(ing.id) !== -1;
    g.children[2].visible = !inPlate;
    g.position.y = 1.13 + (inPlate ? -0.05 : 0);
  });
}

function resizeRenderer(renderer, canvas) {
  var w = canvas.clientWidth || 1280;
  var h = canvas.clientHeight || 800;
  renderer.setSize(w, h, false);
}
