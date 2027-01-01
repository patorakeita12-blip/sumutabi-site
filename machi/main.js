// 長野県首都計画の町。数字や建物は town.json を書きかえるだけで変わる
import * as T from './three.min.js';
import * as MD from './models.js?v=9';
import * as HM from './homes.js?v=9';
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const get=async(u,k)=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error(u+' '+r.status);return r[k]()};
const D=await get('town.json','json');
let day=D.days.length-1,area=null;const A=Object.fromEntries(D.areas.map(a=>[a.id,a])),base=D.areas.find(a=>a.base);
// その日の住民数: 名前の出た場所の人を引いた残りが拠点に住む
const pop=(d,id)=>{const v=D.days[d],o=v.areas||{};return id==base.id?Math.max(0,v.residents-Object.values(o).reduce((a,b)=>a+b,0)):o[id]||0};
for(const a of D.areas){a.max=Math.max(...D.days.map((_,d)=>pop(d,a.id)));a.no=[]}
{let n=0;D.days.forEach((_,d)=>{for(const a of D.areas)while(a.no.length<pop(d,a.id))a.no.push({n:++n,d})})}

// ---- 下の説明欄(3Dが動かない環境でも読める) ----
function panel(){
 const LD=D.days.length-1,past=$('past');$('nowb').setAttribute('aria-pressed',day==LD);$('nowb').onclick=()=>{day=LD;sync()};
 if(!past.options.length){const o=el('option','','前の町を見る');o.value='';o.disabled=o.hidden=true;past.append(o);for(let i=LD-1;i>=0;i--){const o=el('option','',D.days[i].label+'の町');o.value=i;past.append(o)}past.onchange=()=>{day=+past.value;sync()}}
 past.value=day==LD?'':day;past.classList.toggle('on',day!=LD);
 const B=$('body'),q=[];
 if(area){const a=A[area],n=pop(day,area),r=el('div','row');r.append(el('h2','',a.plan&&!n?a.name:`${a.name}　${n}人`));q.push(r,el('p','now',!n&&!a.plan?'まだ誰も住んでいません。':day==D.days.length-1?a.about:`${D.days[day].label}の時点の町です。`));
  const bs=D.buildings.filter(b=>!b.nature&&b.area==area&&b.day!=null&&b.day<=day&&!(b.end<=day)),pl=D.buildings.filter(b=>b.area==area&&b.tag&&b.planDay!=null&&b.planDay<=day&&!(b.day<=day)&&!(b.planEnd<=day));
  const list=(h,x)=>{if(!x.length)return;q.push(el('h3','',h));const u=el('ul','li');x.forEach(b=>{const l=el('li');l.append(el('b','',b.name),el('span','',b.why));u.append(l)});q.push(u)};
  list('建ったもの',bs);list('投票中の計画',pl);
  if(a.voices.length&&n&&day==D.days.length-1){q.push(el('h3','','届いたコメント'));a.voices.forEach(v=>q.push(el('p','voice',`「${v}」`)))}
 }else{const d=D.days[day];q.push(el('p','when',day==D.days.length-1?D.updated+'の集計':d.label+'の町'),el('h2','',d.text));if('visitors' in d)q.push(el('p','',d.visitors==null?'2日目からの新ルール。動画のいいね1つにつき、観光客が1人やって来ます。人数は集計してから反映します。':d.visitNote||`いいねの数だけ、観光客が${d.visitors.toLocaleString('ja-JP')}人来ています。`));
  if(d.budget)q.push(el('p','voice',`県の予算　${d.budget}`),el('p','res',d.budgetNote));D.votes.filter(v=>v.day<=day).sort((a,b)=>b.day-a.day).forEach(v=>{const s=el('section','vt'),done=!v.open&&v.day<day;s.append(el('h3','',(done?'':'投票中　')+v.title));
   if(done){const m=Math.max(1,...v.options.map(o=>o.n));v.options.forEach(o=>{const r=el('div','op'+(o.win?' win':'')),b=el('span','b'),i=el('i');i.style.width=o.n/m*100+'%';b.append(i);r.append(el('span','',o.name),b,el('span','',o.n+'票'));s.append(r)});s.append(el('p','res',v.result))}
   else{const c=el('div','cand');v.options.forEach(o=>{if(!o.area){c.append(el('span','voice',o.name));return}const b=el('button','',o.name);b.type='button';b.onclick=()=>go(o.area,o.spot);c.append(b)});s.append(c);if(v.open)s.append(el('p','res',v.result))}q.push(s)});
  const t=el('details');t.append(el('summary','','この町について'));for(const x of['YouTubeの企画「長野県首都計画」で、チャンネル登録1人につき家が1軒建ち、コメントの投票で次につくるものが決まります。',`人数と票は${D.updated}時点です。`,'企画の中だけの町です。実際の行政や施設とは関係ありません。建物は簡略化しています。','地形は国土地理院の標高タイル、県境と日本列島の形はNatural Earthのデータを加工して作成しています。'])t.append(el('p','',x));const p=el('p'),l=el('a','','すむたびのホームへ');l.href='https://sumutabi.jp/';p.append(l);const gp=el('p'),ga=el('a','','Google アナリティクス');ga.href='https://policies.google.com/technologies/partner-sites?hl=ja';gp.style.fontSize='11px';gp.append('アクセス数の計測に',ga,'（Cookie）を使っています');t.append(p,gp);q.push(t)}
 B.replaceChildren(...q);B.scrollTop=0}
let shown=0;const cnt=()=>{const to=D.days[day].residents,f=shown,t0=performance.now();cancelAnimationFrame(cnt.r);if(calm){$('n').textContent=shown=to;return}const k=()=>{const u=ss(0,900,performance.now()-t0);shown=Math.round(mix(f,to,u));$('n').textContent=shown.toLocaleString('ja-JP');if(u<1)cnt.r=requestAnimationFrame(k)};k()};
const vis=()=>{const v=D.days[day].visitors;$('vp').hidden=!v;$('v').textContent=(v||0).toLocaleString('ja-JP')};let sync=()=>{panel();cnt();vis()},go=id=>{area=id;panel()};
sync();

try{await world()}catch(e){console.error(e);$('msg').textContent='この端末では3Dを表示できませんでした。町のようすは下の説明で見られます。'}

