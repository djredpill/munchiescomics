/* Purple lightning background: three flash patterns, random order, never the same twice in a row,
   one storm every 8-18 s. Off when the visitor prefers reduced motion. */
(function () {
  var box = document.querySelector('.lightning');
  if (!box) return;
  var glow = box.querySelector('.lightning-glow');
  var top = box.querySelector('.bolt-top');
  var sideL = box.querySelector('.bolt-side-left');
  var sideR = box.querySelector('.bolt-side-right');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var BOLT_MAX = 0.8; // peak bolt opacity

  // keyframes: [time ms, glow 0-1, top bolts 0-1, left side 0-1, right side 0-1]
  var patterns = {
    A: [[0, 0, 0, 0, 0], [50, .5, 1, 1, 1], [140, .15, .25, .25, .25], [260, .35, .7, .7, .7], [520, 0, 0, 0, 0]],          // single strike + quick restrike
    B: [[0, 0, 0, 0, 0], [50, .5, 1, .6, 1], [220, .1, .15, .1, .15], [700, .5, .8, 1, .6], [820, .15, .2, .3, .15], [1050, 0, 0, 0, 0]], // two strikes ~650 ms apart
    C: [[0, 0, 0, 0, 0], [450, .6, .45, .35, .35], [1100, .2, .15, .1, .1], [1700, 0, 0, 0, 0]]                                  // slow distant glow
  };
  var names = ['A', 'B', 'C'];
  var last = null, timer = null, running = [];

  function animate(el, p, idx, scale) {
    var end = p[p.length - 1][0];
    var keys = p.map(function (k) { return { offset: k[0] / end, opacity: k[idx] * scale }; });
    var a = el.animate(keys, { duration: end, easing: 'linear' });
    running.push(a);
    return a;
  }

  function strike(name) {
    running = running.filter(function (a) { return a.playState === 'running'; });
    var p = patterns[name];
    animate(glow, p, 1, 0.45);
    animate(top, p, 2, BOLT_MAX);
    animate(sideL, p, 3, BOLT_MAX);
    animate(sideR, p, 4, BOLT_MAX);
    last = name;
    box.dispatchEvent(new CustomEvent('lightning:strike', { detail: { pattern: name } }));
  }

  function pick() {
    var choices = names.filter(function (n) { return n !== last; });
    return choices[Math.floor(Math.random() * choices.length)];
  }

  function schedule() {
    timer = setTimeout(function () {
      if (!document.hidden) strike(pick());
      schedule();
    }, 8000 + Math.random() * 10000);
  }

  function start() {
    if (timer) { clearTimeout(timer); timer = null; }
    running.forEach(function (a) { a.cancel(); });
    running = [];
    if (!rm.matches) schedule();
  }
  if (rm.addEventListener) rm.addEventListener('change', start); else if (rm.addListener) rm.addListener(start);
  start();

  window.MunchiesLightning = { strike: strike, pick: pick, patterns: names, isReducedMotion: function () { return rm.matches; } };
})();
