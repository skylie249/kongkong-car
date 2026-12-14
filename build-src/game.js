// ===== 콩콩펫 붕붕카: 저장, 소리, 화면 =====
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

// 저장 규칙: 새 버전이 나와도 깬 스테이지·간식·산 차는 그대로 둬요.
// DATA_VER의 숫자는 그 부분의 저장 형식이에요. 형식을 바꾸면 그 숫자만 올리면 그 부분만 새로 시작해요.
//  prog: 깬 스테이지·모은 간식·기록, shop: 가진 간식·산 차·색칠
const DATA_VER={prog:1,shop:1};
const FRIENDS=['crested','leopard','fattail','cat','dog','snake'];
let resetMsg='';
const SAVE=(function load(){
 let s=LS.get('kongCar.save',null);if(!s||typeof s!=='object')s={};
 const dv=s.dv&&typeof s.dv==='object'?s.dv:{},lost=[],fresh=!s.dv;
 if(dv.prog!==DATA_VER.prog){if(!fresh&&s.clear)lost.push('스테이지 기록');s.clear=null}
 if(dv.shop!==DATA_VER.shop){if(!fresh&&s.owned)lost.push('간식과 차');s.candy=0;s.owned=null;s.paint=null}
 if(!s.clear||typeof s.clear!=='object')s.clear={};
 for(const k in s.clear){const r=s.clear[k];if(!r||typeof r!=='object')delete s.clear[k];else{r.m=(+r.m||0)&7;r.t=+r.t||0}}
 s.candy=Math.max(0,Math.floor(+s.candy||0));
 if(!Array.isArray(s.owned))s.owned=['bung'];
 s.owned=s.owned.filter(id=>CARS.some(c=>c.id===id));if(!s.owned.includes('bung'))s.owned.unshift('bung');
 if(!s.owned.includes(s.car))s.car='bung';
 if(!s.paint||typeof s.paint!=='object')s.paint={};
 if(!FRIENDS.includes(s.friend))s.friend='crested';
 s.plays=Math.max(0,+s.plays||0);
 s.dv=Object.assign({},DATA_VER);
 if(lost.length)resetMsg=`새 버전이라 ${lost.join(', ')}만 처음부터 다시 시작해요.`;
 return s})();
const saveAll=()=>LS.set('kongCar.save',SAVE);saveAll();
const OPT=Object.assign({music:true,sound:true,guided:false},LS.get('kongCar.opt',{})||{});
const saveOpt=()=>LS.set('kongCar.opt',OPT);

// 콩콩펫런에서 지어 준 이름과 진화 모습을 가져와요 (같은 주소에서 열 때)
const GR_NAMES=LS.get('geckoRun.names',{})||{},GR_CTOP=LS.get('geckoRun.ctop',{})||{},GR_FORM=LS.get('geckoRun.form',{})||{};
const BASE_NAME={crested:'크레스티드',leopard:'레오파드',fattail:'펫테일',cat:'고양이',dog:'강아지',snake:'꼬마 뱀'};
const nameOf=id=>{const v=GR_NAMES[id];return typeof v==='string'&&v.trim()?v.trim().slice(0,8):BASE_NAME[id]};
const formOf=id=>{const v=+GR_CTOP[id]||0,st=v>=3000?2:v>=1000?1:0,f=GR_FORM[id];return typeof f==='number'&&f>=0&&f<=st?f:st};
function drawFriend(c,id,t,run,mode){const pal=EVO[id][formOf(id)].p;c.save();if(pal.ol){c.shadowColor='rgba(110,80,50,.55)';c.shadowBlur=3}
 if(id==='cat')cat(c,t,run,mode,pal);else if(id==='dog')dog(c,t,run,mode,pal);else if(id==='snake')snake(c,t+20,run,mode,pal);else gecko(c,id,t,run,mode,pal);c.restore()}

const PAINTS=[['#ff8fb1','#ffd1df'],['#7cc8ff','#d3ecff'],['#8fd17a','#d8f2cc'],['#c59bff','#ebdcff'],['#ffc94d','#fff0c2'],['#ff9a5c','#ffe0cc'],['#5cc9b5','#cdf2ea'],['#f2f2f2','#ffffff']];
const carDef=id=>CARS.find(c=>c.id===id)||CARS[0];
function paintOf(cd){const i=SAVE.paint[cd.id];return typeof i==='number'&&PAINTS[i]?PAINTS[i]:[cd.col,cd.col2]}

// ===== 소리 =====
let AC=null,master=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination)}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type,vol,when,slide){const a=ac();if(!a)return;const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.08,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
function sfx(k){if(!OPT.sound)return;
 if(k==='snack'){tone(880,.1,'square',.06);tone(1320,.16,'square',.06,.07)}
 else if(k==='crash'){tone(500,.5,'triangle',.12,0,90);tone(300,.3,'square',.05,.05,80)}
 else if(k==='fall'){tone(700,.7,'sine',.12,0,120)}
 else if(k==='clear'){[523,659,784,1047].forEach((f,i)=>tone(f,.22,'square',.06,i*.11));tone(1319,.5,'triangle',.08,.45)}
 else if(k==='tap'){tone(660,.06,'square',.04)}
 else if(k==='buy'){[784,988,1175,1568].forEach((f,i)=>tone(f,.14,'triangle',.08,i*.07))}
 else if(k==='land'){tone(160,.12,'triangle',.08,0,90)}}
// 엔진 소리
let eng=null;
function engine(on,spd,thr){if(!OPT.sound||!on){if(eng){eng.g.gain.setTargetAtTime(0,AC.currentTime,.05)}return}
 const a=ac();if(!a)return;
 if(!eng){const o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=500;g.gain.value=0;o.connect(f);f.connect(g);g.connect(master);o.start();eng={o,f,g}}
 eng.o.frequency.setTargetAtTime(55+Math.min(60,spd)*4,a.currentTime,.08);eng.g.gain.setTargetAtTime(thr?.035:.014,a.currentTime,.1)}
// 배경 음악: 월드마다 다른 짧은 곡
const SONGS=[
 {bpm:120,m:[72,0,76,79,0,76,72,0,74,0,77,81,0,79,77,74, 72,0,76,79,84,0,81,79,77,0,74,0,72,0,0,0],b:[48,55,53,55]},
 {bpm:108,m:[69,0,72,76,0,74,72,0,71,0,74,77,0,76,74,0, 69,72,76,81,0,79,76,0,74,0,71,0,69,0,0,0],b:[45,52,50,52]},
 {bpm:128,m:[76,79,0,81,79,0,76,0,74,76,0,79,76,0,72,0, 76,79,84,0,83,81,79,0,77,76,74,0,72,0,0,0],b:[48,53,55,48]},
 {bpm:100,m:[79,0,76,0,72,0,76,79,81,0,79,0,76,0,0,0, 77,0,74,0,71,0,74,77,79,0,76,0,72,0,0,0],b:[48,52,50,47]}];
let musT=null,musStep=0,musNext=0,musSong=0;
const mf=n=>440*Math.pow(2,(n-69)/12);
function musicTick(){const a=AC;if(!a||!OPT.music)return;const S=SONGS[musSong],sp=60/S.bpm/2;
 while(musNext<a.currentTime+.25){const st=musStep%32,n=S.m[st],when=musNext-a.currentTime;
  if(n)tone(mf(n),sp*.9,'triangle',.035,Math.max(0,when));
  if(st%8===0)tone(mf(S.b[(st/8)|0]),sp*3.5,'sine',.05,Math.max(0,when));
  musStep++;musNext+=sp}}
function musicOn(song){musSong=song||0;if(!OPT.music){musicOff();return}const a=ac();if(!a)return;if(!musT){musNext=a.currentTime+.1;musStep=0;musT=setInterval(musicTick,90)}}
function musicOff(){if(musT){clearInterval(musT);musT=null}}

// ===== 게임 상태 =====
const cv=$('cv'),ctx=cv.getContext('2d');
let VW=0,VH=0,DPR=1;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR)}
addEventListener('resize',resize);resize();

