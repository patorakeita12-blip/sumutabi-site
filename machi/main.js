// 長野県首都計画の町。数字や建物は town.json を書きかえるだけで変わる
import * as T from './three.min.js';
import * as MD from './models.js';
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const get=async(u,k)=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r[k]()};
const D=await get('town.json','json');
let day=D.days.length-1,area=null;const A=Object.fromEntries(D.areas.map(a=>[a.id,a])),base=D.areas.find(a=>a.base);
// その日の住民数: 名前の出た場所の人を引いた残りが拠点に住む
const pop=(d,id)=>{const v=D.days[d],o=v.areas||{};return id==base.id?Math.max(0,v.residents-Object.values(o).reduce((a,b)=>a+b,0)):o[id]||0};
for(const a of D.areas){a.max=Math.max(...D.days.map((_,d)=>pop(d,a.id)));a.no=[]}
{let n=0;D.days.forEach((_,d)=>{for(const a of D.areas)while(a.no.length<pop(d,a.id))a.no.push({n:++n,d})})}

// ---- 下の説明欄(3Dが動かない環境でも読める) ----
function panel(){
 $('days').replaceChildren(...D.days.map((d,i)=>{const b=el('button','',d.label);b.type='button';b.setAttribute('aria-pressed',i==day);b.onclick=()=>{day=i;sync()};return b}));
 const B=$('body'),q=[];
 if(area){const a=A[area],n=pop(day,area),r=el('div','row');r.append(el('h2','',`${a.name}　${n}人`));const bk=el('button','back','全体を見る');bk.type='button';bk.onclick=()=>go(null);r.append(bk);q.push(r,el('p','now',!n?'まだ誰も住んでいません。':day==D.days.length-1?a.about:`${D.days[day].label}の時点の町です。`));
  const bs=D.buildings.filter(b=>!b.nature&&b.area==area&&b.day!=null&&b.day<=day),pl=D.buildings.filter(b=>b.area==area&&b.planDay!=null&&b.planDay<=day&&!(b.day<=day));
  const list=(h,x)=>{if(!x.length)return;q.push(el('h3','',h));const u=el('ul','li');x.forEach(b=>{const l=el('li');l.append(el('b','',b.name),el('span','',b.why));u.append(l)});q.push(u)};
  list('投票で建ったもの',bs);list('投票中の計画',pl);
  if(a.voices.length&&n&&day==D.days.length-1){q.push(el('h3','','届いたコメント'));a.voices.forEach(v=>q.push(el('p','voice',`「${v}」`)))}
 }else{const d=D.days[day];q.push(el('h2','',d.text));if('visitors' in d)q.push(el('p','',d.visitors==null?'2日目からの新ルール。動画のいいね1つにつき、観光客が1人やって来ます。人数は集計してから反映します。':`いいねの数だけ、観光客が${d.visitors.toLocaleString('ja-JP')}人来ています。`));
  D.votes.filter(v=>v.day<=day).sort((a,b)=>b.day-a.day).forEach(v=>{const s=el('section','vt'),done=!v.open&&v.day<day;s.append(el('h3','',(done?'':'投票中　')+v.title));
   if(done){const m=Math.max(1,...v.options.map(o=>o.n));v.options.forEach(o=>{const r=el('div','op'+(o.win?' win':'')),b=el('span','b'),i=el('i');i.style.width=o.n/m*100+'%';b.append(i);r.append(el('span','',o.name),b,el('span','',o.n+'票'));s.append(r)});s.append(el('p','res',v.result))}
   else{const c=el('div','cand');v.options.forEach(o=>{if(!o.area){c.append(el('span','voice',o.name));return}const b=el('button','',o.name);b.type='button';b.onclick=()=>go(o.area,o.spot);c.append(b)});s.append(c);if(v.open)s.append(el('p','res',v.result))}q.push(s)});
  const t=el('details');t.append(el('summary','','この町について'));for(const x of['YouTubeの企画「長野県首都計画」で、チャンネル登録1人につき家が1軒建ち、コメントの投票で次につくるものが決まります。',`人数と票は${D.updated}時点です。`,'企画の中だけの町です。実際の行政や施設とは関係ありません。建物は簡略化しています。','地形は国土地理院の標高タイル、県境はNatural Earthのデータを加工して作成しています。'])t.append(el('p','',x));const p=el('p'),l=el('a','','すむたびのホームへ');l.href='https://sumutabi.jp/';p.append(l);t.append(p);q.push(t)}
 B.replaceChildren(...q);B.scrollTop=0}
