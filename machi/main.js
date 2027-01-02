// 長野県首都計画の町。数字や建物は town2.json を書きかえるだけで変わる
import * as T from './three.min.js';
import * as MD from './models.js?v=12';
import * as HM from './homes.js?v=11';
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const get=async(u,k)=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error(u+' '+r.status);return r[k]()};
const D=await get('town2.json','json');
let day=D.days.length-1,area=null;const A=Object.fromEntries(D.areas.map(a=>[a.id,a])),base=D.areas.find(a=>a.base);
// その日の住民数: 名前の出た場所の人を引いた残りが拠点に住む
const pop=(d,id)=>{const v=D.days[d],o=v.areas||{};return id==base.id?Math.max(0,v.residents-Object.values(o).reduce((a,b)=>a+b,0)):o[id]||0};
for(const a of D.areas){a.max=Math.max(...D.days.map((_,d)=>pop(d,a.id)));a.no=[]}
{let n=0;D.days.forEach((_,d)=>{for(const a of D.areas)while(a.no.length<pop(d,a.id))a.no.push({n:++n,d})})}

// ゲーム(game.js)が説明欄に出すもの。card=いまのようすの上の札、view=欄をまるごと使う画面。ゲームが読めなくても町は動く
const GM={card:null,view:null,bub:null,sel:null,day:null,tick:null,lod:null,note:null};
// ---- 下の説明欄(3Dが動かない環境でも読める) ----
function panel(){
 const LD=D.days.length-1,past=$('past');$('nowb').setAttribute('aria-pressed',day==LD);$('nowb').onclick=()=>{day=LD;sync()};
 if(!past.options.length){const o=el('option','','前の町を見る');o.value='';o.disabled=o.hidden=true;past.append(o);for(let i=LD-1;i>=0;i--){const o=el('option','',D.days[i].label+'の町');o.value=i;past.append(o)}past.onchange=()=>{day=+past.value;sync()}}
 past.value=day==LD?'':day;past.classList.toggle('on',day!=LD);
 const B=$('body'),q=[];
 if(GM.view){let v=null;try{v=GM.view()}catch(e){console.error(e)}if(v){B.replaceChildren(...v);return}}
 let gc=null;if(day==LD&&GM.card){try{gc=GM.card()}catch(e){console.error(e)}}if(gc&&!area)q.push(gc);
 if(area){const a=A[area],n=pop(day,area),r=el('div','row');r.append(el('h2','',a.plan&&!n?a.name:`${a.name}　${n}人`));q.push(r,el('p','now',!n&&!a.plan?'まだ誰も住んでいません。':day==D.days.length-1?a.about:`${D.days[day].label}の時点の町です。`));if(gc&&n)q.push(gc);
  const bs=D.buildings.filter(b=>!b.nature&&b.area==area&&b.day!=null&&b.day<=day&&!(b.end<=day)),pl=D.buildings.filter(b=>b.area==area&&b.tag&&b.planDay!=null&&b.planDay<=day&&!(b.day<=day)&&!(b.planEnd<=day));
  const list=(h,x)=>{if(!x.length)return;q.push(el('h3','',h));const u=el('ul','li');x.forEach(b=>{const l=el('li');l.append(el('b','',b.name),el('span','',b.why));u.append(l)});q.push(u)};
  list('建ったもの',bs);list('投票中の計画',pl);
  if(a.voices.length&&n&&day==D.days.length-1){q.push(el('h3','','届いたコメント'));a.voices.forEach(v=>q.push(el('p','voice',`「${v}」`)))}
 }else{const d=D.days[day];q.push(el('p','when',day==D.days.length-1?D.updated+'の集計':d.label+'の町'),el('h2','dt',d.text));if('visitors' in d)q.push(el('p','',d.visitors==null?'2日目からの新ルール。動画のいいね1つにつき、観光客が1人やって来ます。人数は集計してから反映します。':d.visitNote||`いいねの数だけ、観光客が${d.visitors.toLocaleString('ja-JP')}人来ています。`));
  // 町の一覧(地図の札が重なって出ない町にも、ここから行ける)
  let tl=null;{const L=D.areas.map(a=>[a,pop(day,a.id)]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);if(L.length>1){tl=el('section','vt');tl.append(el('h3','','県民の住んでいる町'));const c=el('div','towns');for(const[a,n]of L){const b=el('button');b.type='button';b.append(el('span','',a.name),el('i','',n.toLocaleString('ja-JP')+'人'));b.onclick=()=>go(a.id);c.append(b)}tl.append(c)}}
  if(d.budget)q.push(el('p','voice',`県の予算　${d.budget}`),el('p','res',d.budgetNote));D.votes.filter(v=>v.day<=day).sort((a,b)=>b.day-a.day).forEach(v=>{const s=el('section','vt'),done=!v.open&&v.day<day;if(done&&tl){q.push(tl);tl=null}s.append(el('h3','',(done?'':'投票中　\u200b')+v.title));
   if(done){const m=Math.max(1,...v.options.map(o=>o.n));v.options.forEach(o=>{const r=el('div','op'+(o.win?' win':'')),b=el('span','b'),i=el('i');i.style.width=o.n/m*100+'%';b.append(i);r.append(el('span','',o.name),b,el('span','',o.n+'票'));s.append(r)});s.append(el('p','res',v.result))}
   else{const c=el('div','cand');v.options.forEach(o=>{if(!o.area){c.append(el('span','voice',o.name));return}const b=el('button','',o.name);b.type='button';b.onclick=()=>go(o.area,o.spot);c.append(b)});s.append(c);if(v.open)s.append(el('p','res',v.result))}q.push(s)});if(tl)q.push(tl);
  const t=el('details');t.append(el('summary','','この町について'));for(const x of['YouTubeの企画「長野県首都計画」で、チャンネル登録1人につき家が1軒建ち、コメントの投票で次につくるものが決まります。',`人数と票は${D.updated}時点です。`,'企画の中だけの町です。実際の行政や施設とは関係ありません。建物は簡略化しています。','地形は国土地理院の標高タイル、道路と線路の道すじは国土地理院のベクトルタイル、県境と日本列島の形はNatural Earthのデータを加工して作成しています。'])t.append(el('p','',x));if(GM.note)t.append(el('p','',GM.note));const p=el('p'),l=el('a','','すむたびのホームへ');l.href='https://sumutabi.jp/';p.append(l);const gp=el('p'),ga=el('a','','Google アナリティクス');ga.href='https://policies.google.com/technologies/partner-sites?hl=ja';gp.style.fontSize='11px';gp.append('アクセス数の計測に',ga,'（Cookie）を使っています');t.append(p,gp);q.push(t)}
 B.replaceChildren(...q);B.scrollTop=0}
let shown=0;const cnt=()=>{const to=D.days[day].residents,f=shown,t0=performance.now();cancelAnimationFrame(cnt.r);if(calm){$('n').textContent=(shown=to).toLocaleString('ja-JP');return}const k=()=>{const u=ss(0,900,performance.now()-t0);shown=Math.round(mix(f,to,u));$('n').textContent=shown.toLocaleString('ja-JP');if(u<1)cnt.r=requestAnimationFrame(k)};k()};
const vis=()=>{const v=D.days[day].visitors;$('vp').hidden=!v;$('v').textContent=(v||0).toLocaleString('ja-JP')};// 上の帯(題と人数)が1行に収まらない幅では、字を少し小さくして収める(.top.s)。それでも収まらなければ、もとの大きさのまま2行にする。数えている途中でなく、数え終わりの人数で測る
const fit=()=>{const t=document.querySelector('.top'),c=t.cloneNode(true),two=()=>c.children[1].getBoundingClientRect().top>c.children[0].getBoundingClientRect().bottom-4;c.style.visibility='hidden';c.setAttribute('aria-hidden','true');c.children[1].removeAttribute('aria-live');
 c.querySelector('b').textContent=D.days[day].residents.toLocaleString('ja-JP');c.classList.remove('s');t.after(c);let s=false;if(two()){c.classList.add('s');s=!two()}c.remove();t.classList.toggle('s',s)};
let sync=()=>{panel();cnt();vis();fit()},go=id=>{area=id;panel()};
sync();addEventListener('resize',fit);if(document.fonts)document.fonts.ready.then(fit);

try{await world()}catch(e){console.error(e);$('msg').textContent='この端末では3Dを表示できませんでした。町のようすは下の説明で見られます。'}

async function world(){
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;let dpr=Math.min(devicePixelRatio,3),fn=0,slow=0,every=2;
const S=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,1400);
S.add(new T.HemisphereLight(0xe8f6ff,0x9a8f6a,1.75));const sun=new T.DirectionalLight(0xfff0d8,2.7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;S.add(sun,sun.target);

// ---- 地形のデータ ----
// 1めもり=UMメートル(約14.2km)。高さは2.6倍に強調。町の1マス(K)=150m
const m={w:597,h:768,cx:132,cy:124,cw:349,ch:560,x0:1802,y0:794,tx:14,ty:18,z:11},n=2**m.z,SC=20/m.ty,TW=m.tx*SC,TH=20,UM=40075016*Math.cos(36.1*Math.PI/180)/n/SC,VX=2.6/UM,K=150/UM;
const[buf,RD,LJ]=await Promise.all([get('terrain.bin','arrayBuffer'),get('roads.json?v=1','json').catch(e=>(console.warn('道のデータなし',e),null)),get('lots.json','json').catch(e=>(console.warn('区画のデータなし',e),null))]);
const W=m.cw,N=W*m.ch,hh=new Uint16Array(buf,0,N),mk=new Uint8Array(buf,N*2,N);
const X=i=>((i+m.cx+.5)/m.w-.5)*TW-.35,Zz=j=>((j+m.cy+.5)/m.h-.5)*TH-.9; // 県の真ん中を原点に寄せる
const gi=x=>((x+.35)/TW+.5)*m.w-.5-m.cx,gj=z=>((z+.9)/TH+.5)*m.h-.5-m.cy;
const LL=(lon,lat)=>[((lon+180)/360*n-m.x0)/m.tx*TW-TW/2-.35,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*n-m.y0)/m.ty*TH-TH/2-.9];
const R0=new Float32Array(N);for(let i=0;i<N;i++)R0[i]=hh[i]/8*VX;const H=R0.slice(); // R0=元の地形、H=町の下をならした地形
// 地形の三角形と同じ分け方で高さを読む(家や道が地面から浮かないように)
const tri=(G,x,z)=>{const u=cl(gi(x),0,W-1.001),v=cl(gj(z),0,m.ch-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*W+i,h0=G[k],h1=G[k+W+1];return b>=a?h0+(G[k+W]-h0)*b+(h1-G[k+W])*a:h0+(G[k+1]-h0)*a+(h1-G[k+1])*b};
const raw=(x,z)=>tri(R0,x,z),hAt=(x,z)=>tri(H,x,z);
const inside=(x,z)=>{const i=Math.round(gi(x)),j=Math.round(gj(z));return i>3&&j>3&&i<W-4&&j<m.ch-4&&mk[j*W+i]>200};
const slp=(x,z)=>{const d=.02;return Math.hypot(raw(x+d,z)-raw(x-d,z),raw(x,z+d)-raw(x,z-d))/(2*d*2.6)}; // 本当のかたむき
// 湖(高さがまったく同じ所が広く続く)。家や木を置かない
const WL=new Float32Array(N);{const seen=new Uint8Array(N);for(let s=0;s<N;s++){if(seen[s]||mk[s]<128)continue;const h=hh[s],st=[s],c=[];seen[s]=1;while(st.length){const u=st.pop();c.push(u);const i=u%W,j=u/W|0;for(const v of[i?u-1:-1,i<W-1?u+1:-1,j?u-W:-1,j<m.ch-1?u+W:-1])if(v>=0&&!seen[v]&&hh[v]==h){seen[v]=1;st.push(v)}}if(c.length>=8)for(const u of c)WL[u]=h/8+.4}}
const wet=(x,z)=>{const i=Math.round(gi(x)),j=Math.round(gj(z)),a=raw(x,z)/VX;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const l=WL[(j+q)*W+i+p];if(l&&a<l)return true}return false};

// ---- 町と建物の置き場所 ----
// 町ごとに、拠点(lon,lat)を原点にしたマス目を持つ。x=東、z=南、1マス=150m
for(const a of D.areas){[a.x,a.z]=LL(a.lon,a.lat);a.turn=a.turn||0;a.k=K;const c=Math.cos(a.turn),s=Math.sin(a.turn);
 a.W=(x,z)=>[a.x+(x*c+z*s)*K,a.z+(z*c-x*s)*K];a.L=(x,z)=>{const u=(x-a.x)/K,w=(z-a.z)/K;return[u*c-w*s,u*s+w*c]}}
const RZ=5.3,SZ=8.2; // 松本の町: 女鳥羽川と、駅前の通りの位置
const FIX={castle:[0,0,0],river:[0,0,RZ],nawate:[0,0,RZ-1.3],nakamachi:[0,0,RZ+1.45],vault:[1.15,0,RZ+1.4],shop:[-3.3,0,9.5]},RY0={vault:-.12,power:.16,shop:.45};
for(const b of D.buildings){const a=A[b.area];b.plan=b.planDay!=null&&b.day==null;b.geo=MD[b.type](b.plan,b.style||b.water);
 let p=b.at||FIX[b.type];if(!p){const[x,z]=b.ll?a.L(...LL(...b.ll)):[0,0];p=[x,0,z]}b.p=[p[0],p[1]||0,p[2]];if(b.ry==null&&!b.rail)b.ry=RY0[b.type]||0;
 b.geo.computeBoundingBox();const q=b.geo.boundingBox;b.fp=[q.min.x,q.max.x,Math.min(q.min.z,b.type=='station'?-1.05:9),b.type=='station'?1.15:q.max.z]; // 足もとの四角(駅は線路まで)
 b.W=(x,z)=>{const c=Math.cos(b.ry),s=Math.sin(b.ry);return a.W(b.p[0]+x*c+z*s,b.p[2]+z*c-x*s)};
 b.in=(x,z,g)=>{const c=Math.cos(b.ry),s=Math.sin(b.ry),u=x-b.p[0],w=z-b.p[2],X1=u*c-w*s,Z1=u*s+w*c;return X1>b.fp[0]-g&&X1<b.fp[1]+g&&Z1>b.fp[2]-g&&Z1<b.fp[3]+g}}

// ---- 道と線路の道すじ ----
// roads.json は、国土地理院のベクトルタイルから作った県内の国道・県道・鉄道の網。ここから町どうしを結ぶ道すじを探す
const net=E=>{const q=RD.q,P=RD.n,adj=[...Array(P.length/2)].map(()=>[]),pl=E.map((e,i)=>{let x=P[e[0]*2],y=P[e[0]*2+1];const p=[[x/q,y/q]],d=e[3];for(let k=0;k<d.length;k+=2){x+=d[k];y+=d[k+1];p.push([x/q,y/q])}p.push([P[e[1]*2]/q,P[e[1]*2+1]/q]);const cum=[0];for(let k=1;k<p.length;k++)cum.push(cum[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));const w=(e[2]&7)==1?1.5:1;if(e[0]!=e[1]){adj[e[0]].push([e[1],cum.at(-1)*w,i]);adj[e[1]].push([e[0],cum.at(-1)*w,i])}return{p,cum,w,tn:e[2]&8?1:0,a:e[0],b:e[1]}});return{adj,pl}};
// いちばん近い道の点。T1 があれば、出発点からたどり着ける道だけ
const snap=(G,x,z,T1)=>{let b=null,bd=1e9;G.pl.forEach((e,i)=>{if(e.a==e.b||T1&&T1.D[e.a]>1e17)return;e.p.forEach((q,k)=>{const d=(q[0]-x)**2+(q[1]-z)**2;if(d<bd){bd=d;b={i,k,x:q[0],z:q[1]}}})});return b};
// 出発点(いくつでも)から網全体への近道
const reach=(G,src)=>{const nn=G.adj.length,Dd=new Float64Array(nn).fill(1e18),pe=new Int32Array(nn).fill(-1),from=new Int32Array(nn).fill(-1),done=new Uint8Array(nn);
 src.forEach((s,j)=>{const e=G.pl[s.i];for(const[u,c]of[[e.a,e.cum[s.k]*e.w],[e.b,(e.cum.at(-1)-e.cum[s.k])*e.w]])if(c<Dd[u]){Dd[u]=c;from[u]=j}});
 for(;;){let u=-1,bd=1e18;for(let i=0;i<nn;i++)if(!done[i]&&Dd[i]<bd){bd=Dd[i];u=i}if(u<0)break;done[u]=1;for(const[v,c,i]of G.adj[u])if(bd+c<Dd[v]){Dd[v]=bd+c;pe[v]=i;from[v]=from[u]}}return{D:Dd,pe,from,src}};
// 出発点から t までを、道のかけら(重ならないよう名前つき)の列で返す。点は [x,z,トンネル]
const route=(G,T1,t)=>{const e=G.pl[t.i],seg=(e,k0,k1)=>{const o=[];for(let k=k0;k0<=k1?k<=k1:k>=k1;k+=k0<=k1?1:-1)o.push([e.p[k][0],e.p[k][1],e.tn]);return o},out=[];
 for(const[j,s]of T1.src.entries())if(s.i==t.i)return{src:j,parts:[{key:'p'+t.i+'_'+Math.min(s.k,t.k)+'_'+Math.max(s.k,t.k),P:seg(e,s.k,t.k)}]};
 const da=T1.D[e.a]+e.cum[t.k]*e.w,db=T1.D[e.b]+(e.cum.at(-1)-e.cum[t.k])*e.w;if(Math.min(da,db)>1e17)return null;
 let u=da<=db?e.a:e.b;out.push({key:'t'+t.i+'_'+t.k+(da<=db?'a':'b'),P:seg(e,da<=db?0:e.p.length-1,t.k)});
 while(T1.pe[u]>=0){const f=G.pl[T1.pe[u]],fw=f.b==u;out.push({key:'e'+T1.pe[u],P:seg(f,0,f.p.length-1),rev:!fw});u=fw?f.a:f.b}
 const j=T1.from[u],s=T1.src[j],se=G.pl[s.i];out.push({key:'s'+j+(u==se.a?'a':'b'),P:seg(se,s.k,u==se.a?0:se.p.length-1)});return{src:j,parts:out.reverse()}};
