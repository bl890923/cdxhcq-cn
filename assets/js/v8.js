/* v8 · 首屏轮播、表单校验、滚动显现 */
(function () {
  "use strict";

  /* ---------- 首屏：整幅大图翻页 ---------- */
  var root = document.querySelector(".v8h");
  if (root) {
    var slides = [].slice.call(root.querySelectorAll(".v8h-slide"));
    var dots = [].slice.call(root.querySelectorAll(".v8h-dots button"));
    var now = document.getElementById("v8hNow");
    var cur = 0, timer = null, paused = false, lock = false;

    function go(n) {
      if (slides.length < 2 || lock) return;
      var next = (n + slides.length) % slides.length;
      if (next === cur) { return; }
      lock = true;
      var old = slides[cur], neo = slides[next];
      old.classList.remove("on");
      old.classList.add("out");
      neo.classList.add("on");
      cur = next;
      dots.forEach(function (b, i) { b.classList.toggle("on", i === cur); });
      if (now) now.textContent = cur < 9 ? "0" + (cur + 1) : String(cur + 1);
      setTimeout(function () { old.classList.remove("out"); lock = false; }, 980);
    }

    function play() {
      stop();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(function () { if (!paused) go(cur + 1); }, 7000);
    }

    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    dots.forEach(function (b, i) {
      b.addEventListener("click", function () { go(i); play(); });
    });
    var prev = root.querySelector(".v8h-prev");
    var next = root.querySelector(".v8h-next");
    if (prev) prev.addEventListener("click", function () { go(cur - 1); play(); });
    if (next) next.addEventListener("click", function () { go(cur + 1); play(); });

    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    root.addEventListener("focusin", function () { paused = true; });
    root.addEventListener("focusout", function () { paused = false; });

    var touchX = null;
    root.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 42) { go(cur + (dx < 0 ? 1 : -1)); play(); }
      touchX = null;
    }, { passive: true });

    document.addEventListener("visibilitychange", function () { paused = document.hidden; });
    play();
  }
  /* ---------- 表单 ---------- */
  var form = document.getElementById("applyForm");
  if (form) {
    var msg = document.getElementById("applyMsg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var tel = form.querySelector('input[type="tel"]');
      var name = form.querySelector('input[name="name"]');
      var bad = false;
      [tel, name].forEach(function (el) {
        if (!el) return;
        var box = el.closest(".f8");
        var ok = el === tel ? /^[0-9\u2014\u2013\-\s]{7,20}$/.test(el.value.trim()) : el.value.trim().length > 0;
        if (!ok) { bad = true; if (box) box.classList.add("bad"); }
        else if (box) box.classList.remove("bad");
      });
      if (bad) {
        if (msg) { msg.className = "msg8 bad"; msg.textContent = "称呼和回电号码填一下，号码只用来回电。"; }
        return;
      }
      if (msg) {
        msg.className = "msg8 ok";
        msg.textContent = form.getAttribute("data-ok") || "已收到，坐席会在工作时间内回电。";
      }
      form.reset();
    });
    form.addEventListener("input", function (e) {
      var box = e.target.closest(".f8");
      if (box) box.classList.remove("bad");
    });
  }

  /* ---------- 滚动显现 ---------- */
  var rvs = [].slice.call(document.querySelectorAll(".rv"));
  if (rvs.length) {
    if (!("IntersectionObserver" in window)) {
      rvs.forEach(function (el) { el.classList.add("in"); });
    } else {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      rvs.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- 返回顶部 ---------- */
  var top = document.querySelector(".gotop");
  if (top) {
    var onScroll = function () { top.classList.toggle("on", window.pageYOffset > 620); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }
})();

