// 町の模型。すべて部品を組んで1つの形にまとめる(1棟=1回の描画)
import * as T from './three.min.js';
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const C=new T.Color(),Mx=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion();
export class Kit{
 constructor(){this.g=[]}
 add(geo,color,x=0,y=0,z=0,o={}){
  const q=geo.index?geo.toNonIndexed():geo.clone();for(const n in q.attributes)if(n!='position'&&n!='normal')q.deleteAttribute(n);q.clearGroups();if(!q.attributes.normal)q.computeVertexNormals();
  E.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');Mx.compose(new T.Vector3(x,y,z),Q.setFromEuler(E),new T.Vector3(o.sx??o.s??1,o.sy??o.s??1,o.sz??o.s??1));q.applyMatrix4(Mx);if(o.m)q.applyMatrix4(o.m);
  C.set(color);const n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}
  q.setAttribute('color',new T.BufferAttribute(a,3));q.setAttribute('tint',new T.BufferAttribute(new Float32Array(n).fill(o.t||0),1));this.g.push(q);return this}
 rb(w,h,d,c,x,y,z,r=.02,o){return this.add(new T.RoundedBoxGeometry(w,h,d,Math.min(w,h,d)<.06?1:2,Math.min(r,w/2.01,h/2.01,d/2.01)),c,x,y+h/2,z,o)} // 角の丸い箱
 puff(r,c,x,y,z,o){return this.add(new T.IcosahedronGeometry(r,2),c,x,y,z,o)}
 box(w,h,d,c,x,y,z,o){return this.add(new T.BoxGeometry(w,h,d),c,x,y+h/2,z,o)} // yは底の高さ
 cyl(a,b,h,c,x,y,z,o={}){return this.add(new T.CylinderGeometry(a,b,h,o.seg||16),c,x,y+h/2,z,o)}
 roof(...a){const o=a[7]||{};return this.add(hip(...a.slice(0,5)),a[5],...(a[6]||[0,0,0]),o)}
 geo(){return T.mergeGeometries(this.g)}
}
// 反りのある入母屋ふうの屋根。外側(ox,oz)から内側(ix,iz)へ高さhまで上がる(どれも半分の幅)
function hip(ox,oz,ix,iz,h){const p=[],N=Math.max(10,2*Math.round((ox+oz)*13)),V=4,lift=h*.35,rib=Math.min(.012,h*.09),S=[[1,0],[0,1],[-1,0],[0,-1]];
 const pt=(s,u,v)=>{const hx=ox+(ix-ox)*v,hz=oz+(iz-oz)*v,k=2*u-1,[a,b]=S[s],y=h*(.55*v+.45*v*v)+lift*Math.abs(k)**3*(1-v)**2;return a?[a*hx,y,-a*k*hz]:[b*k*hx,y,b*hz]};
 for(let s=0;s<4;s++)for(let i=0;i<N;i++)for(let j=0;j<V;j++){const a=pt(s,i/N,j/V),b=pt(s,(i+1)/N,j/V),c=pt(s,(i+1)/N,(j+1)/V),d=pt(s,i/N,(j+1)/V);if(i%2){a[1]+=rib;d[1]+=rib}else{b[1]+=rib;c[1]+=rib}p.push(...a,...b,...c,...a,...c,...d);if(!j){const e=h*.16,a2=[a[0],a[1]-e,a[2]],b2=[b[0],b[1]-e,b[2]];p.push(...a2,...b2,...b,...a2,...b,...a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
// 切妻屋根(棟はx方向)
function gable(w,d,h,t=.05){const g=[];for(const s of[-1,1]){const L=Math.hypot(d/2,h)+t,b=new T.BoxGeometry(w,t,L);b.translate(0,t/2,L/2-t*.3);b.rotateX(Math.atan2(h,d/2));if(s<0)b.rotateY(Math.PI);b.translate(0,h,0);g.push(b.toNonIndexed())}return T.mergeGeometries(g)}
function tri(d,h,w){const a=-d/2,b=d/2,x=w/2,p=[x,0,b,x,0,a,x,h,0,-x,0,a,-x,0,b,-x,h,0];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}

export function cloud(){const k=new Kit();for(const[x,y,z,r]of[[0,0,0,.5],[.5,-.08,.1,.36],[-.5,-.1,0,.38],[.18,.2,-.1,.38],[-.85,-.2,.05,.2]])k.add(new T.IcosahedronGeometry(r,2),'#ffffff',x,y,z);return k.geo()}

const BK='#23252d',WH='#f7f4ea',RF='#4a5160',ST='#a39c8c',RD='#d0392f',WD='#8a5a38';
// お堀のまわり: 石のふち、さざ波、すいれん、とうろう
function moat(k){const r=rng(41),P=(a,R,q)=>[Math.cos(a)*R,Math.sin(a)*R*q];
 for(let i=0;i<92;i++){const a=i/92*6.283,[x,z]=P(a,3.86,.625);if(Math.abs(x)<.42&&z>0)continue;k.add(new T.IcosahedronGeometry(.075+r()*.03,1),['#c9c1b0','#b7af9e','#d6cfbf'][i%3],x,.03,z,{sy:.6})}
 for(let i=0;i<26;i++){const a=r()*6.283,[x,z]=P(a,3.32+r()*.28,.6);if(Math.abs(x)<.5&&z>0)continue;k.add(new T.TorusGeometry(.07+r()*.05,.006,3,10,1.9),'#c8ecff',x,.046,z,{rx:-Math.PI/2,m:null})}
 for(let i=0;i<15;i++){const a=.35+i*.41,[x,z]=P(a,3.25+r()*.35,.6);if(Math.abs(x)<.5&&z>0)continue;k.add(new T.CylinderGeometry(.07,.07,.01,14,1,false,.3,5.7),i%2?'#5db04c':'#74c35a',x,.05,z);if(i%3==0){for(let j=0;j<6;j++)k.add(new T.SphereGeometry(.024,7,5),'#ffc1d6',x+Math.cos(j*1.05)*.022,.072,z+Math.sin(j*1.05)*.022,{sy:.8});k.add(new T.SphereGeometry(.013,6,5),'#ffd24a',x,.09,z)}}
 for(const s of[-1,1]){k.rb(.13,.05,.13,'#b7b0a1',s*.38,.03,2.62,.015).cyl(.03,.04,.2,'#c9c2b3',s*.38,.08,2.62,{seg:10}).rb(.12,.1,.12,'#fff0b8',s*.38,.28,2.62,.02).add(new T.ConeGeometry(.12,.08,4),'#8d877a',s*.38,.42,2.62,{ry:Math.PI/4})}}
export function castle(){const k=new Kit();
 // 堀と島、石垣
 k.cyl(3.75,3.75,.04,'#4aa3dc',0,.0,.0,{seg:56,sz:.62});k.cyl(3.95,3.95,.03,'#b9b09a',0,-.005,0,{seg:56,sz:.63});k.cyl(3.0,3.1,.1,'#86c25a',0,0,-.1,{seg:48,sz:.56});
 const wall=(hx,hz,h,x,z)=>k.add(new T.CylinderGeometry(1,1.13,1,4),ST,x,.08+h/2,z,{ry:0,sx:1,sy:1,sz:1,m:null}).g.pop()&&k.add((()=>{const g=new T.CylinderGeometry(Math.SQRT2,Math.SQRT2*1.16,h,4,3);g.rotateY(Math.PI/4);g.scale(hx,1,hz);return g})(),ST,x,.08+h/2,z);
 const stones=(hx,hz,h,x,z,n)=>{const r=rng(n),R=Math.max(3,Math.round(h/.085)),SC=['#a9a294','#b8b1a2','#969082','#c2bbab','#a39a88'];for(let f=0;f<4;f++){const fz=f<2,sg=f%2?1:-1,H=fz?hx:hz,D=fz?hz:hx;for(let j=0;j<R;j++){const v=(j+.5)/R,t=1.16-.16*v,L=H*t*2;let u=-L/2;while(u<L/2-.03){const w=Math.min(.07+r()*.1,L/2-u),c=u+w/2,o=D*t+.004;k.add(new T.RoundedBoxGeometry(w-.008,h/R-.007,.035,1,.012),SC[r()*5|0],x+(fz?c:sg*o),.08+v*h,z+(fz?sg*o:c),{ry:fz?0:Math.PI/2});u+=w}}}};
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
 const r=rng(8);for(const[x,z,p]of[[-2.5,.2,1],[-2.2,-.85,0],[2.55,-.35,1],[2.0,-1.0,0],[.6,-1.35,1],[-.7,-1.4,1],[-1.6,.85,1],[2.05,1.0,1],[-.9,1.15,0]]){k.cyl(.03,.05,.34,WD,x,.08,z,{seg:7});for(let i=0;i<8;i++){const a=i*2.4,q=i?.15:0;p?k.puff(.11+r()*.05,['#f9bfd0','#fcd9e3','#f5a9c0'][i%3],x+Math.cos(a)*q,.5+(i?(r()-.4)*.14:.13),z+Math.sin(a)*q):k.puff(.1+r()*.04,['#2f7a45','#3d8f50','#4c9f5a'][i%3],x+Math.cos(a)*q*1.1,.42+(i%3)*.1,z+Math.sin(a)*q*1.1,{sy:.6})}}
 for(const s of[-1,1]){k.cyl(.02,.02,1.2,'#ffffff',s*.75,.08,1.12,{seg:6}).rb(.23,.62,.018,RD,s*.75+.13,.62,1.12,.008).box(.23,.07,.022,'#ffffff',s*.75+.13,1.12,1.12).add(new T.SphereGeometry(.03,10,8),'#e8b923',s*.75,1.3,1.12).add(new T.CylinderGeometry(.065,.065,.022,18),'#ffffff',s*.75+.13,.93,1.12,{rx:Math.PI/2}).add(new T.CylinderGeometry(.04,.04,.026,18),RD,s*.75+.13,.93,1.12,{rx:Math.PI/2})}
 moat(k);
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
export function ground(cols,rows,z0,pitch,px,used=rows){const k=new Kit(),L=rows*pitch,W=cols*px*2+.7,r=rng(cols*9+rows),A='#dccfb2',B='#c3b393',S=['#e9dfc8','#cfc1a2','#f0e8d4'];const z1=z0-.8,zl=L+.55;
 k.rb(.62,.02,zl+.08,B,0,0,z1+zl/2,.009).rb(.52,.028,zl,A,0,0,z1+zl/2,.012);for(let q=0;q<used;q++){const z=z0+q*pitch+.58;k.rb(W+.08,.02,.34,B,0,-.001,z,.009).rb(W,.027,.26,A,0,0,z,.012)}
 for(let i=0;i<L*13;i++)k.add(new T.CylinderGeometry(.03+r()*.025,.035+r()*.025,.008,7),S[i%3],(r()-.5)*.42,.03,z1+.1+r()*(zl-.2),{ry:r()*3});for(let q=0;q<used;q++)for(let i=0;i<W*5;i++)k.add(new T.CylinderGeometry(.022+r()*.02,.026+r()*.02,.008,7),S[i%3],(r()-.5)*(W-.15),.029,z0+q*pitch+.58+(r()-.5)*.17,{ry:r()*3});return k.geo()}
// 畑。0キャベツ 1そばの花 2りんご畑 3にんじんとかかし
export function field(v=0){const k=new Kit(),r=rng(4+v);k.rb(1.56,.04,1.16,'#8f6a42',0,-.005,0,.015);for(let i=0;i<5;i++)k.rb(1.44,.03,.15,'#a97e50',0,.03,-.44+i*.22,.014);
 for(const s of[-1,1]){for(let i=0;i<7;i++)k.box(.03,.13,.03,'#c79a63',-.78+i*.26,0,s*.6);k.box(1.58,.018,.014,'#d9b07a',0,.09,s*.6)}
 if(v==0)for(let i=0;i<5;i++)for(let j=0;j<9;j++){const x=-.64+j*.16,z=-.44+i*.22;k.add(new T.IcosahedronGeometry(.05,1),'#a8dc72',x,.09,z);for(let q=0;q<4;q++)k.add(new T.SphereGeometry(.042,6,4),'#6fb545',x+Math.cos(q*1.57+i)*.035,.07,z+Math.sin(q*1.57+i)*.035,{sy:.55})}
 if(v==1)for(let i=0;i<5;i++)for(let j=0;j<16;j++){const x=-.66+j*.088,z=-.44+i*.22+(r()-.5)*.05;k.add(new T.ConeGeometry(.022,.1,4),'#7cb556',x,.1,z);for(let q=0;q<3;q++)k.add(new T.IcosahedronGeometry(.02,0),q%2?'#fff':'#ffeef3',x+(r()-.5)*.05,.155+r()*.03,z+(r()-.5)*.05)}
 if(v==2)for(let i=0;i<2;i++)for(let j=0;j<4;j++){const x=-.54+j*.36,z=-.26+i*.5;k.cyl(.018,.03,.2,'#80563a',x,.05,z,{seg:6});for(let q=0;q<5;q++)k.puff(.085,['#5fb350','#74c35a'][q%2],x+Math.cos(q*1.57)*(q?.07:0),.29+(q?0:.06),z+Math.sin(q*1.57)*(q?.07:0));for(let q=0;q<8;q++)k.add(new T.SphereGeometry(.021,7,5),'#e63f33',x+Math.cos(q*.8)*.135,.27+(q%3)*.04,z+Math.sin(q*.8)*.135)}
 if(v==3){for(let i=0;i<5;i++)for(let j=0;j<9;j++){const x=-.64+j*.16,z=-.44+i*.22;if(i==2&&j==4)continue;k.add(new T.ConeGeometry(.024,.05,7),'#f28a34',x,.075,z,{rx:Math.PI});for(let q=0;q<3;q++)k.add(new T.ConeGeometry(.012,.09,4),'#5fae45',x+(q-1)*.014,.13,z,{rz:-(q-1)*.35})}
  k.box(.022,.42,.022,'#8a5a38',0,.03,0).box(.32,.022,.022,'#8a5a38',0,.3,0).add(new T.CylinderGeometry(.05,.08,.17,10),'#4a86c5',0,.27,0);for(const s of[-1,1])k.add(new T.CapsuleGeometry(.025,.07,3,8),'#4a86c5',s*.085,.31,0,{rz:Math.PI/2}).add(new T.ConeGeometry(.02,.05,6),'#f0d080',s*.165,.31,0,{rz:s*Math.PI/2});k.add(new T.SphereGeometry(.062,14,10),'#fff0d6',0,.42,0).add(new T.ConeGeometry(.12,.075,14),'#e8c56a',0,.485,0);for(const s of[-1,1])k.add(new T.SphereGeometry(.008,6,5),'#2a2220',s*.02,.425,.059)}
 return k.geo()}
// 女鳥羽川と橋(両端は細くして地面になじませる)
export function river(){const k=new Kit(),rib=(w,y,c)=>{const p=[],N=40,at=i=>{const x=mixr(-6.4,6.4,i/N),q=Math.sqrt(Math.max(0,1-(x/6.4)**4));return[x,.14*Math.sin(x*.8),w*q]};for(let i=0;i<N;i++){const[a,b,c1]=at(i),[d,e,f]=at(i+1);p.push(a,y,b-c1,a,y,b+c1,d,y,e+f,a,y,b-c1,d,y,e+f,d,y,e-f)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();k.add(g,c)};
 rib(.7,.01,'#8fc65c');rib(.62,.016,'#cbbf9f');rib(.52,.024,'#4fabe2');rib(.3,.028,'#64bbec');const r=rng(12);for(let i=0;i<70;i++){const x=(r()-.5)*11,s=r()<.5?-1:1;if(Math.abs(x)<.5)continue;const q=Math.sqrt(1-(x/6.4)**4);k.add(new T.IcosahedronGeometry(.04+r()*.05,1),['#a39b8b','#c9c1b0','#b7af9e'][i%3],x,.03,.14*Math.sin(x*.8)+s*.56*q,{sy:.65});if(i%4==0)for(let j=0;j<4;j++)k.add(new T.ConeGeometry(.012,.16+r()*.08,4),j%2?'#6bb24a':'#89c95d',x+.07+j*.02,.08,.14*Math.sin(x*.8)+s*.62*q,{rz:(j-1.5)*-.15})}for(let i=0;i<30;i++){const x=(r()-.5)*10;if(Math.abs(x)<.5)continue;k.rb(.1+r()*.16,.004,.012,'#d5f1ff',x,.03,.14*Math.sin(x*.8)+(r()-.5)*.7*Math.sqrt(1-(x/6.4)**4),.001,{ry:-.1*Math.cos(x*.8)})}
 for(let i=0;i<13;i++){const a=(i-6)/6,y=.05+.2*(1-a*a);k.box(.62,.05,.16,'#c9b591',0,y,a*.85,{rx:a*.42});for(const s of[-1,1]){k.box(.04,.04,.17,'#8a5a38',s*.3,y+.19,a*.85,{rx:a*.42});if(i%2==0)k.box(.045,.2,.045,'#8a5a38',s*.3,y+.02,a*.85)}}
 return k.geo()}
const mixr=(a,b,k)=>a+(b-a)*k;
// 瓦の筋と棟のある切妻屋根
function kawara(k,w,d,h,x,y,z,c,c2){const th=Math.atan2(h,d/2),L=Math.hypot(d/2,h)+.04,n=Math.round(w/.075);for(const s of[-1,1]){const cz=s*L/2*Math.cos(th),cy=h-L/2*Math.sin(th);k.rb(w,.03,L,c,x,y+cy-.012,z+cz,.008,{rx:s*th});for(let i=0;i<=n;i++)k.add(new T.CylinderGeometry(.013,.013,L,5,1),c2,x-w/2+.012+i*(w-.024)/n,y+cy+.02,z+cz,{rx:s*th+Math.PI/2})}
 k.rb(w+.03,.05,.06,c2,x,y+h+.005,z,.02);for(const s of[-1,1])k.add(new T.SphereGeometry(.034,8,6),c2,x+s*(w/2+.01),y+h+.045,z)}
// 縄手通り: 長屋ふうの店が並び、カエルの像がいる。planは設計図用の簡単な形
export function nawate(plan){const k=new Kit(),AW=['#d8432e','#3563b0','#3a9c66','#e9a92a','#8a5fb5','#d4683a'],GD=[['#e8622c','#7cb342','#f2b632'],['#e63f33','#e63f33','#f2a03d'],['#c98f55','#e2b877','#b5794a'],['#ff8fab','#ffd24a','#ffffff']];k.rb(9.4,.02,.38,'#dccfb2',0,.004,.52,.01);
 for(let i=0;i<8;i++){const x=i<4?-4.15+i*.95:1.3+(i-4)*.95,h=.42+.07*(i%3);k.rb(.88,h,.62,['#f3e2bd','#e9d3a6','#fbf5e6'][i%3],x,.02,-.05,.015).add(tri(.62,.2,.88),'#f3e2bd',x,h+.02,-.05);
  if(plan){k.add(gable(.96,.84,.22,.05),'#4a5160',x,h+.02,-.05).box(.8,.3,.03,'#6b4326',x,.03,.27).box(.84,.03,.26,AW[i%6],x,.34,.38,{rx:.35});continue}
  kawara(k,.93,.78,.22,x,h+.03,-.05,['#535b69','#7a5236','#616876'][i%3],['#434a57','#64412a','#525966'][i%3]);
  k.box(.8,.29,.02,'#7a5033',x,.03,.262).rb(.36,.22,.03,'#ffe7a0',x-.17,.08,.27,.008);for(let j=0;j<4;j++)k.box(.012,.22,.036,'#7a5033',x-.29+j*.08,.08,.27);k.box(.24,.26,.03,'#4d3220',x+.2,.03,.27);for(let j=0;j<3;j++)k.box(.074,.1,.012,AW[(i+3)%6],x+.12+j*.079,.2,.29);
  for(let j=0;j<8;j++)k.box(.105,.014,.25,j%2?'#ffffff':AW[i%6],x-.368+j*.105,.345,.385,{rx:.38});for(let j=0;j<8;j++)k.add(new T.CylinderGeometry(.052,.052,.014,8,1,false,Math.PI/2,Math.PI),j%2?'#ffffff':AW[i%6],x-.368+j*.105,.303,.5,{rx:-Math.PI/2});
  k.rb(.42,.12,.03,'#fffaf0',x,h-.035,.405,.012).rb(.35,.07,.036,AW[(i+2)%6],x,h-.01,.407,.012);
  for(const e of[-1,1])k.add(new T.SphereGeometry(.034,10,8),'#ef5038',x+e*.38,.27,.43,{sy:1.25}).add(new T.CylinderGeometry(.018,.018,.01,8),'#3a3030',x+e*.38,.313,.43);
  for(let j=0;j<3;j++){const X=x-.27+j*.15;k.rb(.135,.07,.1,'#b98652',X,.03,.37,.008);for(let q=0;q<6;q++)k.add(new T.SphereGeometry(.021,6,5),GD[i%4][(q+j)%3],X-.04+(q%3)*.04,.108,.348+(q>2?.045:0))}}
 const G='#6cbf4b',f=(g,c,x,y,z,o)=>k.add(g,c,x-.62,y,z+.25,o);k.rb(.4,.12,.36,'#b0a999',-.62,.01,.25,.02);if(!plan){soba(k,.6,.2);for(const[x,z,q]of[[-1.85,1.16,.5],[-1.3,1.42,-.3],[2.1,1.2,.2]]){k.add(new T.IcosahedronGeometry(.15,1),'#b7af9e',x,.03,z,{sy:.5});frog(k,x,.09,z,.42,q)}}f(new T.SphereGeometry(.17,18,14),G,0,.27,0,{sy:.85});f(new T.SphereGeometry(.14,18,14),G,0,.45,.03,{sx:1.2,sy:.8});for(const s of[-1,1]){f(new T.SphereGeometry(.055,12,9),G,s*.09,.55,.05);f(new T.SphereGeometry(.037,12,9),'#ffffff',s*.09,.56,.082);f(new T.SphereGeometry(.02,10,8),'#222222',s*.09,.56,.112);f(new T.SphereGeometry(.09,12,9),G,s*.16,.18,.05,{sy:.7,sz:1.3});f(new T.SphereGeometry(.02,8,6),'#ff9d92',s*.115,.43,.145,{sy:.6,sz:.5})}f(new T.SphereGeometry(.12,14,10),'#e9f5c8',0,.27,.075,{sz:.8});f(new T.TorusGeometry(.06,.007,5,14,Math.PI),'#3c7f2a',0,.46,.138,{rz:Math.PI});return k.geo()}
// 小さなカエル
function frog(k,x,y,z,s,ry){const m=new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s,s,s)).setPosition(x,y,z),G='#6cbf4b',b=(r,c,X,Y,Z,o={})=>k.add(new T.SphereGeometry(r,12,9),c,X,Y,Z,{...o,m});b(.17,G,0,.12,0,{sy:.8});b(.14,G,0,.27,.04,{sx:1.2,sy:.8});b(.12,'#e9f5c8',0,.12,.08,{sz:.75,sy:.8});for(const e of[-1,1]){b(.055,G,e*.09,.37,.05);b(.037,'#ffffff',e*.09,.38,.082);b(.02,'#222222',e*.09,.38,.112);b(.08,G,e*.17,.05,.05,{sy:.7,sz:1.3})}}
// そばの屋台
function soba(k,x,z){const W='#8a5a38';for(const a of[-1,1])for(const b of[-1,1])k.box(.022,.5,.022,W,x+a*.19,.02,z+b*.13);k.rb(.42,.2,.3,'#a8703f',x,.05,z,.012).rb(.46,.025,.36,'#e2b877',x,.25,z,.008);
 for(const s of[-1,1])k.rb(.5,.025,.25,'#2f4f8f',x,.52,z+s*.1,.008,{rx:s*.42});k.rb(.5,.03,.04,'#223a6b',x,.575,z,.012);for(let j=0;j<4;j++)k.box(.1,.12,.01,j%2?'#ffffff':'#2f4f8f',x-.165+j*.11,.39,z+.17);
 for(const[dx,dz]of[[-.12,.06],[.03,.09]]){k.add(new T.CylinderGeometry(.045,.03,.035,14),'#33251e',x+dx,.293,z+dz).add(new T.CylinderGeometry(.038,.038,.008,14),'#a77b52',x+dx,.31,z+dz);for(let j=0;j<4;j++)k.add(new T.TorusGeometry(.012+j*.006,.004,4,10),'#d9c39a',x+dx,.316,z+dz,{rx:Math.PI/2});k.add(new T.SphereGeometry(.008,6,5),'#5fb350',x+dx+.01,.32,z+dz)}
 k.add(new T.CylinderGeometry(.05,.05,.07,14),'#8b9099',x+.14,.31,z-.04);k.add(new T.SphereGeometry(.045,10,8),'#ef5038',x+.26,.4,z+.15,{sy:1.25});k.rb(.4,.03,.09,W,x,.09,z+.28,.01);for(const e of[-1,1])k.box(.02,.08,.07,W,x+e*.15,.02,z+.28)}
// 駅。styleは karuizawa(白い板壁と赤い屋根) か nagano(お寺ふうの大屋根)
export function station(plan,style){const k=new Kit(),N=style=='nagano',Z=-.5;k.rb(4.4,.1,.5,'#d5cdbd',0,0,.2,.02).box(4.4,.012,.05,'#f2c230',0,.098,.4);
 k.rb(1.7,.5,.62,N?'#f3e2bd':'#fffaf0',0,.02,Z,.02);if(N){k.roof(1.15,.58,.5,.05,.34,'#4f5765',[0,.52,Z]);k.roof(.42,.3,.14,.03,.17,'#4f5765',[0,.42,Z+.38]);for(const s of[-1,1])k.cyl(.03,.03,.42,'#b8412f',s*.3,.02,Z+.55)}
 else{k.add(gable(1.9,.86,.34,.05),'#c9483a',0,.52,Z).add(tri(.62,.3,1.66),'#fffaf0',0,.52,Z);k.rb(.26,.4,.26,'#fffaf0',0,.7,Z,.02).roof(.21,.21,.02,.02,.2,'#c9483a',[0,1.1,Z])}
 for(const s of[-1,1]){k.cyl(.022,.022,.42,'#7a5636',s*1.5,.1,.1);k.rb(.95,.035,.5,N?'#4f5765':'#c9483a',s*1.5,.52,.14,.012);if(!plan){k.rb(.42,.04,.12,'#a87646',s*1.5,.17,.06,.01);for(const e of[-1,1])k.box(.03,.08,.1,'#7a5636',s*1.5+e*.16,.1,.06)}}
 if(!plan){k.box(.34,.34,.03,'#6b4a30',0,.02,Z+.31);for(const s of[-1,1])for(const e of[0,1])k.rb(.2,.2,.03,'#a6dcf7',s*(.38+e*.28),.2,Z+.31,.008);k.add(new T.CylinderGeometry(.075,.075,.03,20),'#ffffff',0,N?.68:.93,Z+(N?.62:.135),{rx:Math.PI/2}).box(.01,.05,.034,'#222',0,N?.68:.93,Z+(N?.62:.135)).box(.035,.01,.034,'#222',.014,N?.675:.925,Z+(N?.62:.135));
  // 町の側の入口(ひさしと柱)
  k.box(.34,.34,.03,'#6b4a30',0,.02,Z-.31);for(const s of[-1,1])for(const e of[0,1])k.rb(.2,.2,.03,'#a6dcf7',s*(.38+e*.28),.2,Z-.31,.008);k.rb(.66,.03,.24,N?'#4f5765':'#c9483a',0,.4,Z-.42,.01);for(const s of[-1,1])k.cyl(.016,.016,.38,'#7a5636',s*.29,.02,Z-.5,{seg:8})}
 return k.geo()}
// 県の金庫
export function vault(){const k=new Kit(),B='#3d434f',Y='#ffc93c';k.rb(.92,.05,.62,'#b7b0a1',0,0,0,.015).rb(.74,.7,.46,B,0,.05,0,.04).rb(.6,.54,.03,'#565e6d',0,.13,.235,.02).rb(.8,.05,.52,'#2b303a',0,.74,0,.015);for(const y of[.2,.56])k.add(new T.CylinderGeometry(.022,.022,.09,10),Y,-.31,y,.245);
 k.add(new T.CylinderGeometry(.11,.11,.03,28),Y,.02,.42,.255,{rx:Math.PI/2}).add(new T.CylinderGeometry(.075,.075,.04,24),'#fff1b8',.02,.42,.258,{rx:Math.PI/2});for(let i=0;i<4;i++)k.add(new T.CapsuleGeometry(.011,.24,3,6),Y,.02,.42,.29,{rz:i*Math.PI/4});k.rb(.03,.13,.03,Y,.22,.35,.255,.01);
 for(const s of[-1,1])k.box(.03,.3,.03,'#8a5a38',s*.36,.78,0);
 for(const[x,z,n]of[[-.6,.2,5],[-.5,.38,3],[.58,.26,4],[.52,.42,2]])for(let i=0;i<n;i++)k.add(new T.CylinderGeometry(.06,.06,.026,18),i%2?'#ffd75e':Y,x+(i%2)*.008,.02+i*.028,z);return k.geo()}
// 温泉。岩ぶろ、湯の色、宿、のれん、板べい、おさるさん
export function onsen(plan,water='#6fd0d6'){const k=new Kit(),r=rng(17),W='#8a5a38';
 k.add(new T.CylinderGeometry(.62,.62,.05,30),water,0,.045,.35,{sx:1.25,sz:.75});for(let i=0;i<22;i++){const a=i/22*6.283;k.add(new T.IcosahedronGeometry(.1+r()*.045,1),['#8f8b86','#a5a09a','#77736f'][i%3],Math.cos(a)*.82,.06,.35+Math.sin(a)*.52,{sy:.75,ry:r()*3})}
 k.rb(1.7,.46,.5,'#f7edd6',0,.02,-.62,.015).box(1.72,.06,.52,'#6b4a30',0,.02,-.62);k.roof(1.05,.44,.62,.04,.26,'#4f5765',[0,.47,-.62]);k.rb(.66,.3,.36,'#f7edd6',-.2,.66,-.62,.012);k.roof(.48,.31,.24,.03,.2,'#4f5765',[-.2,.95,-.62]);
 if(plan)return k.geo();
 for(let i=0;i<7;i++)k.box(.03,.46,.51,'#6b4a30',-.84+i*.28,.02,-.62);for(const x of[-.7,-.42,.42,.7])k.rb(.18,.2,.03,'#ffe7a0',x,.16,-.365,.008).box(.01,.2,.036,'#6b4a30',x,.16,-.365);k.box(.3,.36,.03,'#4d3220',0,.03,-.365);for(let j=0;j<3;j++)k.box(.1,.15,.012,'#3b57a6',-.105+j*.105,.26,-.34);for(const x of[-.38,-.2,-.02])k.rb(.1,.12,.03,'#ffe7a0',x,.75,-.435,.006);
 for(const s of[-1,1])for(let i=0;i<6;i++)k.rb(.03,.34,.12,'#c39a63',s*1.12,.01,-.2+i*.13,.006);for(const s of[-1,1])k.box(.02,.03,.8,W,s*1.14,.28,.125);
 for(let i=0;i<3;i++)k.rb(.26,.03,.16,'#a9a49b',-.02+i*.03,.01,1.02+i*.17,.012);
 const monkey=(x,z,ry)=>{const m=new T.Matrix4().makeRotationY(ry).setPosition(x,.05,z),b=(R,c,X,Y,Z,o={})=>k.add(new T.SphereGeometry(R,12,9),c,X,Y,Z,{...o,m});b(.085,'#a98a6b',0,.05,0);b(.078,'#b99a7a',0,.17,0);b(.056,'#ef9c88',0,.165,.036,{sz:.75});for(const e of[-1,1]){b(.024,'#ef9c88',e*.075,.18,0);b(.009,'#222222',e*.02,.18,.078)}k.rb(.09,.022,.07,'#ffffff',0,.24,0,.008,{m})};monkey(-.32,.3,.4);monkey(.3,.42,-.5);monkey(.02,.14,0);
 k.add(new T.CylinderGeometry(.05,.042,.06,12),'#d9b07a',.75,.05,.95).add(new T.CylinderGeometry(.05,.042,.06,12),'#d9b07a',.88,.05,.9);k.rb(.14,.03,.09,'#7ec4e8',.98,.01,.98,.01);
 for(const[x,z]of[[-1.0,.75],[1.02,.6],[-.98,-.3]]){k.add(new T.CylinderGeometry(.02,.03,.2,6),'#80563a',x,.1,z);k.puff(.13,'#4c9f48',x,.27,z).puff(.09,'#ffffff',x,.37,z,{sy:.5})}
 k.puff(.09,'#ffffff',.98,.08,1.25).puff(.065,'#ffffff',.98,.21,1.25);k.add(new T.ConeGeometry(.014,.06,6),'#ff8a3c',.98,.21,1.33,{rx:Math.PI/2});for(const e of[-1,1])k.add(new T.SphereGeometry(.009,6,5),'#222222',.98+e*.022,.235,1.308);return k.geo()}
// 電車1両(進む向きはz)
// 電車の1両。inv を付けると、車体が色つきで帯が白(住人の電車。町の電車は、白い車体に色の帯)
export function train(c='#d8432e',head,inv){const k=new Kit();k.rb(.36,.36,.9,inv?c:'#fffaf0',0,.09,0,.07).rb(.366,.12,.88,inv?'#fffaf0':c,0,.11,0,.05).rb(.3,.04,.8,'#c9ccd2',0,.43,0,.015);for(const s of[-1,1])for(let i=0;i<4;i++)k.rb(.02,.12,.15,'#7cc6ee',s*.176,.27,-.3+i*.2,.008);for(const z of[-.28,.28])for(const s of[-1,1])k.add(new T.CylinderGeometry(.055,.055,.04,12),'#444a55',s*.13,.055,z,{rz:Math.PI/2});
 if(head){k.rb(.27,.13,.02,'#33415c',0,.28,.45,.01);for(const s of[-1,1])k.add(new T.SphereGeometry(.028,10,8),'#fff2a8',s*.11,.17,.45,{sz:.5}).add(new T.SphereGeometry(.014,8,6),'#ffffff',s*.06,.35,.462);k.add(new T.TorusGeometry(.04,.007,5,12,Math.PI),'#ffffff',0,.33,.462,{rz:Math.PI})}return k.geo()}
// 中町通り: なまこ壁(黒い瓦に白い格子)の蔵
export function nakamachi(plan){const k=new Kit();k.rb(9.4,.02,.38,'#dccfb2',0,.004,.72,.01);
 for(let i=0;i<6;i++){const x=i<3?-3.9+i*1.3:1.3+(i-3)*1.3,h=.72+.1*(i%2);k.rb(1.08,h,.8,'#fbf8f0',x,.02,0,.015).box(1.12,.3,.84,'#343844',x,.02,0);
  if(plan){k.box(.3,.4,.05,'#3a2a1e',x,.02,.42).add(gable(1.24,1.04,.3,.07),RF,x,h+.02,0);continue}
  const L=(X,Y,Z,o)=>k.rb(.024,.3,.018,'#ffffff',X,Y,Z,.006,o);for(let j=0;j<6;j++)for(const s of[-1,1])if(Math.abs(j-2.5)>1)L(x-.46+j*.184,.02,.424,{rz:s*.6});for(let j=0;j<4;j++)for(const e of[-1,1])for(const s of[-1,1])k.rb(.018,.3,.024,'#ffffff',x+e*.564,.02,-.3+j*.2,.006,{rx:s*.6});
  k.rb(.34,.42,.04,'#fbf8f0',x,.02,.42,.012).box(.27,.38,.05,'#5d4029',x,.02,.425).box(.012,.38,.056,'#3a2a1e',x,.02,.425);for(let j=0;j<3;j++)k.box(.086,.12,.012,'#33599c',x-.089+j*.089,.29,.457);kawara(k,.42,.2,.05,x,.45,.43,'#4a5160','#3b414d');
  for(const s of[-1,1]){k.rb(.2,.22,.03,'#343844',x+s*.32,h-.29,.4,.01).rb(.13,.15,.04,'#ffe7a0',x+s*.32,h-.255,.4,.008);for(let j=0;j<3;j++)k.box(.01,.15,.046,'#343844',x+s*.32-.035+j*.035,h-.255,.4)}
  k.rb(1.12,.05,.84,'#343844',x,h-.03,0,.012);k.add(tri(.8,.27,1.06),'#fbf8f0',x,h+.02,0);for(const e of[-1,1])k.add(new T.CylinderGeometry(.06,.06,.02,16),'#343844',x+e*.535,h+.13,0,{rz:Math.PI/2}).add(new T.CylinderGeometry(.04,.04,.026,16),'#fbf8f0',x+e*.535,h+.13,0,{rz:Math.PI/2});kawara(k,1.2,.98,.3,x,h+.04,0,'#4f5765','#404754');
  for(const e of[-1,1]){k.add(new T.CylinderGeometry(.05,.036,.08,10),e*(i%2*2-1)>0?'#c9744f':'#4f7fb5',x+e*.44,.06,.5).puff(.065,'#5fb350',x+e*.44,.14,.5);for(let q=0;q<4;q++)k.add(new T.SphereGeometry(.015,6,5),['#ff6f91','#ffd24a','#ffffff','#b98be8'][(q+i)%4],x+e*.44+Math.cos(q*1.6)*.05,.18,.5+Math.sin(q*1.6)*.05)}}
 // 井戸
 k.add(new T.CylinderGeometry(.13,.14,.16,14),'#b0a999',-.62,.09,.2).add(new T.CylinderGeometry(.1,.1,.02,14),'#5fb4e8',-.62,.17,.2);for(const s of[-1,1])k.box(.025,.42,.025,'#7a5636',-.62+s*.15,.02,.2);kawara(k,.42,.3,.1,-.62,.44,.2,'#7a5236','#64412a');k.add(new T.CylinderGeometry(.035,.03,.05,10),'#b98652',-.62,.3,.2);return k.geo()}

// 湯気のでる所。n=つぶの数 h=のぼる高さ w=ひろがり s=大きさ v=はやさ gush=噴き出す湯
export const STEAM={onsen:[{x:0,y:.1,z:.35,n:12,h:.9,w:.55,s:1,v:.22},{x:-.55,y:.1,z:.12,n:70,h:2.1,w:.6,s:.8,v:.5,gush:1}],power:[{x:-.42,y:1.22,z:-.2,n:6,h:.8,w:.06,s:1,v:.3},{x:-.12,y:1.22,z:-.2,n:6,h:.8,w:.06,s:1,v:.34}],ashiyu:[{x:0,y:.16,z:0,n:8,h:.45,w:.5,s:.6,v:.25}]};
// 温泉発電所。湯の熱で羽根車をまわす
export function power(){const k=new Kit(),W='#f4f7f8',T1='#178a8a',S='#ffffff',O='#ff8a1f',D='#23303c',Y='#ffd34d';
 k.rb(1.9,.03,1.5,'#cfc6b2',0,-.005,.1,.012).rb(1.35,.6,.7,W,0,.02,0,.015).box(1.37,.12,.72,T1,0,.03,0);
 k.add(gable(1.5,.84,.3,.05),T1,0,.6,0).add(tri(.68,.28,1.33),W,0,.6,0);k.add(gable(1.3,.78,.3,.03),S,0,.66,0);
 k.add(new T.CylinderGeometry(.25,.25,.05,30),O,.36,.3,.36,{rx:Math.PI/2}).add(new T.CylinderGeometry(.215,.215,.056,30),D,.36,.3,.362,{rx:Math.PI/2});
 k.box(.24,.38,.03,D,-.5,.03,.355);for(const x of[-.2,.02])k.rb(.17,.19,.03,D,x,.23,.35,.006).rb(.14,.16,.03,'#ffe7a0',x,.245,.357,.006);
 for(const x of[-.5,.5])k.box(.035,.5,.035,D,x,.7,.12);k.rb(1.46,.38,.05,S,0,.95,.125,.012);
 for(const x of[-.42,-.12])k.cyl(.07,.085,.5,W,x,.75,-.2).cyl(.077,.077,.09,O,x,1.12,-.2);
 const cv=new T.CatmullRomCurve3([[1.0,.02,.55],[1.0,.3,.4],[.95,.34,.1],[.8,.3,-.05],[.6,.3,-.08]].map(q=>new T.Vector3(...q)));k.add(new T.TubeGeometry(cv,26,.05,10),O);k.add(new T.TorusGeometry(.055,.018,8,16),'#9aa6b2',.97,.33,.2);
 // 電球の柱
 k.cyl(.025,.035,1.5,D,-.92,0,.3).cyl(.06,.06,.08,'#9aa6b2',-.92,1.44,.3);k.add(new T.SphereGeometry(.13,18,14),Y,-.92,1.6,.3);for(let i=1;i<7;i++){const f=i/7;k.add(new T.SphereGeometry(.035,8,6),Y,mixr(-.92,-.1,f),mixr(1.46,1.4,f)-.3*Math.sin(f*Math.PI),mixr(.3,.14,f))}
 return k.geo()}
export function fan(){const k=new Kit();for(let i=0;i<6;i++){const a=i*Math.PI/3;k.add(new T.BoxGeometry(.075,.17,.02),'#6fd3e6',-Math.sin(a)*.11,Math.cos(a)*.11,0,{rz:a})}return k.add(new T.SphereGeometry(.045,12,10),'#ffffff',0,0,.01).geo()}
// 足湯。屋根の下の長い湯ぶねに、ならんで足をつける
export function ashiyu(){const k=new Kit(),W='#9a6a3c',D='#6b4a30';k.rb(2.0,.03,1.1,'#d9cdb4',0,-.005,0,.012).rb(1.5,.12,.36,D,0,.01,0,.015).box(1.4,.015,.26,'#7fd3d8',0,.125,0);for(const s of[-1,1]){k.rb(1.6,.05,.17,'#c39a63',0,.13,s*.31,.012);for(const x of[-.7,0,.7])k.box(.05,.13,.13,D,x,0,s*.31)}
 for(const x of[-.86,.86])for(const z of[-.42,.42])k.box(.05,.74,.05,D,x,0,z);k.add(gable(2.0,1.14,.24,.045),'#4f5765',0,.72,0);
 const P=['#e74c3c','#3f97d8','#f5a02d','#9b6bc4','#3fbf74'],H=['#33241c','#8a5a34','#20201f'];[[-.5,-1],[-.15,-1],[.3,-1],[-.35,1],[.1,1],[.5,1]].forEach(([x,s],i)=>{const z=s*.3;k.add(new T.CapsuleGeometry(.06,.1,4,10),P[i%5],x,.3,z).add(new T.SphereGeometry(.07,14,10),'#ffe0c2',x,.46,z).add(new T.SphereGeometry(.073,14,10,0,7,0,1.5),H[i%3],x,.468,z-.004);for(const e of[-1,1]){k.add(new T.CapsuleGeometry(.018,.12,3,6),'#ffe0c2',x+e*.03,.2,z-s*.13,{rx:s*.5});k.add(new T.SphereGeometry(.009,6,5),'#222222',x+e*.026,.462,z-s*.067)}});return k.geo()}
// スキー場。a=戸隠(鳥居、忍者) b=乗鞍(高い峰、雲、ライチョウ)
export function ski(plan,kind){const k=new Kit(),B=kind=='b',r=rng(B?83:71),TP=B?2.15:1.6,cx=z=>.28*Math.sin(z*1.5+(B?2:0)),sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const H=(x,z)=>{const u=Math.min(1,Math.max(0,(1.1-z)/2.9)),e=1-sm((Math.abs(x)-1.1)/.95),b=1-sm((-z-1.75)/.75),d=Math.abs(x-cx(z));return(TP*u**1.15+.22*sm((d-.45)/.5)*u+(B?.35*Math.exp(-((x-.2)**2+(z+1.75)**2)*5):0))*e*b+.02};
 const N=34,p=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=(a,b)=>{const x=-2.1+4.2*a/N,z=-2.55+4.15*b/N;return[x,H(x,z),z]};p.push(...q(i,j),...q(i,j+1),...q(i+1,j+1),...q(i,j),...q(i+1,j+1),...q(i+1,j))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();k.add(g,'#f7fbff');
 // リフト
 const L=[.95,.25,-.45,-1.15,-1.7],lx=x=>-.72;let pr;for(const z of L){const y=H(lx(z),z);k.box(.05,.62,.05,'#3f6fc4',lx(z),y,z).box(.34,.035,.05,'#3f6fc4',lx(z),y+.6,z);if(pr)for(const s of[-1,1]){const a=new T.Vector3(lx(z)+s*.15,pr[0]+.63,pr[1]),b=new T.Vector3(lx(z)+s*.15,y+.63,z);k.add(new T.TubeGeometry(new T.CatmullRomCurve3([a,b]),1,.007,5),'#333a46');const c=a.lerp(b,s>0?.35:.7);k.box(.01,.16,.01,'#333a46',c.x,c.y-.16,c.z).rb(.15,.03,.08,'#f2b632',c.x,c.y-.2,c.z,.008).rb(.15,.1,.02,'#f2b632',c.x,c.y-.19,c.z+.04,.008)}pr=[y,z]}
 // 山小屋
 k.rb(.62,.34,.44,'#a8764a',1.02,H(1.02,1.0),1.0,.015);k.add(gable(.78,.6,.24,.05),B?'#c9483a':'#2f6f5a',1.02,H(1.02,1)+.34,1.0);if(!plan)for(const s of[-1,1])k.rb(.14,.13,.02,'#ffe7a0',1.02+s*.17,H(1.02,1)+.13,1.225,.006);
 for(const[x,z]of[[.7,-.9],[1.05,-.5],[.95,-1.35],[1.3,-.05],[-1.2,-.7],[-1.25,-1.3],[-1.4,0],[1.45,.5],[-1.3,.7]]){const y=H(x,z),s=.8+r()*.4;k.cyl(.02,.025,.1,'#6b4a30',x,y,z,{seg:6});for(let i=0;i<3;i++)k.add(new T.ConeGeometry((.15-.035*i)*s,.2*s,7),i==2?'#ffffff':'#2f7a4d',x,y+(.17+.11*i)*s,z)}
 for(const[z,c]of[[.55,'#d8432e'],[0,'#2f6fc0'],[-.6,'#d8432e'],[-1.1,'#2f6fc0']])for(const s of[-1,1]){const x=cx(z)+s*.42,y=H(x,z);k.cyl(.007,.007,.2,'#333a46',x,y,z,{seg:5}).box(.1,.07,.008,c,x+.05,y+.13,z)}
 if(B){for(const[x,y,z,q]of[[-1.35,1.25,-1.5,.2],[-1.05,1.15,-1.35,.15],[1.5,1.35,-1.2,.2],[1.2,1.25,-1.05,.14]])k.puff(q,'#ffffff',x,y,z,{sy:.6});const x=.35,z=.85,y=H(x,z);k.puff(.1,'#ffffff',x,y+.09,z,{sz:1.3}).puff(.06,'#ffffff',x,y+.21,z+.09).box(.035,.014,.02,'#d8432e',x,y+.255,z+.1)}
 else{const z=1.15,y=H(0,z),R='#d8362e';for(const s of[-1,1])k.cyl(.035,.04,.72,R,s*.34,y,z);k.rb(1.0,.07,.1,R,0,y+.7,z,.01).rb(1.08,.035,.12,'#33373f',0,y+.77,z,.01).box(.78,.05,.06,R,0,y+.54,z);const a=cx(.3),b=H(a,.3);k.add(new T.CapsuleGeometry(.05,.09,4,8),'#2b2f3a',a,b+.13,.3).add(new T.SphereGeometry(.06,12,9),'#2b2f3a',a,b+.27,.3).box(.08,.025,.02,'#ffe0c2',a,b+.262,.35);for(const s of[-1,1])k.box(.03,.012,.34,'#ffc531',a+s*.035,b+.01,.32)}
 return k.geo()}
// お正月の門松と鏡もち
export function shogatsu(){const k=new Kit();for(const s of[-1,1]){const x=s*.46;k.cyl(.15,.16,.2,'#c9a25f',x,.02,0).cyl(.163,.168,.035,'#d8362e',x,.08,0);[[0,0,.52],[.07,.03,.42],[-.07,.03,.35]].forEach(([a,b,h])=>k.cyl(.042,.042,h,'#6fb04a',x+a,.18,b).add(new T.CylinderGeometry(.036,.036,.01,12),'#e9f2c8',x+a,.18+h,b));for(let i=0;i<7;i++){const a=i*.9;k.add(new T.ConeGeometry(.06,.16,6),'#2f7a4d',x+Math.cos(a)*.12,.27,Math.sin(a)*.12)}for(const e of[-.07,0,.07])k.puff(.032,e?'#d8362e':'#ffffff',x+e,.25,.15)}
 k.rb(.42,.05,.32,'#c39a63',1.68,.16,-.05,.01).rb(.28,.15,.22,'#d9b07a',1.68,.02,-.05,.01);k.puff(.15,'#fffdf6',1.68,.27,-.05,{sy:.55}).puff(.11,'#fffdf6',1.68,.38,-.05,{sy:.55}).puff(.06,'#e2332b',1.68,.48,-.05).cyl(.006,.006,.05,'#6b4a30',1.68,.53,-.05,{seg:5});return k.geo()}
// 計画でも、青い設計図でなく完成イメージで見せるもの。[枠の幅, 高さ, 奥行き, 奥行きのずれ]
export const SHOW={ski:[4.3,2.3,4.3,-.45],suwataisha:[3.4,1.9,3.1,0],zenkoji:[3.4,1.9,3.3,0]};
STEAM.zenkoji=[{x:0,y:.36,z:.92,n:9,h:.75,w:.08,s:.7,v:.28}];
const shrineFolk=(k,l)=>l.forEach(([x,z,c,s])=>{k.add(new T.CapsuleGeometry(.055,.13,4,10),c,x,.14,z).add(new T.SphereGeometry(.066,14,10),'#ffe0c2',x,.32,z).add(new T.SphereGeometry(.07,14,10,0,7,0,1.7),'#3a271c',x,.328,z-s*.006);for(const e of[-1,1])k.add(new T.SphereGeometry(.009,6,5),'#222222',x+e*.024,.322,z+s*.063)});
// 諏訪大社。4本の御柱、大しめ縄、鳥居、大きな杉
export function suwataisha(){const k=new Kit(),R='#6d4f38',W='#9b6e45',D='#5d4028',G='#b5b0a4',r=rng(29);
 k.rb(3.3,.04,3.0,'#ddd6c4',0,-.01,0,.015).rb(.5,.02,1.5,'#c3bcab',0,.03,.72,.008);
 // 奥の社殿
 k.rb(1.7,.1,.86,G,0,.02,-.82,.015).rb(1.4,.46,.6,W,0,.1,-.85,.01);for(let i=0;i<8;i++)k.box(.045,.5,.62,D,-.7+i*.2,.1,-.85);k.roof(1.06,.62,.62,.05,.44,R,[0,.56,-.85]);k.rb(1.28,.05,.09,D,0,.99,-.85,.01);
 // 手前の神楽殿と大しめ縄
 k.rb(1.5,.12,.84,G,0,.02,.02,.015);for(const x of[-.6,-.2,.2,.6])for(const z of[-.28,.32])k.cyl(.035,.035,.5,W,x,.13,z);for(const s of[-1,1])k.cyl(.035,.035,.56,W,s*.7,.02,.72);k.box(1.5,.05,.06,D,0,.58,.72);k.box(1.2,.44,.03,'#f6efe0',0,.15,-.26).box(1.3,.06,.68,D,0,.58,.02);k.roof(.98,.66,.5,.05,.42,R,[0,.62,.02]);k.add(gable(.72,.8,.26,.045),R,0,.66,.42,{ry:Math.PI/2}).add(tri(.66,.22,.5),'#f1e2c0',0,.67,.42,{ry:Math.PI/2});k.rb(1.08,.05,.09,D,0,1.03,.02,.01);
 const rope=(x0,x1,y,z)=>{const N=26;for(let i=0;i<N;i++){const u=i/(N-1),x=mixr(x0,x1,u),w=.055+.1*Math.sin(Math.PI*u)**.8;k.add(new T.CapsuleGeometry(w*.52,w*1.1,3,8),i%2?'#e9cf86':'#d8b863',x,y-.05*Math.sin(Math.PI*u),z,{rz:.75})}};rope(-.68,.68,.56,.76);
 for(const x of[-.3,0,.3])k.add(new T.ConeGeometry(.055,.2,10),'#d8b863',x,.3,.77);for(const x of[-.45,-.15,.15,.45])for(let i=0;i<3;i++)k.box(.05,.06,.008,'#ffffff',x+(i%2?.018:-.012),.36-i*.055,.87);
 // 御柱
 for(const x of[-1.4,1.4])for(const z of[-1.25,1.0])k.cyl(.055,.078,z<0?1.5:1.7,'#dcb27a',x,.02,z,{seg:12}).add(new T.ConeGeometry(.056,.12,12),'#c99a5e',x,(z<0?1.52:1.72)+.06,z).rb(.26,.06,.26,G,x,.02,z,.02);
 // 鳥居
 for(const s of[-1,1])k.cyl(.04,.05,.8,G,s*.42,.02,1.3).rb(.15,.06,.15,'#9f9a8e',s*.42,.02,1.3,.01);k.rb(1.22,.08,.11,G,0,.82,1.3,.012).rb(1.32,.04,.14,'#8d887c',0,.9,1.3,.01).box(.96,.06,.06,G,0,.64,1.3);k.rb(.15,.13,.03,'#3a5a46',0,.71,1.3,.005);
 for(const[x,z,s]of[[-1.15,-.35,1.15],[1.12,-.5,1.3],[-1.05,-1.2,1.0]]){k.cyl(.05,.075,.4*s,'#80563a',x,.02,z);for(let i=0;i<4;i++)k.add(new T.ConeGeometry((.3-.06*i)*s,.34*s,10),i%2?'#35804a':'#2c7041',x,(.42+.2*i)*s,z)}
 for(const s of[-1,1]){k.rb(.13,.05,.13,G,s*.72,.02,.95,.01).cyl(.028,.035,.2,G,s*.72,.07,.95).rb(.11,.1,.11,'#ffe7a0',s*.72,.26,.95,.01).roof(.1,.1,.02,.02,.07,'#8d887c',[s*.72,.36,.95])}
 shrineFolk(k,[[-.1,1.06,'#d8453b',-1],[.1,1.06,'#3f97d8',-1],[.9,.62,'#f5a02d',1]]);return k.geo()}
// 善光寺。大きなお堂、煙ののぼる香炉、仲見世
export function zenkoji(){const k=new Kit(),R='#74563c',W='#94643c',D='#553a25',G='#b5b0a4';
 k.rb(3.3,.04,3.2,'#ddd6c4',0,-.01,0,.015).rb(.62,.02,1.7,'#b8b2a6',0,.03,.75,.008);
 k.rb(1.8,.14,1.7,G,0,.02,-.55,.02);for(let i=0;i<4;i++)k.box(.8,.035*(4-i),.07,'#c6c0b2',0,.02,.34+i*.06);
 k.rb(1.46,.42,1.36,W,0,.16,-.58,.01);for(let i=0;i<7;i++)k.cyl(.033,.033,.44,D,-.74+i*.247,.16,.2).cyl(.033,.033,.44,D,-.74+i*.247,.16,-1.3);for(const s of[-1,1])for(let i=0;i<6;i++)k.cyl(.033,.033,.44,D,s*.76,.16,-1.2+i*.25);
 k.box(.5,.34,.03,D,0,.17,.11);['#3fa04f','#f4c93c','#d8453b','#ffffff','#8f70da'].forEach((c,i)=>k.box(.276,.12,.012,c,-.552+i*.276,.47,.235));
 // 下の屋根、上の屋根。正面に三角の妻を見せる
 k.roof(1.06,1.02,.7,.66,.2,R,[0,.6,-.55]);k.rb(1.34,.24,1.24,W,0,.72,-.55,.01);for(let i=0;i<9;i++)k.box(.04,.24,1.27,D,-.62+i*.155,.72,-.55);k.roof(.98,.96,.52,.5,.28,R,[0,.94,-.55]);
 k.add(gable(1.5,1.06,.4,.06),R,0,1.17,-.5,{ry:Math.PI/2}).add(tri(.94,.35,1.36),'#ead9b4',0,1.19,-.5,{ry:Math.PI/2}).rb(.11,.07,1.56,D,0,1.6,-.5,.01);k.box(.05,.2,.02,D,0,1.24,.19).box(.34,.03,.02,D,0,1.3,.19);k.add(new T.CylinderGeometry(.06,.06,.02,20),'#f0c040',0,1.42,.2,{rx:Math.PI/2});
 // 大香炉
 k.cyl(.19,.14,.14,'#4c5a50',0,.12,.92).add(new T.TorusGeometry(.19,.022,8,24),'#5f7064',0,.26,.92,{rx:Math.PI/2}).cyl(.16,.16,.02,'#d9d2c0',0,.245,.92);for(let i=0;i<3;i++){const a=i*2.094+.5;k.cyl(.022,.03,.12,'#4c5a50',Math.cos(a)*.11,.03,.92+Math.sin(a)*.11)}for(let i=0;i<6;i++)k.cyl(.005,.005,.09,'#c0392b',Math.cos(i*1.05)*.07,.26,.92+Math.sin(i*1.05)*.07,{seg:5});
 // 仲見世
 for(const s of[-1,1])for(let i=0;i<2;i++){const x=s*1.2,z=.62+i*.62,c=['#d8432e','#3563b0','#3a9c66','#e9a92a'][(s>0?2:0)+i];k.rb(.5,.34,.46,'#f3e2bd',x,.02,z,.01);k.add(gable(.58,.56,.17,.04),'#4f5765',x,.36,z,{ry:Math.PI/2});k.rb(.16,.025,.44,c,x-s*.3,.27,z,.008,{rz:s*.35}).rb(.1,.13,.38,'#a87646',x-s*.28,.02,z,.008);for(let j=0;j<4;j++)k.puff(.032,['#e8622c','#f2b632','#7cb342','#ffffff'][j],x-s*.28,.17,z-.13+j*.09)}
 for(const s of[-1,1]){k.rb(.13,.05,.13,G,s*.52,.02,.5,.01).cyl(.028,.035,.22,G,s*.52,.07,.5).rb(.12,.11,.12,'#ffe7a0',s*.52,.28,.5,.01).roof(.11,.11,.02,.02,.08,'#8d887c',[s*.52,.39,.5])}
 for(const[x,z,a]of[[.3,1.2,.6],[.42,1.32,2],[-.35,1.4,-1]]){k.puff(.035,'#eef0f3',x,.065,z,{sz:1.4,ry:a}).puff(.022,'#9aa6b8',x+Math.sin(a)*.045,.1,z+Math.cos(a)*.045)}
 for(const[x,z]of[[-1.35,-.9],[1.35,-.8],[-1.3,-.1],[1.32,-.05]])k.cyl(.035,.05,.25,'#80563a',x,.02,z).puff(.2,'#3f8a4a',x,.4,z).puff(.15,'#4c9f48',x+.06,.55,z);
 shrineFolk(k,[[-.16,1.16,'#9b6bc4',-1],[.13,1.14,'#3fbf74',-1],[.0,.56,'#e74c3c',-1]]);return k.geo()}

// ---- ゲーム: 県民がひらくお店の屋台。i=種類(0そば 1おやき 2りんご 3温泉まんじゅう 4みそ 5ワイン 6わさび 7五平もち)。前は +z ----
// 8〜11 は畑(りんご、そば、米、ぶどう)、12 は鉄道(踏切のある駅の小屋)。家の前の、屋台と同じ場所に置く
export const SHOPC=['#2f5d9b','#e8873a','#d8362e','#e36f8a','#b8862b','#7b4fa3','#3f9a4a','#9a5a2c','#e2574c','#6f8fb8','#dba81c','#9166c2','#2b8fa8'];
const NOBORI=(k,c)=>k.cyl(.008,.008,.66,'#efe9dc',-.29,0,.1,{seg:6}).box(.1,.36,.008,c,-.232,.26,.1).box(.1,.05,.009,'#fff6e6',-.232,.54,.1).box(.1,.012,.012,'#efe9dc',-.24,.615,.1);
// 畑の土台: 土、うね2本、うしろのさく、のぼり
const PLOT=(k,c)=>{k.rb(.46,.035,.3,'#8f6a42',0,0,0,.012);for(const z of[-.07,.045])k.rb(.42,.02,.075,'#a97e50',0,.032,z,.01);for(const x of[-.22,-.11,0,.11,.22])k.box(.014,.1,.014,'#c79a63',x,.02,-.146);k.box(.46,.012,.01,'#d9b07a',0,.085,-.146);NOBORI(k,c)};
function farm(i){const k=new Kit(),c=SHOPC[i],sp=(r,col,x,y,z,o)=>k.add(new T.SphereGeometry(r,6,5),col,x,y,z,o),lf=(r,col,x,y,z,o)=>k.add(new T.IcosahedronGeometry(r,1),col,x,y,z,o),fl=(r,col,x,y,z)=>k.add(new T.IcosahedronGeometry(r,0),col,x,y,z);PLOT(k,c);
 if(i==8){ // りんご: 実のなった木が2本と、りんごの木箱
  for(const[x,z,s]of[[-.1,-.04,1],[.1,-.03,.9]]){k.cyl(.012,.02,.13*s,'#80563a',x,.04,z,{seg:6});lf(.085*s,'#5fb350',x,.04+.2*s,z);lf(.062*s,'#74c35a',x-.045*s,.04+.155*s,z+.035*s);lf(.058*s,'#74c35a',x+.05*s,.04+.165*s,z-.02*s);
   for(let q=0;q<7;q++){const a=q*.9+x*9;sp(.02,'#e63f33',x+Math.cos(a)*.08*s,.04+(.13+(q%3)*.045)*s,z+Math.sin(a)*.075*s)}}
  k.box(.13,.05,.09,'#c79a5b',.12,.035,.105).box(.134,.012,.094,'#a97f4a',.12,.05,.105);for(const[x,z]of[[.09,.09],[.15,.095],[.12,.125],[.12,.1]])sp(.024,'#e0483c',x,.1+(x==.12&&z==.1?.022:0),z)}
 else if(i==9){ // そば: 白い花の畑と、石うす
  for(const z of[-.07,.045])for(let j=0;j<8;j++){const x=-.175+j*.05+(z>0?.012:0);if(z>0&&x>.02)continue;k.add(new T.ConeGeometry(.016,.085,5),'#7cb556',x,.095,z);for(let q=0;q<3;q++)fl(.017,q%2?'#ffffff':'#fff0f4',x+Math.cos(q*2.1+j)*.014,.145+(q%2)*.012,z+Math.sin(q*2.1+j)*.014)}
  k.cyl(.058,.062,.045,'#a9a399',.13,.035,.09,{seg:12}).cyl(.055,.058,.04,'#c2bcb0',.13,.082,.09,{seg:12}).cyl(.012,.012,.012,'#6e6a62',.13,.122,.09,{seg:8}).box(.012,.045,.012,'#8a5a38',.17,.1,.09).box(.05,.012,.012,'#8a5a38',.15,.118,.09)}
 else if(i==10){ // 米: はざかけ(かりとった稲を干す)と、米俵
  for(const x of[-.18,.18])k.cyl(.009,.009,.27,'#8a5a38',x,.03,-.04,{seg:6});k.box(.4,.014,.014,'#8a5a38',0,.27,-.04);
  for(let j=0;j<9;j++){const x=-.16+j*.04,cc=j%2?'#e6bf42':'#d7a92e';k.box(.034,.12,.03,cc,x,.15,-.04,{rz:(j%3-1)*.05}).box(.038,.02,.034,'#b98a2c',x,.262,-.04)}
  for(let j=0;j<6;j++)k.add(new T.ConeGeometry(.012,.03,4),'#cfa84a',-.17+j*.045,.066,.045);
  for(const[x,y]of[[.1,.035],[.165,.035],[.132,.09]]){k.add(new T.CylinderGeometry(.034,.034,.1,10),'#dcb96e',x,y+.034,.1,{rx:Math.PI/2});for(const z of[.07,.13])k.add(new T.CylinderGeometry(.0355,.0355,.012,10),'#a9803a',x,y+.034,z,{rx:Math.PI/2})}}
 else{ // ぶどう: ぶどう棚と、かご
  for(const x of[-.19,.19])for(const z of[-.1,.06])k.cyl(.009,.009,.27,'#8a6a4a',x,.03,z,{seg:6});for(const z of[-.1,.06])k.box(.41,.012,.012,'#8a6a4a',0,.29,z);for(const x of[-.19,0,.19])k.box(.012,.012,.18,'#8a6a4a',x,.29,-.02);
  for(const[x,z,r]of[[-.13,-.05,.06],[-.02,-.02,.066],[.1,-.06,.06],[.15,.02,.05],[-.1,.03,.05],[.03,.04,.045]])lf(r,x*z>0?'#5fa04a':'#73b658',x,.315,z,{sy:.5});
  for(const[x,z]of[[-.14,-.04],[-.06,.01],[.02,-.06],[.09,.0],[.15,-.05]]){for(const[dx,dy,dz,r]of[[0,0,0,.022],[.016,-.004,.006,.02],[-.014,-.006,-.008,.02],[.004,-.03,.002,.019],[0,-.055,0,.015]])k.add(new T.SphereGeometry(r,6,4),'#7b4fa3',x+dx,.255+dy,z+dz);k.cyl(.003,.003,.03,'#6b4a2a',x,.27,z,{seg:5})}
  k.cyl(.05,.04,.045,'#c9a56b',.125,.035,.105,{seg:10});for(const[x,y,z]of[[.11,.085,.1],[.14,.085,.11],[.125,.1,.095],[.125,.085,.125]])sp(.02,'#8a5fb5',x,y,z)}
 return k.geo()}
// 鉄道: ホーム、駅長の小屋、駅の名前の板、踏切の警報機(屋台の「のぼり」と同じ場所に立つ)
function eki(c){const k=new Kit(),B='#2a2d33',Yl='#f2c230',W='#fff6e6';k.rb(.46,.045,.3,'#cfc8b8',0,0,0,.012).box(.44,.006,.022,Yl,0,.045,.115);
 k.rb(.19,.2,.15,W,.11,.045,-.045,.015).rb(.12,.075,.006,'#7cc6ee',.11,.125,.031,.003).box(.05,.1,.006,'#8a5a38',.165,.045,.0315).rb(.24,.03,.2,c,.11,.245,-.045,.012).rb(.16,.018,.13,'#ffffff',.11,.275,-.045,.008);
 for(const x of[-.16,-.02])k.cyl(.007,.007,.17,'#8d95a3',x,.045,-.09,{seg:6});k.box(.18,.075,.012,'#ffffff',-.09,.16,-.09).box(.18,.016,.014,c,-.09,.166,-.09);
 k.rb(.1,.012,.05,'#a97f4a',-.09,.1,.02,.005);for(const x of[-.125,-.055])k.box(.01,.055,.04,'#8a5a38',x,.045,.02);
 for(let j=0;j<6;j++)k.cyl(.012,.012,.062,j%2?B:Yl,-.29,j*.062,.1,{seg:8});k.box(.13,.034,.022,B,-.29,.372,.1);for(const s of[-1,1]){k.add(new T.SphereGeometry(.026,10,8),'#e5372b',-.29+s*.043,.389,.113,{sz:.6});k.box(.17,.024,.008,Yl,-.29,.47,.1,{rz:s*.62});for(const e of[-1,1])k.box(.036,.0245,.0085,B,-.29+e*.067*Math.cos(.62),.47+e*s*.067*Math.sin(.62),.1,{rz:s*.62})}
 k.add(new T.SphereGeometry(.016,8,6),B,-.29,.53,.1);return k.geo()}
export function stall(i){if(i==12)return eki(SHOPC[12]);if(i>7)return farm(i);const k=new Kit(),c=SHOPC[i],W='#fff6e6',sp=(r,col,x,y,z,o)=>k.add(new T.SphereGeometry(r,8,6),col,x,y,z,o),Y=.195;
 k.box(.4,.17,.2,'#b98a5a',0,0,0).box(.44,.025,.24,'#dcbb8f',0,.17,0).box(.36,.1,.008,c,0,.04,.101).box(.36,.02,.009,W,0,.1,.101);
 for(const sx of[-1,1])for(const sz of[-1,1])k.cyl(.011,.011,.43,'#8a5a38',sx*.195,0,sz*.095,{seg:6});
 for(let j=0;j<5;j++){const x=(j-2)*.092,cc=j%2?W:c;k.box(.092,.018,.3,cc,x,.425,0,{rx:.16}).box(.092,.05,.01,cc,x,.365,.148)}
 // のぼり
 k.cyl(.008,.008,.66,'#efe9dc',-.29,0,.1,{seg:6}).box(.1,.36,.008,c,-.232,.26,.1).box(.1,.05,.009,W,-.232,.54,.1).box(.1,.012,.012,'#efe9dc',-.24,.615,.1);
 if(i==0){k.cyl(.07,.06,.014,'#c9a56b',-.08,Y,0,{seg:12});sp(.052,'#cbb896',-.08,Y+.02,0,{sy:.4});k.cyl(.026,.02,.04,'#3a2f2a',.07,Y,.03,{seg:8}).cyl(.022,.022,.004,'#6b4a2a',.07,Y+.038,.03,{seg:8}).box(.09,.006,.012,'#d9c08a',.09,Y,-.05,{ry:.5})}
 else if(i==1){for(const[x,z]of[[-.1,0],[0,.03],[.1,-.01]]){sp(.042,'#ead7ae',x,Y+.02,z,{sy:.5});sp(.03,'#b97a3c',x,Y+.034,z,{sy:.3})}k.box(.34,.008,.16,'#8a5a38',0,Y,0)}
 else if(i==2){k.box(.16,.05,.13,'#c79a5b',-.09,Y,0);for(const[x,z]of[[-.13,-.02],[-.05,-.02],[-.09,.03]])sp(.034,'#d8362e',x,Y+.075,z);for(const[x,z]of[[.06,0],[.13,.02]]){sp(.036,'#e0483c',x,Y+.034,z);k.cyl(.004,.004,.02,'#6b4a2a',x,Y+.066,z,{seg:5})}}
 else if(i==3){k.cyl(.08,.08,.05,'#c9a56b',0,Y,0,{seg:12}).cyl(.084,.084,.01,'#a97f4a',0,Y+.02,0,{seg:12});for(const[x,z]of[[-.035,-.02],[.035,-.02],[0,.035]])sp(.03,'#fff4e6',x,Y+.06,z,{sy:.7});for(const[x,y,r]of[[-.02,.14,.03],[.03,.2,.038],[-.01,.27,.03]])sp(r,'#ffffff',x,Y+y,0)}
 else if(i==4){for(const x of[-.09,.08]){k.cyl(.055,.048,.1,'#9a6a3c',x,Y,0,{seg:10}).cyl(.057,.057,.012,'#4f3420',x,Y+.02,0,{seg:10}).cyl(.057,.057,.012,'#4f3420',x,Y+.07,0,{seg:10}).cyl(.05,.05,.008,'#c9a56b',x,Y+.1,0,{seg:10})}}
 else if(i==5){for(const x of[-.11,-.05]){k.cyl(.02,.02,.08,'#4a2a5a',x,Y,0,{seg:8}).cyl(.008,.012,.045,'#4a2a5a',x,Y+.08,0,{seg:6}).cyl(.009,.009,.01,'#d9b44a',x,Y+.125,0,{seg:6})}for(const[x,y,z]of[[.07,.03,0],[.1,.03,.01],[.085,.03,-.03],[.085,.055,-.005],[.07,.055,.01],[.08,.078,0]])sp(.02,'#7b4fa3',x,Y+y,z);k.cyl(.004,.004,.03,'#3f7a3a',.08,Y+.09,0,{seg:5})}
 else if(i==6){k.box(.3,.02,.14,'#3a2f2a',0,Y,0);for(const x of[-.09,0,.09]){k.cyl(.012,.02,.09,'#6fb65c',x,Y+.025,0,{seg:7,rz:1.25});sp(.022,'#2f8a3a',x+.055,Y+.05,0,{sy:.6})}}
 else{k.box(.3,.03,.1,'#6b4a2a',0,Y,0);for(const x of[-.1,0,.1]){k.cyl(.005,.005,.17,'#d9c08a',x,Y+.02,0,{seg:5});k.add(new T.SphereGeometry(.034,8,6),'#b5763a',x,Y+.14,0,{sy:1.5,sz:.45})}}
 return k.geo()}
// 遠くの屋台(軽い形)
export function stallLo(i){const k=new Kit(),c=SHOPC[i],W='#fff6e6';
 if(i==12){k.box(.46,.045,.3,'#cfc8b8',0,0,0).box(.19,.2,.15,W,.11,.045,-.045).box(.24,.03,.2,c,.11,.245,-.045).box(.024,.38,.024,'#f2c230',-.29,0,.1).box(.13,.034,.022,'#2a2d33',-.29,.372,.1).box(.17,.024,.008,'#f2c230',-.29,.47,.1,{rz:.62}).box(.17,.024,.008,'#f2c230',-.29,.47,.1,{rz:-.62});return k.geo()}
 if(i>7){k.box(.46,.045,.3,'#8f6a42',0,0,0).box(.1,.36,.008,c,-.232,.26,.1);
  if(i==8){for(const[x,z,r]of[[-.1,-.04,.16],[.1,-.03,.14]])k.box(.03,.12,.03,'#80563a',x,.04,z).box(r,r,r,'#5fb350',x,.15,z).box(r*.5,r*.5,.012,'#e63f33',x,.19,z+r/2);k.box(.13,.06,.09,'#e0483c',.12,.045,.105)}
  else if(i==9)k.box(.4,.07,.22,'#7cb556',0,.045,-.02).box(.4,.03,.22,'#ffffff',0,.115,-.02).box(.1,.09,.1,'#b5afa3',.13,.045,.09);
  else if(i==10)k.box(.4,.014,.014,'#8a5a38',0,.27,-.04).box(.36,.13,.03,'#dcb235',0,.14,-.04).box(.12,.09,.1,'#dcb96e',.13,.045,.1);
  else k.box(.4,.05,.2,'#5fa04a',0,.285,-.02).box(.3,.05,.12,'#7b4fa3',0,.235,-.02).box(.02,.25,.02,'#8a6a4a',-.19,.045,.06).box(.02,.25,.02,'#8a6a4a',.19,.045,.06).box(.09,.05,.08,'#8a5fb5',.125,.045,.105);
  return k.geo()}
 k.box(.4,.19,.2,'#b98a5a',0,0,0);for(let j=0;j<5;j++)k.box(.092,.018,.3,j%2?W:c,(j-2)*.092,.425,0,{rx:.16});k.box(.1,.36,.008,c,-.232,.26,.1);return k.geo()}
