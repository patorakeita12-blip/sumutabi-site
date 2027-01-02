// 長野県首都計画の町: 県民になって、お店・畑・鉄道の仕事をする遊び。
// データは Google スプレッドシート側が預かり、お金と時間の計算もぜんぶ向こうでする。ここは画面だけ。
// 名前やメールは集めない。あだ名は下の言葉の組み合わせ。自由に書けるのは、村長ロボへの要望(ほかの人には見えない。1日1通、200文字まで)だけ。
const API='https://script.google.com/macros/s/AKfycbzBqRwuI1NaF9VyvO5I_CtO2YFgAF8Yps_jvzbiUleWx-hciOWvp1u9U1AUBaISypQPkQ/exec'; // データを預かる側(Apps Script のウェブアプリ)。空にすると、この遊びは画面に出ない

// 仕事の表: [仕事の名前, 色, なかま(0お店 1畑 2鉄道), 作物(0りんご 1そば 2米 3ぶどう。お店は仕入れる物、畑は作る物), 場所の呼び名(お店は仕事の名前と同じ)]。番号は保存されるので、並べかえない(足すだけ)
const TY=[['そば屋','#2f5d9b',0,1],['おやき屋','#e8873a',0,0],['りんご屋','#d8362e',0,0],['まんじゅう屋','#e36f8a',0,1],['みそ屋','#b8862b',0,2],['ワイン屋','#7b4fa3',0,3],['わさび屋','#3f9a4a',0,2],['五平もち屋','#9a5a2c',0,2],
 ['りんご農家','#e2574c',1,0,'りんご農園'],['そば農家','#6f8fb8',1,1,'そば畑'],['米農家','#dba81c',1,2,'田んぼ'],['ぶどう農家','#9166c2',1,3,'ぶどう園'],['鉄道','#2b8fa8',2,-1,'鉄道']];
const CROP=['りんご','そば','米','ぶどう'];
// 1日に使う箱(お店、大きさ1あたり)。畑のとれる箱は 10+5×大きさ、鉄道の運べる箱は 30×大きさ。決めるのは預かる側で、ここは表示だけ(tools/jobsync.mjs でそろえる)
const NEED=[6,6,6,6,4,12,4,4],boxes=(t,lv)=>TY[t][2]==1?10+5*lv:TY[t][2]==2?30*lv:NEED[t]*lv;
// なかまごとの言葉: n=場所の呼び名、u=数え方、my=見に行くボタン、up・max・upd=大きくするときの言葉、buy・did=ほかの人がそこで買い物するときの言葉
const KW=[{n:'お店',u:'軒',my:'自分の店を|見に行く',up:'店を大きくする',max:'いちばん|大きい店です',upd:'店が大きくなりました。',buy:'ここで買い物する',did:'買い物しました。',hi:'開店おめでとうございます。',gift:'開店祝い'},
 {n:'畑',u:'つ',my:'自分の畑を|見に行く',up:'畑を大きくする',max:'いちばん|大きい畑です',upd:'畑が大きくなりました。',buy:'ここで買い物する',did:'買い物しました。',hi:'畑びらき、おめでとうございます。',gift:'畑びらきのお祝い'},
 {n:'鉄道',u:'本',my:'自分の駅を|見に行く',up:'駅を大きくする',max:'いちばん|大きい駅です',upd:'駅が大きくなりました。',buy:'ここできっぷを買う',did:'きっぷを買いました。',hi:'開業おめでとうございます。',gift:'開業祝い'}];
const NA=['ねぼすけの','はらぺこの','のんびり','せっかちな','うっかり','ごきげんな','まじめな','早起きの','雪国の','山育ちの','温泉ずきの','そばずきの','りんごずきの','おやきずきの','くいしんぼうの','ちからもちの','ものしりの','てれやの','げんきな','しずかな','ひなたの','こもれびの','あさやけの','ゆうやけの','ほしぞらの','まんげつの','はつゆきの','こなゆきの','わかばの','もみじの','さくらの','たんぽぽの','ふきのとうの','つくしの','あまがえるの','とんぼの','ほたるの','せせらぎの','そよかぜの','こがらしの','ゆきどけの','あおぞらの','にじいろの','ひだまりの','やまびこの','もりの','たかはらの','みずうみの','かわべの','とうげの','はたけの','たんぼの','まちかどの','えきまえの','おしろの','なわての','ろばたの','えんがわの','こたつの','ゆけむりの','あしゆの','おまつりの','はなびの','ちょうちんの','たびする','うたう','おどる','はしる','ひるねする','つりする','やまのぼりの','スキーずきの','じてんしゃの','きしゃずきの','ほしをみる','くもをみる','あるく','まよう','わらう','おおきな'];
const NB=['カモシカ','ライチョウ','オコジョ','ニホンザル','ツキノワグマ','キツネ','タヌキ','リス','ムササビ','ヤマネ','ウサギ','イワナ','ヤマメ','ワカサギ','白鳥','フクロウ','カワセミ','ツバメ','ウグイス','キジ','りんご','ぶどう','もも','あんず','くるみ','くり','かき','プルーン','ブルーベリー','すいか','そば','おやき','わさび','野沢菜','きのこ','まつたけ','えのき','なめこ','レタス','セロリ','はくさい','とうもろこし','みそ','五平もち','おまんじゅう','ソフトクリーム','牛乳','チーズ','ジャム','はちみつ','こけし','だるま','水引','てまり','風鈴','下駄','そろばん','ギター','スキー板','雪だるま','かまくら','温泉','足湯','吊り橋','水車','風車','北アルプス','八ヶ岳','浅間山','御嶽山','千曲川','天竜川','諏訪湖','野尻湖','上高地','高原','星空','雲海','朝もや','こもれび'];
const HS=['とんがり屋根','ベランダの家','屋上に庭','三角の山小屋','和風の家','細長い三階建て','丸太小屋','りんごの家','ドームの家','L字の家','お店ふう','きのこの家','ツリーハウス','かやぶき古民家','別荘'],HOUSE_COST=50,TYPE_COST=30; // 家の形(homes.js の並び)と値段。値段を決めるのは預かる側で、ここは表示だけ
const FUND=['松本城で花火大会をひらく','縄手通りに祭りのちょうちんをつるす','諏訪湖に遊覧船をうかべる','全県スタンプラリーをひらく'];
const ERR={net:'通信できませんでした。少ししてから、もう一度ためしてください。',busy:'いま混みあっています。少ししてから、もう一度どうぞ。',off:'この遊びは、ただいまお休み中です。',closed:'いまは、新しく仕事をはじめる受付を止めています。',cap:'今日は登録がいっぱいです。あした、また来てください。',nohouse:'この町には空いている家がありません。ほかの町をえらんでください。',poor:'コインが足りません。',max:'これ以上は大きくできません。',limit:'今日の買い物は5回までです。',again:'ここでは、今日はもう買い物しました。',gone:'ここは、もう閉まっています。',wait:'引っ越しは6時間に1回までです。',auth:'この端末の合言葉が合いません。引きつぎコードを入れ直してください。',ban:'この記録は利用できません。',rate:'操作が早すぎます。1分ほど待ってください。',out:'仕事をお休みしています。住む町をえらび直してください。',code:'合言葉がちがいます。',done:'いまある計画は、ぜんぶ達成しました。',town:'町のデータを読めませんでした。少ししてから、もう一度どうぞ。',lv:'仕事がもう少し大きくなると買えます。',type:'ほかの仕事の道具です。',full:'これ以上は持てません。',limit2:'今日の「すてき」は、使い切りました。',again2:'この部屋には、今日はもう「すてき」を送りました。',closed2:'村長ロボは、ただいまお休み中です。',again3:'今日の分は、もう受け取りました。あした、また聞かせてください。',cap2:'今日は、たくさんの案がとどきました。あした、また聞かせてください。',same:'その仕事は、もう持っています。',max2:'仕事は、3つまでです。'};
const int=(v,a,b)=>typeof v=='number'&&Number.isInteger(v)&&v>=a&&v<=b,num=v=>typeof v=='number'&&isFinite(v)?Math.max(0,v):0,nf=n=>Math.floor(n).toLocaleString('ja-JP'),AR=/^[a-z0-9_-]{1,24}$/,KEY=/^[0-9A-Z]{20,40}$/;
const err=(e,d)=>typeof e=='string'&&Object.prototype.hasOwnProperty.call(ERR,e)?ERR[e]:d||'調子がよくありません。少ししてから、もう一度どうぞ。';

