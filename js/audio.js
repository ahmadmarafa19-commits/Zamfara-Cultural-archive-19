/* =========================================================
   audio.js
   A real HTML5 <audio>-backed player: play/pause/stop, seek,
   volume/mute, next/prev, playback speed, repeat and shuffle.
   Also exposes playTone(), a tiny Web Audio beep used by the
   proverb "pronunciation" preview buttons.
   ========================================================= */

import { qs, el, formatTime, showToast } from './utils.js';

/** The playlist. Files live in assets/audio/ and are generated
 *  placeholder recordings (see assets/audio/README.txt) — swap
 *  in real field recordings with the same filenames to go live. */
export const playlist = [
  { title: 'Wakar fari', speaker: 'Alhaji musa dan kwairo', src: 'assets/audio/track-01.wav' },
  { title: 'Wakar Noma', speaker: 'Muhammadu Gawo', src: 'assets/audio/track-02.wav' },
  { title: 'Wakar Dambe', speaker: 'Alhaji Musa Dan kwairo', src: 'assets/audio/track-03.wav' },
  { title: 'duniya mai ban mamaki', speaker: 'sani sabulu \u0110anjuma', src: 'assets/audio/track-04.wav' },
  { title: 'Allah mai girma', speaker: 'sani sabulu', src: 'assets/audio/track-05.wav' },
  { title: 'mai dadiro:', speaker: 'sani sabulu', src: 'assets/audio/track-06.wav' },
];

class AudioPlayer {
  constructor(tracks) {
    this.tracks = tracks;
    this.index = 0;
    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.repeat = false;
    this.shuffle = false;
    this.dom = {};
    this._bindAudioEvents();
  }

  /* ---------- wiring the DOM (called once from renderAudioSection) ---------- */
  attachDom(dom) {
    this.dom = dom;
    dom.playBtn.addEventListener('click', () => this.toggle());
    dom.stopBtn.addEventListener('click', () => this.stop());
    dom.nextBtn.addEventListener('click', () => this.next());
    dom.prevBtn.addEventListener('click', () => this.prev());
    dom.repeatBtn.addEventListener('click', () => this.toggleRepeat());
    dom.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
    dom.muteBtn.addEventListener('click', () => this.toggleMute());
    dom.speedSelect.addEventListener('change', (e) => this.setSpeed(parseFloat(e.target.value)));
    dom.volumeRange.addEventListener('input', (e) => this.setVolume(parseFloat(e.target.value)));
    dom.progressRange.addEventListener('input', (e) => this.seekPreview(parseFloat(e.target.value)));
    dom.progressRange.addEventListener('change', (e) => this.seek(parseFloat(e.target.value)));
    this.setVolume(0.8);
  }

  _bindAudioEvents() {
    this.audio.addEventListener('timeupdate', () => this._updateProgress());
    this.audio.addEventListener('loadedmetadata', () => this._updateProgress());
    this.audio.addEventListener('ended', () => this._handleEnded());
    this.audio.addEventListener('play', () => this._setPlayingUI(true));
    this.audio.addEventListener('pause', () => this._setPlayingUI(false));
    this.audio.addEventListener('error', () => {
      showToast('This track could not be loaded.', 'error');
    });
  }

  load(index, autoplay = true) {
    this.index = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    const track = this.tracks[this.index];
    this.audio.src = track.src;
    if (this.dom.nowTitle) this.dom.nowTitle.textContent = track.title;
    if (this.dom.nowSpeaker) this.dom.nowSpeaker.textContent = track.speaker;
    this._highlightActiveRow();
    if (autoplay) this.play();
  }

  play() {
    if (!this.audio.src) this.load(this.index, false);
    this.audio.play().catch(() => {
      showToast('Playback was blocked by the browser. Press play again.', 'error');
    });
  }

  pause() { this.audio.pause(); }

  toggle() {
    if (this.audio.paused) this.play();
    else this.pause();
  }

  stop() {
    this.audio.pause();
    this.audio.currentTime = 0;
    this._updateProgress();
  }

  next() {
    const nextIndex = this.shuffle ? this._randomIndex() : this.index + 1;
    this.load(nextIndex, true);
  }

