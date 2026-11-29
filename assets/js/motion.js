/*
 * Motion effects for the portfolio (styles live in assets/css/motion.css).
 * Each effect only runs when its markup is on the page, and autonomous animation is
 * skipped for visitors who have "reduce motion" turned on.
 *
 *   data-fx-hero          01 dot field + particle network, aurora and cursor glow (on a <section>)
 *   data-fx-decode        02 decode/scramble text on page load
 *   data-fx-count="4500"  03 count-up number (4500 renders as "4.5k")
 *   data-fx-pipe          04 data packet flowing through a list; mark its circles with data-fx-pipe-dot
 *   data-fx-spot-group    05 container whose .fx-spot cards light up under the cursor
 *   data-fx-reveal        06 element revealed with a stagger when scrolled into view
 *   .fx-portrait          08 tap toggles the chart fan-out on touch screens (hover is CSS only)
 *   data-fx-split         09 headline revealed word by word
 *   (automatic)           10 scroll progress bar at the top of the page
 *   data-fx-nav           11 nav with a sliding indicator; items carry data-fx-nav-item="#section[,#section]"
 *   data-fx-tilt          12 3D tilt that follows the cursor
 *   data-fx-magnetic      13 element pulled slightly toward the cursor
 *   .fx-marquee-track     14 tools ticker that loops seamlessly
 *   data-fx-timeline      15 timeline line that fills as you scroll; dots marked .fx-tl-dot
 *   data-fx-filter / data-fx-cat   16 category filter (projects page)
 */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reduceMotion.matches;
  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const readVar = (name, fallback) => getComputedStyle(root).getPropertyValue(name).trim() || fallback;
  const onThemeChange = fn => new MutationObserver(fn).observe(root, { attributes: true, attributeFilter: ['class'] });

  // 01 · Hero: dot field + particle network ----------------------------------
  function heroField() {
    const hero = document.querySelector('[data-fx-hero]');
    if (!hero) return;
    hero.classList.add('fx-hero');

    const aurora = document.createElement('div');
    aurora.className = 'fx-aurora';
    aurora.setAttribute('aria-hidden', 'true');
    aurora.innerHTML = '<span></span><span></span>';
    const canvas = document.createElement('canvas');
    canvas.className = 'fx-hero-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const glow = document.createElement('div');
    glow.className = 'fx-hero-glow';
    glow.setAttribute('aria-hidden', 'true');
    hero.prepend(aurora, canvas, glow);

    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, pts = [];
    let accent = readVar('--fx-rgb', '163 148 255');
    let ink = readVar('--fx-text-rgb', '244 244 247');
    let raf = 0, last = 0, wave = 0, visible = true;
    const ptr = { x: 0, y: 0, on: false };

    const seed = () => {
      const n = Math.max(14, Math.min(60, Math.round((w * h) / 14000)));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.5 + 0.7,
      }));
    };

    const draw = dt => {
      ctx.clearRect(0, 0, w, h);

      // dot field: a slow diagonal wave, brighter and larger near the cursor
      const GAP = 28;
      wave += dt * 0.00085;
      ctx.fillStyle = `rgb(${ink})`;
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const near = ptr.on ? Math.max(0, 1 - Math.hypot(x - ptr.x, y - ptr.y) / 170) : 0;
          if (near > 0.02) continue;  // drawn in the accent pass below
          const s = Math.sin(x * 0.011 + y * 0.017 - wave) * 0.5 + 0.5;
          ctx.globalAlpha = 0.05 + s * s * 0.17;
          ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
        }
      }
      if (ptr.on) {
        ctx.fillStyle = `rgb(${accent})`;
        const x0 = Math.max(GAP / 2, Math.floor((ptr.x - 170) / GAP) * GAP + GAP / 2);
        const y0 = Math.max(GAP / 2, Math.floor((ptr.y - 170) / GAP) * GAP + GAP / 2);
        for (let y = y0; y < Math.min(h, ptr.y + 170); y += GAP) {
          for (let x = x0; x < Math.min(w, ptr.x + 170); x += GAP) {
            const near = Math.max(0, 1 - Math.hypot(x - ptr.x, y - ptr.y) / 170);
            if (near <= 0.02) continue;
            ctx.globalAlpha = 0.15 + near * 0.75;
            ctx.beginPath(); ctx.arc(x, y, 1 + near * 1.8, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;

      // particle network drifting on top
      const k = dt / 16;
      for (const p of pts) {
        p.x += p.vx * k;
        p.y += p.vy * k;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
      }
      ctx.lineWidth = 1;
      const maxD = 120, maxD2 = maxD * maxD;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < maxD2) {
            ctx.strokeStyle = `rgb(${accent} / ${((1 - Math.sqrt(d2) / maxD) * 0.25).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      if (ptr.on) {
        const R = 160;
        for (const p of pts) {
          const d = Math.hypot(p.x - ptr.x, p.y - ptr.y);
          if (d < R) {
            ctx.strokeStyle = `rgb(${accent} / ${((1 - d / R) * 0.6).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(ptr.x, ptr.y); ctx.lineTo(p.x, p.y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = `rgb(${accent} / 0.75)`;
      for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    };

    const resize = () => {
      const r = hero.getBoundingClientRect();
      const nw = Math.round(r.width), nh = Math.round(r.height);
      if (nw === w && nh === h) return;
      w = nw; h = nh;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw(0);
    };

    const loop = t => {
      const dt = Math.min(50, t - (last || t));
      last = t;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (raf || reduced() || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.on = true;
      hero.style.setProperty('--mx', ptr.x + 'px');
      hero.style.setProperty('--my', ptr.y + 'px');
      if (!raf) draw(0);
    });
    hero.addEventListener('pointerleave', () => {
      ptr.on = false;
      hero.style.removeProperty('--mx');
      hero.style.removeProperty('--my');
      if (!raf) draw(0);
    });

    new ResizeObserver(resize).observe(hero);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    reduceMotion.addEventListener('change', () => (reduced() ? stop() : start()));
    onThemeChange(() => {
      accent = readVar('--fx-rgb', accent);
      ink = readVar('--fx-text-rgb', ink);
      if (!raf) draw(0);
    });

    resize();
    start();
  }

  // 02 · Decode text -------------------------------------------------------------
  const GLYPHS = '01<>/\\[]{}#_=+*';
  function decode(el) {
    const text = el.textContent.trim();
    el.style.width = el.getBoundingClientRect().width + 'px';  // lock the box so the layout doesn't jump
    el.classList.add('fx-decoding');
    const revealAt = [...text].map((_, i) => i * 1.6 + Math.random() * 8);
    const end = Math.max(...revealAt) + 2;
    let frame = 0;
    const tick = () => {
      frame++;
      if (frame % 2 === 0) {
        let out = '';
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          out += c === ' ' || frame >= revealAt[i] ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
      }
      if (frame < end) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = text;
        el.style.width = '';
        el.classList.remove('fx-decoding');
      }
    };
    requestAnimationFrame(tick);
  }
  function decodeText() {
    if (reduced()) return;
    document.querySelectorAll('[data-fx-decode]').forEach((el, i) => setTimeout(() => decode(el), 150 + i * 250));
  }

  // 03 · Count-up ------------------------------------------------------------------
  const formatCount = (v, to) => (to >= 1000 ? (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(Math.round(v)));
  function countUp() {
    const els = document.querySelectorAll('[data-fx-count]');
    if (!els.length || reduced()) return;
    const run = el => {
      const to = Number(el.dataset.fxCount);
      const t0 = performance.now(), duration = 1600;
      const ease = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
      const step = now => {
        const p = Math.min(1, (now - t0) / duration);
        el.textContent = formatCount(to * ease(p), to);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.6 });
    els.forEach(el => io.observe(el));
  }

  // 04 · Pipeline data flow -------------------------------------------------------
  const PIPE_SECONDS = 5;  // must match the fx-travel-y / fx-ping durations in motion.css
  function pipelines() {
    document.querySelectorAll('[data-fx-pipe]').forEach(list => {
      const dots = [...list.querySelectorAll('[data-fx-pipe-dot]')];
      const host = list.parentElement;
      if (dots.length < 2 || !host) return;

      const track = document.createElement('div');
      track.className = 'fx-pipe-track';
      track.setAttribute('aria-hidden', 'true');
      track.innerHTML = '<div class="fx-pipe-lane"><span class="fx-pipe-packet"></span></div>';
      host.append(track);

      // Stretch the track from the first circle to the last and time each circle's
      // glow to the moment the packet passes it.
      const layout = () => {
        const base = host.getBoundingClientRect();
        const centers = dots.map(d => {
          const r = d.getBoundingClientRect();
          return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
        });
        const top = centers[0].y;
        const span = centers[centers.length - 1].y - top;
        if (span <= 0) return;
        track.style.left = centers[0].x + 'px';
        track.style.top = top + 'px';
        track.style.height = span + 'px';
        dots.forEach((d, i) => {
          d.classList.add('fx-pipe-dot');
          d.style.setProperty('--fx-ping-delay', (((centers[i].y - top) / span) * PIPE_SECONDS).toFixed(2) + 's');
        });
      };
      layout();
      new ResizeObserver(layout).observe(host);
    });
  }

  // 05 · Spotlight border ----------------------------------------------------------
  function spotlight() {
    document.querySelectorAll('[data-fx-spot-group]').forEach(group => {
      const cards = [...group.querySelectorAll('.fx-spot')];
      let frame = 0, last = null;
      const update = () => {
        frame = 0;
        cards.forEach(card => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--x', last.clientX - r.left + 'px');
          card.style.setProperty('--y', last.clientY - r.top + 'px');
        });
      };
      const track = e => { last = e; if (!frame) frame = requestAnimationFrame(update); };
      group.addEventListener('pointermove', track);
      group.addEventListener('pointerdown', track);
      group.addEventListener('pointerleave', () => {
        cancelAnimationFrame(frame);
        frame = 0;
        cards.forEach(card => { card.style.setProperty('--x', '-999px'); card.style.setProperty('--y', '-999px'); });
      });
    });
  }

  // 06 · Staggered reveal ----------------------------------------------------------
  function reveal() {
    const els = [...document.querySelectorAll('[data-fx-reveal]')];
    if (!els.length || reduced() || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(entries => {
      let n = 0;  // elements entering together are staggered in order
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);
        el.style.setProperty('--fx-reveal-delay', n++ * 110 + 'ms');
        el.classList.remove('fx-hidden');
        el.classList.add('fx-reveal');
        const done = e => {
          if (e.target !== el) return;
          el.classList.remove('fx-reveal');
          el.style.removeProperty('--fx-reveal-delay');
          el.removeEventListener('animationend', done);
        };
        el.addEventListener('animationend', done);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    // Only hide what starts below the fold, so nothing already on screen blinks.
    const fold = window.innerHeight;
    els.forEach(el => {
      if (el.getBoundingClientRect().top > fold) {
        el.classList.add('fx-hidden');
        io.observe(el);
      }
    });
  }

  // 09 · Word-by-word headlines -----------------------------------------------------
  function splitHeadings() {
    document.querySelectorAll('[data-fx-split]').forEach(el => {
      if (reduced()) { el.classList.add('is-split', 'is-in'); return; }
      let i = 0;
      const wrap = (text, cls) => {
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const word = document.createElement('span');
          word.className = cls ? `fx-w ${cls}` : 'fx-w';
          word.style.setProperty('--i', i++);
          word.textContent = part;
          frag.append(word);
        });
        return frag;
      };
      [...el.childNodes].forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) node.replaceWith(wrap(node.textContent));
        else if (node.nodeType === Node.ELEMENT_NODE) node.replaceWith(wrap(node.textContent, node.className));
      });
      el.classList.add('is-split');
      const io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(() => el.classList.add('is-in'));
      }, { threshold: 0.2 });
      io.observe(el);
    });
  }

  // 10 & 15 · Scroll-linked: progress bar and timeline fill ---------------------------
  function scrollLinked() {
    const bar = document.createElement('div');
    bar.className = 'fx-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);

    const timeline = document.querySelector('[data-fx-timeline]');
    const line = timeline && timeline.querySelector('[data-fx-timeline-line]');
    const dots = timeline ? [...timeline.querySelectorAll('.fx-tl-dot')] : [];
    let fill = null;
    if (line) {
      fill = document.createElement('div');
      fill.className = 'fx-timeline-fill';
      line.append(fill);
      timeline.classList.add('fx-tl-armed');
    }

    let ticking = false;
    const update = () => {
      ticking = false;
      const max = root.scrollHeight - window.innerHeight;
      bar.style.setProperty('--scroll', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
      if (fill) {
        const r = line.getBoundingClientRect();
        const mark = window.innerHeight * 0.62;
        fill.style.setProperty('--p', Math.min(1, Math.max(0, (mark - r.top) / r.height)).toFixed(4));
        dots.forEach(d => {
          const dr = d.getBoundingClientRect();
          d.classList.toggle('is-active', dr.top + dr.height / 2 < mark);
        });
      }
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // 11 · Nav indicator + scrollspy ----------------------------------------------------
  function navIndicator() {
    const nav = document.querySelector('[data-fx-nav]');
    if (!nav) return;
    const items = [...nav.querySelectorAll('[data-fx-nav-item]')];
    if (!items.length) return;

    const indicator = document.createElement('span');
    indicator.className = 'fx-nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.style.margin = '0';
    nav.append(indicator);

    let active = nav.querySelector('[data-fx-nav-active]');
    const move = item => {
      if (!item) { indicator.classList.remove('is-on'); return; }
      const n = nav.getBoundingClientRect(), r = item.getBoundingClientRect();
      indicator.style.setProperty('--x', r.left - n.left + 'px');
      indicator.style.setProperty('--y', r.top - n.top + 'px');
      indicator.style.setProperty('--w', r.width + 'px');
      indicator.style.setProperty('--h', r.height + 'px');
      indicator.classList.add('is-on');
    };
    const setActive = item => {
      active = item;
      items.forEach(i => i.classList.toggle('is-active', i === item));
      if (!nav.matches(':hover')) move(active);
    };

    items.forEach(item => {
      item.addEventListener('pointerenter', () => move(item));
      item.addEventListener('focus', () => move(item));
    });
    nav.addEventListener('pointerleave', () => move(active));
    window.addEventListener('resize', () => move(active));
    window.addEventListener('load', () => move(active));
    if (active) setActive(active);

    // Scrollspy: highlight the item whose section sits in the middle of the screen.
    const spies = items
      .flatMap(item => (item.dataset.fxNavItem || '').split(',')
        .filter(sel => sel.startsWith('#'))
        .map(sel => ({ item, section: document.querySelector(sel) })))
      .filter(s => s.section);
    if (!spies.length) return;
    const visible = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      const hit = spies.find(s => visible.has(s.section));
      setActive(hit ? hit.item : null);
    }, { rootMargin: '-45% 0px -50% 0px' });
    spies.forEach(s => io.observe(s.section));
  }

  // 12 & 13 · Tilt and magnetic buttons (mouse/trackpad only) ------------------------
  function pointerToys() {
    if (reduced() || !canHover()) return;
    document.querySelectorAll('[data-fx-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--rx', (-py * 3).toFixed(2) + 'deg');
        el.style.setProperty('--ry', (px * 4).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
    document.querySelectorAll('[data-fx-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  // 14 · Tools ticker: clone items until the loop is seamless ----------------------------
  function marquees() {
    if (reduced()) return;
    document.querySelectorAll('.fx-marquee-track').forEach(track => {
      const originals = [...track.children];
      if (!originals.length) return;
      const clone = node => {
        const c = node.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        track.append(c);
      };
      const base = track.scrollWidth || 1;
      const reps = Math.max(1, Math.ceil((Math.max(window.innerWidth, 1600) * 1.1) / base));
      for (let r = 1; r < reps; r++) originals.forEach(clone);
      [...track.children].forEach(clone);
      track.style.setProperty('--dur', Math.round(track.scrollWidth / 2 / 50) + 's');
    });
  }

  // 16 · Projects page category filter ---------------------------------------------------
  function filters() {
    const buttons = [...document.querySelectorAll('[data-fx-filter]')];
    const cards = [...document.querySelectorAll('[data-fx-cat]')];
    if (!buttons.length || !cards.length) return;
    const apply = cat => cards.forEach(c => c.classList.toggle('fx-filtered-out', cat !== 'all' && c.dataset.fxCat !== cat));

    buttons.forEach(btn => btn.addEventListener('click', () => {
      if (btn.classList.contains('is-active')) return;
      buttons.forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const cat = btn.dataset.fxFilter;
      if (document.startViewTransition && !reduced()) {
        cards.forEach((c, i) => { c.style.viewTransitionName = `fx-card-${i}`; });
        const vt = document.startViewTransition(() => apply(cat));
        vt.finished.finally(() => cards.forEach(c => { c.style.viewTransitionName = ''; }));
      } else {
        apply(cat);
        if (reduced()) return;
        cards.filter(c => !c.classList.contains('fx-filtered-out')).forEach((c, i) => {
          c.style.animation = 'none';
          void c.offsetWidth;
          c.style.animation = `fx-pop .6s cubic-bezier(.22, 1, .36, 1) ${i * 45}ms backwards`;
        });
      }
    }));
  }

  // 08 · Portrait: touch screens have no hover, so a tap opens and closes the charts.
  function portrait() {
    document.querySelectorAll('.fx-portrait').forEach(fig => {
      fig.addEventListener('click', () => { if (!canHover()) fig.classList.toggle('is-open'); });
    });
  }

  const init = () => {
    splitHeadings();
    heroField();
    decodeText();
    countUp();
    pipelines();
    spotlight();
    reveal();
    scrollLinked();
    navIndicator();
    pointerToys();
    marquees();
    filters();
    portrait();
  };
  // Wait one frame after the DOM is ready so the Tailwind CDN styles are applied before measuring.
  const boot = () => requestAnimationFrame(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