let G=null; // 지금 판
let screen='home';
const input={go:false,back:false,kGo:false,kBack:false};
function throttle(){return((input.go||input.kGo)?1:0)-((input.back||input.kBack)?1:0)}

function isUnlocked(i){return i===0||!!SAVE.clear[STAGES[i-1].id]}
function nextStageIdx(){for(let i=0;i<STAGES.length;i++)if(!SAVE.clear[STAGES[i].id])return isUnlocked(i)?i:0;return STAGES.length-1}

function startStage(i){
 const st=STAGES[i],W=buildStage(st),cd=carDef(SAVE.car);
 const car=makeCar(W,cd,150);
 // 운전하는 친구 머리 위치(차 모양마다 조금 달라요)
 G={i,st,W,car,cd,paint:paintOf(cd),wd:WORLDS[st.w],t:0,got:0,mask:0,state:'play',endT:0,acc:0,cam:{x:car.ch.x,y:car.ch.y},parts:[],upT:0,wasAir:false,frame:0};
 G.W.snacks.forEach(s=>s.got=false);
 $('hStage').textContent=st.id;updHud();
 show('play');musicOn(st.w);
 SAVE.plays++;saveAll();
}
function updHud(){if(!G)return;$('hSnack').textContent=`🍪 ${G.got}/3`;$('hTime').textContent=G.t.toFixed(1)+'초';
 const p=Math.max(0,Math.min(1,(G.car.ch.x-150)/(G.W.goalX-150)));$('progF').style.width=(p*100)+'%';$('progC').style.left=(p*100)+'%'}

function toast(t,ms){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),ms||900)}

function fail(kind){if(G.state!=='play')return;G.state='fail';G.endT=0;G.failKind=kind;
 sfx(kind==='fall'?'fall':'crash');toast(kind==='fall'?'풍덩!':'꽈당!');
 if(kind!=='fall')for(let i=0;i<8;i++)G.parts.push({x:G.car.ch.x,y:G.car.ch.y-40,vx:(Math.random()-.5)*300,vy:-200-Math.random()*200,life:1,k:'star'})}
function clearStage(){G.state='clear';G.endT=0;sfx('clear');toast('도착!',1200);
 for(let i=0;i<40;i++)G.parts.push({x:G.W.goalX+(Math.random()-.5)*200,y:G.car.ch.y-150,vx:(Math.random()-.5)*400,vy:-300-Math.random()*300,life:2,k:'conf',c:PAINTS[i%PAINTS.length][0]});
 const id=G.st.id,old=SAVE.clear[id],first=!old;
 const prevMask=old?old.m:0,newBits=G.mask&~prevMask,newCount=(newBits&1)+((newBits>>1)&1)+((newBits>>2)&1);
 const best=!old||!old.t||G.t<old.t;
 SAVE.clear[id]={m:prevMask|G.mask,t:best?+G.t.toFixed(2):old.t};
 const earned=newCount+(first?3:1);SAVE.candy+=earned;saveAll();
 G.result={first,best:best&&!first,earned,newCount};
}
function showClear(){const r=G.result;$('cTitle').textContent=G.i===STAGES.length-1?'마지막 스테이지 도착!':'도착!';
 const m=SAVE.clear[G.st.id].m;$('cSnk').textContent=[0,1,2].map(b=>m&(1<<b)?'🍪':'⚪').join(' ');
 $('cTime').textContent=G.t.toFixed(2)+'초';$('cNew').style.display=r.best?'':'none';
 $('cInfo').textContent=`간식 +${r.earned}개 받았어요${r.first?' (처음 깬 선물 3개 포함)':''}. 가진 간식 ${SAVE.candy}개`;
 $('cNext').style.display=G.i<STAGES.length-1?'':'none';
 ov('o-clear',true)}
function showFail(){$('fTitle').textContent=G.failKind==='fall'?'앗, 떨어졌어요!':'앗, 꽈당!';
 $('fInfo').textContent=G.failKind==='fall'?'속도를 조금 줄이거나 더 세게 달려 봐요.':'머리가 땅에 닿았어요. 공중에서 ◀ ▶로 몸을 기울여 봐요.';
 ov('o-fail',true);G.autoT=2.2}

