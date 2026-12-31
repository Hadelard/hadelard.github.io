/* Hadelard Games — idioma EN/PT sem recarregar + microinterações.
   Regras duras:
   - #privacy / #support forçam EN; #privacidade / #suporte forçam PT
     (são as URLs oficiais da ficha da Apple — precisam cair no texto certo).
   - O texto jurídico está no HTML bruto; o JS só alterna a visibilidade. */
(function () {
  "use strict";
  var root = document.documentElement;
  var HASH_LANG = { privacy: "en", support: "en", privacidade: "pt", suporte: "pt" };

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function langFromHash() {
    var id = (location.hash || "").replace("#", "");
    return HASH_LANG[id] || null;
  }
  function current() { return root.getAttribute("data-lang") === "pt" ? "pt" : "en"; }

  function apply(lang, scroll) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang === "pt" ? "pt-BR" : "en");
    store("hg-lang", lang);
    var t = root.getAttribute(lang === "pt" ? "data-title-pt" : "data-title-en");
    if (t) document.title = t;
    var d = document.querySelector('meta[name="description"]');
    var dd = root.getAttribute(lang === "pt" ? "data-desc-pt" : "data-desc-en");
    if (d && dd) d.setAttribute("content", dd);
    document.querySelectorAll(".langtoggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-setlang") === lang ? "true" : "false");
    });
    if (scroll) {
      var id = (location.hash || "").replace("#", "");
      if (id && HASH_LANG[id]) {
        var el = document.getElementById(id);
        if (el) requestAnimationFrame(function () { el.scrollIntoView(); });
      }
    }
  }

  // estado inicial (o script inline do <head> já resolveu antes da pintura;
  // aqui só garantimos consistência e o scroll do link profundo)
  var initial = langFromHash() || store("hg-lang") || current();
  apply(initial, true);

  document.querySelectorAll(".langtoggle button").forEach(function (b) {
    b.addEventListener("click", function () { apply(b.getAttribute("data-setlang"), false); });
  });
  window.addEventListener("hashchange", function () {
    var l = langFromHash();
    if (l) apply(l, true);
  });

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* contadores da ficha HUD, em passos (steps) */
  var nums = document.querySelectorAll(".spec .num[data-count]");
  if (nums.length && "IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = parseInt(el.getAttribute("data-count"), 10), steps = 14, i = 0;
        io.unobserve(el);
        var timer = setInterval(function () {
          i++;
          el.textContent = Math.round(target * (i / steps)).toLocaleString("en-US");
          if (i >= steps) clearInterval(timer);
        }, 45);
      });
    }, { threshold: .4 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* revelação em passos */
  var rev = document.querySelectorAll(".reveal");
  if (rev.length && "IntersectionObserver" in window && !reduced) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io2.unobserve(en.target); } });
    }, { threshold: .12 });
    rev.forEach(function (el) { io2.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add("in"); });
  }

  /* vídeos de seção: tocam só quando visíveis */
  var vids = document.querySelectorAll("video[data-lazyplay]");
  if (vids.length && "IntersectionObserver" in window) {
    var io3 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: .25 });
    vids.forEach(function (v) { io3.observe(v); });
  }

  /* comparador HD x Retro */
  document.querySelectorAll(".compare").forEach(function (box) {
    var input = box.querySelector('input[type="range"]');
    var top = box.querySelector(".top-img");
    var handle = box.querySelector(".handle");
    if (!input || !top) return;
    function upd() {
      var v = parseFloat(input.value);
      top.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)";
      if (handle) handle.style.left = "calc(" + v + "% - 2px)";
    }
    input.addEventListener("input", upd);
    upd();
  });
})();
