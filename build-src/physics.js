// ===== 콩콩펫 붕붕카: 물리 (XPBD, 작은 단계 여러 번) =====
// 좌표: 오른쪽 +x, 아래 +y (픽셀 단위). 위로 올라가는 언덕은 y가 작아져요.
const GRAV=1500,SUB=10;
function mkBody(x,y,m,I){return{x,y,a:0,vx:0,vy:0,w:0,px:x,py:y,pa:0,im:m?1/m:0,iI:I?1/I:0}}
const X2=(ax,ay,bx,by)=>ax*by-ay*bx;

// b1의 점(r1)을 +n 쪽으로, b2의 점을 -n 쪽으로 움직여 C만큼 줄여요
function corr(b1,r1x,r1y,b2,r2x,r2y,nx,ny,C,alpha,h){
 const c1=X2(r1x,r1y,nx,ny),c2=b2?X2(r2x,r2y,nx,ny):0;
 const w=b1.im+b1.iI*c1*c1+(b2?b2.im+b2.iI*c2*c2:0)+alpha/(h*h);
 if(w<=0)return 0;const d=C/w;
 b1.x+=nx*d*b1.im;b1.y+=ny*d*b1.im;b1.a+=b1.iI*c1*d;
 if(b2){b2.x-=nx*d*b2.im;b2.y-=ny*d*b2.im;b2.a-=b2.iI*c2*d}
 return d}
// 선분(A,B 사이 u 위치)과 몸(b, 점 r)
function wSeg(s,u){return(1-u)*(1-u)*s.A.im+u*u*s.B.im}
function corrSeg(b,rx,ry,s,u,nx,ny,C){
 const c1=X2(rx,ry,nx,ny),w=b.im+b.iI*c1*c1+wSeg(s,u);if(w<=0)return 0;const d=C/w;
 b.x+=nx*d*b.im;b.y+=ny*d*b.im;b.a+=b.iI*c1*d;
 const A=s.A,B=s.B;A.x-=nx*d*(1-u)*A.im;A.y-=ny*d*(1-u)*A.im;B.x-=nx*d*u*B.im;B.y-=ny*d*u*B.im;
 return d}
function impSeg(b,rx,ry,s,u,nx,ny,P){
 b.vx+=nx*P*b.im;b.vy+=ny*P*b.im;b.w+=b.iI*X2(rx,ry,nx,ny)*P;
 const A=s.A,B=s.B;A.vx-=nx*P*(1-u)*A.im;A.vy-=ny*P*(1-u)*A.im;B.vx-=nx*P*u*B.im;B.vy-=ny*P*u*B.im}
function imp2(b1,r1x,r1y,b2,nx,ny,P){
 b1.vx+=nx*P*b1.im;b1.vy+=ny*P*b1.im;b1.w+=b1.iI*X2(r1x,r1y,nx,ny)*P;
 b2.vx-=nx*P*b2.im;b2.vy-=ny*P*b2.im}

// ===== 자동차 종류 =====
// L: 차체 반 길이, mounts: 바퀴 위치, R: 바퀴 반지름, spd: 최고 바퀴 회전, acc: 가속, mu: 바퀴 마찰
const CARS=[
 {id:'bung',name:'붕붕카',cost:0,desc:'무난하고 튼튼한 첫 차',col:'#ff8fb1',col2:'#ffd1df',L:46,mx:33,my:16,R:19,mc:3.2,mw:.6,spd:32,acc:900,mu:1.25,soft:.0025,trav:9,air:7,shape:0},
 {id:'buggy',name:'통통 버기',cost:30,desc:'바퀴가 커서 울퉁불퉁 길에 강해요',col:'#7cc8ff',col2:'#d3ecff',L:44,mx:34,my:20,R:24,mc:2.6,mw:.55,spd:30,acc:950,mu:1.35,soft:.004,trav:13,air:8,shape:1},
 {id:'truck',name:'영차 트럭',cost:70,desc:'힘이 세서 가파른 언덕도 영차영차',col:'#8fd17a',col2:'#d8f2cc',L:52,mx:36,my:17,R:21,mc:4.4,mw:.8,spd:28,acc:1200,mu:1.5,soft:.002,trav:9,air:6,shape:2},
 {id:'rocket',name:'슝슝 로켓카',cost:120,desc:'제일 빨라요! 대신 잘 뒤집혀요',col:'#c59bff',col2:'#ebdcff',L:48,mx:35,my:14,R:18,mc:2.8,mw:.5,spd:42,acc:1000,mu:1.3,soft:.0022,trav:8,air:9,shape:3}];

