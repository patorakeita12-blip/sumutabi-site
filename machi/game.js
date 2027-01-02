// 長野県首都計画の町: 県民になって、お店をひらく遊び。
// データは Google スプレッドシート側が預かり、お金と時間の計算もぜんぶ向こうでする。ここは画面だけ。
// 名前やメールは集めない。あだ名は下の言葉の組み合わせで、自由に書ける欄はない。
const API='https://script.google.com/macros/s/AKfycbzBqRwuI1NaF9VyvO5I_CtO2YFgAF8Yps_jvzbiUleWx-hciOWvp1u9U1AUBaISypQPkQ/exec'; // データを預かる側(Apps Script のウェブアプリ)。空にすると、この遊びは画面に出ない

const TY=[['そば屋','#2f5d9b'],['おやき屋','#e8873a'],['りんご屋','#d8362e'],['まんじゅう屋','#e36f8a'],['みそ屋','#b8862b'],['ワイン屋','#7b4fa3'],['わさび屋','#3f9a4a'],['五平もち屋','#9a5a2c']];
const NA=['ねぼすけの','はらぺこの','のんびり','せっかちな','うっかり','ごきげんな','まじめな','早起きの','雪国の','山育ちの','温泉ずきの','そばずきの','りんごずきの','おやきずきの','くいしんぼうの','ちからもちの','ものしりの','てれやの','げんきな','しずかな','ひなたの','こもれびの','あさやけの','ゆうやけの','ほしぞらの','まんげつの','はつゆきの','こなゆきの','わかばの','もみじの','さくらの','たんぽぽの','ふきのとうの','つくしの','あまがえるの','とんぼの','ほたるの','せせらぎの','そよかぜの','こがらしの','ゆきどけの','あおぞらの','にじいろの','ひだまりの','やまびこの','もりの','たかはらの','みずうみの','かわべの','とうげの','はたけの','たんぼの','まちかどの','えきまえの','おしろの','なわての','ろばたの','えんがわの','こたつの','ゆけむりの','あしゆの','おまつりの','はなびの','ちょうちんの','たびする','うたう','おどる','はしる','ひるねする','つりする','やまのぼりの','スキーずきの','じてんしゃの','きしゃずきの','ほしをみる','くもをみる','あるく','まよう','わらう','おおきな'];
const NB=['カモシカ','ライチョウ','オコジョ','ニホンザル','ツキノワグマ','キツネ','タヌキ','リス','ムササビ','ヤマネ','ウサギ','イワナ','ヤマメ','ワカサギ','白鳥','フクロウ','カワセミ','ツバメ','ウグイス','キジ','りんご','ぶどう','もも','あんず','くるみ','くり','かき','プルーン','ブルーベリー','すいか','そば','おやき','わさび','野沢菜','きのこ','まつたけ','えのき','なめこ','レタス','セロリ','はくさい','とうもろこし','みそ','五平もち','おまんじゅう','ソフトクリーム','牛乳','チーズ','ジャム','はちみつ','こけし','だるま','水引','てまり','風鈴','下駄','そろばん','ギター','スキー板','雪だるま','かまくら','温泉','足湯','吊り橋','水車','風車','北アルプス','八ヶ岳','浅間山','御嶽山','千曲川','天竜川','諏訪湖','野尻湖','上高地','高原','星空','雲海','朝もや','こもれび'];
const HS=['とんがり屋根','ベランダの家','屋上に庭','三角の山小屋','和風の家','細長い三階建て','丸太小屋','りんごの家','ドームの家','L字の家','お店ふう','きのこの家','ツリーハウス','かやぶき古民家','別荘'],HOUSE_COST=50,TYPE_COST=30; // 家の形(homes.js の並び)と値段。値段を決めるのは預かる側で、ここは表示だけ
const FUND=['松本城で花火大会をひらく','縄手通りに祭りのちょうちんをつるす','諏訪湖に遊覧船をうかべる','全県スタンプラリーをひらく'];
const ERR={net:'通信できませんでした。少ししてから、もう一度ためしてください。',busy:'いま混みあっています。少ししてから、もう一度どうぞ。',off:'この遊びは、ただいまお休み中です。',closed:'いまは新しいお店の受付を止めています。',cap:'今日は登録がいっぱいです。あした、また来てください。',nohouse:'この町には空いている家がありません。ほかの町をえらんでください。',poor:'コインが足りません。',max:'これ以上は大きくできません。',limit:'今日の買い物は5回までです。',again:'この店では、今日はもう買い物しました。',gone:'この店は閉まっています。',wait:'引っ越しは6時間に1回までです。',auth:'この端末の合言葉が合いません。引きつぎコードを入れ直してください。',ban:'このお店は利用できません。',rate:'操作が早すぎます。1分ほど待ってください。',out:'お店が閉まっています。住む町をえらび直してください。',code:'合言葉がちがいます。',done:'いまある計画は、ぜんぶ達成しました。',town:'町のデータを読めませんでした。少ししてから、もう一度どうぞ。',lv:'お店がもう少し大きくなると買えます。',type:'ほかの種類のお店の道具です。',full:'これ以上は持てません。',limit2:'今日の「すてき」は、使い切りました。',again2:'この部屋には、今日はもう「すてき」を送りました。'};
const int=(v,a,b)=>typeof v=='number'&&Number.isInteger(v)&&v>=a&&v<=b,num=v=>typeof v=='number'&&isFinite(v)?Math.max(0,v):0,nf=n=>Math.floor(n).toLocaleString('ja-JP'),AR=/^[a-z0-9_-]{1,24}$/,KEY=/^[0-9A-Z]{20,40}$/;
const err=(e,d)=>typeof e=='string'&&Object.prototype.hasOwnProperty.call(ERR,e)?ERR[e]:d||'調子がよくありません。少ししてから、もう一度どうぞ。';