// かけらをつないだ点の列(出発点から順に)
const chain=r=>{const o=[];for(const q of r.parts){const P=q.rev?[...q.P].reverse():q.P;for(const p of P){const l=o.at(-1);if(l&&l[0]==p[0]&&l[1]==p[1]){l[2]=l[2]||p[2];continue}o.push([...p])}}return o};
// 道と線路の点(家や木を置かないため)
const LN=new Map(),lnAdd=(x,z,w)=>{const k=Math.floor(x/.05)+','+Math.floor(z/.05);let l=LN.get(k);if(!l)LN.set(k,l=[]);l.push(x,z,w)},onLine=(x,z,g=0)=>{const r=Math.ceil((g+.012)/.05),i0=Math.floor(x/.05),j0=Math.floor(z/.05);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const l=LN.get((i0+i)+','+(j0+j));if(l)for(let k=0;k<l.length;k+=3)if(Math.hypot(l[k]-x,l[k+1]-z)<l[k+2]+g)return true}return false};
// 点の列をなめらかな線にして、ほぼ同じ間かくの点にする
const smooth=(C,step)=>{const c=new T.CatmullRomCurve3(C.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal'),P=[],tn=[],nn=C.length-1;for(let k=0;k<nn;k++){const s=Math.max(1,Math.ceil(Math.hypot(C[k+1][0]-C[k][0],C[k+1][1]-C[k][1])/step));for(let j=0;j<s;j++){P.push(c.getPoint((k+j/s)/nn));tn.push(C[k][2]&&C[k+1][2]?1:0)}}P.push(c.getPoint(1));tn.push(0);return{P,tn}};
const split=(C,step)=>{const P=[],tn=[];for(let k=0;k<C.length-1;k++){const s=Math.max(1,Math.ceil(Math.hypot(C[k+1][0]-C[k][0],C[k+1][1]-C[k][1])/step));for(let j=0;j<s;j++){P.push(new T.Vector3(mix(C[k][0],C[k+1][0],j/s),0,mix(C[k][1],C[k+1][1],j/s)));tn.push(C[k][2]&&C[k+1][2]?1:0)}}const e=C.at(-1);P.push(new T.Vector3(e[0],0,e[1]));tn.push(0);return{P,tn}};
const G0=RD&&{rail:net(RD.rail),road:net(RD.road)};
// 線路: 出発の駅(rail に id)から、本物の線路の道すじをたどって着く。駅の前後は、置いた駅のホームに合わせる
const RAIL=[];for(const b of D.buildings.filter(b=>b.rail)){const o=D.buildings.find(q=>q.id==b.rail),a=A[b.area];let mid=[];
 if(G0){const G=G0.rail,T1=o.T1||(o.T1=reach(G,[snap(G,...(o.ll?LL(...o.ll):o.W(0,.74)))])),t=snap(G,...(b.ll?LL(...b.ll):a.W(b.p[0],b.p[2])),T1),r=t&&route(G,T1,t);if(r)mid=chain(r)}
 const oc=o.W(0,.74),e=mid.at(-1)||a.W(b.p[0],b.p[2]);if(b.ry==null){let f=oc;for(const p of mid)if(Math.hypot(p[0]-e[0],p[1]-e[1])>8*K)f=p;b.ry=Math.atan2(f[1]-e[1],e[0]-f[0])-a.turn} // 着く向きに駅を向ける
 const bc=b.W(0,.74),so=Math.sign((bc[0]-oc[0])*(o.W(1,.74)[0]-oc[0])+(bc[1]-oc[1])*(o.W(1,.74)[1]-oc[1]))||1,O1=[-2.2,0,2.4,5.5].map(x=>o.W(x*so,.74)),D1=[-5.5,-2.4,0,2.2].map(x=>b.W(x,.74));
 const dir=(p,r)=>{const l=Math.hypot(r[0]-p[0],r[1]-p[1]);return[(r[0]-p[0])/l,(r[1]-p[1])/l]},d0=dir(O1[2],O1[3]),d1=dir(D1[0],D1[1]);
 let i0=mid.findIndex(p=>(p[0]-O1[3][0])*d0[0]+(p[1]-O1[3][1])*d0[1]>3*K),i1=mid.length-1;while(i1>=0&&(D1[0][0]-mid[i1][0])*d1[0]+(D1[0][1]-mid[i1][1])*d1[1]<3*K)i1--;
 const{P,tn}=smooth([...O1,...(i0>=0&&i1>=i0?mid.slice(i0,i1+1):[]),...D1],.25*K);for(const p of P)lnAdd(p.x,p.z,.5*K);RAIL.push({b,o,P,tn})}
// 道: 人の住む町を、国道の道すじで松本とつなぐ。松本の町へは北、南、東の出入口から入る
const ROAD=new Map(),GATE=[[0,-5.3,0,-9.5],[0,12.7,0,17],[10.5,SZ,15,SZ]];
if(G0){const G=G0.road,add=(key,P,d)=>{const q=ROAD.get(key);if(q)q.d=Math.min(q.d,d);else ROAD.set(key,{P,d})},src=GATE.map(g=>snap(G,...base.W(g[2],g[3]))),T1=reach(G,src);
 for(const a of D.areas){if(a.base||!a.no.length)continue;const t=snap(G,a.x,a.z,T1),r=t&&route(G,T1,t);if(!r)continue;const d=a.no[0].d,g=GATE[r.src],s=src[r.src];
  add('g'+r.src,[[...base.W(g[0],g[1]),0],[...base.W(mix(g[0],g[2],.45),mix(g[1],g[3],.45)),0],[s.x,s.z,0]],d);for(const q of r.parts)add(q.key,q.P,d);
  if(Math.hypot(t.x-a.x,t.z-a.z)>3*K)add('h'+a.id,[[t.x,t.z,0],[a.x,a.z,0]],d)}
 for(const q of ROAD.values()){Object.assign(q,split(q.P,.5*K));for(const p of q.P)lnAdd(p.x,p.z,.38*K)}}
// 道や線路、水の上に乗った建物は、近くの空いた所へずらす(松本の町と駅は動かさない)
{const bad=(b,x,z)=>{const a=A[b.area],c=Math.cos(b.ry),s=Math.sin(b.ry);for(let u=0;u<=4;u++)for(let w=0;w<=4;w++){const X=mix(b.fp[0]-.2,b.fp[1]+.2,u/4),Z=mix(b.fp[2]-.2,b.fp[3]+.2,w/4),[wx,wz]=a.W(x+X*c+Z*s,z+Z*c-X*s);if(!inside(wx,wz)||wet(wx,wz)||onLine(wx,wz,.1*K))return true}return false},set=[];
 for(const b of D.buildings){const a=A[b.area];if(!a.base&&b.type!='station'){const clash=(x,z)=>bad(b,x,z)||set.some(q=>q.area==b.area&&Math.abs(q.p[0]-x)<(q.fp[1]-q.fp[0]+b.fp[1]-b.fp[0])/2+.3&&Math.abs(q.p[2]-z)<(q.fp[3]-q.fp[2]+b.fp[3]-b.fp[2])/2+.3);
   if(clash(b.p[0],b.p[2])){const[x0,,z0]=b.p;find:for(let r=.4;r<16;r+=.4)for(let t=0;t<20;t++){const x=x0+Math.cos(t*.31416)*r,z=z0+Math.sin(t*.31416)*r;if(!clash(x,z)){b.p[0]=x;b.p[2]=z;break find}}}}set.push(b)}}

// ---- 家の区画。町の中心から、平らな土地へ順に広がる ----
// 区画は6軒ごとに南北の道で区切る。どの区画に何番目の県民が住むかは、人数が増えても変わらない
const PX=.95,PT=1.45,NB=6,AV=.7,lotX=c=>c>=0?(c+.5)*PX+Math.floor(c/NB)*AV+AV/2:-lotX(-1-c),lotZ=(a,r)=>(a.base?SZ+.9:.55)+r*PT;
// 松本の町で家を建てない所: 城と広場、縄手通りと川、駅、大通り、駅前の通り、畑
const RES=[[-4.6,4.6,-3.1,3.3],[-6.9,6.9,3.3,7.8],[-8.9,-5.7,5.6,10.8],[-.38,.38,-5.6,13],[-6.3,10.8,SZ-.36,SZ+.36],[6.2,9.5,8.6,11.2]];
const land=(x,z,sl)=>inside(x,z)&&inside(x+4*K,z)&&inside(x-4*K,z)&&inside(x,z+4*K)&&inside(x,z-4*K)&&!wet(x,z)&&slp(x,z)<sl;
const LOTS=new Map(),lk=(x,z)=>Math.round(x/K/1.5)+','+Math.round(z/K/1.5),taken=(x,z,a)=>{const i=Math.round(x/K/1.5),j=Math.round(z/K/1.5);for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(const l of LOTS.get((i+p)+','+(j+q))||[])if(l.a!=a&&Math.hypot(l.wx-x,l.wz-z)<2.2*K)return true;return false};
const free=(a,x,z)=>{if(a.base&&RES.some(r=>x+.46>r[0]&&x-.46<r[1]&&z+.72>r[2]&&z-.42<r[3]))return false;
 for(const b of D.buildings)if(b.area==a.id&&(b.in(x,z-.1,.7)||b.in(x,z+.45,.6)))return false;
 for(const[u,w]of[[0,0],[-.4,.55],[.4,.55],[-.4,-.35],[.4,-.35]]){const[wx,wz]=a.W(x+u,z+w);if(onLine(wx,wz,.12*K)||wet(wx,wz))return false}const[wx,wz]=a.W(x,z);return!taken(wx,wz,a)};
// 区画の順番: 町の中心に近い順で、平らな土地が先、けわしい土地はあと。人数が増えても順番は変わらない
const SLC=[.07,.119,.2023,.34391,.584647,.9939],grow=(a,need,used)=>{const cx=0,cz=a.base?4.4:0,hs=(c,r)=>{const v=Math.sin(c*127.1+r*311.7)*43758.5453;return v-Math.floor(v)},dd=(c,r)=>Math.hypot((lotX(c)-cx)*.85,lotZ(a,r)-cz)+hs(c,r)*1.6;
 const lots=[],seen=new Set(),hp=[],push=(c,r)=>{const k=c+','+r;if(seen.has(k))return;seen.add(k);const[wx,wz]=a.W(lotX(c),lotZ(a,r));if(!land(wx,wz,SLC[5]))return;const s=slp(wx,wz);let t=0;while(s>=SLC[t])t++;const e=[t*1e4+dd(c,r),c,r];let i=hp.push(e)-1;while(i>0){const p=(i-1)>>1;if(hp[p][0]<=e[0])break;hp[i]=hp[p];i=p}hp[i]=e},
  pop1=()=>{const top=hp[0],e=hp.pop();if(hp.length){let i=0;for(;;){let c=i*2+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[c][0]>=e[0])break;hp[i]=hp[c];i=c}hp[i]=e}return top};
 for(let c=-3;c<3;c++)for(let r=-3;r<3;r++)push(c,r);let guard=0;
 while(hp.length&&lots.length<need&&guard++<90000){const[,c,r]=pop1(),x=lotX(c),z=lotZ(a,r);if(!used.has(c+','+r)&&free(a,x,z)){const[wx,wz]=a.W(x,z);lots.push({c,r,x,z,wx,wz,a})}push(c+1,r);push(c-1,r);push(c,r+1);push(c,r-1)}
 return lots};
// どの家がどの区画かは lots.json におぼえてある(毎日の更新のとき tools/lots.mjs で書き足す)。おぼえた区画はそのまま使い、
// 建物や道でふさがった家と、まだ書かれていない家だけ、順番の先の空いた区画へ入れる。ほかの家は動かない
const LOTJ=LJ&&LJ.lots&&typeof LJ.lots=='object'?LJ.lots:{};
for(const a of[...D.areas.filter(a=>!a.base),base]){const st=String(Object.prototype.hasOwnProperty.call(LOTJ,a.id)?LOTJ[a.id]:'').split(' ').slice(0,20000).map(s=>{const q=/^(-?\d{1,3}),(-?\d{1,3})$/.exec(s);return q?[+q[1],+q[2]]:null}),used=new Set(),lots=[];let miss=0;
 for(let i=0;i<a.max;i++){const q=st[i],k=q&&q[0]+','+q[1];if(!q||used.has(k)){miss++;continue}const x=lotX(q[0]),z=lotZ(a,q[1]);if(!free(a,x,z)){miss++;continue}used.add(k);const[wx,wz]=a.W(x,z);lots[i]={c:q[0],r:q[1],x,z,wx,wz,a}}
 if(miss){const add=grow(a,miss,used);let j=0;for(let i=0;i<a.max;i++)if(!lots[i]&&add[j])lots[i]=add[j++]}
 a.lots=lots.filter(Boolean);a.fresh=miss;const now=new Set(a.lots.map(l=>l.c+','+l.r));a.tail=st.slice(a.max).filter(q=>q&&!now.has(q[0]+','+q[1]));
 for(const l of a.lots){const k=lk(l.wx,l.wz);let q=LOTS.get(k);if(!q)LOTS.set(k,q=[]);q.push(l)}}
// 家。1軒ずつ形、色、向き、庭がちがう
const LIKE={karuizawa:[3,6,9,14,14],iida:[7],nagano:[7,1],ueda:[13],suwa:[12],nakano:[11]},homes=[];
for(const a of D.areas){const r=MD.rng([...a.id].reduce((s,c)=>(s*31+c.charCodeAt(0))%99991,7)+3);let bag=[];a.lots.forEach((l,i)=>{if(!bag.length){bag=[...Array(HM.HN).keys()];for(let j=bag.length-1;j>0;j--){const q=r()*(j+1)|0;[bag[j],bag[q]]=[bag[q],bag[j]]}}
 const L=LIKE[a.id],ty=L&&i<L.length?L[i]:bag.pop(),x=l.x+(r()-.5)*.08,z=l.z+(r()-.5)*.06,[wx,wz]=a.W(x,z);
 homes.push({a,i,l,x,z,wx,wz,ry:(r()-.5)*.3,sc:.94+r()*.13,ty,yd:r()*HM.yards.length|0,pv:r()*4|0,k:0,ph:r()*6.28,sp:.5+r()*.5,no:a.no[i],id:homes.length,at:0,rc:r()*8|0,wc:r()*6|0,hc:r()*5|0})})}
for(let i=1;i<homes.length;i++)if(homes[i].a==homes[i-1].a&&homes[i].rc==homes[i-1].rc)homes[i].rc=(homes[i].rc+3)%8;

// ---- 町の下の地形をならす ----
// 家の並ぶ所はゆるやかに、建物の足もとは平らにする
const tg=(i,j)=>{let s=0,w=0;for(let q=-4;q<5;q++)for(let p=-4;p<5;p++){const u=cl(i+p,0,W-1),v=cl(j+q,0,m.ch-1),e=(5-Math.abs(p))*(5-Math.abs(q));s+=R0[v*W+u]*e;w+=e}return s/w};
{const wg=new Map();for(const h of homes){const i0=Math.round(gi(h.wx)),j0=Math.round(gj(h.wz));for(let q=-4;q<5;q++)for(let p=-4;p<5;p++){const i=i0+p,j=j0+q;if(i<0||j<0||i>=W||j>=m.ch)continue;const d=Math.max(Math.abs(X(i)-h.wx),Math.abs(Zz(j)-h.wz))/K,w=1-ss(3.6,8.6,d);if(w>(wg.get(j*W+i)||0))wg.set(j*W+i,w)}}
 for(const[k,w]of wg)if(!WL[k])H[k]=mix(R0[k],tg(k%W,k/W|0),w)}
// 建物の足もと(近い建物はひとまとめ)
const PATCH=[];for(const a of D.areas){let gs=D.buildings.filter(b=>b.area==a.id).map(b=>{const c=[[0,2],[1,2],[0,3],[1,3]].map(([i,j])=>{const q=Math.cos(b.ry),s=Math.sin(b.ry),x=b.fp[i],z=b.fp[j];return[b.p[0]+x*q+z*s,b.p[2]+z*q-x*s]});return{a,bs:[b],r:[Math.min(...c.map(p=>p[0])),Math.max(...c.map(p=>p[0])),Math.min(...c.map(p=>p[1])),Math.max(...c.map(p=>p[1]))]}});
 if(a.base)gs.push({a,bs:[],r:[-9.4,10.8,-5.5,12.8]});
 for(let again=true;again;){again=false;for(let i=0;i<gs.length&&!again;i++)for(let j=i+1;j<gs.length;j++){const p=gs[i].r,q=gs[j].r;if(p[0]<q[1]+7&&p[1]>q[0]-7&&p[2]<q[3]+7&&p[3]>q[2]-7){gs[i]={a,bs:[...gs[i].bs,...gs[j].bs],r:[Math.min(p[0],q[0]),Math.max(p[1],q[1]),Math.min(p[2],q[2]),Math.max(p[3],q[3])]};gs.splice(j,1);again=true;break}}}
 for(const g of gs){const pts=g.bs.length?g.bs.map(b=>a.W(b.p[0],b.p[2])):[a.W((g.r[0]+g.r[1])/2,(g.r[2]+g.r[3])/2)];if(a.base&&!g.bs.length||g.bs.some(b=>b.type=='castle'))pts.length=0,pts.push([a.x,a.z]);g.y=pts.reduce((s,p)=>s+tg(Math.round(gi(p[0])),Math.round(gj(p[1]))),0)/pts.length;PATCH.push(g)}}
for(const g of PATCH){const a=g.a,c=[[g.r[0]-9,g.r[2]-9],[g.r[1]+9,g.r[2]-9],[g.r[0]-9,g.r[3]+9],[g.r[1]+9,g.r[3]+9]].map(p=>a.W(...p)),i0=Math.floor(gi(Math.min(...c.map(p=>p[0])))),i1=Math.ceil(gi(Math.max(...c.map(p=>p[0])))),j0=Math.floor(gj(Math.min(...c.map(p=>p[1])))),j1=Math.ceil(gj(Math.max(...c.map(p=>p[1]))));
 for(let j=Math.max(0,j0);j<=Math.min(m.ch-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(W-1,i1);i++){const[x,z]=a.L(X(i),Zz(j)),d=Math.max(g.r[0]-x,x-g.r[1],g.r[2]-z,z-g.r[3]),w=1-ss(3.6,8.6,d);if(w>0&&!WL[j*W+i])H[j*W+i]=mix(H[j*W+i],g.y,w)}}
for(const a of D.areas)a.y=hAt(a.x,a.z);
for(const b of D.buildings){const a=A[b.area],g=PATCH.find(g=>g.bs.includes(b));b.yo=(g.y-a.y)/K}
// 家の高さ: 足もとのいちばん高い所に合わせる(下は石垣でうめる)
for(const h of homes){const a=h.a;let y=-1e9;for(const[u,w]of[[0,0],[-.36,-.3],[.36,-.3],[-.36,.34],[.36,.34],[-.48,.72],[.48,.72]]){const[x,z]=a.W(h.x+u,h.z+w);y=Math.max(y,hAt(x,z))}h.wy=y;h.yl=(y-a.y)/K}
// 町の芝生の範囲(地形の色にまぜる絵)
const MS=3,mc=document.createElement('canvas');mc.width=W*MS;mc.height=m.ch*MS;const mg=mc.getContext('2d',{willReadFrequently:true}),mp=(x,z)=>[(gi(x)+.5)*MS,(gj(z)+.5)*MS],ml=K/(TW/m.w)*MS;mg.fillStyle='#000';mg.fillRect(0,0,mc.width,mc.height);mg.fillStyle='#f00';
for(const h of homes){const[x,y]=mp(h.wx,h.wz);mg.beginPath();mg.arc(x,y,2.1*ml,0,7);mg.fill()}
const LD=D.days.length-1;for(const g of PATCH){if(g.bs.length&&g.bs.every(b=>b.day==null&&b.planEnd<=LD))continue;const a=g.a,e=1.3;mg.beginPath();[[g.r[0]-e,g.r[2]-e],[g.r[1]+e,g.r[2]-e],[g.r[1]+e,g.r[3]+e],[g.r[0]-e,g.r[3]+e]].forEach((p,i)=>{const q=mp(...a.W(...p));i?mg.lineTo(...q):mg.moveTo(...q)});mg.fill()}
const md=mg.getImageData(0,0,mc.width,mc.height).data,lawnAt=(x,z)=>{const[u,v]=mp(x,z),i=cl(Math.round(u),0,mc.width-1),j=cl(Math.round(v),0,mc.height-1);return md[(j*mc.width+i)*4]/255};

// ---- 地形: 県境で切り抜いた厚みのある模型 ----
{const pos=[],uv=[],idx=[],id=new Map(),wall=[],wc=[],mv=(i,j)=>mk[j*W+i]/255-.5;
 const V=(key,u,v)=>{let k=id.get(key);if(k==null){k=pos.length/3;id.set(key,k);const x=X(u),z=Zz(v);pos.push(x,hAt(x,z),z);uv.push((u+.5)/m.cw,1-(v+.5)/m.ch)}return k};
 const BY=-1.15,top=new T.Color('#7ba648'),e1=new T.Color('#b07c4a'),e2=new T.Color('#7d5534');
 for(let j=0;j<m.ch-1;j++)for(let i=0;i<W-1;i++){const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],v=c.map(p=>mv(...p));if(v.every(x=>x<=0))continue;const P=[];
  for(let k=0;k<4;k++){const q=(k+1)%4,[a,b]=c[k],[d,e]=c[q];if(v[k]>0)P.push([V(b*W+a,a,b),0]);if(v[k]>0!=v[q]>0){const t=v[k]/(v[k]-v[q]),f=a==d?`v${a},${Math.min(b,e)}`:`h${Math.min(a,d)},${b}`;P.push([V(f,mix(a,d,t),mix(b,e,t)),v[k]>0?1:2])}}
  for(let k=1;k<P.length-1;k++)idx.push(P[0][0],P[k][0],P[k+1][0]);
  for(let k=0;k<P.length;k++)if(P[k][1]==1&&P[(k+1)%P.length][1]==2)wall.push([P[k][0],P[(k+1)%P.length][0]])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const tx=await new T.TextureLoader().loadAsync('terrain.jpg');tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const tm=new T.MeshStandardMaterial({map:tx,roughness:.95}),mt=new T.CanvasTexture(mc);mt.anisotropy=4;
 tm.onBeforeCompile=q=>{q.uniforms.tM={value:mt};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;uniform sampler2D tM;float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`).replace('#include <map_fragment>',`#include <map_fragment>
float lk=smoothstep(.3,.62,texture2D(tM,vMapUv).r+.3*(ns(vP.xz*38.)*.6+ns(vP.xz*130.)*.4-.5));
float n1=ns(vP.xz*95.)*.6+ns(vP.xz*300.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.21,.47,.09),vec3(.33,.60,.14),smoothstep(.25,.75,n1)),lk*.92*(1.-smoothstep(-.02,.06,diffuseColor.b-diffuseColor.g)));
float dv=length(vViewPosition);diffuseColor.rgb*=1.+(1.-smoothstep(1.,4.,dv))*.16*(ns(vP.xz*90.)*.5+ns(vP.xz*230.)*.5-.5)+(1.-smoothstep(.06,.5,dv))*.14*(ns(vP.xz*700.)*.5+ns(vP.xz*1900.)*.5-.5);`)};
 const t=new T.Mesh(g,tm);t.receiveShadow=true;t.renderOrder=-3;S.add(t);
 const wp=[];for(const[a,b]of wall){const p=k=>pos.slice(k*3,k*3+3),A1=p(a),B1=p(b),ys=(y,f)=>mix(y,BY,f),st=[0,.07,.45,1],cs=[top,e1,e2];for(let s=0;s<3;s++){const q=(P,f)=>[P[0],ys(P[1],f),P[2]],a0=q(A1,st[s]),b0=q(B1,st[s]),a1=q(A1,st[s+1]),b1=q(B1,st[s+1]);wp.push(...a0,...a1,...b1,...a0,...b1,...b0);for(let i=0;i<6;i++)wc.push(cs[s].r,cs[s].g,cs[s].b)}}
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wp,3));wg.setAttribute('color',new T.Float32BufferAttribute(wc,3));wg.computeVertexNormals();const wm=new T.Mesh(wg,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));wm.renderOrder=-3;S.add(wm)}
// ---- まわりの日本列島(形だけ) ----
const LAND=-.62;let JB=[-4.5,4.5,-7,7];
try{const J=await get('japan.json','json'),L=[],G=['#a9d48a','#b7dc97','#9ccb7f','#c3e2a2','#aed69a'],c=new T.Color(),side=new T.Color('#b98a5c');
 J.forEach((o,k)=>{for(const p of o.p){const q=[];for(let i=0;i<p.length;i+=2)q.push(new T.Vector2(p[i],-p[i+1]));let g=new T.ExtrudeGeometry(new T.Shape(q),{depth:.55,bevelEnabled:false});if(g.index)g=g.toNonIndexed();g.rotateX(-Math.PI/2);g.translate(0,LAND-.55,0);const N=g.attributes.normal,C=new Float32Array(N.count*3);for(let i=0;i<N.count;i++){c.set(G[(k*2+(k/5|0))%5]);if(N.getY(i)<.5)c.copy(side);C.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T.BufferAttribute(C,3));g.deleteAttribute('uv');L.push(g);for(let i=0;i<p.length;i+=2){JB[0]=Math.min(JB[0],p[i]);JB[1]=Math.max(JB[1],p[i]);JB[2]=Math.min(JB[2],p[i+1]);JB[3]=Math.max(JB[3],p[i+1])}}});
 const m=new T.Mesh(T.mergeGeometries(L),new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));m.receiveShadow=true;m.renderOrder=-3;S.add(m)}catch(e){console.warn('日本列島なし',e)}
await Promise.race([document.fonts.load('900 60px "M PLUS Rounded 1c"','長野県首都計画本部山賊焼き').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);

// ---- 町 ----
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}),tint=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
tint.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float tint;attribute vec3 cA,cB;').replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb*=tint>1.5?cB:tint>.5?cA:vec3(1.);')};
const mesh=(g,p,mt=mat)=>{const q=new T.Mesh(g,mt);q.castShadow=q.receiveShadow=true;p.add(q);return q};
const STEAM=[],FANS=[],sign=(s,w,h,p,x,y,z,bg='#d8362e')=>{const c=document.createElement('canvas');c.width=1536;c.height=768*h/w;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#fff';g.lineWidth=24;g.strokeRect(24,24,c.width-48,c.height-48);g.fillStyle='#fff';let f=c.height*.6;g.font=`900 ${f}px "M PLUS Rounded 1c",sans-serif`;f*=Math.min(1,(c.width-180)/g.measureText(s).width);g.font=`900 ${f}px "M PLUS Rounded 1c",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,c.width/2,c.height/2+f*.05);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));q.position.set(x,y,z);p.add(q);return q};
const things=[],spin=[],P0=new T.Vector3(),MT=new T.Matrix4(),Q1=new T.Quaternion(),V1=new T.Vector3(),V2=new T.Vector3(),UP=new T.Vector3(0,1,0);
for(const a of D.areas){a.g=new T.Group();a.g.position.set(a.x,a.y,a.z);a.g.rotation.y=a.turn;a.g.scale.setScalar(K);S.add(a.g)}
// 松本の町の通り: 城の前から駅前の通りまでの大通り、駅前の通り、城の前の広場
{const k=new MD.Kit(),A1='#dccfb2',B1='#c3b393',C1=['#e9dfc8','#cfc1a2','#f0e8d4'],r=MD.rng(31),ns=(x,z0,z1,w=.52)=>{const l=z1-z0;k.rb(w+.1,.02,l+.06,B1,x,0,(z0+z1)/2,.009).rb(w,.028,l,A1,x,0,(z0+z1)/2,.012);for(let i=0;i<l*10;i++)k.add(new T.CylinderGeometry(.03+r()*.025,.035+r()*.025,.008,7),C1[i%3],x+(r()-.5)*(w-.1),.03,z0+.08+r()*(l-.16),{ry:r()*3})},
 ew=(z,x0,x1,w=.52)=>{const l=x1-x0;k.rb(l+.06,.02,w+.1,B1,(x0+x1)/2,0,z,.009).rb(l,.028,w,A1,(x0+x1)/2,0,z,.012);for(let i=0;i<l*10;i++)k.add(new T.CylinderGeometry(.03+r()*.025,.035+r()*.025,.008,7),C1[i%3],x0+.08+r()*(l-.16),.03,z+(r()-.5)*(w-.1),{ry:r()*3})};
 ns(0,2.62,RZ-.98);ns(0,RZ+.86,12.75);ns(0,-5.35,-2.72);ew(3.0,-4.3,4.3,.42);ew(SZ,-6.25,10.55);ns(-6.0,SZ-1.6,SZ+1.6,.5);
 const q=mesh(k.geo(),base.g);q.castShadow=false;things.push({o:q,on:d=>D.buildings.some(b=>b.type=='castle'&&b.day<=d),k:0,flat:1})}
