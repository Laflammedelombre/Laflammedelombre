// La porte magique : appui long sur la lune ☾, puis pentacle d'un seul trait.
// Elle cache seulement l'entrée : la vraie serrure est la connexion Google.
(function () {
  var BUREAU = 'https://script.google.com/macros/s/AKfycbw7X9KYP6hrwx8P7zsmgYZiTgSibT5GvxaxXh0O5cJFiLAaXtdTO8CcF01feGw8p0s5hg/exec';

  // Reconnaît une étoile à 5 branches tracée d'un trait (peu importe le départ et le sens)
  function estPentacle(p) {
    if (p.length < 10) return false;
    var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; });
    var w = Math.max.apply(null, xs) - Math.min.apply(null, xs);
    var h = Math.max.apply(null, ys) - Math.min.apply(null, ys);
    var taille = Math.max(w, h);
    if (taille < 110 || Math.min(w, h) < taille * 0.6) return false;
    function d(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
    if (d(p[0], p[p.length - 1]) > taille * 0.35) return false;

    // Simplifie le trait pour ne garder que les pointes
    function simplifier(a, b) {
      var max = 0, idx = -1, A = p[a], B = p[b], vx = B[0] - A[0], vy = B[1] - A[1], n = vx * vx + vy * vy;
      for (var i = a + 1; i < b; i++) {
        var t = n ? Math.max(0, Math.min(1, ((p[i][0] - A[0]) * vx + (p[i][1] - A[1]) * vy) / n)) : 0;
        var e = d(p[i], [A[0] + t * vx, A[1] + t * vy]);
        if (e > max) { max = e; idx = i; }
      }
      if (max > taille * 0.09) return simplifier(a, idx).concat(simplifier(idx, b).slice(1));
      return [A, B];
    }
    var s = simplifier(0, p.length - 1), pointes = 0, sens = 0;
    for (var i = 1; i < s.length - 1; i++) {
      var a1 = Math.atan2(s[i][1] - s[i - 1][1], s[i][0] - s[i - 1][0]);
      var a2 = Math.atan2(s[i + 1][1] - s[i][1], s[i + 1][0] - s[i][0]);
      var v = a2 - a1;
      while (v > Math.PI) v -= 2 * Math.PI;
      while (v < -Math.PI) v += 2 * Math.PI;
      var deg = Math.abs(v) * 180 / Math.PI;
      if (deg < 55) continue;                  // petit tremblement
      if (deg < 105) return false;             // angle de carré, de triangle large...
      if (sens && Math.sign(v) !== sens) return false;
      sens = Math.sign(v);
      pointes++;
    }
    return pointes === 4 || pointes === 5;
  }
  window.estPentacle = estPentacle;

  var lune = null, ornement = document.querySelector('.ornement');
  if (!ornement) return;
  ornement.innerHTML = ornement.textContent.replace('☾', '<span id="lune">☾</span>');
  lune = document.getElementById('lune');
  if (!lune) return;
  lune.style.cssText = 'display:inline-block;padding:12px;margin:-12px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;';

  var minuteur;
  function annuler() { clearTimeout(minuteur); }
  lune.addEventListener('pointerdown', function () { annuler(); minuteur = setTimeout(ouvrir, 2000); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { lune.addEventListener(n, annuler); });
  lune.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function ouvrir() {
    var voile = document.createElement('div');
    voile.id = 'voile';
    voile.style.cssText = 'position:fixed;inset:0;z-index:9999;background:radial-gradient(circle,rgba(60,24,30,.96),rgba(5,3,4,.98) 70%);touch-action:none;user-select:none;-webkit-user-select:none;';
    var c = document.createElement('canvas');
    c.style.cssText = 'width:100%;height:100%;display:block;';
    var x = document.createElement('button');
    x.textContent = '✕';
    x.setAttribute('aria-label', 'Fermer');
    x.style.cssText = 'position:absolute;top:12px;right:12px;width:48px;height:48px;border-radius:50%;border:1px solid #d9ae62;background:transparent;color:#f6dca6;font-size:1.2rem;cursor:pointer;';
    x.onclick = function () { voile.remove(); };
    voile.appendChild(c);
    voile.appendChild(x);
    document.body.appendChild(voile);

    var r = window.devicePixelRatio || 1, g = c.getContext('2d'), L = innerWidth, H = innerHeight, p = [], trace = false;
    c.width = L * r;
    c.height = H * r;
    g.scale(r, r);
    function fond() {
      g.clearRect(0, 0, L, H);
      g.beginPath();
      g.arc(L / 2, H / 2, Math.min(L, H) * 0.42, 0, 2 * Math.PI);
      g.strokeStyle = 'rgba(217,174,98,.3)';
      g.lineWidth = 1.5;
      g.shadowBlur = 0;
      g.stroke();
    }
    fond();
    c.onpointerdown = function (e) { c.setPointerCapture(e.pointerId); trace = true; p = [[e.clientX, e.clientY]]; fond(); };
    c.onpointermove = function (e) {
      if (!trace) return;
      var a = p[p.length - 1], b = [e.clientX, e.clientY];
      p.push(b);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.strokeStyle = '#f6dca6';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.shadowColor = '#e0662f';
      g.shadowBlur = 18;
      g.stroke();
    };
    c.onpointerup = c.onpointercancel = function () {
      if (!trace) return;
      trace = false;
      if (estPentacle(p)) {
        c.onpointerdown = null;
        voile.style.transition = 'background .9s';
        voile.style.background = 'radial-gradient(circle,#e0662f,#1c0f17 70%)';
        setTimeout(function () { voile.remove(); location.href = BUREAU; }, 1000);
      } else {
        setTimeout(function () { if (!trace) fond(); }, 600);
      }
    };
  }
})();
