(function () {
      var cards = Array.prototype.slice.call(document.querySelectorAll('.profile-card'));
      var chips = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
      var count = document.querySelector('.people-count');
      var empty = document.querySelector('.no-results');
      var input = document.getElementById('character-search');
      var era = 'all';
      var requestedEra = new URLSearchParams(window.location.search).get('era');
      if (chips.some(function (button) { return button.dataset.era === requestedEra; })) {
        era = requestedEra;
        chips.forEach(function (button) {
          button.setAttribute('aria-pressed', button.dataset.era === era ? 'true' : 'false');
        });
      }

      function apply() {
        var term = input.value.trim().toLowerCase(), shown = 0;
        cards.forEach(function (c) {
          var eras = [c.dataset.era, c.dataset.also];
          var okEra = era === 'all' || c.dataset.era === 'all' || eras.indexOf(era) !== -1;
          var ok = okEra && c.textContent.toLowerCase().indexOf(term) !== -1;
          c.hidden = !ok;
          if (ok) shown++;
        });
        count.textContent = shown + (shown === 1 ? ' CHARACTER' : ' CHARACTERS');
        empty.hidden = shown !== 0;
      }

      chips.forEach(function (b) {
        b.addEventListener('click', function () {
          era = b.dataset.era;
          chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          apply();
        });
      });
      input.addEventListener('input', apply);
    })();