// ---- 通信。返事は形を確かめてから使う ----
let chain=Promise.resolve();
const send=(body,q)=>{const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000),o={signal:c.signal,credentials:'omit',redirect:'follow',referrerPolicy:'no-referrer',cache:'no-store'};
 if(body)Object.assign(o,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'text/plain;charset=utf-8'}});
 return fetch(API+(q||''),o).then(r=>r.ok?r.json():null).then(j=>j&&typeof j=='object'&&!Array.isArray(j)?j:{ok:0,e:'net'}).catch(()=>({ok:0,e:'net'})).finally(()=>clearTimeout(tm))};
const call=body=>{const p=chain.then(()=>send(body));chain=p.then(()=>{},()=>{});return p};
const rk=L=>Array.isArray(L)?L.filter(x=>Array.isArray(x)&&int(x[0],1,1e7)&&typeof x[1]=='number'&&isFinite(x[1])).slice(0,10).map(x=>[x[0],x[1]]):[];
// 作物の流れ(1日あたりの箱): sup=とれる数、dem=お店が使いたい数、del=お店にとどく数、own=住人の畑の分(どれも りんご、そば、米、ぶどう の順)、cap=運べる数、pcap=住人の鉄道の分、car=運んでいる数
const a4=v=>Array.isArray(v)&&v.length==4&&v.every(x=>typeof x=='number'&&isFinite(x)&&x>=0&&x<1e9)?v.slice():null;
const ecoOf=E=>{if(!E||typeof E!='object')return null;const sup=a4(E.sup),dem=a4(E.dem),del=a4(E.del),own=a4(E.own);return sup&&dem&&del&&own?{sup,dem,del,own,cap:num(E.cap),pcap:num(E.pcap),car:num(E.car)}:null};
// 1人が持つ仕事は3つまで。shops の1人ぶんには、1つめの仕事(t と lv)のほかに、2つめ、3つめの仕事のならび ex を入れる
const cleanS=(s,okA)=>{if(!s||typeof s!='object'||!Array.isArray(s.shops))return null;const shops=[],seen=new Set();
 for(const x of s.shops){if(!Array.isArray(x))continue;const[id,a,i,t,lv,na,nb,ht]=x;if(int(id,1,1e7)&&typeof a=='string'&&AR.test(a)&&okA(a)&&int(i,0,1e6)&&int(t,0,TY.length-1)&&int(lv,1,10)&&int(na,0,NA.length-1)&&int(nb,0,NB.length-1)&&!seen.has(a+':'+i)&&shops.length<20000){seen.add(a+':'+i);const ex=[];for(let j=8;j<11&&j+1<x.length;j+=2)if(int(x[j],0,TY.length-1)&&int(x[j+1],1,10)&&x[j]!==t&&!ex.some(b=>b.t===x[j]))ex.push({t:x[j],lv:x[j+1]});shops.push({id,a,i,t,lv,na,nb,ht:int(ht,0,HS.length-1)?ht:-1,ex})}}
 const F=s.fund&&typeof s.fund=='object'?s.fund:{};
 return{shops,fund:{i:int(F.i,0,99)?F.i:0,have:num(F.have),goal:num(F.goal),done:Array.isArray(F.done)?F.done.filter(x=>int(x,0,99)).slice(0,99):[]},top:rk(s.top),don:rk(s.don),liv:rk(s.liv),pop:rk(s.pop),eco:ecoOf(s.eco)}};
const lk=v=>typeof v=='number'&&v>=1&&v<=1.5?v:1,bz1=b=>({type:b.type,lv:b.lv,rate:num(b.rate),cost:num(b.cost),niche:num(b.niche),crowd:num(b.crowd),same:num(b.same),all:num(b.all),ja:num(b.ja),jb:num(b.jb),link:lk(b.link)});
// 受付が仕事の一覧(biz)を返さない版のあいだは、1つめの仕事だけの一覧を作る
const bizOf=m=>{const L=[];if(Array.isArray(m.biz))for(const b of m.biz.slice(0,3))if(b&&typeof b=='object'&&int(b.type,0,TY.length-1)&&int(b.lv,1,10)&&!L.some(x=>x.type===b.type))L.push(bz1(b));return L.length&&L[0].type===m.type&&L[0].lv===m.lv?L:[bz1(m)]};
const cleanMe=(m,okA)=>{if(!m||typeof m!='object'||!int(m.id,1,1e7)||!int(m.na,0,NA.length-1)||!int(m.nb,0,NB.length-1)||typeof m.area!='string'||!AR.test(m.area)||!okA(m.area)||!int(m.house,0,1e6)||!int(m.type,0,TY.length-1)||!int(m.lv,1,10))return null;
 return{id:m.id,na:m.na,nb:m.nb,area:m.area,house:m.house,type:m.type,lv:m.lv,coins:num(m.coins),pend:num(m.pend),rate:num(m.rate),cap:num(m.cap),cost:num(m.cost),visits:int(m.visits,0,99)?m.visits:0,seen:Array.isArray(m.seen)?m.seen.filter(x=>int(x,1,1e7)).slice(0,99):[],given:num(m.given),earned:num(m.earned),out:int(m.out,0,9)?m.out:0,ht:int(m.ht,0,HS.length-1)?m.ht:-1,gone:m.gone===1&&!m.out?1:0,niche:num(m.niche),crowd:num(m.crowd),same:num(m.same),all:num(m.all),move:num(m.move),at:Date.now(),
  inv:Array.isArray(m.inv)?m.inv.slice(0,200).map(v=>int(v,0,99)?v:0):[],room:Array.isArray(m.room)?m.room:null,n:int(m.n,4,6)?m.n:4,life:num(m.life),fame:num(m.fame),likes:int(m.likes,0,99)?m.likes:0,liked:Array.isArray(m.liked)?m.liked.filter(x=>int(x,1,1e7)).slice(0,99):[],
  ja:num(m.ja),jb:num(m.jb),link:lk(m.link),wish:m.wish===1?1:0,biz:bizOf(m),open:num(m.open),lvx:int(m.lvx,1,10)?m.lvx:m.lv}};
const store={get(){try{const t=JSON.parse(localStorage.getItem('machi.t')||'null');return t&&int(t.id,1,1e7)&&typeof t.k=='string'&&KEY.test(t.k)?{id:t.id,k:t.k}:null}catch(e){return null}},set(t){try{t?localStorage.setItem('machi.t',JSON.stringify(t)):localStorage.removeItem('machi.t')}catch(e){}},
 wait(){try{const k=localStorage.getItem('machi.w');return k&&KEY.test(k)?k:null}catch(e){return null}},hold(k){try{k?localStorage.setItem('machi.w',k):localStorage.removeItem('machi.w')}catch(e){}}};
// この端末におぼえておく小さなメモ(しんぶんを読んだ日、前に来た日の人気)。こわれていたら、ないものとして読む
const memo={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}},dayN=()=>Math.floor((Date.now()+9*3600e3)/86400e3);
const newKey=()=>{const A='0123456789ABCDEFGHJKMNPQRSTVWXYZ',b=crypto.getRandomValues(new Uint8Array(26));let s='';for(const x of b)s+=A[x&31];return s};

