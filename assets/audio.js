/* Sound controls for the preview.
   - Theme song button: click to play "We're The Munchies" (01), click again to pause. Never autoplays.
   - Thunder toggle: separate, default ON, remembered in localStorage.
   - Thunder plays with each lightning flash (pattern A/B/C gets its own clip), unless:
       the thunder toggle is off, the theme song is playing, reduced motion is on (no flashes then),
       or the visitor has not yet tapped/clicked the page (browsers block sound before that). */
(function () {
  var themeBtn = document.getElementById('theme-toggle');
  var thunderBtn = document.getElementById('thunder-toggle');
  var theme = document.getElementById('theme-audio');
  var box = document.querySelector('.lightning');
  if (!themeBtn || !thunderBtn || !theme) return;

  var KEY = 'munchies-thunder';
  var thunderOn = true;
  try { thunderOn = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  var interacted = false;
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var clips = {};
  var current = null;

  var THEME_PLAY = '\u25B6 Press here to hear the Munchies theme song';
  var THEME_PAUSE = '\u275A\u275A Pause the Munchies theme song';

  function themePlaying() { return !theme.paused && !theme.ended; }

  function renderTheme() {
    var playing = themePlaying();
    themeBtn.textContent = playing ? THEME_PAUSE : THEME_PLAY;
    themeBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }
  function renderThunder() {
    thunderBtn.textContent = '\u26C8 Thunder sounds: ' + (thunderOn ? 'On' : 'Off');
    thunderBtn.setAttribute('aria-pressed', thunderOn ? 'true' : 'false');
  }

  function stopThunder() {
    if (current) { current.pause(); try { current.currentTime = 0; } catch (e) {} current = null; }
  }

  function thunderAllowed() {
    return thunderOn && interacted && !themePlaying() && !rm.matches;
  }

  function playThunder(pattern) {
    if (!thunderAllowed()) return;
    var src = 'assets/audio/thunder-' + String(pattern).toLowerCase() + '.mp3';
    if (!clips[pattern]) { clips[pattern] = new Audio(); clips[pattern].preload = 'none'; clips[pattern].src = src; }
    stopThunder();
    current = clips[pattern];
    var p = current.play();
    if (p && p.catch) p.catch(function () {});
  }

  themeBtn.addEventListener('click', function () {
    interacted = true;
    if (themePlaying()) { theme.pause(); }
    else { var p = theme.play(); if (p && p.catch) p.catch(function () {}); }
    renderTheme();
  });
  ['play', 'pause', 'ended'].forEach(function (ev) {
    theme.addEventListener(ev, function () {
      if (themePlaying()) stopThunder();
      renderTheme();
    });
  });

  thunderBtn.addEventListener('click', function () {
    interacted = true;
    thunderOn = !thunderOn;
    try { localStorage.setItem(KEY, thunderOn ? 'on' : 'off'); } catch (e) {}
    if (!thunderOn) stopThunder();
    renderThunder();
  });

  function markInteraction() { interacted = true; }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, markInteraction, { passive: true, capture: true });
  });

  if (box) box.addEventListener('lightning:strike', function (e) { playThunder(e.detail && e.detail.pattern); });

  renderTheme();
  renderThunder();

  /* holiday greeting video (Dec 19, 2026, approved by Mr. Munchman): the video and the page sounds pause each other.
     - When the holiday video starts playing, pause the theme song (its button label resets on the pause event) and stop any thunder clip.
     - When the theme song starts playing, pause the holiday video.
     - While the holiday video is playing, lightning thunder stays silent so it does not play over the greeting. */
  var holiday = document.querySelector('.hero-video video');
  if (holiday) {
    function holidayPlaying() { return !holiday.paused && !holiday.ended; }
    holiday.addEventListener('play', function () {
      if (themePlaying()) theme.pause();
      stopThunder();
      renderTheme();
    });
    theme.addEventListener('play', function () {
      if (holidayPlaying()) holiday.pause();
    });
    var thunderAllowedBase = thunderAllowed;
    thunderAllowed = function () { return thunderAllowedBase() && !holidayPlaying(); };
  }

  window.MunchiesAudio = {
    thunderAllowed: thunderAllowed,
    state: function () { return { thunderOn: thunderOn, interacted: interacted, themePlaying: themePlaying(), reducedMotion: rm.matches, thunderPlaying: !!(current && !current.paused) }; }
  };
})();
