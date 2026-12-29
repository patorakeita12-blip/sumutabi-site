// 町の模型。すべて部品を組んで1つの形にまとめる(1棟=1回の描画)
import * as T from './three.min.js';
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const C=new T.Color(),Mx=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion();
export class Kit{
 constructor(){this.g=[]}
 add(geo,color,x=0,y=0,z=0,o={}){
  const q=geo.index?geo.toNonIndexed():geo.clone();q.deleteAttribute('uv');if(!q.attributes.normal)q.computeVertexNormals();
  E.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');Mx.compose(new T.Vector3(x,y,z),Q.setFromEuler(E),new T.Vector3(o.sx??o.s??1,o.sy??o.s??1,o.sz??o.s??1));q.applyMatrix4(Mx);if(o.m)q.applyMatrix4(o.m);
  C.set(color);const n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}
  q.setAttribute('color',new T.BufferAttribute(a,3));this.g.push(q);return this}
 box(w,h,d,c,x,y,z,o){return this.add(new T.BoxGeometry(w,h,d),c,x,y+h/2,z,o)} // yは底の高さ
 cyl(a,b,h,c,x,y,z,o={}){return this.add(new T.CylinderGeometry(a,b,h,o.seg||16),c,x,y+h/2,z,o)}
 roof(...a){const o=a[7]||{};return this.add(hip(...a.slice(0,5)),a[5],...(a[6]||[0,0,0]),o)}
 geo(){return T.mergeGeometries(this.g)}
}
// 反りのある入母屋ふうの屋根。外側(ox,oz)から内側(ix,iz)へ高さhまで上がる(どれも半分の幅)
function hip(ox,oz,ix,iz,h){const p=[],N=8,V=5,lift=h*.35,S=[[1,0],[0,1],[-1,0],[0,-1]];
 const pt=(s,u,v)=>{const hx=ox+(ix-ox)*v,hz=oz+(iz-oz)*v,k=2*u-1,[a,b]=S[s],y=h*(.55*v+.45*v*v)+lift*Math.abs(k)**3*(1-v)**2;return a?[a*hx,y,-a*k*hz]:[b*k*hx,y,b*hz]};
 for(let s=0;s<4;s++)for(let i=0;i<N;i++)for(let j=0;j<V;j++){const a=pt(s,i/N,j/V),b=pt(s,(i+1)/N,j/V),c=pt(s,(i+1)/N,(j+1)/V),d=pt(s,i/N,(j+1)/V);p.push(...a,...b,...c,...a,...c,...d);if(!j){const e=h*.16,a2=[a[0],a[1]-e,a[2]],b2=[b[0],b[1]-e,b[2]];p.push(...a2,...b2,...b,...a2,...b,...a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
// 切妻屋根(棟はx方向)
function gable(w,d,h,t=.05){const g=[];for(const s of[-1,1]){const L=Math.hypot(d/2,h)+t,b=new T.BoxGeometry(w,t,L);b.translate(0,t/2,L/2-t*.3);b.rotateX(Math.atan2(h,d/2));if(s<0)b.rotateY(Math.PI);b.translate(0,h,0);g.push(b.toNonIndexed())}return T.mergeGeometries(g)}
function tri(d,h,w){const a=-d/2,b=d/2,x=w/2,p=[x,0,b,x,0,a,x,h,0,-x,0,a,-x,0,b,-x,h,0];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}

export function house(two){const k=new Kit(),w=.62,d=.5,h=two?.56:.36;
 k.box(w+.05,.04,d+.05,'#9b968b',0,0,0).box(w,h,d,'#fbf5e6',0,.03,0).add(tri(d,.24,w),'#fbf5e6',0,h+.03,0);
 const win=(x,y,z,s=.13)=>k.box(s+.03,.14,.02,'#8a6a48',x,y-.015,z).box(s,.11,.03,'#a9dcf6',x,y,z);
 k.box(.14,.22,.03,'#7a4a28',-.14,.03,d/2).box(.2,.025,.1,'#c9b08a',-.14,.265,d/2+.04).box(.22,.03,.12,'#b8b2a4',-.14,0,d/2+.07);
 win(.13,.14,d/2+.005,.17);if(two){win(-.15,.4,d/2+.005);win(.14,.4,d/2+.005,.17);k.box(.3,.02,.1,'#d9c9a4',.14,.34,d/2+.05)}
 for(const s of[-1,1])k.box(.02,.12,.15,'#a9dcf6',s*(w/2+.003),.15,0);
 k.box(.07,.2,.07,'#b5674b',.18,h+.12,-.1);k.box(.2,.06,.07,'#6b8f3e',.2,.02,d/2+.09);for(let i=0;i<3;i++)k.add(new T.SphereGeometry(.028,6,5),['#f2645a','#ffd24a','#ffffff'][i],.14+i*.06,.09,d/2+.09);
 const r=gable(w+.12,d+.12,.25);r.translate(0,h+.02,0);const R=new Kit().add(r,'#ffffff');return{body:k.geo(),roof:R.geo()}}
export function person(){const k=new Kit(),b=new Kit();
 for(const s of[-1,1])k.box(.036,.09,.045,'#3a4356',s*.026,0,0);k.add(new T.SphereGeometry(.058,14,10),'#ffd3ab',0,.265,0).add(new T.SphereGeometry(.063,14,8,0,6.3,0,1.45),'#2f2118',0,.272,-.006,{rx:-.2});
 for(const s of[-1,1])k.add(new T.SphereGeometry(.008,6,5),'#222222',s*.022,.265,.055).add(new T.SphereGeometry(.018,6,5),'#ffd3ab',s*.068,.125,.0);
 b.add(new T.CapsuleGeometry(.05,.065,4,12),'#ffffff',0,.145,0);for(const s of[-1,1])b.add(new T.CapsuleGeometry(.017,.05,3,6),'#ffffff',s*.06,.16,0,{rz:s*.25});return{skin:k.geo(),wear:b.geo()}}
export function tree(){return new Kit().cyl(.05,.07,.25,'#7a5233',0,0,0,{seg:5}).add(new T.ConeGeometry(.34,.6,7),'#ffffff',0,.48,0).add(new T.ConeGeometry(.25,.5,7),'#ffffff',0,.78,0).geo()}
export function cloud(){const k=new Kit();for(const[x,y,z,r]of[[0,0,0,.5],[.5,-.08,.1,.36],[-.5,-.1,0,.38],[.18,.2,-.1,.38],[-.85,-.2,.05,.2]])k.add(new T.IcosahedronGeometry(r,2),'#ffffff',x,y,z);return k.geo()}

const BK='#23252d',WH='#f7f4ea',RF='#4a5160',ST='#a39c8c',RD='#d0392f',WD='#8a5a38';
export function castle(){const k=new Kit();
 // 堀と島、石垣
 k.cyl(3.75,3.75,.04,'#4aa3dc',0,.0,.0,{seg:56,sz:.62});k.cyl(3.95,3.95,.03,'#b9b09a',0,-.005,0,{seg:56,sz:.63});k.cyl(3.0,3.1,.1,'#86c25a',0,0,-.1,{seg:48,sz:.56});
 const wall=(hx,hz,h,x,z)=>k.add(new T.CylinderGeometry(1,1.13,1,4),ST,x,.08+h/2,z,{ry:0,sx:1,sy:1,sz:1,m:null}).g.pop()&&k.add((()=>{const g=new T.CylinderGeometry(Math.SQRT2,Math.SQRT2*1.16,h,4,3);g.rotateY(Math.PI/4);g.scale(hx,1,hz);return g})(),ST,x,.08+h/2,z);
 const stones=(hx,hz,h,x,z,n)=>{const r=rng(n);for(let i=0;i<n;i++){const u=r()*2-1,y=r()*.8+.08,t=1+.16*(1-y),f=i%2;k.box(.1+r()*.12,.07,.03,['#8d8677','#b5ae9e','#99917f'][i%3],x+(f?u*hx*.95:hx*t*(u<0?-1:1)),.08+y*h,z+(f?hz*t:(r()*2-1)*hz*.95),{ry:f?0:Math.PI/2,rx:0})}};
 const tower=(x,z,w,dz,n,base,seed)=>{wall(w*.56,w*.56*dz,base,x,z);stones(w*.56,w*.56*dz,base,x,z,seed);let y=.08+base;
  for(let i=0;i<n;i++){const q=w*(1-.145*i)/2,qz=q*dz,h=w*.2;k.box(q*2,h*.56,qz*2,BK,x,y,z).box(q*1.97,h*.5,qz*1.97,WH,x,y+h*.55,z);
   for(const s of[-1,1])for(let j=0;j<4-(i>2);j++){const m=4-(i>2),u=(j+.5)/m*2-1;k.box(.05,h*.3,.02,'#0d0f14',x+u*q*.85,y+h*.62,z+s*qz*.985);k.box(.02,h*.3,.05,'#0d0f14',x+s*q*.985,y+h*.62,z+u*qz*.85)}
   k.box(q*2.01,h*.05,qz*2.01,'#4d4f59',x,y+h*.26,z);y+=h*1.0;
   if(i<n-1){const nq=w*(1-.145*(i+1))/2;k.roof(q*1.3,qz*1.3,nq*.97,nq*dz*.97,w*.09,RF,[x,y,z]);
    if(i==1||i==2){const s=i==1?1:-1,gb=(ax)=>{const g=gable(q*.7,q*.62,q*.32,.03);g.rotateY(Math.PI/2);const t=tri(q*.56,q*.27,.02);t.rotateY(Math.PI/2);return[g,t]};if(i==1)for(const s of[-1,1]){const[g,t]=gb();k.add(g,RF,x,y+.01,z+s*(qz*.92));k.add(t,WH,x,y+.02,z+s*(qz*.92+q*.33))}else for(const s of[-1,1]){const[g,t]=gb();k.add(g,RF,x+s*q*.92,y+.01,z,{ry:Math.PI/2,s:.8});k.add(t,WH,x+s*(q*.92+q*.26),y+.02,z,{ry:Math.PI/2,s:.8})}}
    y+=w*.075}
   else{k.roof(q*1.42,qz*1.42,q*.62,qz*.12,w*.2,RF,[x,y,z]);k.box(q*1.3,w*.03,w*.035,'#373c48',x,y+w*.195,z);for(const s of[-1,1])k.add(new T.ConeGeometry(w*.022,w*.09,6),'#e8b923',x+s*q*.6,y+w*.255,z,{rz:-s*.35})}}
  return y};
 tower(.05,-.1,1.75,.88,5,.5,60);tower(-1.55,-.35,.95,.95,3,.42,26);
 // 渡櫓、辰巳附櫓、月見櫓(赤い欄干)
 wall(.42,.3,.42,-.88,-.28);k.box(.62,.26,.5,BK,-.92,.5,-.28).box(.61,.18,.49,WH,-.92,.76,-.28).roof(.4,.34,.3,.04,.18,RF,[-.92,.94,-.28]);
 wall(.4,.42,.4,1.12,.25);k.box(.66,.24,.7,BK,1.12,.48,.25).box(.65,.2,.69,WH,1.12,.72,.25).roof(.45,.47,.3,.05,.22,RF,[1.12,.92,.25]);
 wall(.42,.4,.32,1.78,.42);k.box(.7,.05,.72,RD,1.8,.4,.42).box(.5,.3,.52,WH,1.8,.45,.42).roof(.46,.46,.26,.05,.24,RF,[1.8,.75,.42]);
 for(let i=0;i<8;i++){const a=i/8,s=[[-1,1],[1,1],[1,-1]];const x=1.8+(a<.5?-.36+a*1.44:.36),z=.42+(a<.5?.36:.36-(a-.5)*1.44);k.box(.02,.13,.02,RD,x,.45,z)}k.box(.74,.02,.02,RD,1.8,.56,.78).box(.02,.02,.74,RD,2.16,.56,.42);
 // 赤い橋(太鼓橋)
 for(let i=0;i<11;i++){const a=(i-5)/5;k.box(.34,.04,.13,RD,0,.1+.16*(1-a*a),1.92+a*.62,{rx:a*.4});for(const s of[-1,1]){k.box(.03,.03,.14,RD,s*.18,.29+.16*(1-a*a),1.92+a*.62,{rx:a*.4});if(i%2==0){k.box(.035,.2,.035,RD,s*.18,.13+.16*(1-a*a),1.92+a*.62);k.add(new T.SphereGeometry(.026,8,6),'#e8b923',s*.18,.35+.16*(1-a*a),1.92+a*.62)}}}
 k.box(.4,.03,.5,'#d9cba6',0,.09,1.18);
 // 松と桜
 const r=rng(8);for(const[x,z,p]of[[-2.5,.2,1],[-2.2,-.85,0],[2.55,-.35,1],[2.0,-1.0,0],[.6,-1.35,1],[-.7,-1.4,1],[-1.6,.85,1],[1.3,1.15,1],[-.9,1.15,0]]){k.cyl(.03,.05,.3,WD,x,.08,z,{seg:6});for(let i=0;i<4;i++)k.add(new T.IcosahedronGeometry(.17+r()*.06,1),p?['#f7b7c9','#f9cad7'][i%2]:['#2f7a45','#3d8f50'][i%2],x+(r()-.5)*.24,.45+(r()-.3)*.16,z+(r()-.5)*.24)}
 for(const s of[-1,1]){k.cyl(.02,.02,1.2,'#ffffff',s*.75,.08,1.12,{seg:6}).box(.03,.6,.22,RD,s*.75,.62,1.12+.0,{ry:Math.PI/2*0+0,m:null}).box(.24,.62,.02,RD,s*.75+.13,.62,1.12)}
 return k.geo()}
export function shop(){const k=new Kit();k.box(1.55,.05,1.15,'#b8b2a4',0,0,0).box(1.35,.62,.9,'#f3e2bd',0,.05,-.05);
 for(let i=0;i<8;i++)k.box(.04,.62,.03,WD,-.66+i*.188,.05,.405);k.box(1.4,.05,.05,WD,0,.64,.41).box(.72,.4,.03,'#5a3820',-.22,.05,.41);
 for(let i=0;i<4;i++)k.box(.165,.2,.02,'#23408e',-.485+i*.178,.42,.44);k.box(.36,.24,.03,'#ffe9a8',.42,.22,.415);
 const g=gable(1.65,1.2,.42,.07);k.add(g,'#6b4326',0,.68,-.05).add(tri(.95,.38,1.34),'#f3e2bd',0,.68,-.05);k.box(1.68,.07,.1,'#4c2f1a',0,1.13,-.05);
 k.box(.16,.42,.16,'#8f8a80',-.48,1.0,-.3);for(const x of[-.62,.62])k.add(new T.SphereGeometry(.085,12,10),'#e8432f',x,.5,.56,{sy:1.25}).box(.02,.1,.02,'#333333',x,.6,.56);
 k.box(.5,.05,.18,'#a9713f',.42,.17,.72).box(.05,.17,.12,'#7b4d29',.24,0,.72).box(.05,.17,.12,'#7b4d29',.6,0,.72);
 // 屋根の上の大きな山賊焼き
 const m=new T.SphereGeometry(1,40,26),p=m.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=Math.sin(x*9+z*4)*Math.cos(z*11-x*3)+.6*Math.sin(x*21+y*17)*Math.sin(z*23),f=1+.08*n+.08*Math.sin(Math.atan2(z,x)*5+1);p.setXYZ(i,x*f,y*(1+.2*n),z*f)}m.computeVertexNormals();
 k.cyl(.6,.5,.06,'#ffffff',0,1.42,.12,{seg:32,rx:1.05}).add(m,'#d98a2b',0,1.5,.2,{sx:.42,sy:.13,sz:.32,rx:1.05}).cyl(.03,.03,.34,'#777777',0,1.1,.02);
 for(let i=0;i<5;i++)k.add(new T.SphereGeometry(.09,8,6),['#8fcf5a','#a7dd6d'][i%2],-.38+i*.03,1.36+i*.07,.24);k.add(new T.SphereGeometry(.08,10,8),'#ffe14a',.36,1.36,.3,{sx:1.3});
 return k.geo()}
export function villa(){const k=new Kit();for(const[x,z,r,s]of[[0,0,.2,1],[-1.35,.35,.5,.75],[1.3,.45,-.4,.75]]){const m=new T.Matrix4().makeRotationY(r).scale(new T.Vector3(s,s,s)).setPosition(x,0,z),o={m};
  k.box(1.2,.08,1.1,'#b98d5a',0,0,.1,o).box(.95,.45,.7,'#c98f55',0,.08,-.05,o).add(tri(.7,.5,.95),'#c98f55',0,.53,-.05,o).add(gable(1.15,.95,.62,.06),'#9a3f33',0,.5,-.05,o).box(.3,.3,.03,'#ffe9a8',-.2,.16,.31,o).box(.2,.36,.03,'#6b4326',.22,.08,.31,o).box(.14,.5,.14,'#8c8175',.3,.75,-.15,o)}
 const r=rng(6);for(let i=0;i<14;i++){const a=2.9+i*.27,R=1.75+r()*.5;k.cyl(.03,.04,.25,WD,Math.cos(a)*R,0,Math.sin(a)*R*.7,{seg:6}).add(new T.ConeGeometry(.22,.9,7),['#3f8f4d','#55a859'][i%2],Math.cos(a)*R,.65,Math.sin(a)*R*.7)}return k.geo()}
export function onsen(){const k=new Kit();k.box(1.5,.5,.8,'#f3e2bd',0,.03,-.5).roof(.95,.6,.6,.08,.32,RF,[0,.53,-.5]).box(1.1,.4,.6,'#f3e2bd',0,.8,-.5).roof(.75,.5,.45,.06,.3,RF,[0,1.2,-.5]).box(.5,.3,.04,'#23408e',0,.12,-.08).box(.9,.05,.4,WD,0,0,.05);
 k.cyl(.62,.66,.12,'#8d8677',.0,0,.85,{seg:20,sz:.72}).cyl(.54,.54,.02,'#7fd0e0',0,.115,.85,{seg:20,sz:.7});for(let i=0;i<14;i++){const a=i/14*6.283;k.add(new T.IcosahedronGeometry(.1,0),['#8d8677','#a39c8c'][i%2],Math.cos(a)*.62,.12,.85+Math.sin(a)*.45)}
 for(const x of[-1.25,1.25])k.box(.6,.4,.55,'#f7f4ea',x,0,.3).roof(.42,.4,.24,.04,.24,'#6b4326',[x,.4,.3]);return k.geo()}
export function ground(cols,rows,z0,pitch,col){const k=new Kit(),L=rows*pitch,W=cols*.82*2+.9;k.box(.5,.016,L+.75,'#cfc6b2',0,.012,z0+L/2-.62);for(let r=0;r<rows;r++)k.box(W,.016,.26,'#cfc6b2',0,.01,z0+r*pitch+.53);return k.geo()}
export function field(){const k=new Kit();k.box(1.5,.03,1.1,'#a58153',0,0,0);const r=rng(4);for(let i=0;i<5;i++)for(let j=0;j<8;j++)k.add(new T.IcosahedronGeometry(.06+r()*.02,0),['#6fae3c','#86c24a'][j%2],-.63+j*.18,.07,-.42+i*.21);return k.geo()}
// 女鳥羽川と橋(両端は細くして地面になじませる)
export function river(){const k=new Kit(),rib=(w,y,c)=>{const p=[],N=40,at=i=>{const x=mixr(-6.4,6.4,i/N),q=Math.sqrt(Math.max(0,1-(x/6.4)**4));return[x,.14*Math.sin(x*.8),w*q]};for(let i=0;i<N;i++){const[a,b,c1]=at(i),[d,e,f]=at(i+1);p.push(a,y,b-c1,a,y,b+c1,d,y,e+f,a,y,b-c1,d,y,e+f,d,y,e-f)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();k.add(g,c)};
 rib(.66,.012,'#b3aa98');rib(.52,.024,'#4aa3dc');const r=rng(12);for(let i=0;i<26;i++){const x=(r()-.5)*10.5,s=r()<.5?-1:1;if(Math.abs(x)<.5)continue;k.add(new T.IcosahedronGeometry(.05+r()*.05,0),['#8d8677','#c2baa9'][i%2],x,.03,.14*Math.sin(x*.8)+s*.56)}
 for(let i=0;i<13;i++){const a=(i-6)/6,y=.05+.2*(1-a*a);k.box(.62,.05,.16,'#c9b591',0,y,a*.85,{rx:a*.42});for(const s of[-1,1]){k.box(.04,.04,.17,'#8a5a38',s*.3,y+.19,a*.85,{rx:a*.42});if(i%2==0)k.box(.045,.2,.045,'#8a5a38',s*.3,y+.02,a*.85)}}
 return k.geo()}
const mixr=(a,b,k)=>a+(b-a)*k;
// 縄手通り: 長屋ふうの店が並び、カエルの像がいる
export function nawate(){const k=new Kit(),AW=['#d8362e','#23408e','#2f8f5b','#e0a020','#7a4fa8','#c9562c'];k.box(9.4,.016,.34,'#d9cfb8',0,.012,.52);
 for(let i=0;i<8;i++){const x=(i<4?-4.15+i*.95:1.3+(i-4)*.95),h=.42+.07*(i%3);k.box(.88,h,.62,['#f3e2bd','#e9d3a6','#fbf5e6'][i%3],x,.02,-.05).add(gable(.96,.84,.22,.05),['#4a5160','#6b4326','#59616f'][i%3],x,h+.02,-.05).add(tri(.62,.2,.88),'#f3e2bd',x,h+.02,-.05).box(.8,.3,.03,'#6b4326',x,.03,.27).box(.34,.22,.03,'#ffe9a8',x-.16,.08,.28).box(.84,.03,.26,AW[i%6],x,.34,.38,{rx:.35}).box(.3,.13,.04,'#ffffff',x,h-.04,.29).box(.24,.08,.05,AW[(i+2)%6],x,h-.015,.295);
  for(let j=0;j<3;j++)k.box(.13,.08,.1,['#e8622c','#7cb342','#f2b632'][(i+j)%3],x+.02+j*.15,.03,.38)}
 const G='#6cbf4b',f=(g,c,x,y,z,o)=>k.add(g,c,x-.62,y,z+.25,o);k.box(.36,.12,.32,'#a39c8c',-.62,.01,.25);f(new T.SphereGeometry(.17,16,12),G,0,.27,0,{sy:.85});f(new T.SphereGeometry(.14,16,12),G,0,.45,.03,{sx:1.2,sy:.8});for(const s of[-1,1]){f(new T.SphereGeometry(.055,10,8),G,s*.09,.55,.05);f(new T.SphereGeometry(.035,10,8),'#ffffff',s*.09,.56,.085);f(new T.SphereGeometry(.018,8,6),'#222222',s*.09,.56,.115);f(new T.SphereGeometry(.09,10,8),G,s*.16,.18,.05,{sy:.7,sz:1.3})}f(new T.SphereGeometry(.12,12,8),'#e9f5c8',0,.27,.075,{sz:.8});return k.geo()}
// 中町通り: なまこ壁(黒い瓦に白い格子)の蔵
export function nakamachi(){const k=new Kit();k.box(9.4,.016,.34,'#d9cfb8',0,.012,.72);
 for(let i=0;i<6;i++){const x=i<3?-3.9+i*1.3:1.3+(i-3)*1.3,h=.72+.1*(i%2);k.box(1.08,h,.8,WH,x,.02,0).box(1.12,.3,.84,'#2b2e38',x,.02,0);
  const L=(X,Y,Z,o)=>k.box(.022,.3,.016,WH,X,Y,Z,o);for(let j=0;j<6;j++)for(const s of[-1,1])if(Math.abs(j-2.5)>1)L(x-.46+j*.184,.02,.424,{rz:s*.6});for(let j=0;j<4;j++)for(const e of[-1,1])for(const s of[-1,1])k.box(.016,.3,.022,WH,x+e*.564,.02,-.3+j*.2,{rx:s*.6});
  k.box(.3,.4,.05,'#3a2a1e',x,.02,.42).box(.36,.05,.08,'#2b2e38',x,.42,.42);for(const s of[-1,1]){k.box(.17,.2,.03,'#2b2e38',x+s*.3,h-.28,.4).box(.11,.14,.04,'#ffe9a8',x+s*.3,h-.25,.4)}
  k.box(1.1,.05,.82,'#2b2e38',x,h-.03,0).add(gable(1.24,1.04,.3,.07),RF,x,h+.02,0).add(tri(.8,.27,1.06),WH,x,h+.02,0).box(1.26,.07,.1,'#373c48',x,h+.31,0)}return k.geo()}