export function start(api,GM){
 if(!API||window.top!==window.self)return; // ほかのサイトの枠の中では遊びを出さない(だまして押させる手口をふせぐ)
 if(api.v!==6)return; // 町の側(main.js)と組が合わない画面では出さない
 const{el,D,A}=api;
 if(D.game!==1&&!/[?&]game=1(&|$)/.test(location.search))return; // town2.json の game が 1 のあいだだけ出す(消せば止まる)。?game=1 は公開前の点検用
 GM.note='町の仕事の遊びでは、名前やメールは集めません。えらんだあだ名と仕事の記録、村長ロボに送った文を、Googleのスプレッドシートに保存します。この端末には、合言葉を1つ保存します。';
 const okA=a=>Object.prototype.hasOwnProperty.call(A,a);let S=null,me=null,tok=store.get(),info={vis:0,join:1,code:0,v:0,wish:0},busy=false,view=null,msg='',lost='',draft=null,other=null,empty=null,live=[],off=false,top=true,dOpen=false,codeT='',wishT='',rb=null,gain=0,pickT=null,chg=0;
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
 const kd=t=>TY[t][2],W=t=>KW[kd(t)],nm=(a,b)=>NA[a]+'|'+NB[b],sn=(a,b,t)=>`${nm(a,b)}の|${TY[t][4]||TY[t][0]}`,bx=v=>Number.isInteger(v)?nf(v):v.toFixed(1);
 // 受付が版4から: 畑と鉄道の仕事、作物の流れ、村長ロボ。それより前の受付のあいだは、お店だけを出す
 const jobs=()=>info.v>=4,eco=()=>jobs()&&S?S.eco:null,types=()=>TY.map((_,i)=>i).filter(i=>jobs()||!kd(i));
 // 受付が版5から: 仕事を3つまで持てる。bz=その人の仕事の一覧(1つめから)、nOf=その種類の仕事が町にいくつあるか
 const multi=()=>info.v>=5,bz=s=>[{t:s.t,lv:s.lv},...s.ex],nOf=i=>{let n=0;for(const s of S.shops)for(const b of bz(s))if(b.t===i)n++;return n},bn=t=>TY[t][4]||TY[t][0];
 const cnt=()=>{const c=[0,0,0];if(S)for(const s of S.shops)for(const b of bz(s))c[kd(b.t)]++;return c},cntT=()=>{const c=cnt();return jobs()?`お店が${nf(c[0])}軒、畑が${nf(c[1])}つ、鉄道が${nf(c[2])}本`:`お店が${nf(c[0])}軒`};
 // 足りていない仕事(ぼしゅう中)と、そのわけ。畑=お店がほしい数にとどかない、鉄道=運びきれない、お店=住人の畑の作物があまっている
 const want=t=>{const e=eco();if(!e)return'';const k=kd(t),c=TY[t][3];if(k==1)return e.dem[c]>e.sup[c]?`${CROP[c]}が足りません`:'';
  if(k==2){let w=0;for(let i=0;i<4;i++)w+=Math.min(e.sup[i],e.dem[i]);return w>e.cap?'作物を運ぶ電車が足りません':''}return e.own[c]>e.dem[c]?`${CROP[c]}があまっています`:''};
 const users=c=>TY.filter(t=>!t[2]&&t[3]===c).map(t=>t[0]).join('、');
 const jobNote=t=>{const k=kd(t),c=TY[t][3],w=want(t);return(k==1?`${CROP[c]}を作って、町のお店(${users(c)})に売ります。観光客が少ない日も、売上が安定しています。`:k==2?'畑の作物を、町のお店へ運びます。'+(api.rail()?'自分の電車が、町の線路を走ります。':''):jobs()?`${CROP[c]}を仕入れて売るお店です。同じ種類の店が少ないほど、お客が多く来ます。`:'同じ種類の店が少ないほど、お客が多く来ます。')+(w?`いまは、${w}(ぼしゅう中)。`:'')};
 // 仕事をえらぶ札: お店、農家、鉄道のなかまに分けて並べる。足りていない仕事には「ぼしゅう中」。cur=えらんでいる仕事(なければ null)、skip=出さない仕事
 const jobChips=(cur,pick,dis,skip=[])=>{const q=[];for(const[k,t]of[[0,'お店'],[1,'農家'],[2,'鉄道']]){const L=types().filter(i=>kd(i)===k&&!skip.includes(i));if(!L.length)continue;if(jobs())q.push(el('p','grp',t));const g=el('div','chips');
   for(const i of L){const b=btn('',null,()=>pick(i),dis),d=el('i','dot');d.style.background=TY[i][1];b.append(d,el('span','',TY[i][0]));if(want(i))b.append(el('em','','ぼしゅう中'));b.append(el('small','',nOf(i)+KW[k].u));if(cur!=null)b.setAttribute('aria-pressed',cur===i);g.append(b)}q.push(g)}return q};
 // はじめにえらんである仕事: 足りていない仕事があれば、その中から
 const firstJob=()=>{const T=types(),R=T.filter(want),L=R.length?R:T;return L[Math.random()*L.length|0]};
 // その人の仕事の1行(ほかの人の札に出す)
 const role=s=>{if(!jobs())return'';const k=kd(s.t),c=TY[s.t][3],n=nf(boxes(s.t,s.lv));return k==1?`${CROP[c]}を1日${n}箱作って、町のお店に売っています。`:k==2?`作物を1日${n}箱まで運べる電車を、走らせています。`:`${CROP[c]}を1日${n}箱仕入れて、売っています。`};
 // 売上のしくみを1つの文で。お店=観光客×同じ種類の少なさ×仕入れ、畑=観光客×売れぐあい、鉄道=観光客×運びぐあい
 // b=仕事の一覧(me.biz)の1つ。one=仕事が1つだけのとき(ためておける上限の文を、うしろに付ける)
 const how=(b,one)=>{const k=kd(b.type),c=TY[b.type][3],v=`観光客${nf(info.vis)}人で${b.crowd}倍。`,e=one?`売上は${nf(me.cap)}コインまでたまります。`:'';
  if(!jobs())return`${v}${TY[b.type][0]}は町に${nf(b.same)}軒で${b.niche}倍です。${e}`;
  if(k==1)return`${v}${CROP[c]}は1日${nf(b.ja)}箱とれて、${bx(b.jb)}箱が町のお店に売れて${b.link}倍です。${e}`;
  if(k==2)return`${v}作物を1日${nf(b.ja)}箱まで運べて、いま${bx(b.jb)}箱を運んで${b.link}倍です。${e}`;
  return`${v}${TY[b.type][0]}は町に${nf(b.same)}軒で${b.niche}倍。${CROP[c]}は、1日に使う${nf(b.ja)}箱のうち${bx(b.jb)}箱がとどいて${b.link}倍です。${e}`};
 // どうすればもっとふえるかの一言
 const tip=b=>{const E=eco();if(!E)return'';const k=kd(b.type),c=TY[b.type][3],full=b.jb>=b.ja-.05;
  if(k==1)return full?'とれた作物は、ぜんぶ売れています。畑を大きくすると、とれる数が1日5箱ふえます。':E.dem[c]<E.own[c]?`${CROP[c]}を使うお店(${users(c)})がふえると、もっと売れます。`:'作物を運ぶ電車が足りません。鉄道の人がふえると、もっと売れます。';
  if(k==2)return(full?'電車は、いっぱいまで運んでいます。駅を大きくすると、運べる数が1日30箱ふえます。':'畑とお店がふえると、運ぶ作物もふえます。')+(api.rail()?'自分の電車は、町の線路を、ほかの電車とかわりばんこに走っています。大きさ4と7で、車両がふえます。':'');
  return full?`${CROP[c]}は、ぜんぶとどいています。`:E.sup[c]<E.dem[c]?`${CROP[c]}の畑が足りません。${TY[8+c][0]}の人がふえると、もっととどきます。`:'作物を運ぶ電車が足りません。鉄道の人がふえると、もっととどきます。'};
 // 町のしんぶんを今日読んだか。前に来た日からふえた人気(b=前に来た日の終わりの人気、f=いちばん新しい人気)
 const unread=()=>memo.get('machi.n')!==dayN(),read=()=>{if(unread())memo.set('machi.n',dayN())};
 const track=()=>{if(!me||!tok)return;const o=memo.get('machi.d'),d=dayN(),mine=o&&typeof o=='object'&&o.id===me.id&&typeof o.f=='number'&&typeof o.b=='number',b=mine?o.d===d?o.b:o.f:me.fame;gain=Math.max(0,Math.floor(me.fame-b));memo.set('machi.d',{id:me.id,d,b,f:me.fame})};
 // 村長ロボに要望を送れるか(仕事をしている人だけ)
 const robo=()=>jobs()&&info.wish&&tok&&me&&!me.out&&!me.gone,roboEntry=()=>[el('h3','','村長ロボ'),el('p','','町に「こんなものがほしい」という案があれば、村長ロボに送れます。'),btn('sb','村長ロボに|相談する',()=>openRobo())];
 const openRobo=()=>{rb=view=='all'?'all':'shop';show('robo');api.bot('村長ロボです。町にほしい物を、教えてください。')};
 // 札の下の1行: 町のしんぶんへ。今日まだ読んでいなければ「今日の分」
 const newsRow=()=>{const c=cnt(),b=btn('nb',null,()=>show('all'));b.append(el('span','','町のしんぶん'));if(unread())b.append(el('em','','今日の分'));b.append(el('small','',jobs()?`お店${nf(c[0])}　畑${nf(c[1])}　鉄道${nf(c[2])}`:`お店${nf(c[0])}軒`));b.setAttribute('aria-label',`町のしんぶんを読む。いま、${cntT()}あります。`);return b};
 const shopOf=id=>S&&S.shops.find(s=>s.id===id),at=(a,i)=>S&&S.shops.find(s=>s.a===a&&s.i===i);
 const free=id=>{const n=api.pop(id),used=S?S.shops.filter(s=>s.a===id&&s.i<n).length:0;return Math.max(0,n-used)};
 const pend=()=>me?Math.min(me.cap,Math.floor(me.pend+me.rate*(Date.now()-me.at)/3600e3)):0;
 // 画面を書き直しても、キーボードで選んでいた場所を見失わないようにする
 const FS='button,input,textarea,summary',B=()=>api.$('body'),fidx=()=>{const a=document.activeElement,b=B();return a&&b.contains(a)?[...b.querySelectorAll(FS)].indexOf(a):-1},refocus=i=>{if(i<0)return;const n=B().querySelectorAll(FS)[i];if(n&&!n.disabled)n.focus({preventScroll:true})};
 const draw=(i=fidx())=>{api.panel();refocus(i);fade()};
 const show=v=>{const f=fidx()>=0;view=v;msg='';top=true;codeT='';if(v!='shop')dOpen=false;if(!v){other=empty=null;api.unsel()}draw(-1);if(f){const h=B().querySelector(v?'h2':'.gm button');if(h){if(v)h.tabIndex=-1;h.focus({preventScroll:true})}}};
 // うしろで読み直したときの書き直し: 文字を打っている最中は待ち、読んでいる場所も動かさない
 const soft=()=>{const a=document.activeElement,b=B();if(a&&(a.tagName=='INPUT'||a.tagName=='TEXTAREA')&&b.contains(a))return;const y=b.scrollTop,i=fidx();api.panel();b.scrollTop=y;refocus(i)};
 const setS=s=>{const c=cleanS(s,okA);if(!c)return;S=c;api.setShops(S.shops,tok?tok.id:0);if(api.setDone)api.setDone(S.fund.done)};
 const done=r=>{if(r.me){const m=cleanMe(r.me,okA);if(m){me=m;track()}}if(r.s)setS(r.s);if(S)for(const k of['top','liv','pop'])if(Array.isArray(r[k]))S[k]=rk(r[k])};
 // 操作を1つ送る。返事が来るまで押せない
 const act=async(body,ok)=>{if(busy||!tok)return null;const fi=fidx(),v0=view;busy=true;msg='';draw(-1);const r=await call({...body,id:tok.id,k:tok.k});busy=false;
  if(r.ok){done(r);msg=ok?ok(r):''}else{msg=err(r.e);if(r.e=='off')off=true;if(r.e=='auth'||r.e=='ban'){me=null;lost=err(r.e);view=null}}draw(view===v0?fi:-1);return r};
 // 町の店の一覧と、自分の店のようす。はじめに読めなかったときは、間をあけて読み直す
 // 読み直しても中身が同じなら、画面は書き直さない(押そうとしたボタンが入れかわらないように)
 let fp=0,fw=0;const sig=()=>JSON.stringify([S&&[S.shops,S.fund,S.top,S.don,S.liv,S.pop,S.eco],info,off,lost,me&&{...me,at:0,pend:0,move:me.move>0}]);
 const pull=async()=>{const r=await call(null),g=sig();if(r.ok){fp=0;off=false;info={vis:num(r.vis),join:r.join?1:0,code:r.code?1:0,v:int(r.v,1,99)?r.v:0,wish:r.wish?1:0};setS(r.s)}else if(r.e=='off'){off=true;S=null;api.setShops([],0);if(api.setDone)api.setDone([])}else if(!S&&fp<5)setTimeout(pull,3000*2**fp++);if(sig()!==g)soft()};
 const who=async()=>{if(!tok)return;const t=tok,r=await call({a:'me',id:t.id,k:t.k});if(tok!==t)return;const g=sig();if(r.ok){fw=0;lost='';done(r)}else if(r.e=='auth'||r.e=='ban'){me=null;lost=err(r.e);if(view=='shop'||view=='bye'||view=='open'||view=='join'&&draft&&draft.move)view=null}else if(!me&&fw<5)setTimeout(who,3000*2**fw++);if(sig()!==g)soft()};
 // 家をゆずったあと(out)と、町の人数が変わって家がなくなったあと(gone)は、住む家をえらび直す
 const away=()=>me.out?kd(me.type)?`しばらく来なかったので、${W(me.type).n}をお休みにして家をゆずりました。コインと${W(me.type).n}の大きさは、そのまま残っています。`:'しばらく来なかったので、お店を閉めて家をゆずりました。コインと店の大きさは、そのまま残っています。':me.gone?'町の人数が変わって、住んでいた家がなくなりました。新しい家をえらんでください。':'';
 const reopen=()=>btn('go',me.out?kd(me.type)?'もう一度|仕事をはじめる':'もう一度|お店をひらく':'新しい家を|えらぶ',()=>{draft={move:true,area:me.area};show('join')});
 // 家の形をえらぶ絵(houses.webp は5列に並べた見本)。lock の形は押せない
 const houses=(cur,pick,dis,lock)=>{const g=el('div','hs');HS.forEach((t,i)=>{const b=btn(i===lock?'cur':'',null,()=>pick(i),dis||i===lock),p=el('i','hp');p.style.backgroundPosition=`${-(i%5)*72}px ${-(i/5|0)*72}px`;b.append(p,el('span','',t));b.setAttribute('aria-pressed',cur===i);g.append(b)});return g};
 // ほかの人の所(お店、畑、駅)へ飛ぶ。fresh は今日まだ買い物していない所だけ、skip はいま見ている所
 const hop=(fresh,skip)=>{const L=S.shops.filter(s=>s.id!==skip&&!(tok&&s.id===tok.id)&&!(fresh&&me&&me.seen.includes(s.id))&&api.has(s.a,s.i));return L.length?L[Math.random()*L.length|0]:null};
 const hopBtn=(t,fresh,skip,none)=>{const ok=!!hop(fresh,skip);return btn('sb',ok?t:none,()=>{const s=hop(fresh,skip);if(!s)return;other=s.id;view='other';msg='';top=true;api.flyHome(s.a,s.i);draw(-1)},!ok)};

 // ---- 部屋(room.js)。はじめて入るときに読みこむ。受付が古い版(家具を知らない版)のあいだは出さない ----
 let RM=null,rmP=null;const rooms=()=>info.v>=3,myRoom=()=>rooms()&&tok&&me&&!me.out&&!me.gone;
 // 画面の中身が入れかわったとき: 上から見せる(y を渡せば、その位置から)。キーボードで選んでいた人には、見出しを選び直す
 const page=(y=0)=>{const f=fidx()>=0;top=false;draw(-1);B().scrollTop=y;if(f){const h=B().querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}};
 const cx={kw:t=>W(t).n,mine:()=>me.biz.length>1?'どれかの仕事':W(me.type).n,api,tx,btn,head:(t,b)=>head(t,b),say:()=>say(),nf,TY,me:()=>me,tok:()=>tok,busy:()=>busy,pend:()=>pend(),act:(b,ok)=>act(b,ok),peek:id=>send(null,'?r='+id),err:e=>err(e),draw:i=>draw(i),page,go:v=>show(v),setMsg:t=>{msg=t},setOther:id=>{other=id},shopOf:id=>shopOf(id),nm,hop:skip=>hop(false,skip),ranks:()=>ranks(1)};
 const room=async id=>{if(busy||!rooms())return;if(!RM){msg='部屋を用意しています…';draw();try{rmP=rmP||import('./room.js?v=3');RM=(await rmP).start(cx)}catch(e){rmP=null;msg=ERR.net;draw();return}}RM.open(id);view='room';msg='';top=true;draw(-1)};

 // ---- いまのようすの上に出す札 ----
 GM.card=()=>{if(off||!S)return null;live=[];const c=el('section','gm');
  if(tok&&me){const t=el('div','row');t.append(tx(el('h3'),sn(me.na,me.nb,me.type)),el('span','lv',me.biz.length>1?`仕事 ${me.biz.length}つ`:'大きさ '+me.lv));c.append(t);
   if(me.out||me.gone)c.append(el('p','',away()),reopen());
   else{const p=pend(),v=el('b','',nf(p)),br=bar(p,me.cap);live.push(()=>{const p=pend();v.textContent=nf(p);br.set(p,me.cap)});const l=el('p','');l.append('たまった売上 ',v,` / ${nf(me.cap)} コイン`);c.append(l,br);
    const g=el('div',myRoom()?'tri':'pair');g.append(btn('go',myRoom()?'集金|する':'集金する',()=>act({a:'collect'},r=>`${nf(num(r.got))}コインを集金しました。`)),btn('sb',`${me.biz.length>1?'仕事':W(me.type).n}の|こと`,()=>show('shop')));if(myRoom())g.append(btn('sb','部屋に|入る',()=>room(me.id)));c.append(g)}
   if(busy||msg)c.append(say());c.append(newsRow())}
  else if(tok&&!me){c.append(el('h3','','あなたの仕事'),el('p','',lost||'仕事のようすを読みこんでいます。'));if(lost){const g=el('div','pair');g.append(btn('sb','引きつぎ|コードを|入れる',()=>{draft=null;show('code')}),btn('sb','はじめから|やり直す',()=>{tok=null;lost='';store.set(null);api.setShops(S.shops,0);draw()}));c.append(g)}c.append(el('p','res',`いま、${cntT()}あります。`))}
  else{c.append(el('h3','','この町で、仕事をはじめよう'),el('p','',jobs()?'空いている家を1軒えらんで、お店、畑、鉄道のどれかをはじめられます。畑が作り、鉄道が運び、お店が売る町です。':'空いている家を1軒えらんで、自分のお店をひらけます。観光客が多いほど売上がたまります。'));
   const g=el('div','pair');g.append(btn('go','仕事を|はじめる',()=>show('join'),!info.join),btn('sb','町の|しんぶん',()=>show('all')));c.append(g);if(!info.join)c.append(el('p','res',ERR.closed));c.append(el('p','res',`いま、${cntT()}あります。`))}
  return c};

 // ---- 画面 ----
 const V={
  // 仕事をはじめる(お休みにした仕事をはじめ直すとき、家をえらび直すときも同じ画面)
  join(){const mv=!!(draft&&draft.move);if(mv&&!me)return null;
   if(!draft||!('type' in draft)){draft={na:Math.random()*NA.length|0,nb:Math.random()*NB.length|0,type:firstJob(),area:draft&&draft.area||api.area()||D.areas.find(a=>a.base).id,house:draft&&draft.house,move:mv,code:'',ht:-1,ho:0};
    if(draft.house==null&&!free(draft.area)){const a=D.areas.find(a=>free(a.id));if(a)draft.area=a.id}}
   const q=[head(mv?me.out?kd(me.type)?'もう一度仕事をはじめる':'もう一度お店をひらく':'新しい家をえらぶ':'仕事をはじめる')];
   if(!mv){q.push(el('h3','','あだ名'),tx(el('p','nick'),nm(draft.na,draft.nb)),btn('sb','別の|あだ名にする',()=>{draft.na=Math.random()*NA.length|0;draft.nb=Math.random()*NB.length|0;draw()}));
    if(!types().includes(draft.type))draft.type=firstJob();q.push(el('h3','','仕事'),...(jobs()?[el('p','res','お店、農家、鉄道から1つえらびます。あとから変えることもできます。')]:[]),...jobChips(draft.type,i=>{draft.type=i;draw()}),el('p','res',jobNote(draft.type)))}
   q.push(el('h3','','住む町'));const g2=el('div','chips');for(const a of D.areas){const n=free(a.id);if(!api.pop(a.id))continue;const b=btn('',null,()=>{draft.area=a.id;draft.house=null;draw()});b.append(el('span','',a.name),el('small','',n?`空き家${nf(n)}`:'満員'));b.setAttribute('aria-pressed',draft.area===a.id);g2.append(b)}q.push(g2);
   if(!free(draft.area))q.push(el('p','res',api.pop(draft.area)?'この町は満員です。長く来ていない人がいれば、その家をゆずってもらえます。':'住む町をえらんでください。'));else if(draft.house!=null)q.push(el('p','res','えらんだ家に住みます。'));
   if(!mv){q.push(el('h3','','家の形'),el('p','res',draft.ht<0?'建っている家に、そのまま住みます。':`「${HS[draft.ht]}」に建てて住みます。`));
    if(draft.ho){const k=btn('sb','建っている|家のまま',()=>{draft.ht=-1;draw()});k.setAttribute('aria-pressed',draft.ht<0);q.push(k,houses(draft.ht,i=>{draft.ht=i;draw()}),el('p','res','屋根と壁の色は、その家の色のままです。あとから建てかえることもできます。'))}
    else q.push(btn('sb','家の形をえらぶ',()=>{draft.ho=1;draw()}))}
   if(!mv&&info.code){const i=el('input');i.type='text';i.maxLength=40;i.autocomplete='off';i.placeholder='動画で伝えた合言葉';i.value=draft.code;i.setAttribute('aria-label','合言葉');i.oninput=()=>{draft.code=i.value};q.push(el('h3','','合言葉'),i)}
   q.push(btn('go',mv?me.out?'この町で|はじめる':'この町に住む':'この内容で|はじめる',mv?async()=>{const o=me.out,r=await act({a:'move',area:draft.area,...(draft.house!=null?{house:draft.house}:{})});if(r&&r.ok&&me){draft=null;view='shop';top=true;msg=o?'仕事を、またはじめました。':'新しい家に住みました。';api.flyHome(me.area,me.house);draw(-1)}}:join,!api.pop(draft.area)),say());
   if(!mv)q.push(el('p','res','名前やメールは集めません。この端末に合言葉を1つ保存します。'),btn('sb','前に遊んだことがある|(引きつぎコード)',()=>show('code')));return q},
  // 引きつぎコードを入れる
  code(){const i=el('input');i.type='text';i.maxLength=60;i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.placeholder='例 12-ABCD…';i.value=codeT;i.oninput=()=>{codeT=i.value};i.setAttribute('aria-label','引きつぎコード');
   return[head('引きつぎコード',()=>show(tok?null:'join')),el('p','','前の端末で、自分の仕事の画面の「引きつぎ」に出ているコードを、そのまま入れてください。'),i,btn('go','このコードで|入る',async()=>{const m=/^\s*(\d{1,7})-([0-9A-Z]{20,40})\s*$/.exec(i.value.toUpperCase());if(!m){msg='コードの形がちがいます。';draw();return}
    if(busy)return;busy=true;msg='';draw(-1);const t={id:+m[1],k:m[2]},r=await call({a:'me',id:t.id,k:t.k});busy=false;if(r.ok&&cleanMe(r.me,okA)){tok=t;store.set(t);lost='';codeT='';done(r);api.setShops(S.shops,tok.id);view='shop';top=true;msg='引きつぎました。';if(!me.out&&!me.gone)api.flyHome(me.area,me.house)}else msg=r.ok?ERR.net:err(r.e,ERR.net);draw(-1)}),say()]},
  // 自分の仕事(お店、畑、鉄道)
  shop(){if(!me)return[head('仕事のこと'),el('p','',lost||'仕事のようすを読みこんでいます。')];live=[];const q=[head(sn(me.na,me.nb,me.type))];
   if(me.out||me.gone){q.push(el('p','',away()),reopen(),say());return q}
   const MB=me.biz,one=MB.length<2;q.push(el('p','res',one?`${areaName(me.area)}　大きさ ${me.lv}`:`${areaName(me.area)}　仕事 ${MB.length}つ`));{const g=el('div','pair');g.append(btn('sb',W(me.type).my,()=>api.flyHome(me.area,me.house)));if(myRoom())g.append(btn('sb','部屋に|入る',()=>room(me.id)));q.push(g)}
   // けた数の多い数は、字を小さくして1行に収める(fz)
   const st=el('div','st'),fz=(b,v)=>{b.style.fontSize=v.length>8?(v.length>10?11:v.length>9?12:14)+'px':''},cell=(t,v)=>{const d=el('div'),b=el('b','',v);fz(b,v);d.append(b,t);st.append(d);return b};cell('もちがね',nf(me.coins));cell(one?'1時間の売上':tx(el('span'),'1時間の売上|(合計)'),nf(me.rate));const pv=cell('たまった売上',nf(pend())),br=bar(pend(),me.cap);live.push(()=>{const p=pend(),v=nf(p);pv.textContent=v;fz(pv,v);br.set(p,me.cap)});q.push(st,br);
   // 集金と、仕事を大きくするボタン。仕事が1つのときは横にならべる。2つからは、仕事ごとの札(名前、大きさ、売上のしくみ、大きくするボタン)を下にならべる
   const col=()=>btn('go','集金する',()=>act({a:'collect'},r=>`${nf(num(r.got))}コインを集金しました。`)),upB=(b,i)=>btn('go',b.lv>=10?W(b.type).max:`${W(b.type).up}|(${nf(b.cost)})`,()=>act(i?{a:'up',slot:i}:{a:'up'},()=>W(b.type).upd),b.lv>=10||me.coins+pend()<b.cost);
   // 仕事をふやす入口(受付が版5から。3つ持っている人には出さない)
   const more=()=>{if(!multi()||MB.length>2)return[];const n=MB.length+1;return[el('h3','','仕事をふやす'),el('p','',`${n}つめの仕事を、${nf(me.open)}コインではじめられます。いまの仕事は、そのまま続きます(仕事は3つまで)。`),btn('sb',`${n}つめの仕事を|えらぶ`,()=>{pickT=null;show('open')})]};
   // 仕事ごとの売上は、足すと上の合計と同じになるように、はしたを分ける
   const share=()=>{const f=MB.map(b=>Math.floor(b.rate)),o=MB.map((b,i)=>i).sort((a,b)=>MB[b].rate%1-MB[a].rate%1);let d=Math.floor(me.rate)-f.reduce((a,b)=>a+b,0);for(let k=0;d>0&&k<o.length;k++,d--)f[o[k]]++;for(let k=o.length-1;d<0&&k>=0;k--)if(f[o[k]]>0){f[o[k]]--;d++}return f};
   if(one){const g=el('div','pair');g.append(col(),upB(MB[0],0));q.push(g,say())}
   else{const sh=share();q.push(col(),say(),el('h3','',`自分の仕事(${MB.length}つ)`));MB.forEach((b,i)=>{const d=el('div','bz'),r=el('div','row'),n=el('b'),dt=el('i','dot');dt.style.background=TY[b.type][1];n.append(dt,bn(b.type));r.append(n,el('span','lv',`大きさ ${b.lv}`));
     const p=el('p','');p.append(el('b','nw',`1時間に${nf(sh[i])}コイン。`),how(b));d.append(r,p);const t=tip(b);if(t)d.append(el('p','res',t));d.append(upB(b,i));q.push(d)});
    q.push(el('p','res',`売上は、合わせて${nf(me.cap)}コインまでたまります。`),...more())}
   if(rooms()){const s2=el('div','st');for(const[t,v]of[['商売',me.earned],['くらし',me.life],['人気',me.fame]]){const d=el('div'),b=el('b','',nf(v));fz(b,nf(v));d.append(b,t);s2.append(d)}q.push(el('h3','','商売・くらし・人気'),s2,el('p','res','商売は、これまでの売上。くらしは、部屋に置いた物の点。人気は、来てくれたお客と、もらった「すてき」の数です。'))}
   if(one){q.push(el('h3','','売上のしくみ'),el('p','',how(MB[0],1)));const t=tip(MB[0]);if(t)q.push(el('p','res',t));q.push(...more())}
   q.push(tx(el('h3'),`町で買い物|(今日はあと${me.visits}回)`),el('p','',(jobs()?'ほかの人のお店、畑、駅で買い物すると、':'ほかの人のお店で買い物すると、')+'自分に5コイン、相手に8コインが入ります。町で家を押しても行けます。'),
    me.visits>0?hopBtn('まだ買い物していない|人の所へ行く',true,0,S.shops.length>1?'今日は、|みんなの所で|買い物しました':'ほかの人は、|まだいません'):hopBtn('ほかの人の所へ|行く',false,0,'ほかの人は、|まだいません'));
   q.push(...fund(true));if(robo())q.push(...roboEntry());q.push(...ranks());
   const d=el('details');d.open=dOpen;d.ontoggle=()=>{dOpen=d.open};d.append(el('summary','','仕事と家を変える、引きつぎ、やめる'));
   d.append(tx(el('h3'),`仕事を変える|(${TYPE_COST}コイン)`),el('p','',one?'大きさとコインは、そのまま引きつぎます。':'変える仕事をえらんでから、新しい仕事をえらびます。大きさとコインは、そのまま引きつぎます。'));
   // 仕事が2つからは、どの仕事を変えるかを先にえらぶ(chg=何番めの仕事か)
   if(!one){if(chg>=MB.length)chg=0;const g=el('div','chips sl');MB.forEach((b,i)=>{const x=btn('',null,()=>{chg=i;draw()}),dt=el('i','dot');dt.style.background=TY[b.type][1];x.append(dt,el('span','',TY[b.type][0]),el('small','','大きさ'+b.lv));x.setAttribute('aria-pressed',chg===i);x.setAttribute('aria-label',`${TY[b.type][0]}を変える`);g.append(x)});d.append(g,el('p','res',`「${TY[MB[chg].type][0]}」を、下でえらんだ仕事に変えます。`))}
   {const sl=one?0:chg;d.append(...jobChips(null,i=>act(sl?{a:'type',type:i,slot:sl}:{a:'type',type:i},()=>`${TY[i][0]}に変えました。`),me.coins+pend()<TYPE_COST,MB.map(b=>b.type)))}
   // 建っていた形にもどすときは -1 を送る(引っ越した先でも、その家の形になる)
   const t0=api.ty0(me.area,me.house),cur=me.ht>=0?me.ht:t0;d.append(tx(el('h3'),`家を建てかえる|(${HOUSE_COST}コイン)`),el('p','','家の形を変えられます。屋根と壁の色は、そのままです。'),houses(cur,async i=>{const r=await act({a:'house',ht:i===t0?-1:i},()=>`「${HS[i]}」に建てかえました。`);if(r&&r.ok&&me)api.flyHome(me.area,me.house)},me.coins+pend()<HOUSE_COST,cur));
   d.append(el('h3','','引っ越す'),el('p','',me.move>0?'引っ越しは6時間に1回までです。':'町で空いている家を押すと、そこへ引っ越せます。'));
   d.append(el('h3','','引きつぎコード'),el('p','','別の端末で続けるときに入れるコードです。人に見せないでください。'),el('p','code',`${tok.id}-${tok.k}`));
   d.append(el('h3','','やめる'),btn('sb','仕事をやめて、|町を出る',()=>show('bye')));q.push(d);return q},
  // 2つめ、3つめの仕事をはじめる。家は1軒のままで、家の前に新しい仕事がならぶ。同じ仕事は2つ持てない
  open(){if(!me||me.out||me.gone||!multi()||me.biz.length>2)return null;const n=me.biz.length+1,own=me.biz.map(b=>b.type),T=types().filter(i=>!own.includes(i));if(pickT==null||!T.includes(pickT))pickT=T.find(want)??T[0];
   const lack=me.open-me.coins-pend(),q=[head(`${n}つめの仕事`,()=>show('shop')),el('p','','いまの仕事はそのままで、もう1つ仕事をはじめます。家は1軒のままで、家の前に新しい仕事がならびます。'),el('h3','','仕事'),...jobChips(pickT,i=>{pickT=i;draw()},false,own),el('p','res',jobNote(pickT)),
    btn('go',`この仕事を|はじめる|(${nf(me.open)}コイン)`,async()=>{const t=pickT,r=await act({a:'open',type:t},()=>`${TY[t][0]}を、はじめました。`);if(r&&r.ok&&me){view='shop';top=true;api.flyHome(me.area,me.house);draw(-1)}},lack>0),say()];
   if(lack>0)q.push(el('p','res',`あと${nf(lack)}コインで、はじめられます。`));return q},
  // 部屋(自分の、ほかの人の)
  room(){return RM&&RM.on?RM.view():null},
  bye(){if(!me)return null;return[head('町を出る',()=>show('shop')),el('p','',`${me.biz.length>1?'仕事':W(me.type).n}とコイン、部屋の家具がなくなり、家が空き家に戻ります。元には戻せません。`),btn('go','やめる',async()=>{const r=await act({a:'bye'});if(r&&r.ok){tok=null;me=null;store.set(null);api.setShops(S.shops,0);view=null;msg='';draw(-1)}}),btn('sb','やめない',()=>show('shop')),say()]},
  // ほかの人の所(お店、畑、駅)
  other(){const s=other&&shopOf(other);if(!s)return[head('町の人'),el('p','',ERR.gone)];const q=[head(sn(s.na,s.nb,s.t)),el('p','res',`${areaName(s.a)}　大きさ ${s.lv}`)];{const t=role(s);if(t)q.push(el('p','',t));if(s.ex.length)q.push(el('p','',`ほかの仕事: ${s.ex.map(b=>`${bn(b.t)}(大きさ${b.lv})`).join('、')}`))}
   if(tok&&me&&!me.out){const did=me.seen.includes(s.id);q.push(btn('go',did?'今日はもう|買い物しました':`${W(s.t).buy}|(今日はあと${me.visits}回)`,()=>act({a:'visit',to:s.id},()=>W(s.t).did+'5コインもらいました。'),did||me.visits<1),say());
    if(hop(me.visits>0,s.id))q.push(hopBtn(me.visits>0?'まだ買い物していない|人の所へ行く':'ほかの人の所へ|行く',me.visits>0,s.id,''))}
   else if(!tok)q.push(el('p','','仕事をはじめると、ここで買い物できます。'),btn('go','仕事を|はじめる',()=>show('join'),!info.join));
   if(rooms())q.push(btn('sb','部屋を|見に行く',()=>room(s.id)));
   if(!(tok&&me&&!me.out)&&hop(false,s.id))q.push(hopBtn('ほかの人の所へ|行く',false,s.id,''));return q},
  // 空き家
  empty(){const h=empty;if(!h)return null;const q=[head(`県民${nf(h[2])}号の家`),el('p','',`${areaName(h[0])}の家です。この家の県民は、まだ名乗り出ていません。`)];
   if(tok&&me){const wait=me.move>0&&!me.out&&!me.gone;q.push(btn('go','ここへ引っ越す',async()=>{const r=await act({a:'move',area:h[0],house:h[1]},()=>'引っ越しました。');if(r&&r.ok&&me){view='shop';top=true;api.flyHome(me.area,me.house);draw(-1)}},wait),el('p','res',wait?'引っ越しは6時間に1回までです。':''),say())}
   else if(!tok)q.push(btn('go','ここを自分の家にして、|仕事をはじめる',()=>{draft={area:h[0],house:h[1]};show('join')},!info.join));return q},
  // 町のしんぶん: きょうの町のようす。観光客、仕事の数、足りていない仕事、作物の流れ、新しく来た人、みんなの計画、順位
  all(){read();const L=D.days[D.days.length-1]||{},c=cnt(),E=eco(),q=[head('町のしんぶん'),el('p','res',`${typeof L.label=='string'?L.label+'　':''}県民${nf(num(L.residents))}人`)];
   if(gain>0&&tok&&me)q.push(el('p','hot',`前に来た日から、人気が${nf(gain)}ふえました。`));
   q.push(el('p','',`観光客が${nf(info.vis)}人来ています。観光客が多いほど、みんなの売上がふえます。`));
   {const st=el('div','st');for(const[t,v]of jobs()?[['お店',nf(c[0])+'軒'],['畑',nf(c[1])+'つ'],['鉄道',nf(c[2])+'本']]:[['お店',nf(c[0])+'軒']]){const d=el('div');d.append(el('b','',v),t);st.append(d)}q.push(el('h3','','町の仕事'),st)}
   if(E){const R=types().filter(want);if(R.length){const w=el('p','');w.append(el('em','tag','ぼしゅう中'),' '+R.map(i=>TY[i][0]).join('、'));q.push(w,el('p','res','足りていない仕事は、売上がふえやすい仕事です。'))}else q.push(el('p','','いまは、どの仕事も足りています。'));
    q.push(el('h3','','作物の流れ'),el('p','res','畑でとれた作物を、鉄道が運んで、お店が使います。数は、1日に「お店にとどく箱 / お店が使いたい箱」です。'));
    const g=el('div','ec'),row=(name,col,a,b,note)=>{const r=el('div','er'),d=el('i','dot');d.style.background=col;r.append(d,name);if(note)r.append(el('em','',note));r.append(el('span','nw',`${bx(a)} / ${nf(b)}箱`));const br=bar(a,b);br.firstChild.style.background=col;g.append(r,br)};
    for(let i=0;i<4;i++)row(CROP[i],TY[8+i][1],E.del[i],E.dem[i],!E.dem[i]?'使うお店が、まだありません':E.del[i]<E.dem[i]-.05?E.sup[i]<E.dem[i]?'畑が足りません':'電車が足りません':'');
    row('鉄道',TY[12][1],E.car,E.cap,'');q.push(g,el('p','res','鉄道は「運んでいる箱 / 運べる箱」です。'))}
   // 新しく来た人(番号の大きい順に3人)。押すと、その人の所へ飛ぶ
   {const N=S.shops.filter(s=>api.has(s.a,s.i)).sort((a,b)=>b.id-a.id).slice(0,3);if(N.length){q.push(el('h3','','新しく来た人'));const ul=el('ul','li');
     for(const s of N){const li=el('li'),a=btn('lnk',null,()=>{api.flyHome(s.a,s.i);if(tok&&s.id===tok.id)show('shop');else{other=s.id;view='other';msg='';top=true;draw(-1)}});a.append(tx(el('b'),nm(s.na,s.nb)));a.setAttribute('aria-label',`${NA[s.na]}${NB[s.nb]}の所へ行く`);li.append(a,el('span','',TY[s.t][0]));ul.append(li)}q.push(ul)}}
   if(hop(false,0))q.push(hopBtn('だれかの所へ|行ってみる',false,0,''));
   q.push(...fund(false));if(robo())q.push(...roboEntry());q.push(...ranks());
   if(!tok)q.push(btn('go','仕事を|はじめる',()=>show('join'),!info.join));return q},
  // 村長ロボ: 町にほしい物を書いて送る(自由に書けるのは、ここだけ)。読むのは町を作っている人だけで、ほかの人には見えない。1日1通、200文字まで
  robo(){if(!robo())return null;const back=()=>show(rb=='all'?'all':'shop'),q=[head('村長ロボ',back)];
   if(!me.wish){q.push(el('p','','今日の分は、受け取りました。町を作っている人が読みます。あした、また聞かせてください。'),say());return q}
   const i=el('textarea'),n=el('p','res cnt'),cn=()=>{n.textContent=`${i.value.length} / 200文字`};i.maxLength=200;i.rows=5;i.placeholder='例: 駅前に、足湯がほしい。';i.value=wishT;i.setAttribute('aria-label','村長ロボへの要望');i.oninput=()=>{wishT=i.value;cn()};cn();
   q.push(el('p','','この町にほしい物や、やってみたいことを、村長ロボに教えてください。'),i,n,
    btn('go','村長ロボに|送る',async()=>{const t=i.value.trim();if(!t){msg='文を書いてから、送ってください。';draw();return}const r=await act({a:'wish',t},()=>'送りました。ありがとうございます。');if(r&&r.ok){wishT='';api.bot('ありがとうございます。たしかに、受け取りました。')}else if(r&&r.e=='bad'){msg='送れない文字が入っているようです。書き直して、もう一度送ってください。';draw()}}),say(),
    el('p','res','読むのは、町を作っている人だけです。ほかの人には見えません。'),el('p','res','名前、住所、連絡先は、書かないでください。'),el('p','res','送れるのは、1日に1通、200文字までです。'),el('p','res','よい案は、あだ名をそえて「○○さんの案で実現！」と、町や動画で紹介することがあります。'));return q}};
 const fund=can=>{const F=S.fund,q=[el('h3','','みんなの計画')],
   // 達成した計画の名前と、ごほうびを見に行くボタン(0番は松本城の花火)
   end=()=>{if(F.done.length)q.push(el('p','res','達成した計画: '+F.done.map(i=>FUND[i]||'').filter(Boolean).join('、')));if(F.done.includes(0)&&api.setDone)q.push(btn('sb','松本城の花火を|見に行く',()=>{api.fire?api.fire():api.go(api.base)}));return q};
  if(!F.goal){q.push(el('p','',ERR.done));return end()}const p=el('p','');p.append(el('b','',FUND[F.i]||'次の計画'),'　',el('span','nw',`${nf(F.have)}\u00a0/\u00a0${nf(F.goal)}\u00a0コイン`));q.push(p,bar(F.have,F.goal)); // 数の所は、途中で折らない
  // 寄付のボタンは3つ横並び。上の行に数、下の行に「寄付する」
  if(can&&me){const g=el('div','give');for(const n of[10,100,1000]){const b=btn('',null,()=>{const d0=S.fund.done.length;return act({a:'give',n},()=>S.fund.done.length>d0?`みんなの計画「${FUND[S.fund.done[S.fund.done.length-1]]||'計画'}」を達成しました！`:`${nf(n)}コインを寄付しました。`)},me.coins<n);b.append(el('b','',`${nf(n)}コイン`),'寄付する');b.setAttribute('aria-label',`${nf(n)}コイン寄付する`);g.append(b)}q.push(g)}
  return end()};
 const ranks=k=>{const q=[],list=(t,L,u,go)=>{if(!L.length)return;q.push(el('h3','',t));const ul=el('ul','li');L.forEach(([id,v],i)=>{const s=shopOf(id);if(!s)return;const li=el('li'),b=tx(el('b'),`${i+1}　${nm(s.na,s.nb)}`);
    if(go){const a=btn('lnk',null,()=>{other=id;room(id)});a.append(b);a.setAttribute('aria-label',`${NA[s.na]}${NB[s.nb]}の部屋を見に行く`);li.append(a)}else li.append(b);li.append(el('span','',`${nf(v)}${u}`));ul.append(li)});q.push(ul)};
  if(!k){list('売上の多い人',S.top,'コイン');list('寄付の多い人',S.don,'コイン')}if(rooms()){list('くらしの豊かな部屋',S.liv,'点',1);list('町の人気者',S.pop,'')}return q};
 const join=async()=>{if(busy)return;busy=true;msg='';draw(-1);const k=store.wait()||newKey();store.hold(k);
  const r=await call({a:'join',na:draft.na,nb:draft.nb,type:draft.type,area:draft.area,ht:draft.ht,k,...(draft.house!=null?{house:draft.house}:{}),...(draft.code?{code:String(draft.code).slice(0,40)}:{})});busy=false;
  if(r.ok&&cleanMe(r.me,okA)){me=cleanMe(r.me,okA);tok={id:me.id,k};store.set(tok);store.hold(null);draft=null;lost='';if(r.s)setS(r.s);else api.setShops(S.shops,tok.id);view='shop';top=true;msg=W(me.type).hi+(rooms()&&me.coins>0?`${W(me.type).gift}に、${nf(me.coins)}コインをもらいました。`:'');api.flyHome(me.area,me.house)}
  else{msg=r.ok?ERR.net:err(r.e,ERR.net);if(r.e&&r.e!='net'&&r.e!='busy')store.hold(null)}draw(-1)};

 GM.view=()=>{if(RM&&RM.on&&(view!='room'||off||!S||api.day()!=api.LD))RM.leave();if(!view||off||!S)return null;if(api.day()!=api.LD){view=other=empty=null;return null}const v=V[view]();if(!v){view=null;return null}if(top){top=false;requestAnimationFrame(()=>{B().scrollTop=0})}return v};
 // 町で家を押したとき
 GM.bub=h=>{const[a,i]=api.key(h),s=at(a,i);return s?`${sn(s.na,s.nb,s.t)}　|${s.ex.length?`仕事${s.ex.length+1}つ`:`大きさ${s.lv}`}`:null}; // | は、町の側が「折ってよい所」として読む
 GM.sel=h=>{if(off||!S)return;if(!h){if(view=='other'||view=='empty')show(null);return}const[a,i]=api.key(h),s=at(a,i);
  if(s){if(tok&&s.id===tok.id)show('shop');else{other=s.id;view='other';msg='';top=true;draw(-1)}}else if(view!='join'&&view!='code'&&view!='bye'&&view!='open'){empty=api.key(h);view='empty';msg='';top=true;draw(-1)}};
 // 町でロボットを押したとき: 仕事をしている人には、村長ロボの画面を出す(返した言葉が、ロボットのふきだしになる)
 GM.bot=()=>{if(off||!S||busy||!robo()||api.day()!=api.LD||view&&!['shop','other','empty','all','robo'].includes(view))return null;if(view!='robo'){rb=view=='all'?'all':'shop';view='robo';msg='';top=true;draw(-1)}return'村長ロボです。町にほしい物を、教えてください。'};
 setInterval(()=>{if(!document.hidden)for(const f of live)try{f()}catch(e){}},5000);
 setInterval(()=>{if(!document.hidden&&!busy)pull()},180000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy){pull();who()}});
 pull().then(who);
}
