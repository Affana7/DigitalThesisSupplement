(function () {
  var key = "hts-lang";
  var titles = {
    el: "Ηλιοστάτες στο παλαιό λατομείο — Αθανάσιος Κυνηγός",
    en: "Heliostats on the old quarry — Athanasios Kynigos"
  };

  function applyLang(lang) {
    var next = lang === "en" ? "en" : "el";
    document.documentElement.lang = next;
    document.title = titles[next];
    document.querySelectorAll("[data-alt-en]").forEach(function (el) {
      var text = next === "en" ? el.getAttribute("data-alt-en") : el.getAttribute("data-alt-el");
      if (el.tagName === "IFRAME") el.title = text;
      else el.alt = text;
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-lang") === next ? "true" : "false");
    });
    document.dispatchEvent(new CustomEvent("hts-lang", { detail: next }));
    try {
      localStorage.setItem(key, next);
    } catch (err) {
      /* Storage can be blocked. The choice still applies to this view. */
    }
  }

  var initial = "el";
  try {
    initial = new URLSearchParams(location.search).get("lang") || localStorage.getItem(key) || "el";
  } catch (err) {
    initial = "el";
  }
  applyLang(initial);

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-set-lang"));
    });
  });

  function fileUrl(path) {
    return path.split("/").map(encodeURIComponent).join("/");
  }

  function vimeoId(value) {
    var raw = (value || "").trim();
    var match = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (match) return match[1];
    return /^\d+$/.test(raw) ? raw : "";
  }

  document.querySelectorAll(".player").forEach(function (el) {
    var title = el.getAttribute("data-title") || "Film";
    var id = vimeoId(el.getAttribute("data-vimeo"));
    var file = (el.getAttribute("data-file") || "").trim();
    if (id) {
      var frame = document.createElement("iframe");
      frame.src = "https://player.vimeo.com/video/" + id + "?dnt=1&title=0&byline=0&portrait=0";
      frame.title = title;
      frame.allow = "autoplay; fullscreen; picture-in-picture; clipboard-write";
      frame.setAttribute("allowfullscreen", "");
      el.appendChild(frame);
      return;
    }
    if (!file) return;
    var video = document.createElement("video");
    video.controls = true;
    video.preload = "none";
    video.playsInline = true;
    video.setAttribute("aria-label", title);
    var source = document.createElement("source");
    source.src = fileUrl(file);
    source.type = "video/mp4";
    video.appendChild(source);
    el.appendChild(video);
  });

  var nav = document.querySelector(".nav");
  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
