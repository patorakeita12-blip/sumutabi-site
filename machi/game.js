// 長野県首都計画の町: 県民になって、お店をひらく遊び。
// データは Google スプレッドシート側が預かり、お金と時間の計算もぜんぶ向こうでする。ここは画面だけ。
// 名前やメールは集めない。あだ名は下の言葉の組み合わせで、自由に書ける欄はない。
const API=''; // 公開したウェブアプリのURL。空のあいだ、この遊びは画面に出ない

const TY=[['そば屋','#2f5d9b'],['おやき屋','#e8873a'],['りんご屋','#d8362e'],['まんじゅう屋','#e36f8a'],['みそ屋','#b8862b'],['ワイン屋','#7b4fa3'],['わさび屋','#3f9a4a'],['五平もち屋','#9a5a2c']];
const NA=['ねぼすけの','はらぺこの','のんびり','せっかちな','うっかり','ごきげんな','まじめな','早起きの','雪国の','山育ちの','温泉ずきの','そばずきの','りんごずきの','おやきずきの','くいしんぼうの','ちからもちの','ものしりの','てれやの','げんきな','しずかな','ひなたの','こもれびの','あさやけの','ゆうやけの','ほしぞらの','まんげつの','はつゆきの','こなゆきの','わかばの','もみじの','さくらの','たんぽぽの','ふきのとうの','つくしの','あまがえるの','とんぼの','ほたるの','せせらぎの','そよかぜの','こがらしの','ゆきどけの','あおぞらの','にじいろの','ひだまりの','やまびこの','もりの','たかはらの','みずうみの','かわべの','とうげの','はたけの','たんぼの','まちかどの','えきまえの','おしろの','なわての','ろばたの','えんがわの','こたつの','ゆけむりの','あしゆの','おまつりの','はなびの','ちょうちんの','たびする','うたう','おどる','はしる','ひるねする','つりする','やまのぼりの','スキーずきの','じてんしゃの','きしゃずきの','ほしをみる','くもをみる','あるく','まよう','わらう','おおきな'];
const NB=['カモシカ','ライチョウ','オコジョ','ニホンザル','ツキノワグマ','キツネ','タヌキ','リス','ムササビ','ヤマネ','ウサギ','イワナ','ヤマメ','ワカサギ','白鳥','フクロウ','カワセミ','ツバメ','ウグイス','キジ','りんご','ぶどう','もも','あんず','くるみ','くり','かき','プルーン','ブルーベリー','すいか','そば','おやき','わさび','野沢菜','きのこ','まつたけ','えのき','なめこ','レタス','セロリ','はくさい','とうもろこし','みそ','五平もち','おまんじゅう','ソフトクリーム','牛乳','チーズ','ジャム','はちみつ','こけし','だるま','水引','てまり','風鈴','下駄','そろばん','ギター','スキー板','雪だるま','かまくら','温泉','足湯','吊り橋','水車','風車','北アルプス','八ヶ岳','浅間山','御嶽山','千曲川','天竜川','諏訪湖','野尻湖','上高地','高原','星空','雲海','朝もや','こもれび'];
const FUND=['松本城で花火大会をひらく','縄手通りに祭りのちょうちんをつるす','諏訪湖に遊覧船をうかべる','全県スタンプラリーをひらく'];
const ERR={net:'通信できませんでした。少ししてから、もう一度ためしてください。',busy:'いま混みあっています。少ししてから、もう一度どうぞ。',off:'この遊びは、ただいまお休み中です。',closed:'いまは新しい県民の受付を止めています。',cap:'今日は登録がいっぱいです。あした、また来てください。',nohouse:'この町には空いている家がありません。ほかの町をえらんでください。',poor:'コインが足りません。',max:'これ以上は大きくできません。',limit:'今日の買い物は5回までです。',again:'この店では、今日はもう買い物しました。',gone:'この店は閉まっています。',wait:'引っ越しは6時間に1回までです。',auth:'この端末の合言葉が合いません。引きつぎコードを入れ直してください。',ban:'この県民は利用できません。',rate:'操作が早すぎます。1分ほど待ってください。',out:'お店が閉まっています。住む町をえらび直してください。',code:'合言葉がちがいます。',done:'いまある計画は、ぜんぶ達成しました。'};
const int=(v,a,b)=>typeof v=='number'&&Number.isInteger(v)&&v>=a&&v<=b,num=v=>typeof v=='number'&&isFinite(v)?Math.max(0,v):0,nf=n=>Math.floor(n).toLocaleString('ja-JP'),AR=/^[a-z0-9_-]{1,24}$/,KEY=/^[0-9A-Z]{20,40}$/;
const nick=(a,b)=>NA[a]+NB[b];