// ===== 스테이지 만들기 =====
// 조각: f 평지, h 언덕(봉긋), v 골짜기, s 경사(높이 바꿈), r 곧은 오르막(점프대), b 출렁다리, g 구멍(점프), w 시소, t 계단, k 통나무(턱)
function buildStage(def){
 const W={chains:[],bridges:[],saws:[],dyn:[],dist:[],segS:[],segD:[],grid:new Map(),snackSpots:[],surf:[],logs:[]};
 let x=0,y=0,cur=[[-900,0],[x,y]];
 const pt=(px,py)=>{cur.push([px,py]);x=px;y=py};
 const endChain=()=>{if(cur.length>1)W.chains.push(cur);cur=null};
 const startChain=(px,py)=>{cur=[[px,py]];x=px;y=py};
 const DEEP=700;
 for(const p of def.parts){
  const k=p[0];
  if(k==='f'){pt(x+p[1],y)}
  else if(k==='h'||k==='v'){const L=p[1],H=(k==='h'?1:-1)*Math.min(p[2],L*.2),x0=x,y0=y,n=Math.max(6,Math.round(L/18));for(let i=1;i<=n;i++){const t=i/n;pt(x0+L*t,y0-H*(1-Math.cos(2*Math.PI*t))/2)}}
  else if(k==='s'){const L=p[1],H=Math.sign(p[2])*Math.min(Math.abs(p[2]),L*.42),x0=x,y0=y,n=Math.max(6,Math.round(L/18));for(let i=1;i<=n;i++){const t=i/n;pt(x0+L*t,y0-H*(1-Math.cos(Math.PI*t))/2)}}
  else if(k==='r'){pt(x+p[1],y-p[2])}
  else if(k==='t'){const n=p[1],sh=Math.min(13,p[2]),sw=Math.max(60,p[3]);for(let i=0;i<n;i++){const x0=x,y0=y;for(let j=1;j<=4;j++){const t=j/4;pt(x0+34*t,y0-sh*(1-Math.cos(Math.PI*t))/2)}pt(x0+sw,y0-sh)}}
  else if(k==='k'){const r=p[1],L=r*5,x0=x,y0=y,n=12;W.logs.push({x:x0+L/2,y:y0-r*.55,r});for(let i=1;i<=n;i++){const t=i/n;pt(x0+L*t,y0-r*(1-Math.cos(2*Math.PI*t))/2)}}
  else if(k==='g'||k==='b'){
   const L=p[1],dy=k==='g'?(p[2]||0):0,x0=x,y0=y;
   pt(x0,y0+DEEP);endChain();
   if(k==='b'){
    const n=Math.max(4,Math.round(L/34)),seg=L/n*Math.min(1.04,p[2]||1.02);const pts=[];
    for(let i=0;i<=n;i++){const t=i/n,b=mkBody(x0+L*t,y0+Math.sin(Math.PI*t)*L*.04,i===0||i===n?0:.35,0);pts.push(b);if(b.im)W.dyn.push(b)}
    for(let i=0;i<n;i++){W.dist.push({a:pts[i],b:pts[i+1],L:seg});W.segD.push({A:pts[i],B:pts[i+1],br:1})}
    W.bridges.push({pts});
    W.surf.push({x0,x1:x0+L,y:y0});
   }else W.surf.push({x0,x1:x0+L,y:null});
   startChain(x0+L,y0-dy+DEEP);pt(x0+L,y0-dy);
  }
  else if(k==='w'){
   // 시소: 가운데 기둥에 긴 판. 왼쪽 끝이 땅에 닿아 있어요
   const L=p[1],H=p[2]||46,x0=x,y0=y,half=L/2,px=x0+half+20,py=y0-H;
   const ang=Math.asin(Math.min(.9,(H-6)/half));
   const A=mkBody(px-Math.cos(ang)*half,py+Math.sin(ang)*half,2.2,0),P=mkBody(px,py,0,0),B=mkBody(px+Math.cos(ang)*half,py-Math.sin(ang)*half,.9,0);
   W.dyn.push(A,B);W.dist.push({a:A,b:P,L:half},{a:P,b:B,L:half},{a:A,b:B,L:L});
   W.segD.push({A,B:P},{A:P,B});W.saws.push({A,P,B,H});
   W.surf.push({x0:x0,x1:x0+L+40,y:y0-H});
   pt(x0+L+40,y0);
  }
 }
 W.goalX=x-160;W.endX=x;pt(x+1500,y);
 endChain();
 // 정적 선분 + 칸 나누기
 for(const ch of W.chains){const bs=ch.map(q=>mkBody(q[0],q[1],0,0));for(let i=0;i<bs.length-1;i++){const s={A:bs[i],B:bs[i+1]};W.segS.push(s);
  const lo=Math.floor((Math.min(s.A.x,s.B.x)-40)/128),hi=Math.floor((Math.max(s.A.x,s.B.x)+40)/128);for(let c=lo;c<=hi;c++){if(!W.grid.has(c))W.grid.set(c,[]);W.grid.get(c).push(s)}}}
 let surfMax=-1e9;for(const ch of W.chains)for(let i=0;i<ch.length-1;i++){const q=ch[i],r=ch[i+1];if(Math.abs(r[0]-q[0])>.5){surfMax=Math.max(surfMax,q[1],r[1])}}
 W.waterY=surfMax+170;W.deathY=surfMax+260;
 // 간식 3개
 const fr=def.snacks||[.3,.55,.8];
 W.snacks=fr.map(f=>{const sx=Math.round(W.goalX*f);return{x:sx,y:groundAt(W,sx)-60,got:false}});
 return W}