  prev() {
    const prevIndex = this.shuffle ? this._randomIndex() : this.index - 1;
    this.load(prevIndex, true);
  }

  _randomIndex() {
    if (this.tracks.length <= 1) return 0;
    let next;
    do { next = Math.floor(Math.random() * this.tracks.length); } while (next === this.index);
    return next;
  }

  _handleEnded() {
    if (this.repeat) { this.audio.currentTime = 0; this.play(); return; }
    this.next();
  }

  toggleRepeat() {
    this.repeat = !this.repeat;
    this.dom.repeatBtn.classList.toggle('toggled', this.repeat);
    this.dom.repeatBtn.setAttribute('aria-pressed', String(this.repeat));
  }

  toggleShuffle() {
    this.shuffle = !this.shuffle;
    this.dom.shuffleBtn.classList.toggle('toggled', this.shuffle);
    this.dom.shuffleBtn.setAttribute('aria-pressed', String(this.shuffle));
  }

  setSpeed(rate) { this.audio.playbackRate = rate; }

  setVolume(vol) {
    this.audio.volume = vol;
    if (this.dom.volumeRange) this.dom.volumeRange.value = vol;
    if (vol === 0) this._setMuteUI(true);
    else if (!this.audio.muted) this._setMuteUI(false);
  }

  toggleMute() {
    this.audio.muted = !this.audio.muted;
    this._setMuteUI(this.audio.muted);
  }

  _setMuteUI(isMuted) {
    if (!this.dom.muteBtn) return;
    this.dom.muteBtn.innerHTML = isMuted
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';
  }

  /** Live-update the time label while dragging, without committing the seek yet. */
  seekPreview(value) {
    if (this.dom.currentTimeLabel) this.dom.currentTimeLabel.textContent = formatTime(value);
  }

  seek(value) {
    if (isFinite(this.audio.duration)) this.audio.currentTime = value;
  }

  _updateProgress() {
    const { currentTime, duration } = this.audio;
    if (this.dom.progressRange) {
      this.dom.progressRange.max = isFinite(duration) ? duration : 0;
      this.dom.progressRange.value = currentTime || 0;
    }
    if (this.dom.currentTimeLabel) this.dom.currentTimeLabel.textContent = formatTime(currentTime);
    if (this.dom.durationLabel) this.dom.durationLabel.textContent = formatTime(duration || 0);
  }

  _setPlayingUI(isPlaying) {
    if (this.dom.playBtn) {
      this.dom.playBtn.innerHTML = isPlaying
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
      this.dom.playBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
    }
    this._highlightActiveRow(isPlaying);
  }

  _highlightActiveRow(isPlaying = !this.audio.paused) {
    if (!this.dom.rows) return;
    this.dom.rows.forEach((row, i) => {
      row.classList.toggle('playing', i === this.index && isPlaying);
    });
  }
}

let player;

