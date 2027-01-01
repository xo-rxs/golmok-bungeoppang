// Web Audio로 만드는 효과음
import { G } from './state.js';

let AC, noise;
// 전화가 오거나 다른 앱을 다녀오면 소리가 멈춰 있다. 화면을 누르면 다시 켠다
document.addEventListener('pointerdown', () => AC && AC.state !== 'running' && AC.resume().catch(() => {}));
function snd(kind, who) {
  if (G.mute) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime;
    const tone = (f, at, d, v = 0.12, type = 'triangle', to) => {
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t + at);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + at + d);
      g.gain.setValueAtTime(v, t + at);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + d);
      o.connect(g).connect(AC.destination);
      o.start(t + at);
      o.stop(t + at + d);
    };
    const hiss = (d, v, f) => {
      if (!noise) {
        noise = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
        const a = noise.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      const s = AC.createBufferSource(),
        q = AC.createBiquadFilter(),
        g = AC.createGain();
      s.buffer = noise;
      q.type = 'bandpass';
      q.frequency.value = f;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      s.connect(q).connect(g).connect(AC.destination);
      s.start(t);
      s.stop(t + d);
    };
    ({
      pour: () => hiss(0.55, 0.16, 3200),
      fill: () => tone(240, 0, 0.12, 0.16, 'sine', 120),
      flip: () => {
        tone(320, 0, 0.1, 0.1, 'square', 520);
        hiss(0.35, 0.2, 4200);
      },
      out: () => {
        tone(520, 0, 0.1);
        tone(780, 0.07, 0.14);
      },
      gold: () => {
        tone(660, 0, 0.1);
        tone(880, 0.07, 0.1);
        tone(1175, 0.14, 0.2);
      },
      bag: () => hiss(0.12, 0.14, 1800),
      clink: () => {
        const f = 2100 + Math.random() * 900;
        tone(f, 0, 0.12, 0.05, 'sine');
        tone(f * 1.48, 0.012, 0.16, 0.035, 'sine');
      },
      coin: () => {
        tone(988, 0, 0.08, 0.1, 'square');
        tone(1319, 0.08, 0.3, 0.1, 'square');
      },
      bad: () => tone(200, 0, 0.3, 0.14, 'sawtooth', 90),
      give: () => tone(440, 0, 0.09, 0.1, 'sine', 660),
      ding: () => {
        tone(2093, 0, 0.5, 0.09, 'sine');
        tone(3136, 0.01, 0.35, 0.04, 'sine');
      },
      jing: () => [784, 988, 1175, 988, 1319].forEach((f, i) => tone(f, 0.3 + i * 0.11, 0.14, 0.05, 'square')),
      print: () => {
        for (let i = 0; i < 18; i++) tone(i % 2 ? 1500 : 1180, 0.3 + i * 0.075, 0.045, 0.016, 'square');
        tone(130, 1.82, 0.14, 0.2, 'sine', 60);
      },
      bell: () => {
        tone(1568, 0, 0.3, 0.07, 'sine');
        tone(1245, 0.13, 0.4, 0.07, 'sine');
      },
      page: () => {
        hiss(0.22, 0.16, 2400);
        tone(150, 0.02, 0.12, 0.12, 'sine', 70);
      },
      dawn: () =>
        [0, 0.16, 0.3, 0.82, 0.98].forEach((d, i) =>
          tone(2300 + (i % 3) * 340, 0.25 + d, 0.11, 0.035, 'sine', 3100 - (i % 2) * 500),
        ),
      win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.26, 0.11, 'triangle')),
      talk: () => {
        const b = { student: 420, worker: 210, granny: 300, kid: 560, cat: 760, me: 340 }[who] || 340;
        for (let i = 0; i < 6; i++)
          tone(
            b * (0.88 + Math.random() * 0.28),
            i * 0.085,
            0.07,
            0.05,
            who === 'cat' ? 'sawtooth' : 'triangle',
            b * (who === 'cat' ? 1.5 : 1),
          );
      },
    })[kind]?.();
  } catch (e) {}
}

export { snd };