async function world(){
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;let dpr=Math.min(devicePixelRatio,3),fn=0,slow=0,every=2;
const S=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,1400);
S.add(new T.HemisphereLight(0xe8f6ff,0x9a8f6a,1.75));const sun=new T.DirectionalLight(0xfff0d8,2.7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;S.add(sun,sun.target);
// ---- 地形: 県境で切り抜いた厚みのある模型 ----
const m={w:597,h:768,cx:132,cy:124,cw:349,ch:560,x0:1802,y0:794,tx:14,ty:18,z:11},n=2**m.z,SC=20/m.ty,TW=m.tx*SC,TH=20,VX=SC/(40075016*Math.cos(36.1*Math.PI/180)/n)*2.6;
const buf=await get('terrain.bin','arrayBuffer'),N=m.cw*m.ch,hh=new Uint16Array(buf,0,N),mk=new Uint8Array(buf,N*2,N);
const X=i=>((i+m.cx+.5)/m.w-.5)*TW-.35,Zz=j=>((j+m.cy+.5)/m.h-.5)*TH-.9; // 県の真ん中を原点に寄せる
const gi=x=>((x+.35)/TW+.5)*m.w-.5-m.cx,gj=z=>((z+.9)/TH+.5)*m.h-.5-m.cy;
const raw=(x,z)=>{const u=cl(gi(x),0,m.cw-1.01),v=cl(gj(z),0,m.ch-1.01),i=u|0,j=v|0,a=u-i,b=v-j,q=(i,j)=>hh[j*m.cw+i];return((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)/8*VX};
const K=.16,Z0=3.2,PT=1.45,PX=.95;
for(const a of D.areas){a.x=((a.lon+180)/360*n-m.x0)/m.tx*TW-TW/2-.35;a.z=((1-Math.asinh(Math.tan(a.lat*Math.PI/180))/Math.PI)/2*n-m.y0)/m.ty*TH-TH/2-.9;a.y=raw(a.x,a.z)+.015;if(a.low)a.y=base.y+.03;
 const land=D.buildings.some(b=>b.area==a.id&&b.type=='station')&&!a.base,spa=D.buildings.some(b=>b.area==a.id&&b.type=='onsen');a.z0=a.base?Z0:land?2.05:.3;a.k=K;a.e=1;a.nb=0;a.cols=Math.max(1,Math.ceil(Math.sqrt(a.max/(spa?6:2.4))));a.rows=Math.max(1,Math.ceil(a.max/(a.cols*2)));
 const ski=D.buildings.some(b=>b.area==a.id&&b.type=='ski');const show=D.buildings.filter(b=>b.area==a.id&&MD.SHOW[b.type]&&b.type!='ski');let back=a.base?-2.3:land?-1.6:-1.0,front=a.z0+a.rows*PT+(a.base?4.1:0);for(const b of show)front=Math.max(front,b.at[2]+2.2);
 if(a.base&&a.max>200){let best=null;for(let k=K;k>.02&&!best;k-=.001)for(let c=5;c<60;c++){if(k*(c*PX+.6)>1.2)break;const nf=Math.floor((3.3/k-a.z0-4.1)/PT),nb=Math.max(0,Math.floor((1.5/k-4.6)/PT)+1);if(nf>0&&(nf+nb)*2*c>=a.max&&(!best||c<best.c))best={k,c,nf,nb}}
  a.k=best.k;a.cols=best.c;a.rows=best.nf;a.nb=Math.max(0,Math.ceil(a.max/(a.cols*2))-a.rows);front=a.z0+a.rows*PT+4.1;back=-(a.nb?4.6+(a.nb-1)*PT:2.3)}
 a.rz=a.z0+a.rows*PT+1.75;a.mid=(back+front)/2;a.r=Math.max((front-back)/2,a.base&&a.max>200?0:a.cols*PX+.9,Math.max(a.base?4:land?2.1:1,show.length?5.3:spa&&!a.base?4.5:0,ski?2.9:0))*a.k*1.12;if(a.base&&a.max>200)a.e=Math.min(1,Math.max(a.cols*PX+2.6,6.6)*a.k*1.12/a.r);
 a.cx=a.x+Math.sin(a.turn)*a.mid*a.k;a.cz=a.z+Math.cos(a.turn)*a.mid*a.k}
// 町の中心からの遠さ(町のはしで a.r になる)。細長い町は角の丸い四角で測る
const ad=(a,x,z)=>{const u=x-a.cx,w=z-a.cz;if(a.e==1)return Math.hypot(u,w);const q=Math.cos(a.turn),t=Math.sin(a.turn);return(((u*q-w*t)/a.e)**4+(u*t+w*q)**4)**.25};
const hAt=(x,z)=>{let y=raw(x,z);for(const a of D.areas){const d=ad(a,x,z);if(d<a.r*1.35)y=mix(a.y,y,ss(a.r,a.r*1.35,d))}return y};
const inside=(x,z)=>{const i=Math.round(gi(x)),j=Math.round(gj(z));return i>3&&j>3&&i<m.cw-4&&j<m.ch-4&&mk[j*m.cw+i]>200};
{const pos=[],uv=[],idx=[],id=new Map(),wall=[],wc=[],W=m.cw,mv=(i,j)=>mk[j*W+i]/255-.5;
 const V=(key,u,v)=>{let k=id.get(key);if(k==null){k=pos.length/3;id.set(key,k);const x=X(u),z=Zz(v);pos.push(x,hAt(x,z),z);uv.push((u+.5)/m.cw,1-(v+.5)/m.ch)}return k};
 const BY=-1.15,top=new T.Color('#7ba648'),e1=new T.Color('#b07c4a'),e2=new T.Color('#7d5534');
 for(let j=0;j<m.ch-1;j++)for(let i=0;i<W-1;i++){const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],v=c.map(p=>mv(...p));if(v.every(x=>x<=0))continue;const P=[];
  for(let k=0;k<4;k++){const q=(k+1)%4,[a,b]=c[k],[d,e]=c[q];if(v[k]>0)P.push([V(b*W+a,a,b),0]);if(v[k]>0!=v[q]>0){const t=v[k]/(v[k]-v[q]),f=a==d?`v${a},${Math.min(b,e)}`:`h${Math.min(a,d)},${b}`;P.push([V(f,mix(a,d,t),mix(b,e,t)),v[k]>0?1:2])}}
  for(let k=1;k<P.length-1;k++)idx.push(P[0][0],P[k][0],P[k+1][0]);
  for(let k=0;k<P.length;k++)if(P[k][1]==1&&P[(k+1)%P.length][1]==2)wall.push([P[k][0],P[(k+1)%P.length][0]])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const tx=await new T.TextureLoader().loadAsync('terrain.jpg');tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const tm=new T.MeshStandardMaterial({map:tx,roughness:.95}),lawn=D.areas.map(a=>new T.Vector3(a.cx,a.cz,a.r)),lawn2=D.areas.map(a=>new T.Vector3(Math.cos(a.turn),Math.sin(a.turn),a.e));
 tm.onBeforeCompile=q=>{q.uniforms.lw={value:lawn};q.uniforms.le={value:lawn2};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;uniform vec3 lw[${lawn.length}],le[${lawn.length}];float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`).replace('#include <map_fragment>',`#include <map_fragment>
float lk=0.;for(int i=0;i<${lawn.length};i++){vec2 o=vP.xz-lw[i].xy;float d=length(o)/lw[i].z;if(le[i].z<.999){vec2 w=vec2((o.x*le[i].x-o.y*le[i].y)/le[i].z,o.x*le[i].y+o.y*le[i].x)/lw[i].z;w*=w;d=pow(dot(w,w),.25);}lk=max(lk,1.-smoothstep(.82,1.22,d+.12*(ns(vP.xz*9.)-.5)));}
float n1=ns(vP.xz*16.)*.6+ns(vP.xz*47.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.21,.47,.09),vec3(.33,.60,.14),smoothstep(.25,.75,n1)),lk*.92*(1.-smoothstep(-.02,.06,diffuseColor.b-diffuseColor.g)));
diffuseColor.rgb*=1.+(1.-smoothstep(1.,4.,length(vViewPosition)))*.16*(ns(vP.xz*90.)*.5+ns(vP.xz*230.)*.5-.5);`)};
 const t=new T.Mesh(g,tm);t.receiveShadow=true;S.add(t);
 const wp=[];for(const[a,b]of wall){const p=k=>pos.slice(k*3,k*3+3),A1=p(a),B1=p(b),ys=(y,f)=>mix(y,BY,f),st=[0,.07,.45,1],cs=[top,e1,e2];for(let s=0;s<3;s++){const q=(P,f)=>[P[0],ys(P[1],f),P[2]],a0=q(A1,st[s]),b0=q(B1,st[s]),a1=q(A1,st[s+1]),b1=q(B1,st[s+1]);wp.push(...a0,...a1,...b1,...a0,...b1,...b0);for(let i=0;i<6;i++)wc.push(cs[s].r,cs[s].g,cs[s].b)}}
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wp,3));wg.setAttribute('color',new T.Float32BufferAttribute(wc,3));wg.computeVertexNormals();S.add(new T.Mesh(wg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})))}
// ---- まわりの日本列島(形だけ) ----
const LAND=-.62;let JB=[-4.5,4.5,-7,7];
try{const J=await get('japan.json','json'),L=[],G=['#a9d48a','#b7dc97','#9ccb7f','#c3e2a2','#aed69a'],c=new T.Color(),side=new T.Color('#b98a5c');
 J.forEach((o,k)=>{for(const p of o.p){const q=[];for(let i=0;i<p.length;i+=2)q.push(new T.Vector2(p[i],-p[i+1]));let g=new T.ExtrudeGeometry(new T.Shape(q),{depth:.55,bevelEnabled:false});if(g.index)g=g.toNonIndexed();g.rotateX(-Math.PI/2);g.translate(0,LAND-.55,0);const N=g.attributes.normal,C=new Float32Array(N.count*3);for(let i=0;i<N.count;i++){c.set(G[(k*2+(k/5|0))%5]);if(N.getY(i)<.5)c.copy(side);C.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T.BufferAttribute(C,3));g.deleteAttribute('uv');L.push(g);for(let i=0;i<p.length;i+=2){JB[0]=Math.min(JB[0],p[i]);JB[1]=Math.max(JB[1],p[i]);JB[2]=Math.min(JB[2],p[i+1]);JB[3]=Math.max(JB[3],p[i+1])}}});
 const m=new T.Mesh(T.mergeGeometries(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));m.receiveShadow=true;S.add(m)}catch(e){console.warn('日本列島なし',e)}
await Promise.race([document.fonts.load('900 60px "M PLUS Rounded 1c"','長野県首都計画本部山賊焼き').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);

// ---- 町 ----
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}),tint=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
tint.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float tint;attribute vec3 cA,cB;').replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb*=tint>1.5?cB:tint>.5?cA:vec3(1.);')};
const mesh=(g,p,mt=mat)=>{const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const STEAM=[],FANS=[],sign=(s,w,h,p,x,y,z,bg='#d8362e')=>{const c=document.createElement('canvas');c.width=1536;c.height=768*h/w;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#fff';g.lineWidth=24;g.strokeRect(24,24,c.width-48,c.height-48);g.fillStyle='#fff';let f=c.height*.6;g.font=`900 ${f}px "M PLUS Rounded 1c",sans-serif`;f*=Math.min(1,(c.width-180)/g.measureText(s).width);g.font=`900 ${f}px "M PLUS Rounded 1c",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,c.width/2,c.height/2+f*.05);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));q.position.set(x,y,z);p.add(q)};
// 諏訪湖の場所(町が広がっても畑を湖に置かない)
const LAKE={x:((138.082+180)/360*n-m.x0)/m.tx*TW-TW/2-.35,z:((1-Math.asinh(Math.tan(36.048*Math.PI/180))/Math.PI)/2*n-m.y0)/m.ty*TH-TH/2-.9};
const things=[],spin=[],P0=new T.Vector3();
for(const a of D.areas){a.g=new T.Group();a.g.position.set(a.x,a.y,a.z);a.g.rotation.y=a.turn;a.g.scale.setScalar(a.k);S.add(a.g);
 if(a.max){const used=d=>Math.min(a.rows,Math.ceil(pop(d,a.id)/(a.cols*2))),ub=d=>Math.max(0,Math.ceil(pop(d,a.id)/(a.cols*2))-a.rows);for(const u of new Set(D.days.map((_,d)=>ub(d))))if(u){const q=mesh(MD.ground(a.cols,u,-3.6-(u-1)*PT,PT,PX),a.g);q.castShadow=false;things.push({o:q,on:d=>ub(d)==u,k:0,flat:1})}for(const u of new Set(D.days.map((_,d)=>used(d))))if(u){const q=mesh(MD.ground(a.cols,a.rows,a.z0,PT,PX,u),a.g);q.castShadow=false;things.push({o:q,on:d=>used(d)==u,k:0,flat:1})}}
 if(a.base)for(const[x,z,v]of[[-1,.2,0],[1,.2,1],[-1,1.8,3],[1,1.8,2]]){a.g.updateMatrixWorld();const w=a.g.localToWorld(new T.Vector3(x*(a.cols*PX+1.4),0,a.z0+z+.3));if(Math.hypot(w.x-LAKE.x,w.z-LAKE.z)<.6)continue;const f=mesh(MD.field(v),a.g);f.position.set(x*(a.cols*PX+1.4),.01,a.z0+z+.3);things.push({o:f,on:d=>pop(d,a.id)>20,k:0})}}
