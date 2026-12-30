/* attacks.js
 *
 * Generates simulated DDoS attack events for the globe visualization.
 *
 * Design choices:
 *   - Cities are a small hand-picked set covering every inhabited continent so
 *     arcs spread visually rather than clustering on one hemisphere.
 *   - getRandomSources() / getRandomTargets() are pure functions of the seed
 *     for the current UTC day. Pull to refresh with a different day's traffic
 *     pattern. Within a session we keep streaming using time-based PRNG so the
 *     rate feels alive but is still deterministic given (seed, t).
 *   - Event sizes follow an exponential distribution: most attacks are small,
 *     a few are very large. This matches published DDoS size distributions and
 *     is the single best signal that the visualization is "real"-feeling.
 *
 * Exposes window.DDoS namespace.
 */
(function () {
  'use strict';

  // [name, country, lat, lon]. Latitudes and longitudes are real city
  // coordinates; the names and country codes are used purely for display.
  var CITIES = [
    ['New York',     'us', 40.7128,  -74.0060],
    ['Los Angeles',  'us', 34.0522, -118.2437],
    ['Chicago',      'us', 41.8781,  -87.6298],
    ['Dallas',       'us', 32.7767,  -96.7970],
    ['Toronto',      'ca', 43.6532,  -79.3832],
    ['Mexico City',  'mx', 19.4326,  -99.1332],
    ['Bogota',       'co',  4.7110,  -74.0721],
    ['Sao Paulo',    'br',-23.5505,  -46.6333],
    ['Buenos Aires', 'ar',-34.6037,  -58.3816],
    ['London',       'uk', 51.5074,   -0.1278],
    ['Paris',        'fr', 48.8566,    2.3522],
    ['Amsterdam',    'nl', 52.3676,    4.9041],
    ['Frankfurt',    'de', 50.1109,    8.6821],
    ['Berlin',       'de', 52.5200,   13.4050],
    ['Stockholm',    'se', 59.3293,   18.0686],
    ['Madrid',       'es', 40.4168,   -3.7038],
    ['Rome',         'it', 41.9028,   12.4964],
    ['Moscow',       'ru', 55.7558,   37.6173],
    ['Istanbul',     'tr', 41.0082,   28.9784],
    ['Dubai',        'ae', 25.2048,   55.2708],
    ['Mumbai',       'in', 19.0760,   72.8777],
    ['Bangalore',    'in', 12.9716,   77.5946],
    ['Singapore',    'sg',  1.3521,  103.8198],
    ['Hong Kong',    'hk', 22.3193,  114.1694],
    ['Tokyo',        'jp', 35.6762,  139.6503],
    ['Seoul',        'kr', 37.5665,  126.9780],
    ['Sydney',       'au',-33.8688,  151.2093],
    ['Melbourne',    'au',-37.8136,  144.9631],
    ['Johannesburg', 'za',-26.2041,   28.0473],
    ['Cairo',        'eg', 30.0444,   31.2357],
    ['Lagos',        'ng',  6.5244,    3.3792],
    ['Nairobi',      'ke', -1.2921,   36.8219]
  ];

  // ---------- seeded PRNG (mulberry32) ----------
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Seed by UTC day so two reloads the same day see the same "background"
  // pattern, but refresh tomorrow for different traffic.
  function daySeed() {
    var now = new Date();
    return Math.floor(Date.UTC(
      now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()
    ) / 86400000);
  }

  // Inverse-CDF sample for an exponential distribution. Keeps the math
  // deterministic per (seed, t) since we're not calling Math.random().
  function sampleExponential(rng, mean) {
    var u = rng();
    // Guard against u === 0 which would give -Infinity.
    if (u <= 0) u = 1e-9;
    return -mean * Math.log(u);
  }

  function pickWeighted(rng, items, weightFn) {
    var total = 0;
    for (var i = 0; i < items.length; i++) total += weightFn(items[i]);
    var r = rng() * total;
    for (var j = 0; j < items.length; j++) {
      r -= weightFn(items[j]);
      if (r <= 0) return items[j];
    }
    return items[items.length - 1];
  }

  // Visible hotspots get a higher chance of being a target than remote,
  // smaller cities. Numbers pulled roughly from real-world hosting/CDN
  // geography; the absolute values don't matter, only the relative shape.
  var TARGET_WEIGHT = {
    'us': 1.0, 'ca': 0.6, 'mx': 0.3, 'co': 0.1, 'br': 0.4, 'ar': 0.2,
    'uk': 0.9, 'fr': 0.7, 'nl': 0.7, 'de': 0.9, 'se': 0.4, 'es': 0.3,
    'it': 0.4, 'ru': 0.4, 'tr': 0.3, 'ae': 0.4,
    'in': 0.5, 'sg': 0.8, 'hk': 0.7, 'jp': 0.7, 'kr': 0.6,
    'au': 0.5, 'za': 0.2, 'eg': 0.2, 'ng': 0.1, 'ke': 0.1
  };

  function newTarget(rng) {
    return pickWeighted(rng, CITIES, function (c) {
      return TARGET_WEIGHT[c[1]] || 0.1;
    });
  }

  function newOriginTarget(rng) {
    var origin = CITIES[Math.floor(rng() * CITIES.length)];
    var target;
    // Reject if origin == target so we never draw a zero-length arc.
    do { target = newTarget(rng); }
    while (target[0] === origin[0]);
    return { origin: origin, target: target };
  }

  var PROTOCOLS = [
    { name: 'UDP flood',     color: '#ff6b6b' },
    { name: 'SYN flood',     color: '#ffa94d' },
    { name: 'HTTP GET',      color: '#ffd43b' },
    { name: 'DNS amp',       color: '#69db7c' },
    { name: 'NTP amp',       color: '#4dabf7' },
    { name: 'Memcached',     color: '#9775fa' }
  ];

  function newEvent(seedRng) {
    var pair = newOriginTarget(seedRng);
    // Mean ~3 Gbps; tail can run to ~60 Gbps which is on the high end of
    // what has actually been seen in the wild.
    var gbps = Math.min(80, sampleExponential(seedRng, 3));
    var proto = PROTOCOLS[Math.floor(seedRng() * PROTOCOLS.length)];
    return {
      startLat: pair.origin[2],
      startLng: pair.origin[3],
      endLat:   pair.target[2],
      endLng:   pair.target[3],
      color:    proto.color,
      protocol: proto.name,
      gbps:     +gbps.toFixed(2)
    };
  }

  // Public: generate n events for today's seed.
  function batch(n, opts) {
    opts = opts || {};
    var seed = opts.seed == null ? daySeed() : opts.seed;
    var rng = mulberry32(seed);
    var out = new Array(n);
    for (var i = 0; i < n; i++) out[i] = newEvent(rng);
    return out;
  }

  // Public: a generator that yields one event per call. Lets the renderer
  // pull at its own cadence rather than producing everything upfront.
  function stream(initialSeed) {
    var seed = initialSeed == null ? daySeed() : initialSeed;
    // Add a runtime salt so background events differ from page reload events.
    var rng = mulberry32(seed ^ (Date.now() & 0xffffffff));
    return function next() { return newEvent(rng); };
  }

  window.DDoS = {
    cities: CITIES,
    batch: batch,
    stream: stream,
    protocols: PROTOCOLS
  };
})();