// ---- 通信。返事は形を確かめてから使う ----
let chain=Promise.resolve();
const send=(body,q)=>{const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000),o={signal:c.signal,credentials:'omit',redirect:'follow',referrerPolicy:'no-referrer',cache:'no-store'};
 if(body)Object.assign(o,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'text/plain;charset=utf-8'}});
 return fetch(API+(q||''),o).then(r=>r.ok?r.json():null).then(j=>j&&typeof j=='object'&&!Array.isArray(j)?j:{ok:0,e:'net'}).catch(()=>({ok:0,e:'net'})).finally(()=>clearTimeout(tm))};
const call=body=>{const p=chain.then(()=>send(body));chain=p.then(()=>{},()=>{});return p};
const rk=L=>Array.isArray(L)?L.filter(x=>Array.isArray(x)&&int(x[0],1,1e7)&&typeof x[1]=='number'&&isFinite(x[1])).slice(0,10).map(x=>[x[0],x[1]]):[];
const cleanS=(s,okA)=>{if(!s||typeof s!='object'||!Array.isArray(s.shops))return null;const shops=[],seen=new Set();
 for(const x of s.shops){if(!Array.isArray(x))continue;const[id,a,i,t,lv,na,nb,ht]=x;if(int(id,1,1e7)&&typeof a=='string'&&AR.test(a)&&okA(a)&&int(i,0,1e6)&&int(t,0,TY.length-1)&&int(lv,1,10)&&int(na,0,NA.length-1)&&int(nb,0,NB.length-1)&&!seen.has(a+':'+i)&&shops.length<20000){seen.add(a+':'+i);shops.push({id,a,i,t,lv,na,nb,ht:int(ht,0,HS.length-1)?ht:-1})}}
 const F=s.fund&&typeof s.fund=='object'?s.fund:{};
 return{shops,fund:{i:int(F.i,0,99)?F.i:0,have:num(F.have),goal:num(F.goal),done:Array.isArray(F.done)?F.done.filter(x=>int(x,0,99)).slice(0,99):[]},top:rk(s.top),don:rk(s.don),liv:rk(s.liv),pop:rk(s.pop)}};
const cleanMe=(m,okA)=>{if(!m||typeof m!='object'||!int(m.id,1,1e7)||!int(m.na,0,NA.length-1)||!int(m.nb,0,NB.length-1)||typeof m.area!='string'||!AR.test(m.area)||!okA(m.area)||!int(m.house,0,1e6)||!int(m.type,0,TY.length-1)||!int(m.lv,1,10))return null;
 return{id:m.id,na:m.na,nb:m.nb,area:m.area,house:m.house,type:m.type,lv:m.lv,coins:num(m.coins),pend:num(m.pend),rate:num(m.rate),cap:num(m.cap),cost:num(m.cost),visits:int(m.visits,0,99)?m.visits:0,seen:Array.isArray(m.seen)?m.seen.filter(x=>int(x,1,1e7)).slice(0,99):[],given:num(m.given),earned:num(m.earned),out:int(m.out,0,9)?m.out:0,ht:int(m.ht,0,HS.length-1)?m.ht:-1,gone:m.gone===1&&!m.out?1:0,niche:num(m.niche),crowd:num(m.crowd),same:num(m.same),all:num(m.all),move:num(m.move),at:Date.now(),
  inv:Array.isArray(m.inv)?m.inv.slice(0,200).map(v=>int(v,0,99)?v:0):[],room:Array.isArray(m.room)?m.room:null,n:int(m.n,4,6)?m.n:4,life:num(m.life),fame:num(m.fame),likes:int(m.likes,0,99)?m.likes:0,liked:Array.isArray(m.liked)?m.liked.filter(x=>int(x,1,1e7)).slice(0,99):[]}};
const store={get(){try{const t=JSON.parse(localStorage.getItem('machi.t')||'null');return t&&int(t.id,1,1e7)&&typeof t.k=='string'&&KEY.test(t.k)?{id:t.id,k:t.k}:null}catch(e){return null}},set(t){try{t?localStorage.setItem('machi.t',JSON.stringify(t)):localStorage.removeItem('machi.t')}catch(e){}},
 wait(){try{const k=localStorage.getItem('machi.w');return k&&KEY.test(k)?k:null}catch(e){return null}},hold(k){try{k?localStorage.setItem('machi.w',k):localStorage.removeItem('machi.w')}catch(e){}}};