let shown=0;const cnt=()=>{const to=D.days[day].residents,f=shown,t0=performance.now();cancelAnimationFrame(cnt.r);if(calm){$('n').textContent=shown=to;return}const k=()=>{const u=ss(0,900,performance.now()-t0);shown=Math.round(mix(f,to,u));$('n').textContent=shown.toLocaleString('ja-JP');if(u<1)cnt.r=requestAnimationFrame(k)};k()};
const vis=()=>{const v=D.days[day].visitors;$('vp').hidden=!v;$('v').textContent=(v||0).toLocaleString('ja-JP')};let sync=()=>{panel();cnt();vis()},go=id=>{area=id;panel()};
sync();

try{await world()}catch(e){console.error(e);$('msg').textContent='この端末では3Dを表示できませんでした。町のようすは下の説明で見られます。'}

async function world(){
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,120);
S.add(new T.HemisphereLight(0xe8f6ff,0x9a8f6a,1.75));const sun=new T.DirectionalLight(0xfff0d8,2.7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;S.add(sun,sun.target);
// ---- 地形: 県境で切り抜いた厚みのある模型 ----
const m={w:597,h:768,cx:132,cy:124,cw:349,ch:560,x0:1802,y0:794,tx:14,ty:18,z:11},n=2**m.z,SC=20/m.ty,TW=m.tx*SC,TH=20,VX=SC/(40075016*Math.cos(36.1*Math.PI/180)/n)*2.6;
const buf=await get('terrain.bin','arrayBuffer'),N=m.cw*m.ch,hh=new Uint16Array(buf,0,N),mk=new Uint8Array(buf,N*2,N);
const X=i=>((i+m.cx+.5)/m.w-.5)*TW-.35,Zz=j=>((j+m.cy+.5)/m.h-.5)*TH-.9; // 県の真ん中を原点に寄せる
const gi=x=>((x+.35)/TW+.5)*m.w-.5-m.cx,gj=z=>((z+.9)/TH+.5)*m.h-.5-m.cy;
const raw=(x,z)=>{const u=cl(gi(x),0,m.cw-1.01),v=cl(gj(z),0,m.ch-1.01),i=u|0,j=v|0,a=u-i,b=v-j,q=(i,j)=>hh[j*m.cw+i];return((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)/8*VX};
const K=.16,Z0=3.05,PT=1.3;
for(const a of D.areas){a.x=((a.lon+180)/360*n-m.x0)/m.tx*TW-TW/2-.35;a.z=((1-Math.asinh(Math.tan(a.lat*Math.PI/180))/Math.PI)/2*n-m.y0)/m.ty*TH-TH/2-.9;a.y=raw(a.x,a.z)+.015;
 const land=D.buildings.some(b=>b.area==a.id)&&!a.base;a.z0=a.base?Z0:land?2.05:.3;a.cols=Math.max(1,Math.ceil(Math.sqrt(a.max/2.4)));a.rows=Math.max(1,Math.ceil(a.max/(a.cols*2)));const back=a.base?-2.3:land?-1.6:-1.0,front=a.z0+a.rows*PT+(a.base?4.1:0);a.rz=a.z0+a.rows*PT+1.75;a.mid=(back+front)/2;a.r=Math.max((front-back)/2,a.cols*.82+.9,a.base?4:land?2.1:1)*K*1.12;
 a.cx=a.x+Math.sin(a.turn)*a.mid*K;a.cz=a.z+Math.cos(a.turn)*a.mid*K}
const hAt=(x,z)=>{let y=raw(x,z);for(const a of D.areas){const d=Math.hypot(x-a.cx,z-a.cz);if(d<a.r*1.35)y=mix(a.y,y,ss(a.r,a.r*1.35,d))}return y};
const inside=(x,z)=>{const i=Math.round(gi(x)),j=Math.round(gj(z));return i>3&&j>3&&i<m.cw-4&&j<m.ch-4&&mk[j*m.cw+i]>200};
{const pos=[],uv=[],idx=[],id=new Map(),wall=[],wc=[],W=m.cw,mv=(i,j)=>mk[j*W+i]/255-.5;
 const V=(key,u,v)=>{let k=id.get(key);if(k==null){k=pos.length/3;id.set(key,k);const x=X(u),z=Zz(v);pos.push(x,hAt(x,z),z);uv.push((u+.5)/m.cw,1-(v+.5)/m.ch)}return k};
 const BY=-1.15,top=new T.Color('#7ba648'),e1=new T.Color('#b07c4a'),e2=new T.Color('#7d5534');
 for(let j=0;j<m.ch-1;j++)for(let i=0;i<W-1;i++){const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],v=c.map(p=>mv(...p));if(v.every(x=>x<=0))continue;const P=[];
  for(let k=0;k<4;k++){const q=(k+1)%4,[a,b]=c[k],[d,e]=c[q];if(v[k]>0)P.push([V(b*W+a,a,b),0]);if(v[k]>0!=v[q]>0){const t=v[k]/(v[k]-v[q]),f=a==d?`v${a},${Math.min(b,e)}`:`h${Math.min(a,d)},${b}`;P.push([V(f,mix(a,d,t),mix(b,e,t)),v[k]>0?1:2])}}
  for(let k=1;k<P.length-1;k++)idx.push(P[0][0],P[k][0],P[k+1][0]);
  for(let k=0;k<P.length;k++)if(P[k][1]==1&&P[(k+1)%P.length][1]==2)wall.push([P[k][0],P[(k+1)%P.length][0]])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const tx=await new T.TextureLoader().loadAsync('terrain.jpg');tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const t=new T.Mesh(g,new T.MeshStandardMaterial({map:tx,roughness:.95}));t.receiveShadow=true;S.add(t);
 const wp=[];for(const[a,b]of wall){const p=k=>pos.slice(k*3,k*3+3),A1=p(a),B1=p(b),ys=(y,f)=>mix(y,BY,f),st=[0,.07,.45,1],cs=[top,e1,e2];for(let s=0;s<3;s++){const q=(P,f)=>[P[0],ys(P[1],f),P[2]],a0=q(A1,st[s]),b0=q(B1,st[s]),a1=q(A1,st[s+1]),b1=q(B1,st[s+1]);wp.push(...a0,...a1,...b1,...a0,...b1,...b0);for(let i=0;i<6;i++)wc.push(cs[s].r,cs[s].g,cs[s].b)}}
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wp,3));wg.setAttribute('color',new T.Float32BufferAttribute(wc,3));wg.computeVertexNormals();S.add(new T.Mesh(wg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})))}
await Promise.race([document.fonts.load('900 60px "M PLUS Rounded 1c"','長野県首都計画本部山賊焼き').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);

// ---- 町 ----
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}),mesh=(g,p,mt=mat)=>{const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const sign=(s,w,h,p,x,y,z)=>{const c=document.createElement('canvas');c.width=768;c.height=768*h/w;const g=c.getContext('2d');g.fillStyle='#d8362e';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#fff';g.lineWidth=12;g.strokeRect(12,12,c.width-24,c.height-24);g.fillStyle='#fff';let f=c.height*.6;g.font=`900 ${f}px "M PLUS Rounded 1c",sans-serif`;f*=Math.min(1,(c.width-90)/g.measureText(s).width);g.font=`900 ${f}px "M PLUS Rounded 1c",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,c.width/2,c.height/2+f*.05);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));q.position.set(x,y,z);p.add(q)};
const things=[],spin=[];
for(const a of D.areas){a.g=new T.Group();a.g.position.set(a.x,a.y,a.z);a.g.rotation.y=a.turn;a.g.scale.setScalar(K);S.add(a.g);
 if(a.max){a.road=mesh(MD.ground(a.cols,a.rows,a.z0,PT),a.g);a.road.castShadow=false;things.push({o:a.road,on:d=>pop(d,a.id)>0,k:0,flat:1})}
 if(a.base)for(const[x,z]of[[-1,.2],[1,.2],[-1,1.8],[1,1.8]]){const f=mesh(MD.field(),a.g);f.position.set(x*(a.cols*.82+1.35),.01,a.z0+z+.3);things.push({o:f,on:d=>pop(d,a.id)>20,k:0})}}
const SPOT={river:0,nawate:-1.3,nakamachi:1.45};
const GH=new T.MeshBasicMaterial({color:0x2f7be0,transparent:true,opacity:.3,depthWrite:false}),GL=new T.LineBasicMaterial({color:0x0f4fb5});
for(const b of D.buildings){const a=A[b.area],g=MD[b.type](),h=new T.Group();a.g.add(h);const o=mesh(g,h);
 if(b.type=='shop'){h.position.set(-(a.cols*.82+1.45),0,a.z0-1.35);h.rotation.y=.45;sign('山賊焼き',.95,.27,h,0,.87,.62)}
 if(SPOT[b.type]!=null)h.position.z=a.rz+SPOT[b.type];b.g=h;
 if(b.type=='castle')sign('長野県首都計画 本部',2.1,.4,h,-1.35,.36,1.42);
 if(b.day!=null)things.push({o:h,on:d=>d>=b.day,k:0});
 if(b.planDay!=null&&b.day==null){o.material=GH;o.castShadow=o.receiveShadow=false;h.add(new T.LineSegments(new T.EdgesGeometry(g,28),GL));things.push({o:h,on:d=>d>=b.planDay,k:0});a.vote=b}}
// 家と人
const total=D.areas.reduce((s,a)=>s+a.max,0),H1=MD.house(0),H2=MD.house(1),PS=MD.person(),inst=(g,c)=>{const q=new T.InstancedMesh(g,mat,Math.max(1,c));q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.count=c;S.add(q);return q};
const homes=[];for(const a of D.areas){const r=MD.rng(a.max*7+3);for(let i=0;i<a.max;i++){const row=Math.floor(i/(a.cols*2)),c=i%(a.cols*2),s=c%2?1:-1,x=s*(.72+(c>>1)*.82);homes.push({a,i,x,z:a.z0+row*PT,two:r()<.36,k:0,ph:r()*6.28,sp:.5+r()*.5,no:a.no[i],id:homes.length,at:0})}}
const n2=homes.filter(h=>h.two).length,I={b1:inst(H1.body,total-n2),r1:inst(H1.roof,total-n2),b2:inst(H2.body,n2),r2:inst(H2.roof,n2),ps:inst(PS.skin,total),pw:inst(PS.wear,total)};
const RC=['#e8622c','#2aa198','#d8362e','#f2b632','#3b82c4','#8b6bd6','#5aa84f','#e58aa5'],PC=['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6','#1abc9c','#e84393','#fff2d6'],co=new T.Color();{let i=0,j=0;for(const h of homes){h.s=h.two?j++:i++;(h.two?I.r2:I.r1).setColorAt(h.s,co.set(RC[(h.i*3+h.i%5+(h.a.base?0:3))%8]));I.pw.setColorAt(h.id,co.set(PC[(h.i*5+2)%8]))}}
// 観光客(いいね1つ=1人)。多いときは一部だけ歩かせる
const VM=Math.min(150,Math.max(0,...D.days.map(d=>d.visitors||0))),VS=inst(PS.skin,VM),VW=inst(PS.wear,VM),VR=MD.rng(19),V=[...Array(VM)].map((_,i)=>{VW.setColorAt(i,co.set(PC[(i*3+1)%8]));return{x:(VR()-.5)*.36,ph:VR()*2,sp:.03+VR()*.03}});
// 森と雲
{const r=MD.rng(77),L=[];let t=0;while(L.length<2600&&t++<60000){const x=(r()-.5)*9,z=(r()-.5)*15;if(!inside(x,z)||D.areas.some(a=>Math.hypot(x-a.cx,z-a.cz)<a.r*1.15))continue;const y=hAt(x,z),sl=Math.hypot(hAt(x+.05,z)-y,hAt(x,z+.05)-y)/.05,alt=raw(x,z)/VX;if(alt>2100||alt<300||sl<.12&&r()>.06||Math.hypot(x-(A.suwa?.x??99),z-(A.suwa?.z??99))<.55&&alt<770)continue;L.push([x,y,z,.055+r()*.05])}
 const q=inst(MD.tree(),L.length),M=new T.Matrix4();L.forEach((p,i)=>{M.makeRotationY(i).scale(new T.Vector3(p[3]*2,p[3]*2,p[3]*2)).setPosition(p[0],p[1]-.005,p[2]);q.setMatrixAt(i,M);q.setColorAt(i,co.set(['#3c9a4c','#55ad4a','#2f8246','#79b84a'][i%4]))});
 const cg=MD.cloud(),cm=new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.94});for(const[x,y,z,s]of[[-5.4,1.7,-3.2,.8],[5.2,2,-4.6,.95],[-5.2,1.3,3.2,.7],[5.4,1.2,2.6,.75],[.5,2.2,-8.6,.9]]){const c=new T.Mesh(cg,cm);c.position.set(x,y,z);c.scale.set(s,s*.7,s*.7);S.add(c);spin.push({c,x,p:x})}}