const SPOT={river:0,nawate:-1.3,nakamachi:1.45};
const GH=new T.MeshBasicMaterial({color:0x58a6ff,transparent:true,opacity:.2,depthWrite:false}),GL=new T.LineBasicMaterial({color:0x1f6be0,transparent:true,opacity:.75});
// 建物の屋根の高さを、上から見たます目に写しておく(カメラが建物の中に入らないように)
const roof=g=>{const N=56,C=.2,q=g.attributes.position,I=g.index,n=I?I.count:q.count,H=new Float32Array(N*N),v=i=>{const k=I?I.getX(i):i;return[q.getX(k),q.getY(k),q.getZ(k)]};
 for(let i=0;i<n;i+=3){const a=v(i),b=v(i+1),c=v(i+2);for(let u=0;u<=4;u++)for(let w=0;w<=4-u;w++){const e=4-u-w,p=[0,1,2].map(k=>(a[k]*u+b[k]*w+c[k]*e)/4),x=Math.round(p[0]/C+N/2),z=Math.round(p[2]/C+N/2);if(x>1&&z>1&&x<N-2&&z<N-2)H[z*N+x]=Math.max(H[z*N+x],p[1])}}
 const wide=(S,f)=>{const o=new Float32Array(N*N);for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){let m=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)m=f(m,S[(z+j)*N+x+i]);o[z*N+x]=m}return o};
 const G=wide(wide(H,Math.max),(a,b)=>a+b/9);return(x,z)=>{const u=cl(x/C+N/2,0,N-1.01),w=cl(z/C+N/2,0,N-1.01),i=u|0,j=w|0,a=u-i,b=w-j;return(G[j*N+i]*(1-a)+G[j*N+i+1]*a)*(1-b)+(G[(j+1)*N+i]*(1-a)+G[(j+1)*N+i+1]*a)*b}};
for(const b of D.buildings){const a=A[b.area],plan=b.planDay!=null&&b.day==null,g=MD[b.type](plan,b.style||b.water),h=new T.Group();a.g.add(h);const o=mesh(g,h);
 if(b.type=='shop'){h.position.set(-(a.cols*PX+1.45),0,a.z0-1.35);h.rotation.y=.45;sign('山賊焼き',.95,.27,h,0,.87,.62)}
 if(SPOT[b.type]!=null)h.position.z=a.rz+SPOT[b.type];b.g=h;
 if(b.at)h.position.set(...b.at);if(b.type=='vault'){h.position.set(1.15,0,a.rz+1.15);h.rotation.y=-.12;sign('県の金庫',.9,.22,h,0,1.04,.03);sign('予算 '+b.money,.56,.13,h,0,.665,.262)}if(b.type=='onsen'&&!plan){sign('ゆ',.3,.24,h,.55,.86,-.4);b.h=h}
 if(b.type=='power'){h.rotation.y=.16;sign('温泉発電所',1.36,.3,h,0,1.14,.16,'#0f6a70');const f=new T.Group();f.position.set(.36,.3,.41);h.add(f);mesh(MD.fan(),f);FANS.push({o:f,fan:1})}if(b.type=='ashiyu')sign('足湯',.5,.18,h,0,.83,.47,'#3b57a6');if(!plan||MD.SHOW[b.type])for(const e of MD.STEAM[b.type]||[])STEAM.push({b,h,e});
 if(b.type=='castle')sign('長野県首都計画 本部',2.1,.4,h,-1.35,.36,1.42);
 if(b.day!=null)things.push({o:h,on:d=>d>=b.day&&!(d>=b.end),k:0});
 if(b.day!=null&&b.type!='river')b.hm=roof(g);
 if(b.planDay!=null&&b.day==null){if(MD.SHOW[b.type]){const[w,t,l,q]=MD.SHOW[b.type];h.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,t,l)),GL).translateY(t/2).translateZ(q))}else{o.material=GH;o.castShadow=o.receiveShadow=false;h.add(new T.LineSegments(new T.EdgesGeometry(g,50),GL))}things.push({o:h,on:d=>d>=b.planDay&&!(d>=b.planEnd),k:0});a.vote=b}
 if(b.type=='station'){h.rotation.y=0;sign(b.stop,.62,.2,h,0,b.style=='nagano'?.98:.72,b.style=='nagano'?.02:-.02);h.children.at(-1).position.set(-.95,.36,.32);if(b.at)h.position.set(...b.at)}
 // 投票で勝った建物も、前の日を見るときは設計図で出す
 if(b.day!=null&&b.planDay!=null){const G2=new T.Group(),pg=MD[b.type](true,b.style||b.water);G2.position.copy(h.position);a.g.add(G2);G2.add(new T.Mesh(pg,GH),new T.LineSegments(new T.EdgesGeometry(pg,50),GL));things.push({o:G2,on:d=>d>=b.planDay&&d<b.day,k:0})}}