// 畑
for(const[x,z,v]of[[7,9.35,0],[8.7,9.35,1],[7,10.65,3],[8.7,10.65,2]]){const f=mesh(MD.field(v),base.g);f.position.set(x,.01,z);things.push({o:f,on:d=>pop(d,base.id)>20,k:0})}
const GH=new T.MeshBasicMaterial({color:0x58a6ff,transparent:true,opacity:.2,depthWrite:false}),GL=new T.LineBasicMaterial({color:0x1f6be0,transparent:true,opacity:.75});
// 建物の屋根の高さを、上から見たます目に写しておく(カメラが建物の中に入らないように)
const roof=g=>{const N=56,C=.2,q=g.attributes.position,I=g.index,n=I?I.count:q.count,H=new Float32Array(N*N),v=i=>{const k=I?I.getX(i):i;return[q.getX(k),q.getY(k),q.getZ(k)]};
 for(let i=0;i<n;i+=3){const a=v(i),b=v(i+1),c=v(i+2);for(let u=0;u<=4;u++)for(let w=0;w<=4-u;w++){const e=4-u-w,p=[0,1,2].map(k=>(a[k]*u+b[k]*w+c[k]*e)/4),x=Math.round(p[0]/C+N/2),z=Math.round(p[2]/C+N/2);if(x>1&&z>1&&x<N-2&&z<N-2)H[z*N+x]=Math.max(H[z*N+x],p[1])}}
 const wide=(S,f)=>{const o=new Float32Array(N*N);for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){let m=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)m=f(m,S[(z+j)*N+x+i]);o[z*N+x]=m}return o};
 const G=wide(wide(H,Math.max),(a,b)=>a+b/9);return(x,z)=>{const u=cl(x/C+N/2,0,N-1.01),w=cl(z/C+N/2,0,N-1.01),i=u|0,j=w|0,a=u-i,b=w-j;return(G[j*N+i]*(1-a)+G[j*N+i+1]*a)*(1-b)+(G[(j+1)*N+i]*(1-a)+G[(j+1)*N+i+1]*a)*b}};
for(const b of D.buildings){const a=A[b.area],plan=b.plan,g=b.geo,h=new T.Group();a.g.add(h);const o=mesh(g,h);b.g=h;h.position.set(b.p[0],b.p[1]+b.yo,b.p[2]);h.rotation.y=b.ry;
 if(b.type=='shop')sign('山賊焼き',.95,.27,h,0,.87,.62);
 if(b.type=='vault'){sign('県の金庫',.9,.22,h,0,1.04,.03);sign('予算 '+b.money,.56,.13,h,0,.665,.262)}if(b.type=='onsen'&&!plan){sign('ゆ',.3,.24,h,.55,.86,-.4);b.h=h}
 if(b.type=='power'){sign('温泉発電所',1.36,.3,h,0,1.14,.16,'#0f6a70');const f=new T.Group();f.position.set(.36,.3,.41);h.add(f);mesh(MD.fan(),f);FANS.push({o:f,fan:1})}if(b.type=='ashiyu')sign('足湯',.5,.18,h,0,.83,.47,'#3b57a6');if(!plan||MD.SHOW[b.type])for(const e of MD.STEAM[b.type]||[])STEAM.push({b,h,e});
 if(b.type=='castle')sign('長野県首都計画 本部',2.1,.4,h,-1.35,.36,1.42);
 if(b.type=='station'){sign(b.stop,.62,.2,h,-.95,.36,.32);sign(b.stop,.62,.2,h,-.95,.36,.318).rotation.y=Math.PI;if(!plan)sign(b.stop+'駅',.62,.17,h,0,.515,-1.037).rotation.y=Math.PI}
 if(b.day!=null)things.push({o:h,on:d=>d>=b.day&&!(d>=b.end),k:0});
 if(b.day!=null&&b.type!='river')b.hm=roof(g);
 if(plan){if(MD.SHOW[b.type]){const[w,t,l,q]=MD.SHOW[b.type];h.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,t,l)),GL).translateY(t/2).translateZ(q))}else{o.material=GH;o.castShadow=o.receiveShadow=false;h.add(new T.LineSegments(new T.EdgesGeometry(g,50),GL))}things.push({o:h,on:d=>d>=b.planDay&&!(d>=b.planEnd),k:0});a.vote=b}
 // 投票で勝った建物も、前の日を見るときは設計図で出す
 if(b.day!=null&&b.planDay!=null){const G2=new T.Group(),pg=MD[b.type](true,b.style||b.water);G2.position.copy(h.position);G2.rotation.y=b.ry;a.g.add(G2);G2.add(new T.Mesh(pg,GH),new T.LineSegments(new T.EdgesGeometry(pg,50),GL));things.push({o:G2,on:d=>d>=b.planDay&&d<b.day,k:0})}}