const newKey=()=>{const A='0123456789ABCDEFGHJKMNPQRSTVWXYZ',b=crypto.getRandomValues(new Uint8Array(26));let s='';for(const x of b)s+=A[x&31];return s};

export function start(api,GM){
 if(!API||window.top!==window.self)return; // ほかのサイトの枠の中では遊びを出さない(だまして押させる手口をふせぐ)
 if(api.v!==4)return; // 町の側(main.js)と組が合わない画面では出さない
 const{el,D,A}=api;
 if(D.game!==1&&!/[?&]game=1(&|$)/.test(location.search))return; // town2.json の game が 1 のあいだだけ出す(消せば止まる)。?game=1 は公開前の点検用
 GM.note='お店の遊びでは、名前やメールは集めません。えらんだあだ名とお店の記録をGoogleのスプレッドシートに、この端末には合言葉を1つ保存します。';
 const okA=a=>Object.prototype.hasOwnProperty.call(A,a);let S=null,me=null,tok=store.get(),info={vis:0,join:1,code:0,v:0},busy=false,view=null,msg='',lost='',draft=null,other=null,empty=null,live=[],off=false,top=true,dOpen=false,codeT='';
 // 短い札(見出し、ボタン、名前)の文字。| は「ここでなら行を折ってよい」の印で、ほかの所では言葉の途中で折らない。文字そのものは変えない
 const tx=(e,s)=>{e.classList.add('ka');const p=String(s).split('|');e.replaceChildren(...p.flatMap((x,i)=>i?[document.createElement('wbr'),x]:[x]));return e};
 const btn=(c,t,f,dis)=>{const b=el('button',c);if(t!=null)tx(b,t);b.type='button';if(dis||busy)b.disabled=true;b.onclick=f;return b};
 const bar=(v,m)=>{const b=el('div','bar'),i=el('i');b.set=(v,m)=>{i.style.width=Math.max(0,Math.min(100,m>0?v/m*100:0))+'%'};b.set(v,m);b.append(i);return b};
 const head=(t,back)=>{const r=el('div','row');r.append(tx(el('h2'),t),btn('back','もどる',back||(()=>show(null))));return r};
 // 知らせの1行。返事を待つあいだは「送っています」。文字があるあいだは、画面を動かしても見える所にとどまり、しばらくすると消える
 let sayE=null,sayT=0;const say=()=>{const t=busy?'送っています…':msg,p=el('p',t?'msg on':'msg',t);p.setAttribute('role','status');sayE=p;return p};
 const fade=()=>{clearTimeout(sayT);const m=msg;if(m)sayT=setTimeout(()=>{if(msg!==m||busy)return;msg='';if(sayE&&sayE.isConnected){sayE.textContent='';sayE.className='msg'}},8000)};
 const areaName=id=>A[id]?A[id].name:'';
 // あだ名と店の名前(折ってよい所の印つき): 「ねぼすけの|カモシカの|そば屋」
 const nm=(a,b)=>NA[a]+'|'+NB[b],sn=(a,b,t)=>`${nm(a,b)}の|${TY[t][0]}`;
 const shopOf=id=>S&&S.shops.find(s=>s.id===id),at=(a,i)=>S&&S.shops.find(s=>s.a===a&&s.i===i);
 const free=id=>{const n=api.pop(id),used=S?S.shops.filter(s=>s.a===id&&s.i<n).length:0;return Math.max(0,n-used)};
 const pend=()=>me?Math.min(me.cap,Math.floor(me.pend+me.rate*(Date.now()-me.at)/3600e3)):0;
 // 画面を書き直しても、キーボードで選んでいた場所を見失わないようにする
 const FS='button,input,summary',B=()=>api.$('body'),fidx=()=>{const a=document.activeElement,b=B();return a&&b.contains(a)?[...b.querySelectorAll(FS)].indexOf(a):-1},refocus=i=>{if(i<0)return;const n=B().querySelectorAll(FS)[i];if(n&&!n.disabled)n.focus({preventScroll:true})};
 const draw=(i=fidx())=>{api.panel();refocus(i);fade()};
 const show=v=>{const f=fidx()>=0;view=v;msg='';top=true;codeT='';if(v!='shop')dOpen=false;if(!v){other=empty=null;api.unsel()}draw(-1);if(f){const h=B().querySelector(v?'h2':'.gm button');if(h){if(v)h.tabIndex=-1;h.focus({preventScroll:true})}}};
 // うしろで読み直したときの書き直し: 文字を打っている最中は待ち、読んでいる場所も動かさない
 const soft=()=>{const a=document.activeElement,b=B();if(a&&a.tagName=='INPUT'&&b.contains(a))return;const y=b.scrollTop,i=fidx();api.panel();b.scrollTop=y;refocus(i)};
 const setS=s=>{const c=cleanS(s,okA);if(!c)return;S=c;api.setShops(S.shops,tok?tok.id:0);if(api.setDone)api.setDone(S.fund.done)};
 const done=r=>{if(r.me){const m=cleanMe(r.me,okA);if(m)me=m}if(r.s)setS(r.s);if(S)for(const k of['top','liv','pop'])if(Array.isArray(r[k]))S[k]=rk(r[k])};
 // 操作を1つ送る。返事が来るまで押せない
 const act=async(body,ok)=>{if(busy||!tok)return null;const fi=fidx(),v0=view;busy=true;msg='';draw(-1);const r=await call({...body,id:tok.id,k:tok.k});busy=false;
  if(r.ok){done(r);msg=ok?ok(r):''}else{msg=err(r.e);if(r.e=='off')off=true;if(r.e=='auth'||r.e=='ban'){me=null;lost=err(r.e);view=null}}draw(view===v0?fi:-1);return r};
 // 町の店の一覧と、自分の店のようす。はじめに読めなかったときは、間をあけて読み直す
 // 読み直しても中身が同じなら、画面は書き直さない(押そうとしたボタンが入れかわらないように)
 let fp=0,fw=0;const sig=()=>JSON.stringify([S&&[S.shops,S.fund,S.top,S.don,S.liv,S.pop],info,off,lost,me&&{...me,at:0,pend:0,move:me.move>0}]);
 const pull=async()=>{const r=await call(null),g=sig();if(r.ok){fp=0;off=false;info={vis:num(r.vis),join:r.join?1:0,code:r.code?1:0,v:int(r.v,1,99)?r.v:0};setS(r.s)}else if(r.e=='off'){off=true;S=null;api.setShops([],0);if(api.setDone)api.setDone([])}else if(!S&&fp<5)setTimeout(pull,3000*2**fp++);if(sig()!==g)soft()};
 const who=async()=>{if(!tok)return;const t=tok,r=await call({a:'me',id:t.id,k:t.k});if(tok!==t)return;const g=sig();if(r.ok){fw=0;lost='';done(r)}else if(r.e=='auth'||r.e=='ban'){me=null;lost=err(r.e);if(view=='shop'||view=='bye'||view=='join'&&draft&&draft.move)view=null}else if(!me&&fw<5)setTimeout(who,3000*2**fw++);if(sig()!==g)soft()};
 // 家をゆずったあと(out)と、町の人数が変わって家がなくなったあと(gone)は、住む家をえらび直す
 const away=()=>me.out?'しばらく来なかったので、お店を閉めて家をゆずりました。コインと店の大きさは、そのまま残っています。':me.gone?'町の人数が変わって、住んでいた家がなくなりました。新しい家をえらんでください。':'';
 const reopen=()=>btn('go',me.out?'もう一度|お店をひらく':'新しい家を|えらぶ',()=>{draft={move:true,area:me.area};show('join')});
 // 家の形をえらぶ絵(houses.webp は5列に並べた見本)。lock の形は押せない
 const houses=(cur,pick,dis,lock)=>{const g=el('div','hs');HS.forEach((t,i)=>{const b=btn(i===lock?'cur':'',null,()=>pick(i),dis||i===lock),p=el('i','hp');p.style.backgroundPosition=`${-(i%5)*72}px ${-(i/5|0)*72}px`;b.append(p,el('span','',t));b.setAttribute('aria-pressed',cur===i);g.append(b)});return g};
 // ほかの人の店へ飛ぶ。fresh は今日まだ買い物していない店だけ、skip はいま見ている店
 const hop=(fresh,skip)=>{const L=S.shops.filter(s=>s.id!==skip&&!(tok&&s.id===tok.id)&&!(fresh&&me&&me.seen.includes(s.id))&&api.has(s.a,s.i));return L.length?L[Math.random()*L.length|0]:null};
 const hopBtn=(t,fresh,skip,none)=>{const ok=!!hop(fresh,skip);return btn('sb',ok?t:none,()=>{const s=hop(fresh,skip);if(!s)return;other=s.id;view='other';msg='';top=true;api.flyHome(s.a,s.i);draw(-1)},!ok)};

 // ---- 部屋(room.js)。はじめて入るときに読みこむ。受付が古い版(家具を知らない版)のあいだは出さない ----
 let RM=null,rmP=null;const rooms=()=>info.v>=3,myRoom=()=>rooms()&&tok&&me&&!me.out&&!me.gone;
 // 画面の中身が入れかわったとき: 上から見せる(y を渡せば、その位置から)。キーボードで選んでいた人には、見出しを選び直す
 const page=(y=0)=>{const f=fidx()>=0;top=false;draw(-1);B().scrollTop=y;if(f){const h=B().querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}};
 const cx={api,tx,btn,head:(t,b)=>head(t,b),say:()=>say(),nf,TY,me:()=>me,tok:()=>tok,busy:()=>busy,pend:()=>pend(),act:(b,ok)=>act(b,ok),peek:id=>send(null,'?r='+id),err:e=>err(e),draw:i=>draw(i),page,go:v=>show(v),setMsg:t=>{msg=t},setOther:id=>{other=id},shopOf:id=>shopOf(id),nm,hop:skip=>hop(false,skip),ranks:()=>ranks(1)};
 const room=async id=>{if(busy||!rooms())return;if(!RM){msg='部屋を用意しています…';draw();try{rmP=rmP||import('./room.js?v=1');RM=(await rmP).start(cx)}catch(e){rmP=null;msg=ERR.net;draw();return}}RM.open(id);view='room';msg='';top=true;draw(-1)};

 // ---- いまのようすの上に出す札 ----
 GM.card=()=>{if(off||!S)return null;live=[];const c=el('section','gm');
  if(tok&&me){const t=el('div','row');t.append(tx(el('h3'),sn(me.na,me.nb,me.type)),el('span','lv','大きさ '+me.lv));c.append(t);
   if(me.out||me.gone)c.append(el('p','',away()),reopen());
   else{const p=pend(),v=el('b','',nf(p)),br=bar(p,me.cap);live.push(()=>{const p=pend();v.textContent=nf(p);br.set(p,me.cap)});const l=el('p','');l.append('たまった売上 ',v,` / ${nf(me.cap)} コイン`);c.append(l,br);
    const g=el('div',myRoom()?'tri':'pair');g.append(btn('go',myRoom()?'集金|する':'集金する',()=>act({a:'collect'},r=>`${nf(num(r.got))}コインを集金しました。`)),btn('sb',myRoom()?'お店の|こと':'お店のこと',()=>show('shop')));if(myRoom())g.append(btn('sb','部屋に|入る',()=>room(me.id)));c.append(g)}
   if(busy||msg)c.append(say())}
  else if(tok&&!me){c.append(el('h3','','あなたのお店'),el('p','',lost||'お店のようすを読みこんでいます。'));if(lost){const g=el('div','pair');g.append(btn('sb','引きつぎ|コードを|入れる',()=>{draft=null;show('code')}),btn('sb','はじめから|やり直す',()=>{tok=null;lost='';store.set(null);api.setShops(S.shops,0);draw()}));c.append(g)}}
  else{c.append(el('h3','','この町で、お店をひらこう'),el('p','','空いている家を1軒えらんで、自分のお店をひらけます。観光客が多いほど売上がたまります。'));
   const g=el('div','pair');g.append(btn('go','お店をひらく',()=>show('join'),!info.join),btn('sb','みんなの店',()=>show('all')));c.append(g);if(!info.join)c.append(el('p','res',ERR.closed))}
  c.append(el('p','res',`いま${nf(S.shops.length)}軒のお店がひらいています。`));return c};

 // ---- 画面 ----
 const V={
  // お店をひらく(閉まった店をひらき直すとき、家をえらび直すときも同じ画面)
  join(){const mv=!!(draft&&draft.move);if(mv&&!me)return null;
   if(!draft||!('type' in draft)){draft={na:Math.random()*NA.length|0,nb:Math.random()*NB.length|0,type:Math.random()*TY.length|0,area:draft&&draft.area||api.area()||D.areas.find(a=>a.base).id,house:draft&&draft.house,move:mv,code:'',ht:-1,ho:0};
    if(draft.house==null&&!free(draft.area)){const a=D.areas.find(a=>free(a.id));if(a)draft.area=a.id}}
   const q=[head(mv?me.out?'もう一度お店をひらく':'新しい家をえらぶ':'お店をひらく')];
   if(!mv){q.push(el('h3','','あだ名'),tx(el('p','nick'),nm(draft.na,draft.nb)),btn('sb','別の|あだ名にする',()=>{draft.na=Math.random()*NA.length|0;draft.nb=Math.random()*NB.length|0;draw()}));
    q.push(el('h3','','お店の種類'),el('p','res','同じ種類の店が少ないほど、お客が多く来ます。'));const g=el('div','chips');TY.forEach((t,i)=>{const b=btn('',null,()=>{draft.type=i;draw()}),d=el('i','dot');d.style.background=t[1];b.append(d,el('span','',t[0]),el('small','',S.shops.filter(s=>s.t===i).length+'軒'));b.setAttribute('aria-pressed',draft.type===i);g.append(b)});q.push(g)}
   q.push(el('h3','','住む町'));const g2=el('div','chips');for(const a of D.areas){const n=free(a.id);if(!api.pop(a.id))continue;const b=btn('',null,()=>{draft.area=a.id;draft.house=null;draw()});b.append(el('span','',a.name),el('small','',n?`空き家${nf(n)}`:'満員'));b.setAttribute('aria-pressed',draft.area===a.id);g2.append(b)}q.push(g2);
   if(!free(draft.area))q.push(el('p','res',api.pop(draft.area)?'この町は満員です。長く来ていないお店があれば、その家をゆずってもらえます。':'住む町をえらんでください。'));else if(draft.house!=null)q.push(el('p','res','えらんだ家に住みます。'));
   if(!mv){q.push(el('h3','','家の形'),el('p','res',draft.ht<0?'建っている家に、そのまま住みます。':`「${HS[draft.ht]}」に建てて住みます。`));
    if(draft.ho){const k=btn('sb','建っている|家のまま',()=>{draft.ht=-1;draw()});k.setAttribute('aria-pressed',draft.ht<0);q.push(k,houses(draft.ht,i=>{draft.ht=i;draw()}),el('p','res','屋根と壁の色は、その家の色のままです。あとから建てかえることもできます。'))}
    else q.push(btn('sb','家の形をえらぶ',()=>{draft.ho=1;draw()}))}
   if(!mv&&info.code){const i=el('input');i.type='text';i.maxLength=40;i.autocomplete='off';i.placeholder='動画で伝えた合言葉';i.value=draft.code;i.setAttribute('aria-label','合言葉');i.oninput=()=>{draft.code=i.value};q.push(el('h3','','合言葉'),i)}
   q.push(btn('go',mv?'この町でひらく':'この内容で|開店する',mv?async()=>{const r=await act({a:'move',area:draft.area,...(draft.house!=null?{house:draft.house}:{})});if(r&&r.ok&&me){draft=null;view='shop';top=true;msg='お店をひらきました。';api.flyHome(me.area,me.house);draw(-1)}}:join,!api.pop(draft.area)),say());
   if(!mv)q.push(el('p','res','名前やメールは集めません。この端末に合言葉を1つ保存します。'),btn('sb','前に遊んだことがある|(引きつぎコード)',()=>show('code')));return q},
  // 引きつぎコードを入れる
  code(){const i=el('input');i.type='text';i.maxLength=60;i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.placeholder='例 12-ABCD…';i.value=codeT;i.oninput=()=>{codeT=i.value};i.setAttribute('aria-label','引きつぎコード');
   return[head('引きつぎコード',()=>show(tok?null:'join')),el('p','','前の端末の「お店のこと」に出ているコードを、そのまま入れてください。'),i,btn('go','このコードで|入る',async()=>{const m=/^\s*(\d{1,7})-([0-9A-Z]{20,40})\s*$/.exec(i.value.toUpperCase());if(!m){msg='コードの形がちがいます。';draw();return}
    if(busy)return;busy=true;msg='';draw(-1);const t={id:+m[1],k:m[2]},r=await call({a:'me',id:t.id,k:t.k});busy=false;if(r.ok&&cleanMe(r.me,okA)){tok=t;store.set(t);lost='';codeT='';done(r);api.setShops(S.shops,tok.id);view='shop';top=true;msg='引きつぎました。';if(!me.out&&!me.gone)api.flyHome(me.area,me.house)}else msg=r.ok?ERR.net:err(r.e,ERR.net);draw(-1)}),say()]},
  // 自分の店
  shop(){if(!me)return[head('お店のこと'),el('p','',lost||'お店のようすを読みこんでいます。')];live=[];const q=[head(sn(me.na,me.nb,me.type))];
   if(me.out||me.gone){q.push(el('p','',away()),reopen(),say());return q}
   q.push(el('p','res',`${areaName(me.area)}　大きさ ${me.lv}`));{const g=el('div','pair');g.append(btn('sb','自分の店を|見に行く',()=>api.flyHome(me.area,me.house)));if(myRoom())g.append(btn('sb','部屋に|入る',()=>room(me.id)));q.push(g)}
   // けた数の多い数は、字を小さくして1行に収める(fz)
   const st=el('div','st'),fz=(b,v)=>{b.style.fontSize=v.length>8?(v.length>10?11:v.length>9?12:14)+'px':''},cell=(t,v)=>{const d=el('div'),b=el('b','',v);fz(b,v);d.append(b,t);st.append(d);return b};cell('もちがね',nf(me.coins));cell('1時間の売上',nf(me.rate));const pv=cell('たまった売上',nf(pend())),br=bar(pend(),me.cap);live.push(()=>{const p=pend(),v=nf(p);pv.textContent=v;fz(pv,v);br.set(p,me.cap)});q.push(st,br);
   const g=el('div','pair');g.append(btn('go','集金する',()=>act({a:'collect'},r=>`${nf(num(r.got))}コインを集金しました。`)),btn('go',me.lv>=10?'いちばん|大きい店です':`店を大きくする|(${nf(me.cost)})`,()=>act({a:'up'},()=>'店が大きくなりました。'),me.lv>=10||me.coins+pend()<me.cost));q.push(g,say());
   if(rooms()){const s2=el('div','st');for(const[t,v]of[['商売',me.earned],['くらし',me.life],['人気',me.fame]]){const d=el('div'),b=el('b','',nf(v));fz(b,nf(v));d.append(b,t);s2.append(d)}q.push(el('h3','','商売・くらし・人気'),s2,el('p','res','商売は、これまでの売上。くらしは、部屋に置いた物の点。人気は、来てくれたお客と、もらった「すてき」の数です。'))}
   q.push(el('h3','','お客の入り'),el('p','',`観光客${nf(info.vis)}人で${me.crowd}倍。${TY[me.type][0]}は町に${nf(me.same)}軒で${me.niche}倍です。売上は${nf(me.cap)}コインまでたまります。`));
   q.push(tx(el('h3'),`ほかの店で買い物|(今日はあと${me.visits}回)`),el('p','','ほかの人のお店で買い物すると、自分に5コイン、相手に8コインが入ります。町でお店を押しても行けます。'),
    me.visits>0?hopBtn('まだ買い物していない|お店へ行く',true,0,S.shops.length>1?'今日は、|どのお店でも|買い物しました':'ほかのお店は、|まだありません'):hopBtn('ほかのお店を|見に行く',false,0,'ほかのお店は、|まだありません'));
   q.push(...fund(true),...ranks());
   const d=el('details');d.open=dOpen;d.ontoggle=()=>{dOpen=d.open};d.append(el('summary','','お店と家を変える、引きつぎ、やめる'));
   d.append(tx(el('h3'),`店の種類を変える|(${TYPE_COST}コイン)`));const g3=el('div','chips');TY.forEach((t,i)=>{if(i===me.type)return;const b=btn('',null,()=>act({a:'type',type:i},()=>`${t[0]}に変えました。`),me.coins+pend()<TYPE_COST),dd=el('i','dot');dd.style.background=t[1];b.append(dd,el('span','',t[0]),el('small','',S.shops.filter(s=>s.t===i).length+'軒'));g3.append(b)});d.append(g3);
   // 建っていた形にもどすときは -1 を送る(引っ越した先でも、その家の形になる)
   const t0=api.ty0(me.area,me.house),cur=me.ht>=0?me.ht:t0;d.append(tx(el('h3'),`家を建てかえる|(${HOUSE_COST}コイン)`),el('p','','家の形を変えられます。屋根と壁の色は、そのままです。'),houses(cur,async i=>{const r=await act({a:'house',ht:i===t0?-1:i},()=>`「${HS[i]}」に建てかえました。`);if(r&&r.ok&&me)api.flyHome(me.area,me.house)},me.coins+pend()<HOUSE_COST,cur));
   d.append(el('h3','','引っ越す'),el('p','',me.move>0?'引っ越しは6時間に1回までです。':'町で空いている家を押すと、そこへ引っ越せます。'));
   d.append(el('h3','','引きつぎコード'),el('p','','別の端末で続けるときに入れるコードです。人に見せないでください。'),el('p','code',`${tok.id}-${tok.k}`));
   d.append(el('h3','','やめる'),btn('sb','お店をたたんで、|やめる',()=>show('bye')));q.push(d);return q},
  // 部屋(自分の、ほかの人の)
  room(){return RM&&RM.on?RM.view():null},
  bye(){return[head('お店をたたむ',()=>show('shop')),el('p','','お店とコインがなくなり、家が空き家に戻ります。元には戻せません。'),btn('go','やめる',async()=>{const r=await act({a:'bye'});if(r&&r.ok){tok=null;me=null;store.set(null);api.setShops(S.shops,0);view=null;msg='';draw(-1)}}),btn('sb','やめない',()=>show('shop')),say()]},
  // ほかの人の店
  other(){const s=other&&shopOf(other);if(!s)return[head('お店'),el('p','','この店は閉まっています。')];const q=[head(sn(s.na,s.nb,s.t)),el('p','res',`${areaName(s.a)}　大きさ ${s.lv}`)];
   if(tok&&me&&!me.out){const did=me.seen.includes(s.id);q.push(btn('go',did?'今日はもう|買い物しました':`ここで買い物する|(今日はあと${me.visits}回)`,()=>act({a:'visit',to:s.id},()=>'買い物しました。5コインもらいました。'),did||me.visits<1),say());
    if(hop(me.visits>0,s.id))q.push(hopBtn(me.visits>0?'まだ買い物していない|お店へ行く':'ほかのお店を|見に行く',me.visits>0,s.id,''))}
   else if(!tok)q.push(el('p','','お店をひらくと、ここで買い物できます。'),btn('go','お店をひらく',()=>show('join'),!info.join));
   if(rooms())q.push(btn('sb','部屋を|見に行く',()=>room(s.id)));
   if(!(tok&&me&&!me.out)&&hop(false,s.id))q.push(hopBtn('ほかのお店を|見に行く',false,s.id,''));return q},
  // 空き家
  empty(){const h=empty;if(!h)return null;const q=[head(`県民${nf(h[2])}号の家`),el('p','',`${areaName(h[0])}の家です。この家の県民は、まだ名乗り出ていません。`)];
   if(tok&&me){const wait=me.move>0&&!me.out&&!me.gone;q.push(btn('go','ここへ引っ越す',async()=>{const r=await act({a:'move',area:h[0],house:h[1]},()=>'引っ越しました。');if(r&&r.ok&&me){view='shop';top=true;api.flyHome(me.area,me.house);draw(-1)}},wait),el('p','res',wait?'引っ越しは6時間に1回までです。':''),say())}
   else if(!tok)q.push(btn('go','ここを自分の家にして、|お店をひらく',()=>{draft={area:h[0],house:h[1]};show('join')},!info.join));return q},
  // みんなの店
  all(){return[head('みんなの店'),el('p','',`いま${nf(S.shops.length)}軒のお店がひらいています。町でお店を押すと、だれの店か見られます。`),...(hop(false,0)?[hopBtn('どこかのお店を|見に行く',false,0,'')]:[]),...fund(false),...ranks()]}};
 const fund=can=>{const F=S.fund,q=[el('h3','','みんなの計画')],
   // 達成した計画の名前と、ごほうびを見に行くボタン(0番は松本城の花火)
   end=()=>{if(F.done.length)q.push(el('p','res','達成した計画: '+F.done.map(i=>FUND[i]||'').filter(Boolean).join('、')));if(F.done.includes(0)&&api.setDone)q.push(btn('sb','松本城の花火を|見に行く',()=>{api.fire?api.fire():api.go(api.base)}));return q};
  if(!F.goal){q.push(el('p','',ERR.done));return end()}const p=el('p','');p.append(el('b','',FUND[F.i]||'次の計画'),'　',el('span','nw',`${nf(F.have)}\u00a0/\u00a0${nf(F.goal)}\u00a0コイン`));q.push(p,bar(F.have,F.goal)); // 数の所は、途中で折らない
  // 寄付のボタンは3つ横並び。上の行に数、下の行に「寄付する」
  if(can&&me){const g=el('div','give');for(const n of[10,100,1000]){const b=btn('',null,()=>{const d0=S.fund.done.length;return act({a:'give',n},()=>S.fund.done.length>d0?`みんなの計画「${FUND[S.fund.done[S.fund.done.length-1]]||'計画'}」を達成しました！`:`${nf(n)}コインを寄付しました。`)},me.coins<n);b.append(el('b','',`${nf(n)}コイン`),'寄付する');b.setAttribute('aria-label',`${nf(n)}コイン寄付する`);g.append(b)}q.push(g)}
  return end()};
 const ranks=k=>{const q=[],list=(t,L,u,go)=>{if(!L.length)return;q.push(el('h3','',t));const ul=el('ul','li');L.forEach(([id,v],i)=>{const s=shopOf(id);if(!s)return;const li=el('li'),b=tx(el('b'),`${i+1}　${nm(s.na,s.nb)}`);
    if(go){const a=btn('lnk',null,()=>{other=id;room(id)});a.append(b);a.setAttribute('aria-label',`${NA[s.na]}${NB[s.nb]}の部屋を見に行く`);li.append(a)}else li.append(b);li.append(el('span','',`${nf(v)}${u}`));ul.append(li)});q.push(ul)};
  if(!k){list('売上の多い店',S.top,'コイン');list('寄付の多いお店',S.don,'コイン')}if(rooms()){list('くらしの豊かな部屋',S.liv,'点',1);list('人気のお店',S.pop,'')}return q};
 const join=async()=>{if(busy)return;busy=true;msg='';draw(-1);const k=store.wait()||newKey();store.hold(k);
  const r=await call({a:'join',na:draft.na,nb:draft.nb,type:draft.type,area:draft.area,ht:draft.ht,k,...(draft.house!=null?{house:draft.house}:{}),...(draft.code?{code:String(draft.code).slice(0,40)}:{})});busy=false;
  if(r.ok&&cleanMe(r.me,okA)){me=cleanMe(r.me,okA);tok={id:me.id,k};store.set(tok);store.hold(null);draft=null;lost='';if(r.s)setS(r.s);else api.setShops(S.shops,tok.id);view='shop';top=true;msg='開店おめでとうございます。'+(rooms()&&me.coins>0?`開店祝いに、${nf(me.coins)}コインをもらいました。`:'');api.flyHome(me.area,me.house)}
  else{msg=r.ok?ERR.net:err(r.e,ERR.net);if(r.e&&r.e!='net'&&r.e!='busy')store.hold(null)}draw(-1)};

 GM.view=()=>{if(RM&&RM.on&&(view!='room'||off||!S||api.day()!=api.LD))RM.leave();if(!view||off||!S)return null;if(api.day()!=api.LD){view=other=empty=null;return null}const v=V[view]();if(!v){view=null;return null}if(top){top=false;requestAnimationFrame(()=>{B().scrollTop=0})}return v};
 // 町で家を押したとき
 GM.bub=h=>{const[a,i]=api.key(h),s=at(a,i);return s?`${sn(s.na,s.nb,s.t)}　|大きさ${s.lv}`:null}; // | は、町の側が「折ってよい所」として読む
 GM.sel=h=>{if(off||!S)return;if(!h){if(view=='other'||view=='empty')show(null);return}const[a,i]=api.key(h),s=at(a,i);
  if(s){if(tok&&s.id===tok.id)show('shop');else{other=s.id;view='other';msg='';top=true;draw(-1)}}else if(view!='join'&&view!='code'&&view!='bye'){empty=api.key(h);view='empty';msg='';top=true;draw(-1)}};
 setInterval(()=>{if(!document.hidden)for(const f of live)try{f()}catch(e){}},5000);
 setInterval(()=>{if(!document.hidden&&!busy)pull()},180000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy){pull();who()}});
 pull().then(who);
}