// 家と人。1軒ずつ形、色、向き、庭がちがう
const inst=(g,c,mt=tint)=>{const n=Math.max(1,c);if(mt===tint)for(const k of['cA','cB'])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3));const q=new T.InstancedMesh(g,mt,n);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.count=c;S.add(q);return q},co=new T.Color(),paint=(q,k,i,c)=>{co.set(c);q.geometry.attributes[k].setXYZ(i,co.r,co.g,co.b)},pool=(make,list,key)=>{const by=new Map();for(const h of list){const v=h[key];if(!by.has(v))by.set(v,[]);h['_'+key]=by.get(v).push(h)-1}return new Map([...by].map(([v,l])=>[v,inst(make(v),l.length)]))};
const RC=['#ee6a35','#2aa99e','#dd4038','#f4b93c','#4088cc','#8f70da','#5fb04f','#ea8cab'],WC=['#fffaf0','#fbeccb','#fdeef0','#eaf5ee','#eef1fb','#fff3d8'],PC=['#e74c3c','#3f97d8','#3fbf74','#f5a02d','#9b6bc4','#27b9a0','#ec5a9c','#fff2d6'],HC=['#33241c','#5b3a26','#20201f','#8a5a34','#c58a45'],LIKE={karuizawa:[3,6,9,14,14],iida:[7],nagano:[7,1],ueda:[13],suwa:[12],nakano:[11]};
// 線路の道すじ。拠点の町のはしから、行き先の駅のホームまで
const RAIL=D.buildings.filter(b=>b.path).map(b=>{const a=A[b.area],X1=Math.max(9.4,base.cols*PX+1.5);if(base.nb)b.path=[...b.path.slice(0,3),[X1-.6,0,-.1],...(b.area=='nagano'?[[X1+.2,0,-2.4],[X1+.2,0,-5.5],[X1-.2,0,-4.6-base.nb*PT]]:[[X1+2,0,-1.4]])];const W=(x,z)=>a.g.localToWorld(new T.Vector3(x,0,z)),q=x=>W(x,a.z0>1?.74:.74);a.g.updateMatrixWorld();base.g.updateMatrixWorld();const e=q(-2.4),d=new T.Vector3(a.cx-base.cx,0,a.cz-base.cz).normalize(),S0=b.path.map(p=>base.g.localToWorld(new T.Vector3(...p))),m=S0.at(-1).clone().lerp(q(-5.5),.5).add(new T.Vector3(d.z,0,-d.x).multiplyScalar(b.bend||0)),c=new T.CatmullRomCurve3([...S0,m,q(-5.5),e,q(0),q(2.2)],false,'centripetal'),n=Math.round(c.getLength()/.022),P=c.getSpacedPoints(n);let y=P.map(p=>hAt(p.x,p.z));for(let t=0;t<14;t++)y=y.map((v,i)=>Math.max(hAt(P[i].x,P[i].z),(y[Math.max(0,i-1)]+v+y[Math.min(n,i+1)])/3));P.forEach((p,i)=>p.y=y[i]+.008);return{b,P}});
const SPA=D.buildings.filter(b=>b.type=='onsen'||MD.SHOW[b.type]).flatMap(b=>(b.type=='onsen'?[[0,.6]]:[[-.9,2.6],[.9,2.6],[0,4.2]]).map(([x,z])=>A[b.area].g.localToWorld(new T.Vector3(b.at[0]+x,0,b.at[2]+z)))),onRail=(x,z,w)=>SPA.some(p=>Math.hypot(p.x-x,p.z-z)<.42)||RAIL.some(r=>r.P.some((p,i)=>i%3==0&&Math.hypot(p.x-x,p.z-z)<w));
const homes=[];for(const a of D.areas){const r=MD.rng(a.max*7+3);let bag=[];for(let i=0;i<a.max;i++){const row=Math.floor(i/(a.cols*2)),c=i%(a.cols*2),s=c%2?1:-1;if(!bag.length){bag=[...Array(HM.HN).keys()];for(let j=bag.length-1;j>0;j--){const q=r()*(j+1)|0;[bag[j],bag[q]]=[bag[q],bag[j]]}}
 const L=LIKE[a.id],ty=L&&i<L.length?L[i]:bag.pop();homes.push({a,i,x:s*(.84+(c>>1)*PX)+(r()-.5)*.08,z:(row<a.rows?a.z0+row*PT:-3.6-(row-a.rows)*PT)+(r()-.5)*.06,ry:(r()-.5)*.3,sc:.94+r()*.13,ty,yd:r()*HM.yards.length|0,pv:r()*4|0,k:0,ph:r()*6.28,sp:.5+r()*.5,no:a.no[i],id:homes.length,at:0,rc:r()*8|0,wc:r()*6|0,hc:r()*5|0})}}
for(let i=1;i<homes.length;i++)if(homes[i].rc==homes[i-1].rc)homes[i].rc=(homes[i].rc+3)%8;
const HP=pool(HM.house,homes,'ty'),YP=pool(HM.yard,homes,'yd'),PP=pool(HM.person,homes,'pv');
for(const h of homes){const q=HP.get(h.ty);paint(q,'cA',h._ty,RC[h.rc]);paint(q,'cB',h._ty,WC[h.wc]);const p=PP.get(h.pv);paint(p,'cA',h._pv,PC[(h.id*5+2)%8]);paint(p,'cB',h._pv,HC[h.hc])}
const SP=STEAM.reduce((n,s)=>(s.i=n,n+s.e.n),0),SQ=inst(new T.IcosahedronGeometry(.1,2),SP,new T.MeshStandardMaterial({color:0xffffff,emissive:0xbfeef2,emissiveIntensity:.35,roughness:1,transparent:true,opacity:.72,depthWrite:false}));SQ.castShadow=false;
// 観光客(いいね1つ=1人)。多いときは一部だけ歩かせる
const VM=Math.min(200,Math.max(0,...D.days.map(d=>d.visitors||0))),VS=inst(HM.person(4),VM),VR=MD.rng(19),V=[...Array(VM)].map((_,i)=>{paint(VS,'cA',i,PC[(i*3+1)%8]);paint(VS,'cB',i,['#3f6fc4','#d8453b','#3f9a55'][i%3]);return{x:(VR()-.5)*.36,ph:VR()*2,sp:.03+VR()*.03}});
// りんごのロボ、動物、煙
const live=[...FANS],pose=(o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);return o},on1=d=>pop(d,base.id)>0;
const bot=new T.Group();{const g=HM.robot(),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.32});mesh(g.body,bot,m);const arm=mesh(g.arm,bot,m);arm.position.set(.17,.24,.02);bot.arm=arm;base.g.add(bot);bot.position.set(1.2,.1,1.4);bot.rotation.y=-.05;things.push({o:bot,on:d=>d>0,k:0,s:1.05})}
const pet=(g,x,z,ry,s=1)=>{const o=pose(mesh(g,base.g),x,.03,z,ry,s);things.push({o,on:on1,k:0,s});return o};
{const dg=HM.dog(),d2=HM.dog('#8a6a4c'),ct=HM.cat(),zz=q=>base.z0+q*PT+.62;for(const[x,q,v]of[[1.2,0,0],[-2.3,2,1],[3.1,3,0]])if(q<base.rows)live.push({o:pet(v?d2:dg,x,zz(q),1.57),x,w:.5,sp:.55,ph:x});for(const[x,q,ry]of[[-.42,1,.8],[1.66,2,-.5],[-3.2,0,.3],[.42,4,-.9]])if(q<base.rows)pet(ct,x,zz(q)-.12,ry)
 const wd=HM.duck(),dk=HM.duck('#f6d36b');for(const[a0,g]of[[2.4,wd],[2.62,wd],[.55,wd],[4.1,wd]]){const o=mesh(g,base.g);things.push({o,on:d=>d>=(D.buildings.find(b=>b.type=='castle')?.day??99),k:0,s:1.25});live.push({o,ring:a0})}for(const[x,g]of[[-3.4,wd],[-3.05,dk],[-2.85,dk],[3.3,dk]]){const o=mesh(g,base.g);things.push({o,on:d=>d>=(D.buildings.find(b=>b.type=='river')?.day??99),k:0,s:g===dk?.8:1.25});live.push({o,riv:x})}}