// ---- 家、庭、人。近くの家だけ細かい形、遠くの家は壁と屋根だけの形で描く ----
const inst=(g,c,mt=tint)=>{const n=Math.max(1,c);if(mt===tint)for(const k of['cA','cB'])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3));const q=new T.InstancedMesh(g,mt,n);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.count=c;S.add(q);return q},co=new T.Color(),paint=(q,k,i,c)=>{co.set(c);q.geometry.attributes[k].setXYZ(i,co.r,co.g,co.b)};
const RC=['#ee6a35','#2aa99e','#dd4038','#f4b93c','#4088cc','#8f70da','#5fb04f','#ea8cab'],WC=['#fffaf0','#fbeccb','#fdeef0','#eaf5ee','#eef1fb','#fff3d8'],PC=['#e74c3c','#3f97d8','#3fbf74','#f5a02d','#9b6bc4','#27b9a0','#ec5a9c','#fff2d6'],HC=['#33241c','#5b3a26','#20201f','#8a5a34','#c58a45'];
const CAP=150,cnt1=k=>{const c={};for(const h of homes)c[h[k]]=(c[h[k]]||0)+1;return c},HG=new Map(),HP=new Map(Object.entries(cnt1('ty')).map(([v,c])=>{const g=HM.house(+v);HG.set(+v,g.clone());return[+v,inst(g,Math.min(c,CAP))]})),YP=new Map(Object.entries(cnt1('yd')).map(([v,c])=>[+v,inst(HM.yard(+v),Math.min(c,CAP))])),PP=new Map(Object.entries(cnt1('pv')).map(([v,c])=>[+v,inst(HM.person(+v),Math.min(c,CAP))]));
// 少し離れた家: 同じ形と色で、面を減らしたもの。全部の家の分を用意して、近くの家だけ細かい形に入れかえる
const LP=new Map(Object.entries(cnt1('ty')).map(([v,c])=>[+v,inst(HM.houseLo(+v),c)]));{const n={};for(const h of homes)h.li=n[h.ty]=(n[h.ty]??-1)+1}
// 区画の道(家の前の小道)と石垣、6軒ごとの南北の道
const TIL=inst((()=>{const k=new MD.Kit();k.box(PX+.02,.32,.34,'#c3b393',0,-.301,.58).box(PX+.02,.327,.26,'#dccfb2',0,-.3,.58).box(.8,.5,.66,'#b3ab9c',0,-.505,.02);return k.geo()})(),homes.length,mat);TIL.castShadow=false;
// 南北の道は、両側に家がそろった所にだけ敷く
const AVS=[];{const at=new Map(homes.map(h=>[h.a.id+','+h.l.c+','+h.l.r,h]));for(const h of homes){const c=h.l.c;if(((c%NB)+NB)%NB!=NB-1)continue;const h2=at.get(h.a.id+','+(c+1)+','+h.l.r);if(!h2||h.a.base&&c==-1&&h.l.z>-5.6&&h.l.z<13)continue;AVS.push({h:h.i>h2.i?h:h2,x:(lotX(c)+lotX(c+1))/2,z:h.l.z+.13})}}
const AVM=inst((()=>{const k=new MD.Kit();k.box(.62,.32,PT+.02,'#c3b393',0,-.301,0).box(.52,.327,PT+.02,'#dccfb2',0,-.3,0);return k.geo()})(),AVS.length,mat);AVM.castShadow=false;
for(const h of homes){h.ra=new T.Color(RC[h.rc]);h.wa=new T.Color(WC[h.wc]);const q=LP.get(h.ty).geometry.attributes;q.cA.setXYZ(h.li,h.ra.r,h.ra.g,h.ra.b);q.cB.setXYZ(h.li,h.wa.r,h.wa.g,h.wa.b)}
const SP=STEAM.reduce((n,s)=>(s.i=n,n+s.e.n),0),SQ=inst(new T.IcosahedronGeometry(.1,2),SP,new T.MeshStandardMaterial({color:0xffffff,emissive:0xbfeef2,emissiveIntensity:.35,roughness:1,transparent:true,opacity:.72,depthWrite:false}));SQ.castShadow=false;
// 観光客(いいね1つ=1人)。多いときは一部だけ歩かせる
const VM=Math.min(200,Math.max(0,...D.days.map(d=>d.visitors||0))),VS=inst(HM.person(4),VM),VR=MD.rng(19),V=[...Array(VM)].map((_,i)=>{paint(VS,'cA',i,PC[(i*3+1)%8]);paint(VS,'cB',i,['#3f6fc4','#d8453b','#3f9a55'][i%3]);return{x:(VR()-.5)*.36,ph:VR()*2,sp:.03+VR()*.03}});
// りんごのロボ、動物、煙
const live=[...FANS],pose=(o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);return o},on1=d=>pop(d,base.id)>0;
const bot=new T.Group(),botG=HM.robot(),botM=new T.MeshStandardMaterial({vertexColors:true,roughness:.32});{mesh(botG.body,bot,botM);const arm=mesh(botG.arm,bot,botM);arm.position.set(.17,.24,.02);bot.arm=arm;base.g.add(bot);bot.position.set(1.2,.1,1.4);bot.rotation.y=-.05;things.push({o:bot,on:d=>d>0,k:0,s:1.05})}
const pet=(g,x,z,ry,s=1,y=.03)=>{const o=pose(mesh(g,base.g),x,y,z,ry,s);things.push({o,on:on1,k:0,s});return o};
{const dg=HM.dog(),d2=HM.dog('#8a6a4c'),ct=HM.cat(),bh=homes.filter(h=>h.a.base);[[0,dg],[7,d2],[15,dg]].forEach(([i,g])=>{const h=bh[i];if(h)live.push({o:pet(g,h.x,h.z+.62,1.57,1,h.yl+.03),x:h.x,w:.5,sp:.55,ph:h.x,y:h.yl})});[[2,.8],[5,-.5],[11,.3],[20,-.9]].forEach(([i,ry])=>{const h=bh[i];if(h)pet(ct,h.x+.42,h.z+.45,ry,1,h.yl+.03)});
 const wd=HM.duck(),dk=HM.duck('#f6d36b');for(const[a0,g]of[[2.4,wd],[2.62,wd],[.55,wd],[4.1,wd]]){const o=mesh(g,base.g);things.push({o,on:d=>d>=(D.buildings.find(b=>b.type=='castle')?.day??99),k:0,s:1.25});live.push({o,ring:a0})}for(const[x,g]of[[-3.4,wd],[-3.05,dk],[-2.85,dk],[3.3,dk]]){const o=mesh(g,base.g);things.push({o,on:d=>d>=(D.buildings.find(b=>b.type=='river')?.day??99),k:0,s:g===dk?.8:1.25});live.push({o,riv:x})}}
// 人は離れると面の少ない形に入れかえる
const CROWD=[...PP].concat([[4,VS]]).map(([v,q])=>{const hi=q.geometry,lo=HM.person(v,true),tiny=q===VS?HM.personTiny(v):lo;for(const g of[lo,tiny])for(const k of['cA','cB'])g.setAttribute(k,hi.attributes[k]);return{q,hi,lo,tiny}});
const FINE=[...PP.values(),...YP.values()],TINY=[],WOOD=[],SM=inst(new T.IcosahedronGeometry(.05,2),CAP*4,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62,depthWrite:false}));SM.castShadow=false;

// ---- 絵地図のコマ。引いて見ると町は小さすぎるので、建物と家を大きなコマにして拠点に置く ----
const bake=(g,ra,wa)=>{const q=g.clone(),C=q.attributes.color,Tn=q.attributes.tint;for(let i=0;i<C.count;i++){const t=Tn.getX(i),c=t>1.5?wa:t>.5?ra:null;if(c)C.setXYZ(i,C.getX(i)*c.r,C.getY(i)*c.g,C.getZ(i)*c.b)}return q};
const EMB=[],EMT=['castle','zenkoji','suwataisha','ski','onsen','station'],EMX=4.5;
for(const a of D.areas){const KE=a.base?.085:.11,B=EMT.flatMap(t=>D.buildings.filter(b=>b.area==a.id&&b.type==t&&b.day!=null&&b.end==null))[0],hs=homes.filter(h=>h.a==a).slice(0,3);if(!B&&!hs.length)continue;
 const g=new T.Group(),hn=d=>hs.filter((h,j)=>pop(d,a.id)>=[1,3,8][j]).length;let lw=0,ld=0,ltop=1,bot2=null;
 if(B){lw=B.fp[1]-B.fp[0];ld=B.fp[3]-B.fp[2];const o=mesh(B.geo,g);o.position.set(-(B.fp[0]+B.fp[1])/2,.1,-(B.fp[2]+B.fp[3])/2);things.push({o,on:d=>d>=B.day,k:0});B.geo.computeBoundingBox();ltop=Math.max(1,B.geo.boundingBox.max.y)}
 const ho=hs.map((h,j)=>{const o=mesh(bake(HG.get(h.ty),h.ra,h.wa),g);o.rotation.y=h.ry||0;things.push({o,on:d=>pop(d,a.id)>=[1,3,8][j],k:0});return o});
 if(a.base){bot2=new T.Group();mesh(botG.body,bot2,botM);const arm=mesh(botG.arm,bot2,botM);arm.position.set(.17,.24,.02);arm.rotation.z=.5;g.add(bot2);things.push({o:bot2,on:d=>d>0,k:0})}
 // その日に建っている物だけで並べ、島の大きさもそれに合わせる
 const lay=d=>{const L=B&&d>=B.day,n=hn(d),fz=L?ld/2+.72:0;let r=L?Math.hypot(lw/2,ld/2):0;ho.forEach((o,j)=>{const x=(j-(Math.max(n,1)-1)/2)*1.08;o.position.set(x,.1,fz);if(j<n)r=Math.max(r,Math.hypot(Math.abs(x)+.48,fz+.45))});
  if(bot2){const x=L?lw/2+.1:n?(n-1)*.54+.8:0,z=L?ld/2+.55:n?.15:0;bot2.position.set(x,.1,z);if(d>0)r=Math.max(r,Math.hypot(x+.25,z+.25))}return{r:Math.max(.6,r)+.35,top:(L?ltop:1)+.25,big:!!L}};
 const r=Math.max(...D.days.map((_,d)=>lay(d).r)),ig=new T.Group();g.add(ig);
 // 台: 宙に浮いた、まるい緑の島。下は岩
 const k=new MD.Kit();k.cyl(r,r,.06,'#8fd06c',0,.045,0,{seg:44}).cyl(r+.13,r+.13,.06,'#fff6e0',0,0,0,{seg:44}).cyl(r*.99,r*.55,r*.26,'#c79a6b',0,-r*.26,0,{seg:36}).cyl(r*.55,r*.2,r*.16,'#a97f55',0,-r*.42,0,{seg:28});
 const on=d=>!!(B&&d>=B.day)||hn(d)>0;things.push({o:mesh(k.geo(),ig),on,k:0});
 // 湖のそばの町は、コマが大きくなるにつれて、湖をかくさない側へずらす
 let dx=0,dz=0;{const R=r*KE;let sx=0,sz=0,n=0;for(let u=-16;u<=16;u++)for(let w=-16;w<=16;w++){const x=a.x+u/8*R,z=a.z+w/8*R;if(u*u+w*w<=256&&inside(x,z)&&wet(x,z)){sx+=x;sz+=z;n++}}
  if(n){const l=Math.hypot(a.x-sx/n,a.z-sz/n)||1,ux=(a.x-sx/n)/l,uz=(a.z-sz/n)/l,near=(X,Z)=>{for(let u=-8;u<=8;u++)for(let w=-8;w<=8;w++){const x=X+u/8*R*.9,z=Z+w/8*R*.9;if(u*u+w*w<=64&&inside(x,z)&&wet(x,z))return true}return false};let t=0;while(t<2&&near(a.x+ux*R*t,a.z+uz*R*t))t+=.1;dx=ux*R*t;dz=uz*R*t}}
 // 大きさごとの置き場所と高さ(まわりの山より上に浮かべる)
 const path=[];for(let sc=K;;sc*=1.25){sc=Math.min(sc,KE*EMX);const w=ss(K,4*K,sc),x=a.x+dx*w,z=a.z+dz*w,R=r*sc;let hi=-1e9;for(let u=-10;u<=10;u++)for(let v=-10;v<=10;v++)if(u*u+v*v<=104){const X=x+u/10*R,Z=z+v/10*R;hi=Math.max(hi,inside(X,Z)?hAt(X,Z):LAND)}path.push({sc,x,z,hi});if(sc>=KE*EMX)break}
 S.add(g);const e=a.em={a,g,KE,r,top:ltop+.25,path,on,x:a.x,z:a.z,fx:a.x+dx,fz:a.z+dz,sc:KE,cap:1,vis:false,gg:1,sat:[],pri:0,cov:false,lay:d=>{const q=lay(d);e.r=q.r;e.top=q.top;e.pri=(a.base?1e7:0)+(q.big?1e5:0)+pop(d,a.id);ig.scale.setScalar(q.r/r)}};EMB.push(e)}
// となりの町とは、重ならない大きさを分け合う。近すぎて2倍にもなれない組は、小さい方の町がゆずって、寄ると出てくる
let EMO=[];const capE=()=>{for(const e of EMB){e.lay(day);e.cap=EMX;e.sat=[]}EMO=EMB.filter(e=>e.on(day)).sort((p,q)=>q.pri-p.pri);
 for(let i=0;i<EMO.length;i++)for(let j=0;j<i;j++){const e=EMO[i],f=EMO[j],c=.96*Math.hypot(e.fx-f.fx,e.fz-f.fz)/(e.r*e.KE+f.r*f.KE);if(c<2)e.sat.push(f);else{e.cap=Math.min(e.cap,c);f.cap=Math.min(f.cap,c)}}};

// ---- 森、町の木と花、雲 ----
const M0=new T.Matrix4(),TREES=[];
{const r=MD.rng(77),L=[];let t=0;while(L.length<2600&&t++<60000){const x=(r()-.5)*9,z=(r()-.5)*15;if(!inside(x,z)||lawnAt(x,z)>.15||D.areas.some(a=>a.em&&Math.hypot(x-a.x,z-a.z)<a.em.r*a.em.KE+.07))continue;const sl=slp(x,z)*2.6,alt=raw(x,z)/VX;if(onLine(x,z,.1)||wet(x,z)||alt>2100||alt<300||sl<.12&&r()>.06)continue;L.push([x,hAt(x,z),z,.055+r()*.05])}
 const kd=[[],[],[],[],[]];L.forEach((p,i)=>kd[p[1]/VX<900&&i%3==0||i%11==0?1:A.karuizawa&&Math.hypot(p[0]-A.karuizawa.x,p[2]-A.karuizawa.z)<1&&i%2?2:0].push(p));
 const cells=[];kd.forEach((l,v)=>{const by={};for(const p of l)(by[Math.floor(p[0]/3)+','+Math.floor(p[2]/3)]??=[]).push(p);for(const k in by)cells.push([by[k],v])});
 cells.forEach(([l,v])=>{const q=inst(HM.tree(v),l.length);l.forEach((p,i)=>paint(q,'cA',i,['#3fa04f','#5bb450','#33894a','#7cc04e','#4aa85e'][i%5]));q.L=l;q.frustumCulled=true;WOOD.push(q)})}
// 森の木は、寄るにつれて本当の大きさへ近づける
let woodK=1e9;const wood=D0=>{const key=Math.round(Math.log(D0)*30);if(key==woodK)return;woodK=key;const f=cl(D0/3.5,1.2*K/.16,1),E=EMB.filter(e=>e.vis);for(const q of WOOD){q.L.forEach((p,i)=>{let s=p[3]*2*f;for(const e of E)if(Math.hypot(p[0]-e.x,p[2]-e.z)<e.r*e.sc+s*.4){s=1e-7;break}M0.makeRotationY(i*1.7).scale(V1.set(s,s*(.9+.25*((i*7)%5)/5),s)).setPosition(p[0],p[1]-.03*s,p[2]);q.setMatrixAt(i,M0)});q.instanceMatrix.needsUpdate=true;q.computeBoundingSphere()}};
// 町の木: 家のまわりの空いた所に、家と同じくらいの大きさで植える
const nearLot=(x,z,g)=>{const i=Math.round(x/K/1.5),j=Math.round(z/K/1.5);for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(const l of LOTS.get((i+p)+','+(j+q))||[])if(Math.abs(l.wx-x)<(.5+g)*K&&l.wz-z<(.48+g)*K&&z-l.wz<(.8+g)*K)return true;return false};
const open=(a,x,z,g)=>{const[wx,wz]=a.W(x,z);return inside(wx,wz)&&!wet(wx,wz)&&!nearLot(wx,wz,g)&&!onLine(wx,wz,(.25+g)*K)&&!(a.base&&RES.some(r=>x>r[0]-g&&x<r[1]+g&&z>r[2]-g&&z<r[3]+g))&&!D.buildings.some(b=>b.area==a.id&&b.in(x,z,.25+g))};
{const kd=[[],[],[],[],[]],F=[],G=[];for(const a of D.areas){const hs=homes.filter(h=>h.a==a);if(!hs.length)continue;const r=MD.rng(a.id.length*97+a.max),v=a.id=='karuizawa'?2:a.id=='nagano'||a.id=='iida'?4:a.id=='ueda'?3:1,nt=Math.min(800,26+hs.length*1.3);
  for(let i=0,t=0;i<nt&&t<nt*8;t++){const h=hs[r()*hs.length|0],d=1.1+r()*r()*6,e=r()*6.283,x=h.x+Math.cos(e)*d,z=h.z+Math.sin(e)*d;if(!open(a,x,z,.12))continue;const[wx,wz]=a.W(x,z);if(slp(wx,wz)>.5)continue;kd[i%4==3?0:a.base?[1,1,3,4][i%4]:v].push([wx,hAt(wx,wz),wz,(.85+r()*.5)*K,i]);i++}
  const r2=MD.rng(a.max*13+5),nf=Math.min(3600,60+hs.length*7);for(let i=0;i<nf;i++){const h=hs[r2()*hs.length|0],u=(r2()-.5)*2.6,w=(r2()-.5)*3.2,x=h.x+u,z=h.z+w,[wx,wz]=a.W(x,z);if(!inside(wx,wz)||wet(wx,wz)||lawnAt(wx,wz)<.5||onLine(wx,wz,.1*K)||a.base&&RES.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])||D.buildings.some(b=>b.area==a.id&&b.in(x,z,.1)))continue;
   // 家と小道の上には生やさない
   const i0=Math.round(wx/K/1.5),j0=Math.round(wz/K/1.5);let hit=false;for(let p=-1;p<2&&!hit;p++)for(let q=-1;q<2&&!hit;q++)for(const l of LOTS.get((i0+p)+','+(j0+q))||[]){const[lx,lz]=a.L(l.wx,l.wz),dx=Math.abs(x-lx),dz=z-lz;if(l.a==a&&dx<.56&&(dz>-.42&&dz<.42||dz>.38&&dz<.78)){hit=true;break}}if(hit)continue;(i%3?G:F).push([wx,hAt(wx,wz),wz,r2(),K])}}
 kd.forEach((l,v)=>{if(!l.length)return;const q=inst(HM.tree(v),l.length);q.hi=q.geometry;q.lo=v>1?HM.tree(v,true):q.hi;if(v>1)for(const k of['cA','cB'])q.lo.setAttribute(k,q.hi.attributes[k]);l.forEach((p,i)=>{M0.makeRotationY(p[4]*1.7).scale(V1.set(p[3],p[3]*(.9+.25*((p[4]*7)%5)/5),p[3])).setPosition(p[0],p[1]-.02*p[3],p[2]);q.setMatrixAt(i,M0);paint(q,'cA',i,['#3fa04f','#5bb450','#33894a','#7cc04e','#4aa85e'][p[4]%5])});TREES.push(q)});
 const g=inst(HM.tuft(),G.length),f=inst(HM.flower(),F.length);g.castShadow=f.castShadow=false;TINY.push(g,f);G.forEach((p,i)=>{const s=p[4]*(.9+p[3]*.6);g.setMatrixAt(i,M0.makeRotationY(i).scale(V1.set(s,s,s)).setPosition(p[0],p[1],p[2]))});F.forEach((p,i)=>{const s=p[4]*(1+p[3]*.5);f.setMatrixAt(i,M0.makeRotationY(i).scale(V1.set(s,s,s)).setPosition(p[0],p[1],p[2]));paint(f,'cA',i,['#ffffff','#ff9fc0','#ffd95a','#c9a2f2','#ff8f6b'][p[3]*5|0])})}