function buildPlayerControls() {
  const wrap = el('div', { class: 'player', role: 'region', 'aria-label': 'Audio player' });

  const now = el('div', { class: 'player-now' });
  const nowTitle = el('h4', {}, 'Select a track to begin');
  const nowSpeaker = el('span', {}, 'Zamfara Cultural Language Archive');
  now.append(nowTitle, nowSpeaker);

  const progressRow = el('div', { class: 'player-progress' });
  const currentTimeLabel = el('span', { class: 'player-time' }, '0:00');
  const progressRange = el('input', {
    type: 'range', class: 'player-range', min: '0', max: '0', step: '0.1', value: '0',
    'aria-label': 'Seek',
  });
  const durationLabel = el('span', { class: 'player-time end' }, '0:00');
  progressRow.append(currentTimeLabel, progressRange, durationLabel);

  const controlsRow = el('div', { class: 'player-controls' });

  const btns = el('div', { class: 'player-btns' });
  const prevBtn = el('button', { type: 'button', class: 'player-btn', 'aria-label': 'Previous track', html: iconPrev() });
  const playBtn = el('button', { type: 'button', class: 'player-btn primary', 'aria-label': 'Play', html: iconPlay() });
  const stopBtn = el('button', { type: 'button', class: 'player-btn', 'aria-label': 'Stop', html: iconStop() });
  const nextBtn = el('button', { type: 'button', class: 'player-btn', 'aria-label': 'Next track', html: iconNext() });
  const repeatBtn = el('button', { type: 'button', class: 'player-btn', 'aria-label': 'Toggle repeat', 'aria-pressed': 'false', html: iconRepeat() });
  const shuffleBtn = el('button', { type: 'button', class: 'player-btn', 'aria-label': 'Toggle shuffle', 'aria-pressed': 'false', html: iconShuffle() });
  btns.append(prevBtn, playBtn, stopBtn, nextBtn, repeatBtn, shuffleBtn);

  const extra = el('div', { class: 'player-extra' });
  const volumeWrap = el('div', { class: 'player-volume' });
  const muteBtn = el('button', { type: 'button', class: 'player-btn', 'aria-label': 'Mute', html: iconVolume() });
  const volumeRange = el('input', { type: 'range', class: 'player-range', min: '0', max: '1', step: '0.05', value: '0.8', 'aria-label': 'Volume' });
  volumeWrap.append(muteBtn, volumeRange);

  const speedSelect = el('select', { class: 'player-speed', 'aria-label': 'Playback speed' });
  ['0.75', '1', '1.25', '1.5', '2'].forEach((rate) => {
    speedSelect.appendChild(el('option', { value: rate, selected: rate === '1' ? 'selected' : undefined }, `${rate}x`));
  });

  extra.append(volumeWrap, speedSelect);
  controlsRow.append(btns, extra);
  wrap.append(now, progressRow, controlsRow);

  return {
    wrap, nowTitle, nowSpeaker, currentTimeLabel, durationLabel, progressRange,
    playBtn, stopBtn, prevBtn, nextBtn, repeatBtn, shuffleBtn, muteBtn, volumeRange, speedSelect,
  };
}

function buildPlaylistRows() {
  return playlist.map((track, i) => {
    const row = el('div', { class: 'audio-row', tabindex: '0', role: 'button', 'aria-label': `Play ${track.title}` });
    const playIcon = el('button', { type: 'button', class: 'audio-play', 'aria-hidden': 'true', tabindex: '-1', html: iconPlay() });
    const info = el('div', { class: 'audio-info' });
    info.append(el('h4', {}, track.title), el('span', {}, track.speaker));
    const eq = el('span', { class: 'eq', style: 'display:flex;gap:2px;align-items:flex-end;height:14px;width:16px;' }, [
      el('i', { style: 'width:3px;height:100%;background:var(--gold);display:inline-block;' }),
      el('i', { style: 'width:3px;height:100%;background:var(--gold);display:inline-block;' }),
      el('i', { style: 'width:3px;height:100%;background:var(--gold);display:inline-block;' }),
    ]);
    row.append(playIcon, info, eq);

    const activate = () => {
      if (player.index === i && !player.audio.paused) player.pause();
      else player.load(i, true);
    };
    row.addEventListener('click', activate);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
    });

    return row;
  });
}

/** Entry point called from app.js when the Audio section is present. */
export function initAudio() {
  const container = qs('#audioList');
  if (!container) return;

  const controls = buildPlayerControls();
  const rows = buildPlaylistRows();

  const section = qs('#audio .wrap');
  section.insertBefore(controls.wrap, container);
  container.innerHTML = '';
  rows.forEach((row) => container.appendChild(row));

  player = new AudioPlayer(playlist);
  player.attachDom({ ...controls, rows });
}

/* ---------------- tiny inline icons ---------------- */
function iconPlay() { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'; }
function iconStop() { return '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14"/></svg>'; }
function iconNext() { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M5 4l10 8-10 8V4z"/><rect x="17" y="4" width="2" height="16"/></svg>'; }
function iconPrev() { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 4L9 12l10 8V4z"/><rect x="5" y="4" width="2" height="16"/></svg>'; }
function iconRepeat() { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>'; }
function iconShuffle() { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>'; }
function iconVolume() { return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>'; }

/* ---------------- pronunciation preview tone ---------------- */
let audioCtx;

/** Plays a short chime using the Web Audio API — used by proverb "play" buttons
 *  as a lightweight stand-in until real pronunciation clips are attached. */
export function playTone() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
    osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.4);
  } catch (err) {
    showToast('Pronunciation preview unavailable in this browser.', 'error');
  }
}