// ---- 通信。返事は形を確かめてから使う ----
let chain=Promise.resolve();
const send=body=>{const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000),o={signal:c.signal,credentials:'omit',redirect:'follow',referrerPolicy:'no-referrer',cache:'no-store'};
 if(body)Object.assign(o,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'text/plain;charset=utf-8'}});
 return fetch(API,o).then(r=>r.ok?r.json():null).then(j=>j&&typeof j=='object'&&!Array.isArray(j)?j:{ok:0,e:'net'}).catch(()=>({ok:0,e:'net'})).finally(()=>clearTimeout(tm))};
const call=body=>{const p=chain.then(()=>send(body));chain=p.then(()=>{},()=>{});return p};
const cleanS=(s,okA)=>{if(!s||typeof s!='object'||!Array.isArray(s.shops))return null;const shops=[],seen=new Set();
 for(const x of s.shops){if(!Array.isArray(x))continue;const[id,a,i,t,lv,na,nb]=x;if(int(id,1,1e7)&&typeof a=='string'&&AR.test(a)&&okA(a)&&int(i,0,1e6)&&int(t,0,TY.length-1)&&int(lv,1,10)&&int(na,0,NA.length-1)&&int(nb,0,NB.length-1)&&!seen.has(a+':'+i)&&shops.length<20000){seen.add(a+':'+i);shops.push({id,a,i,t,lv,na,nb})}}
 const F=s.fund&&typeof s.fund=='object'?s.fund:{},rk=L=>Array.isArray(L)?L.filter(x=>Array.isArray(x)&&int(x[0],1,1e7)&&typeof x[1]=='number'&&isFinite(x[1])).slice(0,10).map(x=>[x[0],x[1]]):[];
 return{shops,fund:{i:int(F.i,0,99)?F.i:0,have:num(F.have),goal:num(F.goal),done:Array.isArray(F.done)?F.done.filter(x=>int(x,0,99)).slice(0,99):[]},top:rk(s.top),don:rk(s.don)}};
const cleanMe=(m,okA)=>{if(!m||typeof m!='object'||!int(m.id,1,1e7)||!int(m.na,0,NA.length-1)||!int(m.nb,0,NB.length-1)||typeof m.area!='string'||!AR.test(m.area)||!okA(m.area)||!int(m.house,0,1e6)||!int(m.type,0,TY.length-1)||!int(m.lv,1,10))return null;
 return{id:m.id,na:m.na,nb:m.nb,area:m.area,house:m.house,type:m.type,lv:m.lv,coins:num(m.coins),pend:num(m.pend),rate:num(m.rate),cap:num(m.cap),cost:num(m.cost),visits:int(m.visits,0,99)?m.visits:0,seen:Array.isArray(m.seen)?m.seen.filter(x=>int(x,1,1e7)).slice(0,99):[],given:num(m.given),earned:num(m.earned),out:int(m.out,0,9)?m.out:0,niche:num(m.niche),crowd:num(m.crowd),same:num(m.same),all:num(m.all),move:num(m.move),at:Date.now()}};
const store={get(){try{const t=JSON.parse(localStorage.getItem('machi.t')||'null');return t&&int(t.id,1,1e7)&&typeof t.k=='string'&&KEY.test(t.k)?{id:t.id,k:t.k}:null}catch(e){return null}},set(t){try{t?localStorage.setItem('machi.t',JSON.stringify(t)):localStorage.removeItem('machi.t')}catch(e){}},
 wait(){try{const k=localStorage.getItem('machi.w');return k&&KEY.test(k)?k:null}catch(e){return null}},hold(k){try{k?localStorage.setItem('machi.w',k):localStorage.removeItem('machi.w')}catch(e){}}};
const newKey=()=>{const A='0123456789ABCDEFGHJKMNPQRSTVWXYZ',b=crypto.getRandomValues(new Uint8Array(26));let s='';for(const x of b)s+=A[x&31];return s};

