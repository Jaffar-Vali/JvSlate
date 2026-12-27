import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

let currentSound = null;
let speechToken = 0;

// Uncomment each entry as you drop the MP3 into assets/sounds/voice/
const VOICE_CLIPS = {
  // Prompts, Corrections & Midway Encouragements
  start_here: require('../../assets/sounds/voice/start_here.mp3'),
  midway_1: require('../../assets/sounds/voice/midway_1.mp3'),
  midway_2: require('../../assets/sounds/voice/midway_2.mp3'),
  midway_3: require('../../assets/sounds/voice/midway_3.mp3'),
  oops_retry: require('../../assets/sounds/voice/oops_retry.mp3'),

  // Stroke-by-Stroke Line Instructions (Used across ABC & 123!)
  draw_standing: require('../../assets/sounds/voice/draw_standing.mp3'),
  draw_sleeping: require('../../assets/sounds/voice/draw_sleeping.mp3'),
  draw_right_slant: require('../../assets/sounds/voice/draw_right_slant.mp3'),
  draw_left_slant: require('../../assets/sounds/voice/draw_left_slant.mp3'),
  draw_curve: require('../../assets/sounds/voice/draw_curve.mp3'),

  // Random Completion Cheers
  cheer_1: require('../../assets/sounds/voice/cheer_1.mp3'),
  cheer_2: require('../../assets/sounds/voice/cheer_2.mp3'),
  cheer_3: require('../../assets/sounds/voice/cheer_3.mp3'),
  cheer_4: require('../../assets/sounds/voice/cheer_4.mp3'),

  // Lines
  Standing: require('../../assets/sounds/voice/line_standing.mp3'),
  Sleeping: require('../../assets/sounds/voice/line_sleeping.mp3'),
  'Right Slant': require('../../assets/sounds/voice/line_right_slant.mp3'),
  'Left Slant': require('../../assets/sounds/voice/line_left_slant.mp3'),
  'Right Curve': require('../../assets/sounds/voice/line_right_curve.mp3'),
  'Left Curve': require('../../assets/sounds/voice/line_left_curve.mp3'),
  'Up Curve': require('../../assets/sounds/voice/line_up_curve.mp3'),
  'Down Curve': require('../../assets/sounds/voice/line_down_curve.mp3'),

  // Numbers 0-9
  // '0': require('../../assets/sounds/voice/num_0.mp3'),
  // '1': require('../../assets/sounds/voice/num_1.mp3'),
  // '2': require('../../assets/sounds/voice/num_2.mp3'),
  // '3': require('../../assets/sounds/voice/num_3.mp3'),
  // '4': require('../../assets/sounds/voice/num_4.mp3'),
  // '5': require('../../assets/sounds/voice/num_5.mp3'),
  // '6': require('../../assets/sounds/voice/num_6.mp3'),
  // '7': require('../../assets/sounds/voice/num_7.mp3'),
  // '8': require('../../assets/sounds/voice/num_8.mp3'),
  // '9': require('../../assets/sounds/voice/num_9.mp3'),

  // Alphabet A-Z
  // A: require('../../assets/sounds/voice/abc_a.mp3'),
  // B: require('../../assets/sounds/voice/abc_b.mp3'),
  // C: require('../../assets/sounds/voice/abc_c.mp3'),
  // D: require('../../assets/sounds/voice/abc_d.mp3'),
  // E: require('../../assets/sounds/voice/abc_e.mp3'),
  // F: require('../../assets/sounds/voice/abc_f.mp3'),
  // G: require('../../assets/sounds/voice/abc_g.mp3'),
  // H: require('../../assets/sounds/voice/abc_h.mp3'),
  // I: require('../../assets/sounds/voice/abc_i.mp3'),
  // J: require('../../assets/sounds/voice/abc_j.mp3'),
  // K: require('../../assets/sounds/voice/abc_k.mp3'),
  // L: require('../../assets/sounds/voice/abc_l.mp3'),
  // M: require('../../assets/sounds/voice/abc_m.mp3'),
  // N: require('../../assets/sounds/voice/abc_n.mp3'),
  // O: require('../../assets/sounds/voice/abc_o.mp3'),
  // P: require('../../assets/sounds/voice/abc_p.mp3'),
  // Q: require('../../assets/sounds/voice/abc_q.mp3'),
  // R: require('../../assets/sounds/voice/abc_r.mp3'),
  // S: require('../../assets/sounds/voice/abc_s.mp3'),
  // T: require('../../assets/sounds/voice/abc_t.mp3'),
  // U: require('../../assets/sounds/voice/abc_u.mp3'),
  // V: require('../../assets/sounds/voice/abc_v.mp3'),
  // W: require('../../assets/sounds/voice/abc_w.mp3'),
  // X: require('../../assets/sounds/voice/abc_x.mp3'),
  // Y: require('../../assets/sounds/voice/abc_y.mp3'),
  // Z: require('../../assets/sounds/voice/abc_z.mp3'),
};

