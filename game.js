'use strict';
/* ===== 雾樱空投 MISTBLOOM DROP — original game ===== */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const dist=(a,b,c,d)=>Math.hypot(c-a,d-b);
let SEED=7;function srnd(){SEED=(SEED*16807)%2147483647;return SEED/2147483647}

/* ---------- data ---------- */
const CLS={ar:'突击步枪',smg:'冲锋枪',dmr:'精确射手',sr:'狙击步枪',sg:'霰弹枪',pt:'手枪'};
const WEAPONS=[
 {id:'ar7',name:'樱刃 AR-7',cls:'ar',ammo:'5.56',dmg:41,rof:11,range:720,spread:2.3,mag:30,reload:2.2,spd:1500,pel:1,desc:'均衡的全自动步枪，后坐柔和，是樱岛上最常见的伙伴。'},
 {id:'k9',name:'灰鸢 K9',cls:'ar',ammo:'7.62',dmg:48,rof:9,range:700,spread:3.1,mag:30,reload:2.4,spd:1450,pel:1,desc:'重弹头，近中距离两三枪即可压制，但枪口上跳明显。'},
 {id:'f2',name:'白霜 F2',cls:'ar',ammo:'5.56',dmg:38,rof:12.5,range:680,spread:2.6,mag:30,reload:2.3,spd:1520,pel:1,desc:'射速最快的步枪，弹道像一串细雪。'},
 {id:'v4',name:'雀羽 V4',cls:'smg',ammo:'9mm',dmg:30,rof:15,range:430,spread:3.4,mag:32,reload:1.8,spd:1300,pel:1,desc:'极轻极快，适合屋内与贴脸。'},
 {id:'m1',name:'纸鸢 M1',cls:'smg',ammo:'9mm',dmg:35,rof:12,range:460,spread:2.8,mag:30,reload:2.0,spd:1320,pel:1,desc:'稳定的冲锋枪，配快扩弹匣手感最好。'},
 {id:'d5',name:'鹤唳 D5',cls:'dmr',ammo:'7.62',dmg:64,rof:4.5,range:1000,spread:1.0,mag:20,reload:2.6,spd:1900,pel:1,desc:'半自动连发，中远距离点射利器。'},
 {id:'s88',name:'孤灯 S88',cls:'sr',ammo:'.300',dmg:118,rof:.95,range:1450,spread:.25,mag:5,reload:3.4,spd:2400,pel:1,desc:'栓动狙击，一枪即可让雾里的人倒下。'},
 {id:'s3',name:'寒汐 S3',cls:'sr',ammo:'7.62',dmg:92,rof:1.3,range:1300,spread:.35,mag:5,reload:3.0,spd:2300,pel:1,desc:'拉栓更快的狙击枪，弹药好找。'},
 {id:'sg12',name:'铁棘 SG-12',cls:'sg',ammo:'12g',dmg:21,rof:1.3,range:270,spread:9,mag:6,reload:3.0,spd:1100,pel:8,desc:'泵动霰弹，近身八颗弹丸同时命中。'},
 {id:'p9',name:'铃 P9',cls:'pt',ammo:'9mm',dmg:30,rof:5,range:380,spread:2.4,mag:15,reload:1.5,spd:1200,pel:1,desc:'小巧的半自动手枪，落地第一把也不慌。'}
];
const WMAP=Object.fromEntries(WEAPONS.map(w=>[w.id,w]));
const ATT={
 muzzle:{label:'枪口',opts:[['无',{}],['消焰器',{spread:.92}],['补偿器',{spread:.84}],['消音器',{spread:.95,quiet:1,range:1.04}]]},
 grip:{label:'握把',opts:[['无',{}],['垂直握把',{spread:.85}],['直角握把',{spread:.9,reload:.94}],['轻型握把',{spread:.9,rof:1.03}]]},
 mag:{label:'弹匣',opts:[['标准',{}],['扩容弹匣',{mag:1.4}],['快速弹匣',{reload:.7}],['快扩弹匣',{mag:1.4,reload:.7}]]},
 scope:{label:'瞄具',opts:[['机械瞄具',{zoom:1}],['红点',{zoom:1,spread:.96}],['全息',{zoom:1,spread:.95}],['2 倍镜',{zoom:1.25}],['4 倍镜',{zoom:1.55}],['8 倍镜',{zoom:1.95}]]},
 stock:{label:'枪托',opts:[['无',{}],['战术枪托',{spread:.9}],['托腮板',{spread:.85,reload:.95}]]}
};
const SLOTS={ar:['muzzle','grip','mag','scope','stock'],smg:['muzzle','grip','mag','scope','stock'],dmr:['muzzle','grip','mag','scope','stock'],sr:['muzzle','mag','scope','stock'],sg:['muzzle','scope'],pt:['muzzle','mag','scope']};
const SCOPE_OK={pt:[0,1,2],sg:[0,1,2],smg:[0,1,2,3,4],ar:[0,1,2,3,4,5],dmr:[0,1,2,3,4,5],sr:[0,1,2,3,4,5]};
const SKINS=[
 {id:'raw',name:'原色',body:'#3b3e44',metal:'#2a2c30',acc:'#8a8f98'},
 {id:'sakura',name:'樱粉',body:'#e9b9c4',metal:'#efe9e6',acc:'#c44a5a'},
 {id:'mist',name:'雾白',body:'#ebe8e3',metal:'#b8b4ae',acc:'#d7a4b0'},
 {id:'onyx',name:'曜黑',body:'#1d1d21',metal:'#121214',acc:'#c44a5a'},
 {id:'gilt',name:'鎏金',body:'#c2a067',metal:'#5b4a2c',acc:'#f3e2b5'},
 {id:'frost',name:'霜蓝',body:'#a9bccb',metal:'#4d5a66',acc:'#eef3f7'}
];
const SKMAP=Object.fromEntries(SKINS.map(s=>[s.id,s]));
const AMMO_N={'5.56':'5.56 毫米','7.62':'7.62 毫米','9mm':'9 毫米','12g':'12 号','.300':'.300 马格南'};

/* ---------- save ---------- */
const SAVE_KEY='wuying_save_v1';
let S=JSON.parse(localStorage.getItem(SAVE_KEY)||'null')||{name:'周迟',lv:72,xp:8600,wins:0,kills:0,matches:0,primary:'ar7',secondary:'p9',kit:{}};
function kitOf(id){if(!S.kit[id])S.kit[id]={muzzle:0,grip:0,mag:0,scope:id==='s88'||id==='s3'?4:(id==='d5'?3:1),stock:0,skin:id==='ar7'?'sakura':'raw'};return S.kit[id]}
function save(){localStorage.setItem(SAVE_KEY,JSON.stringify(S))}
function stats(id,kit){
 const w=WMAP[id];let o={dmg:w.dmg,rof:w.rof,range:w.range,spread:w.spread,mag:w.mag,reload:w.reload,zoom:1,quiet:0};
 kit=kit||{};
 for(const sl of SLOTS[w.cls]){const m=ATT[sl].opts[kit[sl]||0][1];for(const k in m){if(k==='zoom')o.zoom=m.zoom;else if(k==='quiet')o.quiet=1;else o[k]*=m[k]}}
 o.mag=Math.round(o.mag);return o;
}