export function start(api,GM){
 if(!API||window.top!==window.self)return; // ほかのサイトの枠の中では遊びを出さない(だまして押させる手口をふせぐ)
 const{el,D,A}=api,okA=a=>Object.prototype.hasOwnProperty.call(A,a);let S=null,me=null,tok=store.get(),info={vis:0,join:1,code:0},busy=false,view=null,msg='',lost='',draft=null,other=null,empty=null,live=[],off=false,top=true;
 const btn=(c,t,f,dis)=>{const b=el('button',c,t);b.type='button';if(dis||busy)b.disabled=true;b.onclick=f;return b};
 const bar=(v,m)=>{const b=el('div','bar'),i=el('i');i.style.width=Math.max(0,Math.min(100,m>0?v/m*100:0))+'%';b.append(i);return b};
 const head=(t,back)=>{const r=el('div','row');r.append(el('h2','',t),btn('back','もどる',back||(()=>show(null))));return r};
 const say=()=>{const p=el('p','msg',msg);p.setAttribute('role','status');return p};
 const areaName=id=>A[id]?A[id].name:'';
 const shopOf=id=>S&&S.shops.find(s=>s.id===id),at=(a,i)=>S&&S.shops.find(s=>s.a===a&&s.i===i);
 const free=id=>{const n=api.pop(id),used=S?S.shops.filter(s=>s.a===id&&s.i<n).length:0;return Math.max(0,n-used)};
 const pend=()=>me?Math.min(me.cap,Math.floor(me.pend+me.rate*(Date.now()-me.at)/3600e3)):0;
 const draw=()=>api.panel(),show=v=>{view=v;msg='';top=true;if(!v){other=empty=null;api.unsel()}draw()};
 const setS=s=>{const c=cleanS(s,okA);if(!c)return;S=c;api.setShops(S.shops,tok?tok.id:0)};
 const done=r=>{if(r.me){const m=cleanMe(r.me,okA);if(m)me=m}if(r.s)setS(r.s);if(Array.isArray(r.top)&&S)S.top=cleanS({shops:[],top:r.top},okA).top};
 // 操作を1つ送る。返事が来るまで押せない
 const act=async(body,ok)=>{if(busy||!tok)return null;busy=true;msg='';draw();const r=await call({...body,id:tok.id,k:tok.k});busy=false;
  if(r.ok){done(r);msg=ok?ok(r):''}else{msg=ERR[r.e]||'調子がよくありません。少ししてから、もう一度どうぞ。';if(r.e=='off')off=true}draw();return r};
 // 町の店の一覧と、自分の店のようす。はじめに読めなかったときは、間をあけて読み直す
 let fp=0,fw=0;
 const pull=async()=>{const r=await call(null);if(r.ok){fp=0;off=false;info={vis:num(r.vis),join:r.join?1:0,code:r.code?1:0};setS(r.s)}else if(r.e=='off'){off=true;S=null;api.setShops([],0)}else if(!S&&fp<5)setTimeout(pull,3000*2**fp++);draw()};
 const who=async()=>{if(!tok)return;const t=tok,r=await call({a:'me',id:t.id,k:t.k});if(tok!==t)return;if(r.ok){fw=0;lost='';done(r)}else if(r.e=='auth'||r.e=='ban'){me=null;lost=ERR[r.e]}else if(!me&&fw<5)setTimeout(who,3000*2**fw++);draw()};

 // ---- いまのようすの上に出す札 ----
 GM.card=()=>{if(off||!S)return null;live=[];const c=el('section','gm');
  if(tok&&me){const t=el('div','row');t.append(el('h3','',`${nick(me.na,me.nb)}の${TY[me.type][0]}`),el('span','lv','大きさ '+me.lv));c.append(t);
   if(me.out){c.append(el('p','','しばらく来なかったので、お店を閉めて家をゆずりました。'),btn('go','もう一度お店をひらく',()=>{draft={move:true,area:me.area};show('join')}))}
   else{const p=pend(),v=el('b','',nf(p));live.push(()=>{v.textContent=nf(pend())});const l=el('p','');l.append('たまった売上 ',v,` / ${nf(me.cap)} コイン`);c.append(l,bar(p,me.cap));
    const g=el('div','pair');g.append(btn('go','集金する',()=>act({a:'collect'},r=>`${nf(num(r.got))}コインを集金しました。`)),btn('sb','お店のこと',()=>show('shop')));c.append(g)}}
  else if(tok&&!me){c.append(el('h3','','あなたのお店'),el('p','',lost||'お店のようすを読みこんでいます。'));if(lost){const g=el('div','pair');g.append(btn('sb','引きつぎコードを入れる',()=>{draft=null;show('code')}),btn('sb','はじめからやり直す',()=>{tok=null;lost='';store.set(null);api.setShops(S.shops,0);draw()}));c.append(g)}}
  else{c.append(el('h3','','この町で、お店をひらく'),el('p','','県民になると空いている家に住めて、お店をひらけます。観光客が多いほど売上がたまります。'));
   const g=el('div','pair');g.append(btn('go','県民になる',()=>show('join'),!info.join),btn('sb','みんなの店',()=>show('all')));c.append(g);if(!info.join)c.append(el('p','res',ERR.closed))}
  c.append(el('p','res',`いま${nf(S.shops.length)}軒のお店がひらいています。`));return c};

 // ---- 画面 ----
 const V={
  // 県民になる(閉まった店をひらき直すときも同じ画面)
  join(){const mv=draft&&draft.move;if(!draft||!('type' in draft))draft={na:Math.random()*NA.length|0,nb:Math.random()*NB.length|0,type:Math.random()*TY.length|0,area:draft&&draft.area||api.area()||D.areas.find(a=>a.base).id,house:draft&&draft.house,move:mv,code:''};
   const q=[head(mv?'もう一度お店をひらく':'県民になる')];
   if(!mv){q.push(el('h3','','あだ名'),el('p','nick',nick(draft.na,draft.nb)),btn('sb','別のあだ名にする',()=>{draft.na=Math.random()*NA.length|0;draft.nb=Math.random()*NB.length|0;draw()}));
    q.push(el('h3','','お店の種類'),el('p','res','同じ種類の店が少ないほど、お客が多く来ます。'));const g=el('div','chips');TY.forEach((t,i)=>{const b=btn('',null,()=>{draft.type=i;draw()}),d=el('i','dot');d.style.background=t[1];b.append(d,el('span','',t[0]),el('small','',S.shops.filter(s=>s.t===i).length+'軒'));b.setAttribute('aria-pressed',draft.type===i);g.append(b)});q.push(g)}
   q.push(el('h3','','住む町'));const g2=el('div','chips');for(const a of D.areas){const n=free(a.id);if(!api.pop(a.id))continue;const b=btn('',null,()=>{draft.area=a.id;draft.house=null;draw()},!n);b.append(el('span','',a.name),el('small','',n?`空き家${nf(n)}`:'空きなし'));b.setAttribute('aria-pressed',draft.area===a.id);g2.append(b)}q.push(g2);
   if(draft.house!=null)q.push(el('p','res','えらんだ家に住みます。'));
   if(!mv&&info.code){const i=el('input');i.type='text';i.maxLength=40;i.autocomplete='off';i.placeholder='動画で伝えた合言葉';i.value=draft.code;i.setAttribute('aria-label','合言葉');i.oninput=()=>{draft.code=i.value};q.push(el('h3','','合言葉'),i)}
   q.push(btn('go',mv?'この町でひらく':'この内容で開店する',mv?async()=>{const r=await act({a:'move',area:draft.area,...(draft.house!=null?{house:draft.house}:{})});if(r&&r.ok){draft=null;view='shop';top=true;msg='お店をひらきました。';api.flyHome(me.area,me.house);draw()}}:join,!free(draft.area)),say());
   if(!mv)q.push(el('p','res','名前やメールは集めません。この端末に合言葉を1つ保存します。'),btn('sb','前に遊んだことがある(引きつぎコード)',()=>show('code')));return q},
  // 引きつぎコードを入れる
  code(){const i=el('input');i.type='text';i.maxLength=60;i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.placeholder='例 12-ABCD…';i.setAttribute('aria-label','引きつぎコード');
   return[head('引きつぎコード',()=>show(tok?null:'join')),el('p','','前の端末の「お店のこと」に出ているコードを、そのまま入れてください。'),i,btn('go','このコードで入る',async()=>{const m=/^\s*(\d{1,7})-([0-9A-Z]{20,40})\s*$/.exec(i.value.toUpperCase());if(!m){msg='コードの形がちがいます。';draw();return}
    if(busy)return;busy=true;msg='';draw();const t={id:+m[1],k:m[2]},r=await call({a:'me',id:t.id,k:t.k});busy=false;if(r.ok&&cleanMe(r.me,okA)){tok=t;store.set(t);done(r);api.setShops(S.shops,tok.id);view='shop';top=true;msg='引きつぎました。';api.flyHome(me.area,me.house)}else msg=ERR[r.e]||ERR.net;draw()}),say()]},
  // 自分の店
  shop(){if(!me)return[head('お店のこと'),say()];live=[];const q=[head(`${nick(me.na,me.nb)}の${TY[me.type][0]}`)];
   if(me.out){q.push(el('p','','しばらく来なかったので、お店を閉めて家をゆずりました。'),btn('go','もう一度お店をひらく',()=>{draft={move:true,area:me.area};show('join')}),say());return q}
   q.push(el('p','res',`${areaName(me.area)}　大きさ ${me.lv}`),btn('sb','自分の店を見に行く',()=>api.flyHome(me.area,me.house)));
   const st=el('div','st'),cell=(t,v)=>{const d=el('div'),b=el('b','',v);d.append(b,t);st.append(d);return b};cell('もちがね',nf(me.coins));cell('1時間の売上',nf(me.rate));const pv=cell('たまった売上',nf(pend()));live.push(()=>{pv.textContent=nf(pend())});q.push(st,bar(pend(),me.cap));
   const g=el('div','pair');g.append(btn('go','集金する',()=>act({a:'collect'},r=>`${nf(num(r.got))}コインを集金しました。`)),btn('go',me.lv>=10?'いちばん大きい店です':`店を大きくする(${nf(me.cost)})`,()=>act({a:'up'},()=>'店が大きくなりました。'),me.lv>=10||me.coins+pend()<me.cost));q.push(g,say());
   q.push(el('h3','','お客の入り'),el('p','',`観光客${nf(info.vis)}人で${me.crowd}倍。${TY[me.type][0]}は町に${nf(me.same)}軒で${me.niche}倍です。売上は${nf(me.cap)}コインまでたまります。`));
   q.push(el('h3','',`ほかの店で買い物(今日はあと${me.visits}回)`),el('p','','町でほかの人のお店を押すと買い物できます。自分に5コイン、相手に8コインが入ります。'));
   q.push(...fund(true),...ranks());
   const d=el('details');d.append(el('summary','','お店を変える、引きつぎ、やめる'));
   d.append(el('h3','','店の種類を変える(30コイン)'));const g3=el('div','chips');TY.forEach((t,i)=>{if(i===me.type)return;const b=btn('',null,()=>act({a:'type',type:i},()=>`${t[0]}に変えました。`),me.coins+pend()<30),dd=el('i','dot');dd.style.background=t[1];b.append(dd,el('span','',t[0]),el('small','',S.shops.filter(s=>s.t===i).length+'軒'));g3.append(b)});d.append(g3);
   d.append(el('h3','','引っ越す'),el('p','',me.move>0?'引っ越しは6時間に1回までです。':'町で空いている家を押すと、そこへ引っ越せます。'));
   d.append(el('h3','','引きつぎコード'),el('p','','別の端末で続けるときに入れるコードです。人に見せないでください。'),el('p','code',`${tok.id}-${tok.k}`));
   d.append(el('h3','','やめる'),btn('sb','お店をたたんで県民をやめる',()=>show('bye')));q.push(d);return q},
  bye(){return[head('県民をやめる',()=>show('shop')),el('p','','お店とコインがなくなり、家が空き家に戻ります。元には戻せません。'),btn('go','やめる',async()=>{const r=await act({a:'bye'});if(r&&r.ok){tok=null;me=null;store.set(null);api.setShops(S.shops,0);view=null;msg='';draw()}}),btn('sb','やめない',()=>show('shop')),say()]},
  // ほかの人の店
  other(){const s=other&&shopOf(other);if(!s)return[head('お店'),el('p','','この店は閉まっています。')];const q=[head(`${nick(s.na,s.nb)}の${TY[s.t][0]}`),el('p','res',`${areaName(s.a)}　大きさ ${s.lv}`)];
   if(tok&&me&&!me.out){const did=me.seen.includes(s.id);q.push(btn('go',did?'今日はもう買い物しました':`ここで買い物する(今日はあと${me.visits}回)`,()=>act({a:'visit',to:s.id},()=>'買い物しました。5コインもらいました。'),did||me.visits<1),say())}
   else if(!tok)q.push(el('p','','県民になると、ここで買い物できます。'),btn('go','県民になる',()=>show('join'),!info.join));return q},
  // 空き家
  empty(){const h=empty;if(!h)return null;const q=[head(`県民${nf(h[2])}号の家`),el('p','',`${areaName(h[0])}の家です。この家の県民は、まだ名乗り出ていません。`)];
   if(tok&&me)q.push(btn('go','ここへ引っ越す',async()=>{const r=await act({a:'move',area:h[0],house:h[1]},()=>'引っ越しました。');if(r&&r.ok){view='shop';top=true;api.flyHome(me.area,me.house);draw()}},me.move>0&&!me.out),el('p','res',me.move>0&&!me.out?'引っ越しは6時間に1回までです。':''),say());
   else q.push(btn('go','ここを自分の家にして、お店をひらく',()=>{draft={area:h[0],house:h[1]};show('join')},!info.join));return q},
  // みんなの店
  all(){return[head('みんなの店'),el('p','',`いま${nf(S.shops.length)}軒のお店がひらいています。町でお店を押すと、だれの店か見られます。`),...fund(false),...ranks()]}};
 const fund=can=>{const F=S.fund,q=[el('h3','','みんなの計画')];if(!F.goal){q.push(el('p','',ERR.done));return q}const p=el('p','');p.append(el('b','',FUND[F.i]||'次の計画'),`　${nf(F.have)} / ${nf(F.goal)} コイン`);q.push(p,bar(F.have,F.goal));
  if(can&&me){const g=el('div','chips');for(const n of[10,100,1000])g.append(btn('',`${nf(n)}コイン寄付する`,()=>act({a:'give',n},()=>`${nf(n)}コインを寄付しました。`),me.coins<n));q.push(g)}
  if(F.done.length)q.push(el('p','res','達成した計画: '+F.done.map(i=>FUND[i]||'').filter(Boolean).join('、')));return q};
 const ranks=()=>{const q=[],list=(t,L,u)=>{if(!L.length)return;q.push(el('h3','',t));const ul=el('ul','li');L.forEach(([id,v],i)=>{const s=shopOf(id);if(!s)return;const li=el('li');li.append(el('b','',`${i+1}　${nick(s.na,s.nb)}`),el('span','',`${nf(v)}${u}`));ul.append(li)});q.push(ul)};list('売上の多い店',S.top,'コイン');list('寄付の多い県民',S.don,'コイン');return q};
 const join=async()=>{if(busy)return;busy=true;msg='';draw();const k=store.wait()||newKey();store.hold(k);
  const r=await call({a:'join',na:draft.na,nb:draft.nb,type:draft.type,area:draft.area,k,...(draft.house!=null?{house:draft.house}:{}),...(draft.code?{code:String(draft.code).slice(0,40)}:{})});busy=false;
  if(r.ok&&cleanMe(r.me,okA)){me=cleanMe(r.me,okA);tok={id:me.id,k};store.set(tok);store.hold(null);draft=null;if(r.s)setS(r.s);else api.setShops(S.shops,tok.id);view='shop';top=true;msg='開店おめでとうございます。';api.flyHome(me.area,me.house)}
  else{msg=ERR[r.e]||ERR.net;if(r.e&&r.e!='net'&&r.e!='busy')store.hold(null)}draw()};

 GM.view=()=>{if(!view||off||!S)return null;if(api.day()!=api.LD){view=other=empty=null;return null}const v=V[view]();if(!v)return null;if(top){top=false;requestAnimationFrame(()=>{api.$('body').scrollTop=0})}return v};
 // 町で家を押したとき
 GM.bub=h=>{const[a,i]=api.key(h),s=at(a,i);return s?`${nick(s.na,s.nb)}の${TY[s.t][0]}　大きさ${s.lv}`:null};
 GM.sel=h=>{if(off||!S)return;if(!h){if(view=='other'||view=='empty')show(null);return}const[a,i]=api.key(h),s=at(a,i);
  if(s){if(tok&&s.id===tok.id)show('shop');else{other=s.id;view='other';msg='';top=true;draw()}}else if(view!='join'&&view!='code'&&view!='bye'){empty=api.key(h);view='empty';msg='';top=true;draw()}};
 setInterval(()=>{if(!document.hidden)for(const f of live)try{f()}catch(e){}},5000);
 setInterval(()=>{if(!document.hidden&&!busy)pull()},180000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy){pull();who()}});
 pull().then(who);
}
