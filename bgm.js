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
      const tgt = (!soundOn || st.mi…