// その土地らしい小物
if(A.suwa){const a=A.suwa,[lx,lz]=LL(138.082,36.048),d=Math.hypot(lx-a.x,lz-a.z)||1;let t=0;while(t<60&&!wet(a.x+(lx-a.x)/d*t*K,a.z+(lz-a.z)/d*t*K))t++;const x=a.x+(lx-a.x)/d*(t+5)*K,z=a.z+(lz-a.z)/d*(t+5)*K,o=pose(mesh(HM.swanBoat(),S),x,raw(x,z)+.0004,z,.7,K*1.6);live.push({o,boat:o.position.clone()})}
if(A.nakano){const h=homes.find(h=>h.a==A.nakano);if(h)for(const[x,z,s]of[[1.0,.25,1.3],[-1.05,.8,1.1],[.9,1.05,.9]])pose(mesh(HM.shrooms(),A.nakano.g),h.x+x,h.yl,h.z+z,x,s)}
{const cg=MD.cloud(),cm=new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.94});for(const[x,y,z,s]of[[-5.4,1.7,-3.2,.8],[5.2,2,-4.6,.95],[-5.2,1.3,3.2,.7],[5.4,1.2,2.6,.75],[.5,2.2,-8.6,.9]]){const c=new T.Mesh(cg,cm);c.position.set(x,y,z);c.scale.set(s,s*.7,s*.7);S.add(c);spin.push({c,x,p:x})}}

// ---- 道と線路を描く。幅は見ている距離に合わせる(引くと地図の線、寄ると本物の幅) ----
// 谷は橋のようにならし、トンネルは入口と出口をまっすぐ結ぶ(山の中にかくれる)
const drape=(P,tn,lift)=>{const nn=P.length,g=P.map(p=>hAt(p.x,p.z));let y=g.slice();for(let t=0;t<14;t++)y=y.map((v,i)=>Math.max(g[i],(y[Math.max(0,i-1)]+v+y[Math.min(nn-1,i+1)])/3));
 for(let i=0;i<nn;i++){if(!tn[i])continue;let j=i;while(j<nn-1&&tn[j])j++;const a=Math.max(0,i-1);for(let k=a+1;k<j;k++)y[k]=mix(y[a],y[j],(k-a)/(j-a));i=j}P.forEach((p,i)=>p.y=y[i]+lift);return P};
const uR={value:.003},uT={value:.003},u1={value:1},LM=[];
const lmat=(color,u,o={})=>{const q=new(o.std?T.MeshStandardMaterial:T.MeshBasicMaterial)({color,side:T.DoubleSide,...(o.std?{roughness:o.std}:{depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),...(o.op?{transparent:true,opacity:o.op,depthWrite:false}:{})});q.onBeforeCompile=s=>{s.uniforms.uW=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 sd;uniform float uW;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xz+=sd*uW;')};if(!o.std)LM.push(q);return q};
// 帯: まん中の線から左右へ広げる。dash=点線、off=横へずらす、cap=両はしを丸める
const strip=(P,half=1,dy=0,o={})=>{const v=[],sd=[],nn=P.length,f=o.off||0,dir=i=>{const a=P[Math.max(0,i-1)],c=P[Math.min(nn-1,i+1)],l=Math.hypot(c.x-a.x,c.z-a.z)||1;return[-(c.z-a.z)/l,(c.x-a.x)/l]};
 for(let i=0;i<nn-1;i++){if(o.dash&&((i+(o.ph||0))/o.dash|0)%2)continue;const a=P[i],c=P[i+1],[x,z]=dir(i),[u,w]=dir(i+1),ax=a.x+x*f,az=a.z+z*f,cx=c.x+u*f,cz=c.z+w*f;v.push(ax,a.y+dy,az,ax,a.y+dy,az,cx,c.y+dy,cz,ax,a.y+dy,az,cx,c.y+dy,cz,cx,c.y+dy,cz);sd.push(-x*half,-z*half,x*half,z*half,u*half,w*half,-x*half,-z*half,u*half,w*half,-u*half,-w*half)}
 if(o.cap)for(const p of[P[0],P[nn-1]])for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283;v.push(p.x,p.y+dy,p.z,p.x,p.y+dy,p.z,p.x,p.y+dy,p.z);sd.push(0,0,Math.cos(a)*half,Math.sin(a)*half,Math.cos(b)*half,Math.sin(b)*half)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('sd',new T.Float32BufferAttribute(sd,2));const nm=new Float32Array(v.length);for(let i=1;i<nm.length;i+=3)nm[i]=1;g.setAttribute('normal',new T.BufferAttribute(nm,3));return g};
const line=(g,mt,p,ord)=>{const o=new T.Mesh(g,mt);o.renderOrder=ord;o.receiveShadow=!!mt.isMeshStandardMaterial;p.add(o);return o};
// 道: できた日ごとにひとまとめ。松本に近い所から順にのびる
const RDASH=[];{const byDay=new Map();for(const q of ROAD.values()){drape(q.P,q.tn,.03*K);q.r=Math.min(...q.P.map(p=>Math.hypot(p.x-base.x,p.z-base.z)));let l=byDay.get(q.d);if(!l)byDay.set(q.d,l=[]);l.push(q)}
 const me=lmat('#b9a57d',uR),mf=lmat('#f3e4bd',uR),mdsh=lmat('#ffffff',uR);for(const[d,l]of byDay){l.sort((a,b)=>a.r-b.r);const g=new T.Group();S.add(g);const parts=[line(T.mergeGeometries(l.map(q=>strip(q.P,1,0,{cap:1}))),me,g,-2),line(T.mergeGeometries(l.map(q=>strip(q.P,.78,0,{cap:1}))),mf,g,-1.9)],ds=line(T.mergeGeometries(l.map(q=>strip(q.P,.06,0,{dash:1}))),mdsh,g,-1.8);RDASH.push(ds);things.push({o:g,rail:1,parts:[...parts,ds],on:dd=>dd>=d,k:0})}}
// 線路と電車(計画中は青い設計図)
const railMat=[lmat('#2f7df0',u1,{std:1,op:.62}),lmat('#ffffff',u1,{std:1,op:.9})],ironMat=[lmat('#b9a78c',u1,{std:1}),lmat('#6b4a30',u1,{std:.9}),lmat('#8d95a3',u1,{std:.4})],farMat=[lmat('#3d424d',uT),lmat('#ffffff',uT),lmat('#2f7df0',uT,{op:.7}),lmat('#ffffff',uT,{op:.9})];
for(const R1 of RAIL.flatMap(r=>r.b.day!=null?[{...r,plan:true},{...r,plan:false}]:[{...r,plan:true}])){const{b,P,plan}=R1;if(!P[0].y)drape(P,R1.tn,.05*K);const g=new T.Group(),gn=new T.Group();g.add(gn);S.add(g);const nn=P.length,D1=i=>{const a=P[Math.max(0,i-1)],c=P[Math.min(nn-1,i+1)],l=Math.hypot(c.x-a.x,c.z-a.z)||1;return[-(c.z-a.z)/l,(c.x-a.x)/l]};
 const tie=(w,l,st,dy)=>{const v=[];for(let i=1;i<nn-1;i+=st){const p=P[i],[x,z]=D1(i),A1=(e,f)=>[p.x+x*e*w+z*f*l,p.y+dy,p.z+z*e*w-x*f*l];v.push(...A1(-1,-1),...A1(1,-1),...A1(1,1),...A1(-1,-1),...A1(1,1),...A1(-1,1))}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('sd',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));const nm=new Float32Array(v.length);for(let i=1;i<nm.length;i+=3)nm[i]=1;q.setAttribute('normal',new T.BufferAttribute(nm,3));return q};
 const parts=plan?[line(strip(P,1,0),farMat[2],g,-1.7),line(strip(P,.28*K,.03*K),railMat[0],gn,0),line(tie(.17*K,.045*K,2,.05*K),railMat[1],gn,0)]
  :[line(strip(P,1,0),farMat[0],g,-1.7),line(strip(P,.5,0,{dash:3}),farMat[1],g,-1.6),line(strip(P,.26*K,.02*K),ironMat[0],gn,0),line(tie(.19*K,.03*K,1,.04*K),ironMat[1],gn,0),line(T.mergeGeometries([strip(P,.022*K,.07*K,{off:-.106*K}),strip(P,.022*K,.07*K,{off:.106*K})]),ironMat[2],gn,0)];
 const cars=[];for(let i=0;i<(plan?3:4);i++){const c=new T.Group(),q=MD.train(b.color,i!=1);c.visible=i<3;const o=new T.Mesh(q,plan?new T.MeshBasicMaterial({color:0x4f9bff,transparent:true,opacity:.5}):mat);o.castShadow=!plan;c.add(o);if(plan)c.add(new T.LineSegments(new T.EdgesGeometry(q,40),GL));if(i==2)o.rotation.y=c.children.at(-1).rotation.y=Math.PI;g.add(c);cars.push(c)}
 things.push({o:g,rail:1,parts,on:d=>!plan?d>=b.day:d>=b.planDay&&!(d>=b.planEnd)&&!(d>=b.day),k:0});let L1=[0];for(let i=1;i<nn;i++)L1.push(L1[i-1]+P[i].distanceTo(P[i-1]));live.push({o:g,gn,cars,P,L1,rl:!plan,col:b.color})}

// ---- カメラ ----
const O={target:new T.Vector3(),minDistance:.02,maxDistance:30};let vw=1,vh=1,fr={w:1,h:1},off=[0,0],mvd=false,es=1,topBox=[];
const size=()=>{vw=innerWidth;vh=innerHeight;const s=document.querySelector('.sheet').getBoundingClientRect(),wide=vw>=800;R.setPixelRatio(dpr);R.setSize(vw,vh,false);const t=wide?0:58,px=wide?s.left:vw,py=wide?vh:s.top;fr={w:px,h:Math.max(120,py-t)};cam.aspect=vw/vh;off=[(vw-px)/2,(vh-(t+py))/2];topBox=[...document.querySelectorAll('.top>*')].map(e=>{const r=e.getBoundingClientRect();return[r.left,r.right,r.top,r.bottom]});if(!run||calm)shift(1)};
const shift=k=>{const o=shift.o||=[...off];o[0]+=(off[0]-o[0])*k;o[1]+=(off[1]-o[1])*k;cam.setViewOffset(vw,vh,o[0],o[1],vw,vh);cam.updateProjectionMatrix()};
// 見せたい幅と高さが、説明欄に隠れない範囲へ収まる距離
const dist=(w,h)=>{const t=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/t*vh/fr.h,w/2/t*vh/fr.w)};
// 町ごとの見せる範囲: 松本は城から駅まで、ほかは拠点の建物とはじめの家
for(const a of D.areas){let r=a.base?[-12.5,9.5,-4.6,12]:[-2.6,2.6,-2.6,2.6];const ex=(x,z,g)=>{r=[Math.min(r[0],x-g),Math.max(r[1],x+g),Math.min(r[2],z-g),Math.max(r[3],z+g)]};
 if(!a.base){for(const l of a.lots.slice(0,14))ex(l.x,l.z,1.3);for(const b of D.buildings)if(b.area==a.id&&Math.hypot(b.p[0],b.p[2])<9&&(b.day!=null&&b.end==null||b.plan&&!(b.planEnd<=LD)))ex(b.p[0],b.p[2],2.6)}
 a.vc=[(r[0]+r[1])/2,(r[2]+r[3])/2];[a.vx,a.vz]=a.W(...a.vc);a.vw=(r[1]-r[0])*K;a.vh=(r[3]-r[2])*K}
let lift=0,fwOn=false,fwHave=false; // 花火大会(b7): lift=見ている中心を空へ上げている高さ、fwOn=花火が上がっている間、fwHave=花火大会のある町になった
const view=(id,sp)=>{if(sp){const b=D.buildings.find(b=>(b.id||b.type)==sp),w=MD.SHOW[b.type],p=b.g.localToWorld(new T.Vector3(0,w?.6:.3,w?-.3:0));return{t:p,d:dist((w?6.2:9.5)*K,5*K),p:w?1.17:1.02,z:A[b.area].turn+.22}}
 if(!id)return{t:new T.Vector3(0,-.1,.75),d:dist(9.6,13.4),p:.72,z:.0};const a=A[id],[x,z]=a.base&&fwHave&&day==LD?a.W(a.vc[0],a.vc[1]-2.2):[a.vx,a.vz]; // 花火大会のある町は、花火のひらく北の空が入るように少し北を見る
 return{t:new T.Vector3(x,hAt(x,z)+.5*K,z),d:dist(a.vw,a.vh*.8),p:.98,z:a.turn+(a.base?.1:.3)}};
let fly=null,vel=[0,0,0,0];const put=(t,d,p,z)=>{O.target.copy(t);cam.position.set(t.x+d*Math.sin(p)*Math.sin(z),t.y+d*Math.cos(p),t.z+d*Math.sin(p)*Math.cos(z));cam.lookAt(t)};
const to=(id,now,sp)=>{const v=view(id,sp);O.maxDistance=Math.max(view(null).d*1.25,dist(JB[1]-JB[0],JB[3]-JB[2])*.95);mvd=false;want=null;$('all').hidden=!id;vel=[0,0,0,0];if(now||calm){lift=0;put(v.t,v.d,v.p,v.z);return}const o=cam.position.clone().sub(O.target),d=o.length();let z=Math.atan2(o.x,o.z);z=v.z+Math.atan2(Math.sin(z-v.z),Math.cos(z-v.z));fly={t0:performance.now(),T:1700,a:{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z,l:lift},b:v}};
// 指とマウスの操作。1本指=つかんで動かす、2本指=寄る・ひねって回す・そろえて上下で傾ける、2回たたく=そこへ寄る。マウスは左で回す、右で動かす
let want=null; // 指で決めた視点。建物をよけるときは、描くときだけ上から見る
const cur=()=>{if(want)return{...want,t:want.t.clone()};const o=cam.position.clone().sub(O.target),d=o.length();return{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z:Math.atan2(o.x,o.z)}};
// その場所の屋根の高さ(地面から)。近くの家と建物だけ調べる
let HI=[];const OB=new T.Vector3(),block=(x,z)=>{let m=0;const g=hAt(x,z);for(const h of HI)if(h.k>.5){const d=Math.hypot(x-h.wx,z-h.wz)/K;if(d<.8)m=Math.max(m,(h.wy-g)/K+h.sc*(1-ss(.35,.8,d)))}
 for(const b of D.buildings)if(b.hm&&b.day<=day&&!(b.end<=day)){const a=A[b.area];if(Math.abs(x-a.x)+Math.abs(z-a.z)>90*K)continue;b.g.worldToLocal(OB.set(x,a.y,z));if(Math.abs(OB.x)<5.5&&Math.abs(OB.z)<5.5)m=Math.max(m,(a.y-g)/K+b.yo+b.hm(OB.x,OB.z))}return Math.max(0,m)*K};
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
 map.addEventListener('pointerdown',e=>{if(!F.size)far=false;if(e.pointerType!='touch'&&e.target!=$('c'))return;if(!F.size){lock=false;log=[]}const alt=e.pointerType!='touch'&&(e.button==2||e.button==1||e.shiftKey);F.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.pointerType=='touch'||alt,alt});
  // 部屋を見ている間は、指の動きを部屋へ渡す(1本指=回す・家具を動かす、2本指=寄る・ずらす、たたく=えらぶ。マウスは右ボタンかShiftでずらす)
  if(ST){if(F.size==1){if(!alt)ST.down(e.clientX,e.clientY)}else{ST.cancel();two=pair();lock=far=true}wake();return}
  stop();if(F.size==2){two=pair();lock=far=true}});
 addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(!f)return;const dx=e.clientX-f.x,dy=e.clientY-f.y,t=e.timeStamp;
  if(F.size==1&&!lock&&!far){if(Math.hypot(dx,dy)<=8)return;far=true;f.x=e.clientX;f.y=e.clientY;if(ST){if(!f.alt)ST.move(0,0,f.x,f.y);wake()}return}
  f.x=e.clientX;f.y=e.clientY;if(ST){if(F.size==1&&!lock){if(f.alt)ST.pinch(1,dx,dy);else ST.move(dx,dy,f.x,f.y)}else if(F.size==2&&two){const n=pair();ST.pinch(n.l/two.l,n.x-two.x,n.y-two.y);two=n}wake();return}
  if(F.size==1&&!lock){if(f.pan){const v=slide(f.x-dx,f.y-dy,f.x,f.y);note(t,[...v,0,0])}else{turn(dx,dy);note(t,[0,0,dx,dy])}}
  else if(F.size==2&&two){const n=pair();let a=n.a-two.a;a=Math.atan2(Math.sin(a),Math.cos(a));n.tw=two.tw+a;n.on=two.on||Math.abs(n.tw)>.2;n.sx=two.sx+n.x-two.x;n.sy=two.sy+n.y-two.y;n.l0=two.l0||two.l;n.mode=two.mode;
   // はじめの動きで、傾けるのか、寄る・動かすのかを決める
   if(!n.mode){if(Math.abs(n.l-n.l0)>14||Math.abs(n.tw)>.14||Math.abs(n.sx)>14)n.mode='move';else if(Math.abs(n.sy)>16)n.mode='tilt';else{two={...n,x:two.x,y:two.y,l:two.l,a:two.a,tw:two.tw,sx:two.sx,sy:two.sy};return}}
   if(n.mode=='tilt'){turn(0,n.y-two.y);note(t,[0,0,0,n.y-two.y]);two=n;return}set(about(two.x,two.y,two.l/n.l,two.on?a:0));const v=slide(two.x,two.y,n.x,n.y);note(t,[...v,0,0]);two=n}});
 const end=e=>{if(!F.delete(e.pointerId))return;if(F.size<2)two=null;if(F.size==2){two=pair();return}if(F.size)return;
  if(ST){ST.up(!far&&e.type=='pointerup'&&e.target==$('c')&&!e.button?[e.clientX,e.clientY]:null);tap=null;wake();return}
  vel=far?glide(e.timeStamp):[0,0,0,0];wake();if(far||e.type!='pointerup'||e.target!=$('c')||e.button)return;
  const t=e.timeStamp,x=e.clientX,y=e.clientY;if(tap&&t-tap.t<350&&Math.hypot(x-tap.x,y-tap.y)<34){tap=null;const b=fix(about(x,y,.5,0));const a=cur();mvd=true;$('all').hidden=false;if(calm)set(b);else fly={t0:performance.now(),T:420,a,b};wake()}else{tap={t,x,y};pick(x,y)}};
 addEventListener('pointerup',end);addEventListener('pointercancel',end);
 // 札の上から動かし始めたときは、札を押したことにしない
 map.addEventListener('click',e=>{if(far){far=false;e.stopPropagation();e.preventDefault()}},true);
 map.addEventListener('contextmenu',e=>e.preventDefault());
 map.addEventListener('wheel',e=>{e.preventDefault();if(ST){ST.pinch(Math.exp(-cl(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.012:.0016)));wake();return}stop();set(about(e.clientX,e.clientY,Math.exp(cl(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.012:.0016)),0))},{passive:false});
 // iPhoneで画面そのものが拡大されて、ぼやけるのを防ぐ
 for(const k of['gesturestart','gesturechange'])document.addEventListener(k,e=>e.preventDefault(),{passive:false})}