// 人は離れると面の少ない形に入れかえる
const CROWD=[...PP].concat([[4,VS]]).map(([v,q])=>{const hi=q.geometry,lo=HM.person(v,true);for(const k of['cA','cB'])lo.setAttribute(k,hi.attributes[k]);return{q,hi,lo}});
const FINE=[...PP.values(),...YP.values(),VS];const WOOD=[],SMK=homes.filter(h=>HM.SMOKE[h.ty]),SM=inst(new T.IcosahedronGeometry(.05,2),SMK.length*4,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62,depthWrite:false}));SM.castShadow=false;
// 森と雲
const ring=(a,t,d)=>{if(a.e==1)return[a.cx+Math.cos(t)*d,a.cz+Math.sin(t)*d];const c=Math.cos(t),s=Math.sin(t),m=(c**4+s**4)**-.25*d,u=c*m*a.e,w=s*m,q=Math.cos(a.turn),h=Math.sin(a.turn);return[a.cx+u*q+w*h,a.cz-u*h+w*q]};
{const r=MD.rng(77),L=[];let t=0;while(L.length<2600&&t++<60000){const x=(r()-.5)*9,z=(r()-.5)*15;if(!inside(x,z)||D.areas.some(a=>ad(a,x,z)<a.r*1.15))continue;const y=hAt(x,z),sl=Math.hypot(hAt(x+.05,z)-y,hAt(x,z+.05)-y)/.05,alt=raw(x,z)/VX;if(onRail(x,z,.11)||alt>2100||alt<300||sl<.12&&r()>.06||Math.hypot(x-(A.suwa?.x??99),z-(A.suwa?.z??99))<.55&&alt<770)continue;L.push([x,y,z,.055+r()*.05])}
 const kd=[[],[],[],[],[]];L.forEach((p,i)=>kd[p[1]/VX<900&&i%3==0||i%11==0?1:A.karuizawa&&Math.hypot(p[0]-A.karuizawa.x,p[2]-A.karuizawa.z)<1&&i%2?2:0].push(p));
 // 町のまわりの木と花
 for(const a of D.areas){const r2=MD.rng(a.id.length*97+a.max),v=a.id=='karuizawa'?2:a.id=='nagano'||a.id=='iida'?4:a.id=='ueda'?3:1;for(let i=0;i<(a.base?46:12);i++){const t=i*2.4+r2(),d=a.r*(1.0+r2()*.28),[x,z]=ring(a,t,d);if(inside(x,z)&&!onRail(x,z,.13)&&!D.areas.some(b=>b!=a&&ad(b,x,z)<b.r))kd[i%4==3?0:a.base?[1,1,3,4][i%4]:v].push([x,hAt(x,z),z,.055+r2()*.025])}}
 const M=new T.Matrix4();const cells=[];kd.forEach((l,v)=>{const by={};for(const p of l)(by[Math.floor(p[0]/3)+','+Math.floor(p[2]/3)]??=[]).push(p);for(const k in by)cells.push([by[k],v])});cells.forEach(([l,v])=>{const q=inst(HM.tree(v),l.length);l.forEach((p,i)=>{M.makeRotationY(i*1.7).scale(new T.Vector3(p[3]*2,p[3]*2*(.9+.25*((i*7)%5)/5),p[3]*2)).setPosition(p[0],p[1]-.005,p[2]);q.setMatrixAt(i,M);paint(q,'cA',i,['#3fa04f','#5bb450','#33894a','#7cc04e','#4aa85e'][i%5])});q.computeBoundingSphere();q.frustumCulled=true;WOOD.push(q)});
 {const F=[],G=[];for(const a of D.areas){const r2=MD.rng(a.max*13+5);for(let i=0;i<(a.base?620:150);i++){const t=r2()*6.283,d=Math.sqrt(r2())*a.r*1.12,[x,z]=ring(a,t,d);P0.set(x,a.y,z);a.g.worldToLocal(P0);const X=Math.abs(P0.x),Z1=P0.z;if(!inside(x,z)||Z1>a.z0-.9&&Z1<a.z0+a.rows*PT+.2&&X<a.cols*PX+.6||a.nb&&Z1<-3&&Z1>-4.6-a.nb*PT&&X<a.cols*PX+.6||a.base&&(Z1<2.9&&Math.hypot(P0.x/4.1,P0.z/2.6)<1||X<.5||Z1>a.rz-1.9&&Z1<a.rz+2.2&&X<6.5||X>a.cols*PX+.5&&X<a.cols*PX+2.4&&Z1>a.z0-.4&&Z1<a.z0+2.8))continue;(i%3?G:F).push([x,hAt(x,z),z,r2(),a.k])}}
  const g=inst(HM.tuft(),G.length),f=inst(HM.flower(),F.length);g.castShadow=f.castShadow=false;FINE.push(g,f);G.forEach((p,i)=>{const s=p[4]*(.9+p[3]*.6);g.setMatrixAt(i,M.makeRotationY(i).scale(P0.set(s,s,s)).setPosition(p[0],p[1],p[2]))});F.forEach((p,i)=>{const s=p[4]*(1+p[3]*.5);f.setMatrixAt(i,M.makeRotationY(i).scale(P0.set(s,s,s)).setPosition(p[0],p[1],p[2]));paint(f,'cA',i,['#ffffff','#ff9fc0','#ffd95a','#c9a2f2','#ff8f6b'][p[3]*5|0])})}
 // その土地らしい小物
 if(A.suwa){const x=((138.082+180)/360*n-m.x0)/m.tx*TW-TW/2-.35,z=((1-Math.asinh(Math.tan(36.048*Math.PI/180))/Math.PI)/2*n-m.y0)/m.ty*TH-TH/2-.9,o=pose(mesh(HM.swanBoat(),S),x,raw(x,z)+.004,z,.7,.13);live.push({o,boat:o.position.clone()})}
 if(A.nakano)for(const[x,z,s]of[[-.8,.2,1.3],[.9,1.2,1.1],[-.7,1.3,.9]])pose(mesh(HM.shrooms(),A.nakano.g),x,0,z,x,s);
 const cg=MD.cloud(),cm=new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.94});for(const[x,y,z,s]of[[-5.4,1.7,-3.2,.8],[5.2,2,-4.6,.95],[-5.2,1.3,3.2,.7],[5.4,1.2,2.6,.75],[.5,2.2,-8.6,.9]]){const c=new T.Mesh(cg,cm);c.position.set(x,y,z);c.scale.set(s,s*.7,s*.7);S.add(c);spin.push({c,x,p:x})}}

// ---- 線路と電車(計画中は青い設計図) ----
const railMat=[new T.MeshBasicMaterial({color:0x2f7df0,transparent:true,opacity:.62,depthWrite:false}),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false})],ironMat=[new T.MeshStandardMaterial({color:0xb9a78c,roughness:1}),new T.MeshStandardMaterial({color:0x6b4a30,roughness:.9})];
for(const R1 of RAIL.flatMap(r=>r.b.day!=null?[{...r,plan:true},{...r,plan:false}]:[{...r,plan:true}])){const{b,P,plan}=R1,g=new T.Group();S.add(g);const n=P.length,D1=i=>{const a=P[Math.max(0,i-1)],c=P[Math.min(n-1,i+1)],l=Math.hypot(c.x-a.x,c.z-a.z);return[-(c.z-a.z)/l,(c.x-a.x)/l]};
 const band=(o,w,dy)=>{const v=[];for(let i=0;i<n-1;i++){const a=P[i],c=P[i+1],[x,z]=D1(i),[u,q]=D1(i+1),A=(p,x,z,e)=>[p.x+x*(o+e*w),p.y+dy,p.z+z*(o+e*w)],a0=A(a,x,z,-1),a1=A(a,x,z,1),c0=A(c,u,q,-1),c1=A(c,u,q,1);v.push(...a0,...a1,...c1,...a0,...c1,...c0)}return v},
  tie=(w,l,st,dy)=>{const v=[];for(let i=1;i<n-1;i+=st){const p=P[i],[x,z]=D1(i),A=(e,f)=>[p.x+x*e*w+z*f*l,p.y+dy,p.z+z*e*w-x*f*l];v.push(...A(-1,-1),...A(1,-1),...A(1,1),...A(-1,-1),...A(1,1),...A(-1,1))}return v},
  put1=(v,m)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.computeVertexNormals();m.side=T.DoubleSide;const o=new T.Mesh(q,m);o.receiveShadow=!plan;g.add(o)};
 if(plan){put1(band(0,.045,.004),railMat[0]);put1(tie(.026,.007,2,.007),railMat[1])}else{put1(band(0,.04,.003),ironMat[0]);put1(tie(.03,.005,1,.006),ironMat[1]);put1([...band(-.017,.0035,.011),...band(.017,.0035,.011)],new T.MeshStandardMaterial({color:0x8d95a3,roughness:.4}))}
 const cars=[];for(let i=0;i<3;i++){const c=new T.Group(),q=MD.train(b.color,i!=1);const o=new T.Mesh(q,plan?new T.MeshBasicMaterial({color:0x4f9bff,transparent:true,opacity:.5}):mat);o.castShadow=!plan;c.add(o);if(plan)c.add(new T.LineSegments(new T.EdgesGeometry(q,40),GL));if(i==2)o.rotation.y=c.children.at(-1).rotation.y=Math.PI;c.scale.setScalar(K*.8);g.add(c);cars.push(c)}
 things.push({o:g,rail:1,on:d=>!plan?d>=b.day:d>=b.planDay&&!(d>=b.planEnd)&&!(d>=b.day),k:0});let L1=[0];for(let i=1;i<n;i++)L1.push(L1[i-1]+P[i].distanceTo(P[i-1]));live.push({o:g,cars,P,L1})}

