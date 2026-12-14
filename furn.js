// ほのぼの村 Ver.1.0 - 家具21種 3Dモデル＆テクスチャモジュール
(() => {
  const G = THREE, PI = Math.PI, GS = () => window.GSTATE || {};
  const M = (geo, mat, x=0, y=0, z=0, p=null) => { const m = new G.Mesh(geo, mat); m.position.set(x,y,z); m.frustumCulled = false; if (p) p.add(m); return m; };
  const B = (w, h, d, mat, x=0, y=0, z=0, p=null) => M(new G.BoxGeometry(w,h,d), mat, x, y, z, p);
  const S = (r, a=12, b=10) => new G.SphereGeometry(r,a,b);
  const C = (a, b, h, s=10, o=false, ts=0, tl=PI*2) => new G.CylinderGeometry(a,b,h,s,1,o,ts,tl);
  const K = (r, h, s=8) => new G.ConeGeometry(r,h,s);
  const D = (r, d=0) => new G.DodecahedronGeometry(r,d);
  const P = (w, h) => new G.PlaneGeometry(w,h);
  const Ci = (r, s=14) => new G.CircleGeometry(r,s);
  const lm = (c, ex={}) => new G.MeshLambertMaterial(Object.assign({ color: c }, ex));
  const pm = (c, ex={}) => new G.MeshPhongMaterial(Object.assign({ color: c, shininess: 65 }, ex));
  const bm = (c, ex={}) => new G.MeshBasicMaterial(Object.assign({ color: c }, ex));
  const mkTexWH = (w, h, fn, rx=1, ry=1, px=true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new G.CanvasTexture(c);
    if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = G.RepeatWrapping; t.repeat.set(rx, ry); }
    if (px) t.magFilter = t.minFilter = G.NearestFilter;
    return t;
  };
  const mkTex = (sz, fn, rx=1, ry=1, px=true) => mkTexWH(sz, sz, fn, rx, ry, px);
  const shM = bm(0, { transparent: true, opacity: .22, depthWrite: false });
  const mkSh = (rx, rz=rx) => { const m = M(Ci(1,18), shM, 0, .014, 0); m.rotation.x = -PI/2; m.scale.set(rx, rz, 1); return m; };

  const LIST = {
    chair:{name:'きのイス',icon:'🪑',sz:[1,1]}, table:{name:'ミニテーブル',icon:'🪵',sz:[1,1]}, balloon_game:{name:'ふうせんファイト',icon:'🎮',sz:[1,1]},
    bed:{name:'きのベッド',icon:'🛏️',sz:[1,2]}, sofa:{name:'ふかふかソファ',icon:'🛋️',sz:[1,1]}, bookshelf:{name:'きのほんだな',icon:'📚',sz:[1,1]},
    chest:{name:'きのタンス',icon:'👗',sz:[1,1]}, clock:{name:'ふるどけい',icon:'🕰️',sz:[1,1]}, lamp:{name:'きのフロアランプ',icon:'💡',sz:[1,1]},
    fireplace:{name:'レンガのだんろ',icon:'🔥',sz:[1,1]}, radio:{name:'レトロラジオ',icon:'📻',sz:[1,1]}, tv:{name:'ブラウン管テレビ',icon:'📺',sz:[1,1]},
    plant:{name:'かんようしょくぶつ',icon:'🪴',sz:[1,1]}, sunflower:{name:'ひまわりのはちうえ',icon:'🌻',sz:[1,1]}, kitchen:{name:'カントリーキッチン',icon:'🍳',sz:[1,1]},
    wood_bear:{name:'きぼりのくま',icon:'🐻',sz:[1,1]}, piano:{name:'アップライトピアノ',icon:'🎹',sz:[2,1]}, guitar:{name:'アコギ＆スタンド',icon:'🎸',sz:[1,1]},
    globe:{name:'アンティーク地球儀',icon:'🌍',sz:[1,1]}, apple_stool:{name:'りんごスツール',icon:'🍎',sz:[1,1]}, teddy_bear:{name:'おおきなテディベア',icon:'🧸',sz:[1,1]}
  };
  const IDS = Object.keys(LIST), NORMAL_IDS = IDS.filter(id => id !== 'apple_stool');

  const FM = {
    wood:lm(0xb5763c), dark:lm(0x854e20), deep:lm(0x4a2c18), cream:lm(0xfff5e0), white:lm(0xf8f9fa), black:lm(0x1f222a),
    gold:pm(0xf0bd38,{emissive:0x332200,shininess:95}), silver:pm(0xd6dce5,{shininess:85}), sofa:lm(0xc84b31),
    leaf:lm(0x3fa34d), leafLt:lm(0x63c75a), terra:lm(0xc96b43), glass:pm(0xd8f3ff,{transparent:true,opacity:.32,depthWrite:false,shininess:100})
  };

  function mkLoftX(sl, sg=14, jt=.022) {
    const po=[], uv=[], ix=[], n=sl.length, st=sg+1;
    for (let i=0;i<n;i++) {
      const [x,yb,yt,w,tw=0]=sl[i], cy=(yt+yb)*.5, ry=(yt-yb)*.5, rz=w*.5;
      for (let j=0;j<=sg;j++) {
        const a=(j/sg)*PI*2, jm=j%sg, ny=Math.cos(a), nz=Math.sin(a), ch=(!i||i===n-1)?0:Math.sin(i*11.7+jm*6.3)*jt+Math.cos(i*5.1-jm*9.1)*jt*.5;
        po.push(x, cy+ny*ry*(1+ch), nz*rz*(1+(tw?ny*tw:-ny*.06))*(1+ch)); uv.push(i/(n-1), j/sg);
      }
    }
    for (let i=0;i<n-1;i++) for (let j=0;j<sg;j++) { const a0=i*st+j, b0=(i+1)*st+j; ix.push(a0,a0+1,b0,b0,a0+1,b0+1); }
    const g=new G.BufferGeometry(); g.setAttribute('position',new G.Float32BufferAttribute(po,3)); g.setAttribute('uv',new G.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  function mkLoftY(sl, sg=12, jt=.024) {
    const po=[], uv=[], ix=[], n=sl.length, st=sg+1;
    for (let i=0;i<n;i++) {
      const [y,cx,cz,rx,rz]=sl[i];
      for (let j=0;j<=sg;j++) {
        const a=(j/sg)*PI*2, jm=j%sg, ch=(i<=1||i===n-1)?0:Math.sin(i*9.3+jm*7.1)*jt;
        po.push(cx+Math.cos(a)*rx*(1+ch), y, cz+Math.sin(a)*rz*(1+ch)); uv.push(i/(n-1), j/sg);
      }
    }
    for (let i=0;i<n-1;i++) for (let j=0;j<sg;j++) { const a0=i*st+j, b0=(i+1)*st+j; ix.push(a0,b0,a0+1,a0+1,b0,b0+1); }
    const g=new G.BufferGeometry(); g.setAttribute('position',new G.Float32BufferAttribute(po,3)); g.setAttribute('uv',new G.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }

  let FT = null;
  function ensureFT() {
    if (FT) return FT;
    const plaid = c => { c.fillStyle='#d94e4e'; c.fillRect(0,0,64,64); c.fillStyle='rgba(255,244,214,.65)'; [8,40].forEach(p=>{c.fillRect(p,0,10,64);c.fillRect(0,p,64,10);}); c.fillStyle='rgba(92,28,28,.45)'; [24,56].forEach(p=>{c.fillRect(p,0,4,64);c.fillRect(0,p,64,4);}); };
    const drawCarve = (c,w,h,bump) => {
      if (bump) { c.fillStyle='#808080'; c.fillRect(0,0,w,h); }
      else { const g=c.createLinearGradient(0,0,w,h); g.addColorStop(0,'#4f2e19'); g.addColorStop(.28,'#3b2010'); g.addColorStop(.55,'#5b361e'); g.addColorStop(.82,'#341c0e'); g.addColorStop(1,'#4b2b16'); c.fillStyle=g; c.fillRect(0,0,w,h); }
      for (let y=0;y<h;y+=(bump?6:5)) {
        const dk=bump?(y%12):(y%15<7); c.strokeStyle=bump?(dk?'#686868':'#969696'):(dk?'rgba(22,10,4,.36)':'rgba(148,96,54,.24)'); c.lineWidth=bump?2:(dk?2.4:1.5);
        c.beginPath(); for(let x=0;x<=w;x+=16){ const yy=y+Math.sin(x*.022+y*.035)*7+Math.cos(x*.05-y*.02)*3; if(!x)c.moveTo(x,yy);else c.lineTo(x,yy); } c.stroke();
      }
      let s=1337; const rnd=()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; };
      for (let i=0;i<1800;i++) {
        const x=rnd()*w, y=rnd()*h, ln=10+rnd()*20, dy=(rnd()-.5)*6;
        c.strokeStyle=bump?'#222':'rgba(18,8,3,.48)'; c.lineWidth=bump?1.8:1.4; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+ln*.5,y+dy*.4-1.5,x+ln,y+dy); c.stroke();
        c.strokeStyle=bump?'#d4d4d4':'rgba(165,112,66,.26)'; c.lineWidth=bump?1.2:1; c.beginPath(); c.moveTo(x,y+1.6); c.quadraticCurveTo(x+ln*.5,y+dy*.4,x+ln,y+dy+1.6); c.stroke();
      }
    };
    FT = {
      tvGame: mkTex(64, c => { c.fillStyle='#081030'; c.fillRect(0,0,64,64); c.fillStyle='#1e88e5'; c.fillRect(0,52,64,12); c.fillStyle='#66bb6a'; c.fillRect(14,46,36,6); c.fillStyle='#ff3b30'; c.beginPath(); c.arc(26,22,7,0,6.29); c.arc(38,22,7,0,6.29); c.fill(); c.fillStyle='#ffd166'; c.fillRect(28,30,8,10); }),
      plaid: mkTex(64, plaid), plaidLong: mkTex(64, plaid, 1, 1.6),
      brick: mkTex(64, c => { c.fillStyle='#d8cbb8'; c.fillRect(0,0,64,64); for(let r=0;r<4;r++) for(let k=-1;k<3;k++){ c.fillStyle=(r+k)%2?'#b84a39':'#a63e2e'; c.fillRect(k*32+(r%2)*16+2,r*16+2,28,12); } }, 2, 2),
      flame: mkTex(128, (c,w,h) => {
        c.clearRect(0,0,w,h);
        const dt=(cx,by,rx,ry,st)=>{ c.save(); c.beginPath(); c.moveTo(cx,by-ry); c.bezierCurveTo(cx+rx*.95,by-ry*.42,cx+rx*1.05,by-ry*.05,cx,by); c.bezierCurveTo(cx-rx*1.05,by-ry*.05,cx-rx*.95,by-ry*.42,cx,by-ry); c.closePath(); const g=c.createRadialGradient(cx,by-ry*.24,2,cx,by-ry*.35,ry*.85); st.forEach(([p,cl])=>g.addColorStop(p,cl)); c.fillStyle=g; c.fill(); c.restore(); };
        dt(64,122,46,114,[[0,'rgba(255,220,100,.92)'],[.42,'rgba(255,110,20,.78)'],[.78,'rgba(215,35,0,.38)'],[1,'rgba(160,10,0,0)']]);
        dt(52,120,26,86,[[0,'rgba(255,245,160,.85)'],[.5,'rgba(255,145,25,.65)'],[1,'rgba(220,40,0,0)']]);
        dt(76,120,24,78,[[0,'rgba(255,240,150,.82)'],[.5,'rgba(255,130,20,.62)'],[1,'rgba(210,30,0,0)']]);
        dt(64,122,22,62,[[0,'rgba(255,255,235,1)'],[.45,'rgba(255,232,120,.9)'],[1,'rgba(255,150,30,0)']]);
      }, 1, 1, false),
      clockFace: mkTex(64, c => { c.fillStyle='#fffbe8'; c.fillRect(0,0,64,64); c.strokeStyle='#8a5a18'; c.lineWidth=4; c.beginPath(); c.arc(32,32,28,0,6.29); c.stroke(); c.fillStyle='#3b2412'; for(let i=0;i<12;i++){ const a=i*.5236; c.fillRect(32+Math.cos(a)*21-1.5,32+Math.sin(a)*21-1.5,3,3); } c.strokeStyle='#222'; c.lineWidth=3; c.beginPath(); c.moveTo(32,32); c.lineTo(32,16); c.moveTo(32,32); c.lineTo(44,36); c.stroke(); }, 1, 1, false),
      radioGrille: mkTex(64, c => { c.fillStyle='#e8d5b0'; c.fillRect(0,0,64,64); c.fillStyle='#9c7e54'; for(let y=4;y<64;y+=8) c.fillRect(0,y,64,3); for(let x=4;x<64;x+=8) c.fillRect(x,0,2,64); }),
      tvScr: mkTex(64, c => { c.fillStyle='#72c8f7'; c.fillRect(0,0,64,42); c.fillStyle='#6cc551'; c.fillRect(0,42,64,22); c.fillStyle='#fff4b8'; c.beginPath(); c.arc(48,14,7,0,6.29); c.fill(); c.fillStyle='#fff'; c.beginPath(); c.arc(18,16,6,0,6.29); c.arc(25,15,7,0,6.29); c.fill(); c.fillStyle='#e63946'; c.fillRect(16,32,16,12); c.fillStyle='#fff3d6'; c.fillRect(18,36,12,8); }),
      potStripe: mkTex(64, c => { c.fillStyle='#fff8ea'; c.fillRect(0,0,64,64); c.fillStyle='#72b5e8'; for(let x=0;x<64;x+=16) c.fillRect(x,0,7,64); }),
      carvedWood: mkTex(512, (c,w,h)=>drawCarve(c,w,h,false), 1, 1, false),
      carvedBump: mkTex(512, (c,w,h)=>drawCarve(c,w,h,true), 1, 1, false),
      pianoTop: mkTexWH(1024,256,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#e6e2d8'); g.addColorStop(.12,'#fcfbf7'); g.addColorStop(.86,'#fff'); g.addColorStop(1,'#ede9df'); c.fillStyle=g; c.fillRect(0,0,w,h); const kw=w/35; for(let i=0;i<35;i++){ const x=i*kw; c.fillStyle='rgba(255,255,255,.55)'; c.fillRect(x+2,4,kw-4,h-10); c.fillStyle='#6c6860'; c.fillRect(Math.round(x),0,2.2,h); c.fillStyle='rgba(0,0,0,.09)'; c.fillRect(Math.round(x)+2,0,2.5,h); } const sh=c.createLinearGradient(0,0,0,26); sh.addColorStop(0,'rgba(30,20,15,.32)'); sh.addColorStop(1,'rgba(30,20,15,0)'); c.fillStyle=sh; c.fillRect(0,0,w,26); },1,1,false),
      pianoFront: mkTexWH(1024,64,(c,w,h)=>{ c.fillStyle='#f6f3eb'; c.fillRect(0,0,w,h); c.fillStyle='#ddd7ca'; c.fillRect(0,24,w,40); c.fillStyle='#fff'; c.fillRect(0,0,w,12); for(let i=0;i<35;i++){ c.fillStyle='#5c5850'; c.fillRect(Math.round(i*w/35),0,2.2,h); } c.fillStyle='rgba(0,0,0,.22)'; c.fillRect(0,22,w,4); },1,1,false),
      sheetMusic: mkTexWH(256,128,(c,w,h)=>{ c.fillStyle='#fdfaf0'; c.fillRect(0,0,w,h); c.fillStyle='rgba(120,90,55,.22)'; c.fillRect(126,0,4,h); [10,138].forEach(px=>{ for(let s=0;s<4;s++){ const sy=16+s*27; c.strokeStyle='#6b645c'; c.lineWidth=1; for(let l=0;l<5;l++){ c.beginPath(); c.moveTo(px,sy+l*3.5); c.lineTo(px+106,sy+l*3.5); c.stroke(); } c.fillStyle='#252321'; for(let k=0;k<8;k++){ const nx=px+10+k*12, ny=sy+((k*5+s*3)%5)*3.5; c.beginPath(); c.ellipse(nx,ny,2.4,1.8,-.3,0,6.29); c.fill(); c.fillRect(nx+1.8,ny-10,1.1,10); } } }); },1,1,false),
      globe: mkTexWH(512,256,(c,w,h)=>{
        const sea=c.createLinearGradient(0,0,0,h); sea.addColorStop(0,'#2c6b8e'); sea.addColorStop(.2,'#3d89a8'); sea.addColorStop(.5,'#5ca8be'); sea.addColorStop(.8,'#3d89a8'); sea.addColorStop(1,'#2c6b8e'); c.fillStyle=sea; c.fillRect(0,0,w,h);
        c.strokeStyle='rgba(245,232,195,.22)'; c.lineWidth=1;
        for(let lo=-150;lo<=180;lo+=30){ const x=(lo+180)/360*w; c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); }
        for(let la=-60;la<=60;la+=30){ const y=(90-la)/180*h; c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); }
        c.strokeStyle='rgba(218,165,75,.48)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(0,h/2); c.lineTo(w,h/2); c.stroke();
        const ll=(lo,la)=>[(lo+180)/360*w,(90-la)/180*h];
        const dp=(a,fl='#8ea86b',st='#54432a')=>{ c.beginPath(); for(let i=0;i<a.length;i+=2){ const[x,y]=ll(a[i],a[i+1]); if(!i)c.moveTo(x,y);else c.lineTo(x,y); } c.closePath(); c.fillStyle=fl; c.fill(); c.strokeStyle=st; c.lineWidth=1.1; c.stroke(); };
        dp([-166,65,-150,70,-130,69,-100,68,-84,62,-78,52,-64,58,-55,51,-66,44,-76,35,-81,25,-83,29,-97,26,-96,19,-88,21,-84,10,-78,8,-84,13,-93,15,-106,20,-114,31,-124,41,-125,49,-138,58,-154,58,-162,55,-166,61],'#8aa668');
        dp([-52,60,-42,60,-22,70,-18,81,-42,83,-68,78,-56,69],'#d7e2d0');
        dp([-78,9,-68,11,-58,7,-49,0,-35,-6,-38,-14,-41,-22,-52,-33,-63,-41,-68,-54,-74,-52,-73,-40,-71,-28,-71,-18,-81,-5,-79,3],'#7e9f5d');
        dp([-9,37,-9,43,-2,43,-4,48,2,51,8,54,10,58,5,61,16,69,30,70,42,67,60,70,88,74,118,73,148,71,176,66,164,59,156,51,142,54,136,44,129,35,126,38,121,39,122,31,116,22,108,21,109,12,103,1,99,14,90,22,78,8,68,23,58,25,50,29,59,22,44,12,34,29,36,36,26,38,22,37,16,40,12,45,6,43,-5,36],'#92a86d');
        dp([-17,15,-13,28,-6,36,10,37,12,33,25,31,33,31,43,12,51,11,41,-2,40,-14,33,-26,20,-35,15,-27,12,-14,9,4,2,6,-8,5,-16,11],'#b6a86e');
        dp([44,-25,47,-25,50,-14,48,-12,44,-20],'#98a66a'); dp([-6,50,1,51,-2,58,-6,57],'#86a264');
        dp([130,31,132,33,136,34,140,35,141,38,141,41,139,40,137,37,133,35,130,33],'#7b9c5b'); dp([140,42,145,43,144,45,141,45],'#7b9c5b');
        dp([96,5,105,-6,115,-8,104,-2],'#7f9e5e'); dp([131,-2,148,-9,143,-4,135,-1],'#7f9e5e');
        dp([114,-22,123,-17,131,-12,136,-15,142,-11,146,-18,153,-28,149,-37,139,-36,130,-32,120,-34,114,-32],'#c59e67');
        dp([167,-46,172,-43,178,-37,174,-35,170,-42],'#83a063'); dp([-180,-72,-120,-74,-60,-65,0,-70,60,-68,120,-67,180,-72,180,-90,-180,-90],'#e7eff2','#9ab0b8');
        [[10,22,24,9,'rgba(214,183,115,.55)'],[46,23,10,6,'rgba(214,183,115,.5)'],[102,42,16,6,'rgba(196,170,110,.45)'],[133,-24,13,7,'rgba(212,155,95,.45)']].forEach(([lo,la,rx,ry,cl])=>{ const[x,y]=ll(lo,la); c.fillStyle=cl; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,6.29); c.fill(); });
        const[rx,ry]=ll(-140,-18); c.strokeStyle='rgba(245,226,170,.45)'; c.lineWidth=1; c.beginPath(); c.arc(rx,ry,9,0,6.29); c.moveTo(rx-12,ry); c.lineTo(rx+12,ry); c.moveTo(rx,ry-12); c.lineTo(rx,ry+12); c.stroke();
      },1,1,false),
      bearBody: mkTex(256,(c,w,h)=>{
        const bg=c.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#b57b4c'); bg.addColorStop(.5,'#a46b3e'); bg.addColorStop(1,'#8c562e'); c.fillStyle=bg; c.fillRect(0,0,w,h);
        c.save(); const pg=c.createRadialGradient(128,122,6,128,134,48); pg.addColorStop(0,'#fff4dc'); pg.addColorStop(.75,'#f4d9ad'); pg.addColorStop(1,'#e8c491');
        c.fillStyle=pg; c.beginPath(); c.ellipse(128,134,34,43,0,0,6.29); c.fill(); c.strokeStyle='#c89b6a'; c.lineWidth=2; c.stroke();
        c.strokeStyle='rgba(150,96,52,.58)'; c.lineWidth=1.6; c.setLineDash([4,4]); c.beginPath(); c.ellipse(128,134,30,39,0,0,6.29); c.stroke(); c.restore();
      },1,1,false)
    };
    return FT;
  }

  function create(id) {
    const T = ensureFT(), g = new G.Group(); let upd = null;
    if (id === 'chair') {
      B(.66,.1,.66,FM.wood,0,.42,0,g); [[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]].forEach(([x,z])=>B(.09,.42,.09,FM.dark,x,.21,z,g));
      [-.25,.25].forEach(x=>B(.09,.58,.09,FM.dark,x,.74,-.25,g)); B(.56,.16,.08,FM.wood,0,.88,-.26,g); B(.56,.12,.08,FM.wood,0,.64,-.26,g); g.add(mkSh(.44));
    } else if (id === 'table') {
      B(.88,.1,.88,FM.wood,0,.58,0,g); B(.58,.02,.58,lm(0xfff3d6),0,.64,0,g);
      [[-.34,-.34],[.34,-.34],[-.34,.34],[.34,.34]].forEach(([x,z])=>B(.1,.58,.1,FM.dark,x,.29,z,g)); g.add(mkSh(.48));
    } else if (id === 'balloon_game') {
      B(.86,.34,.66,FM.dark,0,.17,0,g); B(.58,.48,.42,lm(0x3d3835),-.1,.58,-.06,g); M(P(.46,.36),bm(0xffffff,{map:T.tvGame}),-.1,.59,.156,g);
      B(.32,.1,.24,FM.white,.24,.39,.14,g); B(.32,.05,.1,lm(0xc1121f),.24,.41,.22,g); B(.18,.16,.05,lm(0x2563eb),.24,.5,.1,g); g.add(mkSh(.48));
    } else if (id === 'bed') {
      [[-.40,-.86],[.40,-.86],[-.40,.86],[.40,.86]].forEach(([x,z])=>{ const h=z<0?.92:.54; B(.09,h,.09,FM.dark,x,h/2,z,g); M(S(.058,10,8),FM.wood,x,h+.03,z,g); });
      B(.86,.14,1.76,FM.wood,0,.24,0,g); B(.78,.48,.07,FM.wood,0,.62,-.86,g); M(C(.39,.39,.07,20,false,PI/2,PI),FM.wood,0,.86,-.86,g).rotation.x=PI/2;
      B(.72,.06,.09,FM.dark,0,.74,-.86,g); B(.78,.24,.07,FM.wood,0,.38,.86,g); B(.78,.18,1.66,FM.white,0,.38,0,g);
      B(.83,.21,1.18,lm(0xffffff,{map:T.plaidLong}),0,.41,.24,g); B(.84,.07,.17,FM.cream,0,.49,-.34,g); M(S(.20,14,10),FM.white,0,.50,-.60,g).scale.set(1.65,.52,.92); g.add(mkSh(.56,.96));
    } else if (id === 'sofa') {
      const sf2 = lm(0xd95d39);
      [[-.34,-.28],[.34,-.28],[-.34,.28],[.34,.28]].forEach(([x,z])=>M(C(.045,.035,.15,8),FM.dark,x,.075,z,g));
      B(.62,.22,.62,FM.sofa,0,.24,0,g); B(.59,.15,.54,sf2,0,.38,.035,g); B(.62,.44,.19,FM.sofa,0,.54,-.24,g); M(C(.105,.105,.64,12),sf2,0,.77,-.24,g).rotation.z=PI/2;
      [-.37,.37].forEach(x=>{ B(.14,.39,.66,FM.sofa,x,.33,0,g); M(C(.082,.082,.68,12),sf2,x,.53,0,g).rotation.x=PI/2; });
      const cu = B(.24,.24,.09,lm(0xffffff,{map:T.plaid}),-.18,.53,-.07,g); cu.rotation.set(-.25,.28,.18); g.add(mkSh(.52));
    } else if (id === 'bookshelf') {
      [-.40,.40].forEach(x=>B(.07,1.44,.42,FM.wood,x,.72,0,g)); B(.73,1.41,.04,FM.dark,0,.72,-.188,g); B(.90,.06,.46,FM.wood,0,1.45,0,g);
      [.06,.48,.90,1.32].forEach(y=>B(.728,.056,.36,FM.wood,0,y,.014,g));
      const bc=[0xe63946,0x457b9d,0xf4a261,0x2a9d8f,0x8338ec,0xe9c46a,0xf1faee,0xd62828,0x264653];
      [.090,.510,.930].forEach((sy,r)=>{ for(let i=0;i<8;i++){ if(r===2&&i===6)continue; const h=.24+((i*7+r*3)%4)*.035, b=B(.074,h,.24,lm(bc[(i+r*3)%9]),-.31+i*.088,sy+h/2+(r===2&&i===5?.012:0),.02,g); if(r===2&&i===5){b.rotation.z=-.30;b.position.x+=.04;} } });
      g.add(mkSh(.50));
    } else if (id === 'chest') {
      B(.82,.94,.48,FM.wood,0,.50,0,g); B(.88,.07,.54,FM.dark,0,.98,0,g); [[-.34,-.18],[.34,-.18],[-.34,.18],[.34,.18]].forEach(([x,z])=>B(.08,.08,.08,FM.dark,x,.04,z,g));
      [.22,.50,.78].forEach(y=>{ B(.72,.22,.05,lm(0xc98a4b),0,y,.25,g); [-.18,.18].forEach(kx=>M(S(.038,8,8),FM.dark,kx,y,.29,g)); });
      B(.52,.015,.30,FM.cream,0,1.02,0,g); g.add(mkSh(.48));
    } else if (id === 'clock') {
      B(.52,.22,.42,FM.deep,0,.11,0,g); [-.1725,.1725].forEach(x=>B(.055,.92,.32,FM.dark,x,.68,0,g)); B(.290,.90,.136,lm(0x28170d),0,.68,-.090,g);
      [1.09,.27].forEach(y=>B(.290,.080,.170,FM.dark,0,y,.065,g)); B(.286,.74,.012,FM.glass,0,.68,.152,g); B(.48,.40,.36,FM.deep,0,1.32,0,g);
      M(C(.238,.238,.356,20,false,PI/2,PI),FM.deep,0,1.52,0,g).rotation.x=PI/2; M(Ci(.16,18),bm(0xffffff,{map:T.clockFace}),0,1.33,.185,g);
      const pd = new G.Group(); pd.position.set(0,1.04,.055); B(.020,.48,.016,FM.gold,0,-.24,0,pd); M(C(.056,.056,.020,16),FM.gold,0,-.50,0,pd).rotation.x=PI/2;
      g.add(pd, mkSh(.38)); upd = (dt,elp) => { pd.rotation.z = Math.sin(elp*3.1)*.15; };
    } else if (id === 'lamp') {
      M(C(.20,.23,.07,14),FM.dark,0,.035,0,g); M(C(.035,.048,1.12,10),FM.wood,0,.60,0,g);
      const sm = lm(0xfff2cc,{emissive:0xffb703,emissiveIntensity:.45,side:G.DoubleSide});
      M(C(.16,.26,.36,16,true),sm,0,1.24,0,g); M(S(.08,10,8),bm(0xfff8d6),0,1.18,0,g); B(.012,.16,.012,FM.gold,.09,1.02,.06,g); M(S(.024,8,8),FM.gold,.09,.93,.06,g);
      g.add(mkSh(.32)); upd = () => { sm.emissiveIntensity = GS().curPeriod==='night'?.85:.40; };
    } else if (id === 'fireplace') {
      const brk=lm(0xffffff,{map:T.brick}), ir=lm(0x26262a);
      B(.94,.08,.54,lm(0x8c8279),0,.04,0,g); B(.21,.88,.48,brk,-.365,.52,0,g); B(.21,.88,.48,brk,.365,.52,0,g); B(.54,.26,.48,brk,0,.83,0,g);
      B(.54,.62,.08,lm(0x211917),0,.39,-.19,g); B(.98,.09,.54,FM.dark,0,1.00,.02,g);
      const cFl=[]; [-.32,.32].forEach(cx=>{ M(C(.034,.037,.14,8),FM.cream,cx,1.11,.08,g); cFl.push(M(K(.018,.055,6),bm(0xffd166),cx,1.21,.08,g)); });
      [[-.18,-.07],[.18,-.07],[-.18,.10],[.18,.10]].forEach(([x,z])=>B(.024,.045,.024,ir,x,.102,z,g)); [-.06,.02,.10].forEach(z=>B(.40,.016,.02,ir,0,.122,z,g));
      const emM=lm(0x3a140c,{emissive:0xff3b00,emissiveIntensity:.9});
      [[-.11,.02],[0,.03],[.10,.01],[-.05,-.04],[.06,.07]].forEach(([ex,ez],i)=>M(D(.036+(i%2)*.01),emM,ex,.135,ez,g).scale.set(1.2,.55,1.1));
      const lM=[lm(0x4a2a16),lm(0xd4ad7a),lm(0xd4ad7a)], lG=C(.035,.037,.34,10);
      M(lG,lM,-.01,.165,-.045,g).rotation.set(0,.06,PI/2); M(lG,lM,.02,.165,.065,g).rotation.set(0,-.07,PI/2); M(C(.032,.034,.32,10),lM,0,.236,.01,g).rotation.set(0,.24,PI/2);
      const flG=new G.Group(); g.add(flG);
      const fls=[[0,.20,.01,.34,.44,0,0],[0,.20,.01,.32,.42,1.57,1.2],[-.08,.19,.02,.22,.32,.42,2.3],[.09,.19,.01,.21,.30,-.48,3.7],[-.03,.19,.05,.24,.28,.95,4.8],[.04,.19,-.03,.23,.31,-1.1,5.5],[0,.22,.02,.18,.26,.3,6.1]].map(([fx,fy,fz,fw,fh,ry,ph])=>{
        const fg=P(fw,fh); fg.translate(0,fh/2,0); const m=M(fg,bm(0xffffff,{map:T.flame,transparent:true,blending:G.AdditiveBlending,depthWrite:false,side:G.DoubleSide}),fx,fy,fz,flG); m.rotation.y=ry; return{m,ph};
      });
      const spG=S(.011,5,5), spM=bm(0xffaa33,{blending:G.AdditiveBlending,depthWrite:false});
      const sps=Array.from({length:8},(_,i)=>({m:M(spG,spM,0,.24,0,flG),ph:i/8,bx:(Math.random()-.5)*.22,bz:(Math.random()-.5)*.10,sp:.55+Math.random()*.45}));
      const fL=new G.PointLight(0xff6b1a,1,5.2); fL.position.set(0,.40,.34); g.add(fL,mkSh(.54));
      upd=(dt,elp,f)=>{
        const on=!!f.on; flG.visible=on; cFl.forEach((cf,i)=>{cf.visible=on; if(on)cf.scale.y=1+Math.sin(elp*12+i*2)*.15;});
        if(on){
          const pu=Math.sin(elp*11)*.12+Math.cos(elp*17.5)*.08; emM.emissiveIntensity=.78+Math.sin(elp*4.5)*.24;
          fls.forEach((o,i)=>{ const w1=Math.sin(elp*(8.5+i*1.1)+o.ph), w2=Math.cos(elp*(13.2+i*.7)+o.ph*1.7); o.m.scale.set(1+w2*.12,.88+(w1+1)*.16,1); o.m.rotation.z=w1*.13; });
          sps.forEach(sp=>{ const t=(elp*sp.sp+sp.ph)%1; sp.m.position.set(sp.bx+Math.sin(elp*6+sp.ph*12)*.045,.22+t*.42,sp.bz+Math.cos(elp*5+sp.ph*9)*.025); sp.m.scale.setScalar(Math.sin(t*PI)*1.15); });
          fL.intensity=(GS().curPeriod==='night'?1.45:.85)+pu*.55;
        } else { emM.emissiveIntensity=0; fL.intensity=0; }
      };
    } else if (id === 'radio') {
      [[-.26,-.14],[.26,-.14],[-.26,.14],[.26,.14]].forEach(([x,z])=>M(C(.035,.025,.24,8),FM.deep,x,.12,z,g));
      B(.68,.54,.38,FM.wood,0,.50,0,g); B(.72,.06,.42,FM.dark,0,.79,0,g); M(P(.28,.34),lm(0xffffff,{map:T.radioGrille}),-.15,.50,.195,g);
      B(.22,.12,.03,lm(0xffeaa7,{emissive:0xffb703,emissiveIntensity:.45}),.16,.60,.19,g); B(.015,.11,.035,bm(0xd90429),.18,.60,.195,g);
      [.09,.23].forEach(kx=>M(C(.045,.045,.04,10),FM.cream,kx,.40,.20,g).rotation.x=PI/2); M(C(.012,.015,.42,6),FM.silver,.22,.98,-.06,g).rotation.z=-.26; g.add(mkSh(.42));
    } else if (id === 'tv') {
      const tvR=lm(0xd62828), tvD=lm(0xa31b22);
      [[-.28,-.18],[.28,-.18],[-.28,.18],[.28,.18]].forEach(([x,z])=>{ const l=M(C(.035,.022,.34,8),FM.dark,x,.16,z,g); l.rotation.z=x<0?-.12:.12; l.rotation.x=z<0?.12:-.12; });
      B(.76,.58,.48,tvR,0,.60,0,g); B(.52,.44,.04,tvD,-.08,.60,.23,g); M(P(.46,.38),lm(0xffffff,{map:T.tvScr,emissive:0x4cc9f0,emissiveIntensity:.38}),-.08,.60,.255,g);
      [.70,.54].forEach(ky=>M(C(.042,.042,.04,10),FM.cream,.27,ky,.245,g).rotation.x=PI/2); B(.09,.08,.04,tvD,.27,.40,.23,g);
      [-1,1].forEach(s=>M(C(.01,.014,.38,6),FM.silver,s*.12,1.04,-.04,g).rotation.z=-s*.48); g.add(mkSh(.46));
    } else if (id === 'plant') {
      M(C(.22,.16,.36,12),FM.terra,0,.18,0,g); M(C(.24,.24,.07,12),lm(0xd87c52),0,.35,0,g); M(C(.20,.20,.03,12),FM.deep,0,.36,0,g); M(C(.045,.065,.46,8),FM.dark,0,.56,0,g);
      for(let i=0;i<9;i++){ const lg=new G.Group(); lg.position.set(0,i%2?.82:.68,0); lg.rotation.y=(i/9)*PI*2; M(C(.016,.02,.28,6),FM.leaf,0,.12,.12,lg).rotation.x=.65; const lf=M(S(.16,8,6),i%2?FM.leafLt:FM.leaf,0,.22,.26,lg); lf.scale.set(.85,.18,1.45); lf.rotation.x=.42; g.add(lg); }
      M(S(.14,8,6),FM.leafLt,0,1.08,0,g).scale.set(.8,.25,1.2); g.add(mkSh(.34));
    } else if (id === 'sunflower') {
      M(C(.22,.17,.34,14),lm(0xffffff,{map:T.potStripe}),0,.17,0,g); M(C(.24,.24,.06,14),FM.cream,0,.34,0,g); M(C(.20,.20,.03,12),FM.deep,0,.35,0,g);
      const mkF=(fx,fy,fz,sc,ty)=>{ const fg=new G.Group(); fg.position.set(fx,fy,fz); fg.rotation.set(-.18,ty,0); M(C(.11*sc,.11*sc,.05*sc,12),FM.deep,0,0,0,fg).rotation.x=PI/2; for(let i=0;i<12;i++){ const a=i*.5236, p=M(S(.065*sc,7,6),lm(0xffca3a),Math.cos(a)*.14*sc,Math.sin(a)*.14*sc,-.01,fg); p.scale.set(1.2,.65,.35); p.rotation.z=a; } g.add(fg); };
      M(C(.024,.03,.54,8),FM.leaf,-.04,.60,0,g); M(C(.02,.025,.38,8),FM.leaf,.10,.52,.05,g).rotation.z=-.18;
      [[-.13,.56,.05,.5],[.12,.48,.06,-.5]].forEach(([x,y,z,rz])=>{ const l=M(S(.10,7,6),FM.leafLt,x,y,z,g); l.scale.set(1.3,.2,.75); l.rotation.z=rz; });
      mkF(-.04,.88,.03,1.05,.05); mkF(.14,.70,.09,.78,.28); g.add(mkSh(.32));
    } else if (id === 'kitchen') {
      B(.90,.78,.54,FM.cream,0,.39,0,g); B(.94,.07,.58,FM.wood,0,.81,0,g);
      [-.22,.22].forEach(x=>{ B(.36,.58,.03,lm(0xf2e2c4),x,.39,.275,g); M(S(.032,8,8),FM.dark,x<0?-.09:.09,.44,.30,g); });
      B(.36,.04,.34,FM.silver,-.22,.84,.02,g); B(.28,.05,.26,lm(0x9aa5b4),-.22,.845,.02,g); M(C(.02,.02,.20,8),FM.silver,-.22,.94,-.16,g); M(C(.018,.018,.14,8),FM.silver,-.22,1.03,-.10,g).rotation.x=PI/2;
      M(C(.15,.15,.02,12),FM.black,.22,.85,.03,g); M(C(.13,.12,.15,12),lm(0xe63946),.22,.94,.03,g); M(C(.135,.135,.03,12),FM.white,.22,1.02,.03,g); M(S(.03,8,8),FM.black,.22,1.05,.03,g);
      [-.14,.14].forEach(hx=>B(.04,.025,.05,FM.black,.22+hx,.97,.03,g)); g.add(mkSh(.52));
    } else if (id === 'wood_bear') {
      const cM=pm(0xffffff,{map:T.carvedWood,bumpMap:T.carvedBump,bumpScale:.018,shininess:50,specular:0x7a5436,flatShading:true});
      const dM=pm(0x28150b,{bumpMap:T.carvedBump,bumpScale:.012,shininess:78,specular:0x5c3c24,flatShading:true});
      const clM=pm(0x88613f,{shininess:42,specular:0x6b4d34,flatShading:true});
      const br=new G.Group(); br.position.set(-.04,0,0); br.rotation.y=-.22; g.add(br);
      M(mkLoftX([[-.375,.335,.365,.02],[-.350,.280,.440,.15],[-.290,.225,.495,.26],[-.205,.215,.518,.32],[-.105,.202,.505,.345],[0,.195,.528,.360],[.095,.205,.574,.352,.05],[.168,.235,.544,.305],[.225,.275,.492,.242],[.275,.315,.452,.175],[.295,.365,.395,.03]],14,.024),cM,0,0,0,br);
      const tl=M(D(.044),cM,-.355,.365,0,br); tl.scale.set(1.1,1.35,.85); tl.rotation.z=.35;
      const hG=new G.Group(); hG.position.set(.235,.392,.005); hG.rotation.set(0,-.22,-.16); br.add(hG);
      M(mkLoftX([[-.045,-.082,.078,.16],[.008,-.098,.112,.226],[.058,-.100,.120,.242],[.105,-.090,.106,.188],[.146,-.074,.074,.132],[.198,-.058,.062,.108],[.238,-.042,.052,.088],[.254,-.014,.038,.052],[.262,.006,.024,.016]],12,.020),cM,0,0,0,hG);
      M(D(.055),cM,.185,-.058,0,hG).scale.set(1.45,.62,.92); M(D(.032),dM,.254,.022,0,hG).scale.set(.85,.82,1.12);
      [-1,1].forEach(s=>{
        M(D(.036),cM,.112,.068,s*.054,hG).scale.set(1.2,.65,.85);
        const ck=M(D(.054),cM,.048,-.035,s*.102,hG); ck.scale.set(1.15,.92,.62); ck.rotation.y=s*-.25;
        M(new G.OctahedronGeometry(.014,1),dM,.128,.045,s*.060,hG);
        const ea=M(D(.038),cM,.018,.122,s*.082,hG); ea.scale.set(.62,1.05,.95); ea.rotation.set(s*.18,s*-.2,-.12);
        M(D(.020),dM,.030,.120,s*.082,hG).scale.set(.45,.85,.75); M(new G.OctahedronGeometry(.009,0),dM,.266,.024,s*.014,hG);
      });
      B(.082,.008,.086,dM,.206,-.030,0,hG).rotation.z=-.08;
      const mkL=(sl,tx,tz,sp)=>{ const f=sl[0], l=sl[sl.length-1]; M(mkLoftY([[0,f[1],f[2],.002,.002],...sl,[l[0]+.015,l[1],l[2],.008,.008]],12,.024),cM,0,0,0,br); for(let k=-2;k<=2;k++){ const a=k*.18; M(K(.009,.042,5),clM,tx+Math.cos(a)*.012,.015,tz+k*sp,br).rotation.set(0,-a*.6,-1.28); } };
      mkL([[0,.215,.115,.078,.058],[.036,.202,.115,.080,.062],[.085,.172,.115,.058,.054],[.165,.154,.112,.068,.060],[.260,.138,.104,.086,.070],[.365,.122,.086,.105,.075]],.296,.115,.021);
      mkL([[0,.095,-.115,.076,.058],[.036,.088,-.115,.078,.062],[.085,.082,-.115,.058,.054],[.165,.088,-.112,.068,.060],[.260,.100,-.104,.086,.070],[.365,.108,-.086,.105,.075]],.174,-.115,.021);
      mkL([[0,-.248,.112,.086,.056],[.038,-.258,.112,.088,.058],[.095,-.285,.110,.058,.052],[.178,-.254,.108,.074,.060],[.270,-.222,.098,.100,.072],[.365,-.210,.080,.112,.076]],-.160,.112,.020);
      mkL([[0,-.128,-.112,.084,.056],[.038,-.138,-.112,.086,.058],[.095,-.172,-.110,.058,.052],[.178,-.178,-.108,.074,.060],[.270,-.190,-.098,.100,.072],[.365,-.198,-.080,.112,.076]],-.042,-.112,.020);
      br.add(mkSh(.46,.25));
    } else if (id === 'piano') {
      const pM=pm(0x1f1716,{shininess:95}), pT=pm(0x2d211f,{shininess:75}), bkM=pm(0x141418,{shininess:65}), ws=lm(0xeae6dc);
      B(1.68,1.18,.36,pM,0,.61,-.11,g); B(1.74,.055,.42,pM,0,1.22,-.10,g); B(1.70,.06,.40,pT,0,.05,-.09,g);
      [-.50,0,.50].forEach(mx=>B(.44,.26,.025,pT,mx,1.01,.075,g)); B(1.66,.07,.32,pM,0,.67,.16,g);
      [-.78,.78].forEach(x=>{ B(.095,.14,.32,pM,x,.74,.16,g); B(.075,.60,.09,pM,x,.34,.22,g); B(.09,.09,.24,pM,x,.065,.15,g); M(C(.024,.024,.025,10),FM.gold,x,.024,.22,g).rotation.z=PI/2; });
      B(1.48,.12,.035,pM,0,.81,.082,g); B(.26,.016,.008,FM.gold,0,.81,.102,g);
      B(1.47,.030,.188,[ws,ws,pm(0xffffff,{map:T.pianoTop,shininess:55}),ws,lm(0xffffff,{map:T.pianoFront}),ws],0,.720,.198,g);
      B(1.47,.012,.016,lm(0xb5172c),0,.736,.106,g);
      const kw=1.47/35, bG=new G.BoxGeometry(.023,.022,.114);
      for(let o=0;o<5;o++) for(const ox of [.88,2.12,3.84,5,6.16]) M(bG,bkM,-1.47/2+(o*7+ox)*kw,.744,.160,g);
      B(.52,.025,.06,pM,0,.87,.105,g); B(.46,.26,.016,lm(0xffffff,{map:T.sheetMusic}),0,1.00,.10,g).rotation.x=-.16;
      B(.34,.11,.03,pT,0,.09,.075,g); [-.08,0,.08].forEach(px=>{ B(.026,.024,.09,FM.gold,px,.08,.11,g); B(.036,.018,.04,FM.gold,px,.078,.145,g); }); g.add(mkSh(.94,.44));
    } else if (id === 'guitar') {
      [-.16,.16].forEach(x=>{ M(C(.016,.016,.52,6),FM.black,x,.25,-.05,g).rotation.x=.22; M(C(.015,.015,.26,6),FM.black,x,.10,.06,g).rotation.x=PI/2; });
      M(C(.016,.016,.36,6),FM.black,0,.18,-.16,g).rotation.x=-.42;
      const gt=new G.Group(); gt.position.set(0,.14,.03); gt.rotation.x=-.18; const gT=lm(0xebb866), gS=lm(0x9c5a27);
      M(C(.21,.21,.10,16),[gS,gT,gS],0,.20,0,gt).rotation.x=PI/2; M(C(.155,.155,.10,16),[gS,gT,gS],0,.42,0,gt).rotation.x=PI/2;
      M(Ci(.062,14),bm(0x2a1608),0,.34,.055,gt); B(.12,.03,.02,FM.deep,0,.17,.055,gt); B(.065,.46,.035,FM.deep,0,.74,.01,gt); B(.095,.14,.035,FM.dark,0,1.02,.005,gt);
      [-.06,.06].forEach(px=>[.98,1.02,1.06].forEach(py=>M(S(.014,6,6),FM.silver,px,py,.01,gt))); B(.028,.72,.005,FM.cream,0,.55,.056,gt); g.add(gt,mkSh(.36));
    } else if (id === 'globe') {
      M(C(.19,.23,.07,18),FM.dark,0,.035,0,g); M(C(.05,.09,.36,14),FM.wood,0,.24,0,g); M(C(.14,.14,.04,16),FM.gold,0,.42,0,g);
      const tl=new G.Group(); tl.position.set(0,.73,0); tl.rotation.z=.40;
      M(new G.TorusGeometry(.28,.018,10,28,PI),FM.gold,0,0,0,tl).rotation.z=-PI/2; M(C(.012,.012,.58,8),FM.gold,0,0,0,tl);
      const ea=M(S(.24,32,24),pm(0xffffff,{map:T.globe,shininess:38}),0,0,0,tl); ea.rotation.y=-2.2;
      g.add(tl,mkSh(.34)); upd=dt=>{ ea.rotation.y+=dt*.55; };
    } else if (id === 'apple_stool') {
      [[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]].forEach(([x,z])=>M(C(.045,.035,.12,8),FM.dark,x,.06,z,g));
      M(S(.32,18,14),pm(0xe63946,{shininess:75}),0,.31,0,g).scale.set(1.02,.80,1.02); M(C(.22,.23,.05,16),FM.cream,0,.54,0,g);
      M(C(.024,.032,.14,8),FM.deep,0,.60,-.18,g).rotation.x=-.35; const lf=M(S(.10,8,6),FM.leafLt,.09,.62,-.20,g); lf.scale.set(1.3,.25,.75); lf.rotation.set(-.2,-.3,.35); g.add(mkSh(.40));
    } else if (id === 'teddy_bear') {
      const fur=lm(0xa46b3e), pt=lm(0xf5dcba);
      const bd=M(S(.26,28,22),lm(0xffffff,{map:T.bearBody}),0,.28,-.03,g); bd.scale.set(1.04,1.08,.92); bd.rotation.y=-PI/2;
      M(S(.24,18,14),fur,0,.67,0,g);
      [-.18,.18].forEach(ex=>{ M(S(.085,12,10),fur,ex,.87,-.02,g); M(S(.048,10,8),pt,ex,.87,.035,g); M(S(.032,10,8),FM.black,ex*.48,.70,.212,g); });
      M(S(.095,12,10),pt,0,.62,.19,g).scale.set(1.15,.85,.85); M(S(.038,10,8),FM.deep,0,.65,.265,g);
      [-.175,.175].forEach(lx=>{ M(S(.138,16,12),fur,lx,.145,.17,g).scale.set(.90,1.02,1.38); M(S(.112,16,12),fur,lx,.152,.315,g).scale.set(.94,1.12,.72); M(S(.078,14,10),pt,lx,.152,.376,g).scale.set(.94,1.12,.32); const arm=M(S(.095,12,10),fur,lx*1.48,.41,.08,g); arm.scale.set(.82,1.25,.85); arm.rotation.set(-.45,0,lx<0?.42:-.42); });
      [-.07,.07].forEach(rx=>M(K(.052,.105,8),lm(0xd93848),rx,.49,.215,g).rotation.z=rx<0?-PI/2:PI/2); M(S(.034,10,8),lm(0xff4d6d),0,.49,.222,g); g.add(mkSh(.46));
    }
    return { mesh: g, upd };
  }

  window.FURN_LIB = { LIST, IDS, NORMAL_IDS, create };
})();
