import { H as Hls } from "./video-vendor-dru42stk.js";

function ready(fn) {
  if (document.readyState !== "loading") {
    fn();
  } else {
    document.addEventListener("DOMContentLoaded", fn);
  }
}

ready(function () {
  var players = document.querySelectorAll("[data-player]");
  players.forEach(initPlayer);
});

function initPlayer(shell) {
  var video = shell.querySelector("video");
  var button = shell.querySelector(".player-start");
  var status = shell.querySelector(".player-status");

  if (!video) {
    return;
  }

  var source = video.getAttribute("data-src");
  var hls = null;

  function setStatus(text) {
    if (status) {
      status.textContent = text;
    }
  }

  function bindSource() {
    if (!source) {
      setStatus("暂无播放源");
      return;
    }

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = source;
      setStatus("播放源已就绪");
      return;
    }

    if (Hls && Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true
      });
      hls.loadSource(source);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, function () {
        setStatus("播放源已就绪");
      });
      hls.on(Hls.Events.ERROR, function (eventName, data) {
        if (data && data.fatal) {
          setStatus("视频加载失败，请稍后重试");
        }
      });
      return;
    }

    setStatus("当前浏览器不支持 HLS 播放");
  }

  function playOrPause() {
    if (!video.src && source) {
      bindSource();
    }

    if (video.paused) {
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          setStatus("点击播放器开始播放");
        });
      }
    } else {
      video.pause();
    }
  }

  bindSource();

  if (button) {
    button.addEventListener("click", playOrPause);
  }

  video.addEventListener("click", playOrPause);
  video.addEventListener("play", function () {
    shell.classList.add("is-playing");
    setStatus("正在播放");
  });
  video.addEventListener("pause", function () {
    shell.classList.remove("is-playing");
    setStatus("已暂停");
  });
  video.addEventListener("ended", function () {
    shell.classList.remove("is-playing");
    setStatus("播放结束");
  });

  window.addEventListener("pagehide", function () {
    if (hls) {
      hls.destroy();
      hls = null;
    }
  });
}
