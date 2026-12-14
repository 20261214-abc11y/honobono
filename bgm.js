// ほのぼの村 Ver.1.0 - BGM＆効果音モジュール
(() => {
  const GS = () => window.GSTATE || {};
  let ctx = null, nBuf = null, bgmGain = null, bgmFlt = null, curTrack = null;
  let soundOn = true, ready = false, bgmPer = null, bgmTm = null, bgmSt = 0, nextT = 0;

  const SEMI = { C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11 };
  const n2f = n => {
    if (!n || typeof n !== 'string') return null;
    const m = n.match(/^([A-G][#b]?)(-?\d)$/);
    return m && SEMI[m[1]] !== undefined ? 440 * Math.pow(2, ((+m[2]+1)*12 + SEMI[m[1]] - 69)/12) : null;
  };

  function osc(tp, f1, f2, dur, vol, t, dst, atk=.006) {
    if (!ctx || !f1) return;
    try {
      const t0 = t ?? ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tp; o.frequency.setValueAtTime(f1, t0);
      if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g); g.connect(dst || ctx.destination); o.start(t0); o.stop(t0 + dur + .02);
    } catch(e){}
  }

  function noise(ft, f1, f2, q, dur, vol, t, dst, atk=.008) {
    if (!ctx || !nBuf) return;
    try {
      const t0 = t ?? ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = nBuf; f.type = ft; f.frequency.setValueAtTime(f1, t0);
      if (f2 && f2 !== f1) f.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
      if (q) f.Q.value = q;
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(dst || ctx.destination); s.start(t0); s.stop(t0 + dur + .02);
    } catch(e){}
  }

  function updVol(fade=.25) {
    if (!ctx || !bgmGain) return;
    try {
      const st = GS(), now = ctx.currentTime;
      const tgt = (!soundOn || st.miniActive) ? .0001 : (st.isTalking ? .42 : (st.locationMode === 'indoor' ? .52 : .72));
      bgmGain.gain.cancelScheduledValues(now); bgmGain.gain.setValueAtTime(Math.max(.0001, bgmGain.gain.value), now);
      bgmGain.gain.linearRampToValueAtTime(tgt, now + fade);
      if (bgmFlt) {
        bgmFlt.frequency.cancelScheduledValues(now); bgmFlt.frequency.setValueAtTime(bgmFlt.frequency.value, now);
        bgmFlt.frequency.exponentialRampToValueAtTime(st.locationMode === 'indoor' ? 1650 : 18000, now + .35);
      }
    } catch(e){}
  }

  function sFlute(n, t, dur, vol, out, br=false) {
    const f = n2f(n); if (!f || !ctx || !out) return;
    try {
      const cd = Math.max(.08, dur), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator();
      const fl = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain(), lg = ctx.createGain();
      o1.type = br ? 'sawtooth' : 'sine'; o1.frequency.setValueAtTime(f, t);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(f*2, t); g2.gain.setValueAtTime(br ? .18 : .12, t);
      lfo.frequency.setValueAtTime(5.2, t); lg.gain.setValueAtTime(f*.005, t); lfo.connect(lg); lg.connect(o1.frequency);
      fl.type = 'lowpass'; fl.frequency.setValueAtTime(br ? 1450 : 2100, t);
      const atk = Math.min(.045, cd*.25);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t+atk);
      g.gain.setValueAtTime(vol*.88, Math.max(t+atk+.01, t+cd-.05)); g.gain.exponentialRampToValueAtTime(.0001, t+cd);
      o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g); g.connect(out);
      o1.start(t); o2.start(t); lfo.start(t); o1.stop(t+cd+.02); o2.stop(t+cd+.02); lfo.stop(t+cd+.02);
    } catch(e){}
  }

  function sGuitar(n, t, dur, vol, out) {
    const f = n2f(n); if (!f || !ctx || !out) return;
    try {
      const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f, t); fl.type = 'lowpass';
      fl.frequency.setValueAtTime(2500, t); fl.frequency.exponentialRampToValueAtTime(700, t+Math.min(.32, dur));
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t+.01); g.gain.exponentialRampToValueAtTime(.0001, t+dur+.1);
      o.connect(fl); fl.connect(g); g.connect(out); o.start(t); o.stop(t+dur+.12);
    } catch(e){}
  }

  const sRhodes = (ns, t, dur, vol, out) => ns.forEach((n, i) => {
    const f = n2f(n); if (!f) return;
    osc('sine', f, f, dur+.2, vol, t+i*.02, out, .03); osc('sine', f*2, f*2, .16, vol*.18, t+i*.02, out, .01);
  });

  const sMarimba = (n, t, vol, out) => {
    const f = n2f(n); if (!f) return;
    osc('sine', f, f, f>700?.32:.52, vol, t, out, .005); osc('sine', f*3.98, f*3.98, .055, vol*.28, t, out, .003);
    noise('bandpass', Math.min(4000, f*3.5), null, 3, .018, vol*.22, t, out, .002);
  };

  function sBass(n, t, dur, vol, out) {
    const f = n2f(n); if (!f || !ctx || !out) return;
    try {
      const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f, t); fl.type = 'lowpass'; fl.frequency.setValueAtTime(360, t);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t+.014); g.gain.exponentialRampToValueAtTime(.0001, t+dur+.08);
      o.connect(fl); fl.connect(g); g.connect(out); o.start(t); o.stop(t+dur+.1);
    } catch(e){}
  }

  const pMel = (title, bpm, txt) => ({
    title, bpm, bars: txt.trim().split('\n').map(l => {
      const [b, ch, m] = l.trim().split('|'), bs = b.split(',');
      return { bass: bs.length===4?[bs[0],0,bs[1],0,bs[2],0,bs[3],0]:[bs[0]||0,0,0,0,bs[1]||0,0,0,0], ch: ch.split(' '), mel: m.split(' ').map(x=>x==='.'?0:[x.split(':')[0],+x.split(':')[1]]) };
    })
  });
  const pNgt = (title, bpm, txt) => ({
    title, bpm, bars: txt.trim().split('\n').map(l => {
      const [b, ch, m, st] = l.trim().split('|'), [b0, b4] = b.split(',');
      return { bass:[b0||0,0,0,0,b4||0,0,0,0], ch: ch.split(' '), mar: m.split(' ').map(x=>x==='.'?0:x), st: st.split(' ').map(x=>x==='.'?0:x) };
    })
  });

  const SONGS = {
    morning: pMel('🌅 あさ「おはよう！ほのぼの村」', 112, `
C3,G2|C4 E4 G4|E5:2 . G5:1 E5:1 C5:2 . D5:2 .
B2,G2|B3 D4 G4|D5:3 . . B4:1 D5:2 . . .
A2,E2|A3 C4 E4|C5:2 . E5:1 D5:1 C5:2 . A4:2 .
E2,B2|G3 B3 E4|B4:3 . . G4:1 A4:1 B4:2 . .
F2,C3|A3 C4 F4|C5:2 . A4:1 C5:1 F5:2 . E5:2 .
C3,G2|G3 C4 E4|E5:2 . D5:1 C5:1 G4:3 . . .
D2,A2|A3 C4 F4|A4:2 . C5:1 D5:1 E5:2 . D5:2 .
G2,D3|B3 D4 F4|D5:4 . . . . G4:2 . .
C3,G2|C4 E4 G4|E5:2 . G5:1 A5:1 G5:2 . E5:2 .
B2,G2|B3 D4 G4|D5:2 . B4:1 D5:1 G5:3 . . .
A2,E2|A3 C4 E4|E5:2 . C5:1 E5:1 A5:2 . G5:2 .
G2,D3|B3 D4 G4|G5:3 . . E5:1 D5:2 . . .
F2,C3|A3 C4 F4|C5:2 . F5:1 E5:1 D5:2 . C5:2 .
E2,B2|G3 B3 E4|B4:2 . E5:1 D5:1 C5:2 . B4:2 .
D2,G2|A3 C4 F4|A4:2 . D5:2 . B4:2 . D5:2 .
C3,G2|C4 E4 G4|C5:5 . . . . . . .
F2,C3|A3 C4 F4|A5:2 . G5:1 F5:1 E5:2 . F5:2 .
G2,D3|B3 D4 F4|G5:3 . . F5:1 E5:2 . D5:2 .
E2,B2|G3 B3 E4|G5:2 . E5:1 D5:1 C5:2 . E5:2 .
A2,E2|A3 C4 E4|E5:3 . . C5:1 A4:2 . C5:2 .
D2,A2|A3 C4 F4|D5:2 . F5:1 E5:1 D5:2 . C5:2 .
G2,D3|B3 D4 G4|B4:2 . D5:1 G5:1 F5:2 . D5:2 .
C3,Bb2|C4 E4 G4|E5:3 . . C5:1 E5:2 . G5:2 .
F2,G2|B3 D4 F4|F5:2 . E5:2 . D5:3 . . .`),
    evening: pMel('🌇 ゆうがた「あかね色の帰り道」', 94, `
F2,C3|F3 A3 C4 E4|A4:3 . . C5:1 E5:2 . D5:2 .
A2,E2|G3 A3 C4 E4|C5:4 . . . . A4:2 . .
D2,A2|F3 A3 C4 D4|F5:2 . E5:1 D5:1 C5:2 . A4:2 .
C3,F2|Eb3 G3 Bb3 C4|G4:3 . . A4:1 Bb4:2 . C5:2 .
Bb2,F2|F3 A3 Bb3 D4|D5:3 . . C5:1 Bb4:2 . A4:2 .
A2,D2|E3 G3 A3 C4|C5:2 . A4:2 . F4:3 . . .
G2,D3|F3 G3 Bb3 D4|G4:2 . A4:1 Bb4:1 C5:2 . D5:2 .
C3,G2|E3 G3 Bb3 C4|C5:5 . . . . . . .
Bb2,F2|F3 A3 Bb3 D4|F5:3 . . E5:1 D5:2 . C5:2 .
Bb2,C3|E3 G3 Bb3 C4|E5:3 . . D5:1 C5:2 . Bb4:2 .
A2,E2|G3 A3 C4 E4|C5:3 . . A4:1 G4:2 . A4:2 .
D2,A2|F3 A3 C4 D4|D5:4 . . . . A4:2 . .
G2,D3|F3 G3 Bb3 D4|Bb4:2 . C5:1 D5:1 E5:2 . D5:2 .
C3,G2|E3 G3 Bb3 C4|C5:2 . Bb4:1 A4:1 G4:3 . . .
F2,C3|F3 A3 C4 E4|A4:4 . . . . C5:2 . .
F2,C3|Eb3 A3 C4 F4|C5:3 . . D5:1 C5:2 . A4:2 .
Bb2,F2|F3 A3 Bb3 D4|D5:3 . . C5:1 Bb4:2 . A4:2 .
A2,E2|G3 A3 C4 E4|C5:3 . . A4:1 G4:3 . . .
G2,C3|E3 G3 Bb3 C4|Bb4:2 . A4:2 . G4:3 . . .
F2,C3|F3 A3 C4 E4|F4:6 . . . . . . .`),
    night: pNgt('🌙 よる「星と木琴の子守唄」', 74, `
G2,|G3 B3 D4 F#4|B4 . . D5 . . F#5 .|. . . . . B5 . .
E2,|G3 B3 D4 F#4|E5 . . . D5 . B4 .|. . G5 . . . . D6
C2,|E3 G3 B3 D4|G4 . . B4 . . D5 .|. . . . G5 . . .
D2,|F#3 A3 B3 D4|A4 . . . . . B4 .|. . F#5 . A5 . . .
B2,|D3 F#3 A3 B3|D5 . . F#5 . . E5 .|. . . . . A5 . .
E2,|G3 B3 D4 E4|B4 . . . G4 . B4 .|. . E5 . . . . .
A2,|G3 A3 C4 E4|C5 . . B4 . . A4 .|. . . . E5 . G5 .
D2,|G3 A3 C4 D4|A4 . . . . . . .|. . D5 . F#5 . A5 .
C2,|E3 G3 B3 D4|E5 . . D5 . . B4 .|. . . . . G5 . .
B2,|D3 F#3 A3 B3|D5 . . . B4 . A4 .|. . F#5 . . . . .
A2,|G3 A3 C4 E4|C5 . . E5 . . D5 .|. . . . A5 . . .
G2,|G3 B3 D4 F#4|B4 . . . . . G4 .|. . D5 . G5 . B5 .
C2,|E3 G3 B3 D4|G4 . . B4 . . E5 .|. . . . . D6 . .
B2,E2|D3 F#3 B3 D4|D5 . . . B4 . G4 .|. . . . . . E5 .
A2,D2|G3 A3 C4 D4|A4 . . B4 . . A4 .|. . . . F#5 . . .
G2,|G3 B3 D4 F#4|G4 . . . . . . .|. . B5 . D6 . . .`),
    casino: pMel('🎰 カジノ「黒豹のナイト・ラウンジ」', 104, `
A2,C3,D3,E3|A3 C4 E4 G4|E5:2 . C5:1 A4:1 E5:2 . D5:1 C5:1
D3,F#3,A3,C3|F#3 A3 C4 E4|D5:3 . . C5:1 B4:2 . A4:2 .
G2,B2,D3,F3|G3 B3 D4 F#4|B4:2 . D5:1 G5:1 F#5:2 . D5:2 .
C3,E3,G3,B2|E3 G3 B3 D4|E5:4 . . . . C5:2 . .
F#2,A2,C3,E3|F#3 A3 C4 E4|C5:2 . E5:1 D5:1 C5:2 . A4:2 .
B2,D#3,F#3,A2|F#3 A3 B3 D#4|B4:3 . . A4:1 B4:2 . D#5:2 .
E2,G2,B2,D3|G3 B3 D4 E4|E5:3 . . D5:1 B4:2 . G4:2 .
E2,G#2,B2,D3|G#3 B3 D4 E4|B4:4 . . . . E5:2 . .
A2,C3,D#3,E3|A3 C4 E4 G4|E5:2 . G5:1 E5:1 D#5:1 E5:1 C5:2 .
D3,F#3,A3,C3|F#3 A3 C4 E4|A5:2 . F#5:1 D5:1 C5:2 . A4:2 .
G2,B2,D3,F3|G3 B3 D4 F#4|B4:2 . D5:1 G5:1 A5:2 . G5:2 .
C3,G2,E2,G2|E3 G3 B3 D4|G5:3 . . E5:1 D5:2 . C5:2 .
F2,A2,C3,E3|F3 A3 C4 E4|A5:2 . G5:1 F5:1 E5:2 . C5:2 .
B2,D3,F3,A2|F3 A3 B3 D4|F5:2 . E5:1 D5:1 B4:2 . D5:2 .
E2,G#2,B2,D3|G#3 B3 D4 F4|E5:2 . D5:1 B4:1 G#4:2 . B4:2 .
A2,E2,G2,G#2|A3 C4 E4 G4|A4:5 . . . . . . .
D3,F3,A3,C3|F3 A3 C4 E4|A5:3 . . G5:1 F5:2 . E5:2 .
G2,B2,D3,F3|F3 G3 B3 D4|G5:3 . . F5:1 E5:2 . D5:2 .
C3,E3,G3,B2|E3 G3 B3 D4|G5:2 . E5:1 C5:1 B4:2 . E5:2 .
A2,C#3,E3,G2|G3 A3 C#4 E4|E5:3 . . C#5:1 A4:2 . C#5:2 .
D3,F3,A3,C3|F3 A3 C4 E4|F5:2 . A5:1 G5:1 F5:2 . D5:2 .
B2,D#3,F#3,A2|F3 A3 B3 D#4|F5:2 . D#5:1 B4:1 A4:2 . B4:2 .
E2,G#2,B2,D3|G#3 B3 D4 E4|E5:2 . G#5:1 F#5:1 E5:2 . D5:2 .
E2,B2,G#2,E2|G#3 B3 D4 F4|B4:3 . . D5:1 E5:3 . .`)
  };

  function startBgm(per, force=false) {
    if (!ready || !ctx || !bgmGain || (!force && bgmPer === per)) return;
    bgmPer = per; const song = SONGS[per]; if (!song) return;
    clearInterval(bgmTm); const now = ctx.currentTime;
    if (curTrack) {
      const old = curTrack;
      try { old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(Math.max(.0001, old.gain.value), now); old.gain.linearRampToValueAtTime(.0001, now+.16); setTimeout(()=>{try{old.disconnect()}catch(e){}}, 300); } catch(e){}
    }
    const tr = ctx.createGain(); tr.gain.setValueAtTime(.0001, now); tr.gain.linearRampToValueAtTime(1, now+.45);
    tr.connect(bgmGain); curTrack = tr; bgmSt = 0; nextT = now + .08; updVol(.4);
    if (!GS().miniActive && window.showToast) window.showToast(song.title);
    const tot = song.bars.length * 8, sd = 60 / song.bpm / 2;
    bgmTm = setInterval(() => {
      if (!ctx || ctx.state !== 'running' || GS().miniActive) return;
      const tNow = ctx.currentTime; if (nextT < tNow - .5) nextT = tNow + .06;
      while (nextT < tNow + .22) {
        const b = song.bars[Math.floor(bgmSt/8) % song.bars.length], bt = bgmSt % 8;
        const stT = per === 'casino' && bt % 2 === 1 ? nextT + sd * .26 : nextT;
        if (b.bass[bt]) sBass(b.bass[bt], stT, sd*(per==='night'?5.5:(per==='casino'?1.75:3.2)), per==='night'?.068:.085, tr);
        if (per === 'morning') {
          if (b.mel[bt]) sFlute(b.mel[bt][0], stT, sd*b.mel[bt][1]*.85, .072, tr);
          if (!bt) sGuitar(b.ch[0], stT, sd*1.8, .048, tr);
          if (bt===2||bt===5) sGuitar(b.ch[1], stT, sd*1.4, .044, tr);
          if (bt===3||bt===6) sGuitar(b.ch[2], stT, sd*1.6, .045, tr);
          if (bt%2) noise('highpass', 5500, null, 0, .035, .018, stT, tr, .005);
        } else if (per === 'evening') {
          if (b.mel[bt]) sFlute(b.mel[bt][0], stT, sd*b.mel[bt][1]*.86, .07, tr);
          if (!bt) sRhodes(b.ch, stT, sd*6.5, .028, tr);
          if (bt===2) sGuitar(b.ch[1], stT, sd*2.2, .036, tr);
          if (bt===4) sGuitar(b.ch[2], stT, sd*2.2, .038, tr);
          if (bt===6) sGuitar(b.ch[3]||b.ch[0], stT, sd*2, .034, tr);
        } else if (per === 'casino') {
          if (b.mel[bt]) sFlute(b.mel[bt][0], stT, sd*b.mel[bt][1]*.82, .055, tr, true);
          if (bt===0||bt===3||bt===6) sRhodes(b.ch, stT, sd*(bt?1.2:2.2), .028, tr);
          if (bt!==1&&bt!==5) noise('highpass', 6800, null, 0, bt%2?.03:.055, bt%2?.016:.024, stT, tr, .003);
        } else {
          if (!bt) sRhodes(b.ch, stT, sd*7.2, .022, tr);
          if (b.mar[bt]) sMarimba(b.mar[bt], stT, .09, tr);
          if (b.st[bt]) sMarimba(b.st[bt], stT+.015, .042, tr);
        }
        nextT += sd; bgmSt = (bgmSt + 1) % tot;
      }
    }, 90);
  }

  function init() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const n = Math.floor(ctx.sampleRate * .4); nBuf = ctx.createBuffer(1, n, ctx.sampleRate);
        for (let i = 0, d = nBuf.getChannelData(0); i < n; i++) d[i] = Math.random()*2 - 1;
        bgmGain = ctx.createGain(); bgmGain.gain.setValueAtTime(.0001, ctx.currentTime);
        bgmFlt = ctx.createBiquadFilter(); bgmFlt.type = 'lowpass'; bgmFlt.frequency.setValueAtTime(18000, ctx.currentTime);
        bgmGain.connect(bgmFlt); bgmFlt.connect(ctx.destination);
      }
      if (ctx.state !== 'running') ctx.resume().catch(()=>{});
      if (!ready) { ready = true; const st = GS(); startBgm(st.locationMode === 'casino' ? 'casino' : (st.curPeriod || 'morning'), true); }
    } catch(e){}
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(()=>{});
    else if (soundOn && ready) ctx.resume().catch(()=>{});
  });

  const beep = (f, d=.06, tp='sine', v=.08) => { if (!soundOn) return; init(); osc(tp, f, f, d, v); };
  window.SFX = {
    init, updVol, startBgm, n2f, osc, beep,
    isOn: () => soundOn, isReady: () => ready, ctx: () => ctx,
    toggle: () => { init(); soundOn = !soundOn; updVol(.12); if (soundOn) beep(660,.06,'triangle'); return soundOn; },
    step: (surf, left) => {
      if (!soundOn) return; init(); if (!ctx) return;
      const fp = left ? 1 : 1.09, r = .94 + Math.random()*.12;
      if (surf === 'wood') osc('triangle', 310*fp*r, 115, .045, .12, null, null, .004);
      else if (surf === 'carpet') { osc('sine', 95*fp*r, 52, .04, .06, null, null, .006); noise('lowpass', 680*r, null, 0, .04, .045, null, null, .006); }
      else if (surf === 'grass') { noise('bandpass', 2500*fp*r, 1400*r, 1.1, .07, .14); osc('sine', 115*fp, 55, .038, .045, null, null, .005); }
      else { osc('triangle', 210*fp*r, 68, .048, .13, null, null, .004); noise('bandpass', 1050*fp*r, null, 1.6, .05, .11, null, null, .006); }
    },
    treeShake: () => {
      if (!soundOn) return; init(); if (!ctx) return;
      const now = ctx.currentTime; osc('sine', 135, 52, .1, .16, now, null, .012);
      [[.02,1500,.22,.16],[.15,2200,.24,.18],[.29,1700,.16,.2]].forEach(([dl,fq,pk,du]) => noise('bandpass', fq*.85, fq*1.2, .85, du, pk, now+dl, null, .035));
    },
    fireIgnite: () => {
      if (!soundOn) return; init(); if (!ctx) return;
      const now = ctx.currentTime;
      noise('bandpass', 3200, 5400, 1.8, .075, .18, now, null, .005);
      noise('lowpass', 260, 980, .9, .14, .28, now+.08, null, .018);
      noise('lowpass', 920, 260, .8, .28, .22, now+.18, null, .01);
      osc('sine', 125, 52, .22, .18, now+.085, null, .012);
      noise('highpass', 3600, null, 0, .022, .15, now+.29, null, .002);
      noise('highpass', 4200, null, 0, .018, .12, now+.41, null, .002);
    },
    fireOut: () => { if (!soundOn) return; init(); if (ctx) noise('bandpass', 1800, 480, 1.2, .24, .16, ctx.currentTime, null, .015); },
    land: () => { if (soundOn) { init(); osc('sine', 185+Math.random()*35, 75, .07, .14); } },
    coinLand: () => [2200, 3320].forEach((f, i) => setTimeout(() => beep(f, .22, 'sine', .1), i*45)),
    fanfare: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .14, 'triangle', .11), i*85)),
    door: () => { beep(290, .08, 'triangle', .1); setTimeout(() => beep(440, .12, 'triangle', .09), 75); },
    autoDoor: open => { if (soundOn && ready) osc('sine', open?240:340, open?390:210, .26, .065, null, null, .03); }
  };
})();