// ---- カメラ ----
const O={target:new T.Vector3(),minDistance:.3,maxDistance:30};let vw=1,vh=1,fr={w:1,h:1},off=[0,0],mvd=false;
const size=()=>{vw=innerWidth;vh=innerHeight;const s=document.querySelector('.sheet').getBoundingClientRect(),wide=vw>=800;R.setPixelRatio(dpr);R.setSize(vw,vh,false);const t=wide?0:58,px=wide?s.left:vw,py=wide?vh:s.top;fr={w:px,h:Math.max(120,py-t)};cam.aspect=vw/vh;off=[(vw-px)/2,(vh-(t+py))/2];if(!run||calm)shift(1)};
const shift=k=>{const o=shift.o||=[...off];o[0]+=(off[0]-o[0])*k;o[1]+=(off[1]-o[1])*k;cam.setViewOffset(vw,vh,o[0],o[1],vw,vh);cam.updateProjectionMatrix()};
// 見せたい幅と高さが、説明欄に隠れない範囲へ収まる距離
const dist=(w,h)=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/t*vh/fr.h,w/2/t*vh/fr.w)};
const view=(id,sp)=>{if(sp){const b=D.buildings.find(b=>(b.id||b.type)==sp),a=A[b.area],p=b.g.localToWorld(new T.Vector3(0,MD.SHOW[b.type]?.6:.3,MD.SHOW[b.type]?-.3:0));return{t:p,d:dist((MD.SHOW[b.type]?6.2:9.5)*a.k,5*a.k),p:MD.SHOW[b.type]?1.17:1.02,z:a.turn+.22}}if(!id)return{t:new T.Vector3(0,-.1,.75),d:dist(9.6,13.4),p:.72,z:.0};const a=A[id];return{t:new T.Vector3(a.cx,a.y+.12,a.cz),d:dist(a.r*(a.base?1.42:2.0),a.r*(a.base?1.42:2.1)),p:.98,z:a.turn+.32}};
let fly=null,vel=[0,0,0,0];const put=(t,d,p,z)=>{O.target.copy(t);cam.position.set(t.x+d*Math.sin(p)*Math.sin(z),t.y+d*Math.cos(p),t.z+d*Math.sin(p)*Math.cos(z));cam.lookAt(t)};
const to=(id,now,sp)=>{const v=view(id,sp);O.maxDistance=Math.max(view(null).d*1.25,dist(JB[1]-JB[0],JB[3]-JB[2])*.95);mvd=false;want=null;$('all').hidden=!id;vel=[0,0,0,0];if(now||calm){put(v.t,v.d,v.p,v.z);return}const o=cam.position.clone().sub(O.target),d=o.length();let z=Math.atan2(o.x,o.z);z=v.z+Math.atan2(Math.sin(z-v.z),Math.cos(z-v.z));fly={t0:performance.now(),T:1500,a:{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z},b:v}};
// 指とマウスの操作。1本指=つかんで動かす、2本指=寄る・ひねって回す・そろえて上下で傾ける、2回たたく=そこへ寄る。マウスは左で回す、右で動かす
let want=null; // 指で決めた視点。建物をよけるときは、描くときだけ上から見る
const cur=()=>{if(want)return{...want,t:want.t.clone()};const o=cam.position.clone().sub(O.target),d=o.length();return{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z:Math.atan2(o.x,o.z)}};
const OB=new T.Vector3(),block=(x,z)=>{let m=0;for(const a of D.areas){if(ad(a,x,z)>a.r*1.5)continue;const m0=m;m=0;a.g.worldToLocal(OB.set(x,a.y,z));const X=OB.x,Z=OB.z;for(const h of homes)if(h.a==a&&h.k>.5)m=Math.max(m,1.0*h.sc*(1-ss(.35,.8,Math.hypot(X-h.x,Z-h.z))));for(const b of D.buildings)if(b.hm&&b.day<=day&&!(b.end<=day)&&A[b.area]==a){a.g.localToWorld(OB.set(X,0,Z));b.g.worldToLocal(OB);m=Math.max(m,b.hm(OB.x,OB.z))}m=Math.max(m0,m*a.k)}return m};
const fix=c=>{c.d=cl(c.d,O.minDistance,O.maxDistance);c.p=cl(c.p,.12,1.42);c.t.x=cl(c.t.x,JB[0],JB[1]);c.t.z=cl(c.t.z,JB[2],JB[3]);return c};
const set=c=>{want=fix(c);put(c.t,c.d,c.p,c.z);cam.updateMatrixWorld();if(!mvd){mvd=true;$('all').hidden=false}wake()};
const RY=new T.Raycaster(),N2=new T.Vector2(),hit=(x,y)=>{RY.setFromCamera(N2.set(x/vw*2-1,1-y/vh*2),cam);const{origin:o,direction:d}=RY.ray,k=(O.target.y-o.y)/d.y;return d.y<-.12&&k<cam.position.distanceTo(O.target)*3?o.clone().addScaledVector(d,k):null};
// 画面の点(x,y)の地面を中心に、k倍の距離にして、aだけ回す
const about=(x,y,k,a)=>{const c=cur(),P=hit(x,y)||c.t.clone();k=cl(c.d*k,O.minDistance,O.maxDistance)/c.d;const u=(c.t.x-P.x)*k,w=(c.t.z-P.z)*k,q=Math.cos(a),s=Math.sin(a);c.t.x=P.x+u*q+w*s;c.t.z=P.z-u*s+w*q;c.d*=k;c.z+=a;if(k<1&&c.d<3&&c.p<1.12)c.p+=(1.12-c.p)*(1-k)*.7;if(k>1&&c.d>3&&c.p>.95)c.p+=(.95-c.p)*(1-1/k)*.7;return c};
const slide=(x0,y0,x1,y1)=>{const c=cur(),a=hit(x0,y0),b=hit(x1,y1);let dx,dz;if(a&&b){dx=a.x-b.x;dz=a.z-b.z}else{const u=2*c.d*Math.tan(cam.fov*Math.PI/360)/vh,r=(x0-x1)*u,f=(y0-y1)*u/Math.max(.3,Math.cos(c.p));dx=r*Math.cos(c.z)+f*Math.sin(c.z);dz=-r*Math.sin(c.z)+f*Math.cos(c.z)}c.t.x+=dx;c.t.z+=dz;set(c);return[dx,dz]};
const turn=(dx,dy)=>{const c=cur(),k=3.8/vh;c.z-=dx*k;c.p-=dy*k;set(c)};
{const F=new Map(),map=$('map');let two=null,lock=false,far=false,tap=null,log=[];
 // 指を離したあとのすべりは、最後の0.1秒の速さで決める
 const note=(t,v)=>{log.push([t,...v]);while(log.length&&t-log[0][0]>100)log.shift()},glide=t=>{const l=log.filter(q=>t-q[0]<100),T1=Math.max(50,l.length?t-l[0][0]:0);log=[];return calm||l.length<2?[0,0,0,0]:[1,2,3,4].map(i=>l.reduce((a,q)=>a+q[i],0)/T1)};
 const stop=()=>{if(fly){want=null;const c=cur();if(mvd)want=c;fly=null}vel=[0,0,0,0]},pair=()=>{const[a,b]=[...F.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,l:Math.max(24,Math.hypot(a.x-b.x,a.y-b.y)),a:Math.atan2(b.y-a.y,b.x-a.x),tw:0,on:false,mode:'',sx:0,sy:0,l0:0}};
 map.addEventListener('pointerdown',e=>{if(!F.size)far=false;if(e.pointerType!='touch'&&e.target!=$('c'))return;if(!F.size){lock=false;log=[]}F.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.pointerType=='touch'||e.button==2||e.button==1||e.shiftKey});stop();if(F.size==2){two=pair();lock=far=true}});
 addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;const dx=e.clientX-f.x,dy=e.clientY-f.y,t=e.timeStamp;
  if(F.size==1&&!lock&&!far){if(Math.hypot(dx,dy)<=8)return;far=true;f.x=e.clientX;f.y=e.clientY;return}
  f.x=e.clientX;f.y=e.clientY;if(F.size==1&&!lock){if(f.pan){const v=slide(f.x-dx,f.y-dy,f.x,f.y);note(t,[...v,0,0])}else{turn(dx,dy);note(t,[0,0,dx,dy])}}
  else if(F.size==2&&two){const n=pair();let a=n.a-two.a;a=Math.atan2(Math.sin(a),Math.cos(a));n.tw=two.tw+a;n.on=two.on||Math.abs(n.tw)>.2;n.sx=two.sx+n.x-two.x;n.sy=two.sy+n.y-two.y;n.l0=two.l0||two.l;n.mode=two.mode;
   // はじめの動きで、傾けるのか、寄る・動かすのかを決める
   if(!n.mode){if(Math.abs(n.l-n.l0)>14||Math.abs(n.tw)>.14||Math.abs(n.sx)>14)n.mode='move';else if(Math.abs(n.sy)>16)n.mode='tilt';else{two={...n,x:two.x,y:two.y,l:two.l,a:two.a,tw:two.tw,sx:two.sx,sy:two.sy};return}}
   if(n.mode=='tilt'){turn(0,n.y-two.y);note(t,[0,0,0,n.y-two.y]);two=n;return}set(about(two.x,two.y,two.l/n.l,two.on?a:0));const v=slide(two.x,two.y,n.x,n.y);note(t,[...v,0,0]);two=n}});
 const end=e=>{if(!F.delete(e.pointerId))return;if(F.size<2)two=null;if(F.size==2){two=pair();return}if(F.size)return;vel=far?glide(e.timeStamp):[0,0,0,0];wake();if(far||e.type!='pointerup'||e.target!=$('c')||e.button)return;
  const t=e.timeStamp,x=e.clientX,y=e.clientY;if(tap&&t-tap.t<350&&Math.hypot(x-tap.x,y-tap.y)<34){tap=null;const b=fix(about(x,y,.5,0));const a=cur();mvd=true;$('all').hidden=false;if(calm)set(b);else fly={t0:performance.now(),T:420,a,b};wake()}else{tap={t,x,y};pick(x,y)}};
 addEventListener('pointerup',end);addEventListener('pointercancel',end);
 // 札の上から動かし始めたときは、札を押したことにしない
 map.addEventListener('click',e=>{if(far){far=false;e.stopPropagation();e.preventDefault()}},true);
 map.addEventListener('contextmenu',e=>e.preventDefault());
 map.addEventListener('wheel',e=>{e.preventDefault();stop();set(about(e.clientX,e.clientY,Math.exp(cl(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.012:.0016)),0))},{passive:false});
 // iPhoneで画面そのものが拡大されて、ぼやけるのを防ぐ
 for(const k of['gesturestart','gesturechange'])document.addEventListener(k,e=>e.preventDefault(),{passive:false})}
