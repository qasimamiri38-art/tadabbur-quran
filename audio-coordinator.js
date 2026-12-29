/* تدبر القرآن — هماهنگ‌کنندهٔ صدا
   One shared place for every sound source in the app:
   reader recitation, Barakatullah, memorize lesson, memorize lower
   card, the detached adhan player and speech synthesis.
   Starting any one of them stops/pauses all the others, so two
   voices never play at the same time. Each feature registers a
   callback that resets its own controls/status when superseded.
   The adhan keeps its pause/resume semantics: it pauses page
   players directly (not through stopOthers) and resumes them
   after it ends; starting page audio stops the adhan for good. */
(function () {
  "use strict";
  if (window.TadabburAudio) return;
  var callbacks = new Map();      // audio element -> onSuperseded()
  var detachedStoppers = new Set(); // functions stopping detached players

  function markStopped(el) {
    if (el && el.dataset) el.dataset.tadabburSuperseded = "1";
  }
  function clearStopped(el) {
    if (el && el.dataset) delete el.dataset.tadabburSuperseded;
  }

  function stopOthers(except) {
    document.querySelectorAll("audio").forEach(function (other) {
      if (other === except) return;
      if (!other.paused && !other.ended) {
        try { other.pause(); } catch (e) {}
        markStopped(other);
        var cb = callbacks.get(other);
        if (cb) { try { cb(); } catch (e) {} }
      }
    });
    detachedStoppers.forEach(function (stop) {
      try { stop(except); } catch (e) {}
    });
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  /* Safety net for every start path, including native controls and
     the floating resume button: any page audio that starts stops
     all the others first. */
  document.addEventListener("play", function (e) {
    var target = e.target;
    if (target && target.tagName === "AUDIO") {
      clearStopped(target);
      stopOthers(target);
    }
  }, true);

  window.TadabburAudio = {
    register: function (el, onSuperseded) {
      if (el) callbacks.set(el, onSuperseded);
    },
    registerDetached: function (stopFn) {
      if (typeof stopFn === "function") detachedStoppers.add(stopFn);
    },
    stopOthers: stopOthers,
    markStopped: markStopped,
    clearStopped: clearStopped
  };
})();