$('all').onclick=()=>go(null);$('fold').onclick=()=>{const s=document.querySelector('.sheet'),f=s.classList.toggle('fold');$('fold').setAttribute('aria-expanded',!f);$('fold').textContent=f?'説明をひらく':'説明をたたむ';size();if(ST)ST.size();wake()};
// ---- 札 ----
const pins=D.areas.map(a=>{const b=el('button','pin');b.type='button';b.onclick=()=>go(a.id);$('pins').append(b);return{a,b}}),bub=el('div','bub');bub.hidden=true;$('pins').append(bub);let sel=null,spot=null,botT=0;const plans=D.buildings.filter(b=>b.tag).map(b=>{const e=el('button','pin vote',b.tag);e.type='button';e.onclick=()=>go(b.area,b.id||b.type);$('pins').append(e);return{b:e,o:b,a:{z:b.W(0,0)[1]}}});
const home=el('button','pin vote');home.type='button';home.hidden=true;home.onclick=()=>go(null);$('pins').append(home);const label=()=>pins.forEach(p=>{const{a,b}=p,n=pop(day,a.id),v=D.buildings.some(b=>b.area==a.id&&b.planDay<=day&&!(b.day<=day)&&!(b.planEnd<=day));b.replaceChildren(document.createTextNode(a.name),el('i','',n||!v?n+'人':'投票中'));b.className='pin'+(v?' vote':'')+(a.below?' below':'');b.hidden=area==a.id||!n&&!v;p.n=n;p.v=v}),labelP=()=>plans.forEach(p=>p.b.hidden=!(area==p.o.area&&day>=p.o.planDay&&!(p.o.day<=day)&&!(p.o.planEnd<=day)));
const P3=new T.Vector3(),P4=new T.Vector3(),pr=(x,y,z)=>{P3.set(x,y,z).project(cam);return[(P3.x*.5+.5)*vw,(-P3.y*.5+.5)*vh,P3.z]};
sync=()=>{panel();cnt();vis();fit();label();labelP();capE();woodK=1e9;sel=null;const t=performance.now();homes.forEach(h=>{const on=h.i<pop(day,h.a.id);if(on!=h.on){h.on=on;h.at=t+(on?Math.min(h.i,60)*22:0)}});if(GM.day)GM.day();things.forEach(o=>{const on=o.on(day);if(on!=o.w){o.w=on;o.at=t+(on?250:0)}});wake()};
go=(id,sp)=>{area=id;spot=sp;sel=null;panel();label();labelP();to(id,false,sp);wake()};
const bubT=h=>GM.bub&&day==LD&&GM.bub(h)||`県民${h.no.n}号　${D.days[h.no.d].label}に移住`;
// ふきだしの文字。| は「ここでなら行を折ってよい」の印(お店の名前を、言葉の途中で折らないため)。印のない文は、ふつうに折る
const bubSet=s=>{const p=String(s).split('|');bub.classList.toggle('ka',p.length>1);bub.replaceChildren(...p.flatMap((x,i)=>i?[document.createElement('wbr'),x]:[x]))};
const pick=(x,y)=>{RY.setFromCamera(N2.set(x/vw*2-1,1-y/vh*2),cam);const ray=RY.ray,D0=cam.position.distanceTo(O.target);let best=null;
 {const p=bot.localToWorld(new T.Vector3(0,.6,0));if(bot.visible&&D0<2&&ray.distanceToPoint(p)<Math.max(.5*K,.012*cam.position.distanceTo(p)))best={bot:1,d:cam.position.distanceTo(p)}}
 if(D0<2.2)for(const h of homes)if(h.k>.5){P4.set(h.wx,h.wy+.3*K,h.wz);const dc=cam.position.distanceTo(P4);if(ray.distanceToPoint(P4)<Math.max(.5*K,.014*dc)&&(!best||dc<best.d))best={h,d:dc}}
 // 絵地図のコマを押したら、その町へ
 if(!best)for(const a of D.areas){const e=a.em;if(e&&e.vis&&area!=a.id&&ray.distanceToPoint(P4.set(e.x,e.g.position.y+e.top*e.sc*.4,e.z))<e.r*e.sc){go(a.id);return}}
 sel=best?.h||null;botT=best?.bot?performance.now():0;if(best?.bot){bubSet('ぼくは、長野県を日本の首都にするロボットです。登録してくれたら、ここに家が建ちます。');if(!area&&!mvd)go(base.id)}if(sel){bubSet(bubT(sel));if(!area&&!mvd){const h=sel;go(sel.a.id);sel=h}}if(GM.sel)GM.sel(day==LD?sel:null);if(best?.bot&&GM.bot){const t=GM.bot();if(t)bubSet(t)}wake()};
// ---- 動き ----
const back=x=>{x=cl(x);const c=1.7;return x<=0?0:1+(c+1)*(x-1)**3+c*(x-1)**2},M=new T.Matrix4(),v0=new T.Vector3(),q0=new T.Quaternion(),s0=new T.Vector3(),up=new T.Vector3(0,1,0);
const step=(o,on,t,dt)=>{if(calm)return on?1:0;if(t<o.at)return o.u||0;o.u=cl((o.u||0)+(on?dt/520:-dt/260));return o.u};
let ST=null; // 部屋など、町のかわりに描く舞台(game.js が api.stage で渡す)。ある間は、町の計算と描画を休む
let run=false,last=0,idle=0;const wake=()=>{idle=0;if(!run&&!document.hidden){run=true;last=performance.now();requestAnimationFrame(tick)}};
for(const h of homes){h.pa=new T.Color(PC[(h.id*5+2)%8]);h.pb=new T.Color(HC[h.hc]);h.av=[]}AVS.forEach((v,i)=>v.h.av.push(i));for(const q of[...HP.values(),...YP.values(),...PP.values()])q.count=0;
// 家を置く。細かい形で描く家(hi)は種類ごとのまとまりへ、それ以外は壁と屋根だけの形で
const TOPS=new Map(),topOf=v=>{let y=TOPS.get(v);if(y==null){const g=HG.get(v)||HM.house(v);g.computeBoundingBox();TOPS.set(v,y=g.boundingBox.max.y)}return y}; // 家の形ごとの高さ(ふきだしを屋根の上に出す)
let dirtyM=0;const place=h=>{const a=h.a,s=Math.max(h.k,.0001),r=a.turn+h.ry;dirtyM=1;
 M.compose(v0.set(h.wx,h.wy,h.wz),q0.setFromAxisAngle(up,r),s0.setScalar(h.hi?1e-7:s*h.sc*K));LP.get(h.ty).setMatrixAt(h.li,M);
 const[tx,tz]=a.W(h.l.x,h.l.z);M.compose(v0.set(tx,h.wy,tz),q0.setFromAxisAngle(up,a.turn),s0.setScalar(s*K));TIL.setMatrixAt(h.id,M);
 for(const i of h.av){const[x,z]=a.W(AVS[i].x,AVS[i].z);M.compose(v0.set(x,h.wy,z),q0,s0);AVM.setMatrixAt(i,M)}
 if(h.hi){M.compose(v0.set(h.wx,h.wy,h.wz),q0.setFromAxisAngle(up,r),s0.setScalar(s*h.sc*K));HP.get(h.ty).setMatrixAt(h.s1,M);const[yx,yz]=a.W(h.x,h.z-.02);M.compose(v0.set(yx,h.wy,yz),q0.setFromAxisAngle(up,a.turn),s0.setScalar(h.shop&&day==LD?1e-7:s*K));YP.get(h.yd).setMatrixAt(h.s2,M)}};
// カメラに近い家から順に、細かい形を割りあてる
let lodAt=0;const HR=24*K,lodP=new T.Vector3(1e9,0,0),lodT=new T.Vector3(),lod=t=>{const c=cam.position,D0=c.distanceTo(O.target);const mv2=c.distanceTo(lodP)+O.target.distanceTo(lodT);if(t-lodAt<160||mv2<1e-9||mv2<Math.max(.6*K,D0*.04)&&t-lodAt<450)return;lodAt=t;lodP.copy(c);lodT.copy(O.target);cam.updateMatrixWorld();
 const near=[];if(D0<.5){for(const h of homes){if(h.k<.01)continue;const d=(h.wx-c.x)**2+(h.wy-c.y)**2+(h.wz-c.z)**2;if(d<HR*HR){P3.set(h.wx,h.wy,h.wz).project(cam);if(P3.z<1&&Math.abs(P3.x)<1.12&&Math.abs(P3.y)<1.15){h.d2=d;near.push(h)}}}near.sort((a,b)=>a.d2-b.d2);if(near.length>CAP)near.length=CAP}
 const old=HI;for(const h of old)h.hi=0;for(const q of[...HP.values(),...YP.values(),...PP.values()])q.count=0;
 for(const h of near){h.hi=1;const H1=HP.get(h.ty),P1=PP.get(h.pv),a1=H1.geometry.attributes,a3=P1.geometry.attributes;h.s1=H1.count++;h.s2=YP.get(h.yd).count++;h.s3=P1.count++;a1.cA.setXYZ(h.s1,h.ra.r,h.ra.g,h.ra.b);a1.cB.setXYZ(h.s1,h.wa.r,h.wa.g,h.wa.b);a3.cA.setXYZ(h.s3,h.pa.r,h.pa.g,h.pa.b);a3.cB.setXYZ(h.s3,h.pb.r,h.pb.g,h.pb.b)}
 HI=near;for(const h of old)if(!h.hi)place(h);for(const h of near)place(h);for(const q of[...HP.values(),...PP.values()])q.geometry.attributes.cA.needsUpdate=q.geometry.attributes.cB.needsUpdate=true;if(GM.lod)GM.lod()};