$('all').onclick=()=>go(null);$('fold').onclick=()=>{const s=document.querySelector('.sheet'),f=s.classList.toggle('fold');$('fold').setAttribute('aria-expanded',!f);$('fold').textContent=f?'説明をひらく':'説明をたたむ';size();wake()};
// ---- 札 ----
const pins=D.areas.map(a=>{const b=el('button','pin');b.type='button';b.onclick=()=>go(a.id);$('pins').append(b);return{a,b}}),bub=el('div','bub');bub.hidden=true;$('pins').append(bub);let sel=null,spot=null,botT=0;const plans=D.buildings.filter(b=>b.tag).map(b=>{const e=el('button','pin vote',b.tag);e.type='button';e.onclick=()=>go(b.area,b.id||b.type);$('pins').append(e);return{b:e,o:b,a:{z:A[b.area].z+b.g.position.z*.1}}});
const home=el('button','pin vote');home.type='button';home.hidden=true;home.onclick=()=>go(null);$('pins').append(home);const label=()=>pins.forEach(({a,b})=>{const n=pop(day,a.id),v=D.buildings.some(b=>b.area==a.id&&b.planDay<=day&&!(b.day<=day)&&!(b.planEnd<=day));b.replaceChildren(document.createTextNode(a.name),el('i','',n||!v?n+'人':'投票中'));b.className='pin'+(v?' vote':'')+(a.below?' below':'');b.hidden=area==a.id||!n&&!v}),labelP=()=>plans.forEach(p=>p.b.hidden=!(area==p.o.area&&day>=p.o.planDay&&!(p.o.day<=day)&&!(p.o.planEnd<=day)));
const P3=new T.Vector3(),P4=new T.Vector3(),pr=(x,y,z)=>{P3.set(x,y,z).project(cam);return[(P3.x*.5+.5)*vw,(-P3.y*.5+.5)*vh,P3.z]};
sync=()=>{panel();cnt();vis();label();labelP();sel=null;const t=performance.now();homes.forEach(h=>{const on=h.i<pop(day,h.a.id);if(on!=h.on){h.on=on;h.at=t+(on?Math.min(h.i,60)*22:0)}});things.forEach(o=>{const on=o.on(day);if(on!=o.w){o.w=on;o.at=t+(on?250:0)}});wake()};
go=(id,sp)=>{area=id;spot=sp;sel=null;panel();label();labelP();to(id,false,sp);wake()};
const pick=(x,y)=>{const ray=RY,q=new T.Vector2(x/vw*2-1,1-y/vh*2);ray.setFromCamera(q,cam);let best=null;{const p=bot.localToWorld(new T.Vector3(0,.6,0));if(bot.visible&&ray.ray.distanceToPoint(p)<.075)best={h:null,bot:1,d:cam.position.distanceTo(p)}}for(const h of homes)if(h.k>.5){const p=new T.Vector3(h.x,.25,h.z+.1).applyMatrix4(h.a.g.matrixWorld),d=ray.ray.distanceToPoint(p);if(d<.085&&(!best||cam.position.distanceTo(p)<best.d))best={h,d:cam.position.distanceTo(p)}}
  sel=best?.h||null;botT=best?.bot?performance.now():0;if(best?.bot){bub.textContent='ぼくは、長野県を日本の首都にするロボットです。登録してくれたら、ここに家が建ちます。';if(!area&&!mvd)go(base.id)}if(sel){bub.textContent=`県民${sel.no.n}号　${D.days[sel.no.d].label}に移住`;if(!area&&!mvd){const h=sel;go(sel.a.id);sel=h}}wake()};
