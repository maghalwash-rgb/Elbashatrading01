// El Basha Trading: site behaviour (no dependencies)
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header shadow on scroll + reading progress bar
  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.progress');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (progress) {
      var h = doc.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    }
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('menu-open'));
    });
    document.querySelectorAll('.main-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Animated counters
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = Number(el.dataset.count), suffix = el.dataset.suffix || '', start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1400, 1);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = suffix + v.toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: .6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  // Product filter chips
  var grid = document.getElementById('product-grid');
  if (grid) {
    var chips = document.querySelectorAll('.chip[data-filter]');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.dataset.filter;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        grid.querySelectorAll('.product').forEach(function (p) {
          p.hidden = !(f === 'all' || p.dataset.cat === f);
          p.classList.add('in');
        });
      });
    });
  }

  // Contact form: email (mailto) or WhatsApp with the message filled in.
  // To collect messages on a server instead, see README (Formspree / Netlify Forms).
  var form = document.getElementById('contact-form');
  if (form) {
    var status = form.querySelector('.form-status');
    function compose() {
      var d = new FormData(form);
      return {
        email: (d.get('email') || '').trim(),
        subject: 'استفسار من الموقع - ' + (d.get('name') || '') + (d.get('company') ? ' (' + d.get('company') + ')' : ''),
        body: 'الاسم: ' + (d.get('name') || '') + '\n' +
              'المنشأة: ' + (d.get('company') || '') + '\n' +
              'البريد الإلكتروني: ' + (d.get('email') || '') + '\n' +
              'الهاتف: ' + (d.get('phone') || '') + '\n' +
              'الاشتراك في النشرة: ' + (d.get('subscribe') ? 'نعم' : 'لا') + '\n\n' +
              (d.get('message') || '')
      };
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = compose();
      var emailInput = form.querySelector('[name=email]');
      if (!m.email || !emailInput.checkValidity()) {
        status.textContent = 'من فضلك أدخل بريدًا إلكترونيًا صحيحًا.';
        emailInput.focus();
        return;
      }
      window.location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(m.subject) +
                             '&body=' + encodeURIComponent(m.body);
      status.textContent = 'شكرًا لتواصلك معنا! سيتم فتح تطبيق البريد لإرسال رسالتك.';
    });
    var waBtn = form.querySelector('[data-send=wa]');
    if (waBtn) waBtn.addEventListener('click', function () {
      var m = compose();
      window.open(form.dataset.wa + '?text=' + encodeURIComponent(m.subject + '\n\n' + m.body), '_blank', 'noopener');
      status.textContent = 'شكرًا لتواصلك معنا! سيتم فتح واتساب لإرسال رسالتك.';
    });
  }

  // Blog list: category chips, search, "show more"
  var list = document.getElementById('post-list');
  if (list) {
    var cards = Array.prototype.slice.call(list.querySelectorAll('.post-card'));
    var more = document.getElementById('more-posts');
    var empty = document.getElementById('no-results');
    var search = document.getElementById('post-search');
    var catChips = document.querySelectorAll('.chip[data-cat]');
    var PAGE = 9, shown = PAGE, cat = 'all', q = '';
    function render() {
      var matching = cards.filter(function (c) {
        var okCat = cat === 'all' || c.dataset.cats.split(',').indexOf(cat) !== -1;
        var okQ = !q || c.dataset.search.indexOf(q) !== -1;
        return okCat && okQ;
      });
      cards.forEach(function (c) { c.hidden = true; });
      matching.slice(0, shown).forEach(function (c) { c.hidden = false; c.classList.add('in'); });
      if (more) more.parentNode.hidden = matching.length <= shown;
      if (empty) empty.hidden = matching.length !== 0;
    }
    catChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        cat = chip.dataset.cat; shown = PAGE;
        catChips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        render();
      });
    });
    if (search) search.addEventListener('input', function () { q = search.value.trim().toLowerCase(); shown = PAGE; render(); });
    if (more) more.addEventListener('click', function () { shown += PAGE; render(); });
    render();
  }

  // Copy-link button on articles
  document.querySelectorAll('[data-copy]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (navigator.clipboard) navigator.clipboard.writeText(a.dataset.copy).then(function () {
        a.textContent = 'تم النسخ ✓';
        setTimeout(function () { a.textContent = 'نسخ الرابط'; }, 2000);
      });
    });
  });
})();

// Google Analytics 4
(function () {
  var id = 'G-VGN09YZMFC';
  if (window.__ga4Loaded) return;
  window.__ga4Loaded = true;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  gtag('config', id);
})();