function tick(t){const dt=Math.min(60,t-last);last=t;
 if(ST){let mv=true;try{mv=ST.tick(t,dt)!==false}catch(e){console.error(e)}R.shadowMap.needsUpdate=true;R.render(ST.S,ST.cam);idle=mv?0:idle+dt;if(document.hidden||idle>1200){run=false;return}requestAnimationFrame(tick);return}
 if(fly){let u=cl((t-fly.t0)/fly.T);u=u*u*u*(u*(6*u-15)+10);const{a,b}=fly,r=b.d/a.d,w=Math.abs(r-1)<.001?u:(Math.pow(r,u)-1)/(r-1); // 引いている間に大きく動き、寄ってからはゆっくり
  put(v0.copy(a.t).lerp(b.t,w).clone(),Math.exp(mix(Math.log(a.d),Math.log(b.d),u)),mix(a.p,b.p,u),mix(a.z,b.z,u));lift=mix(a.l||0,b.l||0,w);if(u>=1){if(mvd)want={...b,t:b.t.clone()};fly=null}}else if(mvd){const c=cur(),e=Math.exp(-dt/260);if(vel.some(v=>Math.abs(v)>1e-7)){c.t.x+=vel[0]*dt;c.t.z+=vel[1]*dt;const k=3.8/vh;c.z-=vel[2]*dt*k;c.p-=vel[3]*dt*k;vel=vel.map(v=>v*e)}
  // 見ている中心を、地面の高さへなめらかに合わせる(花火を見ている間は、lift の分だけ空に上げたまま。花火が終わってから動かすと、地面へもどる)
  if(lift&&!fwOn)lift=lift<K*.02?0:lift*Math.exp(-dt/450);
  const near=1-ss(4,10,c.d),gy=(inside(c.t.x,c.t.z)?hAt(c.t.x,c.t.z):LAND)+Math.max(Math.min(.12,c.d*.035),.5*block(c.t.x,c.t.z)*(1-ss(.06,.2,c.d)));c.t.y=mix(c.t.y,mix(-.1,gy,near)+lift,1-Math.exp(-dt/180));want=fix(c);put(c.t,c.d,c.p,c.z)}
 if(off.some((v,i)=>Math.abs(v-shift.o[i])>.3))shift(calm?1:1-Math.exp(-dt/110));
 {const c=want||cur(),g=(inside(cam.position.x,cam.position.z)?hAt(cam.position.x,cam.position.z):LAND)+Math.min(.12,c.d*.05)+(c.d<.5?block(cam.position.x,cam.position.z):0);if(cam.position.y<g){const k=(g-c.t.y)/c.d;put(c.t,k<.98?c.d:(g-c.t.y)/.98,Math.acos(cl(k,-1,.98)),c.z)}}
 const D0=cam.position.distanceTo(O.target),q=cl(D0*.42,.035,9),sc=sun.shadow.camera,Ld=cl(q*5,.3,12.7)/12.7;sun.position.set(O.target.x-6*Ld,O.target.y-lift+10*Ld,O.target.z+5*Ld);sun.target.position.set(O.target.x,O.target.y-lift,O.target.z);sc.left=sc.bottom=-q;sc.right=sc.top=q;sc.near=Ld;sc.far=Ld*26;sc.updateProjectionMatrix();sun.shadow.bias=-.0004*Math.max(1,q/3);sun.shadow.normalBias=.004*q;
 {const n=D0>30?D0*.02:cl(D0*.06,.0012,.05),f=D0<3?140:1400;if(Math.abs(n-cam.near)>n*.1||f!=cam.far){cam.near=n;cam.far=f;cam.updateProjectionMatrix()}}
 // 引くと絵地図のコマ、寄ると本当の町
 // コマは本当の町と同じ大きさから始まり、引くほど大きくなる。まわりの山より少し上に浮かべる
 es=ss(1.2,3.5,D0);{const mu=cl(D0/9,1,EMX);for(const e of EMB)e.vis=e.g.visible=e.cov=false;for(let n=0;n<EMO.length;n++){const e=EMO[n],Re=e.r*e.KE;let gg=Math.min(mu,e.cap);for(const f of e.sat)if(f.vis)gg=Math.min(gg,(.96*Math.hypot(e.fx-f.fx,e.fz-f.fz)/es-f.r*f.KE*f.gg)/Re);
  const sc=e.KE*es*gg;if(gg<.6||sc<K){e.cov=e.KE*es>=K;continue}e.gg=gg;e.vis=e.g.visible=true;e.sc=sc;const P=e.path;let i=0;while(i<P.length-2&&P[i+1].sc<sc)i++;const u=cl((sc-P[i].sc)/(P[i+1].sc-P[i].sc));e.x=mix(P[i].x,P[i+1].x,u);e.z=mix(P[i].z,P[i+1].z,u);e.g.position.set(e.x,mix(P[i].hi,P[i+1].hi,u)+.018,e.z);e.g.scale.setScalar(sc)}}
 if(GM.tick)GM.tick(t,dt,D0);
 {const v=D0<5;TIL.visible=AVM.visible=v;for(const q of LP.values())q.visible=v}for(const q of TREES){q.visible=D0<4;q.geometry=D0>.12?q.lo:q.hi}for(const a of D.areas)a.g.visible=D0<8&&!a.em?.vis;
 for(const q of FINE)q.visible=D0<.5;for(const q of TINY)q.visible=D0<.22;SM.visible=D0<.5;VS.visible=D0<1.6;for(const c of CROWD){c.q.geometry=D0>.34?c.tiny:D0>(c.q===VS?.045:.1)?c.lo:c.hi;c.q.castShadow=c.q!==VS&&D0<.1}for(const q of WOOD)q.visible=D0<90;wood(D0);SQ.visible=D0<1.5;const away=D0>62;
 uR.value=Math.max(.3*K,2.6*.325*D0/vh);uT.value=Math.max(.2*K,3*.325*D0/vh);{const nr=uT.value<.27*K,dz=D0<2.5;for(const l of live)if(l.gn)l.gn.visible=nr;for(const q of LM)q.depthTest=dz;for(const q of RDASH)q.visible=D0<1.2}
 let mv=0;for(const o of things){const k=back(step(o,o.w,t,dt));if(k!==o.k)mv=1;o.k=k;o.o.visible=k>.01;const s=Math.max(k,.01);if(o.rail){for(const q of o.parts)q.geometry.setDrawRange(0,Math.ceil(cl(k)*q.geometry.attributes.position.count/6)*6)}else o.flat?o.o.scale.set(s,1,s):o.o.scale.setScalar(s*(o.s||1))}
 const T0=calm?0:t/1000;for(const h of homes){const k=back(step(h,h.on,t,dt));if(k!==h.k||!h.init){h.init=1;mv=1;if(k>.01!=h.k>.01)lodP.x=1e9;h.k=k;place(h)}}
 lod(t);if(dirtyM){dirtyM=0;for(const q of[TIL,AVM,...LP.values(),...HP.values(),...YP.values()])q.instanceMatrix.needsUpdate=true}
 // 近くの家の前を歩く人と、えんとつの煙
 let si=0;for(const h of HI){const a=h.a,sh=h.shop&&day==LD,w=T0*h.sp+h.ph,g=Math.sin(w),d=Math.cos(w)>0?1:-1,wk=!sh&&Math.abs(Math.cos(w))>.35,[x,z]=sh?a.W(h.x+h.shop.mp[0]+g*.03,h.z+.5):a.W(h.x+g*.26,h.z+.62);h.pw=[x,h.wy+(.045+(wk?.018*Math.abs(Math.sin(w*9)):0))*K,z];M.compose(v0.set(...h.pw),q0.setFromAxisAngle(up,a.turn+(wk?d*1.35:0)),s0.setScalar(Math.max(h.k,.0001)*K));PP.get(h.pv).setMatrixAt(h.s3,M);
  const o=HM.SMOKE[h.ty];if(o&&si<CAP){for(let j=0;j<4;j++){const u=(T0*.16+h.ph+j/4)%1,s=h.k>.5?(.35+u*1.1)*Math.min(1,(1-u)*2.5):.0001,[sx,sz]=a.W(h.x+o[0]*h.sc+u*u*.22,h.z+o[2]*h.sc);M.compose(v0.set(sx,h.wy+(o[1]*h.sc+u*.42)*K,sz),q0.identity(),s0.setScalar(s*K));SM.setMatrixAt(si*4+j,M)}si++}}
 SM.count=si*4;SM.instanceMatrix.needsUpdate=true;for(const q of PP.values())q.instanceMatrix.needsUpdate=true;
 for(const{b,h,e,i}of STEAM){const on=h.visible;for(let j=0;j<e.n;j++){const u=(T0*e.v+j/e.n+.1)%1,a=j*2.4,q=e.gush?Math.pow(u,1.3)*e.w+.06:e.w*(.3+.7*((j*7)%5)/5),y=e.gush?e.h*(1-(1-Math.min(1,u*1.9))**2)-Math.max(0,u-.5)**2*e.h*2.6:u*e.h,s=on?e.s*(.5+u*.9)*Math.min(1,(1-u)*3,u*9+.2):.0001;M.compose(v0.set(e.x+Math.cos(a)*q,e.y+y,e.z+Math.sin(a)*q),q0.identity(),s0.setScalar(s)).premultiply(h.matrixWorld);SQ.setMatrixAt(i+j,M)}}SQ.instanceMatrix.needsUpdate=true;
 {const j=Math.max(0,Math.sin(T0*2.1));bot.position.y=(D.buildings.some(b=>b.type=='castle'&&b.day<=day)?.1:.02)+.05*j*j;bot.arm.rotation.z=.25+.45*Math.sin(T0*6)*(Math.sin(T0*.7)>-.2?1:.1);bot.rotation.z=.03*Math.sin(T0*2.1)}
 for(const l of live){if(l.fan){l.o.rotation.z=-T0*3;continue}
  // 電車: 駅で少し止まり、行って帰る。引いて見るときは大きく描く
  if(l.cars){if(!l.o.visible)continue;const T2=l.L1.at(-1),sc=cl(.0043*D0,K*.8,.13),rn=12+T2*5,dw=4,cyc=2*(rn+dw),u=T0+rn*.35,tt=u%cyc,ph=tt<rn?tt/rn:tt<rn+dw?1:tt<2*rn+dw?1-(tt-rn-dw)/rn:0,e=2.2*K,c0=e+ss(0,1,ph)*(T2-2*e),at=x=>{x=cl(x,0,T2);let i=1;while(i<l.P.length-1&&l.L1[i]<x)i++;return P0.copy(l.P[i-1]).lerp(l.P[i],cl((x-l.L1[i-1])/(l.L1[i]-l.L1[i-1])))};
   // 住人の電車(ゲーム): 駅に止まっているあいだに、次の人の電車と入れかわる(ぽんと小さくなって、次の電車がぽんと出る)。片道ごとに入れかわる。住人の電車がなければ、町の電車だけで、これまでと同じ
   let n=3,pop=1;if(l.fleet){const hc=rn+dw,v=(u+dw/2)%hc,f=l.fleet[Math.floor((u+dw/2)/hc)%l.fleet.length];n=f.n;if(l.fleet.length>1)pop=v<.5?1-(1-v/.5)**2:hc-v<.25?(hc-v)/.25:1;
    if(l.skin!==f){l.skin=f;l.cars.forEach((c,i)=>{const o=c.children[0];if(i<n){o.geometry=f.g[i&&i<n-1?1:0];o.rotation.y=i==n-1?Math.PI:0}})}}
   l.cars.forEach((c,i)=>{if(!(c.visible=i<n))return;const x=c0+((n-1)/2-i)*.977*sc,a=at(x+.234*sc).clone(),b=at(x-.234*sc);c.position.copy(a).add(b).multiplyScalar(.5);c.position.y+=.03*sc;c.scale.setScalar(sc*Math.max(pop,.001));c.lookAt(a)});
   if(l.mk&&l.skin&&l.skin.me&&pop>.5){const m=l.mk;m.visible=true;m.position.copy(l.cars[0].position).add(l.cars[n-1].position).multiplyScalar(.5);m.position.y+=(.78+.06*Math.sin(t/260))*sc;m.rotation.y=t/700;m.scale.setScalar(sc*1.5)}continue} // 自分の電車の上に、自分の店と同じ黄色い印
  const p=l.o.position;if(l.boat){p.y=l.boat.y+.02*K*Math.sin(T0*1.5);l.o.rotation.y=.7+.35*Math.sin(T0*.2);p.x=l.boat.x+2.5*K*Math.sin(T0*.12)}else if(l.ring!=null){const a=l.ring+.5*Math.sin(T0*.07+l.ring);p.set(Math.cos(a)*3.42,.035+.006*Math.sin(T0*2+l.ring),-Math.sin(a)*2.07);l.o.rotation.y=Math.atan2(-Math.sin(a)*3.42,-Math.cos(a)*2.07)+(Math.cos(T0*.07+l.ring)>0?0:Math.PI)}else if(l.riv!=null){const x=l.riv+.7*Math.sin(T0*.09);p.set(x,.03+.005*Math.sin(T0*2+x),RZ+.14*Math.sin(x*.8)+(l.riv%.3)*.3);l.o.rotation.y=Math.cos(T0*.09)>0?1.57:-1.57}else{const w=T0*l.sp+l.ph;p.x=l.x+l.w*Math.sin(w);p.y=(l.y||0)+.045+.02*Math.abs(Math.sin(T0*8+l.ph));l.o.rotation.y=Math.cos(w)>0?1.57:-1.57}}
 // 観光客: 駅前の通りから城へ歩く人、縄手通りを歩く人、諏訪の温泉に並ぶ人
 if(VM){const n=Math.min(VM,D.days[day].visitors||0),a=base,z1=SZ-.35,z2=2.8;VS.count=n;const SU=D.buildings.find(b=>b.type=='onsen'&&b.area=='suwa'&&b.day<=day),ST=D.buildings.some(b=>b.type=='nawate'&&b.day<=day);for(let i=0;i<n;i++){const p=V[i],w=(T0*p.sp+p.ph)%2,u=w<1?w:2-w,z=mix(z1,z2,u);
   if(SU&&i%6==0){const e=(T0*p.sp*.8+p.ph)%2,X=mix(-2.2,2.4,e<1?e:2-e),g=e<1;M.compose(v0.set(X,.03+.018*Math.abs(Math.sin(T0*7+i)),1.78+p.x*.5),q0.setFromAxisAngle(up,g?1.57:-1.57),s0.setScalar(1)).premultiply(SU.g.matrixWorld);VS.setMatrixAt(i,M);continue}
   const b=Math.abs(z-RZ)/.85,y=.03+(b<1?.2*(1-b*b)+.06:0)+.018*Math.abs(Math.sin(T0*7+i));if(ST&&i%5>1){const e=(T0*p.sp*.4+p.ph+i*.37)%2,X=mix(-4.5,4.5,e<1?e:2-e),g=e<1;M.compose(v0.set(X,.04+.018*Math.abs(Math.sin(T0*7+i)),RZ-.78+p.x*.42),q0.setFromAxisAngle(up,g?1.57:-1.57),s0.setScalar(1)).premultiply(a.g.matrixWorld)}else M.compose(v0.set(p.x,y,z),q0.setFromAxisAngle(up,w<1?Math.PI:0),s0.setScalar(1)).premultiply(a.g.matrixWorld);VS.setMatrixAt(i,M)}VS.instanceMatrix.needsUpdate=true}
 for(const c of spin)c.c.position.x=c.x+Math.sin(T0*.08+c.p)*.35;
 cam.updateMatrixWorld();if(!(fn++%every))R.shadowMap.needsUpdate=true;R.render(S,cam);
 // 重い端末では、描く細かさを少し下げる
 if(fn>60&&!fly){slow=slow*.96+dt*.04;const lo=Math.min(devicePixelRatio,2);if(slow>40){slow=0;fn=1;if(dpr>lo){dpr=Math.max(lo,dpr-.5);size()}else every=4}}
 // 札は大事な順(投票中、人数の多い町)に置き、重なる札は出さない。寄れば出てくる。町は地図のコマを押しても開ける
 // 松本城のコマは、ほかの町の札でかくさない
 let eb=null;{const e=base.em;if(e&&e.vis){const yb=e.g.position.y,rr=e.r*e.sc*.3;v0.setFromMatrixColumn(cam.matrixWorld,0);const[x,y,z]=pr(e.x,yb+e.top*e.sc*.8,e.z),[,y2]=pr(e.x,yb,e.z),[x3]=pr(e.x+v0.x*rr,yb+v0.y*rr,e.z+v0.z*rr),hw=Math.abs(x3-x);if(z<1)eb=[x-hw,x+hw,y,y2]}}
 const box=topBox.slice(),L=[];for(const i of['fold','all']){const e=$(i);if(!e.hidden){const r=e.getBoundingClientRect();if(r.width)box.push([r.left,r.right,r.top,r.bottom])}}for(const p of[...pins,...plans]){if(away||p.b.hidden)continue;const{a,b}=p,w=b.offsetWidth,h=b.offsetHeight,c=[];if(!p.o&&a.em&&a.em.cov){b.style.visibility='hidden';p.show=null;continue}
  if(p.o)c.push([...pr(...p.o.g.localToWorld(P4.set(...(p.o.type=='onsen'?[0,1.35,-.6]:MD.SHOW[p.o.type]?[0,MD.SHOW[p.o.type][1]+.12,-.5]:[-2.4,1,0]))).toArray()),0]);
  else{const e=a.em,v=e&&e.vis;c.push([...(v?pr(e.x,e.g.position.y+e.top*e.sc,e.z):pr(a.x,a.y+(a.base?3.9:1.7)*K,a.z)),0],[...(v?pr(e.x,e.g.position.y,e.z+e.r*e.sc):pr(a.x,a.y,a.z+1.6*K)),1]);if(a.below)c.reverse()}
  L.push({p,w,h,c:c.map(([x,y,z,dn])=>({x,Y:dn?y+8:y-h-6,dn,ok:z<1&&x>-40&&x<vw+40&&y>-40&&y<vh+40})),pri:p.o?1e9:(p.v?1e6:0)+(p.n||0)})}
 L.sort((a,b)=>b.pri-a.pri);for(const q of L){const b=q.p.b;let hit=null;for(const c of q.c){const g=q.p.show===c.dn?0:5,r=[c.x-q.w/2,c.x+q.w/2,c.Y,c.Y+q.h];if(c.ok&&!box.some(o=>r[0]<o[1]+g&&r[1]>o[0]-g&&r[2]<o[3]+g&&r[3]>o[2]-g)&&!(eb&&(q.p.o||q.p.a!==base)&&r[0]<eb[1]&&r[1]>eb[0]&&r[2]<eb[3]&&r[3]>eb[2])){hit=c;box.push(r);break}}
  q.p.show=hit?hit.dn:null;b.style.visibility=hit?'':'hidden';if(hit){if(!q.p.o&&b.classList.contains('below')!=!!hit.dn)b.classList.toggle('below',!!hit.dn);b.style.transform=`translate(${(hit.x-q.w/2).toFixed(1)}px,${hit.Y.toFixed(1)}px)`}}
 if(sel&&sel.k>.5){if(sel.shop&&day==LD)v0.set(sel.wx,sel.wy+(topOf(sel.ty)*sel.sc+.08)*K,sel.wz);else if(sel.hi&&sel.pw)v0.set(sel.pw[0],sel.pw[1]+.38*K,sel.pw[2]);else{const[x,z]=sel.a.W(sel.x,sel.z+.62);v0.set(x,sel.wy+.42*K,z)}const[x,y]=pr(v0.x,v0.y,v0.z);bub.hidden=false;bub.style.transform=`translate(${cl(x-bub.offsetWidth/2,8,Math.max(8,vw-bub.offsetWidth-8)).toFixed(1)}px,${(y-bub.offsetHeight-4).toFixed(1)}px)`}else if(botT&&t-botT<9000){bot.localToWorld(v0.set(0,1.25,0));const[x,y]=pr(v0.x,v0.y,v0.z);bub.hidden=false;bub.style.transform=`translate(${cl(x-bub.offsetWidth/2,8,Math.max(8,vw-bub.offsetWidth-8)).toFixed(1)}px,${(y-bub.offsetHeight-4).toFixed(1)}px)`}else bub.hidden=true;
 idle+=dt;if(document.hidden||calm&&idle>1200&&!fly&&!mv){run=false;return}requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',wake);
new ResizeObserver(()=>{size();if(ST)ST.size();else if(!fly&&!mvd)to(area,true,spot);wake()}).observe($('c'));
// ---- ゲーム: 県民がはじめた仕事。家の前に、お店なら屋台、農家なら畑、鉄道なら踏切のある駅の小屋を置く(種類 0〜12)。1人が仕事を3つまで持てて、2つめ、3つめも同じ家の前にならぶ。遊びの中身は game.js(読めなくても町は動く) ----
{const HB={};for(const h of homes)(HB[h.a.id]||(HB[h.a.id]=[]))[h.i]=h;
 const NT=13,SG=[...Array(NT)].map((_,i)=>[MD.stall(i),MD.stallLo(i)]),SI=[],SL=[];let SHOPS=[],cap=0,mine=null;
 const mk=new MD.Kit().add(new T.ConeGeometry(.085,.15,4),'#ffd93b',0,.075,0,{rx:Math.PI}).add(new T.SphereGeometry(.05,8,6),'#ffd93b',0,.2,0).geo(),mark=mesh(mk,S);mark.visible=mark.castShadow=mark.receiveShadow=false;
 // 仕事の絵を置く場所 [家からの横, 前, 大きさ, 種類, 何番めの仕事か]。仕事が1つなら、家の右前に .9+.035×大きさ の大きさで置く(これまでどおり)。
 // 2つ、3つ持つ人は、家の前の小道に横一列にならべて、区画の幅に収まる大きさにする(ぜんぶで .93 まで)。1つめの仕事を少し大きく、3つのときは1つめをまん中に。
 // PL=絵の中心から左はしまで(鉄道は踏切のぶん広い)、PR=右はしまで、PG=絵と絵のすきま
 const PR=.23,PG=.02,PL=t=>t===12?.366:.297,props=s=>{const B=[s,...(s.ex||[])],one=b=>.9+.035*b.lv;if(B.length<2)return[[.2,.66,one(s),s.t,0]];
  const w=B.map((b,i)=>one(b)*(i?1:1.15)),ex=B.map(b=>PL(b.t)+PR),k=(.93-PG*(B.length-1))/w.reduce((a,v,i)=>a+v*ex[i],0),sc=w.map((v,i)=>Math.min(one(B[i]),k*v)),ord=B.length<3?[1,0]:[1,0,2];
  let x=-(sc.reduce((a,v,i)=>a+v*ex[i],0)+PG*(B.length-1))/2;return ord.map(i=>{const q=[x+PL(B[i].t)*sc[i],.66,sc[i],B[i].t,i];x+=ex[i]*sc[i]+PG;return q})};
 // 鉄道の仕事(種類12)の人の電車(rl=その人の鉄道の大きさ。2つめ、3つめの仕事が鉄道でもよい。鉄道を持っていなければ 0): できている線路を、町の電車とかわりばんこに走る(入れかえは b6 の電車の所)。色は番号で決まり、車両は大きさ1〜3が2両、4〜6が3両、7からは4両
 // 自分の電車があるときは、自分 → 町の電車 → 自分 → ほかの人 → 自分 … の順(ページを開いてすぐ、自分の電車が走っている)。動きをへらす設定の人には、止まった絵として自分の電車を見せる
 const TC=['#e8873a','#3a9c66','#8a5fb5','#e36f8a','#d6a419','#5b7fd6','#d8432e','#2aa39a'],TG={},tg=(c,h,v)=>TG[c+h+v]||(TG[c+h+v]=MD.train(c,h,v)),skin=(s,me)=>({id:s.id,me,n:s.rl<4?2:s.rl<7?3:4,g:[tg(TC[s.id%8],true,1),tg(TC[s.id%8],false,1)]}),mark2=mesh(mk,S);mark2.visible=mark2.castShadow=mark2.receiveShadow=false;
 const fleet=()=>{const R=day==LD?SHOPS.filter(s=>s.rl).sort((a,b)=>b.rl-a.rl||a.id-b.id):[],me1=mine&&mine.rl&&day==LD?skin(mine,1):null,oth=R.filter(s=>s!==mine).slice(0,6).map(s=>skin(s,0));
  for(const l of live)if(l.rl){const tw=l.town||(l.town={id:0,n:3,g:[tg(l.col,true,0),tg(l.col,false,0)]}),F=me1?[me1,tw]:[tw];if(me1)for(const o of oth)F.push(me1,o);else F.push(...oth);l.fleet=calm&&me1?[me1]:F;l.mk=mark2}wake()};
 // 家の形: お店をひらいた人がえらんだ形に建てかえる(ht。-1 は建ったときの形のまま)。見せるのは「いまのようす」だけで、前の日は建ったときの形
 // 形ごとのまとまり(LP=軽い形、HP=細かい形)は数が決まっているので、足りなくなった形だけ作り直し、全部の家を置き直す
 const KN=15;for(const h of homes)h.ty0=h.ty;
 const retype=()=>{let ch=0;for(const h of homes){const s=h.shop,w=day==LD&&s&&s.ht>=0&&s.ht<KN?s.ht:h.ty0;if(w!==h.ty){h.ty=w;ch=1}}if(!ch)return;
  const n={};for(const h of homes)h.li=n[h.ty]=(n[h.ty]??-1)+1;
  for(const k in n){const v=+k,c=n[k]+1,c2=Math.min(c,CAP);let q=LP.get(v);
   if(!q||q.instanceMatrix.count<c){if(q){S.remove(q);q.geometry.dispose();q.dispose()}q=inst(HM.houseLo(v),Math.min(homes.length,c+8+(c>>1)));LP.set(v,q)}
   q=HP.get(v);if(!q||q.instanceMatrix.count<c2){if(q){S.remove(q);q.geometry.dispose();q.dispose()}if(!HG.has(v))HG.set(v,HM.house(v));q=inst(HG.get(v).clone(),Math.min(CAP,c2+8+(c2>>1)));HP.set(v,q)}}
  for(const[v,q]of LP)q.count=n[v]==null?0:n[v]+1;
  for(const h of homes){const q=LP.get(h.ty).geometry.attributes;q.cA.setXYZ(h.li,h.ra.r,h.ra.g,h.ra.b);q.cB.setXYZ(h.li,h.wa.r,h.wa.g,h.wa.b)}for(const q of LP.values())q.geometry.attributes.cA.needsUpdate=q.geometry.attributes.cB.needsUpdate=true;
  // 細かい形の割りあてを白紙にもどしてから置き直す(古い番号のまま、別の形のまとまりへ書かないように)
  for(const h of HI)h.hi=0;HI=[];for(const q of[...HP.values(),...YP.values(),...PP.values()])q.count=0;for(const h of homes)place(h);lodAt=-1e9;lodP.x=1e9;lod(performance.now());wake()};
 // 屋台を置く。細かい形は、家が細かい形で描かれているところだけ
 const lay=()=>{const on=day==LD;for(const q of SI)q.count=0;for(const q of SL)q.count=0;
  for(const s of SHOPS){const h=s.h;if(!on||!h.on)continue;for(const[dx,dz,sc,t]of s.pp){const q=(h.hi?SI:SL)[t],[x,z]=h.a.W(h.x+dx,h.z+dz);M.compose(v0.set(x,h.wy,z),q0.setFromAxisAngle(up,h.a.turn),s0.setScalar(K*sc));q.setMatrixAt(q.count++,M)}}
  for(const q of SI)q.instanceMatrix.needsUpdate=true;for(const q of SL)q.instanceMatrix.needsUpdate=true;wake()};
 // list: [{id,a,i,t,lv,ht,ex:[{t,lv}…]}](ex は2つめ、3つめの仕事)。町にない家の分は出さない。渡された物には書きこまず、写しを持つ
 const setShops=(list,my)=>{const L=list.filter(s=>HB[s.a]&&HB[s.a][s.i]).map(s=>({...s}));if(L.length>cap){for(const q of[...SI,...SL]){S.remove(q);q.dispose()}SI.length=SL.length=0;cap=Math.max(64,L.length*2);for(let i=0;i<NT;i++)for(const[A,j]of[[SI,0],[SL,1]]){const q=inst(SG[i][j],cap,mat);q.count=0;A.push(q)}}
  const was=new Set();for(const s of SHOPS){was.add(s.h);s.h.shop=null}SHOPS=L;mine=null;for(const s of L){s.h=HB[s.a][s.i];s.h.shop=s;s.pp=props(s);s.mp=s.pp.find(q=>!q[4]);s.rl=s.t===12?s.lv:((s.ex||[]).find(b=>b.t===12)||{lv:0}).lv;if(s.id===my)mine=s;was.has(s.h)?was.delete(s.h):was.add(s.h)}
  retype();for(const h of was)if(h.k>.01)place(h);lay();fleet()};
 // 家へ飛ぶ
 const flyHome=(a,i)=>{const h=HB[a]&&HB[a][i];if(!h)return false;area=h.a.id;spot=null;panel();label();labelP();$('all').hidden=false;mvd=false;want=null;vel=[0,0,0,0];
  const v={t:new T.Vector3(h.wx,h.wy,h.wz),d:dist(5.5*K,4.5*K),p:1.02,z:.3},o=cam.position.clone().sub(O.target),d=o.length();let z=Math.atan2(o.x,o.z);z=v.z+Math.atan2(Math.sin(z-v.z),Math.cos(z-v.z));
  if(calm){lift=0;put(v.t,v.d,v.p,v.z)}else fly={t0:performance.now(),T:1700,a:{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z,l:lift},b:v};sel=h;bubSet(bubT(h));wake();return true};
 // 村長ロボ(お城のそばのロボット)へ飛んで、ふきだしを出す
 const flyBot=t=>{area=base.id;spot=null;sel=null;panel();label();labelP();$('all').hidden=false;mvd=false;want=null;vel=[0,0,0,0];
  const v={t:bot.localToWorld(new T.Vector3(0,.55,0)),d:dist(5.5*K,4.5*K),p:1.02,z:base.turn+.3},o=cam.position.clone().sub(O.target),d=o.length();let z=Math.atan2(o.x,o.z);z=v.z+Math.atan2(Math.sin(z-v.z),Math.cos(z-v.z));
  if(calm){lift=0;put(v.t,v.d,v.p,v.z)}else fly={t0:performance.now(),T:1700,a:{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z,l:lift},b:v};botT=performance.now()+(calm?0:1700);bubSet(t);wake()};
 GM.lod=lay;GM.day=()=>{retype();lay();fleet()};
 // みんなの計画のごほうび(DONE は達成した計画の番号)。0番は松本城の花火大会: 達成したあとは「いまのようす」で松本の町が見えるたびに、お城の上で約40秒の花火大会をひらく
 // 花火は色つきの玉(ひとつのまとまり)を毎コマ置き直して描く。菊=光のすじが丸くひらく(内と外の二重)、柳=金色のすじがしだれる、形の花火=りんごとハート(見ている人の方へ向ける)
 const FWP=48,FWMAX=1200,SHOW=41,RT=.75,FWC=['#ff4d3d','#ffcf2e','#3fc3ee','#ff86c4','#6fdc55','#b98cff','#fff6d6','#8a5a2b'].map(c=>new T.Color(c)),FD=[],APPLE=[],HEART=[],fr1=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)},hasC=D.buildings.some(b=>b.type=='castle'&&b.day<=LD),fq=new T.Quaternion(),fd=new T.Vector3(),fs=new T.Vector3(),fx=new T.Vector3(),fy=new T.Vector3(),fa=new T.Vector3(),fb=new T.Vector3(),FWV=/[?&]hanabi=1(&|$)/.test(location.search); // FWV: アドレスの後ろに ?hanabi=1 を付けると、達成の前でも花火大会を見られる(見本。絵だけで、遊びの中身は変わらない)
 for(let i=0;i<FWP;i++){const y=1-2*(i+.5)/FWP,r=Math.sqrt(1-y*y),a=i*2.39996;FD.push([Math.cos(a)*r,y,Math.sin(a)*r,i%3?.86+.14*((i*7)%5)/4:.5])}
 // 形の花火の点: 輪郭を同じ間かくで n 個にならべる。りんごは赤い実に茶色のじくと緑の葉、ハートは桃色
 const eq=(f,n,c,o)=>{const P=[];let L=0;for(let i=0;i<=360;i++){const p=f(i/360*Math.PI*2);if(i)L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);P.push([p[0],p[1],L])}let j=1;for(let i=0;i<n;i++){const s=i/n*L;while(P[j][2]<s)j++;const a=P[j-1],b=P[j],u=(s-a[2])/(b[2]-a[2]||1);o.push([mix(a[0],b[0],u),mix(a[1],b[1],u),c])}};
 eq(a=>{const c=Math.cos(a),x=Math.sin(a)*(1+.12*c);return[x,c*.92-.06+(c>0?-.34*Math.exp(-((x/.34)**2)):.12*Math.exp(-((x/.3)**2)))]},30,0,APPLE);APPLE.push([.02,.76,7],[.08,1.02,7],[.36,.98,4],[.6,1.1,4],[.62,.86,4],[.38,.78,4]);
 eq(a=>{const s=Math.sin(a);return[16*s*s*s/17,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17+.12]},28,3,HEART);
 // 花火大会の台本: [打ち上げの時刻(秒), x, y, z(城からのマス), 大きさ, 種類(0菊 1柳 2りんご 3ハート), 色, 内側の色]。はじめに大玉、なかほどは1.5秒おきくらい、しめは連発と大玉
 const SC=[[0,0,6.6,-.9,3.4,0,0,1]];{const KD=[0,0,2,1,0,3,0,1],XS=[-2.6,2.5,-.2,2.9,-2.2,.5],DT=[1.5,.8,1.7];let t=1.9;
  for(let i=0;t<31;i++){const r=j=>fr1(i*7.3+j);SC.push([t,XS[i%6]+r(1)-.5,5.9+r(2)*1.3,-.9+(r(3)-.5)*2,2.4+r(4)*.7,KD[i%8],i%6,(i%6+2+i%3)%6]);t+=DT[i%3]+r(5)*.4}
  for(let i=0;i<10;i++)SC.push([32.6+i*.33,-3.8+i*.84,5.6+fr1(i+.7)*1.5,-1,2.2+fr1(i+.9)*.5,i%3==1?1:0,i*2%6,(i*2+3)%6]);SC.push([36.4,0,6.6,-.9,3.8,0,1,0])}
 let DONE=new Set(),FW=null,fw0=-1e9,fwOk=false;fwHave=FWV&&hasC;
 const fire=(t,D0)=>{const ok=fwHave&&day==LD&&base.g.visible;if(ok&&!fwOk)fw0=Math.max(fw0,t+300);fwOk=ok;const ts0=(t-fw0)/1000;fwOn=ok&&ts0<SHOW; // 松本の町が見えたら、台本のはじめから
  if(!fwOn||ts0<0){if(FW)FW.visible=false;return}
  if(!FW){FW=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({toneMapped:false}),FWMAX);FW.name='fireworks';FW.frustumCulled=false;FW.castShadow=FW.receiveShadow=false;FW.setColorAt(0,FWC[0]);S.add(FW)}
  FW.visible=true;FW.userData.t=ts0;const ts=calm?6.3:ts0,big=cl(1.14*D0/vh/(K*.085),1,2.6),W=base.g.matrixWorld;let n=0; // big: 引いて見ても、光のすじが3.5ピクセルより細くならないように太らせる
  fq.copy(base.g.quaternion).invert();fx.setFromMatrixColumn(cam.matrixWorld,0).applyQuaternion(fq);fy.setFromMatrixColumn(cam.matrixWorld,1).applyQuaternion(fq);
  const pf=(x,y,z,dx,dy,dz,w,l,c)=>{if(n>=FWMAX)return;fd.set(dx,dy,dz).normalize();fq.setFromUnitVectors(up,fd);M.compose(v0.set(x,y,z),fq,fs.set(w,l,w)).premultiply(W);FW.setMatrixAt(n,M);FW.setColorAt(n++,c)};
  for(const[t0,x,y,z,R0,kd,a,b]of SC){const tl=ts-t0;if(tl<0)break;
   if(tl<RT){const e=1-(1-tl/RT)**2,lx=x*.4,lz=-2.2;pf(mix(lx,x,e),mix(.5,y,e),mix(lz,z,e),x-lx,y-.5,z-lz,.06*big,.36*big*(1-e*.6),FWC[6]);continue} // 上がる玉
   const q=(tl-RT)/(kd==1?3.3:2.5);if(q>=1)continue;const tw=i=>calm||q<.55||Math.sin(ts*38+i*2.4)>0?1:.4; // 消えぎわは、ちかちか光る
   if(q<.07){const w=R0*.2*(1-q/.07);pf(x,y,z,0,1,0,w,w,FWC[6])} // ひらく瞬間の光
   if(kd>1){const P=kd==2?APPLE:HEART,R=R0*.82*(1-(1-q)**3),dr=q>.6?.5*((q-.6)/.4)**2:0,w=.18*big*(1-q**4);
    for(let i=0;i<P.length;i++){const p=P[i],u=p[0]*R,v=p[1]*R-dr,ww=w*tw(i);pf(x+fx.x*u+fy.x*v,y+fx.y*u+fy.y*v,z+fx.z*u+fy.z*v,0,1,0,ww,ww,FWC[p[2]])}}
   else if(kd){const f=1-q**5,dq=.06+.08*q,wp=(i,u,o)=>{const d=FD[i],R=R0*.8*(1-(1-u)**2.5)*(.72+.28*d[3]);o.set(x+d[0]*R,y+.8+d[1]*R-1.9*u*u,z+d[2]*R)}; // 通ってきた道を3つのすじでなぞって、しだれる形にする
    for(let i=0;i<FWP;i++)if(i%3){const w=.075*big*f*tw(i);wp(i,q,fa);const hx=fa.x,hy=fa.y,hz=fa.z;
     for(let j=1;j<4;j++){wp(i,Math.max(0,q-j*dq),fb);const L=fa.distanceTo(fb);if(L>1e-4)pf((fa.x+fb.x)/2,(fa.y+fb.y)/2,(fa.z+fb.z)/2,fa.x-fb.x,fa.y-fb.y,fa.z-fb.z,w*(1.22-.22*j),L*.56,FWC[1]);fa.copy(fb)}
     pf(hx,hy,hz,0,1,0,w*1.15,w*1.15,FWC[6])}}
   else{const R=R0*(1-(1-q)**3),dr=.55*q*q,f=1-q**4,l=Math.min(.55*(1-q)**2+.1,R*.6+.04)*big*f,c1=FWC[a],c2=FWC[b];
    for(let i=0;i<FWP;i++){const d=FD[i],w=.085*big*f*tw(i),px=x+d[0]*R*d[3],py=y+d[1]*R*d[3]-dr*(.6+d[3]),pz=z+d[2]*R*d[3];pf(px,py,pz,d[0],d[1]-q*.9,d[2],w,l,i%3?c1:c2);
     if(i%3&&q<.85)pf(px+fd.x*l*.8,py+fd.y*l*.8,pz+fd.z*l*.8,0,1,0,w*1.15,w*1.15,FWC[6])}}} // 外の輪の先に、白い光のつぶ
  FW.count=n;FW.instanceMatrix.needsUpdate=true;FW.instanceColor.needsUpdate=true};
 // 花火を見る場所へ飛ぶ: お城を下に、花火のひらく空を上に入れる(見ている中心を空へ上げる。lift)。着くころに、台本のはじめから
 const flyFire=()=>{area=base.id;spot=null;sel=null;panel();label();labelP();$('all').hidden=false;mvd=false;want=null;vel=[0,0,0,0];
  const v={t:base.g.localToWorld(new T.Vector3(0,5,-.6)),d:dist(14*K,12*K),p:1.22,z:base.turn+.1,l:5*K},o=cam.position.clone().sub(O.target),d=o.length();let z=Math.atan2(o.x,o.z);z=v.z+Math.atan2(Math.sin(z-v.z),Math.cos(z-v.z));
  fw0=performance.now()+(calm?0:1500);if(calm){lift=v.l;put(v.t,v.d,v.p,v.z)}else fly={t0:performance.now(),T:1700,a:{t:O.target.clone(),d,p:Math.acos(cl(o.y/d,-1,1)),z,l:lift},b:v};wake()};
 GM.tick=(t,dt,D0)=>{fire(t,D0);const v=D0<1.6&&day==LD;for(const q of SI){q.visible=v;q.castShadow=D0<.15}for(const q of SL){q.visible=v;q.castShadow=D0<.15}
  if(mine&&v&&mine.h.on&&sel!==mine.h){const h=mine.h,[x,z]=h.a.W(h.x+mine.mp[0],h.z+mine.mp[1]),s=K*Math.max(1,D0/.09);mark.visible=true;mark.position.set(x,h.wy+(.62+.05*Math.sin(t/260))*K,z);mark.rotation.y=t/700;mark.scale.setScalar(s)}else mark.visible=false;
  mark2.visible=false}; // 自分の電車の上の印は、このあと電車を動かす所(b6)が、走っているあいだだけ出す
 // 部屋(room.js): 町のかわりに、渡された舞台を同じ画面に描く。null で町にもどる。町の札とふきだしは、その間かくす
 const stage=st=>{ST=st||null;document.body.classList.toggle('rm',!!ST);size();if(ST)ST.size();else{R.shadowMap.needsUpdate=true;lodP.x=1e9}wake()};
 // その家に住む人の見た目(部屋に出す人形用): 髪型、服の色、髪の色、家の屋根と壁の色
 // 説明欄の高さが変わったら(スマホでは3Dの見える広さが変わる)、部屋を収め直す
 new ResizeObserver(()=>{if(ST){size();ST.size();wake()}}).observe(document.querySelector('.sheet'));
 const look=(a,i)=>{const h=HB[a]&&HB[a][i];return h?{v:h.pv,ca:'#'+h.pa.getHexString(),cb:'#'+h.pb.getHexString(),ra:'#'+h.ra.getHexString(),wa:'#'+h.wa.getHexString()}:null};
 const api={v:6,rail:()=>live.some(l=>l.rl&&l.o.visible),bot:flyBot,T,Kit:MD.Kit,person:HM.person,mat,stage,look,wake,frame:()=>({vw,vh,fr,off}),el,$,D,A,LD,pop:id=>pop(LD,id),has:(a,i)=>!!(HB[a]&&HB[a][i]),ty0:(a,i)=>HB[a]&&HB[a][i]?HB[a][i].ty0:-1,key:h=>[h.a.id,h.i,h.no.n],setShops,flyHome,setDone:l=>{DONE=new Set(l);fwHave=(FWV||DONE.has(0))&&hasC;wake()},fire:flyFire,base:base.id,go:(i,s)=>go(i,s),panel:()=>{panel();wake()},unsel:()=>{sel=null},area:()=>area,day:()=>day};
 import('./game.js?v=7').then(m=>m.start(api,GM)).catch(e=>console.warn('ゲームなし',e));if(fwHave)setTimeout(flyFire,1500)} // 見本は、開いたらそのまま花火を見る場所へ
S.updateMatrixWorld(true);size();to(null,true);$('msg').hidden=true;sync();window.__town={cam,O,A,S,K,homes,ROAD,RAIL,live,go:(i,s)=>go(i,s),cur,hit,look:(x,z,d,p,zz)=>{const c=cur();c.t.x=x;c.t.z=z;c.d=d;if(p!=null)c.p=p;if(zz!=null)c.z=zz;fly=null;set(c)},get dpr(){return dpr},get hi(){return HI.length},day:d=>{day=d;sync()},R,lots:()=>({v:1,lots:Object.fromEntries(D.areas.map(a=>[a.id,[...a.lots.map(l=>l.c+','+l.r),...a.tail.map(q=>q[0]+','+q[1])].join(' ')]))}),fresh:()=>Object.fromEntries(D.areas.map(a=>[a.id,a.fresh]))};
}
