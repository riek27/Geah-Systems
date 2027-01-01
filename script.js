(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ============ MOBILE MENU (ENHANCED) ============ */
var menuToggle = $('#menu-toggle');
var mobileMenu = $('#mobile-menu');
var iconMenu = menuToggle ? $('.icon-menu', menuToggle) : null;
var iconClose = menuToggle ? $('.icon-close', menuToggle) : null;
var body = document.body;

// Create backdrop element
var mobileBackdrop = document.createElement('div');
mobileBackdrop.className = 'mobile-backdrop';
mobileBackdrop.id = 'mobile-backdrop';
document.body.insertBefore(mobileBackdrop, document.body.firstChild);

var savedScrollY = 0;

function openMobileMenu() {
  if (!menuToggle || !mobileMenu) return;
  
  savedScrollY = window.scrollY;
  menuToggle.setAttribute('aria-expanded', 'true');
  mobileMenu.removeAttribute('hidden');
  mobileBackdrop.classList.add('show');
  
  if (iconMenu) iconMenu.style.display = 'none';
  if (iconClose) iconClose.style.display = 'block';
  
  body.classList.add('menu-open');
  body.style.top = '-' + savedScrollY + 'px';
}

function closeMobileMenu() {
  if (!menuToggle || !mobileMenu) return;
  
  menuToggle.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('hidden', '');
  mobileBackdrop.classList.remove('show');
  
  if (iconMenu) iconMenu.style.display = 'block';
  if (iconClose) iconClose.style.display = 'none';
  
  body.classList.remove('menu-open');
  body.style.top = '';
  window.scrollTo(0, savedScrollY);
  
  // Close all accordions
  $$('.mobile-section.open').forEach(function (section) {
    section.classList.remove('open');
    var title = $('.mobile-section-title', section);
    if (title) title.setAttribute('aria-expanded', 'false');
  });
}

// Toggle menu
if (menuToggle) {
  menuToggle.addEventListener('click', function () {
    var isExpanded = this.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });
}

// Close on backdrop click
if (mobileBackdrop) {
  mobileBackdrop.addEventListener('click', closeMobileMenu);
}

// Close on link click (but not on section titles)
if (mobileMenu) {
  $$('a', mobileMenu).forEach(function (link) {
    link.addEventListener('click', function () {
      setTimeout(closeMobileMenu, 100);
    });
  });
}

  // Mobile accordion functionality
  $$('.mobile-section-title').forEach(function (title) {
    title.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      
      var section = this.parentElement;
      var isOpen = section.classList.contains('open');
      
      // Close all other sections first
      $$('.mobile-section.open').forEach(function (openSection) {
        if (openSection !== section) {
          openSection.classList.remove('open');
          var openTitle = openSection.querySelector('.mobile-section-title');
          if (openTitle) {
            openTitle.setAttribute('aria-expanded', 'false');
          }
        }
      });
      
      // Toggle current section
      if (isOpen) {
        section.classList.remove('open');
        this.setAttribute('aria-expanded', 'false');
      } else {
        section.classList.add('open');
        this.setAttribute('aria-expanded', 'true');
      }
      
      // Prevent click from bubbling to link handlers
      return false;
    });
    
    // Keyboard support
    title.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.click();
      }
    });
  });

// Close menu on escape key
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMobileMenu();
  }
});

