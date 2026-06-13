import { H as Hls } from './hls-dru42stk.js';

const siteRoot = () => document.body.dataset.siteRoot || '.';

function toSiteUrl(path) {
    const root = siteRoot();
    return root === '.' ? `./${path}` : `${root}/${path}`;
}

function setupMobileMenu() {
    const toggle = document.querySelector('[data-menu-toggle]');
    const panel = document.querySelector('[data-menu-panel]');
    const search = document.querySelector('.top-search');

    if (!toggle || !panel) {
        return;
    }

    toggle.addEventListener('click', () => {
        panel.classList.toggle('open');
        if (search) {
            search.classList.toggle('open');
        }
    });
}

function setupSearchForms() {
    document.querySelectorAll('[data-search-form]').forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = form.querySelector('input[name="q"]');
            const query = input ? input.value.trim() : '';
            const target = toSiteUrl(`search.html${query ? `?q=${encodeURIComponent(query)}` : ''}`);
            window.location.href = target;
        });
    });
}

function setupHeroCarousel() {
    const carousel = document.querySelector('[data-hero-carousel]');
    if (!carousel) {
        return;
    }

    const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(carousel.querySelectorAll('[data-hero-dot]'));
    if (slides.length <= 1) {
        return;
    }

    let current = 0;
    let timer = null;

    const show = (index) => {
        current = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            slide.classList.toggle('active', slideIndex === current);
        });
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === current);
        });
    };

    const start = () => {
        timer = window.setInterval(() => show(current + 1), 5200);
    };

    const restart = () => {
        if (timer) {
            window.clearInterval(timer);
        }
        start();
    };

    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            show(Number(dot.dataset.heroDot || 0));
            restart();
        });
    });

    carousel.addEventListener('mouseenter', () => {
        if (timer) {
            window.clearInterval(timer);
        }
    });
    carousel.addEventListener('mouseleave', start);
    start();
}

function setupLocalFilters() {
    document.querySelectorAll('[data-filter-scope]').forEach((scope) => {
        const input = scope.querySelector('[data-filter-input]');
        const year = scope.querySelector('[data-year-filter]');
        const type = scope.querySelector('[data-type-filter]');
        const counter = scope.querySelector('[data-filter-count]');
        const cards = Array.from(document.querySelectorAll('[data-filter-card]'));

        const apply = () => {
            const keyword = input ? input.value.trim().toLowerCase() : '';
            const yearValue = year ? year.value : '';
            const typeValue = type ? type.value : '';
            let visible = 0;

            cards.forEach((card) => {
                const haystack = [
                    card.dataset.title,
                    card.dataset.year,
                    card.dataset.type,
                    card.dataset.genre,
                    card.dataset.region
                ].join(' ').toLowerCase();
                const matchesKeyword = !keyword || haystack.includes(keyword);
                const matchesYear = !yearValue || card.dataset.year === yearValue;
                const matchesType = !typeValue || card.dataset.type === typeValue;
                const shouldShow = matchesKeyword && matchesYear && matchesType;
                card.classList.toggle('is-hidden', !shouldShow);
                if (shouldShow) {
                    visible += 1;
                }
            });

            if (counter) {
                counter.textContent = `当前显示 ${visible} 部影片`;
            }
        };

        [input, year, type].forEach((control) => {
            if (control) {
                control.addEventListener('input', apply);
                control.addEventListener('change', apply);
            }
        });
    });
}

function setupImageFallbacks() {
    document.querySelectorAll('img').forEach((image) => {
        image.addEventListener('error', () => {
            image.classList.add('is-missing');
        }, { once: true });
    });
}