/* ---------- gun renderer (original designs) ---------- */
function shadeFill(c,y0,y1,base,light){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,mix(base,'#ffffff',light||.35));g.addColorStop(.45,base);g.addColorStop(1,mix(base,'#000000',.45));return g}
function hex(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(a,b,t){const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function P(c,pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath()}
function RR(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
function part(c,path,y0,y1,col,light){path();c.fillStyle=shadeFill(c,y0,y1,col,light);c.fill();c.lineWidth=.7;c.strokeStyle='rgba(0,0,0,.45)';c.stroke()}
function drawGun(c,id,kit,skinId){
 const w=WMAP[id],sk=SKMAP[skinId||kit.skin||'raw'],B=sk.body,M=sk.metal,A=sk.acc,cls=w.cls;
 const k=kit||{};
 c.save();c.lineJoin='round';
 const L={ar:[-100,100],smg:[-82,62],dmr:[-108,112],sr:[-122,128],sg:[-104,96],pt:[-40,40]}[cls];
 const bx=cls==='pt'?32:(cls==='sr'?118:cls==='dmr'?106:cls==='smg'?52:cls==='sg'?90:96);
 // barrel
 const bl=cls==='sr'?14:cls==='dmr'?20:cls==='sg'?12:cls==='pt'?-999:22;
 if(cls!=='pt'){part(c,()=>RR(c,bl,-3,bx-bl,cls==='sg'?6:5,1.5),-3,3,M,.5);}
 // muzzle
 const mz=k.muzzle||0;
 if(cls!=='pt'||mz){const mx=cls==='pt'?30:bx;
  if(mz===1){part(c,()=>RR(c,mx-2,-5,16,10,2),-5,5,M,.5);c.fillStyle='rgba(0,0,0,.55)';for(let i=0;i<3;i++)c.fillRect(mx+2+i*4,-4,1.6,8)}
  else if(mz===2){part(c,()=>RR(c,mx-2,-6,18,12,3),-6,6,M,.4);c.fillStyle='rgba(0,0,0,.5)';for(let i=0;i<4;i++)c.fillRect(mx+1+i*4,-6,1.5,4)}
  else if(mz===3){part(c,()=>RR(c,mx-2,-7,cls==='pt'?30:40,14,6),-7,7,mix(B,'#000',.25),.5);c.strokeStyle=A;c.lineWidth=1;c.beginPath();c.moveTo(mx+4,-7);c.lineTo(mx+4,7);c.stroke()}
  else if(cls!=='pt'){part(c,()=>RR(c,bx-1,-4,6,8,1),-4,4,M,.4)}
 }
 if(cls==='pt'){
  part(c,()=>P(c,[-24,0,22,0,24,6,-2,6,-6,10,-16,10,-20,36,-34,34,-28,6]),0,36,B,.25);
  part(c,()=>RR(c,-34,-13,66,13,2.5),-13,0,M,.55);
  c.fillStyle='rgba(0,0,0,.5)';for(let i=0;i<6;i++)c.fillRect(-28+i*3.2,-11,1.3,8);
  c.fillStyle=A;c.fillRect(-34,-2,66,1.4);
  part(c,()=>P(c,[-6,6,4,6,4,14,-2,16]),6,16,M,.3);
 }else{
  // stock
  if(cls==='smg'&&!(k.stock)){c.strokeStyle=M;c.lineWidth=3;c.beginPath();c.moveTo(-44,-4);c.lineTo(-78,-2);c.lineTo(-80,16);c.lineTo(-46,10);c.stroke()}
  else{const sx=L[0];
   if(cls==='sr')part(c,()=>P(c,[-62,-8,sx+8,-12,sx,-10,sx,24,sx+10,26,-70,14,-80,10,-80,4,-74,6,-62,8]),-12,26,B,.3);
   else part(c,()=>P(c,[-56,-7,sx+10,-9,sx,-8,sx-1,20,sx+8,22,-58,10]),-9,22,B,.3);
   c.fillStyle='rgba(0,0,0,.35)';c.fillRect(sx-1,-8,4,30);
   if(k.stock===2){part(c,()=>RR(c,sx+16,-16,34,8,3),-16,-8,mix(B,'#000',.2),.4)}
   if(k.stock===1){c.fillStyle=A;c.fillRect(sx+14,8,26,2)}
  }
  // receiver
  const rx0=cls==='sr'?-62:cls==='smg'?-46:-56, rx1=cls==='sr'?16:cls==='smg'?26:cls==='sg'?12:22;
  part(c,()=>P(c,[rx0,-11,rx1,-11,rx1+2,-6,rx1+2,9,rx0+24,11,rx0,11]),-11,11,B,.35);
  c.fillStyle='rgba(0,0,0,.4)';c.fillRect(rx0+10,-3,(rx1-rx0)*.45,2.2);
  c.fillStyle=A;c.fillRect(rx0+4,6,(rx1-rx0)-10,1.6);
  // rail
  c.fillStyle=mix(M,'#000',.2);c.fillRect(rx0+6,-14,(rx1-rx0)-6,3);for(let x=rx0+8;x<rx1;x+=4){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x,-14,1.4,3)}
  // handguard
  if(cls==='ar'||cls==='dmr'){const h1=cls==='dmr'?74:68;part(c,()=>RR(c,rx1+1,-8,h1-rx1,15,3),-8,7,mix(B,'#000',.08),.35);
   c.fillStyle='rgba(0,0,0,.45)';for(let x=rx1+7;x<h1-4;x+=8)RR(c,x,-3,5,4,2),c.fill()}
  if(cls==='smg'){part(c,()=>RR(c,rx1,-8,26,13,3),-8,5,mix(B,'#000',.08),.35)}
  if(cls==='sr'){part(c,()=>P(c,[rx1,-6,rx1+60,-5,rx1+64,4,rx1,8]),-6,8,B,.3);
   part(c,()=>RR(c,-14,-17,8,5,2),-17,-12,M,.5);c.strokeStyle=M;c.lineWidth=2.2;c.beginPath();c.moveTo(-10,-12);c.lineTo(-2,-2);c.stroke();c.beginPath();c.arc(-1,-1,3,0,7);c.fillStyle=M;c.fill()}
  if(cls==='sg'){part(c,()=>RR(c,rx1,4,70,8,3),4,12,M,.4);part(c,()=>RR(c,rx1+16,2,30,13,5),2,15,B,.35);c.fillStyle='rgba(0,0,0,.4)';for(let x=rx1+19;x<rx1+44;x+=4)c.fillRect(x,4,1.3,9)}
  // grip
  part(c,()=>P(c,[-36,9,-22,9,-24,38,-36,40,-40,30]),9,40,mix(B,'#000',.15),.25);
  c.fillStyle='rgba(0,0,0,.35)';for(let y=16;y<36;y+=4)c.fillRect(-36,y,10,1);
  // trigger guard
  c.strokeStyle=M;c.lineWidth=1.6;c.beginPath();c.moveTo(-22,11);c.quadraticCurveTo(-12,24,-4,11);c.stroke();
  // mag
  const mg=k.mag||0, ext=(mg===1||mg===3)?1.35:1;
  if(cls==='ar'){part(c,()=>{c.beginPath();c.moveTo(-8,10);c.lineTo(8,10);c.quadraticCurveTo(12,10+26*ext,22,10+40*ext);c.lineTo(8,14+42*ext);c.quadraticCurveTo(-2,10+28*ext,-8,10);c.closePath()},10,10+44*ext,M,.4);if(mg>=2){c.fillStyle=A;c.fillRect(-4,14,10,3)}}
  else if(cls==='smg'||cls==='dmr'){part(c,()=>P(c,[-6,10,6,10,8,10+30*ext,-4,10+30*ext]),10,10+30*ext,M,.4);if(mg>=2){c.fillStyle=A;c.fillRect(-5,14,10,3)}}
  else if(cls==='sr'){part(c,()=>RR(c,-30,9,18,16*ext,2),9,9+16*ext,M,.4)}
  // foregrip
  const gp=k.grip||0;
  if(gp&&cls!=='sg'){const gx=cls==='smg'?rx1+8:rx1+24;
   if(gp===1)part(c,()=>P(c,[gx,7,gx+10,7,gx+9,32,gx+1,32]),7,32,mix(B,'#000',.2),.3);
   if(gp===2)part(c,()=>P(c,[gx-4,7,gx+18,7,gx+6,20,gx-2,18]),7,20,mix(B,'#000',.2),.3);
   if(gp===3)part(c,()=>P(c,[gx,7,gx+8,7,gx+7,22,gx+1,22]),7,22,A,.3);
  }
 }
 // scope
 const sc=k.scope||0, sy=cls==='pt'?-13:-14;
 const sx0=cls==='pt'?-10:cls==='sr'?-50:cls==='smg'?-26:-36;
 if(sc===1){part(c,()=>RR(c,sx0+6,sy-12,18,12,3),sy-12,sy,M,.5);c.fillStyle='#f06b7e';c.beginPath();c.arc(sx0+15,sy-6,1.6,0,7);c.fill()}
 if(sc===2){part(c,()=>RR(c,sx0+2,sy-14,26,14,2),sy-14,sy,M,.5);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;c.strokeRect(sx0+7,sy-11,16,8)}
 if(sc>=3){const len=sc===3?40:sc===4?56:78,rad=sc===3?6:sc===4?7:8;
  part(c,()=>RR(c,sx0+8,sy-3,10,4,1),sy-3,sy+1,M,.3);part(c,()=>RR(c,sx0+len-16,sy-3,10,4,1),sy-3,sy+1,M,.3);
  part(c,()=>RR(c,sx0,sy-rad*2-2,len,rad*2,rad),sy-rad*2-2,sy-2,M,.55);
  part(c,()=>RR(c,sx0+len-6,sy-rad*2-5,14,rad*2+6,4),sy-rad*2-5,sy+1,M,.55);
  part(c,()=>RR(c,sx0-6,sy-rad*2-4,12,rad*2+4,4),sy-rad*2-4,sy,M,.55);
  c.fillStyle=A;c.fillRect(sx0+len*.4,sy-rad*2-2,3,rad*2);
  const lg=c.createLinearGradient(0,sy-rad*2-4,0,sy);lg.addColorStop(0,'#cfe0ff');lg.addColorStop(1,'#5a3b66');c.fillStyle=lg;RR(c,sx0+len+6,sy-rad*2-3,2.5,rad*2+2,1);c.fill();
 }
 if(sc===0&&cls!=='pt'){c.fillStyle=M;c.fillRect(sx0+8,-18,5,5);c.fillRect(bx-10,-9,4,6)}
 c.restore();
}
function gunCanvas(id,kit,skin,W,H){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');const sc=W/(id==='p9'?120:300);c.translate(W/2,H/2);c.scale(sc,sc);drawGun(c,id,kit,skin);return cv}

/* ---------- layout / rotation ---------- */
const app=$('#app');let ROT=false,VW=0,VH=0;
function fit(){const w=innerWidth,h=innerHeight;ROT=h>w;VW=ROT?h:w;VH=ROT?w:h;
 app.style.width=VW+'px';app.style.height=VH+'px';
 app.style.transform=ROT?'rotate(90deg) translateY(-100%)':'none';
 if(G.cv)resizeGame();
}
function toLocal(x,y){return ROT?{x:y,y:innerWidth-x}:{x,y}}
addEventListener('resize',fit);

/* ---------- UI: screens ---------- */
function show(id){$$('.screen').forEach(e=>e.classList.toggle('on',e.id===id))}
let MODE='br';
const MODES={br:{name:'樱岛 · 经典',sub:'60 人 · 跳伞 · 缩圈'},tdm:{name:'雾港 · 团竞',sub:'4v4 · 自带配装 · 先到 30 杀'},range:{name:'靶场 · 试枪',sub:'无限弹药 · 测试配装'}};
function lobbyInit(){
 $('#pname').textContent=S.name;$('#plv').textContent='Lv.'+S.lv;
 $$('.mode').forEach(m=>m.onclick=()=>{MODE=m.dataset.m;$$('.mode').forEach(x=>x.classList.toggle('sel',x===m));$('#startSub').textContent=MODES[MODE].name+' ›'});
 $('#startBtn').onclick=()=>matchmake();
 const nm=$('#nameModal'),ni=$('#nameInput');
 $('#profBtn').onclick=()=>{ni.value=S.name;nm.style.display='flex';setTimeout(()=>ni.focus(),50)};
 $('#nameCancel').onclick=()=>{nm.style.display='none'};
 const okName=()=>{const v=ni.value.trim().slice(0,10);if(v){S.name=v;save();$('#pname').textContent=v;toast&&0}nm.style.display='none'};
 $('#nameOk').onclick=okName;ni.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')okName()});
 $$('.tab').forEach(t=>t.onclick=()=>tab(t.dataset.t));
 $$('[data-go]').forEach(b=>b.onclick=()=>tab(b.dataset.go));
 // activity polaroids
 const pol=$$('.pola canvas');[['ar7','sakura'],['s88','mist'],['v4','onyx']].forEach(([id,sk],i)=>{if(!pol[i])return;const c=pol[i].getContext('2d');c.clearRect(0,0,pol[i].width,pol[i].height);c.translate(pol[i].width/2,pol[i].height/2);c.rotate(-.18);const s=pol[i].width/290;c.scale(s,s);drawGun(c,id,kitOf(id),sk)});
 // ticker
 const msgs=['[樱岛] 旧电厂有人吗，缺一个狙击位','[战队] 今晚九点训练赛，记得上线','[世界] 新皮肤「樱粉」好看到哭','[雾港] 团竞车队来人，萌新友好','[系统] 赛季「樱落」第 3 周任务已刷新'];let mi=0;
 setInterval(()=>{$('#ticker').textContent=msgs[mi++%msgs.length]},3200);$('#ticker').textContent=msgs[0];
 $('#passLv').textContent='Lv.'+Math.floor(S.xp/200);$('#passBar').style.width=(S.xp%10000)/100+'%';$('#passNum').textContent=(S.xp%10000)+'/10000';
 petals($('#petals'));
}
function tab(t){$$('.tab').forEach(x=>x.classList.toggle('on',x.dataset.t===t));
 if(t==='lobby')show('lobby');if(t==='armory'){show('armory');armoryInit()}if(t==='ware'){show('ware');wareInit()}if(t==='season'){show('season');seasonInit()}}

/* armory */
let AR={cls:'ar',id:'ar7',ang:0,drag:null,spin:true,openSlot:null};
function armoryInit(){
 const cats=$('#cats');cats.innerHTML='';Object.entries(CLS).forEach(([k,v])=>{const b=document.createElement('button');b.className='cat'+(k===AR.cls?' on':'');b.textContent=v;b.onclick=()=>{AR.cls=k;AR.id=WEAPONS.find(w=>w.cls===k).id;AR.openSlot=null;armoryInit()};cats.appendChild(b)});
 const list=$('#wlist');list.innerHTML='';WEAPONS.filter(w=>w.cls===AR.cls).forEach(w=>{const d=document.createElement('div');d.className='wcard'+(w.id===AR.id?' on':'');const cv=gunCanvas(w.id,kitOf(w.id),null,260,110);d.appendChild(cv);
  const t=document.createElement('div');t.className='wn';t.innerHTML=`<b>${w.name}</b><span>${AMMO_N[w.ammo]}${S.primary===w.id?' · 主武器':S.secondary===w.id?' · 副武器':''}</span>`;d.appendChild(t);d.onclick=()=>{AR.id=w.id;AR.openSlot=null;armoryInit()};list.appendChild(d)});
 armoryDetail();
}
function armoryDetail(){
 const w=WMAP[AR.id],kit=kitOf(AR.id),st=stats(AR.id,kit),base=stats(AR.id,{});
 $('#wtitle').textContent=w.name;$('#wcls').textContent=CLS[w.cls]+' · '+AMMO_N[w.ammo];$('#wdesc').textContent=w.desc;
 const rows=[['伤害',st.dmg*w.pel/140,base.dmg*w.pel/140,Math.round(st.dmg)+(w.pel>1?'×'+w.pel:'')],['射速',st.rof/16,base.rof/16,st.rof.toFixed(1)+'/s'],['射程',st.range/1450,base.range/1450,Math.round(st.range/10)+'m'],['稳定',1-st.spread/10,1-base.spread/10,(10-st.spread).toFixed(1)],['装填',(4-st.reload)/3.2,(4-base.reload)/3.2,st.reload.toFixed(1)+'s'],['弹容',st.mag/45,base.mag/45,st.mag]];
 $('#wstats').innerHTML=rows.map(r=>`<div class="st"><i>${r[0]}</i><div class="bar"><u style="width:${clamp(r[2],0,1)*100}%"></u><s style="width:${clamp(r[1],0,1)*100}%;" class="${r[1]>r[2]+.005?'up':''}"></s></div><em>${r[3]}</em></div>`).join('');
 const sl=$('#slots');sl.innerHTML='';
 SLOTS[w.cls].forEach(s=>{const b=document.createElement('button');b.className='slot'+(kit[s]?' has':'')+(AR.openSlot===s?' open':'');b.innerHTML=`<i>${ATT[s].label}</i><b>${ATT[s].opts[kit[s]||0][0]}</b>`;b.onclick=()=>{AR.openSlot=AR.openSlot===s?null:s;armoryDetail()};sl.appendChild(b)});
 const op=$('#opts');op.innerHTML='';op.classList.toggle('on',!!AR.openSlot);
 if(AR.openSlot){const s=AR.openSlot;ATT[s].opts.forEach((o,i)=>{if(s==='scope'&&!SCOPE_OK[w.cls].includes(i))return;const b=document.createElement('button');b.className='opt'+((kit[s]||0)===i?' on':'');b.textContent=o[0];b.onclick=()=>{kit[s]=i;save();armoryDetail();refreshListThumb()};op.appendChild(b)})}
 const sk=$('#skins');sk.innerHTML='';SKINS.forEach(s=>{const b=document.createElement('button');b.className='skin'+(kit.skin===s.id?' on':'');b.innerHTML=`<span style="background:linear-gradient(135deg,${s.body},${s.metal})"><em style="background:${s.acc}"></em></span><i>${s.name}</i>`;b.onclick=()=>{kit.skin=s.id;save();armoryDetail();refreshListThumb()};sk.appendChild(b)});
 $('#equipP').classList.toggle('on',S.primary===AR.id);$('#equipS').classList.toggle('on',S.secondary===AR.id);
 $('#equipP').onclick=()=>{S.primary=AR.id;if(S.secondary===AR.id)S.secondary='p9'===AR.id?'ar7':'p9';save();armoryInit()};
 $('#equipS').onclick=()=>{S.secondary=AR.id;if(S.primary===AR.id)S.primary='ar7'===AR.id?'k9':'ar7';save();armoryInit()};
 makeGunTex();
}
function refreshListThumb(){const cards=$$('#wlist .wcard');WEAPONS.filter(w=>w.cls===AR.cls).forEach((w,i)=>{if(!cards[i])return;const old=cards[i].querySelector('canvas');old.replaceWith(gunCanvas(w.id,kitOf(w.id),null,260,110))})}
let gunTex=null,gunDark=null;
function makeGunTex(){gunTex=gunCanvas(AR.id,kitOf(AR.id),null,1200,520);gunDark=document.createElement('canvas');gunDark.width=1200;gunDark.height=520;const c=gunDark.getContext('2d');c.drawImage(gunTex,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(20,16,20,.62)';c.fillRect(0,0,1200,520)}
function armoryLoop(t){
 requestAnimationFrame(armoryLoop);
 if(!$('#armory').classList.contains('on')||!gunTex)return;
 const cv=$('#preview'),r=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 const W=Math.round((ROT?r.height:r.width)*dpr),H=Math.round((ROT?r.width:r.height)*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
 if(AR.spin&&!AR.drag)AR.ang+=.008;
 const a=AR.ang,ca=Math.cos(a),sa=Math.sin(a);
 // pedestal glow
 const g=c.createRadialGradient(W/2,H*.78,10,W/2,H*.78,W*.42);g.addColorStop(0,'rgba(255,220,230,.55)');g.addColorStop(1,'rgba(255,220,230,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.save();c.translate(W/2,H*.78);c.scale(1,.18);c.beginPath();c.arc(0,0,W*.3,0,7);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=6;c.stroke();c.beginPath();c.arc(0,0,W*.22,0,7);c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=3;c.stroke();c.restore();
 const gw=Math.min(W*.92,H*2.1),gh=gw*520/1200,bob=Math.sin(t/900)*H*.012;
 c.save();c.translate(W/2,H*.46+bob);
 // shadow
 c.save();c.translate(0,H*.3);c.scale(Math.abs(ca)*.9+.1,.06);c.beginPath();c.arc(0,0,gw*.42,0,7);c.fillStyle='rgba(60,30,40,.18)';c.fill();c.restore();
 const th=gw*.022*sa;
 for(let i=6;i>=1;i--){c.save();c.translate(th*i/6,0);c.scale(ca,1);c.drawImage(gunDark,-gw/2,-gh/2,gw,gh);c.restore()}
 c.save();c.scale(ca,1);c.drawImage(ca<0?gunDark:gunTex,-gw/2,-gh/2,gw,gh);if(ca<0){c.globalAlpha=.55;c.drawImage(gunTex,-gw/2,-gh/2,gw,gh)}c.restore();
 // sweep highlight
 const hx=((t/14)%(gw*2.4))-gw*1.2;c.globalCompositeOperation='lighter';const hg=c.createLinearGradient(hx-60,0,hx+60,0);hg.addColorStop(0,'rgba(255,255,255,0)');hg.addColorStop(.5,'rgba(255,240,245,.10)');hg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=hg;c.fillRect(-gw/2,-gh/2,gw,gh);
 c.restore();
}
function armoryDrag(){const cv=$('#preview');
 cv.addEventListener('pointerdown',e=>{AR.drag={x:toLocal(e.clientX,e.clientY).x,a:AR.ang};AR.spin=false;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!AR.drag)return;AR.ang=AR.drag.a+(toLocal(e.clientX,e.clientY).x-AR.drag.x)*.012});
 const up=()=>{AR.drag=null;setTimeout(()=>AR.spin=true,2500)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
}
function wareInit(){const g=$('#wareGrid');g.innerHTML='';WEAPONS.forEach(w=>{SKINS.slice(1).forEach(s=>{if(Math.random()<.5&&s.id!=='sakura')return;const d=document.createElement('div');d.className='witem';d.appendChild(gunCanvas(w.id,kitOf(w.id),s.id,220,96));d.insertAdjacentHTML('beforeend',`<b>${w.name}</b><i>${s.name}</i>`);g.appendChild(d)})});
 $('#wareStat').textContent=`对局 ${S.matches} · 夺冠 ${S.wins} · 淘汰 ${S.kills}`}
function seasonInit(){const lv=Math.floor(S.xp/200);$('#seasonLv').textContent='Lv.'+lv;const r=$('#rewards');r.innerHTML='';
 const rw=['樱粉 · 樱刃 AR-7','头像框「落樱」','雾白 · 孤灯 S88','降落伞「纸鸢」','鎏金 · 铁棘 SG-12','曜黑 · 雀羽 V4','空投烟「粉雾」','霜蓝 · 鹤唳 D5','称号「雾里看花」','载具涂装「樱夜」'];
 rw.forEach((t,i)=>{const n=(i+1)*5;r.insertAdjacentHTML('beforeend',`<div class="rw ${lv>=n?'got':''}"><em>Lv.${n}</em><b>${t}</b><i>${lv>=n?'已领取':'未解锁'}</i></div>`)})}

/* petals overlay (lobby) */
function petals(cv){const c=cv.getContext('2d');let P=[];function rs(){cv.width=VW;cv.height=VH}rs();addEventListener('resize',()=>setTimeout(rs,50));
 for(let i=0;i<26;i++)P.push({x:Math.random()*VW,y:Math.random()*VH,s:rnd(4,9),vx:rnd(.2,.7),vy:rnd(.3,.9),a:rnd(0,6),va:rnd(-.03,.03)});
 (function lp(){requestAnimationFrame(lp);if(!$('#lobby').classList.contains('on')&&!$('#armory').classList.contains('on'))return;c.clearRect(0,0,cv.width,cv.height);
  for(const p of P){p.x+=p.vx;p.y+=p.vy;p.a+=p.va;if(p.y>cv.height+10||p.x>cv.width+10){p.x=rnd(-50,cv.width*.7);p.y=-10}
   c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,.6+.4*Math.sin(p.a*2));c.fillStyle='rgba(248,200,212,.85)';c.beginPath();c.moveTo(0,-p.s);c.quadraticCurveTo(p.s,-p.s*.2,0,p.s);c.quadraticCurveTo(-p.s,-p.s*.2,0,-p.s);c.fill();c.restore()}})()}

/* matchmaking */
function matchmake(){show('match');$('#mmMode').textContent=MODES[MODE].name;let s=0;$('#mmTime').textContent='00:00';
 const iv=setInterval(()=>{s++;$('#mmTime').textContent='00:'+String(s).padStart(2,'0');if(s>=(MODE==='range'?1:3)){clearInterval(iv);startMatch(MODE)}},700);
 $('#mmCancel').onclick=()=>{clearInterval(iv);show('lobby')}}

/* ================= GAME ================= */
const G={};
const NAMES=['晚樱','白鹭','纸鸢','雾川','灯塔守','小满','初雪','汐','柚子','长夜','空山','鹿野','落英','听雨','南风','阿蔓','栖迟','归鸟','月见','青梅','风铃','知更','朝颜','芒种','惊蛰','葵','寒露','浮生','星野','檐下','花见','秋水','七月','蝉衣','流萤','杏子','阿柒','海盐','烟火','望舒','未眠','清和','暮色','岁岁','衔蝉','木樨','栀子','沉舟','一叶','山茶','拾光','雨眠','若鱼','苏打','晴川','鸢尾','白榆','半夏','初见'];
function genWorld(mode){
 SEED=mode==='tdm'?99:Math.floor(Math.random()*1e6)+1;
 const W=mode==='br'?3600:mode==='tdm'?1500:1400;G.W=W;
 G.rects=[];G.circs=[];G.trees=[];G.loot=[];G.places=[];G.water=[];G.roads=[];G.fields=[];
 const addB=(x,y,w,h,kind)=>{G.rects.push({x,y,w,h,kind:kind||'house',roof:['#d9cfcc','#c9bdbd','#bfc5cb','#d6c8bf','#b8aeb3'][Math.floor(srnd()*5)],h3:rnd(.6,1)})};
 if(mode==='br'){
  G.water.push({x:W*.18,y:W*.72,r:260},{x:W*.82,y:W*.22,r:200});
  G.fields.push({x:W*.6,y:W*.62,r:380},{x:W*.3,y:W*.32,r:300},{x:W*.75,y:W*.8,r:260});
  const towns=[['樱町',.30,.55],['旧电厂',.22,.2],['雾港',.78,.5],['白鹭站',.52,.3],['摩天轮园',.55,.78],['灯塔岬',.86,.85],['纸鸢村',.12,.88],['钟楼',.5,.52]];
  for(const[n,fx,fy]of towns){const cx=fx*W,cy=fy*W;G.places.push({n,x:cx,y:cy});
   if(n==='旧电厂'){G.circs.push({x:cx-120,y:cy,r:95,kind:'tower'},{x:cx+110,y:cy-40,r:105,kind:'tower'},{x:cx+20,y:cy+170,r:80,kind:'tower'});addB(cx-260,cy+110,160,90,'ware');addB(cx+210,cy+120,150,110,'ware');}
   else if(n==='摩天轮园'){G.circs.push({x:cx,y:cy,r:60,kind:'wheel'});}
   else if(n==='灯塔岬'){G.circs.push({x:cx,y:cy,r:34,kind:'light'})}
   const nb=n==='旧电厂'?2:n==='钟楼'?5:Math.floor(srnd()*4)+5;
   for(let i=0;i<nb;i++){const a=srnd()*6.28,d=rnd(80,300);const w=rnd(70,140),h=rnd(60,120);const x=cx+Math.cos(a)*d-w/2,y=cy+Math.sin(a)*d-h/2;if(G.rects.some(r=>x<r.x+r.w+30&&x+w+30>r.x&&y<r.y+r.h+30&&y+h+30>r.y))continue;if(G.circs.some(c=>dist(c.x,c.y,x+w/2,y+h/2)<c.r+90))continue;addB(x,y,w,h)}
   if(n==='钟楼')G.circs.push({x:cx,y:cy,r:30,kind:'clock'});
  }
  for(let i=0;i<7;i++){const a=G.places[i],b=G.places[(i+3)%G.places.length];G.roads.push([a.x,a.y,b.x,b.y])}
  for(let i=0;i<260;i++){const x=rnd(60,W-60),y=rnd(60,W-60);if(G.rects.some(r=>x>r.x-30&&x<r.x+r.w+30&&y>r.y-30&&y<r.y+r.h+30))continue;if(G.circs.some(c=>dist(c.x,c.y,x,y)<c.r+30))continue;if(G.water.some(c=>dist(c.x,c.y,x,y)<c.r+20))continue;G.trees.push({x,y,r:rnd(14,22),sak:Math.random()<.38})}
  for(let i=0;i<30;i++){G.rects.push({x:rnd(100,W-100),y:rnd(100,W-100),w:rnd(30,60),h:14,kind:'wall'});G.rects.push({x:rnd(100,W-100),y:rnd(100,W-100),w:26,h:26,kind:'crate'})}
 }else{
  const cx=W/2,cy=W/2;G.places.push({n:mode==='tdm'?'雾港':'靶场',x:cx,y:cy});
  if(mode==='tdm'){const L=[[300,300,150,110],[1050,300,150,110],[300,1090,150,110],[1050,1090,150,110],[640,640,220,220],[640,250,200,70],[640,1180,200,70],[230,660,80,180],[1190,660,80,180]];L.forEach(b=>addB(...b));
   for(let i=0;i<14;i++)G.rects.push({x:rnd(150,W-150),y:rnd(150,W-150),w:26,h:26,kind:'crate'});
   for(let i=0;i<30;i++){const x=rnd(60,W-60),y=rnd(60,W-60);if(G.rects.some(r=>x>r.x-30&&x<r.x+r.w+30&&y>r.y-30&&y<r.y+r.h+30))continue;G.trees.push({x,y,r:rnd(14,20),sak:Math.random()<.5})}
  }else{addB(200,200,140,90,'ware');for(let i=0;i<6;i++)G.rects.push({x:420+i*120,y:1000,w:60,h:14,kind:'wall'});for(let i=0;i<10;i++){const x=rnd(100,W-100),y=rnd(100,W-100);if(dist(x,y,cx,cy)<200)continue;G.trees.push({x,y,r:18,sak:true})}}
 }
 // walls collide only for rects
 // loot
 if(mode==='br'){for(const r of G.rects){if(r.kind!=='house'&&r.kind!=='ware')continue;const n=r.kind==='ware'?4:2;for(let i=0;i<n;i++){const side=Math.floor(srnd()*4);let x=r.x+srnd()*r.w,y=r.y+srnd()*r.h;if(side===0)y=r.y-22;if(side===1)y=r.y+r.h+22;if(side===2)x=r.x-22;if(side===3)x=r.x+r.w+22;spawnLoot(x,y)}}
  for(let i=0;i<60;i++)spawnLoot(rnd(100,W-100),rnd(100,W-100));}
}
function spawnLoot(x,y,forced){if(collides(x,y,10))return;const p=Math.random();let it;
 if(forced)it=forced;else if(p<.30){const w=WEAPONS[Math.floor(Math.random()*WEAPONS.length)];it={k:'gun',id:w.id}}
 else if(p<.55){const a=['5.56','7.62','9mm','12g','.300'][Math.floor(Math.random()*5)];it={k:'ammo',a,n:a==='.300'?10:a==='12g'?12:30}}
 else if(p<.68)it={k:'armor',lv:Math.random()<.6?1:Math.random()<.75?2:3}
 else if(p<.78)it={k:'helm',lv:Math.random()<.6?1:Math.random()<.75?2:3}
 else if(p<.9)it={k:'band',n:3};else it={k:'med',n:1};
 it.x=x;it.y=y;G.loot.push(it)}
function collides(x,y,r){for(const b of G.rects)if(x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h)return true;for(const c of G.circs)if(dist(x,y,c.x,c.y)<c.r+r)return true;for(const t of G.trees)if(dist(x,y,t.x,t.y)<t.r*.55+r)return true;return false}
function pushOut(e){const r=e.r;
 for(const b of G.rects){const nx=clamp(e.x,b.x,b.x+b.w),ny=clamp(e.y,b.y,b.y+b.h);const dx=e.x-nx,dy=e.y-ny,d=Math.hypot(dx,dy);if(d<r){if(d>0){e.x=nx+dx/d*r;e.y=ny+dy/d*r}else{e.y=b.y-r}}}
 for(const c of [...G.circs,...G.trees]){const rr=(c.kind?c.r:c.r*.55)+r,d=dist(c.x,c.y,e.x,e.y);if(d<rr&&d>0){e.x=c.x+(e.x-c.x)/d*rr;e.y=c.y+(e.y-c.y)/d*rr}}
 e.x=clamp(e.x,r,G.W-r);e.y=clamp(e.y,r,G.W-r)}
function blockedPt(x,y){for(const b of G.rects)if(b.kind!=='wall'||true)if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)return true;for(const c of G.circs)if(dist(x,y,c.x,c.y)<c.r)return true;for(const t of G.trees)if(dist(x,y,t.x,t.y)<t.r*.5)return true;return false}
function los(a,b){const d=dist(a.x,a.y,b.x,b.y),n=Math.ceil(d/24);for(let i=1;i<n;i++){const t=i/n;if(blockedPt(lerp(a.x,b.x,t),lerp(a.y,b.y,t)))return false}return true}

function mkGun(id,own){const kit=own?kitOf(id):{muzzle:Math.floor(Math.random()*2),grip:0,mag:0,scope:WMAP[id].cls==='sr'?4:1,stock:0,skin:'raw'};const st=stats(id,kit);return{id,kit,st,inMag:st.mag,cd:0}}
function mkEnt(x,y,name,bot,team){return{x,y,r:14,hp:100,armor:0,helm:0,ang:0,guns:[null,null],cur:0,ammo:{'5.56':0,'7.62':0,'9mm':0,'12g':0,'.300':0},band:0,med:0,name,bot,team:team||0,alive:true,kills:0,reload:0,heal:0,vx:0,vy:0,state:'air',alt:1,ai:{t:0,tx:x,ty:y,target:null,aimErr:rnd(.06,.16),react:rnd(.25,.6),lt:0},hitFlash:0,lastHit:0}}

function startMatch(mode){
 G.mode=mode;show('game');fit();genWorld(mode);prerender();
 G.ents=[];G.bullets=[];G.fx=[];G.feed=[];G.t=0;G.over=false;G.dmgInd=[];G.score=[0,0];
 const me=mkEnt(G.W/2,G.W/2,S.name,false,1);G.me=me;G.ents.push(me);
 if(mode==='br'){
  const y0=rnd(.25,.75)*G.W,ang=rnd(-.3,.3);G.plane={x:-200,y:y0,vx:Math.cos(ang)*330,vy:Math.sin(ang)*330,on:true};
  me.state='plane';
  for(let i=0;i<59;i++){const b=mkEnt(0,0,NAMES[i%NAMES.length],true,100+i);b.state='plane';b.jumpAt=rnd(1.5,11);b.jumpOff=[rnd(-400,400),rnd(-400,400)];G.ents.push(b)}
  G.zone={x:G.W/2,y:G.W/2,r:G.W*.72,nx:0,ny:0,nr:0,phase:-1,timer:45,shrinking:false,from:null};nextZone(true);
 }else if(mode==='tdm'){
  me.state='ground';giveLoadout(me);me.x=200;me.y=G.W/2;
  for(let i=0;i<7;i++){const team=i<3?1:2;const b=mkEnt(team===1?200:G.W-200,G.W/2+rnd(-200,200),NAMES[(i*7)%NAMES.length],true,team);b.state='ground';const ids=['ar7','k9','f2','v4','m1','d5','sg12'];b.guns[0]=mkGun(ids[i%ids.length]);b.guns[1]=mkGun('p9');for(const k in b.ammo)b.ammo[k]=999;b.armor=2;b.helm=2;G.ents.push(b)}
  G.zone=null;G.timeLeft=180;
 }else{
  me.state='ground';giveLoadout(me);for(const k in me.ammo)me.ammo[k]=9999;me.x=G.W/2;me.y=G.W/2+200;
  G.targets=[];for(let i=0;i<7;i++)G.targets.push({x:250+i*150,y:420+(i%2)*110,hp:100,t:0,r:16});G.zone=null;G.dps={sum:0,t0:0,hits:0,shots:0};
 }
 G.cam={x:me.x,y:me.y,z:1};G.last=performance.now();
 hudSetup();if(!G.loopOn){G.loopOn=true;requestAnimationFrame(loop)}
 toast(mode==='br'?'樱岛上空 · 点击「跳伞」离开机舱':mode==='tdm'?'雾港团竞 · 先拿到 30 次淘汰的队伍获胜':'靶场 · 随便打，弹药无限');
}
function giveLoadout(e){e.guns[0]=mkGun(S.primary,true);e.guns[1]=mkGun(S.secondary,true);e.cur=0;for(const g of e.guns)e.ammo[WMAP[g.id].ammo]+=g.st.mag*4;e.armor=2;e.helm=2;e.band=5;e.med=1}
function nextZone(first){const z=G.zone;z.phase++;const fr=[.72,.46,.28,.16,.08,.03,0][z.phase]||0;const nr=G.W*fr*(first?.62:1);
 if(first){z.r=G.W*.72;}
 const maxOff=Math.max(0,z.r-nr);const a=rnd(0,6.28),d=rnd(0,maxOff*.9);z.nx=clamp(z.x+Math.cos(a)*d,nr,G.W-nr);z.ny=clamp(z.y+Math.sin(a)*d,nr,G.W-nr);z.nr=nr;z.timer=first?70:Math.max(25,50-z.phase*6);z.shrinking=false;z.dps=[1,2,4,7,10,14,18][z.phase]||20}
function resizeGame(){const dpr=Math.min(devicePixelRatio||1,2);G.dpr=dpr;G.cv.width=VW*dpr;G.cv.height=VH*dpr;G.cv.style.width=VW+'px';G.cv.style.height=VH+'px';G.mm.width=150*dpr;G.mm.height=150*dpr}

/* prerender ground */
function prerender(){const sc=G.mode==='br'?.42:.8;G.gsc=sc;const W=G.W;const cv=document.createElement('canvas');cv.width=W*sc;cv.height=W*sc;const c=cv.getContext('2d');c.scale(sc,sc);
 const g=c.createLinearGradient(0,0,W,W);g.addColorStop(0,'#b7b4ad');g.addColorStop(.5,'#aeb0a6');g.addColorStop(1,'#b9b0ae');c.fillStyle=g;c.fillRect(0,0,W,W);
 for(let i=0;i<W*W/9000;i++){const x=Math.random()*W,y=Math.random()*W,r=rnd(20,90);c.fillStyle=Math.random()<.5?'rgba(150,160,140,.10)':'rgba(205,190,190,.10)';c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 for(const f of G.fields){c.save();c.translate(f.x,f.y);c.rotate(.4);c.fillStyle='rgba(190,175,150,.35)';c.fillRect(-f.r,-f.r*.6,f.r*2,f.r*1.2);c.strokeStyle='rgba(150,135,115,.25)';c.lineWidth=3;for(let x=-f.r;x<f.r;x+=22){c.beginPath();c.moveTo(x,-f.r*.6);c.lineTo(x,f.r*.6);c.stroke()}c.restore()}
 for(const r of G.roads){c.strokeStyle='rgba(120,112,112,.55)';c.lineWidth=46;c.lineCap='round';c.beginPath();c.moveTo(r[0],r[1]);c.quadraticCurveTo((r[0]+r[2])/2+200,(r[1]+r[3])/2-150,r[2],r[3]);c.stroke();c.strokeStyle='rgba(235,228,225,.35)';c.lineWidth=2;c.setLineDash([24,26]);c.stroke();c.setLineDash([])}
 for(const w of G.water){const wg=c.createRadialGradient(w.x,w.y,10,w.x,w.y,w.r);wg.addColorStop(0,'#8fa2b2');wg.addColorStop(1,'#a8b6c0');c.fillStyle='rgba(200,195,190,.8)';c.beginPath();c.arc(w.x,w.y,w.r+18,0,7);c.fill();c.fillStyle=wg;c.beginPath();c.arc(w.x,w.y,w.r,0,7);c.fill()}
 for(const p of G.places){c.fillStyle='rgba(210,200,198,.45)';c.beginPath();c.arc(p.x,p.y,340,0,7);c.fill()}
 if(G.mode==='range'){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;for(let i=0;i<7;i++){c.beginPath();c.moveTo(250+i*150,560);c.lineTo(250+i*150,W/2+120);c.stroke()}c.fillStyle='rgba(255,255,255,.4)';c.font='bold 40px sans-serif';[100,200,300,400].forEach((d,i)=>c.fillText(d/10+'0 m',40,1250-i*220))}
 G.ground=cv;
 const mm=document.createElement('canvas');mm.width=300;mm.height=300;const m=mm.getContext('2d');m.drawImage(cv,0,0,300,300);const k=300/W;m.fillStyle='rgba(90,80,85,.7)';for(const r of G.rects)if(r.kind!=='wall'&&r.kind!=='crate')m.fillRect(r.x*k,r.y*k,Math.max(2,r.w*k),Math.max(2,r.h*k));for(const cc of G.circs){m.beginPath();m.arc(cc.x*k,cc.y*k,cc.r*k,0,7);m.fill()}
 m.fillStyle='rgba(255,255,255,.9)';m.font='bold 11px sans-serif';m.textAlign='center';if(G.mode==='br')for(const p of G.places)m.fillText(p.n,p.x*k,p.y*k-6);G.mmBase=mm;
}

/* ---------- input ---------- */
const IN={mx:0,my:0,ax:0,ay:0,fire:false,aimOn:false,keys:{},mouse:null,lt:null,rt:null};
function hudSetup(){
 G.cv=$('#cv');G.ctx=G.cv.getContext('2d');G.mm=$('#mm');resizeGame();
 const cv=G.cv;
 cv.onpointerdown=e=>{e.preventDefault();const p=toLocal(e.clientX,e.clientY);
  if(e.pointerType==='mouse'){IN.mouse={x:p.x,y:p.y};IN.fire=true;return}
  if(p.x<VW*.45){if(!IN.lt)IN.lt={id:e.pointerId,ox:p.x,oy:p.y,x:p.x,y:p.y}}else{if(!IN.rt)IN.rt={id:e.pointerId,ox:p.x,oy:p.y,x:p.x,y:p.y}}};
 cv.onpointermove=e=>{const p=toLocal(e.clientX,e.clientY);if(e.pointerType==='mouse'){IN.mouse={x:p.x,y:p.y};return}
  if(IN.lt&&IN.lt.id===e.pointerId){IN.lt.x=p.x;IN.lt.y=p.y}if(IN.rt&&IN.rt.id===e.pointerId){IN.rt.x=p.x;IN.rt.y=p.y}};
 const up=e=>{if(e.pointerType==='mouse'){IN.fire=false;return}if(IN.lt&&IN.lt.id===e.pointerId)IN.lt=null;if(IN.rt&&IN.rt.id===e.pointerId)IN.rt=null};
 cv.onpointerup=up;cv.onpointercancel=up;cv.onpointerleave=e=>{if(e.pointerType==='mouse')IN.fire=false};
 $('#bJump').onclick=()=>jump(G.me);$('#bReload').onclick=()=>startReload(G.me);$('#bSwap').onclick=()=>swap(G.me);
 $('#bHeal').onclick=()=>heal(G.me);$('#bPick').onclick=()=>pickNear(G.me,true);$('#bExit').onclick=()=>{if(confirm('确定离开对局？'))endMatch(false,true)};
 $('#bAgain').onclick=()=>{$('#result').classList.remove('on');matchmake()};$('#bLobby').onclick=()=>{$('#result').classList.remove('on');G.over=true;show('lobby');tab('lobby')};
}
addEventListener('keydown',e=>{IN.keys[e.key.toLowerCase()]=true;if(!G.me||!$('#game').classList.contains('on'))return;const k=e.key.toLowerCase();if(k==='r')startReload(G.me);if(k==='1'){G.me.cur=0}if(k==='2'){G.me.cur=1}if(k==='q')swap(G.me);if(k==='f')pickNear(G.me,true);if(k==='h')heal(G.me);if(k===' ')jump(G.me)});
addEventListener('keyup',e=>{IN.keys[e.key.toLowerCase()]=false});

/* ---------- actions ---------- */
function jump(e){if(e.state!=='plane')return;e.state='air';e.alt=1;e.x=G.plane.x;e.y=G.plane.y;if(e===G.me){$('#bJump').classList.remove('on');toast('开伞高度 · 拖动摇杆选择落点')}}
function curGun(e){return e.guns[e.cur]||e.guns[1-e.cur]}
function startReload(e){const g=e.guns[e.cur];if(!g||e.reload>0)return;const a=WMAP[g.id].ammo;if(g.inMag>=g.st.mag||e.ammo[a]<=0)return;e.reload=g.st.reload}
function swap(e){if(e.guns[1-e.cur]){e.cur=1-e.cur;e.reload=0}}
function heal(e){if(e.heal>0||e.hp>=100)return;if(e.med>0&&e.hp<75){e.heal=6;e.healKind='med'}else if(e.band>0&&e.hp<75){e.heal=3;e.healKind='band'}else if(e.med>0){e.heal=6;e.healKind='med'}else return}
function pickNear(e,manual){let best=null,bd=46;for(const it of G.loot){const d=dist(e.x,e.y,it.x,it.y);if(d<bd){bd=d;best=it}}if(!best)return false;
 const take=()=>{G.loot.splice(G.loot.indexOf(best),1)};
 if(best.k==='gun'){const empty=e.guns.findIndex(g=>!g);if(empty>=0){e.guns[empty]=mkGun(best.id,!e.bot&&!!S.kit[best.id]);if(!e.guns[e.cur])e.cur=empty;take();if(!e.bot)toast('拾取 '+WMAP[best.id].name+(S.kit[best.id]?' · 已套用你的配装':''));return true}
  if(manual){const old=e.guns[e.cur];e.guns[e.cur]=mkGun(best.id,!e.bot&&!!S.kit[best.id]);take();spawnLoot(e.x+20,e.y+20,{k:'gun',id:old.id});return true}return false}
 if(best.k==='ammo'){e.ammo[best.a]+=best.n;take();if(!e.bot)toast(AMMO_N[best.a]+' ×'+best.n);return true}
 if(best.k==='armor'){if(best.lv>e.armor){e.armor=best.lv;take();if(!e.bot)toast('防弹衣 Lv.'+best.lv)}return true}
 if(best.k==='helm'){if(best.lv>e.helm){e.helm=best.lv;take();if(!e.bot)toast('头盔 Lv.'+best.lv)}return true}
 if(best.k==='band'){e.band+=best.n;take();if(!e.bot)toast('绷带 ×'+best.n);return true}
 if(best.k==='med'){e.med+=best.n;take();if(!e.bot)toast('急救包');return true}
}
function fire(e,dt){const g=e.guns[e.cur];if(!g||e.reload>0||e.heal>0)return;if(g.cd>0)return;
 if(g.inMag<=0){startReload(e);return}
 const w=WMAP[g.id],st=g.st;g.cd=1/st.rof;g.inMag--;if(G.mode==='range'&&!e.bot)G.dps.shots++;
 const moving=Math.hypot(e.vx,e.vy)>20;const spr=(st.spread*(moving?1.5:1))*Math.PI/180;
 const mx=e.x+Math.cos(e.ang)*24,my=e.y+Math.sin(e.ang)*24;
 for(let i=0;i<w.pel;i++){const a=e.ang+rnd(-spr,spr)*(w.pel>1?1:1);G.bullets.push({x:mx,y:my,px:mx,py:my,vx:Math.cos(a)*w.spd,vy:Math.sin(a)*w.spd,dmg:st.dmg,range:st.range,trav:0,own:e,quiet:st.quiet,cls:w.cls})}
 G.fx.push({k:'flash',x:mx,y:my,a:e.ang,t:.06,quiet:st.quiet});
 if(e===G.me){G.shake=Math.min(6,(G.shake||0)+(w.cls==='sr'?5:w.cls==='sg'?4:1.2));sfx(w.cls)}
 else if(dist(e.x,e.y,G.me.x,G.me.y)<900&&!st.quiet)sfx(w.cls,.25);
 if(g.inMag===0)startReload(e);
}
function damage(t,dmg,src,head){if(!t.alive)return;const red=[0,.3,.4,.55][head?t.helm:t.armor];let d=dmg*(1-red)*(head?1.6:1);t.hp-=d;t.hitFlash=.12;t.lastHit=G.t;
 if(t.bot&&t.ai)t.ai.target=src;
 if(t===G.me){G.dmgInd.push({a:Math.atan2(src.y-t.y,src.x-t.x),t:1});G.hurt=.4}
 if(src===G.me){G.fx.push({k:'hit',x:t.x,y:t.y-20,t:.6,n:Math.round(d),head});sfx('hit')}
 if(t.hp<=0)kill(t,src)}
function kill(t,src){t.alive=false;t.hp=0;
 if(src&&src!==t){src.kills++;if(G.mode==='tdm')G.score[src.team===1?0:1]++}
 G.feed.unshift({a:src?src.name:'雾圈',b:t.name,w:src&&curGun(src)?WMAP[curGun(src).id].name:'',t:5,me:src===G.me||t===G.me});G.feed=G.feed.slice(0,5);
 if(G.mode==='br'){for(const g of t.guns)if(g)spawnLoot(t.x+rnd(-20,20),t.y+rnd(-20,20),{k:'gun',id:g.id});for(const a in t.ammo)if(t.ammo[a]>0)spawnLoot(t.x+rnd(-24,24),t.y+rnd(-24,24),{k:'ammo',a,n:Math.min(90,t.ammo[a])});if(t.armor)spawnLoot(t.x+rnd(-20,20),t.y+rnd(-20,20),{k:'armor',lv:t.armor});if(t.med)spawnLoot(t.x,t.y+20,{k:'med',n:t.med})}
 G.fx.push({k:'die',x:t.x,y:t.y,t:1.2});
 if(src===G.me){toast('淘汰 '+t.name);sfx('kill')}
 if(G.mode==='tdm'){t.respawn=3}
 if(t===G.me&&G.mode==='br')setTimeout(()=>endMatch(false),1200);
}

/* ---------- AI ---------- */
function botThink(b,dt){const ai=b.ai;ai.t-=dt;ai.lt-=dt;
 const me=G.me;let tgt=ai.target&&ai.target.alive&&dist(b.x,b.y,ai.target.x,ai.target.y)<900?ai.target:null;
 if(ai.lt<=0){ai.lt=rnd(.3,.6);let best=null,bd=curGun(b)?Math.min(curGun(b).st.range*.9,760):200;
  for(const o of G.ents){if(o===b||!o.alive||o.state!=='ground')continue;if(G.mode==='tdm'&&o.team===b.team)continue;const d=dist(b.x,b.y,o.x,o.y);if(d<bd&&los(b,o)){bd=d;best=o}}
  if(best)tgt=best;ai.target=tgt;ai.react2=ai.react}
 let mvx=0,mvy=0;
 const g=curGun(b);
 if(tgt&&g){const d=dist(b.x,b.y,tgt.x,tgt.y);const a=Math.atan2(tgt.y-b.y,tgt.x-b.x);b.ang=lerp(b.ang,a+Math.sin(G.t*3+b.team)*ai.aimErr,.25);
  ai.react2=(ai.react2||0)-dt;if(ai.react2<=0&&d<g.st.range&&(G.mode!=='br'||true))fire(b,dt);
  const pref=WMAP[g.id].cls==='sg'||WMAP[g.id].cls==='smg'?150:WMAP[g.id].cls==='sr'?600:320;
  const fw=d>pref?1:d<pref*.6?-1:0;const st=Math.sin(G.t*1.7+b.team*3);mvx=Math.cos(a)*fw-Math.sin(a)*st;mvy=Math.sin(a)*fw+Math.cos(a)*st;
  if(b.hp<45&&(b.band||b.med)&&d>350)heal(b);
 }else{
  if(b.hp<70&&(b.band||b.med))heal(b);
  // loot
  let goal=null;if(!g||(g&&b.ammo[WMAP[g.id].ammo]<30)||b.armor<2){let bd=500;for(const it of G.loot){const d=dist(b.x,b.y,it.x,it.y);if(d<bd){bd=d;goal=it}}}
  if(goal&&(!G.zone||dist(goal.x,goal.y,G.zone.x,G.zone.y)<G.zone.r)){ai.tx=goal.x;ai.ty=goal.y}
  else if(ai.t<=0){ai.t=rnd(3,7);if(G.zone){const zr=(G.zone.shrinking||G.zone.timer<20?G.zone.nr:G.zone.r)*.7,a=rnd(0,6.28),d=rnd(0,zr);ai.tx=(G.zone.shrinking||G.zone.timer<20?G.zone.nx:G.zone.x)+Math.cos(a)*d;ai.ty=(G.zone.shrinking||G.zone.timer<20?G.zone.ny:G.zone.y)+Math.sin(a)*d}else{ai.tx=rnd(100,G.W-100);ai.ty=rnd(100,G.W-100)}}
  const d=dist(b.x,b.y,ai.tx,ai.ty);if(d>8){mvx=(ai.tx-b.x)/d;mvy=(ai.ty-b.y)/d;b.ang=Math.atan2(mvy,mvx)}
  pickNear(b,false);
  if(g&&g.inMag<g.st.mag*.4)startReload(b);
 }
 // avoid getting stuck
 const sp=b.heal>0?60:200;b.vx=lerp(b.vx,mvx*sp,.2);b.vy=lerp(b.vy,mvy*sp,.2);
 const ox=b.x,oy=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;pushOut(b);if(Math.hypot(b.x-ox,b.y-oy)<sp*dt*.2&&(mvx||mvy)){ai.t=0;ai.tx=b.x+rnd(-200,200);ai.ty=b.y+rnd(-200,200)}
}

/* ---------- loop ---------- */
function loop(now){requestAnimationFrame(loop);if(!$('#game').classList.contains('on')||G.over&&!$('#result').classList.contains('on'))return;
 const dt=Math.min(.05,(now-G.last)/1000);G.last=now;if(!G.over)update(dt);render(now)}
function update(dt){G.t+=dt;const me=G.me;
 // plane
 if(G.plane&&G.plane.on){const p=G.plane;p.x+=p.vx*dt;p.y+=p.vy*dt;
  for(const e of G.ents)if(e.state==='plane'){e.x=p.x;e.y=p.y;if(e.bot&&G.t>e.jumpAt){jump(e);e.ai.tx=clamp(p.x+e.jumpOff[0],100,G.W-100);e.ai.ty=clamp(p.y+e.jumpOff[1],100,G.W-100)}}
  if(p.x>G.W+200||p.x<-400||p.y<-400||p.y>G.W+400){for(const e of G.ents)if(e.state==='plane'){jump(e);e.x=clamp(e.x,100,G.W-100);e.y=clamp(e.y,100,G.W-100)}p.on=false}}
 // movement input for me
 let mx=0,my=0;if(IN.keys.w||IN.keys.arrowup)my-=1;if(IN.keys.s||IN.keys.arrowdown)my+=1;if(IN.keys.a||IN.keys.arrowleft)mx-=1;if(IN.keys.d||IN.keys.arrowright)mx+=1;
 if(IN.lt){const dx=IN.lt.x-IN.lt.ox,dy=IN.lt.y-IN.lt.oy,d=Math.hypot(dx,dy);if(d>6){const k=Math.min(1,d/55);mx=dx/d*k;my=dy/d*k}}
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 IN.aimOn=false;
 if(IN.rt){const dx=IN.rt.x-IN.rt.ox,dy=IN.rt.y-IN.rt.oy,d=Math.hypot(dx,dy);if(d>10){me.ang=Math.atan2(dy,dx);IN.aimOn=true;if(d>28)fire(me,dt)}}
 if(IN.mouse){const sx=(IN.mouse.x-VW/2),sy=(IN.mouse.y-VH/2);me.ang=Math.atan2(sy,sx);IN.aimOn=IN.keys.shift||IN.fire;if(IN.fire)fire(me,dt)}
 // ents
 for(const e of G.ents){if(!e.alive){if(G.mode==='tdm'&&e.respawn!=null){e.respawn-=dt;if(e.respawn<=0){respawn(e)}}continue}
  for(const g of e.guns)if(g&&g.cd>0)g.cd-=dt;
  if(e.reload>0){e.reload-=dt;if(e.reload<=0){const g=e.guns[e.cur];if(g){const a=WMAP[g.id].ammo,need=g.st.mag-g.inMag,n=Math.min(need,e.ammo[a]);g.inMag+=n;e.ammo[a]-=n}}}
  if(e.heal>0){e.heal-=dt;if(e.heal<=0){if(e.healKind==='med'){e.med--;e.hp=100}else{e.band--;e.hp=Math.min(75,e.hp+15)}}}
  if(e.hitFlash>0)e.hitFlash-=dt;
  if(e.state==='plane')continue;
  if(e.state==='air'){e.alt-=dt/(e.bot?9:11);let ax=0,ay=0;if(e===me){ax=mx;ay=my}else{const d=dist(e.x,e.y,e.ai.tx,e.ai.ty);if(d>10){ax=(e.ai.tx-e.x)/d;ay=(e.ai.ty-e.y)/d}}
   e.x+=ax*260*dt;e.y+=ay*260*dt;e.x=clamp(e.x,30,G.W-30);e.y=clamp(e.y,30,G.W-30);
   if(e.alt<=0){e.state='ground';pushOut(e);if(e===me)toast('落地 · 快去搜物资');if(e.bot){e.ai.t=0}}continue}
  if(e.bot)botThink(e,dt);
  else{const sp=(e.heal>0?70:IN.aimOn?170:230);e.vx=mx*sp;e.vy=my*sp;e.x+=e.vx*dt;e.y+=e.vy*dt;pushOut(e);if(!IN.aimOn&&!IN.mouse&&ml>.1)e.ang=Math.atan2(my,mx);
   pickNear(e,false);}
  // zone dmg
  if(G.zone&&dist(e.x,e.y,G.zone.x,G.zone.y)>G.zone.r){e.zoneAcc=(e.zoneAcc||0)+G.zone.dps*dt;if(e.zoneAcc>=1){e.hp-=Math.floor(e.zoneAcc);e.zoneAcc%=1;if(e===me)G.hurt=.3;if(e.hp<=0)kill(e,null)}}
 }
 // zone
 if(G.zone){const z=G.zone;if(!z.shrinking){z.timer-=dt;if(z.timer<=0){z.shrinking=true;z.from={x:z.x,y:z.y,r:z.r};z.st=Math.max(18,40-z.phase*4);z.sp=0;if(G.me.state==='ground')toast('安全区正在缩小')}}
  else{z.sp+=dt/z.st;const k=Math.min(1,z.sp);z.x=lerp(z.from.x,z.nx,k);z.y=lerp(z.from.y,z.ny,k);z.r=lerp(z.from.r,z.nr,k);if(k>=1){if(z.phase<6)nextZone(false);else z.shrinking=false}}}
 // bullets
 for(let i=G.bullets.length-1;i>=0;i--){const b=G.bullets[i];b.px=b.x;b.py=b.y;const steps=3;let dead=false;
  for(let s=0;s<steps&&!dead;s++){b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;b.trav+=Math.hypot(b.vx,b.vy)*dt/steps;
   if(blockedPt(b.x,b.y)){dead=true;G.fx.push({k:'spark',x:b.x,y:b.y,t:.25});break}
   for(const e of G.ents){if(e===b.own||!e.alive||e.state!=='ground')continue;if(G.mode==='tdm'&&e.team===b.own.team)continue;const d=dist(b.x,b.y,e.x,e.y);if(d<e.r+2){const head=Math.random()<.18;const fall=b.trav>b.range*.7?.75:1;damage(e,b.dmg*fall,b.own,head);G.fx.push({k:'blood',x:b.x,y:b.y,t:.3});dead=true;break}}
   if(G.targets&&!dead)for(const t of G.targets){if(t.t>0)continue;if(dist(b.x,b.y,t.x,t.y)<t.r+2){t.hp-=b.dmg;G.dps.sum+=b.dmg;G.dps.hits++;if(!G.dps.t0)G.dps.t0=G.t;G.fx.push({k:'hit',x:t.x,y:t.y-20,t:.6,n:Math.round(b.dmg)});if(t.hp<=0){t.t=2.5;sfx('kill')}dead=true;break}}
  }
  if(dead||b.trav>b.range*1.1)G.bullets.splice(i,1)}
 if(G.targets)for(const t of G.targets)if(t.t>0){t.t-=dt;if(t.t<=0)t.hp=100}
 for(let i=G.fx.length-1;i>=0;i--){G.fx[i].t-=dt;if(G.fx[i].t<=0)G.fx.splice(i,1)}
 for(const f of G.feed)f.t-=dt;G.feed=G.feed.filter(f=>f.t>0);
 for(const d of G.dmgInd)d.t-=dt*1.2;G.dmgInd=G.dmgInd.filter(d=>d.t>0);
 if(G.hurt>0)G.hurt-=dt;if(G.shake>0)G.shake=Math.max(0,G.shake-dt*30);
 // end conditions
 if(G.mode==='br'){const alive=G.ents.filter(e=>e.alive).length;G.alive=alive;if(me.alive&&alive===1&&!G.over)endMatch(true)}
 if(G.mode==='tdm'){G.timeLeft-=dt;if((G.score[0]>=30||G.score[1]>=30||G.timeLeft<=0)&&!G.over)endMatch(G.score[0]>G.score[1])}
 // camera
 const g=curGun(me);let z=VH/720*(G.mode==='br'?1:1.05);if(IN.aimOn&&g)z/=g.st.zoom;if(me.state==='plane'||me.state==='air')z*=.55+.45*(me.state==='air'?1-me.alt:0);
 G.cam.z=lerp(G.cam.z,z,.08);G.cam.x=lerp(G.cam.x,me.x+(IN.aimOn?Math.cos(me.ang)*120/G.cam.z*VH/720:0),.15);G.cam.y=lerp(G.cam.y,me.y+(IN.aimOn?Math.sin(me.ang)*120/G.cam.z*VH/720:0),.15);
 hudUpdate();
}
function respawn(e){e.alive=true;e.hp=100;e.respawn=null;e.x=e.team===1?rnd(120,300):rnd(G.W-300,G.W-120);e.y=rnd(300,G.W-300);for(const g of e.guns)if(g)g.inMag=g.st.mag;if(!e.bot){for(const k in e.ammo)e.ammo[k]=Math.max(e.ammo[k],120)}e.state='ground'}

/* ---------- render ---------- */
function render(now){const c=G.ctx,dpr=G.dpr,cam=G.cam;c.setTransform(dpr,0,0,dpr,0,0);
 c.fillStyle='#a9a6a3';c.fillRect(0,0,VW,VH);
 const sh=G.shake||0;const z=cam.z;
 c.save();c.translate(VW/2+rnd(-sh,sh),VH/2+rnd(-sh,sh));c.scale(z,z);c.translate(-cam.x,-cam.y);
 const vx0=cam.x-VW/2/z-60,vy0=cam.y-VH/2/z-60,vx1=cam.x+VW/2/z+60,vy1=cam.y+VH/2/z+60;
 c.drawImage(G.ground,0,0,G.W,G.W);
 // loot
 for(const it of G.loot){if(it.x<vx0||it.x>vx1||it.y<vy0||it.y>vy1)continue;drawLoot(c,it,now)}
 // targets
 if(G.targets)for(const t of G.targets){c.save();c.translate(t.x,t.y);if(t.t>0){c.globalAlpha=.35;c.scale(1,.3)}c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(4,6,18,10,0,0,7);c.fill();c.fillStyle='#f3efe9';c.beginPath();c.arc(0,0,t.r,0,7);c.fill();c.strokeStyle='#c44a5a';c.lineWidth=3;c.beginPath();c.arc(0,0,t.r*.62,0,7);c.stroke();c.fillStyle='#c44a5a';c.beginPath();c.arc(0,0,4,0,7);c.fill();c.restore();
  c.fillStyle='rgba(255,255,255,.7)';c.fillRect(t.x-18,t.y-28,36,4);c.fillStyle='#c44a5a';c.fillRect(t.x-18,t.y-28,36*Math.max(0,t.hp)/100,4)}
 // dead markers
 for(const f of G.fx)if(f.k==='die'){c.globalAlpha=Math.min(1,f.t);c.fillStyle='rgba(196,74,90,.35)';c.beginPath();c.arc(f.x,f.y,22*(1.4-f.t*.3),0,7);c.fill();c.globalAlpha=1}
 // entities on ground
 for(const e of G.ents){if(!e.alive||e.state!=='ground')continue;if(e.x<vx0||e.x>vx1||e.y<vy0||e.y>vy1)continue;drawSoldier(c,e)}
 // bullets
 c.lineCap='round';for(const b of G.bullets){const tx=b.x-b.vx*.022,ty=b.y-b.vy*.022;const g=c.createLinearGradient(tx,ty,b.x,b.y);g.addColorStop(0,'rgba(255,230,236,0)');g.addColorStop(1,b.quiet?'rgba(255,255,255,.55)':'rgba(255,236,214,.95)');c.strokeStyle=g;c.lineWidth=b.cls==='sr'?2.6:1.8;c.beginPath();c.moveTo(tx,ty);c.lineTo(b.x,b.y);c.stroke()}
 // trees & buildings (above)
 for(const r of G.rects){if(r.x>vx1||r.x+r.w<vx0||r.y>vy1||r.y+r.h<vy0)continue;drawRect(c,r)}
 for(const cc of G.circs){if(cc.x+cc.r<vx0||cc.x-cc.r>vx1||cc.y+cc.r<vy0||cc.y-cc.r>vy1)continue;drawCirc(c,cc,now)}
 for(const t of G.trees){if(t.x<vx0||t.x>vx1||t.y<vy0||t.y>vy1)continue;drawTree(c,t,now)}
 // fx
 for(const f of G.fx){if(f.k==='flash'){c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=f.t/.06;const g=c.createRadialGradient(6,0,0,6,0,f.quiet?8:18);g.addColorStop(0,'rgba(255,248,230,1)');g.addColorStop(1,'rgba(255,180,160,0)');c.fillStyle=g;c.beginPath();c.arc(6,0,f.quiet?8:18,0,7);c.fill();c.restore()}
  if(f.k==='spark'){c.fillStyle=`rgba(255,240,220,${f.t*3})`;c.beginPath();c.arc(f.x,f.y,3,0,7);c.fill()}
  if(f.k==='blood'){c.fillStyle=`rgba(196,74,90,${f.t*2.5})`;c.beginPath();c.arc(f.x,f.y,5*(1.3-f.t),0,7);c.fill()}}
 // air units
 for(const e of G.ents){if(!e.alive||e.state!=='air')continue;drawChute(c,e,now)}
 if(G.plane&&G.plane.on)drawPlane(c,G.plane);
 // zone
 if(G.zone){const zz=G.zone;c.save();c.beginPath();c.rect(vx0-200,vy0-200,vx1-vx0+400,vy1-vy0+400);c.arc(zz.x,zz.y,zz.r,0,7,true);c.fillStyle='rgba(150,120,170,.32)';c.fill('evenodd');c.restore();
  c.strokeStyle='rgba(235,200,240,.9)';c.lineWidth=4/z;c.beginPath();c.arc(zz.x,zz.y,zz.r,0,7);c.stroke();
  if(zz.nr>0){c.setLineDash([16/z,12/z]);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2.5/z;c.beginPath();c.arc(zz.nx,zz.ny,zz.nr,0,7);c.stroke();c.setLineDash([])}}
 // hit numbers
 for(const f of G.fx)if(f.k==='hit'){c.save();c.translate(f.x,f.y-(.6-f.t)*40);c.scale(1/z*VH/720,1/z*VH/720);c.globalAlpha=Math.min(1,f.t*2);c.font=`700 ${f.head?24:19}px -apple-system,PingFang SC,sans-serif`;c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(60,30,40,.5)';c.strokeText(f.n,0,0);c.fillStyle=f.head?'#ffd36b':'#fff';c.fillText(f.n,0,0);c.restore()}
 c.restore();
 // grade & vignette
 const vg=c.createRadialGradient(VW/2,VH/2,VH*.35,VW/2,VH/2,VW*.7);vg.addColorStop(0,'rgba(255,220,230,0)');vg.addColorStop(1,'rgba(90,60,80,.38)');c.fillStyle=vg;c.fillRect(0,0,VW,VH);
 c.fillStyle='rgba(255,200,215,.06)';c.fillRect(0,0,VW,VH);
 if(G.hurt>0){c.fillStyle=`rgba(196,40,60,${G.hurt*.35})`;c.fillRect(0,0,VW,VH)}
 // damage indicators
 for(const d of G.dmgInd){c.save();c.translate(VW/2,VH/2);c.rotate(d.a);c.globalAlpha=d.t;c.fillStyle='rgba(220,60,80,.9)';c.beginPath();c.moveTo(VH*.26,-18);c.quadraticCurveTo(VH*.29,0,VH*.26,18);c.lineTo(VH*.245,0);c.fill();c.restore()}
 // sticks
 drawStick(c,IN.lt,'move');drawStick(c,IN.rt,'aim');
 // crosshair when aiming
 if(IN.aimOn){const g=curGun(G.me);if(g&&g.st.zoom>1.2){c.save();const sc=c.createRadialGradient(VW/2,VH/2,VH*.3,VW/2,VH/2,VH*.55);sc.addColorStop(0,'rgba(0,0,0,0)');sc.addColorStop(1,'rgba(20,10,20,.55)');c.fillStyle=sc;c.fillRect(0,0,VW,VH);c.restore()}}
 // minimap
 drawMinimap();
}
function drawStick(c,s,k){if(!s)return;c.save();c.globalAlpha=.85;c.beginPath();c.arc(s.ox,s.oy,56,0,7);c.fillStyle='rgba(255,255,255,.12)';c.fill();c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.5;c.stroke();
 const dx=s.x-s.ox,dy=s.y-s.oy,d=Math.min(56,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);c.beginPath();c.arc(s.ox+Math.cos(a)*d,s.oy+Math.sin(a)*d,24,0,7);c.fillStyle=k==='aim'&&d>28?'rgba(232,150,170,.75)':'rgba(255,255,255,.6)';c.fill();c.restore()}
function drawSoldier(c,e){c.save();c.translate(e.x,e.y);
 c.fillStyle='rgba(40,30,40,.22)';c.beginPath();c.ellipse(5,7,17,13,0,0,7);c.fill();
 c.rotate(e.ang);
 const g=curGun(e);if(g){const sk=SKMAP[g.kit.skin]||SKMAP.raw;const len={ar:34,smg:26,dmr:40,sr:46,sg:32,pt:18}[WMAP[g.id].cls];c.fillStyle=sk.metal;c.fillRect(6,-2.5,len,5);c.fillStyle=sk.body;c.fillRect(4,-3.5,len*.55,7);c.fillStyle=sk.acc;c.fillRect(8,-1,len*.3,2)}
 const mine=e===G.me,ally=G.mode==='tdm'&&e.team===G.me.team;
 const base=mine?'#f1e6e4':ally?'#d9e1e8':e.bot?'#b5a9a6':'#ccc';
 // backpack
 c.fillStyle=mix(base,'#000',.35);RR(c,-17,-9,9,18,3);c.fill();
 // arms
 c.fillStyle=mix(base,'#000',.15);c.beginPath();c.arc(10,8,5,0,7);c.fill();c.beginPath();c.arc(12,-6,5,0,7);c.fill();
 // body
 const bg=c.createRadialGradient(-3,-4,2,0,0,15);bg.addColorStop(0,mix(base,'#fff',.4));bg.addColorStop(1,mix(base,'#000',.2));c.fillStyle=bg;c.beginPath();c.ellipse(0,0,12,14,0,0,7);c.fill();
 if(e.armor){c.strokeStyle=['','#9aa4a0','#7f8b99','#5a5f72'][e.armor];c.lineWidth=3;c.beginPath();c.ellipse(0,0,10,12,0,-1.2,1.2);c.stroke()}
 // head
 const hc=e.helm?['','#8d958e','#6f7787','#4b4e5c'][e.helm]:mine?'#e8e2dd':'#a39894';c.fillStyle=hc;c.beginPath();c.arc(1,0,7.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(-1,-2.5,3,0,7);c.fill();
 if(mine){c.strokeStyle='#e8a5b4';c.lineWidth=2;c.beginPath();c.arc(1,0,9.5,-.6,.6);c.stroke()}
 if(e.hitFlash>0){c.globalAlpha=e.hitFlash*6;c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,13,15,0,0,7);c.fill();c.globalAlpha=1}
 c.restore();
 // name/hp
 if(!mine&&(G.mode==='tdm'||dist(e.x,e.y,G.me.x,G.me.y)<380)){const s=VH/720/G.cam.z;c.save();c.translate(e.x,e.y-26);c.scale(s,s);c.font='600 11px -apple-system,PingFang SC,sans-serif';c.textAlign='center';c.fillStyle=ally?'#e6f0ff':'rgba(255,255,255,.9)';c.fillText(e.name,0,-8);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-18,-4,36,3.5);c.fillStyle=ally?'#a9c8e8':'#f2b8c6';c.fillRect(-18,-4,36*Math.max(0,e.hp)/100,3.5);c.restore()}
 if(e.reload>0&&e===G.me){c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(e.x,e.y,22,-Math.PI/2,-Math.PI/2+6.283*(1-e.reload/curGun(e).st.reload));c.stroke()}
 if(e.heal>0&&e===G.me){c.strokeStyle='#9fe0b0';c.lineWidth=2.5;c.beginPath();c.arc(e.x,e.y,22,-Math.PI/2,-Math.PI/2+6.283*(1-e.heal/(e.healKind==='med'?6:3)));c.stroke()}
}
function drawLoot(c,it,now){c.save();c.translate(it.x,it.y);const p=1+Math.sin(now/500+it.x)*.04;c.scale(p,p);
 c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(0,0,16,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;c.stroke();
 if(it.k==='gun'){c.rotate(-.3);const s=.12;c.scale(s,s);drawGun(c,it.id,{},'raw');}
 else{const col={ammo:'#d6b46a',armor:'#7f8b99',helm:'#6f7787',band:'#f1e6e4',med:'#e9b9c4'}[it.k];c.fillStyle=col;
  if(it.k==='ammo'){for(let i=-1;i<=1;i++){RR(c,i*5-2,-7,4,14,2);c.fill()}}
  else if(it.k==='armor'){P(c,[-8,-8,8,-8,9,8,0,10,-9,8]);c.fill()}
  else if(it.k==='helm'){c.beginPath();c.arc(0,2,8,Math.PI,0);c.fill();c.fillRect(-9,1,18,3)}
  else{RR(c,-8,-6,16,12,2);c.fill();c.fillStyle='#c44a5a';c.fillRect(-1.5,-4,3,8);c.fillRect(-4,-1.5,8,3)}
  if(it.lv){c.fillStyle='#fff';c.font='bold 8px sans-serif';c.textAlign='center';c.fillText(it.lv,10,-8)}}
 c.restore()}
function drawRect(c,r){
 if(r.kind==='wall'){c.fillStyle='rgba(40,30,40,.2)';c.fillRect(r.x+5,r.y+6,r.w,r.h);c.fillStyle='#cfc6c2';c.fillRect(r.x,r.y,r.w,r.h);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(r.x,r.y,r.w,3);return}
 if(r.kind==='crate'){c.fillStyle='rgba(40,30,40,.22)';c.fillRect(r.x+5,r.y+6,r.w,r.h);c.fillStyle='#9a8170';c.fillRect(r.x,r.y,r.w,r.h);c.strokeStyle='#6e5a4d';c.lineWidth=2;c.strokeRect(r.x+2,r.y+2,r.w-4,r.h-4);c.beginPath();c.moveTo(r.x+3,r.y+3);c.lineTo(r.x+r.w-3,r.y+r.h-3);c.stroke();return}
 const off=14*r.h3;c.fillStyle='rgba(50,35,50,.25)';c.fillRect(r.x+off,r.y+off,r.w,r.h);
 const g=c.createLinearGradient(r.x,r.y,r.x+r.w,r.y+r.h);g.addColorStop(0,mix(r.roof,'#fff',.25));g.addColorStop(1,mix(r.roof,'#000',.12));c.fillStyle=g;c.fillRect(r.x,r.y,r.w,r.h);
 c.strokeStyle='rgba(80,60,70,.35)';c.lineWidth=2;c.strokeRect(r.x+1,r.y+1,r.w-2,r.h-2);
 if(r.kind==='ware'){c.strokeStyle='rgba(80,70,80,.25)';c.lineWidth=1;for(let x=r.x+10;x<r.x+r.w;x+=10){c.beginPath();c.moveTo(x,r.y+3);c.lineTo(x,r.y+r.h-3);c.stroke()}}
 else{c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=2;c.beginPath();if(r.w>r.h){c.moveTo(r.x+6,r.y+r.h/2);c.lineTo(r.x+r.w-6,r.y+r.h/2)}else{c.moveTo(r.x+r.w/2,r.y+6);c.lineTo(r.x+r.w/2,r.y+r.h-6)}c.stroke();
  c.fillStyle='rgba(80,60,70,.18)';if(r.w>r.h)c.fillRect(r.x,r.y+r.h/2,r.w,r.h/2);else c.fillRect(r.x+r.w/2,r.y,r.w/2,r.h);
  c.fillStyle='rgba(200,180,190,.9)';c.fillRect(r.x+r.w*.7,r.y+r.h*.2,8,8)}}
function drawCirc(c,cc,now){c.save();c.translate(cc.x,cc.y);
 c.fillStyle='rgba(50,35,50,.25)';c.beginPath();c.arc(cc.r*.25,cc.r*.25,cc.r,0,7);c.fill();
 if(cc.kind==='tower'){const g=c.createRadialGradient(-cc.r*.3,-cc.r*.3,5,0,0,cc.r);g.addColorStop(0,'#ddd6d2');g.addColorStop(1,'#9d9594');c.fillStyle=g;c.beginPath();c.arc(0,0,cc.r,0,7);c.fill();c.fillStyle='#5f5658';c.beginPath();c.arc(0,0,cc.r*.72,0,7);c.fill();c.fillStyle='rgba(240,230,235,.25)';c.beginPath();c.arc(Math.sin(now/2000)*6,Math.cos(now/2300)*6,cc.r*.55,0,7);c.fill()}
 else if(cc.kind==='wheel'){c.strokeStyle='#e8dcdc';c.lineWidth=4;c.beginPath();c.arc(0,0,cc.r,0,7);c.stroke();c.rotate(now/6000);for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(cc.r,0);c.stroke();c.fillStyle=i%2?'#e9b9c4':'#f3efe9';c.beginPath();c.arc(cc.r,0,8,0,7);c.fill()}}
 else{c.fillStyle=cc.kind==='light'?'#f3efe9':'#b8aeb3';c.beginPath();c.arc(0,0,cc.r,0,7);c.fill();c.fillStyle=cc.kind==='light'?'#c44a5a':'#8d8287';c.beginPath();c.arc(0,0,cc.r*.55,0,7);c.fill();
  if(cc.kind==='light'){c.rotate(now/1500);const g=c.createLinearGradient(0,0,300,0);g.addColorStop(0,'rgba(255,245,220,.35)');g.addColorStop(1,'rgba(255,245,220,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(300,-40);c.lineTo(300,40);c.fill()}}
 c.restore()}
function drawTree(c,t,now){c.save();c.translate(t.x,t.y);c.fillStyle='rgba(50,35,50,.22)';c.beginPath();c.arc(t.r*.35,t.r*.4,t.r,0,7);c.fill();
 const sw=Math.sin(now/1300+t.x)*1.2;const base=t.sak?'#ecbccb':'#8f9c88';
 for(let i=0;i<4;i++){const a=i*1.7+t.x,rr=t.r*(.55+i*.1);c.fillStyle=mix(base,i%2?'#ffffff':'#000000',t.sak?.12+i*.04:.1);c.beginPath();c.arc(Math.cos(a)*t.r*.3+sw,Math.sin(a)*t.r*.3,rr,0,7);c.fill()}
 c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(-t.r*.3+sw,-t.r*.3,t.r*.35,0,7);c.fill();
 c.restore()}
function drawChute(c,e,now){const s=1+e.alt*1.4;c.save();c.translate(e.x,e.y);
 c.fillStyle=`rgba(40,30,40,${.25-e.alt*.15})`;c.beginPath();c.ellipse(30*e.alt,40*e.alt,18,12,0,0,7);c.fill();
 c.scale(s,s);c.rotate(Math.sin(now/600+e.x)*.06);
 const mine=e===G.me;const col=mine?'#f2b8c6':'#e8e2dd';
 for(let i=0;i<5;i++){c.fillStyle=i%2?col:mix(col,'#ffffff',.5);c.beginPath();c.moveTo(0,-4);c.arc(0,-4,26,Math.PI+i*Math.PI/5,Math.PI+(i+1)*Math.PI/5);c.closePath();c.fill()}
 c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=.6;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*12,-6);c.lineTo(0,10);c.stroke()}
 c.fillStyle=mine?'#f1e6e4':'#b5a9a6';c.beginPath();c.arc(0,12,6,0,7);c.fill();c.restore()}
function drawPlane(c,p){const a=Math.atan2(p.vy,p.vx);c.save();c.translate(p.x+60,p.y+90);c.rotate(a);c.fillStyle='rgba(40,30,40,.18)';planeShape(c);c.restore();
 c.save();c.translate(p.x,p.y);c.rotate(a);c.scale(1.6,1.6);const g=c.createLinearGradient(0,-40,0,40);g.addColorStop(0,'#f3efe9');g.addColorStop(1,'#9c9497');c.fillStyle=g;planeShape(c);c.fillStyle='#c44a5a';c.fillRect(-46,-2,10,4);c.restore()}
function planeShape(c){c.beginPath();c.moveTo(60,0);c.quadraticCurveTo(54,-8,30,-8);c.lineTo(10,-8);c.lineTo(-6,-70);c.lineTo(-18,-70);c.lineTo(-10,-8);c.lineTo(-44,-7);c.lineTo(-54,-26);c.lineTo(-62,-26);c.lineTo(-58,0);c.lineTo(-62,26);c.lineTo(-54,26);c.lineTo(-44,7);c.lineTo(-10,8);c.lineTo(-18,70);c.lineTo(-6,70);c.lineTo(10,8);c.lineTo(30,8);c.quadraticCurveTo(54,8,60,0);c.fill()}
function drawMinimap(){const m=G.mm.getContext('2d'),d=G.dpr,S2=150;m.setTransform(d,0,0,d,0,0);m.clearRect(0,0,S2,S2);m.save();m.beginPath();m.roundRect?m.roundRect(0,0,S2,S2,14):m.rect(0,0,S2,S2);m.clip();
 const k=S2/G.W;const full=G.mode!=='br';
 if(full){m.drawImage(G.mmBase,0,0,S2,S2)}else{const view=900,sx=G.me.x-view/2,sy=G.me.y-view/2;const kk=S2/view;m.drawImage(G.mmBase,sx*300/G.W,sy*300/G.W,view*300/G.W,view*300/G.W,0,0,S2,S2);m.translate(-sx*kk,-sy*kk);m.scale(kk,kk)}
 if(full)m.scale(k,k);
 const zz=G.zone;if(zz){m.strokeStyle='rgba(240,200,245,.95)';m.lineWidth=3/(full?k:S2/900);m.beginPath();m.arc(zz.x,zz.y,zz.r,0,7);m.stroke();if(zz.nr){m.strokeStyle='#fff';m.setLineDash([12,8]);m.beginPath();m.arc(zz.nx,zz.ny,zz.nr,0,7);m.stroke();m.setLineDash([])}}
 if(G.plane&&G.plane.on){m.strokeStyle='rgba(255,255,255,.6)';m.lineWidth=6;m.setLineDash([20,16]);m.beginPath();m.moveTo(G.plane.x-G.plane.vx*20,G.plane.y-G.plane.vy*20);m.lineTo(G.plane.x+G.plane.vx*20,G.plane.y+G.plane.vy*20);m.stroke();m.setLineDash([])}
 if(G.mode==='tdm')for(const e of G.ents)if(e.alive&&e!==G.me&&e.team===G.me.team){m.fillStyle='#a9c8e8';m.beginPath();m.arc(e.x,e.y,14,0,7);m.fill()}
 if(G.targets)for(const t of G.targets){m.fillStyle='#c44a5a';m.beginPath();m.arc(t.x,t.y,12,0,7);m.fill()}
 const me=G.me;m.save();m.translate(me.x,me.y);m.rotate(me.ang);m.fillStyle='#f2b8c6';m.beginPath();const u=full?22:9;m.moveTo(u*1.4,0);m.lineTo(-u,-u);m.lineTo(-u*.4,0);m.lineTo(-u,u);m.fill();m.restore();
 m.restore();}

/* ---------- HUD ---------- */
let toastT=0;function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}
function hudUpdate(){const me=G.me;
 $('#hp').style.width=Math.max(0,me.hp)+'%';$('#hp').classList.toggle('low',me.hp<30);
 $('#gear').innerHTML=`<i>甲 ${me.armor||'-'}</i><i>盔 ${me.helm||'-'}</i><i>绷带 ${me.band}</i><i>急救 ${me.med}</i>`;
 const slots=$$('.gslot');me.guns.forEach((g,i)=>{const el=slots[i];if(!el)return;const key=g?g.id+g.kit.skin+i:'none'+i;if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML='';if(g){el.appendChild(gunCanvas(g.id,g.kit,null,200,80));el.insertAdjacentHTML('beforeend',`<b>${WMAP[g.id].name}</b><span></span>`)}else el.insertAdjacentHTML('beforeend','<b class=e>空</b>')}
  el.classList.toggle('on',i===me.cur&&!!g);if(g){const sp=el.querySelector('span');if(sp)sp.textContent=g.inMag+' / '+(G.mode==='range'?'∞':me.ammo[WMAP[g.id].ammo])}});
 slots.forEach((el,i)=>el.onclick=()=>{if(me.guns[i]){me.cur=i;me.reload=0}});
 if(G.mode==='br'){$('#topinfo').innerHTML=`<b>${G.alive||60}</b><i>存活</i><b>${me.kills}</b><i>淘汰</i>`;const z=G.zone;$('#zoneinfo').textContent=me.state==='plane'?'航线上空':me.state==='air'?'开伞 '+Math.round(me.alt*600)+' 米':z.shrinking?'安全区缩小中':'缩圈倒计时 '+Math.ceil(z.timer)+'s';}
 else if(G.mode==='tdm'){$('#topinfo').innerHTML=`<b style="color:#bcd6f0">${G.score[0]}</b><i>我方</i><b style="color:#f2b8c6">${G.score[1]}</b><i>敌方</i>`;const s=Math.max(0,Math.ceil(G.timeLeft));$('#zoneinfo').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+(me.alive?'':' · 复活中')}
 else{const dps=G.dps.t0?G.dps.sum/Math.max(1,G.t-G.dps.t0):0;$('#topinfo').innerHTML=`<b>${Math.round(dps)}</b><i>秒伤</i><b>${G.dps.shots?Math.round(G.dps.hits/G.dps.shots*100):0}%</b><i>命中</i>`;$('#zoneinfo').textContent='靶场 · 左下角离开'}
 $('#feed').innerHTML=G.feed.map(f=>`<div class="${f.me?'me':''}"><b>${f.a}</b><i>${f.w||'·'}</i><b>${f.b}</b></div>`).join('');
 $('#bJump').classList.toggle('on',me.state==='plane');
 const near=G.loot.some(it=>it.k==='gun'&&dist(me.x,me.y,it.x,it.y)<46&&me.guns[0]&&me.guns[1]);$('#bPick').classList.toggle('on',near&&me.state==='ground');
 $('#bHeal').classList.toggle('dim',!(me.band||me.med));
}

/* ---------- end ---------- */
function endMatch(win,quit){if(G.over)return;G.over=true;const me=G.me;let rank=1;
 if(G.mode==='br'){rank=win?1:G.ents.filter(e=>e.alive).length+1;S.matches++;S.kills+=me.kills;if(win)S.wins++;}
 const xp=quit?0:Math.round(120+me.kills*60+(G.mode==='br'?(61-rank)*12:win?300:100));S.xp+=xp;save();
 if(quit){show('lobby');tab('lobby');return}
 $('#rTitle').textContent=G.mode==='br'?(win?'樱落时分 · 夺冠':'雾散了 · 第 '+rank+' 名'):G.mode==='tdm'?(win?'雾港 · 胜利':'雾港 · 惜败'):'试枪结束';
 $('#rSub').textContent=G.mode==='br'?(win?'最后一朵花，开在你手里。':'下一次，我们落得更近一点。'):G.score.join(' : ');
 $('#rStats').innerHTML=`<div><b>${me.kills}</b><i>淘汰</i></div><div><b>${G.mode==='br'?'#'+rank:G.score[0]}</b><i>${G.mode==='br'?'排名':'团队得分'}</i></div><div><b>${Math.floor(G.t/60)}:${String(Math.floor(G.t%60)).padStart(2,'0')}</b><i>时长</i></div><div><b>+${xp}</b><i>战令经验</i></div>`;
 setTimeout(()=>$('#result').classList.add('on'),win?300:800);sfx(win?'win':'lose')}

/* ---------- audio (synth) ---------- */
let AC=null;function sfx(k,v){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,g=AC.createGain();g.connect(AC.destination);v=v==null?1:v;
 if(k==='hit'||k==='kill'||k==='win'||k==='lose'){const o=AC.createOscillator();o.type='sine';const f={hit:1400,kill:880,win:660,lose:330}[k];o.frequency.setValueAtTime(f,t);if(k==='win')o.frequency.linearRampToValueAtTime(1320,t+.5);if(k==='kill')o.frequency.linearRampToValueAtTime(1760,t+.12);g.gain.setValueAtTime(.12*v,t);g.gain.exponentialRampToValueAtTime(.001,t+(k==='win'?.8:.18));o.connect(g);o.start(t);o.stop(t+.9);return}
 const len={sr:.35,sg:.28,ar:.12,dmr:.18,smg:.08,pt:.1}[k]||.1;const buf=AC.createBuffer(1,AC.sampleRate*len,AC.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 const s=AC.createBufferSource();s.buffer=buf;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value={sr:900,sg:700,ar:1600,dmr:1200,smg:2200,pt:1800}[k]||1500;s.connect(f);f.connect(g);g.gain.value=.22*v;s.start(t)}catch(e){}}

/* ---------- boot ---------- */
function boot(){fit();lobbyInit();armoryDrag();requestAnimationFrame(armoryLoop);
 const sp=$('#splash');if(sp){setTimeout(()=>sp.classList.add('out'),1600);setTimeout(()=>sp.remove(),2600)}}
function safeBoot(){try{boot()}catch(e){const el=document.getElementById('err');if(el){el.style.display='block';el.textContent='出错：'+e.message}const sp=document.getElementById('splash');if(sp)sp.remove()}}
window.addEventListener&&window.addEventListener('error',e=>{const el=document.getElementById('err');if(el){el.style.display='block';el.textContent='出错：'+(e.message||e)}});
if(typeof window!=='undefined'&&!window.__TEST__){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',safeBoot);else safeBoot()}
