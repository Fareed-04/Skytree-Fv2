/* ==========================================================================
   Sky Tree Tower · HF Developers — 3DVista custom skin (Layer 2)
   Built by Panora, Dec 2026.

   Runs on top of the untouched 3DVista player: it only reads the tour and
   calls its public component API (get/set, playlists). The engine files
   (lib/, script.js, script_general.js, script_mobile.js) are NOT modified.

   Features
   - Brand lockup + utility buttons (Landmarks toggle on Aerial, Fullscreen)
   - Quick navigation: Exterior, Hotel Lobby, Apartment Lobby, 3 Bed Apartment
   - Floor plan card wrapping the 3DVista map viewer, with a minimise toggle
   - Branded landmark callouts on the Aerial panorama only
   ========================================================================== */
(function () {
  'use strict';

  var P = 'panorama_';

  /* ---------- Tour data ---------- */
  var AREAS = {
    exterior: { label: 'Exterior', map: null, entry: 0, panos: ['22789B67_3CD8_B647_41C4_C434038A7416'] },
    hotel: { label: 'Hotel Lobby', map: 'map_1280D8C1_3D78_92B8_41C1_CFC9F2536297', aspect: 1104 / 1812, entry: 35,
      panos: ['226FC546_3D38_93B8_41A9_5DA53CE7F28C', '23F97AF4_3D38_B658_41BD_4A8C96B0F250', '1DA55937_3D3F_73D8_4191_4B40A21A8620', '23F8CD43_3D38_93B8_41A3_E1F8451BFC57', '23FE0110_3D38_93D8_41C4_57D833EC3FF9', '5067485B_400A_AD9B_41CE_01DEBEA18C0E', '4E79ECEC_400A_E6BD_41B1_3791ED2DB3E0', '53FBA6D6_400A_A2ED_4191_C9D509795A43', '5201A905_400A_EF6F_41CE_4E6A2EE484A0'] },
    aptlobby: { label: 'Apartment Lobby', map: 'map_251602A9_3129_8979_41B4_0DB27A503075', aspect: 839 / 1812, entry: 1,
      panos: ['3DC919C9_30FA_9B27_41B1_AF87FD86AE6C', '3C7FDDC9_30FA_7B26_41B5_246223885F68', '3C70FFED_30F9_96FE_41AE_BA3A67B8001A', '3C7141C4_30F9_8B2D_41C4_4F8EF88708DA', '3C711424_30F9_896E_41B9_BEB8F7914586', '3C7165C4_30F9_8B2E_41C7_A7D1B743B036', '3C715716_30F9_B72A_41A8_73D757686CBA', '3C7109D6_30F9_9B2A_41A0_F9D48EE7675D', '3C712C10_30E6_7926_4191_D496AF5C03C1', '3C71CDE7_30E6_9AEB_41C6_B159AD6CF369', '3C71BF7D_30E6_B7DE_41B4_D1F9BDBD2ACA'] },
    floor: { label: 'Residential Floor', map: null, entry: null,
      panos: ['1124A3E9_311B_8EE6_41A6_E8F6C6293A8B', '111017FA_3119_B6E5_41AF_F4D6550C54D6', '2E435C46_3119_992D_41C7_F03EC4068DBB', '2E42F053_311E_892A_41C8_3EFC16F20567', '2E423500_311E_8B26_419D_69790D059900'] },
    bed3: { label: '3 Bed Apartment', map: 'map_1F5AB2CF_3D58_B647_41C9_A9078C18B2E5', aspect: 1413 / 1812, entry: 17,
      panos: ['26FA5916_3CFB_73D8_41C9_215AF7F67FF8', '26F89348_3CF8_B648_41CC_DFC2CA50AC79', '26F5A727_3CF9_7FC7_41CD_0CFA3648D9A0', '26F25AFD_3CF9_B648_41BA_FF68F7D1E4C0', '26EF5E79_3CF9_8E4B_41C1_014321D703A3', '26F6E318_3CF9_97C8_4182_DBFD2C5FEBB5', '26F2FBF0_3CF8_9659_41AF_01B1650C9914', '26F15E76_3CF8_8E58_41CC_393290A9137D', '26E484FA_3CF8_9249_417B_3BF09801B42F', '26E7AEE9_3CF7_8E48_417E_C18871B93D89', '26ECC07F_3CF7_9248_41C9_61786DAEDC45', '26E62CC8_3CF7_9248_41C5_E7FCD7D95C8D', '26ED1F79_3CC8_8E48_4169_45EB76692BA4'] }
  };
  var NAV = ['exterior', 'hotel', 'aptlobby', 'bed3'];
  var AERIAL = P + AREAS.exterior.panos[0];

  /* Map playlists differ between the desktop and mobile skins */
  var MAP_PLAYLISTS = {
    general: ['playList_643A47F2_4009_A2A5_41C9_756FD330177B', 'playList_643A57F2_4009_A2A5_41C6_8D0C2D8E8F32', 'playList_6439A7F4_4009_A2AD_41CB_A55254B8FB83'],
    mobile: ['playList_635DA0F4_4009_BEAD_41A5_4BD39CBB3395', 'playList_635D90F7_4009_BEAB_4198_BCCA81B882AF', 'playList_635DD143_4009_BFEB_41BE_2DEDBE30C7CD']
  };

  /* Landmarks on the Aerial panorama, anchored where Panora placed the hidden
     markers (yaw, pitch in degrees). Names follow the tour's own tooltips. */
  /* Priority order: HF Developers projects are placed first when space is tight */
  var LANDMARKS = [
    { id: 'ark', yaw: 55.92, pitch: -1.64, kicker: 'An HF Developers project', name: 'The Ark', hf: true },
    { id: 'curve', yaw: 60.52, pitch: -1.83, kicker: 'An HF Developers project', name: 'The Curve', hf: true },
    { id: 'ring', yaw: 50.96, pitch: -2.01, kicker: 'Connectivity', name: 'Ring Road', meta: 'Lake City Interchange · ≈ 5 min' },
    { id: 'v1', yaw: 45.3, pitch: -1.12, kicker: 'Nearby', name: 'Vertical V1' },
    { id: 'rahbar', yaw: -103.04, pitch: -3.78, kicker: 'Neighbourhood', name: 'DHA Rahbar', meta: '≈ 10 min' },
    { id: 'rahbar-ra', yaw: -124.93, pitch: -2.55, kicker: 'Connectivity', name: 'DHA Rahbar Roundabout' },
    { id: 'ncs', yaw: 41.41, pitch: -3.03, kicker: 'Education', name: 'New Castle High School' },
    { id: 'isl', yaw: -73.32, pitch: -4.87, kicker: 'Nearby', name: 'ISL' },
    { id: 'raiwind', yaw: -146.74, pitch: -3.26, kicker: 'Direction', name: 'Raiwind' }
  ];


  var STORE_KEY = 'skytree.planMin';

  /* ---------- Helpers ---------- */
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function svg(path, vb) {
    return '<svg viewBox="' + (vb || '0 0 24 24') + '" aria-hidden="true" focusable="false">' + path + '</svg>';
  }
  var ICON = {
    expand: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    collapse: svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
    pin: svg('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    chevron: svg('<path d="M6 9l6 6 6-6"/>')
  };
  function isPhone() {
    return window.matchMedia('(max-width: 767px), (max-height: 520px) and (max-width: 1024px)').matches;
  }
  function isPhoneLandscape() {
    return window.matchMedia('(max-height: 520px) and (max-width: 1024px)').matches;
  }
  function safe(fn) { try { return fn(); } catch (e) { return undefined; } }

  /* ---------- Boot: wait for the 3DVista player ---------- */
  var tries = 0;
  (function waitForTour() {
    var ok = safe(function () {
      return window.tour && tour.player && tour.player.getById('rootPlayer') && tour.player.getById('mainPlayList') &&
        (tour.player.getById('MainViewer') || tour.player.getById('MainViewer_mobile'));
    });
    if (ok) return init();
    if (++tries < 400) setTimeout(waitForTour, 100);
  })();

  function init() {
    var g = function (id) { return tour.player.getById(id); };
    var isMobileSkin = !g('MainViewer') && !!g('MainViewer_mobile');
    var sfx = isMobileSkin ? '_mobile' : '';
    var rp = g('rootPlayer');
    var mainPL = g('mainPlayList');
    var mainViewer = g('MainViewer' + sfx);
    var mapViewer = g('MapViewer' + sfx);
    var panoPlayer = g('MainViewer' + sfx + 'PanoramaPlayer');
    var viewerEl = document.getElementById('viewer');

    var state = {
      area: null,
      pano: null,
      planMin: false,
      landmarksOn: true,
      applying: false
    };
    var stored = safe(function () { return sessionStorage.getItem(STORE_KEY); });
    state.planMin = stored != null ? stored === '1' : isPhoneLandscape();

    /* Resolve map playlists by the map they contain */
    var mapPlaylistFor = {};
    (MAP_PLAYLISTS[isMobileSkin ? 'mobile' : 'general']).forEach(function (id) {
      var pl = g(id);
      var mid = safe(function () { return pl.get('items')[0].get('media').get('id'); });
      if (pl && mid) mapPlaylistFor[mid] = pl;
    });

    /* Hide the leftover template chrome that is visible at start */
    var templateLeftovers = (safe(function () { return rp.get('children'); }) || []).filter(function (c) {
      var id = safe(function () { return c.get('id'); }) || '';
      return id && id.indexOf('MainViewer') !== 0 && id.indexOf('MapViewer') !== 0 && c.get('visible');
    });
    function hideTemplate() {
      templateLeftovers.forEach(function (c) { if (c.get('visible')) c.set('visible', false); });
    }
    hideTemplate();

    /* ---------- Build DOM ---------- */
    var root = el('div', { id: 'st-skin', 'aria-label': 'Sky Tree Tower virtual tour controls' });
    root.appendChild(el('div', { class: 'st-scrim st-scrim--top' }));
    root.appendChild(el('div', { class: 'st-scrim st-scrim--bottom' }));

    // Landmarks layer sits beneath the chrome
    var lmLayer = el('div', { class: 'st-landmarks is-off', 'aria-hidden': 'true' });
    root.appendChild(lmLayer);

    var brand = el('div', { class: 'st-brand' }, [
      el('img', { class: 'st-brand__logo', src: 'panora/assets/skytree-logo-white.svg', alt: 'Sky Tree Tower' }),
      el('span', { class: 'st-brand__by', text: 'by HF Developers' })
    ]);
    root.appendChild(brand);

    // Utility buttons
    var utils = el('div', { class: 'st-utils st-interactive' });
    var lmBtn = el('button', { type: 'button', class: 'st-pillbtn', 'aria-pressed': 'true', html: ICON.pin + '<span class="st-pillbtn__text">Landmarks</span>' });
    lmBtn.setAttribute('aria-label', 'Show landmarks');
    lmBtn.hidden = true;
    utils.appendChild(lmBtn);
    var fsBtn = null;
    var fsSupported = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) &&
      document.fullscreenEnabled !== false;
    if (fsSupported) {
      fsBtn = el('button', { type: 'button', class: 'st-iconbtn', 'aria-label': 'Enter full screen', html: ICON.expand });
      utils.appendChild(fsBtn);
    }
    root.appendChild(utils);

    // Quick navigation
    var nav = el('nav', { class: 'st-nav st-interactive', 'aria-label': 'Quick navigation' });
    nav.appendChild(el('div', { class: 'st-nav__head' }, [el('span', { class: 'st-kicker', text: 'Explore' })]));
    var list = el('ul', { class: 'st-nav__list' });
    var navBtns = {};
    NAV.forEach(function (key, i) {
      var b = el('button', { type: 'button', class: 'st-nav__btn', 'data-area': key }, [
        el('span', { class: 'st-nav__num', text: ('0' + (i + 1)), 'aria-hidden': 'true' }),
        el('span', { class: 'st-nav__label', text: AREAS[key].label })
      ]);
      b.addEventListener('click', function () { goTo(key); });
      navBtns[key] = b;
      list.appendChild(el('li', null, [b]));
    });
    nav.appendChild(list);
    root.appendChild(nav);

    // Floor plan card
    var plan = el('section', { class: 'st-plan', 'aria-label': 'Floor plan' });
    plan.hidden = true;
    var planName = el('span', { class: 'st-plan__name' });
    var planToggle = el('button', { type: 'button', class: 'st-plan__toggle st-interactive', 'aria-controls': 'st-plan-frame', html: ICON.chevron });
    var planHead = el('div', { class: 'st-plan__head' }, [
      el('div', { class: 'st-plan__titles' }, [el('span', { class: 'st-kicker', text: 'Floor plan' }), planName]),
      planToggle
    ]);
    var planFrame = el('div', { class: 'st-plan__frame', id: 'st-plan-frame' });
    plan.appendChild(planHead);
    plan.appendChild(planFrame);
    root.appendChild(plan);

    var live = el('div', { class: 'st-sr', 'aria-live': 'polite' });
    root.appendChild(live);

    document.body.appendChild(root);

    /* ---------- Landmarks ---------- */
    LANDMARKS.forEach(function (lm) {
      var card = el('div', { class: 'st-lm__card' }, [
        el('span', { class: 'st-lm__kicker', text: lm.kicker }),
        el('span', { class: 'st-lm__name', text: lm.name }),
        lm.meta ? el('span', { class: 'st-lm__meta', text: lm.meta }) : null
      ]);
      var node = el('div', { class: 'st-lm' + (lm.hf ? ' st-lm--hf' : '') }, [
        el('span', { class: 'st-lm__stem' }), el('span', { class: 'st-lm__pin' }), card
      ]);
      lm.node = node; lm.card = card; lm.tier = 0; lm.w = 0; lm.h = 0;
      lmLayer.appendChild(node);
    });
    function measureLandmarks() {
      LANDMARKS.forEach(function (lm) { lm.w = lm.card.offsetWidth; lm.h = lm.card.offsetHeight; });
    }

    var rafId = 0;
    function landmarksActive() { return state.pano === AERIAL && state.landmarksOn; }
    function startLandmarks() { if (!rafId) rafId = requestAnimationFrame(tick); }
    function stopLandmarks() { if (rafId) cancelAnimationFrame(rafId); rafId = 0; }

    function tick() {
      rafId = 0;
      if (!landmarksActive()) return;
      layoutLandmarks();
      rafId = requestAnimationFrame(tick);
    }

    function layoutLandmarks() {
      var vr = viewerEl.getBoundingClientRect();
      var W = window.innerWidth, H = window.innerHeight;
      var phone = isPhone();
      var base = phone ? 34 : 56, step = phone ? 30 : 46, gap = phone ? 6 : 10, maxTier = 4;
      var pts = [];
      LANDMARKS.forEach(function (lm) {
        var p = safe(function () { return panoPlayer.getScreenPosition(lm.yaw, lm.pitch); });
        if (!p || !isFinite(p.x) || !isFinite(p.y)) { lm.node.classList.remove('is-visible'); return; }
        var x = vr.left + p.x, y = vr.top + p.y;
        if (x < -40 || x > W + 40 || y < 0 || y > H) { lm.node.classList.remove('is-visible'); return; }
        lm.x = x; lm.y = y; pts.push(lm);
      });
      if (!pts.length) return;
      if (!pts[0].w) measureLandmarks();
      // pts keep LANDMARKS order, which is priority order (HF projects first)

      // Label placement. Cards sit on tiers above their pins; when pins are
      // close together a card slides sideways and its leader line slants, so
      // no card overlaps another card or crosses another leader line.
      var maxShift = phone ? 170 : 300, pad = phone ? 8 : 16;
      var placed = [];
      function overlap(r, c) { return r.l < c.r + gap && r.r > c.l - gap && r.t < c.b + gap && r.b > c.t - gap; }
      function segHitsRect(x1, y1, x2, y2, c) {
        for (var s = 0; s <= 20; s++) {
          var px = x1 + (x2 - x1) * s / 20, py = y1 + (y2 - y1) * s / 20;
          if (px > c.l - 3 && px < c.r + 3 && py > c.t - 2 && py < c.b + 2) return true;
        }
        return false;
      }
      function segsCross(a, b) {
        function o(px, py, qx, qy, rx, ry) { return (qx - px) * (ry - py) - (qy - py) * (rx - px); }
        var d1 = o(a.x1, a.y1, a.x2, a.y2, b.x1, b.y1), d2 = o(a.x1, a.y1, a.x2, a.y2, b.x2, b.y2);
        var d3 = o(b.x1, b.y1, b.x2, b.y2, a.x1, a.y1), d4 = o(b.x1, b.y1, b.x2, b.y2, a.x2, a.y2);
        return (d1 * d2 < 0) && (d3 * d4 < 0);
      }
      function valid(r) {
        if (r.l < pad || r.r > W - pad || r.t < 8) return false;
        var seg = { x1: r.x, y1: r.y, x2: r.ax, y2: r.b };
        for (var i = 0; i < placed.length; i++) {
          var c = placed[i];
          if (overlap(r, c)) return false;
          if (segHitsRect(c.x, c.y, c.ax, c.b, r)) return false;
          if (segHitsRect(r.x, r.y, r.ax, r.b, c)) return false;
          if (segsCross(seg, { x1: c.x, y1: c.y, x2: c.ax, y2: c.b })) return false;
        }
        return true;
      }
      function tryTier(lm, tier) {
        var stem = base + tier * step, bottom = lm.y - 7 - stem, top = bottom - lm.h;
        if (top < 8) return null;
        var l0 = lm.x - lm.w / 2;
        var cands = [0, lm.dx || 0];
        if (l0 < pad) cands.push(pad - l0);
        if (l0 + lm.w > W - pad) cands.push((W - pad) - (l0 + lm.w));
        placed.forEach(function (c) { cands.push(c.r + gap + 1 - l0, c.l - gap - 1 - lm.w - l0); });
        cands.sort(function (p, q) { return Math.abs(p) - Math.abs(q); });
        for (var k = 0; k < cands.length; k++) {
          var dx = cands[k];
          if (Math.abs(dx) > maxShift) break;
          var r = { l: l0 + dx, r: l0 + dx + lm.w, t: top, b: bottom, dx: dx, x: lm.x, y: lm.y, ax: lm.x + dx, tier: tier, stem: stem };
          if (valid(r)) return r;
        }
        return null;
      }
      pts.forEach(function (lm) {
        var best = null, bestCost = 1e9;
        for (var t = 0; t <= maxTier; t++) {
          var r = tryTier(lm, t);
          if (!r) continue;
          var cost = t * step + Math.abs(r.dx) * 0.8 + Math.abs(r.dx - (lm.dx || 0)) * 0.3 - (t === lm.tier ? 24 : 0);
          if (cost < bestCost) { best = r; bestCost = cost; }
          if (Math.abs(r.dx) < 2 && t === 0) break;
        }
        if (!best) { lm.node.classList.remove('is-visible'); return; }
        placed.push(best);
        lm.tier = best.tier; lm.dx = best.dx;
        var rise = 7 + best.stem;
        var len = Math.sqrt(best.dx * best.dx + rise * rise);
        var ang = Math.atan2(best.dx, rise) * 180 / Math.PI;
        var st = lm.node.style;
        st.setProperty('--stem', best.stem + 'px');
        st.setProperty('--dx', best.dx.toFixed(1) + 'px');
        st.setProperty('--len', len.toFixed(1) + 'px');
        st.setProperty('--ang', ang.toFixed(2) + 'deg');
        st.transform = 'translate3d(' + lm.x.toFixed(1) + 'px,' + lm.y.toFixed(1) + 'px,0)';
        lm.node.classList.add('is-visible');
      });
    }

    function syncLandmarks() {
      var onAerial = state.pano === AERIAL;
      lmBtn.hidden = !onAerial;
      lmBtn.setAttribute('aria-pressed', String(state.landmarksOn));
      lmBtn.setAttribute('aria-label', state.landmarksOn ? 'Hide landmarks' : 'Show landmarks');
      lmLayer.classList.toggle('is-off', !landmarksActive());
      if (landmarksActive()) startLandmarks(); else stopLandmarks();
    }
    lmBtn.addEventListener('click', function () {
      state.landmarksOn = !state.landmarksOn;
      syncLandmarks();
      live.textContent = state.landmarksOn ? 'Landmarks shown' : 'Landmarks hidden';
    });

    /* ---------- Fullscreen ---------- */
    if (fsBtn) {
      fsBtn.addEventListener('click', function () {
        var d = document, de = d.documentElement;
        if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
        else (de.requestFullscreen || de.webkitRequestFullscreen).call(de);
      });
      var onFs = function () {
        var on = !!(document.fullscreenElement || document.webkitFullscreenElement);
        fsBtn.innerHTML = on ? ICON.collapse : ICON.expand;
        fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Enter full screen');
      };
      document.addEventListener('fullscreenchange', onFs);
      document.addEventListener('webkitfullscreenchange', onFs);
    }

    /* ---------- Areas & navigation ---------- */
    var areaOfPano = {};
    Object.keys(AREAS).forEach(function (k) { AREAS[k].panos.forEach(function (id) { areaOfPano[P + id] = k; }); });

    function currentPanoId() {
      return safe(function () { return rp.getActiveMediaWithViewer(mainViewer).get('id'); }) ||
        safe(function () { return mainPL.get('items')[mainPL.get('selectedIndex')].get('media').get('id'); });
    }

    function goTo(key) {
      var a = AREAS[key];
      if (a.entry == null) return;
      var b = navBtns[key];
      if (b) { b.classList.add('is-loading'); setTimeout(function () { b.classList.remove('is-loading'); }, 1200); }
      mainPL.set('selectedIndex', a.entry);
    }

    function onMediaChange() {
      var id = currentPanoId();
      if (!id) return;
      state.pano = id;
      var area = areaOfPano[id] || null;
      var changed = area !== state.area;
      state.area = area;
      NAV.forEach(function (k) {
        if (k === area) navBtns[k].setAttribute('aria-current', 'true');
        else navBtns[k].removeAttribute('aria-current');
      });
      if (changed && area) live.textContent = AREAS[area].label;
      hideTemplate();
      applyPlan();
      syncLandmarks();
    }

    /* ---------- Floor plan ---------- */
    function ensureMap(area) {
      var a = AREAS[area];
      if (!a || !a.map) return;
      var active = safe(function () { return rp.getActiveMediaWithViewer(mapViewer).get('id'); });
      if (active !== a.map && mapPlaylistFor[a.map]) {
        safe(function () { rp.setMediaBehaviour(mapPlaylistFor[a.map], 0, null, false); });
      }
    }

    function applyPlan() {
      var a = state.area && AREAS[state.area];
      var hasPlan = !!(a && a.map);
      state.applying = true;
      plan.hidden = !hasPlan;
      if (!hasPlan) {
        if (mapViewer.get('visible')) mapViewer.set('visible', false);
        state.applying = false;
        return;
      }
      ensureMap(state.area);
      planName.textContent = a.label;
      plan.classList.toggle('is-min', state.planMin);
      planToggle.setAttribute('aria-expanded', String(!state.planMin));
      planToggle.setAttribute('aria-label', state.planMin ? 'Show floor plan' : 'Minimise floor plan');
      planFrame.setAttribute('aria-hidden', String(state.planMin));

      // Size the card so the map image fills it exactly
      var w = planWidth();
      var h = Math.round(w * a.aspect);
      var maxH = Math.max(120, window.innerHeight * (isPhone() ? 0.42 : 0.55) - 56);
      if (h > maxH) { h = Math.round(maxH); w = Math.round(h / a.aspect); }
      root.style.setProperty('--st-plan-w', w + 'px');
      root.style.setProperty('--st-plan-h', h + 'px');

      if (state.planMin) {
        if (mapViewer.get('visible')) mapViewer.set('visible', false);
      } else {
        placeMapViewer();
        if (!mapViewer.get('visible')) mapViewer.set('visible', true);
      }
      state.applying = false;
    }

    function planWidth() {
      var W = window.innerWidth;
      if (isPhoneLandscape()) return Math.min(264, Math.round(W * 0.34));
      if (isPhone()) return Math.min(264, W - 24);
      if (W <= 1024) return 300;
      if (W <= 1280) return 340;
      return 380;
    }

    function placeMapViewer() {
      var fr = planFrame.getBoundingClientRect();
      var vr = viewerEl.getBoundingClientRect();
      if (!fr.width) return;
      var inset = 1; // sit inside the 1px frame border
      var props = {
        width: Math.round(fr.width - inset * 2),
        height: Math.round(fr.height - inset * 2),
        right: Math.round(vr.right - fr.right + inset),
        bottom: Math.round(vr.bottom - fr.bottom + inset)
      };
      safe(function () { mapViewer.set('left', undefined); });
      safe(function () { mapViewer.set('top', undefined); });
      Object.keys(props).forEach(function (k) { if (mapViewer.get(k) !== props[k]) mapViewer.set(k, props[k]); });
      ['borderRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].forEach(function (k) {
        safe(function () { mapViewer.set(k, k === 'borderRadius' ? 0 : 12); });
      });
      safe(function () { mapViewer.set('borderSize', 0); });
      safe(function () { mapViewer.set('shadow', false); });
    }

    function togglePlan() {
      state.planMin = !state.planMin;
      safe(function () { sessionStorage.setItem(STORE_KEY, state.planMin ? '1' : '0'); });
      applyPlan();
      live.textContent = state.planMin ? 'Floor plan minimised' : 'Floor plan shown';
    }
    planToggle.addEventListener('click', function (e) { e.stopPropagation(); togglePlan(); });
    planHead.addEventListener('click', function () { if (state.planMin) togglePlan(); });

    // Panorama hotspots also toggle/switch the map: keep the skin in charge
    var reassertTimer = 0;
    function reassert() {
      if (state.applying) return;
      clearTimeout(reassertTimer);
      reassertTimer = setTimeout(applyPlan, 30);
    }
    ['show', 'hide'].forEach(function (ev) { safe(function () { mapViewer.bind(ev, reassert, this); }); });

    /* ---------- Wire up ---------- */
    mainPL.bind('change', function () { setTimeout(onMediaChange, 0); }, this);
    safe(function () { mainViewer.bind('resize', function () { reassert(); }, this); });
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { measureLandmarks(); applyPlan(); }, 120);
    });
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if ((e.key === 'm' || e.key === 'M') && !plan.hidden) togglePlan();
    });

    // Fonts change card sizes: re-measure once they're in
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measureLandmarks(); });

    // The start sequence switches maps a few times; settle after it
    onMediaChange();
    [300, 1200, 2500].forEach(function (t) { setTimeout(onMediaChange, t); });

    requestAnimationFrame(function () { root.classList.add('is-ready'); });
    window.SkyTreeSkin = { state: state, goTo: goTo, applyPlan: applyPlan };
  }
})();