const MIDWAY_KEYS = ['midway_1', 'midway_2', 'midway_3'];
const CHEER_KEYS = ['cheer_1', 'cheer_2', 'cheer_3', 'cheer_4'];

export async function stopTeacherVoice() {
  speechToken += 1;
  Speech.stop();
  const soundToStop = currentSound;
  currentSound = null;
  if (soundToStop) {
    try {
      await soundToStop.stopAsync();
      await soundToStop.unloadAsync();
    } catch {}
  }
}

function playClip(clipKey) {
  return new Promise(async (resolve) => {
    const asset = VOICE_CLIPS[clipKey];
    if (!asset) {
      resolve(true);
      return;
    }

    const myToken = ++speechToken;
    Speech.stop();
    if (currentSound) {
      const oldSound = currentSound;
      currentSound = null;
      try {
        await oldSound.stopAsync();
        await oldSound.unloadAsync();
      } catch {}
    }

    // If user navigated away while unloading old sound, abort immediately
    if (myToken !== speechToken) {
      resolve(false);
      return;
    }

    try {
      const { sound } = await Audio.Sound.createAsync(asset);

      // Critical guard: if user switched screen while loading, unload and never play!
      if (myToken !== speechToken) {
        await sound.unloadAsync();
        resolve(false);
        return;
      }

      currentSound = sound;
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish || status.isLoaded === false) {
          sound.unloadAsync().catch(() => {});
          if (currentSound === sound) currentSound = null;
          resolve(myToken === speechToken);
        }
      });
      await sound.playAsync();
    } catch (e) {
      console.log('Audio clip play failed:', e);
      resolve(false);
    }
  });
}

function waitMs(ms, tokenSnapshot) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(tokenSnapshot === speechToken), ms);
  });
}

export async function speakTeachIntro(screen, char, firstStrokeType) {
  const tokenStart = speechToken + 1;
  const ok1 = await playClip(char);
  if (!ok1) return;

  const activeToken = VOICE_CLIPS[char] ? speechToken : tokenStart;
  if (VOICE_CLIPS[char]) {
    const okWait = await waitMs(250, activeToken);
    if (!okWait) return;
  }

  if (screen !== 'lines' && firstStrokeType && VOICE_CLIPS[firstStrokeType]) {
    await playClip(firstStrokeType);
    return;
  }

  await playClip('start_here');
}

export async function speakNextStrokeCue(strokeType) {
  if (strokeType && VOICE_CLIPS[strokeType]) {
    await playClip(strokeType);
    return;
  }
  await speakMidwayEncourage();
}

export async function speakMidwayEncourage() {
  const available = MIDWAY_KEYS.filter((k) => VOICE_CLIPS[k]);
  if (available.length === 0) return;
  const pick = available[Math.floor(Math.random() * available.length)];
  await playClip(pick);
}

export async function speakCelebration() {
  const available = CHEER_KEYS.filter((k) => VOICE_CLIPS[k]);
  if (available.length === 0) return;
  const pick = available[Math.floor(Math.random() * available.length)];
  await playClip(pick);
}

export async function speakCorrection() {
  await playClip('oops_retry');
}

export async function loadClapSound() {
  return null;
}
