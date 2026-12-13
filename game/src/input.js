// Warung Tengah Malam — input.js
// Klik mangkuk / piring (raycast) + keyboard 1-9, Space sajikan, R restart.
'use strict';

function bindInput(canvas, handles, world, hooks) {
  var raycaster = new THREE.Raycaster();
  var pointer = new THREE.Vector2();

  function pick(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, handles.camera);
    var hits = raycaster.intersectObjects(handles.scene.children, true);
    for (var i = 0; i < hits.length; i++) {
      var obj = hits[i].object;
      var node = obj;
      while (node) {
        if (node.userData && node.userData.ingredientId) {
          return { type: 'ingredient', id: node.userData.ingredientId };
        }
        node = node.parent;
      }
    }
    // Klik dekat piring (tengah counter) tanpa kena mangkuk = sajikan.
    if (hits.length > 0) {
      var pt = hits[0].point;
      if (Math.abs(pt.x) < 1.2 && pt.z > -1.2 && pt.z < 0.6) {
        return { type: 'serve' };
      }
    }
    return null;
  }

  canvas.addEventListener('click', function (ev) {
    if (world.phase === 'title') { hooks.onStart(); return; }
    if (world.phase === 'end') return;
    var hit = pick(ev.clientX, ev.clientY);
    if (!hit) return;
    if (hit.type === 'ingredient') hooks.onIngredient(hit.id);
    else if (hit.type === 'serve') hooks.onServe();
  });

  canvas.addEventListener('mousemove', function (ev) {
    if (world.phase !== 'play') { canvas.style.cursor = 'default'; return; }
    var hit = pick(ev.clientX, ev.clientY);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && world.phase === 'title') { hooks.onStart(); return; }
    if ((ev.key === 'r' || ev.key === 'R') && world.phase === 'end') { hooks.onStart(); return; }
    if (world.phase !== 'play') return;
    var idx = WarungConfig.BOWL_KEYS.indexOf(ev.key);
    if (idx !== -1) {
      hooks.onIngredient(WarungConfig.INGREDIENTS[idx].id);
      return;
    }
    if (ev.key === ' ') { ev.preventDefault(); hooks.onServe(); }
  });
}