// x 위치의 땅 높이(가장 위 표면)
function groundAt(W,x){let best=null;
 for(const ch of W.chains)for(let i=0;i<ch.length-1;i++){const a=ch[i],b=ch[i+1];if(b[0]>a[0]&&x>=a[0]&&x<=b[0]){const yy=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);if(best==null||yy<best)best=yy}}
 for(const s of W.surf)if(x>=s.x0&&x<=s.x1){if(s.y!=null){if(best==null||s.y<best)best=s.y}else{const prev=groundAt0(W,s.x0-2);if(best==null)best=prev-15}}
 return best==null?0:best}
function groundAt0(W,x){let best=null;for(const ch of W.chains)for(let i=0;i<ch.length-1;i++){const a=ch[i],b=ch[i+1];if(b[0]>a[0]&&x>=a[0]&&x<=b[0]){const yy=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);if(best==null||yy<best)best=yy}}return best==null?0:best}

// ===== 자동차 만들기 =====
// 차체 위 닿는 점: [x,y,반지름,머리인가]
function makeCar(W,cd,x0){
 const L=cd.L,y0=groundAt0(W,x0)-cd.my-cd.R-2;
 const ch=mkBody(x0,y0,cd.mc,cd.mc*(4*L*L+32*32)/12*1.1);
 const wh=[-1,1].map(s=>{const b=mkBody(x0+s*cd.mx,y0+cd.my,cd.mw,.5*cd.mw*cd.R*cd.R);b.R=cd.R;b.mx=s*cd.mx;b.touch=0;return b});
 const pts=[[-L,-6,6],[L,-6,6],[-L+4,8,6],[L-4,8,6],[L*.55,-16,6],[-L*.7,-18,6],[8,-32,12,1]];
 if(cd.shape===2)pts.push([L-16,-48,5],[6,-48,5]);
 const Mt=cd.mc+2*cd.mw,Iw=.5*cd.mw*cd.R*cd.R;
 return{cd,ch,wh,pts,accW:cd.acc*cd.R*Mt/(2*Iw),thr:0,air:0,head:false,headT:0,upT:0}}

