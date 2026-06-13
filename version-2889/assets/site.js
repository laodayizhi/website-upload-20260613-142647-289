(function () {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    var toggle = document.querySelector(".menu-toggle");
    var panel = document.querySelector(".mobile-panel");
    if (toggle && panel) {
      toggle.addEventListener("click", function () {
        var expanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        panel.hidden = expanded;
      });
    }

    document.querySelectorAll("[data-hero-carousel]").forEach(function (carousel) {
      var slides = Array.prototype.slice.call(carousel.querySelectorAll(".hero-slide"));
      var dots = Array.prototype.slice.call(carousel.querySelectorAll(".hero-dot"));
      var index = 0;
      if (slides.length < 2) {
        return;
      }
      function show(next) {
        index = (next + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle("is-active", i === index);
        });
        dots.forEach(function (dot, i) {
          dot.classList.toggle("is-active", i === index);
        });
      }
      dots.forEach(function (dot, i) {
        dot.addEventListener("click", function () {
          show(i);
        });
      });
      window.setInterval(function () {
        show(index + 1);
      }, 5600);
    });

    document.querySelectorAll("[data-filter-panel]").forEach(function (panel) {
      var section = panel.parentElement;
      var input = panel.querySelector("[data-filter-input]");
      var yearSelect = panel.querySelector("[data-filter-year]");
      var typeSelect = panel.querySelector("[data-filter-type]");
      var cards = Array.prototype.slice.call(section.querySelectorAll(".filter-grid .movie-card"));
      function apply() {
        var q = input ? input.value.trim().toLowerCase() : "";
        var year = yearSelect ? yearSelect.value : "";
        var type = typeSelect ? typeSelect.value : "";
        cards.forEach(function (card) {
          var text = (card.getAttribute("data-search") || "").toLowerCase();
          var matchText = !q || text.indexOf(q) > -1;
          var matchYear = !year || card.getAttribute("data-year") === year;
          var matchType = !type || card.getAttribute("data-type") === type;
          card.classList.toggle("filter-hidden", !(matchText && matchYear && matchType));
        });
      }
      [input, yearSelect, typeSelect].forEach(function (field) {
        if (field) {
          field.addEventListener("input", apply);
          field.addEventListener("change", apply);
        }
      });
    });

    renderSearchResults();
  });

  function renderSearchResults() {
    var box = document.querySelector("[data-search-results]");
    var title = document.querySelector("[data-search-title]");
    if (!box || !window.movieSearchIndex) {
      return;
    }
    var params = new URLSearchParams(window.location.search);
    var query = (params.get("q") || "").trim().toLowerCase();
    if (!query) {
      box.innerHTML = "";
      return;
    }
    var results = window.movieSearchIndex.filter(function (item) {
      return item.search.indexOf(query) > -1;
    }).slice(0, 80);
    if (title) {
      title.textContent = results.length ? "与“" + params.get("q") + "”相关的影片" : "未找到相关影片";
    }
    box.innerHTML = results.map(function (item) {
      return [
        '<article class="movie-card">',
        '  <a class="movie-card-link" href="' + item.file + '">',
        '    <span class="movie-thumb">',
        '      <img src="' + item.image + '" alt="' + escapeHtml(item.title) + '" loading="lazy">',
        '      <span class="thumb-gradient"></span>',
        '      <span class="movie-region">' + escapeHtml(item.region) + '</span>',
        '    </span>',
        '    <span class="movie-body">',
        '      <strong>' + escapeHtml(item.title) + '</strong>',
        '      <span class="movie-desc">' + escapeHtml(item.oneLine) + '</span>',
        '      <span class="movie-meta"><em>' + escapeHtml(item.type) + '</em><b>' + escapeHtml(item.year) + '</b></span>',
        '    </span>',
        '  </a>',
        '</article>'
      ].join("");
    }).join("");
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"]/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;"
      }[char];
    });
  }

  function playSafely(video) {
    var action = video.play();
    if (action && typeof action.catch === "function") {
      action.catch(function () {});
    }
  }

  window.initializeMoviePlayer = function (videoId, coverId, streamUrl) {
    var video = document.getElementById(videoId);
    var cover = document.getElementById(coverId);
    var hls = null;
    var attached = false;
    if (!video || !cover) {
      return;
    }
    function start() {
      cover.classList.add("is-hidden");
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        if (!video.getAttribute("src")) {
          video.setAttribute("src", streamUrl);
        }
        playSafely(video);
        return;
      }
      if (window.Hls && window.Hls.isSupported()) {
        if (!attached) {
          hls = new window.Hls({
            maxBufferLength: 30,
            backBufferLength: 30
          });
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            playSafely(video);
          });
          attached = true;
        } else {
          playSafely(video);
        }
        return;
      }
      if (!video.getAttribute("src")) {
        video.setAttribute("src", streamUrl);
      }
      playSafely(video);
    }
    cover.addEventListener("click", start);
    video.addEventListener("click", function () {
      if (video.paused) {
        start();
      }
    });
    window.addEventListener("pagehide", function () {
      if (hls) {
        hls.destroy();
        hls = null;
      }
    });
  };
})();
