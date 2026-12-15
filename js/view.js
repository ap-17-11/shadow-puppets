// Switches between the website and the live demo on the same page.
// The demo is loaded only while it is showing, so the camera is off the rest of the time.
(function () {
  var site = document.getElementById('site'), demo = document.getElementById('demoview');
  var stage = document.getElementById('demostage');

  function show() {
    var on = location.hash === '#demo';
    demo.hidden = !on;
    site.inert = on;
    document.body.classList.toggle('demo-open', on);
    document.querySelectorAll('.switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', (b.dataset.view === 'demo') === on);
    });
    if (on && !stage.firstChild) {
      var f = document.createElement('iframe');
      f.title = 'Shadow puppets live sketch';
      f.allow = 'camera';
      f.onload = function () { f.focus(); };
      f.src = 'demo/';
      stage.appendChild(f);
    } else if (!on) {
      stage.textContent = '';   // removing the frame releases the camera
    }
  }

  document.querySelectorAll('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.view === 'demo') location.hash = 'demo';
      else { history.pushState(null, '', location.pathname + location.search); show(); }
    });
  });
  addEventListener('hashchange', show);
  addEventListener('popstate', show);
  show();
})();