// ---- カメラ ----
const O=new T.OrbitControls(cam,$('c'));Object.assign(O,{enableDamping:!calm,dampingFactor:.09,maxPolarAngle:1.38,minPolarAngle:.12,zoomSpeed:.8,rotateSpeed:.6,screenSpacePanning:false});let vw=1,vh=1,fr={w:1,h:1};
const size=()=>{vw=innerWidth;vh=innerHeight;const s=document.querySelector('.sheet').getBoundingClientRect(),wide=vw>=800;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(vw,vh,false);const t=wide?0:58,px=wide?s.left:vw,py=wide?vh:s.top;fr={w:px,h:Math.max(120,py-t)};cam.aspect=vw/vh;cam.setViewOffset(vw,vh,(vw-px)/2,(vh-(t+py))/2,vw,vh);cam.updateProjectionMatrix()};
// 見せたい幅と高さが、説明欄に隠れない範囲へ収まる距離
const dist=(w,h)=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/t*vh/fr.h,w/2/t*vh/fr.w)};
const view=(id,sp)=>{if(sp){const b=D.buildings.find(b=>b.type==sp),a=A[b.area],p=b.g.localToWorld(new T.Vector3(0,.3,0));return{t:p,d:dist(9.5*K,5*K),p:1.02,z:a.turn+.22}}if(!id)return{t:new T.Vector3(0,-.1,.75),d:dist(9.6,13.4),p:.72,z:.0};const a=A[id];return{t:new T.Vector3(a.cx,a.y+.12,a.cz),d:dist(a.r*(a.base?1.6:2.1),a.r*(a.base?1.7:2.3)),p:.98,z:a.turn+.32}};
let fly=null;const put=(t,d,p,z)=>{O.target.copy(t);cam.position.set(t.x+d*Math.sin(p)*Math.sin(z),t.y+d*Math.cos(p),t.z+d*Math.sin(p)*Math.cos(z));cam.lookAt(t)};
const to=(id,now,sp)=>{const v=view(id,sp);O.maxDistance=view(null).d*1.25;O.minDistance=.55;if(now||calm){put(v.t,v.d,v.p,v.z);return}const o=cam.position.clone().sub(O.target),d=o.length();let z=Math.atan2(o.x,o.z);z=v.z+Math.atan2(Math.sin(z-v.z),Math.cos(z-v.z));fly={t0:performance.now(),T:1500,a:{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z},b:v}};
O.addEventListener('start',()=>{fly=null});
// ---- 札 ----
const pins=D.areas.map(a=>{const b=el('button','pin');b.type='button';b.onclick=()=>go(a.id);$('pins').append(b);return{a,b}}),bub=el('div','bub');bub.hidden=true;$('pins').append(bub);let sel=null,spot=null;const plans=D.buildings.filter(b=>b.tag).map(b=>{const e=el('button','pin vote',b.tag);e.type='button';e.onclick=()=>go(b.area,b.type);$('pins').append(e);return{b:e,o:b,a:{z:A[b.area].z+b.g.position.z*.1}}});
const label=()=>pins.forEach(({a,b})=>{const n=pop(day,a.id),v=a.vote&&a.vote.planDay<=day;b.replaceChildren(document.createTextNode(a.name),el('i','',n+'人'));b.className='pin'+(v?' vote':'')+(a.below?' below':'');b.hidden=area==a.id||!n}),labelP=()=>plans.forEach(p=>p.b.hidden=!(area==p.o.area&&day>=p.o.planDay&&!(p.o.day<=day)));
const P3=new T.Vector3(),P4=new T.Vector3(),pr=(x,y,z)=>{P3.set(x,y,z).project(cam);return[(P3.x*.5+.5)*vw,(-P3.y*.5+.5)*vh,P3.z]};
sync=()=>{panel();cnt();vis();label();labelP();sel=null;const t=performance.now();homes.forEach(h=>{const on=h.i<pop(day,h.a.id);if(on!=h.on){h.on=on;h.at=t+(on?Math.min(h.i,60)*22:0)}});things.forEach(o=>{const on=o.on(day);if(on!=o.w){o.w=on;o.at=t+(on?250:0)}});wake()};
go=(id,sp)=>{area=id;spot=sp;sel=null;panel();label();labelP();to(id,false,sp);wake()};
{let x,y;const c=$('c'),ray=new T.Raycaster();c.addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY});c.addEventListener('pointerup',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>8)return;const q=new T.Vector2(e.clientX/vw*2-1,1-e.clientY/vh*2);ray.setFromCamera(q,cam);let best=null;for(const h of homes)if(h.k>.5){const p=new T.Vector3(h.x,.25,h.z+.1).applyMatrix4(h.a.g.matrixWorld),d=ray.ray.distanceToPoint(p);if(d<.085&&(!best||cam.position.distanceTo(p)<best.d))best={h,d:cam.position.distanceTo(p)}}
  sel=best?.h||null;if(sel){bub.textContent=`県民${sel.no.n}号　${D.days[sel.no.d].label}に移住`;if(!area){go(sel.a.id)}}wake()})}
