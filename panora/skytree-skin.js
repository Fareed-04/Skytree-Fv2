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

  /* Floors on the Aerial. Boundaries are 3D-horizontal lines on the facade
     (left end, corner, right end) as [yaw, pitch], bottom to top, traced from the
     render: Ground + 14 floors (confirmed by Panora, 15 Dec 2026): Ground and 2 podium
     levels, then 12 tower levels. The crown above Level 14 is roof, not a floor. */
  var FLOOR_LINES = [[[-12.71,-18.23],[-1.17,-30.36],[24.75,-22.9]],[[-12.71,-13.59],[-1.17,-23.26],[24.75,-17.22]],[[-12.71,-11.56],[-1.17,-19.99],[24.75,-14.7]],[[-12.71,-7.57],[-1.17,-13.29],[24.75,-9.66]],[[-12.71,-5.92],[-1.17,-10.44],[24.75,-7.57]],[[-12.71,-4.62],[-1.17,-8.17],[24.75,-5.91]],[[-12.71,-3.56],[-1.17,-6.31],[24.75,-4.56]],[[-12.71,-2.46],[-1.17,-4.38],[24.75,-3.16]],[[-12.71,-1.34],[-1.17,-2.38],[24.75,-1.72]],[[-12.71,-0.3],[-1.17,-0.54],[24.75,-0.39]],[[-12.71,0.88],[-1.17,1.57],[24.75,1.13]],[[-12.71,2.1],[-1.17,3.73],[24.75,2.69]],[[-12.71,3.25],[-1.17,5.77],[24.75,4.17]],[[-12.71,4.38],[-1.17,7.75],[24.75,5.6]],[[-12.71,5.52],[-1.17,9.76],[24.75,7.07]],[[-12.71,6.61],[-1.17,11.64],[24.75,8.45]]];
  /* Tower silhouette (from Panora's hidden polygon mask), [yaw, pitch] */
  var TOWER_SIL = [[-1.33,22.3],[1.5,21.97],[3.47,21.57],[3.84,20.6],[12.41,20.15],[16.27,19.55],[17.05,19.02],[17.48,18.02],[17.55,17.52],[17.37,17.03],[17.31,16.03],[17.69,15.51],[17.9,15],[17.93,14.5],[17.66,14],[17.73,10.44],[17.84,9.92],[18.09,9.4],[17.48,8.9],[17.3,8.39],[17.37,2.23],[17.48,1.72],[17.9,1.21],[17.64,0.7],[17.61,-7.74],[18.38,-8.21],[17.84,-8.7],[17.82,-9.64],[18.67,-10.09],[19.32,-10.54],[19.86,-11.45],[20.42,-11.88],[21.77,-12.28],[21.67,-12.73],[21.38,-13.2],[21.35,-18.38],[21.62,-18.78],[21.72,-19.18],[21.57,-20.41],[21.65,-23.89],[21.48,-24.27],[13.55,-26.93],[5.54,-29.07],[-1.76,-30.53],[-7.92,-23.86],[-9.98,-21.38],[-10.15,12.92],[-10.29,13.4],[-9.99,14.88],[-9.91,15.85],[-10.43,16.76],[-9.22,18.79],[-7.89,19.39],[-6.2,20.02],[-3.88,22.11]];
  var GROUND_PLAN = { src: 'media/map_1280D8C1_3D78_92B8_41C1_CFC9F2536297_en_1.webp', aspect: 623 / 1024 };
  var DOOR = { item: 'PanoramaPlayListItem_611239D3_4009_AEEB_4191_B9455DED3DFE', yaw: 95.26, pitch: -1.44, index: 35 };
  /* Lobby arrival view: door behind, fountain ahead, reception right, lounge left
     (Panora, 15 Dec 2026). The camera call must go through rootPlayer, not tour.player. */
  var LOBBY_VIEW = { yaw: 95.26, pitch: -1.44 };
  function floorName(i) { return i === 0 ? 'Ground floor' : 'Level ' + i; }

  /* Area map. Coordinates checked against Google Maps / OpenStreetMap, Dec 2026. */
  var HOME = { name: 'Sky Tree Tower', lat: 31.37617, lng: 74.25553 };
  var CATS = [
    { id: 'hf', label: 'HF Developers', color: '#EFD271' },
    { id: 'landmark', label: 'Landmarks', color: '#F4EFE6' },
    { id: 'connect', label: 'Roads', color: '#7FB7E6' },
    { id: 'community', label: 'Communities', color: '#9AD0A5' },
    { id: 'edu', label: 'Education', color: '#B9A3F0' },
    { id: 'health', label: 'Healthcare', color: '#F08A8A' },
    { id: 'shop', label: 'Shopping & dining', color: '#F0A86B' }
  ];
  var PLACES = [
    { name: 'The Curve', cat: 'hf', lat: 31.37431, lng: 74.25497, note: 'An HF Developers project' },
    { name: 'The Ark', cat: 'landmark', lat: 31.37499, lng: 74.25535, note: 'Pine Avenue' },
    { name: 'Vertical V1', cat: 'landmark', lat: 31.37511, lng: 74.25629, note: 'V1 Business Center, Pine Avenue' },
    { name: 'Lake City Roundabout', cat: 'connect', lat: 31.36957, lng: 74.25293, note: 'Lake City Road' },
    { name: 'Ring Road Interchange', cat: 'connect', lat: 31.36951, lng: 74.25839, note: 'Lahore Ring Road at Lake City' },
    { name: 'Abdul Sattar Edhi Road', cat: 'connect', lat: 31.43705, lng: 74.25717, note: 'Towards Johar Town and Expo Centre' },
    { name: 'Raiwind Road', cat: 'connect', lat: 31.37689, lng: 74.23045 },
    { name: 'Pine Avenue', cat: 'connect', lat: 31.38224, lng: 74.25277, note: 'Sky Tree Tower’s address' },
    { name: 'Allama Iqbal International Airport', cat: 'connect', lat: 31.5195, lng: 74.40102, far: true },
    { name: 'ISL · International School Lahore', cat: 'edu', lat: 31.38255, lng: 74.25557, note: 'Pine Avenue campus' },
    { name: 'Newcastle International School', cat: 'edu', lat: 31.37574, lng: 74.25632 },
    { name: 'University of Lahore', cat: 'edu', lat: 31.39097, lng: 74.24164 },
    { name: 'Riphah International University', cat: 'edu', lat: 31.37801, lng: 74.23187 },
    { name: 'Beaconhouse National University', cat: 'edu', lat: 31.36484, lng: 74.21609 },
    { name: 'COMSATS University Lahore', cat: 'edu', lat: 31.40226, lng: 74.20942 },
    { name: 'Lake City', cat: 'community', lat: 31.35361, lng: 74.25268 },
    { name: 'DHA Rahbar', cat: 'community', lat: 31.38770, lng: 74.26635 },
    { name: 'Khayaban-e-Amin', cat: 'community', lat: 31.38139, lng: 74.26497 },
    { name: 'Valencia Town', cat: 'community', lat: 31.40667, lng: 74.25827 },
    { name: 'Fazaia Housing Scheme', cat: 'community', lat: 31.37629, lng: 74.24143 },
    { name: 'WAPDA Town', cat: 'community', lat: 31.43162, lng: 74.26350 },
    { name: 'UOL Teaching Hospital', cat: 'health', lat: 31.40273, lng: 74.23260 },
    { name: 'Hameeda Memorial Hospital', cat: 'health', lat: 31.40820, lng: 74.26027 },
    { name: 'Shaukat Khanum Cancer Hospital', cat: 'health', lat: 31.44821, lng: 74.27185 },
    { name: 'Emporium Mall', cat: 'shop', lat: 31.46703, lng: 74.26598 },
    { name: 'Expo Centre Lahore', cat: 'shop', lat: 31.46472, lng: 74.25997, note: 'Exhibitions and events' },
    { name: 'KFC & McDonald’s', cat: 'shop', lat: 31.36950, lng: 74.25090, note: 'Lake City Road' },
    { name: 'Salt’n Pepper Signature', cat: 'shop', lat: 31.36740, lng: 74.23631 },
    { name: 'Family Park', cat: 'community', lat: 31.41894, lng: 74.25513, note: 'Park' }
  ];
  var MAP_STYLE = 'https://tiles.openfreemap.org/styles/dark';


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
    chevron: svg('<path d="M6 9l6 6 6-6"/>'),
    map: svg('<path d="M9 4L3 6.5v13.5L9 17.5l6 2.5 6-2.5V4l-6 2.5L9 4z"/><path d="M9 4v13.5M15 6.5V20"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    grid: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>'),
    moon: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
    back: svg('<path d="M15 6l-6 6 6 6"/>'),
    vr: svg('<path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h13A2.5 2.5 0 0 1 21 9.5v5a2.5 2.5 0 0 1-2.5 2.5h-3.2l-1.8-2.6a1.8 1.8 0 0 0-3 0L8.7 17H5.5A2.5 2.5 0 0 1 3 14.5z"/><circle cx="8" cy="11.8" r="1.6"/><circle cx="16" cy="11.8" r="1.6"/>'),
    pano: svg('<ellipse cx="12" cy="12" rx="9" ry="4.5"/><path d="M12 7.5v9"/><circle cx="12" cy="12" r="9"/>'),
    layers: svg('<path d="M12 4l9 5-9 5-9-5 9-5z"/><path d="M3 14l9 5 9-5"/>')
  };
  function isTouch() { return window.matchMedia('(hover: none), (pointer: coarse)').matches; }
  function distKm(a, b) {
    var R = 6371, toR = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function fmtDist(km) { return km < 1 ? Math.round(km * 1000 / 10) * 10 + ' m' : (km < 10 ? km.toFixed(1) : Math.round(km)) + ' km'; }
  function loadAsset(tag, url) {
    return new Promise(function (res, rej) {
      var n = document.createElement(tag);
      if (tag === 'link') { n.rel = 'stylesheet'; n.href = url; } else { n.src = url; n.async = true; }
      n.onload = res; n.onerror = rej;
      document.head.appendChild(n);
    });
  }
  function isPhone() {
    return window.matchMedia('(max-width: 767px), (max-height: 520px) and (max-width: 1024px)').matches;
  }
  function isPhoneLandscape() {
    return window.matchMedia('(max-height: 520px) and (max-width: 1024px)').matches;
  }
  function safe(fn) { try { return fn(); } catch (e) { return undefined; } }


  /* ==========================================================================
     Experience chooser (splash) + Render experience
     The splash shows at once; the 3DVista tour keeps loading behind it.
     ========================================================================== */
  var RENDERS = {"day":{"w":1400,"h":1449,"sil":[[417,180],[435,145],[592,145],[613,180],[613,268],[643,262],[675,245],[697,245],[730,262],[762,268],[762,180],[791,145],[948,145],[965,180],[960,850],[1000,868],[1005,1205],[387,1205],[390,868],[420,850]],"lines":[1205,1058,979,860,792,757,723,680,617,554,491,428,364,301,238,175]},"night":{"w":1407,"h":2500,"sil":[[231,375],[256,327],[569,327],[587,375],[587,585],[650,577],[681,562],[743,562],[775,577],[831,585],[831,375],[850,327],[1162,327],[1187,375],[1218,637],[1218,1387],[1350,1487],[1381,1874],[1381,2230],[31,2230],[31,1874],[62,1487],[187,1387],[187,637]],"lines":[2230,1893,1718,1487,1377,1320,1265,1195,1093,991,888,786,682,580,478,376]},"dayW":{"w":2576,"h":1449,"sil":[[1042,180],[1060,145],[1217,145],[1238,180],[1238,268],[1268,262],[1300,245],[1322,245],[1355,262],[1387,268],[1387,180],[1416,145],[1573,145],[1590,180],[1585,850],[1625,868],[1630,1205],[1012,1205],[1015,868],[1045,850]],"lines":[1205,1058,979,860,792,757,723,680,617,554,491,428,364,301,238,175]},"nightW":{"w":2560,"h":1440,"sil":[[1008.1,216.0],[1022.5,188.4],[1202.7,188.4],[1213.1,216.0],[1213.1,337.0],[1249.4,332.4],[1267.3,323.7],[1303.0,323.7],[1321.4,332.4],[1353.7,337.0],[1353.7,216.0],[1364.6,188.4],[1544.3,188.4],[1558.7,216.0],[1576.6,366.9],[1576.6,798.9],[1652.6,856.5],[1670.5,1079.4],[1670.5,1284.5],[892.9,1284.5],[892.9,1079.4],[910.7,856.5],[982.7,798.9],[982.7,366.9]],"lines":[1284.5,1090.4,989.6,856.5,793.2,760.3,728.6,688.3,629.6,570.8,511.5,452.7,392.8,334.1,275.3,216.6]}};
  RENDERS.day.src = 'panora/assets/render-day.jpg'; RENDERS.night.src = 'panora/assets/render-night.jpg';
  RENDERS.dayW.src = 'panora/assets/render-day-wide.jpg'; RENDERS.nightW.src = 'panora/assets/render-night-wide.jpg';
  /* Wide screens get the full-width renders, tall screens the portrait ones. */
  function renderKey(tod) { return tod + (window.innerWidth / window.innerHeight > 1.15 ? 'W' : ''); }
  /* Floor content for the render experience. Copy is a draft: replace with the
     developer's official floor list. target: where "Enter floor" goes. */
  function renderFloor(i) {
    var f = { name: floorName(i), plan: GROUND_PLAN.src, planLabel: 'Ground floor plan' };
    if (i === 0) {
      f.zone = 'Arrival'; f.target = 'ground'; f.cta = 'Enter the hotel lobby';
      f.text = 'The arrival level on Pine Avenue. A colonnaded arcade of shopfronts frames the entrance to the hotel lobby.';
    } else if (i <= 2) {
      f.zone = 'Podium'; f.target = 'hotel'; f.cta = 'Enter floor';
      f.text = 'A podium level behind the grand arched windows of the main façade, directly above the arcade.';
    } else if (i < 14) {
      f.zone = 'Residences'; f.target = 'bed3'; f.cta = 'Enter floor';
      f.text = 'A residential level in the twin towers, with views across Pine Avenue and Lake City. Step inside a finished 3 bed apartment.';
    } else {
      f.zone = 'Top floor'; f.target = 'bed3'; f.cta = 'Enter floor';
      f.text = 'The top floor, directly beneath the crown and mansard roofs of the twin towers.';
    }
    return f;
  }

  var EXP = { ready: false, pending: null, mode: 'splash', tod: 'day', hover: -1, sel: -1 };
  function api() { return window.SkyTreeSkin; }
  window.__stOnReady = function () {
    EXP.ready = true;
    document.documentElement.classList.add('st-tour-ready');
    if (EXP.ogStatus) EXP.ogStatus.textContent = 'Ready';
    if (EXP.mode !== 'tour') api().setCovered(true);
    if (EXP.pending) { var fn = EXP.pending; EXP.pending = null; fn(); }
  };

  function bootExperience() {
    var NS = 'http://www.w3.org/2000/svg';
    function sv(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
    var touch = isTouch();

    /* ---------- Splash ---------- */
    var ogStatus = el('span', { class: 'st-exp__status', text: 'Preparing the tour…' });
    EXP.ogStatus = ogStatus;
    function card(kind, kicker, title, text, img, alt, extra) {
      var btn = el('button', { type: 'button', class: 'st-exp__enter', html: '<span>Enter</span>' + ICON.arrow });
      btn.setAttribute('aria-label', 'Enter the ' + title.toLowerCase());
      var c = el('article', { class: 'st-exp st-exp--' + kind }, [
        el('div', { class: 'st-exp__media' }, [el('img', { src: img, alt: alt, decoding: 'async' })]),
        el('div', { class: 'st-exp__body' }, [
          el('span', { class: 'st-kicker', text: kicker }),
          el('h2', { class: 'st-exp__title', text: title }),
          el('p', { class: 'st-exp__text', text: text }),
          el('div', { class: 'st-exp__actions' }, [btn, extra || null])
        ])
      ]);
      c.addEventListener('click', function (e) { if (!e.target.closest('button')) btn.click(); });
      return { card: c, btn: btn };
    }
    var cRender = card('render', 'Architectural renders', 'Render experience',
      'See the finished tower by day or by night, floor by floor.', 'panora/assets/render-day-thumb.jpg', 'Render of Sky Tree Tower by day');
    var vrSplash = el('button', { type: 'button', class: 'st-exp__vr', html: ICON.vr + '<span>View in VR</span>' });
    vrSplash.setAttribute('aria-label', 'Enter the on-ground experience in VR');
    var ogExtra = el('span', { class: 'st-exp__extra' }, [vrSplash, ogStatus]);
    var cGround = card('ground', '360° on site', 'On-ground experience',
      'Stand on Pine Avenue today and walk through the finished interiors.', 'panora/assets/onground-preview.jpg', 'Aerial 360° view of the Sky Tree Tower site', ogExtra);
    var splash = el('div', { id: 'st-splash', class: 'st-splash is-open', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Choose your experience' }, [
      el('div', { class: 'st-splash__bg', 'aria-hidden': 'true' }),
      el('header', { class: 'st-splash__head' }, [
        el('img', { class: 'st-splash__logo', src: 'panora/assets/skytree-logo-white.svg', alt: 'Sky Tree Tower' }),
        el('span', { class: 'st-brand__by', text: 'by HF Developers' })
      ]),
      el('div', { class: 'st-splash__intro' }, [
        el('h1', { class: 'st-splash__title', text: 'Choose your experience' })
      ]),
      el('div', { class: 'st-splash__cards' }, [cRender.card, cGround.card])
    ]);

    /* ---------- Render experience ---------- */
    var bgA = el('div', { class: 'st-rx__bg' });
    var imgDay = el('img', { class: 'st-rx__img is-on', alt: 'Sky Tree Tower by day', decoding: 'async' });
    var imgNight = el('img', { class: 'st-rx__img', alt: 'Sky Tree Tower by night', decoding: 'async' });
    var svgEl = sv('svg', { class: 'st-rx__svg', preserveAspectRatio: 'none' });
    var NF = RENDERS.day.lines.length - 1;
    /* One polygon per floor: the floor's slice of the tower silhouette.
       Only the hovered or selected floor is drawn. */
    var bands = [];
    for (var i = 0; i < NF; i++) { var r = sv('polygon', { class: 'st-rx__band' }); svgEl.appendChild(r); bands.push(r); }
    var stage = el('div', { class: 'st-rx__stage' }, [imgDay, imgNight, svgEl]);

    var tipK = el('span', { class: 'st-floortip__kicker' }), tipN = el('span', { class: 'st-floortip__name' }), tipH = el('span', { class: 'st-floortip__hint' });
    var tip = el('div', { class: 'st-floortip st-rx__tip' }, [tipK, tipN, tipH]);

    function segBtn(key, label, icon) {
      var b = el('button', { type: 'button', class: 'st-seg__btn', 'aria-pressed': String(key === 'day'), html: icon + '<span>' + label + '</span>' });
      b.addEventListener('click', function () { setTod(key); });
      return b;
    }
    var segDay = segBtn('day', 'Day', ICON.sun), segNight = segBtn('night', 'Night', ICON.moon);
    var seg = el('div', { class: 'st-seg', role: 'group', 'aria-label': 'Time of day' }, [segDay, segNight]);
    var rxBack = el('button', { type: 'button', class: 'st-iconbtn', 'aria-label': 'Back to experiences', title: 'Back to experiences', html: ICON.grid });
    var rxMap = el('button', { type: 'button', class: 'st-pillbtn', html: ICON.map + '<span class="st-pillbtn__text">Area map</span>' });
    rxMap.setAttribute('aria-label', 'Open area map');
    var rxGround = el('button', { type: 'button', class: 'st-pillbtn', html: ICON.pano + '<span class="st-pillbtn__text">On-ground 360°</span>' });
    rxGround.setAttribute('aria-label', 'Switch to the on-ground experience');

    var rail = el('nav', { class: 'st-rail', 'aria-label': 'Floors' });
    var railList = el('ol', { class: 'st-rail__list' });
    var railBtns = [];
    for (var k = NF - 1; k >= 0; k--) {
      (function (idx) {
        var b = el('button', { type: 'button', class: 'st-rail__btn', text: idx === 0 ? 'G' : String(idx), 'aria-label': floorName(idx) });
        b.addEventListener('click', function () { selectFloor(idx); });
        b.addEventListener('mouseenter', function () { setHov(idx, true); });
        b.addEventListener('mouseleave', function () { setHov(-1, true); });
        railBtns[idx] = b;
        railList.appendChild(el('li', null, [b]));
      })(k);
    }
    rail.appendChild(el('span', { class: 'st-rail__label', text: 'Floors' }));
    rail.appendChild(railList);

    var pK = el('span', { class: 'st-kicker' }), pN = el('h2', { class: 'st-rp__name' }), pT = el('p', { class: 'st-rp__text' });
    var pImg = el('img', { class: 'st-rp__img', alt: '', decoding: 'async' });
    var pFacts = el('dl', { class: 'st-rp__facts' });
    var pPlanLabel = el('span', { class: 'st-rp__planlabel' });
    var pEnter = el('button', { type: 'button', class: 'st-fcard__cta st-rp__enter', html: '<span>Enter floor</span>' + ICON.arrow });
    var pClose = el('button', { type: 'button', class: 'st-fcard__close', 'aria-label': 'Close floor details', html: ICON.close });
    var pPrev = el('button', { type: 'button', class: 'st-fcard__step', 'aria-label': 'Floor below', html: ICON.chevron });
    var pNext = el('button', { type: 'button', class: 'st-fcard__step st-fcard__step--up', 'aria-label': 'Floor above', html: ICON.chevron });
    var panel = el('aside', { class: 'st-rp', 'aria-label': 'Floor details', 'aria-hidden': 'true' }, [
      el('div', { class: 'st-rp__head' }, [el('div', { class: 'st-rp__titles' }, [pK, pN]), el('div', { class: 'st-fcard__steps' }, [pPrev, pNext]), pClose]),
      el('div', { class: 'st-rp__scroll' }, [
        pT,
        pFacts,
        el('div', { class: 'st-rp__plan' }, [pPlanLabel, el('div', { class: 'st-rp__frame' }, [pImg])])
      ]),
      el('div', { class: 'st-rp__foot' }, [pEnter])
    ]);
    var hint = el('div', { class: 'st-floorhint st-rx__hint', text: touch ? 'Tap a floor to explore it' : 'Hover over the tower to explore each floor' });

    var rx = el('div', { id: 'st-render', class: 'st-rx', 'aria-hidden': 'true' }, [
      bgA, stage,
      el('div', { class: 'st-scrim st-scrim--top' }),
      el('header', { class: 'st-rx__top' }, [
        el('div', { class: 'st-brand' }, [
          el('img', { class: 'st-brand__logo', src: 'panora/assets/skytree-logo-white.svg', alt: 'Sky Tree Tower' }),
          el('span', { class: 'st-brand__by', text: 'by HF Developers' })
        ]),
        seg,
        el('div', { class: 'st-rx__utils' }, [rxGround, rxMap, rxBack])
      ]),
      rail, hint, tip, panel
    ]);

    document.body.appendChild(rx);
    document.body.appendChild(splash);

    /* Layout: fit the render inside the free area (minus the open panel) */
    var box = { x: 0, y: 0, w: 0, h: 0, s: 1 };
    var curKey = '';
    function R() { return RENDERS[curKey || renderKey(EXP.tod)]; }
    function towerBox(rd) {
      var xs = rd.sil.map(function (p) { return p[0]; }), ys = rd.sil.map(function (p) { return p[1]; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      return { x0: x0, x1: x1, y0: y0, y1: y1, w: x1 - x0, h: y1 - y0 };
    }
    /* Pick the render for this screen shape; swap images when it changes */
    function syncRender() {
      var key = renderKey(EXP.tod);
      if (key === curKey) return false;
      curKey = key;
      var other = EXP.tod === 'day' ? 'night' : 'day', okey = other + (key.slice(-1) === 'W' ? 'W' : '');
      var on = EXP.tod === 'day' ? imgDay : imgNight, off = EXP.tod === 'day' ? imgNight : imgDay;
      on.src = RENDERS[key].src;
      if (off.getAttribute('src')) off.src = RENDERS[okey].src;
      bgA.style.backgroundImage = 'url(' + RENDERS[key].src + ')';
      drawOverlay();
      return true;
    }
    /* Full-bleed: the render covers the screen and the tower is kept in view,
       centred in the space left of the floor panel (or above the phone sheet). */
    function layout() {
      syncRender();
      var W = window.innerWidth, H = window.innerHeight, rd = R(), tb = towerBox(rd);
      var phone = isPhone() && !isPhoneLandscape();
      var panelOpen = EXP.sel >= 0;
      var freeR = (panelOpen && !phone) ? W - (Math.min(420, W * 0.4) + 24) : W;
      var top = phone ? 64 : 72;
      var freeB = H;
      if (phone && panelOpen) freeB = H - Math.round(Math.min(H * 0.62, panel.offsetHeight || H * 0.5)) - 8;
      var s = Math.max(W / rd.w, H / rd.h);
      // keep the whole tower visible in the free area
      var fitT = Math.min((freeR - (panelOpen && !phone ? 32 : 4)) / (tb.w * (panelOpen ? 1.08 : 1.01)), (freeB - (panelOpen ? top : 0) - 8) / (tb.h * (panelOpen ? 1.04 : 1.02)));
      if (s > fitT) s = fitT;
      var w = rd.w * s, h = rd.h * s;
      var cx = (tb.x0 + tb.w / 2) * s, cy = (tb.y0 + tb.h / 2) * s;
      var x = freeR / 2 - cx, y = (top + freeB) / 2 - cy;
      if (w >= W - 1) x = Math.min(0, Math.max(W - w, x));
      if (h >= H - 1) y = Math.min(0, Math.max(H - h, y));
      // never let the tower slip under the top bar or past the free edges
      if (panelOpen && y + tb.y0 * s < top) y = top - tb.y0 * s;
      if (x + tb.x1 * s > freeR - 12) x = freeR - 12 - tb.x1 * s;
      box.w = w; box.h = h; box.s = s; box.x = x; box.y = y;
      rx.classList.toggle('is-letterboxed', w < W - 1 || h < H - 1);
      stage.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      stage.style.width = Math.round(w) + 'px'; stage.style.height = Math.round(h) + 'px';
    }
    /* Clip the silhouette to a horizontal slab (Sutherland-Hodgman, two edges) */
    function clipY(pts, yv, keepAbove) {
      var out = [];
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        var ina = keepAbove ? a[1] <= yv : a[1] >= yv, inb = keepAbove ? b[1] <= yv : b[1] >= yv;
        if (ina) out.push(a);
        if (ina !== inb) { var t = (yv - a[1]) / (b[1] - a[1]); out.push([a[0] + t * (b[0] - a[0]), yv]); }
      }
      return out;
    }
    function drawOverlay() {
      var rd = R();
      svgEl.setAttribute('viewBox', '0 0 ' + rd.w + ' ' + rd.h);
      for (var i = 0; i < NF; i++) {
        var poly = clipY(clipY(rd.sil, rd.lines[i], true), rd.lines[i + 1], false);
        bands[i].setAttribute('points', poly.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '));
      }
    }
    function polyHas(pts, x, y) {
      var c = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
      }
      return c;
    }
    function hitAt(cx, cy) {
      var rd = R();
      var x = (cx - box.x) / box.s, y = (cy - box.y) / box.s;
      if (x < 0 || y < 0 || x > rd.w || y > rd.h || !polyHas(rd.sil, x, y)) return -1;
      for (var i = 0; i < NF; i++) if (y <= rd.lines[i] && y >= rd.lines[i + 1]) return i;
      return -1;
    }

    function setHov(i, fromRail) {
      if (i === EXP.hover && !fromRail) return;
      if (EXP.hover >= 0) { bands[EXP.hover].classList.remove('is-hover'); railBtns[EXP.hover].classList.remove('is-hover'); }
      EXP.hover = i;
      rx.classList.toggle('is-hovering', i >= 0);
      rx.classList.toggle('st-pointer', i >= 0 && !fromRail);
      if (i < 0) { tip.classList.remove('is-visible'); return; }
      bands[i].classList.add('is-hover'); railBtns[i].classList.add('is-hover');
      var f = renderFloor(i);
      tipK.textContent = f.zone; tipN.textContent = f.name;
      tipH.textContent = touch ? 'Tap for details' : 'Click for details';
      tip.classList.add('is-visible');
      hint.classList.add('is-gone');
      if (fromRail) placeTipAtBand(i);
    }
    function placeTip(x, y) {
      var w = tip.offsetWidth, h = tip.offsetHeight, W = window.innerWidth, H = window.innerHeight;
      var tx = x + 18, ty = y - h - 12;
      if (tx + w > W - 12) tx = x - w - 18;
      tx = Math.max(12, tx); ty = Math.max(12, Math.min(H - h - 12, ty));
      tip.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px)';
    }
    function placeTipAtBand(i) {
      var rd = R();
      var xs = rd.sil.map(function (p) { return p[0]; });
      var xr = box.x + Math.max.apply(null, xs) * box.s;
      var ym = box.y + (rd.lines[i] + rd.lines[i + 1]) / 2 * box.s;
      placeTip(xr - 6, ym + tip.offsetHeight / 2 + 6);
    }

    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var i = hitAt(e.clientX, e.clientY);
      setHov(i, false);
      if (i >= 0) placeTip(e.clientX, e.clientY);
    });
    stage.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') setHov(-1, false); });
    stage.addEventListener('click', function (e) {
      var i = hitAt(e.clientX, e.clientY);
      if (i >= 0) selectFloor(i); else if (EXP.sel >= 0 && touch) closePanel();
    });

    function selectFloor(i) {
      if (EXP.sel >= 0) { bands[EXP.sel].classList.remove('is-selected'); railBtns[EXP.sel].removeAttribute('aria-current'); }
      EXP.sel = i;
      bands[i].classList.add('is-selected'); railBtns[i].setAttribute('aria-current', 'true');
      var f = renderFloor(i);
      pK.textContent = f.zone; pN.textContent = f.name; pT.textContent = f.text;
      pImg.src = f.plan; pImg.alt = f.planLabel + ' for ' + f.name; pPlanLabel.textContent = f.planLabel;
      pEnter.querySelector('span').textContent = f.cta;
      var TOUR_NAMES = { ground: 'Hotel Lobby', hotel: 'Hotel Lobby', aptlobby: 'Apartment Lobby', bed3: '3 Bed Apartment' };
      pFacts.innerHTML = '';
      [['Level', i === 0 ? 'G' : String(i)], ['Zone', f.zone], ['360\u00b0 tour', TOUR_NAMES[f.target]]].forEach(function (r) {
        pFacts.appendChild(el('div', { class: 'st-rp__fact' }, [el('dt', { text: r[0] }), el('dd', { text: r[1] })]));
      });
      pPrev.disabled = i <= 0; pNext.disabled = i >= NF - 1;
      panel.classList.add('is-open'); panel.setAttribute('aria-hidden', 'false');
      rx.classList.add('has-panel');
      hint.classList.add('is-gone');
      if (touch) setHov(-1, true);
      layout();
    }
    function closePanel() {
      if (EXP.sel < 0) return;
      bands[EXP.sel].classList.remove('is-selected'); railBtns[EXP.sel].removeAttribute('aria-current');
      EXP.sel = -1;
      panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true');
      rx.classList.remove('has-panel');
      layout();
    }
    pClose.addEventListener('click', closePanel);
    pPrev.addEventListener('click', function () { if (EXP.sel > 0) selectFloor(EXP.sel - 1); });
    pNext.addEventListener('click', function () { if (EXP.sel < NF - 1) selectFloor(EXP.sel + 1); });
    pEnter.addEventListener('click', function () {
      var f = renderFloor(EXP.sel);
      enterTour(function () {
        if (f.target === 'ground') api().enterGround(); else api().goTo(f.target);
      }, pEnter);
    });

    function setTod(t) {
      if (t === EXP.tod) return;
      EXP.tod = t;
      segDay.setAttribute('aria-pressed', String(t === 'day')); segNight.setAttribute('aria-pressed', String(t === 'night'));
      imgDay.classList.toggle('is-on', t === 'day'); imgNight.classList.toggle('is-on', t === 'night');
      rx.classList.toggle('is-night', t === 'night');
      curKey = ''; layout();
    }

    /* ---------- Mode switching ---------- */
    function show(mode) {
      EXP.mode = mode;
      splash.classList.toggle('is-open', mode === 'splash');
      splash.setAttribute('aria-hidden', String(mode !== 'splash'));
      rx.classList.toggle('is-open', mode === 'render');
      rx.setAttribute('aria-hidden', String(mode !== 'render'));
      document.documentElement.classList.toggle('st-in-tour', mode === 'tour');
      if (api()) api().setCovered(mode !== 'tour');
      if (mode === 'render') layout();
    }
    function enterTour(action, btn) {
      if (!EXP.ready) {
        if (btn) btn.classList.add('is-waiting');
        ogStatus.textContent = 'Preparing the tour…';
        EXP.pending = function () { if (btn) btn.classList.remove('is-waiting'); enterTour(action); };
        return;
      }
      if (action) action();
      show('tour');
    }
    cRender.btn.addEventListener('click', function () { show('render'); });
    cGround.btn.addEventListener('click', function () { enterTour(function () { if (api().state.pano !== api().aerialId) api().toAerial(); }, cGround.btn); });
    rxBack.addEventListener('click', function () { show('splash'); });
    vrSplash.addEventListener('click', function () { enterTour(function () { if (api().state.pano !== api().aerialId) api().toAerial(); api().toggleVR(); }, vrSplash); });
    rxGround.addEventListener('click', function () { enterTour(function () { api().toAerial(); }, rxGround); });
    rxMap.addEventListener('click', function () { if (api()) api().openAreaMap(); else { EXP.pending = function () { api().openAreaMap(); }; } });

    document.addEventListener('keydown', function (e) {
      if (EXP.mode !== 'render') return;
      if (e.key === 'Escape' && EXP.sel >= 0 && !(api() && api().state.mapOpen)) closePanel();
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && EXP.sel >= 0 && !/input|textarea/i.test(e.target.tagName)) {
        e.preventDefault(); selectFloor(Math.max(0, Math.min(NF - 1, EXP.sel + (e.key === 'ArrowUp' ? 1 : -1))));
      }
    });
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 80); });

    layout();
    // Warm the night render after the day one
    imgDay.addEventListener('load', function () { setTimeout(function () { if (!imgNight.getAttribute('src')) imgNight.src = RENDERS[renderKey('night')].src; }, 1500); });
    window.SkyTreeExperience = { openSplash: function () { show('splash'); }, openRender: function () { show('render'); }, selectFloor: selectFloor, setTod: setTod, state: EXP, hitAt: hitAt, box: box };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootExperience); else bootExperience();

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
      mapOpen: false,
      covered: true,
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
    var expBtn = el('button', { type: 'button', class: 'st-iconbtn st-iconbtn--exp', 'aria-label': 'Choose experience', title: 'Choose experience', html: ICON.grid });
    expBtn.addEventListener('click', function () { if (window.SkyTreeExperience) window.SkyTreeExperience.openSplash(); });
    utils.appendChild(expBtn);
    /* 3DVista VR (headset / cardboard). Must run inside the click for WebXR. */
    var vrBtn = el('button', { type: 'button', class: 'st-iconbtn st-iconbtn--vr', 'aria-label': 'View in VR', title: 'View in VR', html: ICON.vr });
    vrBtn.addEventListener('click', function () { toggleVR(); });
    utils.insertBefore(vrBtn, expBtn);
    function toggleVR() { safe(function () { rp.toggleVR(); }); }
    var mapBtn = el('button', { type: 'button', class: 'st-pillbtn st-pillbtn--map', 'aria-haspopup': 'dialog', html: ICON.map + '<span class="st-pillbtn__text">Area map</span>' });
    mapBtn.setAttribute('aria-label', 'Open area map');
    utils.appendChild(mapBtn);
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
    function landmarksActive() { return state.pano === AERIAL && state.landmarksOn && !state.mapOpen && !state.covered; }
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


    /* ---------- Floors on the Aerial ---------- */
    var NS = 'http://www.w3.org/2000/svg';
    function sv(tag, attrs) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
    var floorLayer = el('div', { class: 'st-floors is-off', 'aria-hidden': 'true' });
    root.insertBefore(floorLayer, lmLayer);
    var fSvg = sv('svg', { class: 'st-floors__svg' });
    var fDefs = sv('defs', {});
    var fClip = sv('clipPath', { id: 'st-tower-clip' });
    var fClipPoly = sv('polygon', {});
    fClip.appendChild(fClipPoly); fDefs.appendChild(fClip); fSvg.appendChild(fDefs);
    var fGroup = sv('g', { 'clip-path': 'url(#st-tower-clip)' });
    var NFLOORS = FLOOR_LINES.length - 1;
    var bandEls = [];
    for (var fi = 0; fi < NFLOORS; fi++) {
      var bp = sv('polygon', { class: 'st-floor' + (fi === 0 ? ' st-floor--ground' : '') });
      fGroup.appendChild(bp); bandEls.push(bp);
    }
    var lineEls = FLOOR_LINES.map(function () { var l = sv('polyline', { class: 'st-floor__line' }); fGroup.appendChild(l); return l; });
    fSvg.appendChild(fGroup);
    var silOutline = sv('polygon', { class: 'st-floors__outline' });
    fSvg.appendChild(silOutline);
    floorLayer.appendChild(fSvg);
    var tipKicker = el('span', { class: 'st-floortip__kicker' });
    var tipName = el('span', { class: 'st-floortip__name' });
    var tipHint = el('span', { class: 'st-floortip__hint' });
    var floorTip = el('div', { class: 'st-floortip' }, [tipKicker, tipName, tipHint]);
    floorLayer.appendChild(floorTip);
    var floorHint = el('div', { class: 'st-floorhint', text: isTouch() ? 'Tap a floor to explore' : 'Hover over the tower to explore each floor' });
    floorLayer.appendChild(floorHint);
    var floorHintTimer = 0;

    var fState = { proj: null, sil: null, hover: -1, pointerIn: false, px: 0, py: 0, refSign: 0, seen: false };

    function projPt(p, vr) {
      var s = safe(function () { return panoPlayer.getScreenPosition(p[0], p[1]); });
      if (!s || !isFinite(s.x) || !isFinite(s.y)) return null;
      return [vr.left + s.x, vr.top + s.y];
    }
    function polyArea(pts) { var a = 0; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]); return a; }
    function ptIn(pts, x, y) {
      var c = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
      }
      return c;
    }
    function ptsAttr(pts) { return pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }

    function projectFloors() {
      var vr = viewerEl.getBoundingClientRect();
      var W = window.innerWidth, H = window.innerHeight;
      var sil = [], ok = true;
      for (var i = 0; i < TOWER_SIL.length && ok; i++) { var q = projPt(TOWER_SIL[i], vr); if (!q) ok = false; else sil.push(q); }
      var lines = [];
      for (var k = 0; k < FLOOR_LINES.length && ok; k++) {
        var ln = [];
        for (var m = 0; m < 3 && ok; m++) { var r = projPt(FLOOR_LINES[k][m], vr); if (!r) ok = false; else ln.push(r); }
        lines.push(ln);
      }
      // A rectilinear view mirrors points behind the camera: the outline's winding flips
      if (ok) {
        var sign = polyArea(sil) > 0 ? 1 : -1;
        if (!fState.refSign) fState.refSign = sign;
        if (sign !== fState.refSign) ok = false;
      }
      if (ok) {
        var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
        sil.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
        if (maxX < 0 || minX > W || maxY < 0 || minY > H || (maxX - minX) > W * 8) ok = false;
      }
      if (!ok) { fState.proj = null; fState.sil = null; fSvg.style.visibility = 'hidden'; return; }
      fSvg.style.visibility = '';
      fState.sil = sil;
      var bands = [];
      for (var b = 0; b < NFLOORS; b++) {
        var lo = lines[b], hi = lines[b + 1];
        bands.push([lo[0], lo[1], lo[2], hi[2], hi[1], hi[0]]);
      }
      fState.proj = bands;
      fClipPoly.setAttribute('points', ptsAttr(sil));
      silOutline.setAttribute('points', ptsAttr(sil));
      bands.forEach(function (pts, idx) { bandEls[idx].setAttribute('points', ptsAttr(pts)); });
      lines.forEach(function (ln, idx) { lineEls[idx].setAttribute('points', ptsAttr(ln)); });
    }

    function hitFloor(x, y) {
      if (!fState.proj || !fState.sil || !ptIn(fState.sil, x, y)) return -1;
      for (var i = 0; i < fState.proj.length; i++) if (ptIn(fState.proj[i], x, y)) return i;
      return -1;
    }

    function setHover(i) {
      if (i === fState.hover) { if (i >= 0) placeTip(); return; }
      if (fState.hover >= 0) bandEls[fState.hover].classList.remove('is-hover');
      fState.hover = i;
      floorLayer.classList.toggle('is-hovering', i >= 0);
      document.body.classList.toggle('st-floor-cursor', i >= 0);
      if (i < 0) { floorTip.classList.remove('is-visible'); return; }
      bandEls[i].classList.add('is-hover');
      tipKicker.textContent = i === 0 ? 'Hotel lobby' : (i <= 2 ? 'Podium' : (i === NFLOORS - 1 ? 'Top floor' : 'Tower'));
      tipName.textContent = floorName(i);
      tipHint.textContent = i === 0 ? (isTouch() ? 'Tap to go inside' : 'Click to go inside') : (isTouch() ? 'Tap for the floor plan' : 'Click for the floor plan');
      floorTip.classList.add('is-visible');
      if (!fState.seen) { fState.seen = true; floorHint.classList.add('is-gone'); }
      placeTip();
    }
    function placeTip() {
      var W = window.innerWidth, H = window.innerHeight;
      var w = floorTip.offsetWidth, h = floorTip.offsetHeight;
      var x, y;
      if (fState.pointerIn && !isTouch()) { x = fState.px + 18; y = fState.py - h - 14; }
      else {
        var pts = fState.proj && fState.proj[fState.hover];
        if (!pts) return;
        x = Math.max(pts[2][0], pts[3][0]) + 14; y = (pts[2][1] + pts[3][1]) / 2 - h / 2;
      }
      if (x + w > W - 12) x = (fState.pointerIn ? fState.px - w - 18 : W - w - 12);
      x = Math.max(12, x); y = Math.max(12, Math.min(H - h - 12, y));
      floorTip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    }

    function floorsActive() { return state.pano === AERIAL && !state.mapOpen && !state.covered; }
    var fRaf = 0;
    function fTick() {
      fRaf = 0;
      if (!floorsActive()) return;
      projectFloors();
      if (fState.pointerIn) setHover(hitFloor(fState.px, fState.py));
      else if (fState.hover >= 0) placeTip();
      fRaf = requestAnimationFrame(fTick);
    }
    function syncFloors() {
      var on = floorsActive();
      floorLayer.classList.toggle('is-off', !on);
      if (on) {
        if (!fRaf) fRaf = requestAnimationFrame(fTick);
        if (!fState.seen) {
          floorHint.classList.remove('is-gone');
          clearTimeout(floorHintTimer);
          floorHintTimer = setTimeout(function () { floorHint.classList.add('is-gone'); }, 9000);
        }
      } else {
        if (fRaf) cancelAnimationFrame(fRaf); fRaf = 0;
        setHover(-1);
        closeFloorCard(true);
      }
    }

    function overSkinUi(t) { return !!(t && t.closest && t.closest('.st-interactive, .st-fcard, .st-areamap')); }
    var downAt = null;
    window.addEventListener('pointermove', function (e) {
      if (!floorsActive()) return;
      if (overSkinUi(e.target) || !viewerEl.contains(e.target)) { fState.pointerIn = false; if (e.pointerType === 'mouse') setHover(-1); return; }
      if (e.pointerType !== 'mouse' && !downAt) return;
      fState.pointerIn = e.pointerType === 'mouse';
      fState.px = e.clientX; fState.py = e.clientY;
      if (e.pointerType === 'mouse') setHover(hitFloor(e.clientX, e.clientY));
    }, { passive: true });
    document.addEventListener('mouseleave', function () { fState.pointerIn = false; setHover(-1); });
    window.addEventListener('pointerdown', function (e) {
      if (!floorsActive() || overSkinUi(e.target) || !viewerEl.contains(e.target)) { downAt = null; return; }
      downAt = { x: e.clientX, y: e.clientY, t: Date.now() };
    }, { passive: true, capture: true });
    window.addEventListener('pointerup', function (e) {
      var d = downAt; downAt = null;
      if (!d || !floorsActive()) return;
      if (Math.abs(e.clientX - d.x) > 8 || Math.abs(e.clientY - d.y) > 8 || Date.now() - d.t > 700) return;
      var i = hitFloor(e.clientX, e.clientY);
      if (i < 0) { if (e.pointerType !== 'mouse') setHover(-1); return; }
      if (e.pointerType !== 'mouse') { fState.pointerIn = false; setHover(i); }
      activateFloor(i);
    }, { passive: true, capture: true });

    function enterGround() {
      live.textContent = 'Going inside: Hotel Lobby';
      var item = g(DOOR.item);
      var hfov = safe(function () { return TDV.Player.DEFAULT_PANORAMA_HFOV; }) || 100;
      safe(function () { rp.setPanoramaCameraWithSpot(mainPL, item, LOBBY_VIEW.yaw, LOBBY_VIEW.pitch, hfov); });
      mainPL.set('selectedIndex', DOOR.index);
    }
    function activateFloor(i) {
      if (i === 0) { closeFloorCard(true); setTimeout(enterGround, 180); return; }
      openFloorCard(i);
    }

    /* Floor card: shows the ground floor plan for every level */
    var fcKicker = el('span', { class: 'st-kicker' });
    var fcName = el('span', { class: 'st-fcard__name' });
    var fcClose = el('button', { type: 'button', class: 'st-fcard__close', 'aria-label': 'Close floor plan', html: ICON.close });
    var fcImg = el('img', { class: 'st-fcard__img', alt: 'Ground floor plan', loading: 'lazy', decoding: 'async' });
    var fcCaption = el('p', { class: 'st-fcard__caption' });
    var fcGo = el('button', { type: 'button', class: 'st-fcard__cta', html: '<span>Explore the ground floor</span>' + ICON.arrow });
    var fcPrev = el('button', { type: 'button', class: 'st-fcard__step', 'aria-label': 'Floor below', html: ICON.chevron });
    var fcNext = el('button', { type: 'button', class: 'st-fcard__step st-fcard__step--up', 'aria-label': 'Floor above', html: ICON.chevron });
    var floorCard = el('section', { class: 'st-fcard', role: 'dialog', 'aria-label': 'Floor plan', 'aria-hidden': 'true' }, [
      el('div', { class: 'st-fcard__head' }, [
        el('div', { class: 'st-fcard__titles' }, [fcKicker, fcName]),
        el('div', { class: 'st-fcard__steps' }, [fcPrev, fcNext]),
        fcClose
      ]),
      el('div', { class: 'st-fcard__frame' }, [fcImg]),
      fcCaption,
      fcGo
    ]);
    root.appendChild(floorCard);
    var fcLevel = -1;
    function openFloorCard(i) {
      fcLevel = i;
      if (!fcImg.getAttribute('src')) fcImg.src = GROUND_PLAN.src;
      fcKicker.textContent = i === 0 ? 'Arrival' : (i <= 2 ? 'Podium' : (i === NFLOORS - 1 ? 'Top floor' : 'Tower'));
      fcName.textContent = floorName(i);
      fcCaption.textContent = 'Showing the ground floor plan.';
      fcPrev.disabled = i <= 1; fcNext.disabled = i >= NFLOORS - 1;
      floorCard.classList.add('is-open');
      floorCard.setAttribute('aria-hidden', 'false');
      bandEls.forEach(function (b, k) { b.classList.toggle('is-selected', k === i); });
      live.textContent = floorName(i) + ' floor plan';
    }
    function closeFloorCard(silent) {
      if (fcLevel < 0) return;
      fcLevel = -1;
      floorCard.classList.remove('is-open');
      floorCard.setAttribute('aria-hidden', 'true');
      bandEls.forEach(function (b) { b.classList.remove('is-selected'); });
      if (!silent) live.textContent = 'Floor plan closed';
    }
    fcClose.addEventListener('click', function () { closeFloorCard(); });
    fcPrev.addEventListener('click', function () { if (fcLevel > 1) openFloorCard(fcLevel - 1); });
    fcNext.addEventListener('click', function () { if (fcLevel < NFLOORS - 1) openFloorCard(fcLevel + 1); });
    fcGo.addEventListener('click', function () { closeFloorCard(true); enterGround(); });

    /* ---------- Area map ---------- */
    var amClose = el('button', { type: 'button', class: 'st-am__close', 'aria-label': 'Close area map', html: ICON.close });
    var amChips = el('div', { class: 'st-am__chips', role: 'group', 'aria-label': 'Filter places' });
    var amList = el('ul', { class: 'st-am__list' });
    var amCount = el('span', { class: 'st-am__count' });
    var amMapEl = el('div', { class: 'st-am__map' });
    var amStatus = el('div', { class: 'st-am__status', role: 'status' });
    var amSheetToggle = el('button', { type: 'button', class: 'st-am__grab', 'aria-label': 'Show or hide the list of places' });
    var amPanel = el('aside', { class: 'st-am__panel', tabindex: '-1', 'aria-label': 'Places near Sky Tree Tower' }, [
      amSheetToggle,
      el('div', { class: 'st-am__head' }, [
        el('div', { class: 'st-am__titles' }, [
          el('span', { class: 'st-kicker', text: 'The neighbourhood' }),
          el('h2', { class: 'st-am__title', text: 'Around Sky Tree Tower' })
        ]),
        amClose
      ]),
      amChips,
      el('div', { class: 'st-am__meta' }, [amCount, el('span', { class: 'st-am__note', text: 'Straight-line distance from the tower' })]),
      amList
    ]);
    var areaMap = el('div', { class: 'st-areamap', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Area map', 'aria-hidden': 'true' }, [amMapEl, amStatus, amPanel]);
    document.body.appendChild(areaMap);

    var catById = {}; CATS.forEach(function (c) { catById[c.id] = c; });
    PLACES.forEach(function (p) { p.km = distKm(HOME, p); });
    var amFilter = 'all', amMap = null, amMarkers = [], amSelected = null, amPopup = null, amLoading = null;

    var chipDefs = [{ id: 'all', label: 'All' }].concat(CATS);
    var chipEls = chipDefs.map(function (c) {
      var b = el('button', { type: 'button', class: 'st-chip', 'aria-pressed': String(c.id === 'all'), 'data-cat': c.id }, [
        c.color ? el('span', { class: 'st-chip__dot', style: 'background:' + c.color }) : null,
        el('span', { text: c.label })
      ]);
      b.addEventListener('click', function () { setFilter(c.id); });
      amChips.appendChild(b);
      return b;
    });

    var rows = PLACES.slice().sort(function (a, b) { return a.km - b.km; }).map(function (p) {
      var c = catById[p.cat];
      var btn = el('button', { type: 'button', class: 'st-place' }, [
        el('span', { class: 'st-place__dot', style: 'background:' + c.color }),
        el('span', { class: 'st-place__text' }, [
          el('span', { class: 'st-place__name', text: p.name }),
          el('span', { class: 'st-place__cat', text: c.label + (p.note ? ' · ' + p.note : '') })
        ]),
        el('span', { class: 'st-place__dist', text: fmtDist(p.km) })
      ]);
      btn.addEventListener('click', function () { selectPlace(p, true); });
      p.row = btn;
      var li = el('li', null, [btn]); p.li = li; amList.appendChild(li);
      return p;
    });

    function setFilter(id) {
      amFilter = id;
      chipEls.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cat') === id)); });
      var n = 0;
      PLACES.forEach(function (p) {
        var on = id === 'all' || p.cat === id;
        p.li.hidden = !on; if (on) n++;
        if (p.marker) p.marker.getElement().classList.toggle('is-hidden', !on);
      });
      amCount.textContent = n + (n === 1 ? ' place' : ' places');
      if (amSelected && !(id === 'all' || amSelected.cat === id)) deselect();
      fitToFilter();
    }

    function fitToFilter() {
      if (!amMap) return;
      var pts = PLACES.filter(function (p) { return (amFilter === 'all' || p.cat === amFilter) && !p.far; });
      if (amFilter !== 'all' && !pts.length) pts = PLACES.filter(function (p) { return p.cat === amFilter; });
      var b = new maplibregl.LngLatBounds([HOME.lng, HOME.lat], [HOME.lng, HOME.lat]);
      pts.forEach(function (p) { b.extend([p.lng, p.lat]); });
      amMap.fitBounds(b, { padding: mapPadding(), maxZoom: 15.5, duration: 700 });
    }
    function mapPadding() {
      var phone = isPhone() && !isPhoneLandscape();
      var panelW = amPanel.offsetWidth;
      if (phone) return { top: 70, bottom: Math.round(window.innerHeight * 0.46), left: 40, right: 40 };
      return { top: 70, bottom: 60, left: panelW + 70, right: 70 };
    }

    function deselect() {
      if (amSelected) { amSelected.row.classList.remove('is-active'); if (amSelected.marker) amSelected.marker.getElement().classList.remove('is-active'); }
      amSelected = null;
      if (amPopup) { amPopup.remove(); amPopup = null; }
      if (amMap && amMap.getSource('st-link')) amMap.getSource('st-link').setData({ type: 'FeatureCollection', features: [] });
    }
    function selectPlace(p, fly) {
      deselect();
      amSelected = p;
      p.row.classList.add('is-active');
      if (!amMap) return;
      if (p.marker) p.marker.getElement().classList.add('is-active');
      var c = catById[p.cat];
      var html = '<span class="st-pop__cat" style="color:' + c.color + '">' + c.label + '</span>' +
        '<span class="st-pop__name">' + p.name.replace(/</g, '&lt;') + '</span>' +
        (p.note ? '<span class="st-pop__note">' + p.note.replace(/</g, '&lt;') + '</span>' : '') +
        '<span class="st-pop__dist">' + fmtDist(p.km) + ' from Sky Tree Tower</span>';
      amPopup = new maplibregl.Popup({ offset: 16, closeButton: false, className: 'st-pop', maxWidth: '260px' }).setLngLat([p.lng, p.lat]).setHTML(html).addTo(amMap);
      if (amMap.getSource('st-link')) amMap.getSource('st-link').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[HOME.lng, HOME.lat], [p.lng, p.lat]] } });
      if (fly) {
        var b = new maplibregl.LngLatBounds([HOME.lng, HOME.lat], [HOME.lng, HOME.lat]); b.extend([p.lng, p.lat]);
        amMap.fitBounds(b, { padding: mapPadding(), maxZoom: 15.5, duration: 800 });
      }
      if (isPhone() && !isPhoneLandscape()) areaMap.classList.remove('is-sheet-open');
    }

    function markerEl(p, home) {
      var n = el('button', { type: 'button', class: 'st-mk' + (home ? ' st-mk--home' : ''), 'aria-label': home ? HOME.name : p.name });
      if (home) { n.appendChild(el('span', { class: 'st-mk__diamond' })); n.appendChild(el('span', { class: 'st-mk__label', text: HOME.name })); }
      else { n.style.setProperty('--c', catById[p.cat].color); n.appendChild(el('span', { class: 'st-mk__dot' })); n.appendChild(el('span', { class: 'st-mk__label', text: p.name })); }
      return n;
    }

    function buildMap() {
      if (amLoading) return amLoading;
      amStatus.textContent = 'Loading map…'; amStatus.classList.add('is-on');
      amLoading = loadAsset('link', 'panora/vendor/maplibre-gl.css?v=4.7.1')
        .then(function () { return window.maplibregl ? null : loadAsset('script', 'panora/vendor/maplibre-gl.js?v=4.7.1'); })
        .then(function () {
          amMap = new maplibregl.Map({
            container: amMapEl, style: MAP_STYLE, center: [HOME.lng, HOME.lat], zoom: 13.4,
            attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, cooperativeGestures: false
          });
          amMap.touchZoomRotate.disableRotation();
          amMap.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
          var failTimer = setTimeout(function () { if (!amMap.isStyleLoaded()) { amStatus.textContent = 'The map is taking a while to load. Check your connection.'; } }, 10000);
          amMap.on('error', function (e) { if (!amMap.isStyleLoaded()) amStatus.textContent = 'The map could not load. Check your connection and try again.'; });
          amMap.on('load', function () {
            clearTimeout(failTimer);
            amStatus.classList.remove('is-on');
            amMap.addSource('st-link', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
            amMap.addLayer({ id: 'st-link', type: 'line', source: 'st-link', paint: { 'line-color': '#EFD271', 'line-width': 1.6, 'line-dasharray': [2, 2], 'line-opacity': 0.9 } });
            amMap.addSource('st-ring', { type: 'geojson', data: ringGeo(HOME, [1, 3, 5]) });
            amMap.addLayer({ id: 'st-ring', type: 'line', source: 'st-ring', paint: { 'line-color': 'rgba(239,210,113,0.28)', 'line-width': 1 } });
            amMap.addLayer({ id: 'st-ring-label', type: 'symbol', source: 'st-ring', filter: ['==', '$type', 'Point'],
              layout: { 'text-field': ['get', 'label'], 'text-size': 11, 'text-font': ['Noto Sans Regular'], 'text-allow-overlap': false },
              paint: { 'text-color': 'rgba(239,210,113,0.75)', 'text-halo-color': 'rgba(10,10,12,0.9)', 'text-halo-width': 1.2 } });
            fitToFilter();
          });
          PLACES.forEach(function (p) {
            var mEl = markerEl(p);
            mEl.addEventListener('click', function (e) { e.stopPropagation(); selectPlace(p, false); });
            p.marker = new maplibregl.Marker({ element: mEl, anchor: 'center' }).setLngLat([p.lng, p.lat]).addTo(amMap);
          });
          var hEl = markerEl(HOME, true);
          new maplibregl.Marker({ element: hEl, anchor: 'bottom' }).setLngLat([HOME.lng, HOME.lat]).addTo(amMap);
          amMap.on('click', function () { deselect(); });
          setFilter(amFilter);
        })
        .catch(function () { amStatus.textContent = 'The map could not load. Check your connection and try again.'; amLoading = null; });
      return amLoading;
    }
    function ringGeo(c, kms) {
      var feats = [];
      kms.forEach(function (km) {
        var coords = [], dLat = km / 110.574, dLng = km / (111.32 * Math.cos(c.lat * Math.PI / 180));
        for (var a = 0; a <= 64; a++) { var t = a / 64 * 2 * Math.PI; coords.push([c.lng + dLng * Math.sin(t), c.lat + dLat * Math.cos(t)]); }
        feats.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } });
        feats.push({ type: 'Feature', properties: { label: km + ' km' }, geometry: { type: 'Point', coordinates: [c.lng, c.lat + dLat] } });
      });
      return { type: 'FeatureCollection', features: feats };
    }

    var lastFocus = null;
    function openAreaMap() {
      lastFocus = document.activeElement;
      state.mapOpen = true;
      areaMap.classList.add('is-open');
      areaMap.setAttribute('aria-hidden', 'false');
      root.classList.add('is-behind');
      mapBtn.setAttribute('aria-expanded', 'true');
      if (!isPhone() || isPhoneLandscape()) areaMap.classList.add('is-sheet-open');
      syncFloors(); syncLandmarks();
      buildMap().then(function () { if (amMap) { amMap.resize(); fitToFilter(); } });
      setTimeout(function () { amPanel.focus({ preventScroll: true }); }, 50);
    }
    function closeAreaMap() {
      state.mapOpen = false;
      areaMap.classList.remove('is-open');
      areaMap.setAttribute('aria-hidden', 'true');
      root.classList.remove('is-behind');
      mapBtn.setAttribute('aria-expanded', 'false');
      syncFloors(); syncLandmarks();
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    mapBtn.addEventListener('click', openAreaMap);
    amClose.addEventListener('click', closeAreaMap);
    amSheetToggle.addEventListener('click', function () { areaMap.classList.toggle('is-sheet-open'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (state.mapOpen) closeAreaMap(); else if (fcLevel >= 0) closeFloorCard(); }
    });
    setFilter('all');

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
      if (a.entry === DOOR.index) { enterGround(); return; }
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
      syncFloors();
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
      var hasPlan = !!(a && a.map) && !state.covered;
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
    planHead.addEventListener('click', function () { togglePlan(); });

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
      if ((e.key === 'm' || e.key === 'M') && !plan.hidden && !state.mapOpen) togglePlan();
    });

    // Fonts change card sizes: re-measure once they're in
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measureLandmarks(); });

    // The start sequence switches maps a few times; settle after it
    onMediaChange();
    [300, 1200, 2500].forEach(function (t) { setTimeout(onMediaChange, t); });

    requestAnimationFrame(function () { root.classList.add('is-ready'); });
    function setCovered(v) {
      state.covered = !!v;
      root.classList.toggle('is-covered', state.covered);
      if (state.covered) { closeFloorCard(true); if (mapViewer.get('visible')) mapViewer.set('visible', false); }
      else applyPlan();
      syncLandmarks(); syncFloors();
    }
    root.classList.add('is-covered');
    window.SkyTreeSkin = { toggleVR: toggleVR, state: state, goTo: goTo, applyPlan: applyPlan, openAreaMap: openAreaMap, closeAreaMap: closeAreaMap, openFloorCard: openFloorCard, hitFloor: hitFloor, floors: fState, places: PLACES, enterGround: enterGround, setCovered: setCovered, aerialId: AERIAL, toAerial: function () { mainPL.set('selectedIndex', AREAS.exterior.entry); } };
    if (typeof window.__stOnReady === 'function') window.__stOnReady();
  }
})();
