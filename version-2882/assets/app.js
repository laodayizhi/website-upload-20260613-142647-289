(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  function getRoot() {
    return window.SITE_ROOT || document.body.getAttribute("data-site-root") || "";
  }

  function normalize(text) {
    return String(text || "").toLowerCase().trim();
  }

  ready(function () {
    var toggle = document.querySelector("[data-nav-toggle]");
    var menu = document.querySelector("[data-nav-menu]");

    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        menu.classList.toggle("is-open");
      });
    }

    var backTop = document.querySelector("[data-back-top]");
    if (backTop) {
      backTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    initHero();
    initSearch();
  });

  function initHero() {
    var hero = document.querySelector("[data-hero]");
    if (!hero) {
      return;
    }

    var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
      });
    }

    function start() {
      if (slides.length <= 1) {
        return;
      }
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        show(i);
        start();
      });
    });

    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initSearch() {
    var input = document.querySelector(".js-search-input");
    var results = document.querySelector(".js-search-results");
    var clear = document.querySelector("[data-search-clear]");

    if (!input || !results || !window.MOVIE_DATA) {
      return;
    }

    var root = getRoot();

    function render(items) {
      if (!items.length) {
        results.innerHTML = '<div class="search-result"><span>未找到相关影片</span></div>';
        results.classList.add("is-visible");
        return;
      }

      results.innerHTML = items.slice(0, 18).map(function (movie) {
        var href = root + "video/" + movie.id + ".html";
        var cover = root + movie.cover;
        return '' +
          '<a class="search-result" href="' + escapeHtml(href) + '">' +
            '<img src="' + escapeHtml(cover) + '" alt="' + escapeHtml(movie.title) + '">' +
            '<span>' +
              '<strong>' + escapeHtml(movie.title) + '</strong>' +
              '<span>' + escapeHtml(movie.year + ' · ' + movie.region + ' · ' + movie.type) + '</span>' +
            '</span>' +
          '</a>';
      }).join("");
      results.classList.add("is-visible");
    }

    function search() {
      var q = normalize(input.value);
      if (!q) {
        results.classList.remove("is-visible");
        results.innerHTML = "";
        return;
      }

      var matched = window.MOVIE_DATA.filter(function (movie) {
        var haystack = normalize([
          movie.title,
          movie.region,
          movie.type,
          movie.year,
          movie.genre,
          movie.tags,
          movie.oneLine
        ].join(" "));
        return haystack.indexOf(q) !== -1;
      });
      render(matched);
    }

    input.addEventListener("input", search);

    if (clear) {
      clear.addEventListener("click", function () {
        input.value = "";
        search();
        input.focus();
      });
    }
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
})();