function setupPlayers() {
    document.querySelectorAll('[data-player]').forEach((player) => {
        const video = player.querySelector('video');
        const button = player.querySelector('[data-player-button]');
        const message = player.querySelector('[data-player-message]');
        if (!video) {
            return;
        }

        const showMessage = (text) => {
            if (!message) {
                return;
            }
            message.textContent = text;
            message.classList.add('active');
            window.setTimeout(() => message.classList.remove('active'), 4200);
        };

        const loadSource = () => {
            if (player.dataset.loaded === 'true') {
                return;
            }
            const source = video.dataset.hls;
            if (!source) {
                showMessage('当前影片暂无播放源');
                return;
            }

            if (Hls && Hls.isSupported()) {
                const hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hls.loadSource(source);
                hls.attachMedia(video);
                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    player.classList.add('is-ready');
                });
                hls.on(Hls.Events.ERROR, (_event, data) => {
                    if (!data || !data.fatal) {
                        return;
                    }
                    if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
                        showMessage('网络波动，正在重新载入播放源');
                        hls.startLoad();
                    } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
                        showMessage('媒体播放异常，正在尝试恢复');
                        hls.recoverMediaError();
                    } else {
                        showMessage('播放源暂时无法播放');
                        hls.destroy();
                    }
                });
                player.hlsInstance = hls;
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
                player.classList.add('is-ready');
            } else {
                showMessage('当前浏览器不支持 HLS 播放');
            }

            player.dataset.loaded = 'true';
        };

        const play = async () => {
            loadSource();
            try {
                await video.play();
                player.classList.add('is-playing');
                if (button) {
                    button.classList.add('hidden');
                }
            } catch (error) {
                showMessage('请再次点击播放按钮开始播放');
            }
        };

        if (button) {
            button.addEventListener('click', play);
        }
        video.addEventListener('play', () => player.classList.add('is-playing'));
        video.addEventListener('pause', () => player.classList.remove('is-playing'));
    });
}

function setupShareButtons() {
    document.querySelectorAll('[data-share-button]').forEach((button) => {
        button.addEventListener('click', async () => {
            const shareData = {
                title: document.title,
                url: window.location.href
            };
            if (navigator.share) {
                try {
                    await navigator.share(shareData);
                    return;
                } catch (error) {
                    // Fall through to clipboard copy.
                }
            }
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(window.location.href);
                button.textContent = '已复制链接';
                window.setTimeout(() => {
                    button.textContent = '分享';
                }, 1800);
            }
        });
    });
}

function movieCardTemplate(movie) {
    const tags = [movie.year, movie.type, movie.genre].filter(Boolean).map((tag) => `<span>${tag}</span>`).join('');
    return `
        <article class="movie-card" data-filter-card>
            <a href="${movie.url}" class="poster poster-link" aria-label="观看 ${movie.title}">
                <img src="${movie.cover}" alt="${movie.title}" loading="lazy">
                <span class="poster-badge">${movie.primaryGenre}</span>
                <span class="poster-play">▶</span>
            </a>
            <div class="card-body">
                <div class="card-meta">${tags}</div>
                <h3><a href="${movie.url}">${movie.title}</a></h3>
                <p>${movie.description}</p>
                <div class="card-foot">
                    <a class="chip" href="${movie.categoryUrl}">${movie.category}</a>
                    <span class="heat">热度 ${movie.heat}</span>
                </div>
            </div>
        </article>
    `;
}

function setupSearchPage() {
    const results = document.querySelector('[data-search-results]');
    const title = document.querySelector('[data-search-title]');
    if (!results || !window.MOVIE_SEARCH_DATA) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const query = (params.get('q') || '').trim().toLowerCase();
    const data = window.MOVIE_SEARCH_DATA;
    let matches;

    if (query) {
        matches = data.filter((movie) => movie.searchText.includes(query));
        if (title) {
            title.textContent = `“${params.get('q')}” 的搜索结果：${matches.length} 部影片`;
        }
    } else {
        matches = data.slice(0, 60);
        if (title) {
            title.textContent = '热门影片推荐';
        }
    }

    results.innerHTML = matches.slice(0, 120).map(movieCardTemplate).join('');
    setupImageFallbacks();
}

document.addEventListener('DOMContentLoaded', () => {
    setupMobileMenu();
    setupSearchForms();
    setupHeroCarousel();
    setupLocalFilters();
    setupImageFallbacks();
    setupPlayers();
    setupShareButtons();
    setupSearchPage();
});