// ===== 한 프레임 =====
let last=0;
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(screen==='play'&&G){
  if(G.state!=='pause'){
   G.acc+=dt;let n=0;
   while(G.acc>=1/60&&n<4){G.acc-=1/60;n++;tick(1/60)}
   if(n===4)G.acc=0;
  }
  if(G.state==='fail'&&$('o-fail').classList.contains('on')){G.autoT-=dt;if(G.autoT<=0){ov('o-fail',false);startStage(G.i)}}
  render(dt);
 }else{engine(false);drawBackdrop(ts/1000)}
 if($('o-home').classList.contains('on'))drawHome(ts/1000);
 if($('o-gar').classList.contains('on'))drawGarage(ts/1000);
 if($('o-guide').classList.contains('on'))drawGuideArt(ts/1000);
}
function tick(dt){const car=G.car;G.frame++;
 const thr=G.state==='play'?throttle():G.state==='clear'&&car.ch.vx>30?-1:0;car.thr=thr;
 stepWorld(G.W,car,dt);
 if(G.state==='play'){
  G.t+=dt;
  // 간식
  G.W.snacks.forEach((s,i)=>{if(!s.got&&Math.hypot(s.x-car.ch.x,s.y-(car.ch.y-10))<62){s.got=true;G.got++;G.mask|=1<<i;sfx('snack');
   for(let k=0;k<10;k++)G.parts.push({x:s.x,y:s.y,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*260,life:.6,k:'spark'})}});
  if(car.head){G.headT=(G.headT||0)+dt;if(G.headT>.05)fail('head')}else G.headT=0;
  if(Math.cos(car.ch.a)<-.2&&Math.hypot(car.ch.vx,car.ch.vy)<60){G.upT+=dt;if(G.upT>1)fail('head')}else G.upT=0;
  if(car.ch.y>G.W.deathY)fail('fall');
  if(car.ch.x>G.W.goalX&&G.state==='play')clearStage();
  const air=car.wh.every(w=>w.touch<=0);if(G.wasAir&&!air&&G.airT>.35)sfx('land');G.airT=air?(G.airT||0)+dt:0;G.wasAir=air;
  updHud();
 }else{G.endT+=dt;
  if(G.state==='clear'&&G.endT>1.1&&!$('o-clear').classList.contains('on'))showClear();
  if(G.state==='fail'&&G.endT>.8&&!$('o-fail').classList.contains('on'))showFail();
 }
 // 먼지
 for(const w of car.wh)if(w.touch>0&&Math.abs(w.w)>12&&G.frame%4===0)G.parts.push({x:w.x-Math.sign(w.w)*w.R*.6,y:w.y+w.R*.8,vx:-Math.sign(w.w)*60*Math.random(),vy:-40-Math.random()*60,life:.5,k:'dust'});
 for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.k==='conf'?500:p.k==='dust'?-20:600)*dt;p.life-=dt}
 G.parts=G.parts.filter(p=>p.life>0);
 engine(G.state==='play',Math.abs(car.wh[0].w),thr);
}

// ===== 그리기 =====
function camScale(){return Math.max(.35,Math.min(VH/600,VW/(VW<VH?640:860),1.3))}
function render(dt){const c=ctx,car=G.car,s=camScale();
 const lead=Math.max(-120,Math.min(220,car.ch.vx*.3));
 G.cam.x+=(car.ch.x+lead-G.cam.x)*Math.min(1,dt*4);G.cam.y+=(car.ch.y-30-G.cam.y)*Math.min(1,dt*3);
 const cx=G.cam.x,cy=G.cam.y,oy=VH*.56;
 c.setTransform(DPR,0,0,DPR,0,0);
 drawSky(c,G.wd,cx,cy,s,G.t);
 c.setTransform(DPR*s,0,0,DPR*s,DPR*(VW/2-cx*s),DPR*(oy-cy*s));
 const x0=cx-VW/2/s-50,x1=cx+VW/2/s+50;
 drawWater(c,G,x0,x1);
 drawStart(c,G.wd);
 drawGoal(c,G);
 drawGround(c,G.W,G.wd,x0,x1);
 for(const L of G.W.logs)if(L.x>x0-100&&L.x<x1+100)drawLog(c,L);
 for(const b of G.W.bridges)drawBridge(c,b);
 for(const w of G.W.saws)drawSaw(c,w,G.wd);
 for(const sn of G.W.snacks)if(!sn.got)drawSnack(c,sn.x,sn.y+Math.sin(G.t*3+sn.x)*5);
 drawCar(c,car,G.cd,G.paint,SAVE.friend,G.t*60,G.state==='fail'&&G.failKind!=='fall'?'dead':(G.state==='clear'?'blink':null),car.thr);
 for(const p of G.parts)drawPart(c,p);
}
function lerpC(a,b,t){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const r=Math.round((pa>>16)*(1-t)+(pb>>16)*t),g=Math.round(((pa>>8)&255)*(1-t)+((pb>>8)&255)*t),bl=Math.round((pa&255)*(1-t)+(pb&255)*t);return`rgb(${r},${g},${bl})`}
function drawSky(c,wd,cx,cy,s,t){
 const g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,wd.sky[0]);g.addColorStop(1,wd.sky[1]);c.fillStyle=g;c.fillRect(0,0,VW,VH);
 // 해
 c.fillStyle='rgba(255,236,150,.9)';el(c,VW*.82,VH*.16,34,34);c.fillStyle='rgba(255,236,150,.35)';el(c,VW*.82,VH*.16,52,52);
 // 구름
 c.fillStyle='rgba(255,255,255,.85)';
 for(let i=0;i<6;i++){const w=VW+300,x=((i*331-cx*.08+t*8)%w+w)%w-150,y=VH*(.08+.07*(i%3));el(c,x,y,46,16);el(c,x+26,y-10,26,18);el(c,x-22,y-4,22,14)}
 // 먼 언덕(시차)
 const base=VH*.56-cy*s*.15;
 hills(c,wd.hill2,cx*.2*s,base-40,90,.004,0);
 hills(c,wd.hill,cx*.4*s,base+10,70,.007,2);
 // 장식
 c.save();const off=cx*.4*s;
 for(let i=-1;i<VW/160+2;i++){const k=Math.floor(off/160)+i,x=k*160-off,yb=base+10+hillY(k*160,70,.007,2);
  const r=Math.abs(Math.sin(k*12.9898)*43758.5453)%1;if(r<.45)continue;
  decoAt(c,wd.deco,x,yb+6,r)}
 c.restore()}
