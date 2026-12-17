// The bench's alternating tick / tock and short filtered ratchet bursts.
let audio, master, rainGain, noise;
let enabled = true;
const toggle = document.querySelector('#sound');
const Audio = window.AudioContext || window.webkitAudioContext;
if (!Audio) toggle.hidden = true;

function filteredNoise(frequency, output) {
  const source = audio.createBufferSource();
  source.buffer = noise;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  source.connect(filter).connect(output);
  return source;
}

export function unlockSound() {
  if (!enabled || !Audio) return;
  if (!audio) {
    audio = new Audio();
    master = audio.createGain();
    master.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    rainGain = audio.createGain();
    rainGain.gain.value = 0;
    rainGain.connect(master);
    for (const frequency of [370, 3100]) {
      const rain = filteredNoise(frequency, rainGain);
      rain.loop = true;
      rain.start();
    }
  }
  if (audio.state === 'suspended') audio.resume();
}

toggle.addEventListener('click', () => {
  enabled = !enabled;
  toggle.setAttribute('aria-pressed', String(enabled));
  toggle.title = enabled ? 'Mute sound' : 'Enable sound';
  unlockSound();
  if (audio) master.gain.setTargetAtTime(enabled ? 1 : 0, audio.currentTime, .02);
});

export function rainVolume(speed) {
  if (audio) rainGain.gain.setTargetAtTime(speed * .094, audio.currentTime, .08);
}

export function tick(frequency, volume) {
  if (!audio || !enabled) return;
  const now = audio.currentTime;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .032);
  gain.connect(master);
  const click = filteredNoise(frequency, gain);
  click.start(now, Math.random());
  click.stop(now + .04);
}
