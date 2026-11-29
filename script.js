let lang = new URLSearchParams(location.search).get('lang') === 'ko' ? 'ko' : 'vi';
let backgroundAudio;
let startBackgroundMusic = async () => false;

function language(nextLanguage) {
    lang = nextLanguage;
    document.documentElement.lang = lang;

    for (const [id, value] of Object.entries(CONFIG[lang])) {
        const element = document.getElementById(id);
        if (element) element.textContent = value.replaceAll('{name}', CONFIG.name);
    }

    document.querySelectorAll('[data-vi]').forEach((element) => {
        element.textContent = element.dataset[lang];
    });

    const signature = document.getElementById('signature');
    if (signature) signature.textContent = CONFIG.signature;
    history.replaceState(null, '', location.pathname + '?lang=' + lang);
}

async function go(page) {
    // Calling play inside this click handler keeps the browser's user gesture alive,
    // which is necessary for audible music after moving through the pages.
    const started = await startBackgroundMusic();
    if (started) await new Promise((resolve) => setTimeout(resolve, 140));
    location.href = page + '?lang=' + lang;
}

function reveal(id, button) {
    document.getElementById(id).hidden = false;
    button.hidden = true;
}

function blow(button) {
    document.getElementById('cake').textContent = '\u{1F382} \u2728';
    reveal('wishDone', button);
}

function openGift() {
    reveal('surprise', document.getElementById('giftButton'));

    for (let index = 0; index < 34; index += 1) {
        const sparkle = document.createElement('span');
        sparkle.className = 'confetti';
        sparkle.textContent = '\u2726';
        sparkle.style.left = (Math.random() * 100) + 'vw';
        sparkle.style.animationDelay = (Math.random() * .65) + 's';
        document.body.append(sparkle);
        setTimeout(() => sparkle.remove(), 4000);
    }
}

function renderPhotos() {
    const photos = document.getElementById('photos');
    if (!photos) return;

    CONFIG.photos.forEach((src, index) => {
        const frame = document.createElement('div');
        const image = document.createElement('img');
        const caption = document.createElement('span');

        frame.className = 'photo';
        image.src = src;
        image.alt = 'Photo ' + (index + 1);
        caption.textContent = ['your smile', 'your moment', 'your day'][index] || 'your memory';
        frame.append(image, caption);
        photos.append(frame);
    });
}

const MUSIC_SRC = 'HAPPY BIRTHDAY PIANO INSTRUMENTAL - by hsc501.mp3';
const MUSIC_TIME_KEY = 'birthday-crush-music-time';
const MUSIC_ENABLED_KEY = 'birthday-crush-music-enabled';

function setupBackgroundMusic() {
    const audio = new Audio();
    const savedTime = Number(sessionStorage.getItem(MUSIC_TIME_KEY));
    const player = document.createElement('button');
    const hint = document.createElement('div');

    // Resolving from the current page keeps the MP3 on the same Cloudflare tunnel origin.
    audio.src = new URL(MUSIC_SRC, window.location.href).href;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.25;
    audio.playbackRate = 0.94;
    backgroundAudio = audio;

    audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(savedTime) && savedTime > 0 && savedTime < audio.duration) {
            audio.currentTime = savedTime;
        }
    }, { once: true });

    player.type = 'button';
    player.className = 'music-toggle';
    player.setAttribute('aria-label', 'Bật hoặc tắt nhạc nền');
    document.body.append(player);

    hint.className = 'music-hint';
    hint.textContent = 'Chạm một lần để bật nhạc';
    hint.hidden = true;
    document.body.append(hint);

    function paint() {
        const isPlaying = !audio.paused;
        player.classList.toggle('is-playing', isPlaying);
        player.innerHTML = isPlaying
            ? '<span class="music-equalizer"><i></i><i></i><i></i></span><span>Nhạc nền</span><small>25%</small>'
            : '<span class="music-equalizer"><i></i><i></i><i></i></span><span>Bật nhạc</span>';
    }

    function rememberTime() {
        if (Number.isFinite(audio.currentTime)) {
            sessionStorage.setItem(MUSIC_TIME_KEY, String(audio.currentTime));
        }
    }

    startBackgroundMusic = async () => {
        if (localStorage.getItem(MUSIC_ENABLED_KEY) === 'off') return false;
        try {
            await audio.play();
            sessionStorage.setItem('birthday-crush-music-allowed', 'yes');
            hint.hidden = true;
            paint();
            return true;
        } catch {
            hint.hidden = false;
            paint();
            return false;
        }
    };

    player.addEventListener('click', async () => {
        if (audio.paused) {
            localStorage.setItem(MUSIC_ENABLED_KEY, 'on');
            await startBackgroundMusic();
        } else {
            audio.pause();
            localStorage.setItem(MUSIC_ENABLED_KEY, 'off');
            hint.hidden = true;
            paint();
        }
    });

    audio.addEventListener('play', () => {
        hint.hidden = true;
        paint();
    });
    audio.addEventListener('pause', paint);
    audio.addEventListener('error', () => {
        hint.textContent = 'Không tải được nhạc';
        hint.hidden = false;
    });
    audio.addEventListener('timeupdate', rememberTime);
    window.addEventListener('pagehide', rememberTime);
    document.addEventListener('pointerdown', startBackgroundMusic, { once: true });
    document.addEventListener('keydown', startBackgroundMusic, { once: true });

    paint();
    startBackgroundMusic();
}

renderPhotos();
language(lang);
setupBackgroundMusic();