function hillY(x,a,f,ph){return -a*(.5+.5*Math.sin(x*f+ph))-a*.3*Math.sin(x*f*2.3+ph*1.7)}
function hills(c,col,off,base,a,f,ph){c.fillStyle=col;c.beginPath();c.moveTo(0,VH);for(let x=0;x<=VW+20;x+=20)c.lineTo(x,base+hillY(x+off,a,f,ph));c.lineTo(VW,VH);c.fill()}
function decoAt(c,k,x,y,r){
 if(k==='flower'){c.strokeStyle='#5f9e4a';c.lineWidth=2;ln(c,x,y,x,y-16);c.fillStyle=['#ff9fc8','#ffd35c','#ffffff'][Math.floor(r*30)%3];for(let i=0;i<5;i++){const a=i*1.256;el(c,x+Math.cos(a)*5,y-18+Math.sin(a)*5,4,4)}c.fillStyle='#ffcf4d';el(c,x,y-18,3,3)}
 else if(k==='cactus'){c.fillStyle='#7fb069';rr(c,x-5,y-30,10,30,5);c.fill();rr(c,x-14,y-22,6,12,3);c.fill();rr(c,x+8,y-26,6,12,3);c.fill();c.fillStyle='#ff9fc8';el(c,x,y-31,3,3)}
 else if(k==='balloon'){c.strokeStyle='#b58aa0';c.lineWidth=1;ln(c,x,y,x,y-30);c.fillStyle=['#ff7fa8','#7cc8ff','#ffd35c'][Math.floor(r*30)%3];el(c,x,y-38,9,11)}
 else{c.fillStyle='#fff';c.beginPath();c.moveTo(x-12,y);c.lineTo(x,y-34);c.lineTo(x+12,y);c.fill();c.fillStyle='#9bc49b';c.beginPath();c.moveTo(x-10,y-4);c.lineTo(x,y-30);c.lineTo(x+10,y-4);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(x-6,y-16);c.lineTo(x,y-30);c.lineTo(x+6,y-16);c.fill()}}
function drawWater(c,G,x0,x1){const wy=G.W.waterY,wd=G.wd;
 const col=wd.deco==='balloon'?'#ffb3d1':wd.deco==='snow'?'#a9d6ff':wd.deco==='cactus'?'#8fd0e0':'#8fd3f0';
 c.fillStyle=col;c.beginPath();c.moveTo(x0,wy+2000);for(let x=x0;x<=x1;x+=30)c.lineTo(x,wy+Math.sin(x*.03+G.t*2)*5);c.lineTo(x1,wy+2000);c.fill();
 c.fillStyle='rgba(255,255,255,.5)';for(let x=Math.floor(x0/120)*120;x<x1;x+=120)el(c,x+Math.sin(G.t+x)*10,wy+16,14,3)}