// ===== 한 단계 =====
function stepWorld(W,car,dt){
 const h=dt/SUB,cd=car.cd;
 const bodies=[car.ch,car.wh[0],car.wh[1],...W.dyn];
 car.head=false;
 for(let s=0;s<SUB;s++){
  // 모터
  let anyT=false;
  for(const w of car.wh){
   if(car.thr){const tgt=car.thr*cd.spd,rev=Math.sign(tgt)!==Math.sign(w.w)&&Math.abs(w.w)>1;const a=car.accW*(rev?1.5:1)*h;const dw=Math.max(-a,Math.min(a,tgt-w.w));w.w+=dw}
   else w.w*=1-.6*h;
   if(w.touch>0)anyT=true;
  }
  if(!anyT&&car.thr){car.ch.w-=car.thr*cd.air*h;}
  car.ch.w=Math.max(-6,Math.min(6,car.ch.w));
  for(const b of bodies){if(!b.im)continue;b.px=b.x;b.py=b.y;b.pa=b.a;b.vy+=GRAV*h;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h}
  // 바퀴 연결(서스펜션)
  const ch=car.ch,ca=Math.cos(ch.a),sa=Math.sin(ch.a);
  for(const w of car.wh){
   for(let it=0;it<2;it++){
    const ca=Math.cos(ch.a),sa=Math.sin(ch.a);
    const r1x=w.mx*ca-cd.my*sa,r1y=w.mx*sa+cd.my*ca;
    const dx=w.x-(ch.x+r1x),dy=w.y-(ch.y+r1y);
    const axx=ca,axy=sa,ayx=-sa,ayy=ca;
    corr(ch,r1x,r1y,w,0,0,axx,axy,dx*axx+dy*axy,0,h);
    const dx2=w.x-(ch.x+r1x),dy2=w.y-(ch.y+r1y),sd=dx2*ayx+dy2*ayy;
    if(sd>cd.trav)corr(ch,r1x,r1y,w,0,0,ayx,ayy,sd-cd.trav,0,h);
    else if(sd<-cd.trav)corr(ch,r1x,r1y,w,0,0,ayx,ayy,sd+cd.trav,0,h);
    else if(it===0)corr(ch,r1x,r1y,w,0,0,ayx,ayy,sd,cd.soft,h);
   }
  }
  // 다리·시소 막대
  for(let it=0;it<3;it++)for(const d of W.dist){const a=d.a,b=d.b,dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1e-6;const nx=dx/l,ny=dy/l,C=l-d.L,w=a.im+b.im;if(!w)continue;const k=C/w;a.x+=nx*k*a.im;a.y+=ny*k*a.im;b.x-=nx*k*b.im;b.y-=ny*k*b.im}
  // 닿기
  const cts=[];
  for(const w of car.wh){w.touch=Math.max(0,w.touch-h);collide(W,w,0,0,w.R,cd.mu,cts,h,w)}
  {const c=Math.cos(ch.a),sn=Math.sin(ch.a);
   for(const p of car.pts){const rx=p[0]*c-p[1]*sn,ry=p[0]*sn+p[1]*c;const n0=cts.length;collide(W,ch,rx,ry,p[2],.5,cts,h,null);if(p[3]&&cts.length>n0)car.head=true}}
  for(const b of W.dyn)collide(W,b,0,0,5,.8,cts,h,null,true);
  // 속도
  for(const b of bodies){if(!b.im)continue;b.vx=(b.x-b.px)/h;b.vy=(b.y-b.py)/h;b.w=(b.a-b.pa)/h}
  for(const w of car.wh)w.w=w.w; // 바퀴 회전은 위에서 직접 바뀜
  // 마찰·튀지 않기
  for(const c of cts){const b=c.b,s=c.s,u=c.u;
   const vbx=b.vx-b.w*c.ry,vby=b.vy+b.w*c.rx;
   const vsx=s.A.vx*(1-u)+s.B.vx*u,vsy=s.A.vy*(1-u)+s.B.vy*u;
   const rvx=vbx-vsx,rvy=vby-vsy,vn=rvx*c.nx+rvy*c.ny;
   const tx=rvx-vn*c.nx,ty=rvy-vn*c.ny,vt=Math.hypot(tx,ty);
   if(vt>1e-4){const ux=-tx/vt,uy=-ty/vt;const dv=Math.min(c.mu*.8*c.ln/h,vt);const cr=X2(c.rx,c.ry,ux,uy);const wt=b.im+b.iI*cr*cr+wSeg(s,u);if(wt>0)impSeg(b,c.rx,c.ry,s,u,ux,uy,dv/wt)}
   if(vn<0){const cr=X2(c.rx,c.ry,c.nx,c.ny);const wn=b.im+b.iI*cr*cr+wSeg(s,u);if(wn>0)impSeg(b,c.rx,c.ry,s,u,c.nx,c.ny,-vn/wn)}
  }
  // 서스펜션 흔들림 줄이기
  for(const w of car.wh){const c=Math.cos(ch.a),sn=Math.sin(ch.a);const r1x=w.mx*c-cd.my*sn,r1y=w.mx*sn+cd.my*c;const ayx=-sn,ayy=c;
   const vmx=ch.vx-ch.w*r1y,vmy=ch.vy+ch.w*r1x;const rv=(w.vx-vmx)*ayx+(w.vy-vmy)*ayy;
   const cr=X2(r1x,r1y,ayx,ayy),wt=ch.im+ch.iI*cr*cr+w.im;const P=rv*Math.min(1,14*h)/wt;
   ch.vx+=ayx*P*ch.im;ch.vy+=ayy*P*ch.im;ch.w+=ch.iI*cr*P;w.vx-=ayx*P*w.im;w.vy-=ayy*P*w.im}
  for(const b of W.dyn){b.vx*=1-.8*h;b.vy*=1-.8*h}
 }
}
const NULLB={x:0,y:0,vx:0,vy:0,im:0};
// 둥근 점(b+r, 반지름 rad)을 선분들과 부딪혀요
function collide(W,b,rx,ry,rad,mu,cts,h,wheel,isDyn){
 const Px=b.x+rx,Py=b.y+ry;
 const cand=W.grid.get(Math.floor(Px/128))||[];
 const go=(s)=>{
  if(isDyn&&(s.A===b||s.B===b))return;
  const ax=s.A.x,ay=s.A.y,bx=s.B.x,by=s.B.y;
  if(Px<Math.min(ax,bx)-rad||Px>Math.max(ax,bx)+rad||Py<Math.min(ay,by)-rad||Py>Math.max(ay,by)+rad)return;
  const ex=bx-ax,ey=by-ay,ll=ex*ex+ey*ey;if(ll<1e-6)return;
  const qx0=b.x+rx,qy0=b.y+ry;
  let u=((qx0-ax)*ex+(qy0-ay)*ey)/ll;u=u<0?0:u>1?1:u;
  const qx=ax+ex*u,qy=ay+ey*u;let dx=qx0-qx,dy=qy0-qy,d=Math.hypot(dx,dy);
  const l=Math.sqrt(ll),snx=ey/l,sny=-ex/l; // 선분의 위쪽
  let nx,ny,pen;
  const side=dx*snx+dy*sny;
  if(side<0&&u>0&&u<1&&!s.A.im&&!s.B.im){if(-side>rad*1.2)return;nx=snx;ny=sny;pen=rad-side}
  else{if(d>=rad||d<1e-6)return;nx=dx/d;ny=dy/d;pen=rad-d}
  const cx=rx-nx*rad,cy=ry-ny*rad;
  const ln=corrSeg(b,cx,cy,s,u,nx,ny,pen);
  // 정지 마찰
  const dpbx=(b.x-b.px)-(b.a-b.pa)*cy,dpby=(b.y-b.py)+(b.a-b.pa)*cx;
  const A=s.A,B=s.B,dpsx=A.im?(A.x-A.px)*(1-u)+(B.x-B.px)*u:0,dpsy=A.im||B.im?((A.y-(A.py??A.y))*(1-u)+(B.y-(B.py??B.y))*u):0;
  const sx0=B.im&&!A.im?(B.x-B.px)*u:dpsx;
  const rdx=dpbx-sx0,rdy=dpby-dpsy,rn=rdx*nx+rdy*ny,tdx=rdx-rn*nx,tdy=rdy-rn*ny,td=Math.hypot(tdx,tdy);
  if(td>1e-6){const tx=tdx/td,ty=tdy/td,cr=X2(cx,cy,tx,ty),wt=b.im+b.iI*cr*cr+wSeg(s,u);
   if(wt>0&&td/wt<mu*ln)corrSeg(b,cx,cy,s,u,-tx,-ty,td)}
  cts.push({b,s,u,rx:cx,ry:cy,nx,ny,ln,mu});
  if(wheel)wheel.touch=.12;
 };
 for(const s of cand)go(s);
 for(const s of W.segD)go(s);
}
if(typeof module!=='undefined')module.exports={buildStage,makeCar,stepWorld,CARS,groundAt0,groundAt};
