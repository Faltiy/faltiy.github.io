/* globe.js
 *
 * Drives the globe visualization. The script assumes:
 *   - <div id="globe-container"> exists
 *   - window.Globe is loaded (globe.gl UMD)
 *   - window.DDoS is loaded (attacks.js)
 *
 * Behavior:
 *   - Starts with a batch of seeded background arcs so the page loads with
 *     visible activity.
 *   - Streams new arcs at a rate controlled by the Speed slider. Each arc
 *     lives on the globe for ~arcTTL ms.
 *   - Update loop is rAF-driven so Pausing, Speed, and Auto-rotate all stay
 *     in sync with the simulation clock.
 */
(function () {
  'use strict';

  var container = document.getElementById('globe-container');
  if (!container) return;
  if (typeof window.Globe !== 'function') {
    container.textContent = 'globe.gl failed to load.';
    return;
  }

  var arcTTL = 1800;          // ms each arc lives on the globe
  var backgroundSize = 80;   // seeded background arcs drawn on first frame

  // ---------- state ----------
  var arcs = DDoS.batch(backgroundSize);
  var points = arcsToPoints(arcs);
  var nextArc = DDoS.stream();
  var pointsData = points.slice();

  // We push into arcsData / pointsData on a tick; we splice off expired
  // entries separately. globe.gl re-renders when we reassign these arrays.
  var paused = false;
  var speed = 6;              // events per second target
  var autoSpin = true;
  var heatmap = false;

  // Per-tick emission accumulator so the rate survives frame-rate jitter.
  var emitAccum = 0;
  var lastTick = performance.now();
  var spawnTimes = new Map(); // arc index -> ms timestamp it was spawned

  // ---------- DOM refs ----------
  var $active = document.getElementById('stat-active');
  var $rate   = document.getElementById('stat-rate');
  var $bw     = document.getElementById('stat-bandwidth');
  var $pause  = document.getElementById('toggle-pause');
  var $heat   = document.getElementById('toggle-heatmap');
  var $speed  = document.getElementById('speed');
  var $spin   = document.getElementById('autospin');

  // ---------- build globe ----------
  var globe = window.Globe()(container)
    .backgroundColor('#05080f')
    .showAtmosphere(true)
    .atmosphereColor('#4dabf7')
    .atmosphereAltitude(0.18)
    .arcsData(arcs)
    .arcColor('color')
    .arcStroke(0.45)
    .arcAltitudeAutoScale(0.35)
    .arcDashLength(0.4)
    .arcDashGap(2)
    .arcDashAnimateTime(arcTTL)
    .pointsData(pointsData)
    .pointColor('color')
    .pointAltitude(0.01)
    .pointRadius(0.35)
    .pointResolution(6)
    .pointsMerge(true)
    .width(container.clientWidth)
    .height(container.clientHeight);

  // Heatmap (hex-bin) overlay reuses each arc's target point. We toggle
  // .hexBinPointsData() on/off rather than rebuilding the globe.
  function applyHeatmap() {
    if (heatmap) {
      globe
        .hexBinPointsData(pointsData)
        .hexBinResolution(4)
        .hexBinMargin(0.3)
        .hexAltitude(0.005)
        .hexTopColor(() => 'rgba(255, 80, 80, 0.9)')
        .hexSideColor(() => 'rgba(255, 80, 80, 0.3)')
        .hexBinPointWeight('gbps');
    } else {
      globe.hexBinPointsData([]);
    }
  }
  applyHeatmap();

  // ---------- controls ----------
  $pause.addEventListener('click', function () {
    paused = !paused;
    $pause.textContent = paused ? 'Resume' : 'Pause';
  });

  $heat.addEventListener('click', function () {
    heatmap = !heatmap;
    $heat.setAttribute('aria-pressed', String(heatmap));
    applyHeatmap();
  });

  $speed.addEventListener('input', function () {
    speed = +$speed.value;
  });

  $spin.addEventListener('change', function () {
    autoSpin = $spin.checked;
    if (autoSpin) globe.controls().autoRotate = true;
    else          globe.controls().autoRotate = false;
  });
  globe.controls().autoRotate = true;
  globe.controls().autoRotateSpeed = 0.35;

  window.addEventListener('resize', function () {
    globe.width(container.clientWidth);
    globe.height(container.clientHeight);
  });

  // ---------- emission / expiry ----------
  function emitOne() {
    var ev = nextArc();
    arcs.push(ev);
    spawnTimes.set(arcs.length - 1, performance.now());
    // Drop the matching point we'll draw at the target.
    pointsData.push({
      lat: ev.endLat, lng: ev.endLng, color: ev.color, gbps: ev.gbps
    });
  }

  function expireOld(now) {
    var cutoff = now - arcTTL;
    // Background arcs occupy [0, backgroundSize) with no spawn time recorded
    // so they persist forever; we only age out arcs beyond that index.
    var firstLive = backgroundSize;
    while (firstLive < arcs.length) {
      var t0 = spawnTimes.get(firstLive);
      if (t0 == null || t0 > cutoff) break;
      firstLive++;
    }
    if (firstLive === backgroundSize) return;
    var removed = firstLive - backgroundSize;
    arcs.splice(backgroundSize, removed);
    pointsData.splice(0, removed);
    // Rebuild the index map once: each live arc's key shifted down by `removed`.
    var next = new Map();
    spawnTimes.forEach(function (v, k) {
      if (k >= backgroundSize) next.set(k - removed, v);
    });
    spawnTimes = next;
  }

  // Convert a batch of arcs into a deduplicated points array (one per
  // target coordinate) for globe.gl's pointsData layer.
  function arcsToPoints(arr) {
    var seen = new Set();
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var key = arr[i].endLat.toFixed(2) + ',' + arr[i].endLng.toFixed(2);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        lat: arr[i].endLat,
        lng: arr[i].endLng,
        color: arr[i].color,
        gbps: arr[i].gbps
      });
    }
    return out;
  }

  // ---------- main loop ----------
  function tick(now) {
    var dt = now - lastTick;
    lastTick = now;

    if (!paused) {
      emitAccum += (dt / 1000) * speed;
      while (emitAccum >= 1) {
        emitOne();
        emitAccum -= 1;
      }
      expireOld(now);
      globe.arcsData(arcs).pointsData(pointsData);
      if (heatmap) globe.hexBinPointsData(pointsData);
    }

    updateStats();
    requestAnimationFrame(tick);
  }

  // Rolling-window bandwidth, sampled once per second to match what an
  // operator dashboard would actually show.
  var bwSamples = [];
  var lastSampleAt = 0;
  function updateStats() {
    $active.textContent = arcs.length - backgroundSize;
    $rate.textContent   = paused ? 0 : speed;

    var now = performance.now();
    if (now - lastSampleAt >= 1000) {
      lastSampleAt = now;
      // Sum gbps over the currently-live (non-background) arcs. This is what
      // a dashboard would actually show: total attack bandwidth in flight.
      var total = 0;
      for (var i = backgroundSize; i < arcs.length; i++) total += arcs[i].gbps;
      bwSamples.push(total);
      if (bwSamples.length > 5) bwSamples.shift();
      var peak = 0;
      for (var j = 0; j < bwSamples.length; j++) {
        if (bwSamples[j] > peak) peak = bwSamples[j];
      }
      $bw.textContent = peak.toFixed(1);
    }
  }

  requestAnimationFrame(tick);
})();
