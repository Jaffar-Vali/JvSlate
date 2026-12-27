import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

let preferredVoiceId = null;
let speechToken = 0;

// Pick the warmest, clearest voice available on the user's phone or browser
async function initWarmVoice() {
  if (preferredVoiceId !== null) return;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const warmVoice =
      voices.find(
        (v) =>
          v.language?.startsWith('en') &&
          /samantha|aria|jenny|zira|google us english|female|natural/i.test(
            v.name
          )
      ) || voices.find((v) => v.language?.startsWith('en'));

    preferredVoiceId = warmVoice ? warmVoice.identifier : '';
  } catch {
    preferredVoiceId = '';
  }
}

export function stopTeacherVoice() {
  speechToken += 1;
  Speech.stop();
}

function speakLine(text, { pitch = 1.18, rate = 0.92 } = {}) {
  return new Promise(async (resolve) => {
    await initWarmVoice();
    const myToken = ++speechToken;
    Speech.stop();

    Speech.speak(text, {
      voice: preferredVoiceId || undefined,
      pitch,
      rate,
      onDone: () => resolve(myToken === speechToken),
      onStopped: () => resolve(false),
      onError: () => resolve(false),
    });
  });
}

function waitMs(ms, tokenSnapshot) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(tokenSnapshot === speechToken), ms);
  });
}

// Formats "Standing" -> "standing line", "A" -> "letter A", "1" -> "number 1"
export function getReadableLabel(screen, char) {
  if (screen === 'lines') {
    const lower = char.toLowerCase();
    return lower.includes('curve') ? lower : `${lower} line`;
  }
  if (screen === 'abc') return `letter ${char}`;
  if (screen === '123') return `number ${char}`;
  return char;
}

/**
 * 1. Intro sequence when Teach starts or restarts from 0%:
 * "Standing line." -> (pause) -> "Start from here." -> "Can you try the standing line?"
 */
export async function speakTeachIntro(screen, char) {
  const label = getReadableLabel(screen, char);
  const token = speechToken + 1;

  const ok1 = await speakLine(`${label}!`, { pitch: 1.2, rate: 0.9 });
  if (!ok1) return;

  const okWait = await waitMs(350, speechToken);
  if (!okWait) return;

  const ok2 = await speakLine('Start from here.', { pitch: 1.16, rate: 0.92 });
  if (!ok2) return;

  const okWait2 = await waitMs(250, speechToken);
  if (!okWait2) return;

  await speakLine(`Can you try the ${label}?`, { pitch: 1.22, rate: 0.93 });
}

/**
 * 2. Encouraging prompt when the child stops midway:
 * "Very good! Let's extend a little more."
 */
export async function speakMidwayEncourage() {
  const prompts = [
    "Very good! Let's extend a little more.",
    'Nice job! Keep going just a little further.',
    "You're doing great! Let's finish the rest together.",
  ];
  const pick = prompts[Math.floor(Math.random() * prompts.length)];
  await speakLine(pick, { pitch: 1.22, rate: 0.93 });
}

/**
 * 3. Celebration when the child completes the stroke!
 */
export async function speakCelebration(clapSoundRef) {
  if (clapSoundRef?.current) {
    try {
      await clapSoundRef.current.replayAsync();
    } catch {}
  }
  await speakLine('Very good! Wonderful job!', { pitch: 1.28, rate: 0.95 });
}

/**
 * Optional helper to load an applause/clap mp3 if you add assets/sounds/clap.mp3
 */
export async function loadClapSound() {
  try {
    // UNCOMMENT AFTER ADDING assets/sounds/clap.mp3
    /*
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/sounds/clap.mp3')
    );
    return sound;
    */
    return null;
  } catch {
    return null;
  }
}
