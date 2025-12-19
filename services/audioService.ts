// Assuming Tone is loaded via CDN as per index.html
declare const Tone: any;

let bgmSynth: any = null;
let bassSynth: any = null;
let currentBgmLoop: any = null;
let isAudioInit = false;

export const initAudio = async () => {
  if (isAudioInit) return;
  await Tone.start();
  isAudioInit = true;

  bgmSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "square" },
    envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.1 }
  }).toDestination();
  bgmSynth.volume.value = -12;

  bassSynth = new Tone.Synth({
    oscillator: { type: "sawtooth" },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.2, release: 0.1 }
  }).toDestination();
  bassSynth.volume.value = -6;
};

export const playBGM = (type: 'normal' | 'boss' | 'win') => {
  if (!isAudioInit) return;

  Tone.Transport.stop();
  Tone.Transport.cancel();
  if (currentBgmLoop) {
    currentBgmLoop.dispose();
    currentBgmLoop = null;
  }

  if (type === 'normal') {
    const melody = [
      ["C4", "E4", "G4"], null, ["E4", "G4", "C5"], null,
      ["A3", "C4", "E4"], null, ["C4", "E4", "A4"], null,
      ["F3", "A3", "C4"], null, ["A3", "C4", "F4"], null,
      ["G3", "B3", "D4"], null, ["B3", "D4", "G4"], null
    ];
    currentBgmLoop = new Tone.Sequence((time: any, note: any) => {
      if (note) bgmSynth.triggerAttackRelease(note, "8n", time);
    }, melody, "8n");
    Tone.Transport.bpm.value = 130;
    Tone.Transport.start();
    currentBgmLoop.start(0);

  } else if (type === 'boss') {
    const bossMelody = [
      "C3", "C3", "Eb3", "C3", "F#3", "C3", "Eb3", "C3",
      "G3", "G2", "Bb2", "G2", "C#3", "G2", "Bb2", "G2"
    ];
    currentBgmLoop = new Tone.Sequence((time: any, note: any) => {
      bassSynth.triggerAttackRelease(note, "16n", time);
    }, bossMelody, "16n");
    Tone.Transport.bpm.value = 160;
    Tone.Transport.start();
    currentBgmLoop.start(0);

  } else if (type === 'win') {
    const now = Tone.now();
    const fanfare = new Tone.PolySynth(Tone.Synth).toDestination();
    fanfare.volume.value = -2;
    fanfare.triggerAttackRelease(["C4", "E4", "G4"], "8n", now);
    fanfare.triggerAttackRelease(["C4", "E4", "G4"], "8n", now + 0.15);
    fanfare.triggerAttackRelease(["C4", "E4", "G4"], "8n", now + 0.3);
    fanfare.triggerAttackRelease(["E4", "G4", "C5"], "2n", now + 0.5);
  }
};

export const playSound = (type: 'jump' | 'coin' | 'bump' | 'bossHit' | 'bossFire') => {
  if (!isAudioInit) return;
  const now = Tone.now();

  if (type === 'jump') {
    const jumpSynth = new Tone.Synth({ oscillator: { type: "square" }, envelope: { attack: 0.01, decay: 0.1, sustain: 0, release: 0.1 } }).toDestination();
    jumpSynth.volume.value = -12;
    jumpSynth.triggerAttackRelease("A4", "16n", now);
    jumpSynth.triggerAttackRelease("E5", "16n", now + 0.05);
  } else if (type === 'coin') {
    const coinSynth = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.1 } }).toDestination();
    coinSynth.volume.value = -10;
    coinSynth.triggerAttackRelease("B5", "16n", now);
    coinSynth.triggerAttackRelease("E6", "32n", now + 0.1);
  } else if (type === 'bump') {
    const bumpSynth = new Tone.MembraneSynth().toDestination();
    bumpSynth.volume.value = -5;
    bumpSynth.triggerAttackRelease("C2", "16n");
  } else if (type === 'bossHit') {
    const noise = new Tone.NoiseSynth({
      noise: { type: 'brown' },
      envelope: { attack: 0.005, decay: 0.3, sustain: 0 }
    }).toDestination();
    noise.triggerAttackRelease("8n");
  } else if (type === 'bossFire') {
    const fireSynth = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.2 }
    }).toDestination();
    fireSynth.triggerAttackRelease("4n");
  }
};