// ---- 動き ----
const back=x=>{x=cl(x);const c=1.7;return x<=0?0:1+(c+1)*(x-1)**3+c*(x-1)**2},M=new T.Matrix4(),L=new T.Matrix4(),v0=new T.Vector3(),q0=new T.Quaternion(),s0=new T.Vector3(),up=new T.Vector3(0,1,0);
const step=(o,on,t,dt)=>{if(calm)return on?1:0;if(t<o.at)return o.u||0;o.u=cl((o.u||0)+(on?dt/520:-dt/260));return o.u};
let run=false,last=0,idle=0;const wake=()=>{idle=0;if(!run&&!document.hidden){run=true;last=performance.now();requestAnimationFrame(tick)}};
function tick(t){const dt=Math.min(60,t-last);last=t;
 if(fly){let u=cl((t-fly.t0)/fly.T);u=u*u*u*(u*(6*u-15)+10);const{a,b}=fly;put(v0.copy(a.t).lerp(b.t,u).clone(),Math.exp(mix(Math.log(a.d),Math.log(b.d),u)),mix(a.p,b.p,u),mix(a.z,b.z,u));if(u>=1)fly=null}else O.update(dt/1000);
 O.target.x=cl(O.target.x,-4.5,4.5);O.target.z=cl(O.target.z,-7,7);O.target.y=cl(O.target.y,-.3,.6);{const g=hAt(cam.position.x,cam.position.z)+.12;if(inside(cam.position.x,cam.position.z)&&cam.position.y<g)cam.position.y=g}
 const D0=cam.position.distanceTo(O.target),q=cl(D0*.42,.9,9),sc=sun.shadow.camera;sun.position.set(O.target.x-6,O.target.y+10,O.target.z+5);sun.target.position.copy(O.target);sc.left=sc.bottom=-q;sc.right=sc.top=q;sc.near=1;sc.far=26;sc.updateProjectionMatrix();sun.shadow.bias=-.0004*Math.max(1,q/3);sun.shadow.normalBias=.004*q;
 let mv=0;for(const o of things){const k=back(step(o,o.w,t,dt));if(k!==o.k)mv=1;o.k=k;o.o.visible=k>.01;const s=Math.max(k,.01);o.flat?o.o.scale.set(s,1,s):o.o.scale.setScalar(s)}
 const T0=calm?0:t/1000;for(const h of homes){const k=back(step(h,h.on,t,dt)),A0=h.a.g.matrixWorld,B=h.two?I.b2:I.b1,F=h.two?I.r2:I.r1;if(k!==h.k||!h.init){h.init=1;mv=1;h.k=k;s0.setScalar(Math.max(k,.0001));M.compose(v0.set(h.x,.02,h.z),q0.identity(),s0).premultiply(A0);B.setMatrixAt(h.s,M);F.setMatrixAt(h.s,M);B.instanceMatrix.needsUpdate=F.instanceMatrix.needsUpdate=true}
  const w=T0*h.sp+h.ph,g=Math.sin(w),d=Math.cos(w)>0?1:-1,wk=Math.abs(Math.cos(w))>.35,ry=wk?d*1.35:0;s0.setScalar(Math.max(k,.0001));h.px=h.x+g*.26;h.pz=h.z+.47;h.py=.03+(wk?.018*Math.abs(Math.sin(w*9)):0);M.compose(v0.set(h.px,h.py,h.pz),q0.setFromAxisAngle(up,ry),s0).premultiply(A0);I.ps.setMatrixAt(h.id,M);I.pw.setMatrixAt(h.id,M)}
 if(VM){const n=Math.min(VM,D.days[day].visitors||0),a=base,z1=a.rz+2.3,z2=2.5;VS.count=VW.count=n;for(let i=0;i<n;i++){const p=V[i],w=(T0*p.sp+p.ph)%2,u=w<1?w:2-w,z=mix(z1,z2,u),b=Math.abs(z-a.rz)/.85,y=.03+(b<1?.2*(1-b*b)+.06:0)+.018*Math.abs(Math.sin(T0*7+i));M.compose(v0.set(p.x,y,z),q0.setFromAxisAngle(up,w<1?Math.PI:0),s0.setScalar(1)).premultiply(a.g.matrixWorld);VS.setMatrixAt(i,M);VW.setMatrixAt(i,M)}VS.instanceMatrix.needsUpdate=VW.instanceMatrix.needsUpdate=true}
 I.ps.instanceMatrix.needsUpdate=I.pw.instanceMatrix.needsUpdate=true;for(const c of spin)c.c.position.x=c.x+Math.sin(T0*.08+c.p)*.35;
 cam.updateMatrixWorld();R.render(S,cam);
 // 札どうしが重なったら下の札をずらす
 const box=[];for(const p of[...pins,...plans].filter(p=>!p.b.hidden).sort((a,b)=>a.a.z-b.a.z)){const{a,b}=p;let[x,y,z]=p.o?pr(...p.o.g.localToWorld(P4.set(-2.4,1.0,0)).toArray()):pr(a.x,a.y+(a.base?.45:.24),a.z);const w=b.offsetWidth,h=b.offsetHeight;if(a.below){const[X1,Y1]=pr(a.cx+(a.cx-a.x)*.9,a.y,a.cz+a.r*.75);x=X1;y=Y1}let Y=a.below?y+8:y-h-6;for(const o of box)if(Math.abs(o.x-x)<(o.w+w)/2+3&&Math.abs(o.y-Y)<h+5)Y=o.y+h+5;const vis=z<1&&x>-40&&x<vw+40&&Y>-40&&Y<vh+40;b.style.visibility=vis?'':'hidden';if(vis){box.push({x,y:Y,w});b.style.transform=`translate(${(x-w/2).toFixed(1)}px,${Y.toFixed(1)}px)`}}
 if(sel&&sel.k>.5){v0.set(sel.px,.42,sel.pz).applyMatrix4(sel.a.g.matrixWorld);const[x,y]=pr(v0.x,v0.y,v0.z);bub.hidden=false;bub.style.transform=`translate(${cl(x-bub.offsetWidth/2,8,Math.max(8,vw-bub.offsetWidth-8)).toFixed(1)}px,${(y-bub.offsetHeight-4).toFixed(1)}px)`}else bub.hidden=true;
 idle+=dt;if(document.hidden||calm&&idle>1200&&!fly&&!mv){run=false;return}requestAnimationFrame(tick)}
O.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);
new ResizeObserver(()=>{size();if(!fly)to(area,true,spot);wake()}).observe($('c'));
S.updateMatrixWorld(true);size();to(null,true);$('msg').hidden=true;sync();window.__town={cam,O,go:i=>go(i),day:d=>{day=d;sync()},R};
}
