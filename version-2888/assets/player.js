import { H as Hls } from './hls.js';

(function () {
    function setupPlayer(player) {
        var video = player.querySelector('video');
        var overlay = player.querySelector('.video-overlay');
        var playButton = player.querySelector('.play-button');
        var muteButton = player.querySelector('.mute-button');
        var fullButton = player.querySelector('.full-button');
        var streamUrl = video ? video.getAttribute('data-hls') : '';
        var attached = false;
        var hls = null;

        if (!video || !streamUrl) {
            return;
        }

        function attachStream() {
            if (attached) {
                return;
            }

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = streamUrl;
            } else if (Hls.isSupported()) {
                hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hls.loadSource(streamUrl);
                hls.attachMedia(video);
            } else {
                video.src = streamUrl;
            }

            attached = true;
        }

        function startPlayback() {
            attachStream();

            if (overlay) {
                overlay.classList.add('is-hidden');
            }

            var playPromise = video.play();

            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () {
                    if (overlay) {
                        overlay.classList.remove('is-hidden');
                    }
                });
            }
        }

        function togglePlayback() {
            if (video.paused) {
                startPlayback();
            } else {
                video.pause();
            }
        }

        if (overlay) {
            overlay.addEventListener('click', startPlayback);
        }

        if (playButton) {
            playButton.addEventListener('click', togglePlayback);
        }

        video.addEventListener('click', togglePlayback);

        video.addEventListener('play', function () {
            if (playButton) {
                playButton.textContent = '暂停';
            }
        });

        video.addEventListener('pause', function () {
            if (playButton) {
                playButton.textContent = '播放';
            }
        });

        if (muteButton) {
            muteButton.addEventListener('click', function () {
                video.muted = !video.muted;
                muteButton.textContent = video.muted ? '取消静音' : '静音';
            });
        }

        if (fullButton) {
            fullButton.addEventListener('click', function () {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                } else if (player.requestFullscreen) {
                    player.requestFullscreen();
                }
            });
        }

        window.addEventListener('beforeunload', function () {
            if (hls) {
                hls.destroy();
            }
        });
    }

    document.querySelectorAll('[data-player]').forEach(setupPlayer);
})();