// ---- 動き ----
const back=x=>{x=cl(x);const c=1.7;return x<=0?0:1+(c+1)*(x-1)**3+c*(x-1)**2},M=new T.Matrix4(),L=new T.Matrix4(),v0=new T.Vector3(),q0=new T.Quaternion(),s0=new T.Vector3(),up=new T.Vector3(0,1,0);
const step=(o,on,t,dt)=>{if(calm)return on?1:0;if(t<o.at)return o.u||0;o.u=cl((o.u||0)+(on?dt/520:-dt/260));return o.u};
let run=false,last=0,idle=0;const wake=()=>{idle=0;if(!run&&!document.hidden){run=true;last=performance.now();requestAnimationFrame(tick)}};
function tick(t){const dt=Math.min(60,t-last);last=t;
 if(fly){let u=cl((t-fly.t0)/fly.T);u=u*u*u*(u*(6*u-15)+10);const{a,b}=fly;put(v0.copy(a.t).lerp(b.t,u).clone(),Math.exp(mix(Math.log(a.d),Math.log(b.d),u)),mix(a.p,b.p,u),mix(a.z,b.z,u));if(u>=1){if(mvd)want={...b,t:b.t.clone()};fly=null}}else if(mvd){const c=cur(),e=Math.exp(-dt/260);if(vel.some(v=>Math.abs(v)>1e-5)){c.t.x+=vel[0]*dt;c.t.z+=vel[1]*dt;const k=3.8/vh;c.z-=vel[2]*dt*k;c.p-=vel[3]*dt*k;vel=vel.map(v=>v*e)}
  // 見ている中心を、地面の高さへなめらかに合わせる
  const near=1-ss(4,10,c.d),gy=(inside(c.t.x,c.t.z)?hAt(c.t.x,c.t.z):LAND)+Math.max(Math.min(.12,c.d*.16),.5*block(c.t.x,c.t.z)*(1-ss(1,3,c.d)));c.t.y=mix(c.t.y,mix(-.1,gy,near),1-Math.exp(-dt/180));want=fix(c);put(c.t,c.d,c.p,c.z)}
 if(off.some((v,i)=>Math.abs(v-shift.o[i])>.3))shift(calm?1:1-Math.exp(-dt/110));
 {const c=want||cur(),g=(inside(cam.position.x,cam.position.z)?hAt(cam.position.x,cam.position.z):LAND)+Math.min(.12,c.d*.2)+(c.d<4?block(cam.position.x,cam.position.z):0);if(cam.position.y<g){const k=(g-c.t.y)/c.d;put(c.t,k<.98?c.d:(g-c.t.y)/.98,Math.acos(cl(k,-1,.98)),c.z)}}
 const D0=cam.position.distanceTo(O.target),q=cl(D0*.42,.4,9),sc=sun.shadow.camera;sun.position.set(O.target.x-6,O.target.y+10,O.target.z+5);sun.target.position.copy(O.target);sc.left=sc.bottom=-q;sc.right=sc.top=q;{const n=D0>30?D0*.02:cl(D0*.06,.008,.05);if(Math.abs(n-cam.near)>n*.1){cam.near=n;cam.updateProjectionMatrix()}}sc.near=1;sc.far=26;sc.updateProjectionMatrix();sun.shadow.bias=-.0004*Math.max(1,q/3);sun.shadow.normalBias=.004*q;
 for(const q of FINE)q.visible=D0<8;for(const c of CROWD)c.q.geometry=D0>1.5?c.lo:c.hi;for(const q of WOOD)q.visible=D0<90;const away=D0>62;
 let mv=0;for(const o of things){const k=back(step(o,o.w,t,dt));if(k!==o.k)mv=1;o.k=k;o.o.visible=k>.01;const s=Math.max(k,.01);if(o.rail){for(const q of o.o.children)if(q.isMesh)q.geometry.setDrawRange(0,Math.ceil(cl(k)*q.geometry.attributes.position.count/6)*6)}else o.flat?o.o.scale.set(s,1,s):o.o.scale.setScalar(s*(o.s||1))}
 const T0=calm?0:t/1000;for(const h of homes){const k=back(step(h,h.on,t,dt)),A0=h.a.g.matrixWorld;if(k!==h.k||!h.init){h.init=1;mv=1;h.k=k;const s=Math.max(k,.0001);M.compose(v0.set(h.x,.02,h.z),q0.setFromAxisAngle(up,h.ry),s0.setScalar(s*h.sc)).premultiply(A0);const H=HP.get(h.ty),Y=YP.get(h.yd);H.setMatrixAt(h._ty,M);H.instanceMatrix.needsUpdate=true;M.compose(v0.set(h.x,.02,h.z-.02),q0.identity(),s0.setScalar(s)).premultiply(A0);Y.setMatrixAt(h._yd,M);Y.instanceMatrix.needsUpdate=true}
  const w=T0*h.sp+h.ph,g=Math.sin(w),d=Math.cos(w)>0?1:-1,wk=Math.abs(Math.cos(w))>.35,ry=wk?d*1.35:0;h.px=h.x+g*.26;h.pz=h.z+.62;h.py=.045+(wk?.018*Math.abs(Math.sin(w*9)):0);M.compose(v0.set(h.px,h.py,h.pz),q0.setFromAxisAngle(up,ry),s0.setScalar(Math.max(k,.0001))).premultiply(A0);PP.get(h.pv).setMatrixAt(h._pv,M)}
 for(const q of PP.values())q.instanceMatrix.needsUpdate=true;
 SMK.forEach((h,i)=>{const o=HM.SMOKE[h.ty];for(let j=0;j<4;j++){const u=(T0*.16+h.ph+j/4)%1,s=h.k>.5?(.35+u*1.1)*Math.min(1,(1-u)*2.5):.0001;M.compose(v0.set(h.x+o[0]*h.sc+u*u*.22,o[1]*h.sc+u*.42,h.z+o[2]*h.sc),q0.identity(),s0.setScalar(s)).premultiply(h.a.g.matrixWorld);SM.setMatrixAt(i*4+j,M)}});SM.instanceMatrix.needsUpdate=true;
 for(const{b,h,e,i}of STEAM){const on=h.visible;for(let j=0;j<e.n;j++){const u=(T0*e.v+j/e.n+.1)%1,a=j*2.4,q=e.gush?Math.pow(u,1.3)*e.w+.06:e.w*(.3+.7*((j*7)%5)/5),y=e.gush?e.h*(1-(1-Math.min(1,u*1.9))**2)-Math.max(0,u-.5)**2*e.h*2.6:u*e.h,s=on?e.s*(.5+u*.9)*Math.min(1,(1-u)*3,u*9+.2):.0001;M.compose(v0.set(e.x+Math.cos(a)*q,e.y+y,e.z+Math.sin(a)*q),q0.identity(),s0.setScalar(s)).premultiply(h.matrixWorld);SQ.setMatrixAt(i+j,M)}}SQ.instanceMatrix.needsUpdate=true;
 {const j=Math.max(0,Math.sin(T0*2.1));bot.position.y=(D.buildings.some(b=>b.type=='castle'&&b.day<=day)?.1:.02)+.05*j*j;bot.arm.rotation.z=.25+.45*Math.sin(T0*6)*(Math.sin(T0*.7)>-.2?1:.1);bot.rotation.z=.03*Math.sin(T0*2.1)}
 for(const l of live){if(l.fan){l.o.rotation.z=-T0*3;continue}if(l.cars){if(!l.o.visible)continue;const T2=l.L1.at(-1),w=(T0*.028*6/T2+.35)%2,u=w<1?w:2-w,at=x=>{let i=1;while(i<l.P.length-1&&l.L1[i]<x)i++;return P0.copy(l.P[i-1]).lerp(l.P[i],cl((x-l.L1[i-1])/(l.L1[i]-l.L1[i-1])))},c0=ss(.03,.97,u)*(T2-.44)+.22;l.cars.forEach((c,i)=>{const x=c0+(1-i)*.125,a=at(x+.03).clone(),b=at(x-.03);c.position.copy(a).add(b).multiplyScalar(.5);c.position.y+=.004;c.lookAt(a)});continue}const p=l.o.position;if(l.boat){p.y=l.boat.y+.002*Math.sin(T0*1.5);l.o.rotation.y=.7+.35*Math.sin(T0*.2);p.x=l.boat.x+.05*Math.sin(T0*.12)}else if(l.ring!=null){const a=l.ring+.5*Math.sin(T0*.07+l.ring);p.set(Math.cos(a)*3.42,.035+.006*Math.sin(T0*2+l.ring),-Math.sin(a)*2.07);l.o.rotation.y=Math.atan2(-Math.sin(a)*3.42,-Math.cos(a)*2.07)+(Math.cos(T0*.07+l.ring)>0?0:Math.PI)}else if(l.riv!=null){const x=l.riv+.7*Math.sin(T0*.09);p.set(x,.03+.005*Math.sin(T0*2+x),base.rz+.14*Math.sin(x*.8)+(l.riv%.3)*.3);l.o.rotation.y=Math.cos(T0*.09)>0?1.57:-1.57}else{const w=T0*l.sp+l.ph;p.x=l.x+l.w*Math.sin(w);p.y=.045+.02*Math.abs(Math.sin(T0*8+l.ph));l.o.rotation.y=Math.cos(w)>0?1.57:-1.57}}
 if(VM){const n=Math.min(VM,D.days[day].visitors||0),a=base,z1=a.rz+2.3,z2=2.5;VS.count=n;const SU=D.buildings.some(b=>b.type=='onsen'&&b.area=='suwa'&&b.day<=day)&&A.suwa,ST=D.buildings.some(b=>b.type=='nawate'&&b.day<=day);for(let i=0;i<n;i++){const p=V[i],w=(T0*p.sp+p.ph)%2,u=w<1?w:2-w,z=mix(z1,z2,u);if(SU&&i%6==0){const e=(T0*p.sp*.8+p.ph)%2,X=mix(-1.6,4.1,e<1?e:2-e),g=e<1;M.compose(v0.set(X,.03+.018*Math.abs(Math.sin(T0*7+i)),2.55+p.x*.5),q0.setFromAxisAngle(up,g?1.57:-1.57),s0.setScalar(1)).premultiply(SU.g.matrixWorld);VS.setMatrixAt(i,M);continue}const b=Math.abs(z-a.rz)/.85,y=.03+(b<1?.2*(1-b*b)+.06:0)+.018*Math.abs(Math.sin(T0*7+i));if(ST&&i%5>1){const e=(T0*p.sp*.4+p.ph+i*.37)%2,X=mix(-4.5,4.5,e<1?e:2-e),g=e<1;M.compose(v0.set(X,.04+.018*Math.abs(Math.sin(T0*7+i)),a.rz-.78+p.x*.42),q0.setFromAxisAngle(up,g?1.57:-1.57),s0.setScalar(1)).premultiply(a.g.matrixWorld)}else M.compose(v0.set(p.x,y,z),q0.setFromAxisAngle(up,w<1?Math.PI:0),s0.setScalar(1)).premultiply(a.g.matrixWorld);VS.setMatrixAt(i,M)}VS.instanceMatrix.needsUpdate=true}
 for(const c of spin)c.c.position.x=c.x+Math.sin(T0*.08+c.p)*.35;
 cam.updateMatrixWorld();if(!(fn++%every))R.shadowMap.needsUpdate=true;R.render(S,cam);
 // 重い端末では、描く細かさを少し下げる
 if(fn>60&&!fly){slow=slow*.96+dt*.04;const lo=Math.min(devicePixelRatio,2);if(slow>40){slow=0;fn=1;if(dpr>lo){dpr=Math.max(lo,dpr-.5);size()}else every=4}}
 // 札どうしが重なったら下の札をずらす
 home.hidden=!away;if(away){const[x,y]=pr(0,0,-.5),n=D.days[day].residents;if(home.n!==n){home.n=n;home.replaceChildren(document.createTextNode('長野県'),el('i','',n.toLocaleString('ja-JP')+'人'))}home.style.transform=`translate(${(x-home.offsetWidth/2).toFixed(1)}px,${(y-home.offsetHeight-6).toFixed(1)}px)`}$('pins').classList.toggle('away',away);
 const box=[];for(const p of[...pins,...plans].filter(p=>!away&&!p.b.hidden).sort((a,b)=>a.a.z-b.a.z)){const{a,b}=p;let[x,y,z]=p.o?pr(...p.o.g.localToWorld(P4.set(...(p.o.type=='onsen'?[0,1.35,-.6]:MD.SHOW[p.o.type]?[0,MD.SHOW[p.o.type][1]+.12,-.5]:[-2.4,1,0]))).toArray()):pr(a.x,a.y+(a.base?.45:.24),a.z);const w=b.offsetWidth,h=b.offsetHeight;if(a.below){const[X1,Y1]=pr(a.cx+(a.cx-a.x)*.9,a.y,a.cz+a.r*.75);x=X1;y=Y1}let Y=a.below?y+8:y-h-6;for(const o of box)if(Math.abs(o.x-x)<(o.w+w)/2+3&&Math.abs(o.y-Y)<h+5)Y=o.y+h+5;const vis=z<1&&x>-40&&x<vw+40&&Y>-40&&Y<vh+40;b.style.visibility=vis?'':'hidden';if(vis){box.push({x,y:Y,w});b.style.transform=`translate(${(x-w/2).toFixed(1)}px,${Y.toFixed(1)}px)`}}
 if(sel&&sel.k>.5){v0.set(sel.px,.42,sel.pz).applyMatrix4(sel.a.g.matrixWorld);const[x,y]=pr(v0.x,v0.y,v0.z);bub.hidden=false;bub.style.transform=`translate(${cl(x-bub.offsetWidth/2,8,Math.max(8,vw-bub.offsetWidth-8)).toFixed(1)}px,${(y-bub.offsetHeight-4).toFixed(1)}px)`}else if(botT&&t-botT<9000){bot.localToWorld(v0.set(0,1.25,0));const[x,y]=pr(v0.x,v0.y,v0.z);bub.hidden=false;bub.style.transform=`translate(${cl(x-bub.offsetWidth/2,8,Math.max(8,vw-bub.offsetWidth-8)).toFixed(1)}px,${(y-bub.offsetHeight-4).toFixed(1)}px)`}else bub.hidden=true;
 idle+=dt;if(document.hidden||calm&&idle>1200&&!fly&&!mv){run=false;return}requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',wake);
new ResizeObserver(()=>{size();if(!fly&&!mvd)to(area,true,spot);wake()}).observe($('c'));
S.updateMatrixWorld(true);size();to(null,true);$('msg').hidden=true;sync();window.__town={cam,O,A,S,go:(i,s)=>go(i,s),cur,hit,look:(x,z,d)=>{const c=cur();c.t.x=x;c.t.z=z;c.d=d;fly=null;set(c)},get dpr(){return dpr},day:d=>{day=d;sync()},R};
}