function drawGround(c,W,wd,x0,x1){
 for(const ch of W.chains){if(ch[ch.length-1][0]<x0||ch[0][0]>x1)continue;
  c.beginPath();c.moveTo(ch[0][0],ch[0][1]);for(const q of ch)c.lineTo(q[0],q[1]);c.lineTo(ch[ch.length-1][0],3000);c.lineTo(ch[0][0],3000);c.closePath();
  const g=c.createLinearGradient(0,-300,0,500);g.addColorStop(0,wd.dirt);g.addColorStop(1,wd.dirt2);c.fillStyle=g;c.fill();
  // 돌멩이
  c.fillStyle='rgba(255,255,255,.18)';
  for(let i=0;i<ch.length-1;i+=5){const a=ch[i],b=ch[i+1];if(b[0]===a[0])continue;const r=Math.abs(Math.sin(a[0]*.37)*1e4)%1;el(c,a[0]+r*20,a[1]+30+r*60,5+r*6,3+r*3)}
  // 풀
  c.lineJoin='round';c.lineCap='round';
  for(const [lw,col] of [[16,shade(wd.gr,-.18)],[11,wd.gr]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();let pen=false;
   for(let i=0;i<ch.length-1;i++){const a=ch[i],b=ch[i+1];if(Math.abs(b[0]-a[0])<.5){pen=false;continue}if(!pen){c.moveTo(a[0],a[1]+4);pen=true}c.lineTo(b[0],b[1]+4)}c.stroke()}
 }}
function shade(hex,k){const p=parseInt(hex.slice(1),16);let r=p>>16,g=(p>>8)&255,b=p&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(r)},${f(g)},${f(b)})`}
function drawLog(c,L){c.save();c.translate(L.x,L.y+L.r*.05);c.fillStyle='#a86b3c';el(c,0,0,L.r*.62,L.r*.62);c.strokeStyle='#e7b98a';c.lineWidth=3;c.beginPath();c.arc(0,0,L.r*.38,0,7);c.stroke();c.beginPath();c.arc(0,0,L.r*.16,0,7);c.stroke();c.restore()}
function drawBridge(c,b){const p=b.pts,a=p[0],z=p[p.length-1];
 c.lineCap='round';
 for(const q of [a,z]){c.fillStyle='#8a5a34';rr(c,q.x-6,q.y-56,12,80,4);c.fill();c.fillStyle='#ffd35c';el(c,q.x,q.y-58,7,7)}
 // 줄
 c.strokeStyle='#c49a6c';c.lineWidth=3;c.beginPath();c.moveTo(a.x,a.y-52);for(let i=1;i<p.length;i++){const m=p[i-1],n=p[i];c.quadraticCurveTo(m.x,m.y-38,(m.x+n.x)/2,(m.y+n.y)/2-38)}c.lineTo(z.x,z.y-52);c.stroke();
 c.lineWidth=2;for(let i=1;i<p.length-1;i++)ln(c,p[i].x,p[i].y,p[i].x,p[i].y-38);
 for(let i=0;i<p.length-1;i++){const m=p[i],n=p[i+1],ang=Math.atan2(n.y-m.y,n.x-m.x),len=Math.hypot(n.x-m.x,n.y-m.y);
  c.save();c.translate(m.x,m.y);c.rotate(ang);c.fillStyle=i%2?'#d9a066':'#c98a55';rr(c,-1,-2,len+2,11,4);c.fill();c.strokeStyle='#8a5a34';c.lineWidth=2;c.stroke();c.restore()}}
function drawSaw(c,w,wd){const {A,P,B}=w;
 c.fillStyle='#8a6fd6';c.beginPath();c.moveTo(P.x,P.y);c.lineTo(P.x-26,P.y+w.H+6);c.lineTo(P.x+26,P.y+w.H+6);c.closePath();c.fill();
 c.fillStyle='#fff';el(c,P.x,P.y,6,6);
 const ang=Math.atan2(B.y-A.y,B.x-A.x),len=Math.hypot(B.x-A.x,B.y-A.y);
 c.save();c.translate(A.x,A.y);c.rotate(ang);rr(c,-6,-4,len+12,13,6);c.fillStyle='#ffd35c';c.fill();c.strokeStyle='#d08a2a';c.lineWidth=2;c.stroke();
 c.fillStyle='#ff9fc8';for(let x=10;x<len;x+=40){rr(c,x,-4,16,13,3);c.fill()}c.restore()}
function drawSnack(c,x,y){c.save();c.translate(x,y);c.fillStyle='rgba(255,255,255,.6)';el(c,0,0,22,22);c.fillStyle='#e0a35c';el(c,0,0,16,16);c.fillStyle='#f2c182';el(c,-2,-2,12,12);c.fillStyle='#6b3f22';for(const p of[[-5,-4],[4,-6],[5,3],[-4,5],[0,0]])el(c,p[0],p[1],2.4,2.4);c.restore()}
function drawStart(c,wd){c.fillStyle='#8a5a34';rr(c,56,-70,8,70,3);c.fill();c.fillStyle='#fff8ec';rr(c,20,-96,80,34,10);c.fill();c.strokeStyle='#ff7fa8';c.lineWidth=3;c.stroke();c.fillStyle='#3b2414';c.font='20px Jua, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('출발',60,-78)}
function drawGoal(c,G){const x=G.W.goalX,y=groundAt0(G.W,x);
 c.lineCap='round';c.strokeStyle='#ff9fc8';c.lineWidth=10;c.beginPath();c.moveTo(x-80,y);c.lineTo(x-80,y-150);c.quadraticCurveTo(x,y-210,x+80,y-150);c.lineTo(x+80,y);c.stroke();
 for(let i=0;i<9;i++){const t=i/8,px=x-80+160*t,py=t<.5?y-150-60*Math.sin(t*Math.PI):y-150-60*Math.sin(t*Math.PI);c.fillStyle=['#ffd35c','#fff','#7cc8ff'][i%3];el(c,px,py-(i===0||i===8?0:0),9,9)}
 c.fillStyle='#fff8ec';rr(c,x-46,y-196,92,34,12);c.fill();c.strokeStyle='#ff7fa8';c.lineWidth=3;c.stroke();c.fillStyle='#3b2414';c.font='22px Jua, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('도착',x,y-178);
 // 친구 집
 const hx=x+150,hy=groundAt0(G.W,hx);c.fillStyle='#fff3e0';rr(c,hx-40,hy-70,80,70,6);c.fill();c.fillStyle='#ff7fa8';c.beginPath();c.moveTo(hx-52,hy-66);c.lineTo(hx,hy-108);c.lineTo(hx+52,hy-66);c.fill();c.fillStyle='#a86b3c';rr(c,hx-12,hy-38,24,38,10);c.fill();c.fillStyle='#ff5a8c';c.beginPath();c.moveTo(hx,hy-80);c.bezierCurveTo(hx-10,hy-92,hx-18,hy-78,hx,hy-68);c.bezierCurveTo(hx+18,hy-78,hx+10,hy-92,hx,hy-80);c.fill()}
function drawPart(c,p){c.globalAlpha=Math.max(0,Math.min(1,p.life*2));
 if(p.k==='dust'){c.fillStyle='rgba(255,255,255,.8)';el(c,p.x,p.y,6+(1-p.life)*10,5+(1-p.life)*8)}
 else if(p.k==='spark'){c.fillStyle='#ffd35c';el(c,p.x,p.y,4,4)}
 else if(p.k==='star'){star(c,p.x,p.y,9,'#ffd35c')}
 else{c.fillStyle=p.c;c.save();c.translate(p.x,p.y);c.rotate(p.x*.05);c.fillRect(-5,-3,10,6);c.restore()}
 c.globalAlpha=1}
function star(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2)}c.fill()}

// 자동차: 차체(모양 4가지) + 운전하는 친구 + 바퀴
function drawCar(c,car,cd,paint,fid,t,mode,thr){
 const ch=car.ch,L=cd.L,[col,col2]=paint,ca=Math.cos(ch.a),sa=Math.sin(ch.a);
 // 서스펜션 막대
 c.strokeStyle='#6b5a52';c.lineWidth=5;c.lineCap='round';
 for(const w of car.wh){const mx=ch.x+w.mx*ca-(cd.my-12)*sa,my=ch.y+w.mx*sa+(cd.my-12)*ca;ln(c,mx,my,w.x,w.y)}
 c.save();c.translate(ch.x,ch.y);c.rotate(ch.a);
 // 운전하는 친구
 c.save();c.translate(-8,-12);c.scale(.5,.5);drawFriend(c,fid,t,false,mode);c.restore();
 c.lineJoin='round';
 const out=shade(col,-.3);
 if(cd.shape===0){ // 붕붕카
  c.fillStyle=col;c.beginPath();c.moveTo(-L,-14);c.quadraticCurveTo(-L,-26,-L+12,-26);c.lineTo(-L+22,-26);c.lineTo(-L+26,-8);c.lineTo(L-28,-8);c.lineTo(L-10,-20);c.quadraticCurveTo(L,-20,L,-8);c.lineTo(L,6);c.quadraticCurveTo(L,12,L-8,12);c.lineTo(-L+8,12);c.quadraticCurveTo(-L,12,-L,4);c.closePath();c.fill();c.strokeStyle=out;c.lineWidth=3;c.stroke();
  c.fillStyle=col2;rr(c,-L+8,-2,2*L-20,8,4);c.fill();
  c.fillStyle='#fff7c2';el(c,L-4,-4,4,5);c.fillStyle='#ff5a5a';el(c,-L+2,-2,3,4);
 }else if(cd.shape===1){ // 버기
  c.strokeStyle=out;c.lineWidth=5;ln(c,-L+10,-4,-18,-46);ln(c,-18,-46,18,-40);ln(c,18,-40,L-12,-6);
  c.fillStyle=col;rr(c,-L,-10,2*L,20,9);c.fill();c.strokeStyle=out;c.lineWidth=3;c.stroke();
  c.fillStyle=col2;for(let i=0;i<3;i++){el(c,-L+20+i*26,0,7,5)}
  c.fillStyle='#fff7c2';el(c,L-3,-2,4,4);
 }else if(cd.shape===2){ // 트럭
  c.fillStyle=col;rr(c,-L,-16,L+2,28,6);c.fill();c.strokeStyle=out;c.lineWidth=3;c.stroke();
  c.fillStyle=col;c.beginPath();c.moveTo(2,12);c.lineTo(2,-44);c.quadraticCurveTo(2,-50,10,-50);c.lineTo(L-16,-50);c.lineTo(L,-20);c.lineTo(L,12);c.closePath();c.fill();c.stroke();
  c.fillStyle='rgba(200,235,255,.55)';c.beginPath();c.moveTo(8,-18);c.lineTo(8,-44);c.lineTo(L-19,-44);c.lineTo(L-7,-18);c.closePath();c.fill();
  c.fillStyle=col2;rr(c,-L+6,-10,L-10,6,3);c.fill();c.fillStyle='#fff7c2';el(c,L-3,-6,4,5);
  // 짐칸 상자
  c.fillStyle='#e8b071';rr(c,-L+8,-34,24,20,3);c.fill();c.strokeStyle='#a86b3c';c.lineWidth=2;c.stroke();
 }else{ // 로켓카
  c.fillStyle=col2;c.beginPath();c.moveTo(-L+4,-8);c.lineTo(-L-6,-34);c.lineTo(-L+20,-10);c.fill();
  c.fillStyle=col;c.beginPath();c.moveTo(-L,-12);c.lineTo(L-24,-12);c.quadraticCurveTo(L+10,-6,L+12,2);c.quadraticCurveTo(L+6,10,L-10,10);c.lineTo(-L,10);c.closePath();c.fill();c.strokeStyle=out;c.lineWidth=3;c.stroke();
  c.fillStyle=col2;el(c,4,0,6,6);el(c,22,0,6,6);c.fillStyle='#fff';el(c,L-2,-1,3,3);
  if(thr>0){c.fillStyle='#ffb347';c.beginPath();c.moveTo(-L,-6);c.lineTo(-L-18-Math.random()*12,0);c.lineTo(-L,6);c.fill();c.fillStyle='#fff3a0';c.beginPath();c.moveTo(-L,-3);c.lineTo(-L-9,0);c.lineTo(-L,3);c.fill()}
 }
 c.restore();
 for(const w of car.wh)drawWheel(c,w,col,col2);
}
function drawWheel(c,w,col,col2){c.save();c.translate(w.x,w.y);c.rotate(w.a);const R=w.R;
 c.fillStyle='#4a3b35';el(c,0,0,R,R);c.fillStyle='#6b5a52';el(c,0,0,R*.82,R*.82);c.fillStyle=col2;el(c,0,0,R*.5,R*.5);
 c.strokeStyle=col;c.lineWidth=3;for(let i=0;i<3;i++){const a=i*2.094;ln(c,0,0,Math.cos(a)*R*.48,Math.sin(a)*R*.48)}
 c.fillStyle=col;el(c,0,0,R*.16,R*.16);
 c.fillStyle='#3a2d28';for(let i=0;i<8;i++){const a=i*.785;el(c,Math.cos(a)*R*.92,Math.sin(a)*R*.92,2.4,2.4)}
 c.restore()}

// 처음 화면·차고·도움말 그림
function fakeCar(cd,x,y,a,wa){const ca=Math.cos(a),sa=Math.sin(a);return{ch:{x,y,a},wh:[-1,1].map(s=>({x:x+s*cd.mx*ca-(cd.my)*sa,y:y+s*cd.mx*sa+cd.my*ca,a:wa,R:cd.R,mx:s*cd.mx}))}}
function drawBackdrop(T){const c=ctx;c.setTransform(DPR,0,0,DPR,0,0);drawSky(c,WORLDS[0],T*60,0,1,T)}
function fitCanvas(cv2){const r=Math.min(2,devicePixelRatio||1),w=cv2.clientWidth,h=cv2.clientHeight;if(!w)return null;if(cv2.width!==Math.round(w*r)||cv2.height!==Math.round(h*r)){cv2.width=Math.round(w*r);cv2.height=Math.round(h*r)}const c=cv2.getContext('2d');c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);return{c,w,h}}
function drawHome(T){const f=fitCanvas($('homeArt'));if(!f)return;const {c,w,h}=f,cd=carDef(SAVE.car),k=Math.min(1,h/150);
 c.fillStyle='#bfe3a6';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=10)c.lineTo(x,h-22+Math.sin(x*.02+T*2)*8);c.lineTo(w,h);c.fill();
 const x=((T*90)%(w+200))-100,y=h-22+Math.sin(x*.02+T*2)*8,sl=Math.atan(Math.cos(x*.02+T*2)*.16);
 c.save();c.translate(x,y);c.scale(k,k);const car=fakeCar(cd,0,-cd.my-cd.R,sl,T*8);drawCar(c,car,cd,paintOf(cd),SAVE.friend,T*60,null,1);c.restore();
 c.save();c.translate(w-60,h-30);c.scale(.6*k,.6*k);drawSnack(c,0,-20+Math.sin(T*3)*6);c.restore()}
function drawGarage(T){const f=fitCanvas($('garArt'));if(!f)return;const {c,w,h}=f,cd=carDef(SAVE.car);
 c.fillStyle='#d9c2ae';c.fillRect(0,h-24,w,24);const k=Math.min(1.6,h/110);
 c.save();c.translate(w/2,h-24);c.scale(k,k);const car=fakeCar(cd,0,-cd.my-cd.R,0,T*2);drawCar(c,car,cd,paintOf(cd),SAVE.friend,T*60,null,Math.sin(T*3)>0?1:0);c.restore()}
const GUIDE=[
 {t:'앞으로 · 뒤로',x:'▶ 단추(또는 → 키)를 누르면 앞으로,\n◀ 단추(또는 ← 키)를 누르면 뒤로 가요.\n친구 집 앞 "도착" 문까지 가면 성공!'},
 {t:'공중에서 기울이기',x:'점프해서 붕 떴을 때\n▶를 누르면 앞으로, ◀를 누르면 뒤로 몸을 기울여요.\n바퀴로 사뿐히 내려앉아요.'},
 {t:'조심해요',x:'운전하는 친구 머리가 땅에 닿거나\n물에 떨어지면 다시 해요.\n간식 🍪 3개를 모아서 새 차를 사요!'}];
let gp=0;
function openGuide(){gp=0;drawGuide();ov('o-guide',true)}
function drawGuide(){const g=GUIDE[gp];$('gTitle').textContent=g.t;$('gText').textContent=g.x;$('gPrev').style.visibility=gp?'visible':'hidden';$('gNext').textContent=gp===GUIDE.length-1?'알겠어요!':'다음'}
function drawGuideArt(T){const f=fitCanvas($('gArt'));if(!f)return;const {c,w,h}=f,cd=carDef(SAVE.car),p=paintOf(cd);
 c.fillStyle='#bfe3a6';c.fillRect(0,h-26,w,26);
 if(gp===0){const x=w/2+Math.sin(T*1.5)*w*.25;c.save();c.translate(x,h-26);const car=fakeCar(cd,0,-cd.my-cd.R,0,T*6*Math.sign(Math.cos(T*1.5)));drawCar(c,car,cd,p,SAVE.friend,T*60,null,Math.cos(T*1.5)>0?1:0);c.restore();
  c.font='40px sans-serif';c.textAlign='center';c.fillStyle=Math.cos(T*1.5)>0?'#ff7fa8':'#ccc';c.fillText('▶',w-40,50);c.fillStyle=Math.cos(T*1.5)<0?'#7cc8ff':'#ccc';c.fillText('◀',40,50)}
 else if(gp===1){const a=Math.sin(T*2)*.5;c.save();c.translate(w/2,h*.45);const car=fakeCar(cd,0,0,a,T*8);drawCar(c,car,cd,p,SAVE.friend,T*60,null,0);c.restore();
  c.font='40px sans-serif';c.textAlign='center';c.fillStyle=Math.cos(T*2)>0?'#ff7fa8':'#ccc';c.fillText('▶',w-40,50);c.fillStyle=Math.cos(T*2)<0?'#7cc8ff':'#ccc';c.fillText('◀',40,50)}
 else{c.save();c.translate(w*.35,h-26);const car=fakeCar(cd,0,-cd.my-cd.R+10,2.6,0);drawCar(c,car,cd,p,SAVE.friend,T*60,'dead',0);c.restore();star(c,w*.35+Math.cos(T*4)*30,h*.3,9,'#ffd35c');star(c,w*.35-Math.cos(T*4)*30,h*.3+8,8,'#ffd35c');
  c.save();c.translate(w*.72,h*.5);drawSnack(c,0,Math.sin(T*3)*6);drawSnack(c,40,Math.sin(T*3+1)*6);drawSnack(c,-40,Math.sin(T*3+2)*6);c.restore()}}

// ===== 화면 바꾸기 =====
function ov(id,on){$(id).classList.toggle('on',on)}
function show(k){screen=k;for(const id of['o-home','o-map','o-gar'])ov(id,false);ov('o-pause',false);ov('o-clear',false);ov('o-fail',false);
 $('play').classList.toggle('hide',k!=='play');
 if(k==='home'){ov('o-home',true);refreshHome();G=null;musicOn(0)}
 else if(k==='map'){ov('o-map',true);buildMap();G=null}
 else if(k==='gar'){ov('o-gar',true);buildGarage();G=null}
 input.go=input.back=false;setPed()}
function refreshHome(){const n=nextStageIdx(),all=STAGES.every(s=>SAVE.clear[s.id]);
 $('hGoInfo').textContent=all?'모든 스테이지를 깼어요! 기록에 도전해요':`${STAGES[n].id} ${WORLDS[STAGES[n].w].name}`;
 $('hCandy').textContent=`가진 간식 🍪 ${SAVE.candy}개 · 깬 스테이지 ${STAGES.filter(s=>SAVE.clear[s.id]).length}/${STAGES.length}`;
 $('hNote').textContent=resetMsg||'언덕과 출렁다리를 넘어 친구 집까지 붕붕!';
 $('hMus').textContent='음악 '+(OPT.music?'켜짐':'꺼짐');$('hSnd').textContent='효과음 '+(OPT.sound?'켜짐':'꺼짐');
 $('pMus').textContent=$('hMus').textContent;$('pSnd').textContent=$('hSnd').textContent}
let mapW=0;
function buildMap(){const tabs=$('wTabs');tabs.innerHTML='';
 WORLDS.forEach((wd,i)=>{const b=document.createElement('button');b.type='button';b.textContent=wd.name;const open=isUnlocked(i*8);b.disabled=!open;if(i===mapW)b.classList.add('sel');b.onclick=()=>{mapW=i;sfx('tap');buildMap()};tabs.appendChild(b)});
 const wd=WORLDS[mapW];document.documentElement.style.setProperty('--c1',wd.sky[0]);document.documentElement.style.setProperty('--c2',wd.sky[1]);
 const done=STAGES.filter(s=>s.w===mapW&&SAVE.clear[s.id]).length;
 $('wNote').textContent=`${wd.name}: ${done}/8 도착 · 가진 간식 🍪 ${SAVE.candy}개`;
 const g=$('stGrid');g.innerHTML='';const nx=nextStageIdx();
 STAGES.filter(s=>s.w===mapW).forEach(s=>{const b=document.createElement('button');b.type='button';b.className='stb';const r=SAVE.clear[s.id],open=isUnlocked(s.idx);
  b.innerHTML=`${s.id}<small>${r?[0,1,2].map(k=>r.m&(1<<k)?'🍪':'⚪').join(''):open?'새 길!':'🔒'}</small>`;b.disabled=!open;if(s.idx===nx&&!r)b.classList.add('next');
  b.setAttribute('aria-label',`스테이지 ${s.id} ${r?'깸':open?'열림':'잠김'}`);
  b.onclick=()=>{sfx('tap');startStage(s.idx)};g.appendChild(b)})}
function mini(draw){const cv2=document.createElement('canvas');requestAnimationFrame(()=>{const f=fitCanvas(cv2);if(f)draw(f.c,f.w,f.h)});return cv2}
function buildGarage(){$('garCandy').textContent=`가진 간식 🍪 ${SAVE.candy}개 · 스테이지에서 간식을 모아 새 차를 사요`;
 const fl=$('frList');fl.innerHTML='';
 FRIENDS.forEach(id=>{const b=document.createElement('button');b.type='button';b.className='pk'+(SAVE.friend===id?' sel':'');
  b.appendChild(mini((c,w,h)=>{c.translate(w/2-4,h-6);const k=Math.min(.7,h/80);c.scale(k,k);drawFriend(c,id,0,false,null)}));
  b.insertAdjacentHTML('beforeend',`${nameOf(id)}`);b.onclick=()=>{SAVE.friend=id;saveAll();sfx('tap');buildGarage()};fl.appendChild(b)});
 const cl=$('carList');cl.innerHTML='';
 CARS.forEach(cd=>{const own=SAVE.owned.includes(cd.id),b=document.createElement('button');b.type='button';b.className='pk'+(SAVE.car===cd.id?' sel':'');
  b.appendChild(mini((c,w,h)=>{c.translate(w/2,h-2);const k=Math.min(.6,h/100);c.scale(k,k);drawCar(c,fakeCar(cd,0,-cd.my-cd.R,0,0),cd,paintOf(cd),SAVE.friend,0,null,0)}));
  b.insertAdjacentHTML('beforeend',`${cd.name}<small>${own?cd.desc:`🍪 ${cd.cost}개로 사기`}</small>`);
  b.onclick=()=>{if(own){SAVE.car=cd.id;saveAll();sfx('tap');buildGarage()}else if(SAVE.candy>=cd.cost){if(confirm(`간식 ${cd.cost}개로 ${cd.name}를 살까요?`)){SAVE.candy-=cd.cost;SAVE.owned.push(cd.id);SAVE.car=cd.id;saveAll();sfx('buy');buildGarage()}}else{sfx('tap');alert(`간식이 ${cd.cost-SAVE.candy}개 더 필요해요. 스테이지에서 🍪를 모아 봐요!`)}};
  cl.appendChild(b)});
 const pl=$('paintList');pl.innerHTML='';const cd=carDef(SAVE.car),cur=SAVE.paint[cd.id];
 PAINTS.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.style.background=p[0];b.setAttribute('aria-label','색 '+(i+1));if(cur===i||(cur==null&&p[0]===cd.col))b.classList.add('sel');b.onclick=()=>{SAVE.paint[cd.id]=i;saveAll();sfx('tap');buildGarage()};pl.appendChild(b)})}

// ===== 단추·키보드 =====
function setPed(){$('bGo').classList.toggle('on',input.go||input.kGo);$('bBack').classList.toggle('on',input.back||input.kBack)}
function bindPed(el,key){const ids=new Set();
 const dn=e=>{e.preventDefault();ids.add(e.pointerId);try{el.setPointerCapture(e.pointerId)}catch(_){};input[key]=true;ac();setPed()};
 const up=e=>{ids.delete(e.pointerId);if(!ids.size){input[key]=false;setPed()}};
 el.addEventListener('pointerdown',dn);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
 el.addEventListener('contextmenu',e=>e.preventDefault())}
bindPed($('bGo'),'go');bindPed($('bBack'),'back');
const GOK=['ArrowRight','KeyD','ArrowUp','KeyW'],BKK=['ArrowLeft','KeyA','ArrowDown','KeyS'];
addEventListener('keydown',e=>{
 if(screen==='play'&&G){
  if(GOK.includes(e.code)){input.kGo=true;setPed();e.preventDefault();ac()}
  else if(BKK.includes(e.code)){input.kBack=true;setPed();e.preventDefault();ac()}
  else if(e.code==='KeyR'){e.preventDefault();retry()}
  else if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(G.state==='pause')resume();else pause()}
  else if((e.code==='Space'||e.code==='Enter')&&!e.repeat){
   if($('o-fail').classList.contains('on')){e.preventDefault();retry()}
   else if($('o-clear').classList.contains('on')){e.preventDefault();$('cNext').style.display==='none'?show('map'):startStage(G.i+1)}}
 }});
addEventListener('keyup',e=>{if(GOK.includes(e.code))input.kGo=false;if(BKK.includes(e.code))input.kBack=false;setPed()});
addEventListener('blur',()=>{input.go=input.back=input.kGo=input.kBack=false;setPed()});
function pause(){if(!G||G.state!=='play')return;G.prevState=G.state;G.state='pause';refreshHome();ov('o-pause',true);engine(false)}
function resume(){if(!G||G.state!=='pause')return;G.state=G.prevState||'play';ov('o-pause',false);last=performance.now()}
function retry(){if(!G)return;sfx('tap');startStage(G.i)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();musicOff();engine(false)}else if(screen!=='play'||G&&G.state!=='pause')musicOn(G?G.st.w:0)});

$('bPause').onclick=()=>{sfx('tap');pause()};$('bRetry').onclick=retry;
$('pGo').onclick=()=>{sfx('tap');resume()};$('pRe').onclick=retry;$('pMap').onclick=()=>{mapW=G?G.st.w:0;show('map')};
$('cNext').onclick=()=>{sfx('tap');startStage(G.i+1)};$('cAgain').onclick=retry;$('cMap').onclick=()=>{mapW=G.st.w;show('map')};
$('fAgain').onclick=retry;$('fMap').onclick=()=>{mapW=G.st.w;show('map')};
$('hGo').onclick=()=>{ac();sfx('tap');if(!OPT.guided){OPT.guided=true;saveOpt();openGuide();openGuide.after=()=>startStage(nextStageIdx());return}startStage(nextStageIdx())};
$('hMap').onclick=()=>{ac();sfx('tap');mapW=STAGES[nextStageIdx()].w;show('map')};
$('hGar').onclick=()=>{ac();sfx('tap');show('gar')};
$('hHelp').onclick=()=>{ac();sfx('tap');openGuide.after=null;openGuide()};
function togMus(){OPT.music=!OPT.music;saveOpt();if(OPT.music)musicOn(G?G.st.w:0);else musicOff();refreshHome()}
function togSnd(){OPT.sound=!OPT.sound;saveOpt();if(!OPT.sound)engine(false);sfx('tap');refreshHome()}
$('hMus').onclick=togMus;$('pMus').onclick=togMus;$('hSnd').onclick=togSnd;$('pSnd').onclick=togSnd;
$('gPrev').onclick=()=>{if(gp>0){gp--;drawGuide()}};
$('gNext').onclick=()=>{sfx('tap');if(gp<GUIDE.length-1){gp++;drawGuide()}else{ov('o-guide',false);const f=openGuide.after;openGuide.after=null;if(f)f()}};
document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{sfx('tap');document.documentElement.style.removeProperty('--c1');document.documentElement.style.removeProperty('--c2');show('home')});

show('home');
requestAnimationFrame(frame);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
