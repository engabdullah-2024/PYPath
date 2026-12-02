import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const SOURCES = {
  tap: require('../../assets/sounds/tap.wav'),
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  complete: require('../../assets/sounds/complete.wav'),
  streak: require('../../assets/sounds/streak.wav'),
  heart: require('../../assets/sounds/heart.wav'),
} as const;

export type SoundName = keyof typeof SOURCES;

const VOLUME: Record<SoundName, number> = { tap: 0.5, correct: 0.9, wrong: 0.8, complete: 1, streak: 0.9, heart: 0.8 };
const MUSIC_VOLUME = 0.22;

let players: Partial<Record<SoundName, AudioPlayer>> = {};
let music: AudioPlayer | null = null;
let configured = false;

// Play through media volume even when the ringer is on vibrate/silent, like games do.
// (With playsInSilentMode: false, expo-audio on Android drops every sound unless the
// ringer is in normal mode, so most phones heard nothing.)
const AUDIO_MODE = { playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false } as const;

function configure() {
  if (configured) return;
  configured = true;
  setAudioModeAsync(AUDIO_MODE).catch(() => {
    configured = false; // try again on the next sound
  });
}

function player(name: SoundName): AudioPlayer | null {
  try {
    configure();
    if (!players[name]) {
      const p = createAudioPlayer(SOURCES[name]);
      p.volume = VOLUME[name];
      players[name] = p;
    }
    return players[name] ?? null;
  } catch {
    return null;
  }
}

/** Load effect players early so the first sound is not delayed. */
export function preloadSounds() {
  (Object.keys(SOURCES) as SoundName[]).forEach((n) => player(n));
}

export function playSound(name: SoundName, enabled: boolean) {
  if (!enabled) return;
  const p = player(name);
  if (!p) return;
  try {
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {
    // sound is optional; never break the lesson over it
  }
}

export function startMusic(enabled: boolean) {
  if (!enabled) return stopMusic();
  try {
    configure();
    if (!music) {
      music = createAudioPlayer(require('../../assets/sounds/music.wav'));
      music.loop = true;
      music.volume = MUSIC_VOLUME;
    }
    music.play();
  } catch {
    music = null;
  }
}

export function stopMusic() {
  try {
    music?.pause();
    music?.seekTo(0).catch(() => {});
  } catch {
    // ignore
  }
}

export function releaseAudio() {
  try {
    Object.values(players).forEach((p) => p?.remove());
    music?.remove();
  } catch {
    // ignore
  }
  players = {};
  music = null;
}
