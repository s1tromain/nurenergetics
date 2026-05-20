/* =============================================================
   NUR ENERGETICS — Solar Desert Hub
   Vanilla JavaScript. No frameworks, no libraries.
   ----------------------------------------------------------------
   01  Helpers
   02  Loading screen
   03  Custom cursor + mouse-reactive lighting
   04  Navigation (scroll state, mobile menu, active link)
   05  Scroll progress + back-to-top
   06  Scroll reveal (IntersectionObserver)
   07  Animated number counters
   08  Hero particle field (canvas)
   09  Hero parallax
   10  Crisis charts (ring) + card glow
   11  Interactive Uzbekistan map
   12  Card tilt + magnetic buttons
   13  ROI calculator
   14  NUR-Hub phone mockup
   15  Roadmap timeline
   16  Investor world map
============================================================= */

(function () {
  'use strict';

  /* ===================== 01 · HELPERS ======================= */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const lerp  = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  /* Debounce — collapse rapid bursts (resize, orientation change) into one call */
  const debounce = (fn, wait = 160) => {
    let id;
    return function (...args) {
      clearTimeout(id);
      id = setTimeout(() => fn.apply(this, args), wait);
    };
  };

  /* requestAnimationFrame throttle — run a handler at most once per frame */
  const rafThrottle = (fn) => {
    let scheduled = false;
    return function (...args) {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; fn.apply(this, args); });
    };
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer   = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Format an integer with thin-space thousands grouping */
  const groupNumber = (n) =>
    Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* Run a callback once the DOM is ready */
  const onReady = (fn) =>
    document.readyState === 'loading'
      ? document.addEventListener('DOMContentLoaded', fn)
      : fn();


  /* ===================== 02 · LOADING SCREEN ================ */
  function initLoader() {
    const loader = $('#loader');
    const bar    = $('#loaderBar');
    const pct    = $('#loaderPct');
    if (!loader) return;

    let progress = 0;
    const tick = () => {
      // Accelerate then ease toward 100
      progress += progress < 70 ? Math.random() * 14 + 6 : Math.random() * 6 + 2;
      progress = clamp(progress, 0, 100);
      bar.style.width = progress + '%';
      pct.textContent = Math.floor(progress) + '%';

      if (progress < 100) {
        setTimeout(tick, 130 + Math.random() * 120);
      } else {
        setTimeout(() => {
          loader.classList.add('is-done');
          document.body.classList.add('is-ready');
        }, 420);
      }
    };
    setTimeout(tick, 250);

    // Safety net — never trap the user behind the loader
    window.addEventListener('load', () => {
      setTimeout(() => {
        if (!loader.classList.contains('is-done')) {
          loader.classList.add('is-done');
          document.body.classList.add('is-ready');
        }
      }, 3600);
    });
  }


  /* ============ 03 · CUSTOM CURSOR + LIGHTING =============== */
  function initCursor() {
    if (!finePointer) return;

    const glow = $('#cursorGlow');
    const dot  = $('#cursorDot');
    const ring = $('#cursorRing');
    if (!glow || !dot || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;   // ring (lagging)
    let gx = mx, gy = my;   // glow (slow lag)

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    const render = () => {
      rx = lerp(rx, mx, 0.18);
      ry = lerp(ry, my, 0.18);
      gx = lerp(gx, mx, 0.08);
      gy = lerp(gy, my, 0.08);
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
      requestAnimationFrame(render);
    };
    render();

    // Enlarge ring over interactive elements
    const interactive = 'a, button, input, .calc-size, .map-node, .phone__dot, [data-tilt]';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactive)) ring.classList.add('is-hover');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactive)) ring.classList.remove('is-hover');
    });

    // Hide cursor when leaving the window
    document.addEventListener('mouseleave', () => {
      glow.style.opacity = dot.style.opacity = ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      glow.style.opacity = dot.style.opacity = ring.style.opacity = '1';
    });
  }


  /* ===================== 04 · NAVIGATION ==================== */
  function initNav() {
    const nav     = $('#nav');
    const burger  = $('#navBurger');
    const links   = $('#navLinks');
    const navLinks = $$('.nav__link');

    // Scrolled state — rAF-throttled scroll listener
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 30);
    };
    onScroll();
    window.addEventListener('scroll', rafThrottle(onScroll), { passive: true });

    // Mobile menu
    const closeMenu = () => {
      links.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    };
    burger.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    $$('a', links).forEach((a) => a.addEventListener('click', closeMenu));

    // Active link via section observer
    const sections = navLinks
      .map((l) => $(l.getAttribute('href')))
      .filter(Boolean);

    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navLinks.forEach((l) =>
            l.classList.toggle('is-active', l.getAttribute('href') === id)
          );
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((s) => spy.observe(s));
  }


  /* ============ 05 · SCROLL PROGRESS + TO-TOP ============== */
  function initScrollUI() {
    const bar   = $('#scrollProgress');
    const toTop = $('#toTop');

    const update = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const ratio = max > 0 ? h.scrollTop / max : 0;
      bar.style.width = (ratio * 100) + '%';
      toTop.classList.toggle('is-visible', h.scrollTop > window.innerHeight * 0.6);
    };
    update();
    window.addEventListener('scroll', rafThrottle(update), { passive: true });

    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }


  /* ===================== 06 · SCROLL REVEAL ================= */
  function initReveal() {
    const items = $$('[data-reveal]');

    // Stagger elements that share a parent
    items.forEach((el) => {
      const siblings = $$('[data-reveal]', el.parentElement)
        .filter((s) => s.parentElement === el.parentElement);
      const idx = siblings.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx * 0.08, 0.5) + 's';
    });

    if (reducedMotion) {
      items.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    items.forEach((el) => io.observe(el));
  }


  /* =============== 07 · NUMBER COUNTERS ===================== */
  function animateCount(el) {
    const target   = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix   = el.dataset.prefix || '';
    const suffix   = el.dataset.suffix || '';
    const duration = 1700;
    const start    = performance.now();

    const frame = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      const value = target * easeOutCubic(t);
      const shown = decimals > 0
        ? value.toFixed(decimals)
        : groupNumber(value);
      el.textContent = prefix + shown + suffix;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function initCounters() {
    const counters = $$('[data-count]');

    if (reducedMotion) {
      counters.forEach((el) => {
        const d = parseInt(el.dataset.decimals || '0', 10);
        const v = parseFloat(el.dataset.count || '0');
        el.textContent = (el.dataset.prefix || '') +
          (d > 0 ? v.toFixed(d) : groupNumber(v)) +
          (el.dataset.suffix || '');
      });
      return;
    }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    // Skip calculator result fields — they are driven by the calculator
    counters
      .filter((el) => !el.closest('.calc__results'))
      .forEach((el) => io.observe(el));
  }


  /* =============== 08 · HERO PARTICLE FIELD ================= */
  function initParticles() {
    const canvas = $('#particleCanvas');
    if (!canvas || reducedMotion) return;

    const ctx  = canvas.getContext('2d');
    const hero = $('#hero');
    let w, h, particles = [], running = true;

    const COUNT = window.innerWidth < 760 ? 46 : 90;

    const resize = () => {
      w = canvas.width  = hero.offsetWidth;
      h = canvas.height = hero.offsetHeight;
    };

    const makeParticle = () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.2 + 0.4,
      vy: -(Math.random() * 0.45 + 0.12),
      vx: (Math.random() - 0.5) * 0.3,
      a: Math.random() * 0.6 + 0.15,
      sway: Math.random() * Math.PI * 2,
    });

    const build = () => {
      resize();
      particles = Array.from({ length: COUNT }, makeParticle);
    };

    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.sway += 0.01;
        p.x += p.vx + Math.sin(p.sway) * 0.25;
        p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        grd.addColorStop(0, `rgba(255, 200, 90, ${p.a})`);
        grd.addColorStop(1, 'rgba(255, 184, 0, 0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };

    build();
    draw();
    // Debounced resize — rebuilding the particle field is expensive
    window.addEventListener('resize', debounce(build, 200), { passive: true });

    // Pause when hero is off-screen (save battery)
    new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting;
      if (running) draw();
    }, { threshold: 0 }).observe(hero);
  }


  /* =============== 09 · HERO PARALLAX ======================= */
  function initParallax() {
    if (reducedMotion) return;
    const sun   = $('.hero__sun');
    const dunes = $$('.dune');
    const grid  = $('.hero__grid');
    const hero  = $('#hero');

    // Scroll parallax — throttled to one update per animation frame
    window.addEventListener('scroll', rafThrottle(() => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      if (sun)  sun.style.transform  = `translateX(-50%) translateY(${y * 0.28}px)`;
      if (grid) grid.style.transform = `translateY(${y * 0.12}px)`;
      dunes.forEach((d, i) => {
        d.style.transform = `translateY(${y * (0.04 + i * 0.05)}px)`;
      });
    }), { passive: true });

    // Mouse parallax on hero layers — throttled with requestAnimationFrame
    if (finePointer) {
      hero.addEventListener('mousemove', rafThrottle((e) => {
        const cx = (e.clientX / window.innerWidth - 0.5) * 2;
        if (sun) sun.style.marginLeft = (cx * 18) + 'px';
        $$('.panel-row').forEach((row, i) => {
          row.style.transform = `translateX(${cx * (8 + i * 6)}px)`;
        });
      }), { passive: true });
    }
  }


  /* =========== 10 · CRISIS CHARTS + CARD GLOW =============== */
  function initCrisis() {
    // Animated ring chart
    const ring = $('.ring-chart__value');
    if (ring) {
      const r = ring.r.baseVal.value;
      const circ = 2 * Math.PI * r;
      ring.style.strokeDasharray = circ;
      ring.style.strokeDashoffset = circ;
      const pct = parseFloat(ring.dataset.percent || '0');

      new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            ring.style.strokeDashoffset = circ * (1 - pct / 100);
            obs.disconnect();
          }
        });
      }, { threshold: 0.5 }).observe(ring);
    }

    // Cursor-tracking glow inside crisis cards
    if (finePointer) {
      $$('.crisis-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
          card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        });
      });
    }
  }


  /* =============== 11 · INTERACTIVE MAP ===================== */
  function initMap() {
    const map     = $('#uzMap');
    const tooltip = $('#mapTooltip');
    if (!map || !tooltip) return;

    const nodes = $$('.map-node', map);

    const show = (node) => {
      tooltip.querySelector('strong').textContent = node.dataset.name;
      tooltip.querySelector('p').textContent = node.dataset.desc;

      // Position the tooltip over the node, scaled from SVG coords
      const svg  = $('.map__svg', map);
      const rect = svg.getBoundingClientRect();
      const mapRect = map.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      const x = parseFloat(node.style.getPropertyValue('--x'));
      const y = parseFloat(node.style.getPropertyValue('--y'));
      const px = rect.left - mapRect.left + (x / vb.width) * rect.width;
      const py = rect.top  - mapRect.top  + (y / vb.height) * rect.height;

      tooltip.style.left = px + 'px';
      tooltip.style.top  = py + 'px';
      tooltip.classList.add('is-visible');
    };
    const hide = () => tooltip.classList.remove('is-visible');

    nodes.forEach((node) => {
      node.addEventListener('mouseenter', () => show(node));
      node.addEventListener('mouseleave', hide);
      node.addEventListener('focus', () => show(node));
      node.addEventListener('blur', hide);
      // Tap support on touch devices
      node.addEventListener('click', () => {
        tooltip.classList.contains('is-visible') ? hide() : show(node);
      });
      node.setAttribute('tabindex', '0');
    });
  }


  /* ========= 12 · CARD TILT + MAGNETIC BUTTONS ============== */
  function initTilt() {
    if (!finePointer || reducedMotion) return;

    // 3D tilt on cards
    $$('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width  - 0.5;
        const py = (e.clientY - rect.top)  / rect.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateX(${-py * 6}deg) rotateY(${px * 6}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // Magnetic pull on buttons
    $$('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }


  /* =============== 13 · ROI CALCULATOR ====================== */
  function initCalculator() {
    const root = $('#calculator');
    if (!root) return;

    // Cost per kW drops with scale (economies of scale)
    const costPerKw = (kw) =>
      kw >= 1000 ? 750 : kw >= 50 ? 850 : 950;

    const YIELD = 1750;       // kWh produced per 1 kW installed / year
    const DEGRADE = 0.996;    // annual output retention (0.4% loss)

    const sizeBtns = $$('.calc-size', root);
    const tariffEl = $('#tariffSlider');
    const yearsEl  = $('#yearsSlider');

    const out = {
      invest:  $('#resInvest'),
      gen:     $('#resGen'),
      yearly:  $('#resYearly'),
      roi:     $('#resRoi'),
      profit:  $('#resProfit'),
      profitBar: $('#resProfitBar'),
      tariffVal: $('#tariffVal'),
      yearsVal:  $('#yearsVal'),
    };

    const chart = {
      svg:  $('#calcChart'),
      line: $('#calcLine'),
      area: $('#calcArea'),
      dot:  $('#calcDot'),
      zero: $('.calc__chart-zero', root),
    };

    let state = { kw: 10, tariff: 0.12, years: 20 };
    const display = {}; // current displayed numeric values for smooth tweening

    /* Tween a result element from its current value to a new one */
    function tweenResult(el, key, toValue, fmt) {
      const from = display[key] ?? 0;
      display[key] = toValue;
      const start = performance.now();
      const dur = 700;
      const step = (now) => {
        const t = clamp((now - start) / dur, 0, 1);
        const v = lerp(from, toValue, easeOutCubic(t));
        el.textContent = fmt(v);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    /* Build the cumulative-profit curve and redraw the SVG chart */
    function drawChart(invest, yearlyRevenue, years) {
      const VB_W = 360, VB_H = 160, TOP = 16, BOT = 150;
      const pts = [];
      let cumulative = 0;
      for (let y = 0; y <= years; y++) {
        if (y > 0) cumulative += yearlyRevenue * Math.pow(DEGRADE, y - 1);
        pts.push({ year: y, value: cumulative - invest });
      }
      const values = pts.map((p) => p.value);
      const vMax = Math.max(...values, 1);
      const vMin = Math.min(...values, 0);
      const range = (vMax - vMin) || 1;

      const toX = (year) => (year / years) * VB_W;
      const toY = (val)  => BOT - ((val - vMin) / range) * (BOT - TOP);

      const coords = pts.map((p) => [toX(p.year), toY(p.value)]);
      const linePath = coords
        .map((c, i) => (i === 0 ? 'M' : 'L') + c[0].toFixed(1) + ',' + c[1].toFixed(1))
        .join(' ');
      const areaPath = linePath +
        ` L${VB_W},${VB_H} L0,${VB_H} Z`;

      chart.line.setAttribute('d', linePath);
      chart.area.setAttribute('d', areaPath);

      const last = coords[coords.length - 1];
      chart.dot.setAttribute('cx', last[0]);
      chart.dot.setAttribute('cy', last[1]);

      // Move the zero baseline
      const zeroY = toY(0);
      chart.zero.setAttribute('y1', zeroY);
      chart.zero.setAttribute('y2', zeroY);

      // Animate the stroke being drawn
      const len = chart.line.getTotalLength();
      chart.line.style.transition = 'none';
      chart.line.style.strokeDasharray = len;
      chart.line.style.strokeDashoffset = len;
      void chart.line.getBoundingClientRect(); // reflow
      chart.line.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.22,1,0.36,1)';
      chart.line.style.strokeDashoffset = '0';
    }

    /* Recompute everything from current state */
    function recompute() {
      const { kw, tariff, years } = state;
      const invest = kw * costPerKw(kw);
      const gen    = kw * YIELD;                 // kWh / year (year 1)
      const yearlyRevenue = gen * tariff;        // $ / year

      // ROI — year when cumulative revenue covers the investment
      let cumulative = 0, roi = years;
      for (let y = 1; y <= 60; y++) {
        const prev = cumulative;
        cumulative += yearlyRevenue * Math.pow(DEGRADE, y - 1);
        if (cumulative >= invest) {
          roi = (y - 1) + (invest - prev) / (cumulative - prev);
          break;
        }
      }

      // Total cumulative revenue across the chosen horizon
      let total = 0;
      for (let y = 1; y <= years; y++) total += yearlyRevenue * Math.pow(DEGRADE, y - 1);
      const profit = total - invest;

      tweenResult(out.invest, 'invest', invest, (v) => '$' + groupNumber(v));
      tweenResult(out.gen,    'gen',    gen,    (v) => groupNumber(v) + ' кВт·ч');
      tweenResult(out.yearly, 'yearly', yearlyRevenue, (v) => '$' + groupNumber(v));
      tweenResult(out.roi,    'roi',    roi,    (v) => v.toFixed(1) + ' лет');
      tweenResult(out.profit, 'profit', profit, (v) => '$' + groupNumber(v));

      // Profit bar — relative to a generous reference
      const ratio = clamp(profit / (invest * 3.2), 0.04, 1);
      out.profitBar.style.width = (ratio * 100) + '%';

      drawChart(invest, yearlyRevenue, years);
    }

    // Size buttons
    sizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        sizeBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        state.kw = parseFloat(btn.dataset.kw);
        recompute();
      });
    });

    // Sliders
    tariffEl.addEventListener('input', () => {
      state.tariff = parseInt(tariffEl.value, 10) / 100;
      out.tariffVal.textContent = '$' + state.tariff.toFixed(2) + ' / кВт·ч';
      recompute();
    });
    yearsEl.addEventListener('input', () => {
      state.years = parseInt(yearsEl.value, 10);
      out.yearsVal.textContent = state.years + ' лет';
      recompute();
    });

    // First paint when the calculator scrolls into view
    let painted = false;
    new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !painted) {
          painted = true;
          recompute();
          obs.disconnect();
        }
      });
    }, { threshold: 0.25 }).observe(root);
  }


  /* =============== 14 · NUR-HUB PHONE ======================= */
  function initPhone() {
    const phone = $('#phone');
    if (!phone) return;

    const screens = $$('.app-screen', phone);
    const dots    = $$('.phone__dot', phone);
    let current   = 0, timer = null;

    const goTo = (i) => {
      current = (i + screens.length) % screens.length;
      screens.forEach((s, idx) => s.classList.toggle('is-active', idx === current));
      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === current));
    };

    const startAuto = () => {
      stopAuto();
      if (reducedMotion) return;
      timer = setInterval(() => goTo(current + 1), 4200);
    };
    const stopAuto = () => timer && clearInterval(timer);

    dots.forEach((d) => {
      d.addEventListener('click', () => {
        goTo(parseInt(d.dataset.go, 10));
        startAuto();
      });
    });

    // Pause auto-rotate while hovering the phone
    phone.addEventListener('mouseenter', stopAuto);
    phone.addEventListener('mouseleave', startAuto);

    // Run the phone only while visible
    new IntersectionObserver((entries) => {
      entries[0].isIntersecting ? startAuto() : stopAuto();
    }, { threshold: 0.3 }).observe(phone);

    /* Live energy figure + sparkline on screen 1 */
    const wattsEl = $('#phoneWatts');
    const spark   = $('#phoneSpark');
    if (wattsEl && spark && !reducedMotion) {
      let history = Array.from({ length: 14 }, () => 0.4 + Math.random() * 0.4);

      const renderSpark = () => {
        const W = 200, H = 60, PAD = 4;
        const d = history
          .map((v, i) => {
            const x = (i / (history.length - 1)) * W;
            const y = H - PAD - v * (H - PAD * 2);
            return (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
          })
          .join(' ');
        spark.setAttribute('d', d);
      };
      renderSpark();

      setInterval(() => {
        const watts = 4800 + Math.round(Math.random() * 900);
        wattsEl.textContent = groupNumber(watts);
        history.push(clamp((watts - 4600) / 1300, 0.1, 0.95));
        history.shift();
        renderSpark();
      }, 2000);
    }
  }


  /* =============== 15 · ROADMAP TIMELINE ==================== */
  function initRoadmap() {
    const timeline = $('#timeline');
    if (!timeline) return;

    const fill  = $('#timelineFill');
    const steps = $$('.tl-step', timeline);

    new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fill.style.width = '100%';
          steps.forEach((step, i) => {
            setTimeout(() => step.classList.add('is-on'), 220 * i + 250);
          });
          obs.disconnect();
        }
      });
    }, { threshold: 0.35 }).observe(timeline);
  }


  /* =============== 16 · INVESTOR WORLD MAP ================== */
  function initWorld() {
    const dotsGroup = $('#worldDots');
    const arcsGroup = $('#worldArcs');
    if (!dotsGroup || !arcsGroup) return;

    const SVGNS = 'http://www.w3.org/2000/svg';
    const HUB = { x: 540, y: 190 };

    // Rough continent regions (x, y, width, height) within a 900×420 canvas
    const continents = [
      { x: 70,  y: 60,  w: 165, h: 120 },  // North America
      { x: 195, y: 205, w: 95,  h: 150 },  // South America
      { x: 415, y: 55,  w: 95,  h: 80  },  // Europe
      { x: 430, y: 140, w: 120, h: 165 },  // Africa
      { x: 520, y: 45,  w: 285, h: 150 },  // Asia
      { x: 700, y: 270, w: 115, h: 75  },  // Australia
    ];

    const STEP = 17;
    continents.forEach((c) => {
      for (let x = c.x; x < c.x + c.w; x += STEP) {
        for (let y = c.y; y < c.y + c.h; y += STEP) {
          if (Math.random() < 0.36) continue; // organic gaps
          const dot = document.createElementNS(SVGNS, 'circle');
          dot.setAttribute('cx', (x + (Math.random() - 0.5) * 6).toFixed(1));
          dot.setAttribute('cy', (y + (Math.random() - 0.5) * 6).toFixed(1));
          dot.setAttribute('r', (Math.random() * 1.4 + 1).toFixed(1));
          dotsGroup.appendChild(dot);
        }
      }
    });

    // Investor cities → arcs flowing into the hub
    const cities = [
      { x: 175, y: 110 },  // New York
      { x: 430, y: 95  },  // London
      { x: 545, y: 165 },  // Dubai
      { x: 690, y: 240 },  // Singapore
      { x: 250, y: 250 },  // São Paulo
    ];

    cities.forEach((city, i) => {
      const midX = (city.x + HUB.x) / 2;
      const midY = Math.min(city.y, HUB.y) - 70;
      const path = document.createElementNS(SVGNS, 'path');
      path.setAttribute('d',
        `M${city.x},${city.y} Q${midX},${midY} ${HUB.x},${HUB.y}`);
      path.style.animationDelay = (i * 0.4) + 's';
      arcsGroup.appendChild(path);

      // Origin city marker
      const marker = document.createElementNS(SVGNS, 'circle');
      marker.setAttribute('cx', city.x);
      marker.setAttribute('cy', city.y);
      marker.setAttribute('r', '3.5');
      marker.setAttribute('fill', '#FFB800');
      dotsGroup.appendChild(marker);
    });
  }


  /* ===================== BOOTSTRAP ========================== */
  /* Each module runs in isolation — a failure in one never blocks the rest. */
  onReady(() => {
    const modules = [
      initLoader, initCursor, initNav, initScrollUI, initReveal,
      initCounters, initParticles, initParallax, initCrisis, initMap,
      initTilt, initCalculator, initPhone, initRoadmap, initWorld,
    ];
    modules.forEach((init) => {
      try {
        init();
      } catch (err) {
        console.error('[NUR Energetics] module failed:', init.name, err);
      }
    });
  });

})();
