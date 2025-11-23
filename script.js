const playlist = [
    { title: "Circuitos", artist: "Amanda", src: "videocircuitos.mp4", type: "local" },
    { title: "trilhas", artist: "Amanda", src: "trilhaamigos.mp4", type: "local" }
];

let currentTrackIndex = 0;
let isPlaying = false;
let videoPlayer = null;
let lastVolume = 1;

const mediaContainer = document.getElementById('media-container');
const currentTitleElement = document.getElementById('current-title');
const playPauseBtn = document.getElementById('play-pause-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const rewindBtn = document.getElementById('rewind-btn');
const forwardBtn = document.getElementById('forward-btn');
const seekBar = document.getElementById('seek-bar');
const currentTimeElement = document.getElementById('current-time');
const durationElement = document.getElementById('duration');
const musicListUL = document.getElementById('music-list');
const volumeSlider = document.getElementById('volume-slider');
const muteBtn = document.getElementById('mute-btn');


function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

function loadTrack(index) {
    const track = playlist[index];
    currentTitleElement.textContent = `${track.title} - ${track.artist}`;

    mediaContainer.innerHTML = '';
    videoPlayer = null;

    if (track.type === "local") {
        const videoElement = document.createElement('video');
        videoElement.id = 'active-video-player';
        videoElement.src = track.src;

        videoElement.addEventListener('timeupdate', updateTime);
        videoElement.addEventListener('loadedmetadata', setDuration);
        videoElement.addEventListener('ended', playNext);

        mediaContainer.appendChild(videoElement);
        videoPlayer = videoElement;

        videoPlayer.volume = volumeSlider.value;

        document.querySelector('.time-container').style.display = 'flex';

        playPauseBtn.textContent = isPlaying ? '⏸️' : '▶️';

    } else if (track.type === "embed") {
        const iframeElement = document.createElement('iframe');
        iframeElement.src = track.src;
        iframeElement.allow = "autoplay";

        mediaContainer.appendChild(iframeElement);

        document.querySelector('.time-container').style.display = 'none';

        videoPlayer = null;
        playPauseBtn.textContent = '▶️';
        isPlaying = false;
    }

    updateListHighlight();

    if (videoPlayer) {
        videoPlayer.load();
    }
}

function togglePlayPause() {
    if (!videoPlayer) return;

    if (isPlaying) {
        videoPlayer.pause();
        playPauseBtn.textContent = '▶️';
    } else {
        videoPlayer.play();
        playPauseBtn.textContent = '⏸️';
    }
    isPlaying = !isPlaying;
}

function playNext() {
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadTrack(currentTrackIndex);

    if (videoPlayer && isPlaying) {
        videoPlayer.play();
    } else if (videoPlayer) {
        isPlaying = true;
        togglePlayPause();
    }
}

function playPrev() {
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    loadTrack(currentTrackIndex);

    if (videoPlayer && isPlaying) {
        videoPlayer.play();
    } else if (videoPlayer) {
        isPlaying = true;
        togglePlayPause();
    }
}

function seekTime(delta) {
    if (videoPlayer) {
        videoPlayer.currentTime += delta;
    }
}

function updateTime() {
    if (!videoPlayer) return;

    currentTimeElement.textContent = formatTime(videoPlayer.currentTime);

    const percentage = (videoPlayer.currentTime / videoPlayer.duration) * 100;
    seekBar.value = percentage;
}

function setDuration() {
    if (!videoPlayer) return;

    const totalDuration = videoPlayer.duration;
    durationElement.textContent = formatTime(totalDuration);
    seekBar.max = 100;
}

function renderMusicList() {
    musicListUL.innerHTML = '';
    playlist.forEach((track, index) => {
        const listItem = document.createElement('li');
        listItem.textContent = `${track.title} - ${track.artist}`;
        listItem.dataset.index = index;

        listItem.addEventListener('click', () => {
            currentTrackIndex = index;
            loadTrack(currentTrackIndex);

            if (videoPlayer) {
                isPlaying = true;
                videoPlayer.play().catch(error => {
                    console.warn("Autoplay bloqueado:", error);
                    isPlaying = false;
                    playPauseBtn.textContent = '▶️';
                });
                playPauseBtn.textContent = '⏸️';
            }
            updateListHighlight();
        });

        musicListUL.appendChild(listItem);
    });
}

function updateListHighlight() {
    const listItems = musicListUL.querySelectorAll('li');
    listItems.forEach((item, index) => {
        item.classList.remove('active');
        if (index === currentTrackIndex) {
            item.classList.add('active');
        }
    });
}

function setVolume() {
    const volume = volumeSlider.value;
    if (videoPlayer) {
        videoPlayer.volume = volume;
        videoPlayer.muted = false;
    }
    updateVolumeIcon(volume);
}

function toggleMute() {
    if (!videoPlayer) return;

    if (videoPlayer.muted) {
        videoPlayer.muted = false;
        videoPlayer.volume = lastVolume;
        volumeSlider.value = lastVolume;
        updateVolumeIcon(lastVolume);
    } else {
        lastVolume = videoPlayer.volume;
        videoPlayer.muted = true;
        volumeSlider.value = 0;
        updateVolumeIcon(0);
    }
}

function updateVolumeIcon(volume) {
    if (volume == 0 || (videoPlayer && videoPlayer.muted)) {
        muteBtn.textContent = '🔇';
    } else if (volume < 0.5) {
        muteBtn.textContent = '🔉';
    } else {
        muteBtn.textContent = '🔊';
    }
}


playPauseBtn.addEventListener('click', togglePlayPause);
nextBtn.addEventListener('click', playNext);
prevBtn.addEventListener('click', playPrev);
forwardBtn.addEventListener('click', () => seekTime(10));
rewindBtn.addEventListener('click', () => seekTime(-10));

volumeSlider.addEventListener('input', setVolume);
muteBtn.addEventListener('click', toggleMute);

seekBar.addEventListener('input', () => {
    if (videoPlayer) {
        const seekTimeInSeconds = (seekBar.value / 100) * videoPlayer.duration;
        videoPlayer.currentTime = seekTimeInSeconds;
    }
});


document.addEventListener('DOMContentLoaded', () => {
    renderMusicList();
    loadTrack(currentTrackIndex);

    updateVolumeIcon(volumeSlider.value);
});