// Close menu on resize to desktop
window.addEventListener('resize', function () {
  if (window.innerWidth >= 1024) {
    if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMobileMenu();
    }
  }
});

  /* ============ SCROLL PROGRESS + HEADER + TO-TOP ============ */
  var progress = $('#scroll-progress');
  var toTop = $('#to-top');
  var header = $('#site-header');

  function updateProgress() {
    if (!progress) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var ratio = max > 0 ? doc.scrollTop / max : 0;
    progress.style.transform = 'scaleX(' + Math.min(Math.max(ratio, 0), 1) + ')';
  }

  function onScroll() {
    updateProgress();
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============ REVEAL ON SCROLL ============ */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ============ COUNTERS ============ */
  function animateCounter(el) {
    var target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;
    var prefix = el.dataset.prefix || '';
    var suffix = el.dataset.suffix || '';
    var duration = 1400;
    var start = performance.now();

    function tick(now) {
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var value = Math.round(target * eased);
      el.textContent = prefix + value.toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ============ FAQ ACCORDION ============ */
  $$('.faq-item').forEach(function (item) {
    var btn = $('.faq-q', item);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(function (openItem) {
        if (openItem === item) return;
        openItem.classList.remove('open');
        var b = $('.faq-q', openItem);
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (isOpen) {
        item.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ============ SPOTLIGHT HOVER ============ */
  $$('[data-spotlight]').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var rect = el.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty('--mx', x + '%');
      el.style.setProperty('--my', y + '%');
    });
  });

  /* ============ DESKTOP DROPDOWN SUPPORT ============ */
  $$('.nav-item.has-dropdown').forEach(function (item) {
    var link = item.querySelector(':scope > .nav-link');
    if (!link) return;

    link.addEventListener('click', function (e) {
      if (window.innerWidth >= 1024) {
        e.preventDefault();
        item.classList.toggle('open');
      }
    });

    document.addEventListener('click', function (e) {
      if (!item.contains(e.target)) {
        item.classList.remove('open');
      }
    });

    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        item.classList.remove('open');
        link.focus();
      }
    });
  });

  /* ============ LIVE ADMIN DEMO ============ */
  function initDemo() {
    var site = $('#demo-site');
    if (!site) return;

    var nameInput = $('#adm-name');
    var phoneInput = $('#adm-phone');
    var headlineInput = $('#adm-headline');
    var promoInput = $('#adm-promo');
    var resetBtn = $('#adm-reset');
    var statusEl = $('#adm-status');
    var statusText = $('[data-status-text]');
    var toast = $('#mock-toast');
    var promoBar = $('[data-demo-promo]');

    var nameEls = $$('[data-demo-name]', site);
    var phoneEls = $$('[data-demo-phone]', site);
    var headlineEls = $$('[data-demo-headline]', site);
    var telLink = $('[data-demo-tel]', site);
    var swatches = site.parentElement ? $$('.swatch', site.parentElement) : $$('.swatch');

    var DEFAULTS = {
      name: 'Summit Roofing Co.',
      phone: '(720) 555-0148',
      headline: 'Roofs built to outlast the storm.',
      accent: '#F59E0B',
      ink: '#221503',
      promo: true,
      swatchIndex: 0
    };

    var saveTimer = null;
    var toastTimer = null;

    function setStatus(busy) {
      if (!statusEl || !statusText) return;
      if (busy) {
        statusEl.classList.add('busy');
        statusText.textContent = 'Saving…';
      } else {
        statusEl.classList.remove('busy');
        statusText.textContent = 'All changes saved';
      }
    }

    function showToast() {
      if (!toast) return;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toast.classList.remove('show');
      }, 1800);
    }

    function syncText() {
      var name = (nameInput && nameInput.value.trim()) || 'Your Business';
      var phone = (phoneInput && phoneInput.value.trim()) || '(000) 000-0000';
      var headline = (headlineInput && headlineInput.value.trim()) || 'Your headline here.';

      nameEls.forEach(function (el) { el.textContent = name; });
      phoneEls.forEach(function (el) { el.textContent = phone; });
      headlineEls.forEach(function (el) { el.textContent = headline; });

      if (telLink) {
        telLink.setAttribute('href', 'tel:' + phone.replace(/[^\d+]/g, ''));
      }
    }

    function applyAccent(accent, ink) {
      site.style.setProperty('--demo-accent', accent);
      site.style.setProperty('--demo-accent-ink', ink);
    }

    function applyPromo(show) {
      if (!promoBar) return;
      if (show) {
        promoBar.classList.remove('off');
      } else {
        promoBar.classList.add('off');
      }
    }

    function markSwatch(index) {
      swatches.forEach(function (sw, i) {
        var on = (i === index);
        sw.classList.toggle('is-on', on);
        sw.setAttribute('aria-pressed', String(on));
      });
    }

    function bump() {
      setStatus(true);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        setStatus(false);
        showToast();
      }, 400);
    }

    function onTextInput() {
      syncText();
      bump();
    }

    if (nameInput) nameInput.addEventListener('input', onTextInput);
    if (phoneInput) phoneInput.addEventListener('input', onTextInput);
    if (headlineInput) headlineInput.addEventListener('input', onTextInput);

    if (promoInput) {
      promoInput.addEventListener('change', function () {
        applyPromo(promoInput.checked);
        bump();
      });
    }

    swatches.forEach(function (sw, index) {
      sw.addEventListener('click', function () {
        var accent = sw.getAttribute('data-accent');
        var ink = sw.getAttribute('data-ink');
        if (accent) applyAccent(accent, ink);
        markSwatch(index);
        bump();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (nameInput) nameInput.value = DEFAULTS.name;
        if (phoneInput) phoneInput.value = DEFAULTS.phone;
        if (headlineInput) headlineInput.value = DEFAULTS.headline;
        if (promoInput) promoInput.checked = DEFAULTS.promo;

        applyAccent(DEFAULTS.accent, DEFAULTS.ink);
        applyPromo(DEFAULTS.promo);
        markSwatch(DEFAULTS.swatchIndex);
        syncText();
        bump();
      });
    }

    syncText();
    applyPromo(promoInput ? promoInput.checked : true);
    setStatus(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDemo);
  } else {
    initDemo();
  }

  /* ============ YEAR ============ */
  var yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ============ ACTIVE NAV STATE ============ */
  var currentPath = window.location.pathname.split('/').pop() || 'index.html';
  if (!currentPath) currentPath = 'index.html';
  $$('.nav-link').forEach(function (link) {
    var href = link.getAttribute('href');
    if (!href) return;
    var target = href.split('/').pop().split('#')[0];
    if (target === currentPath) {
      link.classList.add('is-active');
    }
  });

})();