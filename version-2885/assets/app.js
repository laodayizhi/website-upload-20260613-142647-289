(function () {
  function ready(callback) {
    if (document.readyState !== "loading") {
      callback();
      return;
    }
    document.addEventListener("DOMContentLoaded", callback);
  }

  function bindMobileNav() {
    var button = document.querySelector("[data-menu-toggle]");
    var nav = document.querySelector("[data-mobile-nav]");
    if (!button || !nav) {
      return;
    }
    button.addEventListener("click", function () {
      button.classList.toggle("is-open");
      nav.classList.toggle("is-open");
    });
  }

  function bindHeroCarousel() {
    var carousel = document.querySelector("[data-hero-carousel]");
    if (!carousel) {
      return;
    }
    var track = carousel.querySelector("[data-hero-track]");
    var slides = Array.prototype.slice.call(carousel.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll("[data-hero-dot]"));
    var prev = carousel.querySelector("[data-hero-prev]");
    var next = carousel.querySelector("[data-hero-next]");
    var active = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) {
        return;
      }
      active = (index + slides.length) % slides.length;
      track.style.transform = "translateX(-" + active * 100 + "%)";
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === active);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === active);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(active + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prev) {
      prev.addEventListener("click", function () {
        show(active - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        show(active + 1);
        start();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-hero-dot") || 0));
        start();
      });
    });

    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function normalize(text) {
    return String(text || "").toLowerCase().replace(/\s+/g, " ");
  }

  function bindListings() {
    var roots = Array.prototype.slice.call(document.querySelectorAll("[data-listing-root]"));
    roots.forEach(function (root) {
      var input = root.querySelector("[data-search-input]");
      var buttons = Array.prototype.slice.call(root.querySelectorAll("[data-filter-key]"));
      var activeFilter = { key: "all", value: "all" };

      function apply() {
        var query = normalize(input ? input.value : "");
        var cards = Array.prototype.slice.call(root.querySelectorAll(".movie-card"));
        cards.forEach(function (card) {
          var text = normalize(card.getAttribute("data-keywords") || card.textContent);
          var searchOk = !query || text.indexOf(query) !== -1;
          var filterOk = true;
          if (activeFilter.key !== "all") {
            var value = normalize(card.getAttribute("data-" + activeFilter.key));
            filterOk = value.indexOf(normalize(activeFilter.value)) !== -1;
          }
          card.style.display = searchOk && filterOk ? "" : "none";
        });
      }

      if (input) {
        input.addEventListener("input", apply);
      }

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          buttons.forEach(function (item) {
            item.classList.remove("is-active");
          });
          button.classList.add("is-active");
          activeFilter.key = button.getAttribute("data-filter-key") || "all";
          activeFilter.value = button.getAttribute("data-filter-value") || "all";
          apply();
        });
      });

      apply();
    });
  }

  function initMoviePlayer(streamUrl) {
    var video = document.getElementById("moviePlayer");
    var overlay = document.getElementById("moviePlayerOverlay");
    if (!video || !streamUrl) {
      return;
    }
    var attached = false;

    function attach() {
      if (attached) {
        return;
      }
      attached = true;
      video.setAttribute("controls", "controls");
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = streamUrl;
        return;
      }
      if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90
        });
        hls.loadSource(streamUrl);
        hls.attachMedia(video);
        return;
      }
      video.src = streamUrl;
    }

    function play() {
      attach();
      if (overlay) {
        overlay.classList.add("is-hidden");
      }
      var result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(function () {});
      }
    }

    if (overlay) {
      overlay.addEventListener("click", play);
    }

    video.addEventListener("click", function () {
      if (!attached || video.paused) {
        play();
      }
    });

    video.addEventListener("play", function () {
      if (overlay) {
        overlay.classList.add("is-hidden");
      }
    });
  }

  ready(function () {
    bindMobileNav();
    bindHeroCarousel();
    bindListings();
  });

  window.initMoviePlayer = initMoviePlayer;
})();
