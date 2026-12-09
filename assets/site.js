(function () {
  var dlg = document.getElementById('lightbox');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var img = dlg.querySelector('img');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.sheet');
    if (a) {
      e.preventDefault();
      img.src = a.getAttribute('href');
      img.alt = a.querySelector('img').alt + ' (full size)';
      dlg.showModal();
      return;
    }
    if (e.target === dlg || e.target.closest('#lightbox .close')) dlg.close();
  });
  dlg.addEventListener('close', function () { img.removeAttribute('src'); });
})();
