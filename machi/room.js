// 長野県首都計画の町: 自分の部屋。お店のコインで家具や家電を買って置く。ほかの人の部屋も見に行ける。
// 値段や「持っているか」「重なっていないか」を決めるのは預かる側(Apps Script)で、ここは画面と形だけ。
// この表が家具のおおもと。預かる側の表(Code.gs の ITEMS)は tools/items.mjs がここから作る。番号は保存されるので、並べかえず、足すときは最後に足す。
// [名前(| は折ってよい所), なかま(0家具 1家電 2長野 3お店の道具 4ラグ 5かべとゆか), 種類(0家具 1ラグ 2かべ 3ゆか), 幅, 奥行き, 値段, 買える店の大きさ, 買える店の種類(-1=どれでも), 持てる数, くらしの点]
//@@IT
export const IT=[
['ざぶとん',0,0,1,1,20,1,-1,4,2],
['ちゃぶ台',0,0,1,1,60,1,-1,2,6],
['こたつ',0,0,2,2,300,2,-1,1,32],
['ベッド',0,0,1,2,200,1,-1,2,20],
['ふとん',0,0,1,2,90,1,-1,2,9],
['ソファ',0,0,2,1,260,2,-1,2,26],
['本だな',0,0,1,1,150,1,-1,3,15],
['たんす',0,0,1,1,120,1,-1,2,12],
['つくえ',0,0,1,1,180,2,-1,1,18],
['テーブル',0,0,2,1,160,1,-1,1,16],
['いす',0,0,1,1,40,1,-1,4,4],
['観葉|植物',0,0,1,1,50,1,-1,4,5],
['テレビ',1,0,1,1,350,2,-1,1,36],
['れいぞうこ',1,0,1,1,400,3,-1,1,42],
['せんたくき',1,0,1,1,380,3,-1,1,40],
['せんぷうき',1,0,1,1,120,1,-1,2,12],
['ストーブ',1,0,1,1,160,1,-1,2,16],
['すいはんき',1,0,1,1,140,2,-1,1,14],
['そうじ|ロボ',1,0,1,1,500,4,-1,1,52],
['でんし|レンジ',1,0,1,1,300,3,-1,1,31],
['パソコン',1,0,1,1,600,5,-1,1,64],
['マッサージ|いす',1,0,1,1,900,6,-1,1,96],
['ラジオ',1,0,1,1,110,1,-1,1,11],
['すいそう',1,0,1,1,450,4,-1,1,47],
['りんごの|木箱',2,0,1,1,45,1,-1,4,5],
['まき|ストーブ',2,0,1,1,700,5,-1,1,75],
['だるま',2,0,1,1,130,1,-1,2,13],
['スキー板',2,0,1,1,240,2,-1,1,24],
['つけもの|だる',2,0,1,1,80,1,-1,2,8],
['松本|てまり',2,0,1,1,150,2,-1,2,15],
['カモシカの|ぬいぐるみ',2,0,1,1,90,1,-1,2,9],
['ライチョウの|ぬいぐるみ',2,0,1,1,90,1,-1,2,9],
['雪だるま',2,0,1,1,70,1,-1,2,7],
['いろり',2,0,2,2,1200,6,-1,1,130],
['ひのき|風呂',2,0,2,2,2500,8,-1,1,280],
['天体|望遠鏡',2,0,1,1,800,5,-1,1,85],
['ピアノ',0,0,2,1,2000,7,-1,1,220],
['そば|打ち台',3,0,2,1,250,2,0,1,30],
['おやきの|焼き台',3,0,1,1,250,2,1,1,30],
['りんごの|山',3,0,1,1,250,2,2,1,30],
['まんじゅうの|せいろ',3,0,1,1,250,2,3,1,30],
['みそだる',3,0,1,1,250,2,4,1,30],
['ワインだな',3,0,1,1,250,2,5,1,30],
['わさびの|水場',3,0,1,1,250,2,6,1,30],
['五平もちの|炉',3,0,1,1,250,2,7,1,30],
['まるい|ラグ',4,1,2,2,80,1,-1,2,8],
['しましま|ラグ',4,1,3,2,120,2,-1,1,12],
['たたみ',4,1,2,1,30,1,-1,12,3],
['みずいろの|かべ',5,2,0,0,200,1,-1,1,10],
['さくら色の|かべ',5,2,0,0,200,1,-1,1,10],
['丸太の|かべ',5,2,0,0,400,3,-1,1,20],
['しっくいと|はりのかべ',5,2,0,0,600,4,-1,1,30],
['星空の|かべ',5,2,0,0,1000,6,-1,1,50],
['たたみの|ゆか',5,3,0,0,300,2,-1,1,15],
['タイルの|ゆか',5,3,0,0,300,2,-1,1,15],
['ふかふかの|じゅうたん',5,3,0,0,500,4,-1,1,25]
];
//@@/IT

// ---- 家具の形 ----
// 1マス=1。マスの真ん中を原点に、+z を正面にして作る(壁ぎわに置く物は、うしろ(-z)に寄せてある)。m=形、p=動く部品、a=全体の動き
const PI=Math.PI;
export function models(T,Kit){
 const W='#ffffff',OAK='#d9a768',WD='#c98d55',WD2='#b9793f',DK='#8f6038',DD='#5d4029',RED='#e5533d',ORG='#f08a3c',YEL='#ffd93b',GRN='#5fb350',GR2='#4c9f48',BLU='#6fa8dc',PNK='#f6c6d0',IRON='#3b3f47',SIL='#c9ccd2',ST='#9b968b',WH='#f4f7f8',INK='#1d2430';
 const sp=(k,r,c,x,y,z,o={})=>k.add(new T.SphereGeometry(1,o.a||14,o.b||10),c,x,y,z,{...o,sx:r*(o.sx||1),sy:r*(o.sy||1),sz:r*(o.sz||1)});
 const dome=(k,r,c,x,y,z,o={})=>k.add(new T.SphereGeometry(1,o.a||16,o.b||6,0,PI*2,0,PI/2),c,x,y,z,{...o,sx:r*(o.sx||1),sy:r*(o.sy||1),sz:r*(o.sz||1)});
 const ring=(k,r,t,c,x,y,z,o={})=>k.add(new T.TorusGeometry(r,t,o.a||6,o.b||22),c,x,y,z,{rx:PI/2,...o}); // 横にねた輪
 const disc=(k,r,h,c,x,y,z,o={})=>k.add(new T.CylinderGeometry(r,r,h,o.seg||14),c,x,y,z,{rx:PI/2,...o}); // 正面を向いた円ばん(y は中心)
 const rod=(k,r,h,c,x,y,z,o={})=>k.add(new T.CylinderGeometry(r,o.r2||r,h,o.seg||6),c,x,y,z,o); // 細い棒(y は中心)
 const apple=(k,x,y,z,c=RED,r=.085)=>{sp(k,r,c,x,y,z,{sy:.9,a:10,b:8});k.cyl(.008,.008,.04,DD,x,y+r*.75,z,{seg:5})};
 const kettle=(k,x,y,z,c='#e8b84a',s=1)=>{sp(k,.13*s,c,x,y+.1*s,z,{sy:.78});k.cyl(.05*s,.05*s,.02*s,c,x,y+.19*s,z,{seg:10});sp(k,.02*s,DD,x,y+.22*s,z,{a:8,b:6});rod(k,.018*s,.13*s,c,x+.14*s,y+.12*s,z,{rz:-.9,r2:.03*s,seg:8});k.add(new T.TorusGeometry(.09*s,.012*s,5,14,PI),DD,x,y+.19*s,z)};
 const m=[],p={},a={};

 // ---- 家具 ----
 m[0]=k=>{k.rb(.66,.13,.66,'#d8432e',0,0,0,.06);sp(k,.04,YEL,0,.13,0,{sy:.5});for(const i of[-1,1])for(const j of[-1,1])sp(k,.035,YEL,i*.31,.06,j*.31)};
 m[1]=k=>{k.cyl(.44,.44,.06,WD2,0,.26,0,{seg:28});for(const i of[-1,1])for(const j of[-1,1])k.cyl(.04,.03,.26,DD,i*.24,0,j*.24,{seg:8});
  k.cyl(.045,.038,.075,'#8fbf8a',-.14,.32,.06,{seg:12}).cyl(.036,.036,.006,'#c7d98b',-.14,.39,.06,{seg:12});sp(k,.055,ORG,.14,.366,-.05,{sy:.85});sp(k,.014,GR2,.14,.412,-.05,{a:6,b:5})};
 m[2]=k=>{k.rb(1.72,.34,1.72,'#e2604c',0,0,0,.15);for(let i=0;i<8;i++){const t=i*PI/4+.4;sp(k,.06,'#fbe3d6',Math.cos(t)*.74,.338,Math.sin(t)*.74,{sy:.2,a:8,b:6})}
  k.rb(1.18,.07,1.18,WD,0,.36,0,.03).cyl(.17,.13,.07,'#c9a25f',0,.43,0,{seg:14});sp(k,.06,ORG,-.05,.52,.04,{sy:.85});sp(k,.06,ORG,.07,.52,-.02,{sy:.85});sp(k,.06,ORG,.01,.59,.02,{sy:.85});sp(k,.016,GR2,.01,.64,.02,{a:6,b:5});sp(k,.058,ORG,.36,.48,.3,{sy:.85});
  k.cyl(.045,.038,.075,'#7fb7e6',-.36,.43,-.28,{seg:12})};
 m[3]=k=>{k.rb(.88,.22,1.88,WD,0,0,0,.04).rb(.88,.62,.09,WD2,0,0,-.9,.035).rb(.88,.34,.07,WD2,0,0,.91,.03);
  k.rb(.8,.16,1.74,'#fffaf0',0,.2,0,.06).rb(.84,.12,1.12,'#7fb7e6',0,.3,.3,.055).rb(.84,.05,.2,'#d6ecfb',0,.37,-.27,.02).rb(.5,.11,.32,W,0,.35,-.62,.05)};
 m[4]=k=>{k.rb(.84,.09,1.84,'#fffaf0',0,0,0,.04).rb(.88,.11,1.16,'#f3a9b8',0,.07,.3,.05).rb(.88,.045,.2,'#fde3e8',0,.14,-.29,.02).rb(.44,.1,.27,W,0,.08,-.66,.045);
  for(let i=0;i<6;i++)sp(k,.05,'#fff2f5',-.26+(i%3)*.26,.18,.02+(i/3|0)*.42+(i%2)*.18,{sy:.2,a:8,b:6})};
 m[5]=k=>{for(const i of[-1,1])for(const j of[-1,1])k.cyl(.04,.03,.09,DD,i*.78,0,j*.3,{seg:8});
  k.rb(1.8,.26,.78,BLU,0,.08,.02,.08).rb(1.8,.52,.22,BLU,0,.26,-.28,.09);for(const s of[-1,1]){k.rb(.2,.34,.78,'#5b94c8',s*.82,.2,.02,.08);k.rb(.68,.12,.5,'#8fc0ee',s*.36,.32,.1,.05)}
  k.rb(.3,.3,.1,YEL,-.5,.45,-.1,.045,{rx:-.25,rz:.18})};
 m[6]=k=>{const z=-.28,C=[RED,'#3f97d8',YEL,GRN,'#9b6bc4',ORG,'#27b9a0','#ec5a9c'];k.box(.84,1.5,.03,'#7a5636',0,0,z-.185).box(.84,.07,.4,WD2,0,0,z).rb(.88,.05,.43,WD2,0,1.48,z,.02);for(const s of[-1,1])k.box(.04,1.5,.4,WD2,s*.4,0,z);
  for(let s=0;s<4;s++){const y=.07+s*.355;if(s)k.box(.78,.03,.38,WD,0,y-.03,z);let x=-.37;for(let i=0;x<.26;i++){const w=.05+.03*((i*7+s*3)%3),h=.2+.04*((i*5+s)%3);if(s==2&&i==3){k.cyl(.05,.04,.09,W,x+.1,y,z+.04,{seg:10});sp(k,.07,GRN,x+.1,y+.15,z+.04,{a:8,b:6});x+=.21;continue}k.box(w,h,.26,C[(i*3+s*5)%8],x+w/2,y,z+.05);x+=w+.008}}
  k.cyl(.05,.06,.03,DD,.2,1.53,z,{seg:10});sp(k,.09,'#6fa8dc',.2,1.65,z);sp(k,.05,GRN,.23,1.68,z+.055,{sz:.5,a:8,b:6})};
 m[7]=k=>{const z=-.2;k.rb(.86,.92,.5,WD,0,0,z,.04);for(let i=0;i<3;i++){k.rb(.74,.23,.03,'#e3b981',0,.07+i*.28,z+.25,.02);for(const s of[-1,1])sp(k,.028,'#e8b84a',s*.2,.185+i*.28,z+.275,{a:8,b:6})}
  k.cyl(.075,.06,.1,'#7fb7e6',.22,.92,z,{seg:12});sp(k,.07,GRN,.22,1.06,z);sp(k,.045,'#ff6f91',.26,1.12,z+.02);sp(k,.04,YEL,.17,1.11,z-.03);
  k.rb(.2,.16,.07,W,-.2,.92,z,.02);disc(k,.058,.012,INK,-.2,1.0,z+.036);disc(k,.048,.014,'#fff6e3',-.2,1.0,z+.037);k.box(.008,.04,.004,INK,-.2,1.0,z+.046).box(.03,.008,.004,INK,-.185,.996,z+.046)};
 m[8]=k=>{const z=-.2;k.rb(.9,.06,.52,WD,0,.56,z,.02);for(const i of[-1,1])for(const j of[-1,1])k.box(.05,.56,.05,DD,i*.4,0,z+j*.21);k.rb(.32,.14,.46,'#e3b981',.24,.42,z,.02);sp(k,.025,'#e8b84a',.24,.49,z+.24,{a:8,b:6});
  k.cyl(.07,.08,.025,'#3f97d8',-.28,.62,z-.1,{seg:12});rod(k,.012,.3,'#3f97d8',-.25,.78,z-.1,{rz:-.2});k.add(new T.ConeGeometry(.09,.1,12,1,true),'#3f97d8',-.19,.93,z-.06,{rz:-.5});sp(k,.035,'#fff2a8',-.17,.9,z-.055,{a:8,b:6});
  k.rb(.26,.014,.19,W,.02,.62,z+.06,.006,{ry:.15}).box(.006,.016,.19,RED,.02,.62,z+.06,{ry:.15}).cyl(.04,.04,.09,'#e58a5a',.32,.62,z-.12,{seg:10});rod(k,.008,.12,YEL,.33,.75,z-.12,{rz:-.2});rod(k,.008,.12,RED,.31,.75,z-.11,{rz:.25});
  k.cyl(.17,.17,.05,RED,0,.32,.26,{seg:16});for(let i=0;i<3;i++)k.cyl(.02,.02,.32,DD,Math.cos(i*2.09)*.1,0,.26+Math.sin(i*2.09)*.1,{seg:6})};
 m[9]=k=>{k.rb(1.72,.07,.82,OAK,0,.58,0,.03);for(const i of[-1,1])for(const j of[-1,1])k.rb(.08,.58,.08,WD2,i*.76,0,j*.31,.02);
  k.rb(.5,.012,.84,PNK,0,.65,0,.005).cyl(.06,.045,.14,W,0,.66,0,{seg:12});for(let i=0;i<3;i++){rod(k,.006,.14,GR2,(i-1)*.04,.86,0,{rz:(1-i)*.25});sp(k,.045,[RED,YEL,'#ff8fb1'][i],(i-1)*.075,.94,0,{a:8,b:6})}
  for(const s of[-1,1]){k.cyl(.12,.09,.02,W,s*.5,.65,.05,{seg:16});sp(k,.05,s>0?'#f1dcae':RED,s*.5,.7,.05,{sy:.6,a:10,b:6})}};
 m[10]=k=>{for(const i of[-1,1])for(const j of[-1,1])k.box(.05,j<0?.86:.38,.05,WD2,i*.19,0,j*.19);k.rb(.46,.06,.46,OAK,0,.36,0,.025).rb(.38,.045,.38,ORG,0,.415,.01,.02).rb(.43,.14,.04,OAK,0,.68,-.19,.015).rb(.43,.08,.04,OAK,0,.52,-.19,.015)};
 m[11]=k=>{k.cyl(.21,.15,.28,'#e58a5a',0,0,0,{seg:14}).cyl(.225,.225,.04,'#d97848',0,.26,0,{seg:14}).cyl(.19,.19,.01,'#6b4a30',0,.295,0,{seg:14}).cyl(.03,.04,.42,DK,0,.3,0,{seg:6});
  for(let i=0;i<7;i++){const t=i*.9,r=i<4?.2:.1,y=i<4?.62+.05*(i%2):.88+.05*(i%2);k.add(new T.SphereGeometry(1,10,8),[GRN,'#74c35a',GR2][i%3],Math.cos(t)*r,y,Math.sin(t)*r,{sx:.18,sy:.06,sz:.11,ry:-t,rz:.5})}k.puff(.13,GRN,0,.8,0)};

 // ---- 家電 ----
 m[12]=k=>{const z=-.24;k.rb(.9,.3,.4,DK,0,0,z,.03);for(const s of[-1,1]){k.rb(.38,.2,.02,WD,s*.21,.05,z+.2,.01);sp(k,.02,'#e8b84a',s*.06,.15,z+.215,{a:8,b:6})}
  k.rb(.82,.52,.06,'#2b303a',0,.36,z,.02).box(.74,.44,.012,'#8fd3f0',0,.4,z+.028).box(.2,.06,.2,'#2b303a',0,.3,z);
  k.add(new T.CylinderGeometry(.001,.2,.24,3),GRN,-.12,.52,z+.036,{sz:.02}).add(new T.CylinderGeometry(.001,.15,.18,3),'#8fd39a',.14,.49,z+.037,{sz:.02}).add(new T.CylinderGeometry(.001,.07,.08,3),W,-.12,.6,z+.038,{sz:.02});disc(k,.06,.008,YEL,.22,.72,z+.036)};
 m[13]=k=>{const z=-.1;k.rb(.72,1.5,.68,WH,0,0,z,.06).box(.7,.014,.02,SIL,0,.94,z+.335).rb(.035,.3,.035,SIL,-.27,1.04,z+.35,.012).rb(.035,.3,.035,SIL,-.27,.52,z+.35,.012);
  sp(k,.05,RED,.16,1.25,z+.345,{sz:.3,a:10,b:8});sp(k,.045,YEL,.05,1.12,z+.345,{sz:.3,a:10,b:8});k.rb(.16,.12,.012,'#fff2a8',.14,.66,z+.342,.005,{rz:.1})};
 m[14]=k=>{const z=-.06;k.rb(.76,.92,.72,WH,0,0,z,.06).add(new T.TorusGeometry(.21,.04,8,24),SIL,0,.44,z+.36);disc(k,.19,.03,'#8fcff0',0,.44,z+.355,{seg:24});
  sp(k,.07,W,-.05,.4,z+.372,{sz:.25,a:10,b:8});sp(k,.05,PNK,.07,.47,z+.372,{sz:.25,a:10,b:8});
  k.box(.56,.1,.014,'#59616f',0,.76,z+.355);disc(k,.035,.03,W,.2,.81,z+.365,{seg:12});sp(k,.014,'#6fdc55',-.2,.81,z+.364,{a:6,b:5});sp(k,.014,ORG,-.14,.81,z+.364,{a:6,b:5})};
 m[15]=k=>{k.cyl(.22,.24,.05,WH,0,0,0,{seg:18}).cyl(.03,.03,.58,SIL,0,.05,-.02,{seg:8});sp(k,.1,WH,0,.72,-.05,{sz:1.1});
  for(const z of[0,.12])k.add(new T.TorusGeometry(.27,.012,5,28),SIL,0,.72,z);for(let i=0;i<8;i++){const t=i*PI/4;rod(k,.006,.27,SIL,Math.cos(t)*.135,.72+Math.sin(t)*.135,.13,{rz:t+PI/2,seg:4})}
  sp(k,.03,'#6fdc55',.1,.05,.12,{a:6,b:5,sy:.5})};
 p[15]={at:[0,.72,.06],make:k=>{sp(k,.045,'#3f97d8',0,0,0);for(let i=0;i<3;i++){const t=i*2.094;k.add(new T.SphereGeometry(1,10,6),'#7fd3ee',Math.cos(t)*.13,Math.sin(t)*.13,0,{sx:.12,sy:.06,sz:.012,rz:t})}},anim:(q,t)=>{q.rotation.z=-t*9}};
 m[16]=k=>{k.cyl(.3,.3,.05,'#59616f',0,0,0,{seg:18}).cyl(.23,.26,.5,WH,0,.05,0,{seg:18}).cyl(.236,.246,.17,'#ff9a4a',0,.2,0,{seg:18});for(let i=0;i<10;i++){const t=i*PI/5;k.box(.014,.19,.014,'#59616f',Math.cos(t)*.246,.19,Math.sin(t)*.246)}
  k.cyl(.21,.23,.03,'#59616f',0,.55,0,{seg:18});kettle(k,0,.58,0)};
 m[17]=k=>{const z=-.18;k.rb(.66,.46,.48,OAK,0,0,z,.03).rb(.56,.16,.02,'#e3b981',0,.06,z+.24,.01).rb(.56,.16,.02,'#e3b981',0,.25,z+.24,.01);
  sp(k,.2,'#fffaf0',0,.6,z,{sy:.78});ring(k,.19,.012,SIL,0,.63,z);k.rb(.16,.09,.03,'#59616f',0,.52,z+.185,.01);sp(k,.018,ORG,.04,.565,z+.2,{a:6,b:5});k.rb(.1,.03,.06,SIL,0,.75,z,.012).rb(.05,.012,.2,'#fff6e3',.27,.47,z+.05,.005,{ry:.4})};
 m[18]=k=>{k.cyl(.27,.27,.09,'#3b424e',0,.015,0,{seg:26}).cyl(.21,.21,.014,'#6b7280',0,.105,0,{seg:26}).cyl(.05,.05,.014,'#6fdc55',0,.118,0,{seg:12});for(const s of[-1,1]){sp(k,.035,W,s*.09,.075,.245,{sz:.4,a:8,b:6});sp(k,.016,INK,s*.09,.075,.257,{sz:.4,a:6,b:5})}};
 a[18]=(o,t)=>{const u=t*.9+o.ph;o.m.position.x=o.bx+Math.cos(u)*.13;o.m.position.z=o.bz+Math.sin(u)*.13;o.m.rotation.y=-u}; // 小さく輪をえがいて動く
 m[19]=k=>{const z=-.18;for(const i of[-1,1])for(const j of[-1,1])k.box(.03,.5,.03,SIL,i*.33,0,z+j*.2);k.box(.7,.02,.44,SIL,0,.18,z).box(.7,.02,.44,SIL,0,.48,z);
  k.rb(.64,.36,.42,WH,0,.5,z,.03).rb(.4,.24,.014,'#2b303a',-.08,.56,z+.21,.01).rb(.025,.24,.03,SIL,.15,.56,z+.225,.01);for(let i=0;i<3;i++)sp(k,.018,[ORG,'#6fdc55','#59616f'][i],.25,.62+i*.07,z+.215,{a:6,b:5});
  k.cyl(.15,.12,.12,'#e58a5a',-.12,.2,z,{seg:14}).cyl(.16,.16,.02,'#d97848',-.12,.32,z,{seg:14});sp(k,.025,DD,-.12,.35,z,{a:6,b:5});k.rb(.2,.1,.2,YEL,.2,.2,z,.03)};
 m[20]=k=>{const z=-.2;k.rb(.92,.05,.54,W,0,.54,z,.02);for(const s of[-1,1])k.rb(.04,.54,.5,'#e8e8e8',s*.42,0,z,.015);
  k.rb(.52,.34,.035,'#2b303a',0,.7,z-.14,.015).box(.46,.28,.01,'#7fd3ee',0,.73,z-.125).box(.06,.1,.05,'#2b303a',0,.6,z-.15).rb(.2,.015,.12,'#2b303a',0,.59,z-.14,.006);
  k.box(.2,.12,.004,W,-.08,.8,z-.118).box(.16,.02,.004,'#3f97d8',-.08,.88,z-.116);disc(k,.04,.006,YEL,.13,.82,z-.118);
  k.rb(.36,.02,.13,'#e8e8e8',-.05,.59,z+.09,.008);sp(k,.03,W,.22,.6,z+.1,{sy:.5,sz:1.4,a:8,b:6});k.rb(.17,.38,.4,'#3b424e',.29,0,z,.02);sp(k,.014,'#6fdc55',.29,.32,z+.205,{a:6,b:5});
  k.cyl(.04,.035,.08,RED,-.34,.59,z+.02,{seg:10})};
 m[21]=k=>{const c='#5d4029',c2='#7a5636';k.rb(.7,.1,.7,'#3b2a20',0,0,0,.03).rb(.62,.26,.6,c,0,.1,.04,.1).rb(.6,.86,.24,c,0,.28,-.3,.1,{rx:-.18}).rb(.36,.17,.1,c2,0,.98,-.31,.05,{rx:-.18});
  for(const s of[-1,1]){k.rb(.17,.3,.62,'#4a3322',s*.36,.26,.04,.07);k.rb(.2,.22,.3,c,s*.14,.04,.335,.08,{rx:.25})}k.rb(.07,.03,.14,W,.36,.565,.12,.01);sp(k,.014,RED,.36,.6,.15,{a:6,b:5})};
 a[21]=(o,t)=>{o.m.position.y=.004*Math.sin(t*30)}; // ぶるぶるふるえる
 m[22]=k=>{k.rb(.54,.4,.44,OAK,0,0,0,.03).rb(.44,.1,.02,'#e3b981',0,.16,.22,.01);sp(k,.02,'#e8b84a',0,.21,.24,{a:6,b:5});
  k.rb(.44,.26,.17,RED,0,.4,0,.05);disc(k,.085,.012,'#fff6e3',-.09,.53,.088,{seg:16});disc(k,.03,.03,'#fff6e3',.12,.58,.09,{seg:10});disc(k,.022,.03,IRON,.12,.49,.09,{seg:10});rod(k,.006,.36,SIL,.14,.8,-.04,{rz:-.35,seg:5});sp(k,.014,SIL,.2,.97,-.04,{a:6,b:5})};
 m[23]=k=>{const z=-.18;k.rb(.86,.44,.44,DK,0,0,z,.03).rb(.8,.44,.38,'#a9def5',0,.45,z,.02).rb(.82,.035,.4,'#2b303a',0,.44,z,.01).rb(.82,.04,.4,'#2b303a',0,.87,z,.012);
  k.box(.76,.05,.34,'#f1dcae',0,.475,z);for(let i=0;i<4;i++)rod(k,.012,.16+.05*(i%2),['#3fa35a',GRN][i%2],-.28+i*.07,.6,z+.196,{rz:(i%2?-1:1)*.15,r2:.02,seg:5});sp(k,.05,ST,.24,.55,z+.18,{sy:.7});sp(k,.035,'#b5b0a4',.16,.53,z+.185,{sy:.7})};
 p[23]={at:[0,.7,.025],make:k=>{for(const[x,y,c,s]of[[-.12,.04,ORG,1],[.14,-.06,'#ff6f91',.8]]){sp(k,.055*s,c,x,y,0,{sy:.6,sz:.3});k.add(new T.ConeGeometry(.04*s,.06*s,4),c,x-.07*s,y,0,{rz:-PI/2,sz:.3});sp(k,.01,INK,x+.03*s,y+.01,.014,{a:6,b:5})}},anim:(q,t)=>{q.position.x=Math.sin(t*.8)*.1;q.position.y=.7+Math.sin(t*1.7)*.02}};

 // ---- 長野の物 ----
 m[24]=k=>{k.rb(.64,.34,.46,'#dcb27c',0,0,0,.02);for(let i=0;i<3;i++)k.box(.66,.02,.48,'#b98652',0,.06+i*.1,0);for(const s of[-1,1])k.box(.04,.36,.48,'#b98652',s*.3,0,0);
  [[-.18,.38,-.08],[0,.38,-.1],[.18,.38,-.07],[-.1,.38,.09],[.1,.38,.1],[-.02,.47,0],[.14,.46,-.02,'#ffd24a'],[-.16,.46,.02,'#9ccc65']].forEach(q=>apple(k,q[0],q[1],q[2],q[3]||RED))};
 m[25]=k=>{for(const i of[-1,1])for(const j of[-1,1])k.cyl(.03,.04,.14,IRON,i*.22,0,j*.18-.05,{seg:6});k.rb(.6,.46,.5,IRON,0,.13,-.05,.05).rb(.66,.04,.56,'#2b2b2e',0,.58,-.05,.015);
  k.rb(.36,.26,.02,'#ffa23f',0,.24,.2,.02).box(.02,.27,.024,IRON,0,.235,.2).box(.37,.02,.024,IRON,0,.36,.2);sp(k,.025,'#e8b84a',.22,.37,.215,{a:6,b:5});
  k.cyl(.075,.075,1.45,IRON,.14,.62,-.18,{seg:10});for(const y of[.8,1.4,2.0])k.cyl(.09,.09,.04,'#2b2b2e',.14,y,-.18,{seg:10});kettle(k,-.12,.62,0,IRON,.75);
  for(let i=0;i<3;i++)rod(k,.045,.26,['#c98f55','#b1743f',OAK][i],.3+(i==2?0:(i-.5)*.1),i==2?.125:.045,.36,{rz:PI/2,seg:7})};
 m[26]=k=>{const G='#e8b84a';sp(k,.3,RED,0,.33,0,{sy:1.1,a:20,b:14});sp(k,.2,'#fff1dc',0,.42,.175,{sy:.85,sz:.7,a:16,b:10});
  for(const s of[-1,1]){sp(k,.05,W,s*.08,.43,.3,{sz:.4,a:10,b:8});sp(k,.024,INK,s*.075,.425,.318,{sz:.4,a:8,b:6});k.add(new T.TorusGeometry(.06,.014,4,10,PI*.8),INK,s*.085,.47,.292,{rz:s>0?.1:.53});k.add(new T.TorusGeometry(.045,.012,4,8,PI*.7),INK,s*.05,.36,.302,{rz:s>0?PI+.35:PI+.85});
   sp(k,.06,G,s*.13,.22,.25,{sx:.32,sz:.2,ry:s*.48,rx:.31,rz:-s*.5,a:8,b:6})}
  sp(k,.018,'#c4574a',0,.372,.312,{sx:1.8,sy:.6,a:8,b:6});sp(k,.06,G,0,.19,.272,{sx:.75,sz:.2,rx:.4,a:10,b:8})};
 m[27]=k=>{k.rb(.6,.07,.36,DK,0,0,0,.02).rb(.6,.5,.05,DK,0,.05,-.16,.02);
  for(const x of[-.2,-.08]){k.rb(.09,1.42,.024,'#3f97d8',x,.07,-.08,.01,{rx:-.09}).rb(.09,.2,.024,'#3f97d8',x,1.42,-.19,.01,{rx:-.55}).box(.094,.1,.03,YEL,x,.62,-.075,{rx:-.09})}
  for(const x of[.1,.2]){rod(k,.012,1.15,SIL,x,.65,-.09,{rx:-.1});rod(k,.02,.14,INK,x,1.2,-.15,{rx:-.1});rod(k,.05,.01,INK,x,.18,-.045,{rx:-.1,seg:10})}
  dome(k,.09,RED,.2,1.27,-.16,{sy:1.1});ring(k,.085,.022,W,.2,1.27,-.16,{b:14});sp(k,.035,W,.2,1.39,-.16,{a:8,b:6})};
 m[28]=k=>{k.cyl(.3,.25,.5,'#c98f55',0,0,0,{seg:18});ring(k,.262,.016,DD,0,.12,0);ring(k,.29,.016,DD,0,.38,0);k.cyl(.27,.27,.04,'#e3b981',0,.5,0,{seg:18});
  sp(k,.15,ST,0,.6,0,{sy:.7,a:12,b:8});for(let i=0;i<5;i++){const t=i*1.3;sp(k,.07,[GRN,GR2][i%2],Math.cos(t)*.24,.52,Math.sin(t)*.24,{sy:.35,a:8,b:6})}};
 m[29]=k=>{k.rb(.5,.08,.5,'#3b2a20',0,0,0,.025).rb(.34,.09,.34,'#8e5bb5',0,.08,0,.045);sp(k,.21,'#fff3dc',0,.37,0,{a:20,b:14});
  const C=[RED,YEL,'#3f97d8',GRN,'#ec5a9c','#9b6bc4'];for(let i=0;i<6;i++)k.add(new T.TorusGeometry(.212,.013,4,28),C[i],0,.37,0,{ry:i*PI/6});ring(k,.213,.02,'#e8b84a',0,.37,0,{b:28});for(const s of[-1,1])sp(k,.04,'#e8b84a',0,.37+s*.21,0,{sy:.4,a:8,b:6})};
 m[30]=k=>{const c='#85705f',c2='#6b594b';for(const i of[-1,1])for(const j of[-1,1])k.cyl(.05,.045,.14,c2,i*.1,0,j*.11-.02,{seg:8});
  sp(k,.2,c,0,.27,-.03,{sz:1.25,sy:.9});sp(k,.1,'#efe6da',0,.33,.17,{sy:.9});sp(k,.15,c,0,.5,.16,{sy:.95});sp(k,.075,'#e6d9c8',0,.46,.285,{sy:.8});sp(k,.03,'#3b2a20',0,.485,.35,{a:8,b:6,sy:.7});
  for(const s of[-1,1]){sp(k,.022,INK,s*.07,.54,.275,{a:8,b:6});sp(k,.05,c2,s*.14,.6,.1,{sx:.5,sy:1.1,sz:.8,a:8,b:6});k.add(new T.ConeGeometry(.022,.13,6),'#3b2a20',s*.06,.68,.1,{rx:-.5})}sp(k,.05,'#efe6da',0,.3,-.27,{a:8,b:6})};
 m[31]=k=>{sp(k,.22,W,0,.25,-.02,{sz:1.15,sy:.95,a:16,b:12});sp(k,.12,W,0,.47,.12,{a:14,b:10});k.add(new T.ConeGeometry(.03,.07,6),IRON,0,.46,.245,{rx:PI/2});
  for(const s of[-1,1]){sp(k,.018,INK,s*.055,.5,.215,{a:6,b:5});sp(k,.03,RED,s*.055,.535,.2,{sy:.45,sz:.6,a:8,b:6});sp(k,.06,'#f3d9b8',s*.08,.03,.06,{sy:.5,sz:1.3,a:8,b:6});sp(k,.11,'#f0ece4',s*.19,.27,-.04,{sx:.35,sy:.8,sz:1.2,a:10,b:8})}
  k.add(new T.ConeGeometry(.08,.16,8),W,0,.3,-.3,{rx:-1.9}).add(new T.ConeGeometry(.045,.06,8),IRON,0,.345,-.395,{rx:-1.9})};
 m[32]=k=>{sp(k,.25,W,0,.23,0,{sy:.95,a:18,b:12});sp(k,.18,W,0,.58,0,{a:16,b:12});k.add(new T.ConeGeometry(.03,.14,8),ORG,0,.58,.22,{rx:PI/2});
  for(const s of[-1,1]){sp(k,.022,INK,s*.065,.64,.16,{a:6,b:5});rod(k,.012,.3,DK,s*.31,.4,0,{rz:s*-1.0,seg:5})}for(const y of[.14,.25,.36])sp(k,.022,INK,0,y,Math.sqrt(Math.max(0,.0625-(y-.23)**2))*.99,{a:6,b:5});
  k.cyl(.1,.12,.13,'#3f97d8',0,.73,0,{seg:14}).cyl(.15,.15,.02,'#3f97d8',0,.725,0,{seg:14});ring(k,.14,.04,RED,0,.44,0,{b:16});k.rb(.07,.18,.03,RED,.1,.3,.17,.012,{rz:.15})};
 m[33]=k=>{k.rb(1.6,.16,1.6,DK,0,0,0,.03).box(1.2,.02,1.2,'#d8d2c4',0,.15,0);for(let i=0;i<4;i++){const t=i*PI/2;k.rb(1.62,.05,.2,WD2,Math.sin(t)*.7,.15,Math.cos(t)*.7,.015,{ry:t})}
  for(let i=0;i<6;i++){const t=i*1.05;sp(k,.07,'#2b2b2e',Math.cos(t)*.12,.2,Math.sin(t)*.12,{sy:.7,a:7,b:5})}for(let i=0;i<4;i++){const t=i*1.57+.5;sp(k,.05,'#ff7a2e',Math.cos(t)*.07,.24,Math.sin(t)*.07,{a:7,b:5})}
  k.rb(.1,1.75,.1,DD,-.72,.16,-.72,.02).rb(1.1,.08,.08,DD,-.36,1.8,-.36,.02,{ry:-PI/4});rod(k,.018,1.0,'#2b2b2e',0,1.32,0);k.rb(.32,.09,.03,WD,0,1.02,0,.01,{rz:.25});kettle(k,0,.56,0,'#2b2b2e',1.15);
  for(let i=0;i<4;i++){const t=i*PI/2+PI/4,x=Math.cos(t)*.36,z=Math.sin(t)*.36;rod(k,.008,.5,'#e8d9a0',x,.38,z,{ry:-t,rz:.35,seg:5});k.add(new T.SphereGeometry(1,10,6),'#d9b98a',x*.93,.45,z*.93,{sx:.045,sy:.15,sz:.03,ry:-t,rz:.35})}};
 m[34]=k=>{const z=-.12;k.rb(1.8,.62,1.36,'#e3b981',0,0,z,.05).box(1.56,.03,1.12,'#9fe0ea',0,.6,z);for(const s of[-1,1]){k.rb(1.84,.07,.14,'#dba66b',0,.61,z+s*.62,.02);k.rb(.14,.07,1.36,'#dba66b',s*.85,.61,z,.02)}
  for(let i=0;i<7;i++)k.box(.012,.6,.012,WD,-.78+i*.26,.02,z+.682);
  k.cyl(.15,.13,.16,'#f0cd8a',-.55,0,.76,{seg:14});ring(k,.142,.012,'#b98652',-.55,.1,.76,{b:18});k.rb(.3,.05,.22,'#e3b981',.5,.17,.78,.015);for(const s of[-1,1])k.rb(.04,.17,.2,'#dba66b',.5+s*.11,0,.78,.012);
  k.cyl(.035,.035,1.0,'#a9b85a',-.55,0,-.9,{seg:8});rod(k,.04,.44,'#b9c46a',-.55,.95,-.74,{rx:-1.25,seg:8});k.box(.03,.27,.03,'#d5f3f6',-.55,.62,-.55)};
 p[34]={at:[.42,.66,-.12],make:k=>{sp(k,.09,YEL,0,0,-.07,{sy:.8,sz:1.2});sp(k,.06,YEL,0,.11,0);k.add(new T.ConeGeometry(.025,.05,6),ORG,0,.105,.07,{rx:PI/2});for(const s of[-1,1])sp(k,.012,INK,s*.03,.13,.05,{a:6,b:5})},anim:(q,t)=>{const u=t*.35;q.position.set(Math.cos(u)*.42,.66+Math.sin(t*2.2)*.008,-.12+Math.sin(u)*.28);q.rotation.y=-u}}; // あひるがお湯の上を回る
 m[35]=k=>{for(let i=0;i<3;i++){const t=i*2.094+.5;rod(k,.018,.87,'#3b424e',Math.cos(t)*.17,.4,Math.sin(t)*.17,{ry:-t,rz:.4,r2:.014})}sp(k,.06,'#3b424e',0,.8,0);
  rod(k,.095,.78,WH,0,.98,.06,{rx:.95,r2:.08,seg:14});rod(k,.1,.06,'#3b424e',0,1.2,.36,{rx:.95,seg:14});rod(k,.03,.12,'#3b424e',0,.74,-.28,{rx:.95,seg:8});rod(k,.025,.26,'#3b424e',0,1.1,-.02,{rx:.95,seg:8});sp(k,.03,YEL,.1,.05,.26,{sy:.3,a:5,b:4})};
 m[36]=k=>{const z=-.24,c='#2b2b2e';k.rb(1.56,1.16,.44,c,0,0,z,.04).rb(1.5,.09,.28,c,0,.56,z+.32,.02).box(1.36,.022,.17,'#fffaf0',0,.65,z+.34);
  for(let i=0;i<21;i++)if(i%7!=2&&i%7!=6)k.box(.036,.03,.1,INK,-.64+i*.0648,.655,z+.3);for(let i=1;i<21;i++)k.box(.004,.024,.17,SIL,-.68+i*.0648,.65,z+.34);
  k.rb(.5,.28,.02,'#fffaf0',0,.86,z+.25,.008,{rx:-.2});for(let i=0;i<4;i++)k.box(.36,.006,.004,'#59616f',0,.9+i*.05,z+.262-i*.01,{rx:-.2});
  for(const s of[-1,1]){k.rb(.1,.56,.3,c,s*.7,0,z+.3,.02);sp(k,.02,'#e8b84a',s*.06,.09,z+.26,{sz:2,a:6,b:5})}
  k.rb(.56,.08,.3,'#8b2f2f',0,.36,.3,.03);for(const i of[-1,1])for(const j of[-1,1])k.box(.04,.36,.04,c,i*.23,0,.3+j*.1)};

 // ---- お店の道具(その種類のお店だけが買える) ----
 m[37]=k=>{k.rb(1.76,.08,.84,'#ecd2a2',0,.5,0,.02);for(const i of[-1,1])for(const j of[-1,1])k.rb(.08,.5,.08,WD,i*.78,0,j*.32,.02);
  sp(k,.34,'#d9ceb8',-.42,.585,0,{sy:.06,a:20,b:6});rod(k,.035,.84,WD2,-.42,.64,.06,{rz:PI/2,ry:.3,seg:10});
  k.rb(.42,.03,.3,WD,.3,.58,.12,.01);for(let i=0;i<7;i++)k.box(.3,.02,.022,i%2?'#b9a98a':'#c7b89a',.3,.61,.01+i*.034);k.rb(.2,.1,.01,SIL,.64,.6,.12,.004,{ry:.2}).rb(.03,.03,.12,DD,.62,.66,.02,.01,{ry:.2});
  k.cyl(.18,.12,.1,'#9b2c2c',.42,.58,-.22,{seg:16}).cyl(.16,.16,.01,'#fff6e3',.42,.675,-.22,{seg:16})};
 m[38]=k=>{k.cyl(.38,.42,.26,ST,0,0,0,{seg:14}).cyl(.31,.31,.02,'#ff8a3a',0,.255,0,{seg:20}).cyl(.37,.3,.07,IRON,0,.275,0,{seg:20});
  for(let i=0;i<5;i++){const t=i*1.5708,x=i<4?Math.cos(t)*.19:0,z=i<4?Math.sin(t)*.19:0;sp(k,.095,'#f3e0b5',x,.375,z,{sy:.45,a:12,b:8});sp(k,.05,'#c98a4a',x,.412,z,{sy:.16,a:8,b:6})}
  k.rb(.03,.02,.3,SIL,.34,.36,.12,.008,{ry:.5})};
 m[39]=k=>{k.cyl(.4,.3,.2,'#c9a25f',0,0,0,{seg:18});ring(k,.4,.025,'#b98652',0,.2,0);
  for(let i=0;i<7;i++){const t=i*1.0472,r=i<6?.24:0;apple(k,Math.cos(t)*r,.26,Math.sin(t)*r,i==2?'#9ccc65':RED,.1)}for(let i=0;i<3;i++){const t=i*2.094+.4;apple(k,Math.cos(t)*.12,.42,Math.sin(t)*.12,i==1?'#ffd24a':RED,.1)}apple(k,0,.57,0,RED,.1);sp(k,.03,GR2,.03,.68,0,{sx:1.8,sy:.4,a:6,b:5})};
 m[40]=k=>{const z=-.07;k.rb(.72,.28,.52,OAK,0,0,z,.03);for(let t=0;t<2;t++){k.cyl(.33,.33,.16,'#e3c98f',0,.28+t*.17,z,{seg:20});ring(k,.332,.014,'#b98652',0,.31+t*.17,z,{b:24});ring(k,.332,.014,'#b98652',0,.42+t*.17,z,{b:24})}
  k.cyl(.3,.3,.01,'#f7f1e1',0,.615,z,{seg:20});const C=['#fffaf0','#f9c6d0','#cfe3a4'];for(let i=0;i<7;i++){const t=i*1.047,r=i<6?.18:0;sp(k,.085,C[i%3],Math.cos(t)*r,.65,z+Math.sin(t)*r,{sy:.6,a:12,b:8})}
  k.add(new T.CylinderGeometry(.27,.3,.05,20),'#d9bd84',-.1,.3,.37,{rx:1.32});sp(k,.035,'#b98652',-.1,.31,.409,{a:6,b:5})}; // ふたは前に立てかける
 m[41]=k=>{k.cyl(.36,.31,.62,'#b8862b',0,0,0,{seg:20});for(const[y,r]of[[.1,.325],[.32,.342],[.52,.358]])ring(k,r,.018,'#efe0a8',0,y,0,{b:24});
  k.cyl(.33,.33,.02,'#8a5428',0,.612,0,{seg:20});sp(k,.12,'#9a5a2c',-.08,.625,.05,{sy:.3,a:10,b:6});k.rb(.045,.4,.02,'#e8d9a0',.1,.56,-.05,.008,{rz:-.3,rx:.15}).rb(.11,.14,.02,'#e8d9a0',.165,.9,-.1,.008,{rz:-.3,rx:.15});
  k.rb(.26,.2,.012,'#fff6e3',0,.22,.338,.006,{rx:-.08});sp(k,.05,RED,0,.32,.342,{sz:.15,a:12,b:8})};
 m[42]=k=>{const z=-.26;k.rb(.86,1.0,.38,DK,0,0,z,.03);for(let r=0;r<3;r++)for(let i=0;i<4;i++){disc(k,.075,.02,DD,-.27+i*.18,.18+r*.28,z+.192,{seg:12});disc(k,.055,.06,(i+r)%3?'#3e6b45':'#6b2d45',-.27+i*.18,.18+r*.28,z+.21,{seg:12})}
  for(const[x,c]of[[-.25,'#6b2d45'],[-.08,'#3e6b45']]){k.cyl(.055,.055,.24,c,x,1.0,z,{seg:10}).cyl(.02,.025,.1,c,x,1.24,z,{seg:8}).cyl(.024,.024,.03,'#e8b84a',x,1.33,z,{seg:8}).rb(.09,.08,.01,'#fff6e3',x,1.06,z+.056,.004)}
  k.cyl(.05,.05,.008,W,.14,1.0,z+.02,{seg:10}).cyl(.008,.008,.1,W,.14,1.0,z+.02,{seg:5});rod(k,.06,.09,'#8e3a59',.14,1.145,z+.02,{r2:.02,seg:10});
  for(let i=0;i<7;i++)sp(k,.03,'#7b4fa3',.31+((i%3)-1)*.035,1.03+(i/3|0)*.04,z+((i*2)%3-1)*.03,{a:6,b:5})};
 m[43]=k=>{k.rb(.88,.26,.66,ST,0,0,0,.06).box(.72,.02,.5,'#9fe0ea',0,.245,0);for(let i=0;i<9;i++)sp(k,.035,i%2?'#b5b0a4':'#8d887e',-.3+(i%5)*.15,.255,-.18+(i/5|0)*.3+(i%2)*.06,{sy:.5,a:6,b:5});
  for(let i=0;i<5;i++){const x=-.27+i*.135,z=i%2?.1:-.08;rod(k,.012,.16,'#7fae5a',x,.33,z,{seg:5});sp(k,.07,i%2?GRN:GR2,x,.43,z,{sy:.35,a:8,b:6});sp(k,.05,GRN,x+.05,.39,z+.04,{sy:.35,a:8,b:6})}
  k.cyl(.03,.03,.64,'#a9b85a',-.36,0,-.4,{seg:8});rod(k,.035,.38,'#b9c46a',-.29,.58,-.25,{rx:-1.22,ry:.44,seg:8});k.box(.025,.27,.025,'#d5f3f6',-.22,.26,-.1);
  k.cyl(.13,.13,.02,'#e8d9a0',.3,.27,.2,{seg:12});rod(k,.03,.16,'#7fae5a',.3,.31,.2,{rz:PI/2,r2:.022,seg:7});sp(k,.035,GR2,.39,.32,.2,{sy:.4,a:6,b:5})};
 m[44]=k=>{k.rb(.86,.26,.42,'#6b4a30',0,0,0,.03).box(.74,.02,.3,'#d8d2c4',0,.245,0);for(let i=0;i<5;i++)sp(k,.04,i%2?'#ff7a2e':'#2b2b2e',-.26+i*.13,.27,.02,{sy:.6,a:6,b:5});
  k.box(.8,.02,.02,IRON,0,.44,-.09);for(const s of[-1,1])k.box(.02,.2,.02,IRON,s*.39,.25,-.09);
  for(let i=0;i<4;i++){const x=-.27+i*.18;k.rb(.024,.46,.008,'#e8d9a0',x,.22,.0,.003,{rx:-.42});k.add(new T.SphereGeometry(1,12,8),'#ecd29a',x,.58,-.065,{sx:.075,sy:.125,sz:.024,rx:-.42});k.add(new T.SphereGeometry(1,10,6),'#9a5a2c',x,.588,-.05,{sx:.055,sy:.095,sz:.014,rx:-.42})}};

 // ---- ラグ ----
 m[45]=k=>{k.cyl(.96,.96,.02,PNK,0,0,0,{seg:40}).cyl(.74,.74,.024,'#fff6e3',0,0,0,{seg:40}).cyl(.5,.5,.028,PNK,0,0,0,{seg:32}).cyl(.24,.24,.032,'#fff6e3',0,0,0,{seg:24})};
 m[46]=k=>{k.box(2.78,.02,1.84,'#fff6e3',0,0,0);for(let i=0;i<7;i++)k.box(.2,.024,1.84,i%2?YEL:'#7fb7e6',-1.2+i*.4,0,0);for(const s of[-1,1])for(let i=0;i<12;i++)k.box(.09,.014,.04,'#fff6e3',s*1.43,0,-.8+i*.1455)};
 m[47]=k=>{k.box(1.96,.03,.96,'#d7dea6',0,0,0);for(const s of[-1,1])k.box(1.96,.034,.07,'#4f6b43',0,0,s*.445);for(let i=0;i<9;i++)k.box(.006,.032,.82,'#c6cf93',-.8+i*.2,0,0)};
 return{m,p,a}}

// ---- 部屋の箱: ゆか、壁4枚(北・東・南・西。どれも北の壁の向きで作り、置くときに回す)、土台、マス目 ----
export function shell(T,Kit,n,w,f){
 const h=n/2,H=2.2,TH=.14,W='#ffffff',sp=(k,r,c,x,y,z,o={})=>k.add(new T.SphereGeometry(1,o.a||8,o.b||6),c,x,y,z,{...o,sx:r*(o.sx||1),sy:r*(o.sy||1),sz:r*(o.sz||1)});
 const fl=new Kit();
 if(f==53){fl.box(n,.12,n,'#d7dea6',0,-.12,0);for(let z=0;z<n;z++){if(z)fl.box(n,.008,.06,'#4f6b43',0,0,z-h);for(let x=(z%2?1:2);x<n;x+=2)fl.box(.06,.008,1,'#4f6b43',x-h,0,z-h+.5);for(let i=0;i<n*5;i++)fl.box(.006,.004,.9,'#c6cf93',-h+.1+i*.2,0,z-h+.5)}}
 else if(f==54){fl.box(n,.12,n,'#f4f7f8',0,-.12,0);for(let z=0;z<n*2;z++)for(let x=0;x<n*2;x++)if((x+z)%2)fl.box(.5,.006,.5,'#bfe3f0',-h+.25+x*.5,0,-h+.25+z*.5)}
 else if(f==55){fl.box(n,.12,n,'#f3b6c6',0,-.12,0).box(n-.5,.008,n-.5,'#f9d3dc',0,0,0).box(n-1.1,.012,n-1.1,'#f3b6c6',0,0,0)}
 else{fl.box(n,.12,n,'#e6bd86',0,-.12,0);for(let i=0;i<n*4;i++){if(i)fl.box(.012,.004,n,'#c99c62',-h+i*.25,0,0);for(let j=0;j<n;j+=2)fl.box(.25,.004,.012,'#c99c62',-h+i*.25+.125,0,-h+j+(i%2?.5:1.3))}}
 const bs=new Kit();bs.rb(n+1.7,.34,n+1.7,'#8fcf6a',0,-.5,0,.16).rb(n+TH*2+.16,.16,n+TH*2+.16,'#e6dcc8',0,-.17,0,.03);
 for(let i=0;i<10;i++){const t=i*2.4,r=h+.55;sp(bs,.07,['#ff8fb1','#ffd93b','#ffffff'][i%3],Math.cos(t)*r*1.1,-.14,Math.sin(t)*r*1.1,{sy:.6});sp(bs,.1,'#6fbf55',Math.cos(t+.3)*r*1.12,-.16,Math.sin(t+.3)*r*1.12,{sy:.5})}
 const star=w==52,log=w==50,beam=w==51,wc=w==48?'#cfe9f7':w==49?'#fbd5de':log?'#b9793f':beam?'#fbf7ee':star?'#2a3566':'#fff4dc',cap=log?'#8f6038':beam?'#5d4029':star?'#1d2650':'#e9d9b8';
 const wall=i=>{const k=new Kit(),zc=-h-TH/2,x0=-h,x1=h+TH,L=x1-x0,xc=(x0+x1)/2;
  k.box(L,H,TH,wc,xc,0,zc).box(L+.02,.06,TH+.04,cap,xc,H,zc);
  if(log)for(let j=0;j<10;j++)k.add(new T.CylinderGeometry(.115,.115,L,8),j%2?'#c48a52':'#b1743f',xc,.11+j*.22,-h-.02,{rz:Math.PI/2});
  else if(beam){k.box(n,.7,.02,'#8a6a4a',0,0,-h+.01);for(let x=0;x<=n;x++)k.box(.1,H,.05,'#5d4029',-h+x+(x==0?.05:x==n?-.05:0),0,-h+.025);k.box(n,.12,.06,'#5d4029',0,H-.14,-h+.03).box(n,.06,.05,'#5d4029',0,.7,-h+.025)}
  else if(star){for(let j=0;j<n*5;j++){const a=Math.sin((j+1)*(i*7.3+12.9898))*43758.5453,b=Math.sin((j+1)*(i*3.1+78.233))*12543.123,x=(a-Math.floor(a)-.5)*(n-.3),y=.25+(b-Math.floor(b))*1.8,big=j%5==0;if(i%2==0&&Math.abs(x)<.85&&y>.7&&y<1.95)continue;sp(k,big?.045:.025,j%3?'#fff6c8':'#ffd93b',x,y,-h+.012,{sz:.3,a:6,b:5})}k.box(n,.1,.03,'#1d2650',0,0,-h+.015)}
  else{k.box(n,.12,.03,W,0,0,-h+.015);if(w==48||w==49)k.box(n,.66,.02,W,0,.12,-h+.01).box(n,.04,.035,W,0,.78,-h+.017)}
  // かざり: 北は大きな窓とカーテン、東は丸い窓、南は小さい窓、西はドア
  const gl=star?'#3d4f94':'#a9def5',fr=beam||log?'#5d4029':W,z=-h+.02;
  if(i==0){k.box(1.5,1.0,.04,fr,0,.8,z).box(1.36,.86,.05,gl,0,.87,z).box(.04,.86,.06,fr,0,.87,z).box(1.36,.04,.06,fr,0,1.28,z).box(1.66,.05,.12,fr,0,.76,z+.03);
   if(star){sp(k,.16,'#ffe9a0',.32,1.5,z+.03,{sz:.2,a:14,b:10});sp(k,.13,gl,.39,1.54,z+.04,{sz:.2,a:14,b:10})}else{sp(k,.16,W,-.3,1.5,z+.03,{sx:1.5,sy:.7,sz:.15});sp(k,.12,W,-.14,1.55,z+.03,{sx:1.3,sy:.7,sz:.15})}
   const cc=w==49?'#8fc0ee':'#f6a5b5';for(const s of[-1,1]){k.box(.3,1.08,.05,cc,s*.8,.74,z+.05);for(let j=0;j<3;j++)k.box(.03,1.08,.07,'#ffffff',s*(.7+j*.1),.74,z+.05)}k.add(new T.CylinderGeometry(.018,.018,2.1,6),'#b98652',0,1.86,z+.07,{rz:Math.PI/2})}
  else if(i==1){k.add(new T.CylinderGeometry(.42,.42,.04,24),fr,0,1.3,z,{rx:Math.PI/2}).add(new T.CylinderGeometry(.35,.35,.05,24),gl,0,1.3,z,{rx:Math.PI/2}).box(.03,.7,.06,fr,0,.95,z).box(.7,.03,.06,fr,0,1.285,z)}
  else if(i==2){k.box(.9,.8,.04,fr,0,.95,z).box(.78,.68,.05,gl,0,1.01,z).box(.03,.68,.06,fr,0,1.01,z).box(.78,.03,.06,fr,0,1.335,z)}
  else{const x=h-.75;k.box(.86,1.66,.04,fr,x,0,z).box(.74,1.58,.06,'#c98d55',x,0,z).box(.5,.5,.07,'#dba66b',x,.12,z).box(.5,.6,.07,'#dba66b',x,.84,z);sp(k,.035,'#e8b84a',x-.28,.78,z+.05);k.box(.8,.02,.5,'#e9a35a',x,0,-h+.3)}
  return k.geo()};
 const g=new Kit();for(let i=0;i<=n;i++){g.box(.025,.006,n,'#ffffff',-h+i,.034,0).box(n,.006,.025,'#ffffff',0,.034,-h+i)}
 // 手前の壁を下げたときに残る、低い土台(壁と同じ場所。どの壁にも同じ形を回して使う)
 const st=new Kit();st.box(n+TH-.01,.1,TH-.01,wc,TH/2,0,-h-TH/2).box(n+TH+.01,.03,TH+.03,cap,TH/2,.1,-h-TH/2);
 return{floor:fl.geo(),base:bs.geo(),walls:[0,1,2,3].map(wall),stub:st.geo(),grid:g.geo(),H}}

// ---- 住人のひとこと。IT と同じ並びで、その物が部屋にあるときに言う。用意した文だけで、自由に書ける所はない ----
const SAY=['ざぶとん、ふかふか。','ちゃぶ台で、お茶にしよう。','こたつから、出られない…。','ふかふかのベッドで、ぐっすり。','おふとん、干したばっかり。','ソファで、ごろごろ。','読みかけの本が、たまってる。','たんすの中は、ひみつ。','今日の売上を、つけなきゃ。','みんなで、ごはんにしよう。',
 'どうぞ、すわって。','葉っぱが、また1枚ふえた。','いま、いいところなんだ。','れいぞうこに、おやつあるよ。','せんたく日和だなあ。','せんぷうきの前で、あ〜って言っちゃう。','ストーブの前が、いちばん好き。','ごはん、たけたよ。','そうじロボが、がんばってる。','チンするだけで、ごちそう。',
 '町のようすを、見てたんだ。','あ〜、そこそこ。','ラジオから、いい曲。','おさかなに、名前をつけたんだ。','りんご、食べる？','まきストーブの火、あったかい。','ねがいがかなって、だるまに目を入れたよ。','週末は、スキーに行くんだ。','野沢菜が、いいぐあい。','てまりのもよう、きれいでしょ。',
 'カモシカ、かわいいでしょ。','ライチョウは、冬は白いんだよ。','雪だるま、とけないといいな。','いろりで、おもちを焼こう。','ひのきの、いいかおり。','今夜は、星がよく見えそう。','1曲、ひいてみようかな。','そばは、打ちたてがいちばん。','おやき、焼けたよ。','今年のりんごは、あまいよ。',
 'おまんじゅう、ふかしたて。','みそは、じっくりねかせたんだ。','今年のぶどうも、いいでき。','わさびは、水がいのち。','五平もち、こうばしいでしょ。','ラグをしいたら、あったかい。','しましまのラグ、気に入ってる。','たたみは、やっぱり落ちつく。','かべを、空の色にしたんだ。','かべを、さくら色にしたんだ。',
 '丸太のかべ、山小屋みたいでしょ。','はりのある家、あこがれだったんだ。','かべに、星をちりばめたんだ。','たたみのにおい、いいよね。','タイルのゆか、ひんやり。','じゅうたん、ふかふかだよ。'];
// 自分の部屋で言うこと、ほかの人が見に来たときに言うこと。それぞれ1つめは、入ったときのあいさつ
const HI=[['おかえり！','今日も、お店がんばろう。','部屋をもっと、にぎやかにしたいな。','次は、何を置こうかな。'],['いらっしゃい！','ゆっくりしていってね。','お店にも、来てね。','見に来てくれて、うれしいな。']];

// ---- 部屋の画面: 3Dの部屋と、説明欄に出す操作 ----
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),isInt=(v,a,b)=>typeof v=='number'&&Number.isInteger(v)&&v>=a&&v<=b,num=v=>typeof v=='number'&&isFinite(v)?Math.max(0,v):0;
const CATS=['家具','家電','長野','お店の道具','ラグ','かべとゆか'],plain=id=>IT[id][0].replace(/\|/g,'');
// 向きを入れた大きさ(横、奥)
const fp=(id,r)=>r&1?[IT[id][4],IT[id][3]]:[IT[id][3],IT[id][4]];
// 届いた部屋の中身を確かめる(受付と同じ決まり)。おかしな物は捨てる。inv を渡すと、持っている数までにする
export function cleanRoom(q,n,inv){const out=[-1,-1,[]],NI=IT.length;if(!Array.isArray(q))return out;const[w,f,p]=q;
 if(isInt(w,0,NI-1)&&IT[w][2]==2&&(!inv||inv[w]>0))out[0]=w;if(isInt(f,0,NI-1)&&IT[f][2]==3&&(!inv||inv[f]>0))out[1]=f;
 const G=[new Uint8Array(64),new Uint8Array(64)],used={};
 if(Array.isArray(p))for(const e of p.slice(0,60)){if(!Array.isArray(e))continue;const[id,x,z,r]=e;if(!isInt(id,0,NI-1)||IT[id][2]>1||!isInt(r,0,3)||!isInt(x,0,n-1)||!isInt(z,0,n-1))continue;
  const[ww,dd]=fp(id,r),L=G[IT[id][2]];if(x+ww>n||z+dd>n||inv&&(used[id]||0)>=(inv[id]||0))continue;let ok=true;for(let a=0;a<ww&&ok;a++)for(let b=0;b<dd;b++)if(L[x+a+(z+b)*8]){ok=false;break}if(!ok)continue;
  for(let a=0;a<ww;a++)for(let b=0;b<dd;b++)L[x+a+(z+b)*8]=1;used[id]=(used[id]||0)+1;out[2].push([id,x,z,r])}
 return out}

// cx は game.js から渡される道具: api=町の側(three、材質、舞台の切りかえ)、tx/btn/head/say/nf=画面の部品、me()/tok()=いまの自分、act=操作を送る、peek=人の部屋を読む、draw=説明欄を書き直す
export function start(cx){
 const{api,tx,btn,head,say,nf,TY}=cx,{T,Kit,el}=api,M=models(T,Kit),mat=api.mat,NI=IT.length,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const YEL='#ffd93b',OKC='#49c96a',NGC='#ff5a4d';
 let on=false,who=0,mine=false,mode='look',n=4,rw=-1,rf=-1,objs=[],sel=null,grab=null,dirty=false,ask=false,cat=0,pk=-1,tip='',data=null,bad='',load=false,sig='';
 let gy=0,got=-1,lopen=false,bub=null,bubH=0,bubW=0,bubL='',chat=0,S3=null,cam,sun,root,shG=null,mark,grid,walls=[],av=null,ray,ndc,selM,rugG=null,cz=.7,cp=1,zk=1,px=0,pz=0,tipE=null,padB=[],oct='';
 const geoC={},partC={},ST={S:null,cam:null};
 const geo=id=>geoC[id]||(geoC[id]=(k=>{M.m[id](k);return k.geo()})(new Kit())),part=id=>partC[id]||(partC[id]=(k=>{M.p[id].make(k);return k.geo()})(new Kit()));
 const mesh=(g,cast)=>{const m=new T.Mesh(g,mat);m.castShadow=!!cast;m.receiveShadow=true;return m};
 const init=()=>{if(S3)return;S3=ST.S=new T.Scene();cam=ST.cam=new T.PerspectiveCamera(26,1,.5,150);S3.add(new T.HemisphereLight(0xfff6ea,0xb7a98f,1.7));
  sun=new T.DirectionalLight(0xfff0d8,2.3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=3;sun.shadow.bias=-.0004;sun.shadow.normalBias=.01;S3.add(sun,sun.target);
  root=new T.Group();S3.add(root);ray=new T.Raycaster();ndc=new T.Vector2();selM=mat.clone();selM.emissive.set('#5a4300');
  const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);mark=new T.Mesh(g,new T.MeshBasicMaterial({color:YEL,transparent:true,opacity:.6,depthWrite:false}));mark.visible=false;mark.renderOrder=3;S3.add(mark)};

 // ---- 部屋を組み立てる ----
 const place=o=>{const[w,d]=fp(o.id,o.r);o.y0=IT[o.id][2]?.004:0;o.g.position.set(o.x+w/2-n/2,o.y0,o.z+d/2-n/2);o.g.rotation.y=o.r*PI/2};
 const make=(id,x,z,r)=>{const g=new T.Group(),m=mesh(geo(id),!IT[id][2]),o={id,x,z,r,g,m,q:null,ph:Math.random()*6.28,bx:0,bz:0,hop:0,y0:0};m.userData.o=o;g.add(m);
  if(M.p[id]){o.q=mesh(part(id),true);o.q.position.set(...M.p[id].at);g.add(o.q)}place(o);root.add(g);return o};
 const occ=skip=>{const G=[new Uint8Array(64),new Uint8Array(64)];for(const o of objs){if(o===skip)continue;const[w,d]=fp(o.id,o.r),L=G[IT[o.id][2]];for(let a=0;a<w;a++)for(let b=0;b<d;b++)L[o.x+a+(o.z+b)*8]=1}return G};
 const fits=(id,x,z,r,skip)=>{const[w,d]=fp(id,r);if(x<0||z<0||x+w>n||z+d>n)return false;const L=occ(skip)[IT[id][2]];for(let a=0;a<w;a++)for(let b=0;b<d;b++)if(L[x+a+(z+b)*8])return false;return true};
 const hideW=i=>[-Math.cos(cz),Math.sin(cz),Math.cos(cz),-Math.sin(cz)][i]>.12;
 const shellUp=()=>{if(shG){root.remove(shG);for(const q of shG.children)q.geometry.dispose()}const sh=shell(T,Kit,n,rw,rf);shG=new T.Group();shG.add(mesh(sh.floor),mesh(sh.base));grid=mesh(sh.grid);grid.visible=mode=='edit';shG.add(grid);
  walls=sh.walls.map((g,i)=>{const m=mesh(g),s=mesh(sh.stub);m.rotation.y=s.rotation.y=-i*PI/2;shG.add(m,s);return{m,u:hideW(i)?0:1}});root.add(shG);
  const r=(n/2+1)*1.45;Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:60});sun.shadow.camera.updateProjectionMatrix()};
 const select=o=>{if(sel)sel.m.material=mat;sel=o;if(o){o.m.material=selM;o.hop=1}markAt(o,YEL)};
 const markAt=(o,c)=>{if(!o){mark.visible=false;return}const[w,d]=fp(o.id,o.r);mark.visible=true;mark.scale.set(w+.04,1,d+.04);mark.position.set(o.x+w/2-n/2,.046,o.z+d/2-n/2);mark.material.color.set(c)};
 const setRoom=d=>{data=d;n=d.n;rw=d.room[0];rf=d.room[1];select(null);grab=null;for(const o of objs)root.remove(o.g);objs=[];shellUp();for(const[id,x,z,r]of d.room[2])objs.push(make(id,x,z,r));avPut()};
 const mineData=()=>{const me=cx.me();sig=JSON.stringify([me.n,me.room]);return{n:me.n,lv:me.lv,room:cleanRoom(me.room,me.n,me.inv),life:me.life,fame:me.fame}};

 // ---- 住んでいる人: 空いているマスを歩きまわる ----
 const avMake=lk=>{if(av){root.remove(av.m);av.m.geometry.dispose();av=null}lk=lk||{v:0,ca:'#6fa8dc',cb:'#5d4029'};const g=api.person(lk.v),C=g.attributes.color,Tn=g.attributes.tint,a=new T.Color(lk.ca),b=new T.Color(lk.cb);
  for(let i=0;i<C.count;i++){const t=Tn.getX(i),c=t>1.5?b:t>.5?a:null;if(c)C.setXYZ(i,C.getX(i)*c.r,C.getY(i)*c.g,C.getZ(i)*c.b)}
  const m=mesh(g,true);m.scale.setScalar(3.1);m.rotation.y=.7;root.add(m);av={m,c:null,path:[],wait:1,ry:.7,hop:0,ph:0,face:null,must:false,last:null}};
 const cellPos=c=>[c[0]+.5-n/2,c[1]+.5-n/2],same=(a,b)=>a[0]==b[0]&&a[1]==b[1];
 const freeCells=()=>{const L=occ()[0],q=[];for(let z=0;z<n;z++)for(let x=0;x<n;x++)if(!L[x+z*8])q.push([x,z]);return q};
 const route=(a,b)=>{const L=occ()[0],prev=new Map(),Q=[a];prev.set(a[0]+a[1]*8,null);while(Q.length){const c=Q.shift();if(same(c,b))break;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=c[0]+dx,z=c[1]+dz,k=x+z*8;if(x<0||z<0||x>=n||z>=n||L[k]||prev.has(k))continue;prev.set(k,c);Q.push([x,z])}}
  if(!prev.has(b[0]+b[1]*8))return null;const p=[];for(let c=b;c;c=prev.get(c[0]+c[1]*8))p.unshift(c);return p};
 // 家具のとなりの空いているマス(ラグは、その上)。いちばん近い所へ歩いていき、着いたら家具のほうを向いて、ひとこと言う
 const nextTo=o=>{const[w,d]=fp(o.id,o.r),L=occ()[0],C=[],rug=IT[o.id][2]==1;for(let a=-1;a<=w;a++)for(let b=-1;b<=d;b++){const ia=a>=0&&a<w,ib=b>=0&&b<d;if(rug?!(ia&&ib):ia==ib)continue;const x=o.x+a,z=o.z+b;if(x>=0&&z>=0&&x<n&&z<n&&!L[x+z*8])C.push([x,z])}return C};
 const goTo=(o,must)=>{if(!av||!av.c||!av.m.visible)return false;const from=av.path.length?av.path[0]:av.c;let best=null;for(const c of nextTo(o)){const p=route(from,c);if(p&&(!best||p.length<best.length))best=p}
  if(!best)return false;av.path=av.path.length?[from,...best.slice(1)]:best.slice(1);av.face=av.last=o;av.must=!!must;if(!av.path.length)arrive();return true};
 const arrive=()=>{const o=av.face,must=av.must;av.face=null;av.must=false;if(!o||!objs.includes(o))return;const[w,d]=fp(o.id,o.r),dx=o.x+w/2-n/2-av.m.position.x,dz=o.z+d/2-n/2-av.m.position.z,t=performance.now();
  av.ry=Math.hypot(dx,dz)>.3?Math.atan2(dx,dz):cz;av.wait=3+Math.random()*2.5;if(must||mode=='look'&&chat&&t>chat){chat=t+9000+Math.random()*7000;speak(SAY[o.id])}};
 const avPut=()=>{rugG=occ()[1];if(!av)return;const F=freeCells();av.path=[];av.face=null;av.must=false;av.wait=1+Math.random()*2;if(!F.length){av.c=null;av.m.visible=false;return}
  let c=av.c&&F.find(f=>same(f,av.c));if(!c){const p=av.c||[0,0];c=F.reduce((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])<=Math.hypot(b[0]-p[0],b[1]-p[1])?a:b)}
  av.c=c;const[x,z]=cellPos(c);av.m.position.set(x,0,z);av.m.visible=mode!='edit'&&!load};
 const avTick=dt=>{if(!av||!av.c||!av.m.visible)return false;const m=av.m,s=dt/1000,base=rugG[cl(Math.floor(m.position.x+n/2),0,n-1)+cl(Math.floor(m.position.z+n/2),0,n-1)*8]?.034:0;
  if(av.path.length){const[tx,tz]=cellPos(av.path[0]),dx=tx-m.position.x,dz=tz-m.position.z,d=Math.hypot(dx,dz),st=1.25*s;
   if(d<=st){m.position.x=tx;m.position.z=tz;av.c=av.path.shift();if(!av.path.length){av.wait=1.5+Math.random()*3.5;av.ry=cz+(Math.random()-.5)*.9;arrive()}}else{m.position.x+=dx/d*st;m.position.z+=dz/d*st;av.ry=Math.atan2(dx,dz)}
   av.ph+=s*9;m.position.y=base+Math.abs(Math.sin(av.ph))*.07}
  else{av.wait-=s;if(av.hop>0)av.hop=Math.max(0,av.hop-s*2.2);m.position.y=base+Math.sin((1-av.hop)*PI)*.4*(av.hop>0);
   // 3回に2回は、どれかの家具のそばへ行く。あとは、空いている所をぶらぶら歩く
   if(av.wait<=0){const K=objs.filter(o=>o!==av.last);av.ph=0;if(!(K.length&&Math.random()<.68&&goTo(K[Math.random()*K.length|0]))){av.last=null;const F=freeCells().filter(c=>!same(c,av.c)),to=F.length?F[Math.random()*F.length|0]:null,p=to&&route(av.c,to);if(p&&p.length>1)av.path=p.slice(1);else{av.wait=2+Math.random()*3;av.ry=cz+(Math.random()-.5)*1.6}}}}
  let dr=av.ry-m.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));m.rotation.y+=dr*Math.min(1,s*10);return true};

 // ふきだし: 住人の頭の上に出して、しばらくすると消える。言うことは、部屋に置いてある物から選ぶ
 const hush=()=>{clearTimeout(bubH);if(bub)bub.hidden=true};
 const speak=t=>{if(!on||!av||!av.m.visible||mode=='edit')return;if(!bub){bub=el('div','bub rbub');bub.setAttribute('aria-hidden','true');api.$('map').append(bub)}
  bubL=t;bub.textContent=t;bub.hidden=false;bubW=bub.offsetWidth;clearTimeout(bubH);bubH=setTimeout(()=>{hush();api.wake()},3800);bubPut();api.wake()};
 const line=()=>{const L=[...[rw,rf].filter(i=>i>=0).map(i=>SAY[i]),...HI[mine?0:1].slice(1)].filter(t=>t!==bubL);return L[Math.random()*L.length|0]};
 const thank=()=>{if(av&&av.m.visible){av.hop=1;av.path=av.path.slice(0,1);av.face=null;av.wait=3;av.ry=cz;speak('ありがとう！')}};
 // 頭が、説明欄や上の帯にかくれているときは出さない
 const bubV=new T.Vector3(),bubPut=()=>{if(!bub||bub.hidden)return;if(!av||!av.m.visible){hush();return}const f=api.frame(),top=f.vw>=800?0:58;cam.updateMatrixWorld();bubV.set(av.m.position.x,1.24,av.m.position.z).project(cam);
  const x=(bubV.x+1)/2*f.vw,y=(1-bubV.y)/2*f.vh,out=x<8||x>f.fr.w-8||y<top+44||y>top+f.fr.h;bub.style.visibility=out?'hidden':'';
  if(!out)bub.style.transform=`translate(${cl(x,bubW/2+6,Math.max(bubW/2+6,f.fr.w-bubW/2-6)).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`};

 // ---- 視点 ----
 const camPut=()=>{const f=api.frame(),tf=Math.tan(cam.fov*PI/360),sc=Math.sin(cp),cc=Math.cos(cp),hx=(n+1.2)*.707+.1,hy=(2.7*sc+(n+1)*1.414*cc)/2+.1,
   d=Math.max(hx/(tf*f.fr.w/f.vh),hy/(tf*f.fr.h/f.vh))*zk,ty=.85-.5*cc/sc,lim=n/2*cl((1-zk)/.45,0,1);px=cl(px,-lim,lim);pz=cl(pz,-lim,lim);
  cam.position.set(px+sc*Math.sin(cz)*d,ty+cc*d,pz+sc*Math.cos(cz)*d);cam.lookAt(px,ty,pz);ST.d=d;sun.position.set(Math.sin(cz-.6)*9,13,Math.cos(cz-.6)*9);
  // 矢印のボタンは、いまの向きに合わせて書きかえる
  const o=arrows().map(a=>a[2]).join('');if(o!==oct){oct=o;padSet()}};
 ST.size=()=>{const f=api.frame();cam.aspect=f.vw/f.vh;cam.setViewOffset(f.vw,f.vh,f.off[0],f.off[1],f.vw,f.vh);cam.updateProjectionMatrix()};
 ST.tick=(t,dt)=>{const T0=t/1000;let mv=false;
  walls.forEach((w,i)=>{const to=hideW(i)?0:1;if(w.u!==to){w.u=calm?to:cl(w.u+(to?1:-1)*dt/220,0,1);mv=true}const k=w.u*w.u*(3-2*w.u);w.m.visible=k>.02;w.m.scale.y=Math.max(.02,k)});
  for(const o of objs){if(!calm){const a=M.a[o.id],p=M.p[o.id];if(a){a(o,T0);mv=true}if(p){p.anim(o.q,T0);mv=true}}if(o.hop>0){o.hop=calm?0:Math.max(0,o.hop-dt/380);if(!grab||grab.o!==o)o.g.position.y=o.y0+Math.sin((1-o.hop)*PI)*.16*(o.hop>0);mv=true}}
  if(!calm){mv=avTick(dt)||mv;if(chat&&t>chat&&mode=='look'&&!load){chat=t+14000+Math.random()*12000;if(av&&av.m.visible&&!av.path.length)speak(line())}}camPut();bubPut();return mv};

 // ---- 指の動き ----
 const aim=(x,y)=>{const f=api.frame();ndc.set(x/f.vw*2-1,-y/f.vh*2+1);cam.updateMatrixWorld();ray.setFromCamera(ndc,cam);return ray.ray};
 const floorAt=(x,y)=>{const r=aim(x,y);if(r.direction.y>-1e-4)return null;const t=-r.origin.y/r.direction.y;return[r.origin.x+r.direction.x*t,r.origin.z+r.direction.z*t]};
 const hit=(x,y)=>{aim(x,y);const L=ray.intersectObjects(objs.map(o=>o.m),false);return L.length?L[0].object.userData.o:null};
 const say2=t=>{cx.setMsg(t);cx.draw()};
 ST.down=(x,y)=>{grab=null;if(mode!='edit'||cx.busy())return;const o=hit(x,y);if(o)grab={o,x0:o.x,z0:o.z,p:floorAt(x,y),mv:false,ok:true}};
 ST.move=(dx,dy,x,y)=>{if(!grab){cz-=dx*.008;cp=cl(cp-dy*.006,.45,1.3);return}const o=grab.o,p=floorAt(x,y);if(!grab.mv){grab.mv=true;if(sel!==o){select(o);cx.draw()}o.hop=0}
  if(p&&grab.p){const[w,d]=fp(o.id,o.r);o.x=cl(grab.x0+Math.round(p[0]-grab.p[0]),0,n-w);o.z=cl(grab.z0+Math.round(p[1]-grab.p[1]),0,n-d);place(o)}
  o.g.position.y=o.y0+.14;grab.ok=fits(o.id,o.x,o.z,o.r,o);markAt(o,grab.ok?OKC:NGC)};
 const drop=keep=>{const g=grab;grab=null;if(!g||!g.mv)return false;const o=g.o;if(!keep||!g.ok){o.x=g.x0;o.z=g.z0}else if(o.x!=g.x0||o.z!=g.z0)dirty=true;place(o);markAt(sel,YEL);if(keep&&!g.ok)cx.setMsg('そこには置けません。');cx.draw();return true};
 ST.up=tap=>{if(drop(true)||!tap)return;const[x,y]=tap,o=hit(x,y);
  if(mode=='edit'){if(cx.busy())return;select(o&&o!==sel?o:null);cx.setMsg('');cx.draw();return}
  if(o){o.hop=1;tip=plain(o.id);if(tipE&&tipE.isConnected)tipE.textContent=`「${tip}」`;if(calm)speak(SAY[o.id]);else goTo(o,true)}
  else if(av&&av.m.visible){aim(x,y);if(ray.intersectObject(av.m,false).length){av.hop=1;av.path=av.path.slice(0,1);av.face=null;av.wait=3;av.ry=cz;speak(line())}}};
 ST.cancel=()=>{drop(false)};
 ST.pinch=(k,dx=0,dy=0)=>{zk=cl(zk/k,.42,1.25);const s=2*(ST.d||20)*Math.tan(cam.fov*PI/360)/api.frame().vh,fy=dy*s/Math.max(.3,Math.cos(cp));px-=Math.cos(cz)*dx*s+Math.sin(cz)*fy;pz+=Math.sin(cz)*dx*s-Math.cos(cz)*fy};

 // ---- 模様がえ ----
 const inv=()=>{const me=cx.me();return me?me.inv:[]},count=id=>objs.reduce((a,o)=>a+(o.id===id),0),left=id=>(inv()[id]||0)-count(id),life=()=>objs.reduce((a,o)=>a+IT[o.id][9],0)+(rw>=0?IT[rw][9]:0)+(rf>=0?IT[rf][9]:0);
 // 部屋の真ん中に近い空き場所へ置く
 const add=id=>{const C=[],[w0,d0]=fp(id,0);for(let z=0;z<n;z++)for(let x=0;x<n;x++)C.push([x,z]);C.sort((a,b)=>Math.hypot(a[0]+w0/2-n/2,a[1]+d0/2-n/2)-Math.hypot(b[0]+w0/2-n/2,b[1]+d0/2-n/2));
  for(const r of[0,1])for(const[x,z]of C)if(fits(id,x,z,r,null)){const o=make(id,x,z,r);objs.push(o);dirty=true;select(o);return true}return false};
 // 回す: まん中をなるべく動かさず、ぶつかるときは、となりへずらす
 const turn=()=>{const o=sel;if(!o)return false;const[w,d]=fp(o.id,o.r),r=(o.r+1)%4,x0=Math.round(o.x+w/2-d/2),z0=Math.round(o.z+d/2-w/2);
  for(const[dx,dz]of[[0,0],[-1,0],[0,-1],[1,0],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])if(fits(o.id,x0+dx,z0+dz,r,o)){o.x=x0+dx;o.z=z0+dz;o.r=r;place(o);dirty=true;markAt(o,YEL);return true}return false};
 const step=(dx,dz)=>{const o=sel;if(!o||!fits(o.id,o.x+dx,o.z+dz,o.r,o))return false;o.x+=dx;o.z+=dz;place(o);dirty=true;markAt(o,YEL);return true};
 const stow=()=>{const o=sel;if(!o)return;select(null);root.remove(o.g);objs=objs.filter(q=>q!==o);dirty=true};
 const toEdit=()=>{mode='edit';tip='';ask=false;dirty=false;select(null);grid.visible=true;hush();if(av)av.m.visible=false;cx.setMsg('');cx.page();api.wake()};
 const toLook=()=>{const me=cx.me();if(!me){leave();cx.draw();return}mode='look';ask=false;select(null);if(dirty||JSON.stringify([me.n,me.room])!==sig){dirty=false;setRoom(mineData())}else{grid.visible=false;avPut()}cx.page();api.wake()};
 const save=async()=>{const r=await cx.act({a:'room',w:rw,f:rf,p:objs.map(o=>[o.id,o.x,o.z,o.r])},()=>'模様がえを保存しました。');if(r&&r.ok&&on&&mode=='edit'){dirty=true;toLook()}};
 // 画面で見た向きの矢印(部屋を回すと変わる)。[マスの動き, 読み上げる言葉, 矢印] を、左・上・下・右の順に
 const AR=[['→','右'],['↘','右下'],['↓','下'],['↙','左下'],['←','左'],['↖','左上'],['↑','上'],['↗','右上']];
 const arrows=()=>{const L=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>{const rx=dx*Math.cos(cz)-dz*Math.sin(cz),fw=-dx*Math.sin(cz)-dz*Math.cos(cz),a=AR[(Math.round(Math.atan2(-fw,rx)/(PI/4))+8)%8];return[[dx,dz],a[1],a[0],rx,fw]});
  const pickBy=f=>{let b=L[0];for(const q of L)if(f(q)>f(b))b=q;L.splice(L.indexOf(b),1);return b};const lf=pickBy(q=>-q[3]),rt=pickBy(q=>q[3]),up=pickBy(q=>q[4]);return[lf,up,L[0],rt]};
 const padSet=()=>{if(!padB.length)return;arrows().forEach((a,i)=>{const b=padB[i];b.textContent=a[2];b.setAttribute('aria-label',a[1]+'へ動かす');b.onclick=()=>{if(cx.busy())return;if(!step(...a[0]))say2('そちらへは動かせません。');else{cx.setMsg('');cx.draw()}api.wake()}})};

 // ---- 説明欄 ----
 const pic=(id,s=72)=>{const i=el('i','ip');i.style.cssText=`width:${s}px;height:${s}px;background-size:${s*8}px ${s*Math.ceil(NI/8)}px;background-position:${-(id%8)*s}px ${-(id/8|0)*s}px`;return i};
 const nw=t=>el('span','nw',t),title=()=>{const s=cx.shopOf(who);return s?cx.nm(s.na,s.nb)+'の|部屋':'部屋'};
 const stats=(d,lf)=>{const p=el('p','res');p.append(nw(`広さ ${d.n}×${d.n}マス`),'　',nw(`くらし ${nf(lf==null?d.life:lf)}`),'　',nw(`人気 ${nf(d.fame)}`));return p};
 const back=()=>cx.go(mine?'shop':'other');
 const hopB=()=>btn('sb','ほかの部屋を|見に行く',()=>{const s=cx.hop(who);if(s){cx.setOther(s.id);open(s.id);cx.page()}},!cx.hop(who));
 const vLook=()=>{const q=[head(title(),back)],me=cx.me(),tk=cx.tok();
  if(load){q.push(el('p','','部屋を読みこんでいます。'));return q}
  if(bad){q.push(el('p','',bad),hopB());return q}
  q.push(stats(data));
  if(mine){const g=el('div','pair');g.append(btn('go','模様がえ',toEdit),btn('sb','家具を|買う',()=>{mode='buy';pk=-1;gy=0;cx.setMsg('');cx.page()}));q.push(g,say())}
  else if(tk&&me&&!me.out&&!me.gone){const did=me.liked.includes(who);q.push(btn('go',did?'今日はもう|「すてき」を|送りました':me.likes<1?'今日の「すてき」は、|使い切りました':`「すてき」を送る|(今日はあと${me.likes}回)`,async()=>{const r=await cx.act({a:'like',to:who},()=>'「すてき」を送りました。2コインもらいました。');if(r&&r.ok&&data){data.fame=num(r.fame);cx.draw();thank()}},did||me.likes<1),say())}
  else if(!tk)q.push(el('p','res','お店をひらくと、気に入った部屋に「すてき」を送れます。'));
  tipE=el('p','res',tip?`「${tip}」`:data.room[2].length?'家具を押すと、住人がそばへ行きます。部屋は、ひっぱると回ります。':mine?'まだ何も置いていません。「模様がえ」で、持ち物を置けます。':'まだ何も置いていない部屋です。');q.push(tipE);
  if(mine){if(data.n<6)q.push(el('p','res',`お店の大きさが${data.n<5?3:6}になると、部屋が${data.n+1}×${data.n+1}マスに広がります。`))}
  else q.push(btn('sb','この人の|お店を見る',back),hopB());
  q.push(...cx.ranks(1));return q};
 const vEdit=()=>{const q=[],r=el('div','row'),bs=el('div','rb');r.append(tx(el('h2'),'模様がえ'));bs.append(btn('go mini','保存する',save,!dirty),btn('sb mini','やめる',()=>{if(dirty){ask=true;cx.draw()}else toLook()}));r.append(bs);q.push(r);
  if(ask){const g=el('div','pair');g.append(btn('sb','保存しないで|もどる',toLook),btn('sb','つづける',()=>{ask=false;cx.draw()}));q.push(el('p','','変えた所を保存しないで、もどりますか。'),g)}
  q.push(stats(data,life()),say());
  if(sel){const pd=el('div','pad');padB=[0,1,2,3].map(()=>btn('sb',''));oct='';pd.append(...padB,btn('sb','まわす',()=>{if(!turn())say2('ここでは回せません。');else{cx.setMsg('');cx.draw()}api.wake()}),btn('sb','しまう',()=>{stow();cx.setMsg('');cx.draw();api.wake()}));padSet();
   q.push(tx(el('h3'),`えらんだ物|「${IT[sel.id][0]}」`),pd)}
  else q.push(el('p','res',objs.length?'家具を押すと、えらべます。ひっぱると、動かせます。':'下の持ち物を押すと、部屋に置けます。'));
  q.push(el('h3','','持ち物'));const L=[];for(let id=0;id<NI;id++)if(IT[id][2]<2&&left(id)>0)L.push(id);
  if(L.length){const s=el('div','strip');for(const id of L){const b=btn('',null,()=>{if(!add(id))say2('置く場所がありません。');else{cx.setMsg('');cx.draw()}api.wake()}),k=left(id);b.append(pic(id,56),tx(el('span'),IT[id][0]));if(k>1)b.append(el('small','',`×${k}`));b.setAttribute('aria-label',`${plain(id)}を置く`);s.append(b)}q.push(s)}
  else q.push(el('p','res',objs.length?'持ち物は、ぜんぶ部屋に置いてあります。':'持ち物がありません。'));
  if(objs.length){const d=el('details'),g=el('div','chips');d.className='put';d.open=lopen;d.ontoggle=()=>{lopen=d.open};d.append(el('summary','',`置いてある物(${objs.length})`));objs.forEach(o=>{const b=btn('',null,()=>{select(o===sel?null:o);cx.setMsg('');cx.draw();api.wake()});b.append(tx(el('span'),IT[o.id][0]));b.setAttribute('aria-pressed',sel===o);g.append(b)});d.append(g);q.push(d)}
  for(const[kind,t,t0]of[[2,'かべ','はじめのかべ'],[3,'ゆか','はじめのゆか']]){const own=[];for(let id=0;id<NI;id++)if(IT[id][2]==kind&&inv()[id]>0)own.push(id);if(!own.length)continue;const cur=kind==2?rw:rf,g=el('div','chips');
   for(const id of[-1,...own]){const b=btn('',null,()=>{if(kind==2)rw=id;else rf=id;dirty=true;shellUp();cx.draw();api.wake()});b.append(tx(el('span'),id<0?t0:IT[id][0]));b.setAttribute('aria-pressed',cur===id);g.append(b)}q.push(el('h3','',t),g)}
  return q};
 const why=(id,me,have)=>{const I=IT[id];return I[6]>me.lv?`お店の大きさが${I[6]}になると買えます。`:I[7]>=0&&I[7]!==me.type?`${TY[I[7]][0]}の道具です。`:(me.inv[id]||0)>=I[8]?I[8]>1?'これ以上は持てません。':'もう持っています。':have<I[5]?'コインが足りません。':''};
 const vBuy=()=>{const me=cx.me(),have=Math.floor(me.coins+cx.pend()),coin=()=>{const c=el('p','');c.append('つかえるコイン ',el('b','',nf(have)));return c};
  if(pk>=0){const I=IT[pk],own=me.inv[pk]||0,w=why(pk,me,have),q=[head('家具を買う',()=>{pk=-1;cx.setMsg('');cx.page(gy)}),coin()],d=el('div','det'),tt=el('div');
   tt.append(tx(el('b'),I[0]),el('span','',I[2]<2?`大きさ ${I[3]}×${I[4]}マス`:I[2]==2?'部屋のかべを変えます':'部屋のゆかを変えます'),el('span','',`くらし +${I[9]}`),el('span','',I[8]>1?`持っている数 ${own} / ${I[8]}`:own?'持っています':'まだ持っていません'));{const im=pic(pk,112);if(got===pk){got=-1;im.classList.add('pop')}d.append(im,tt)}
   q.push(d,btn(w?'sb':'go',w||`買う|(${nf(I[5])}コイン)`,()=>{const id=pk;cx.act({a:'buy',item:id},()=>{got=id;return`「${plain(id)}」を買いました。`})},!!w));
   if(own)q.push(btn('sb',I[2]<2?'部屋に置く':'部屋に使う',()=>{const id=pk;toEdit();if(I[2]<2){if(left(id)<1)cx.setMsg('もう、ぜんぶ部屋に置いてあります。');else if(!add(id))cx.setMsg('置く場所がありません。')}else{if(I[2]==2)rw=id;else rf=id;dirty=true;shellUp()}cx.draw();api.wake()}));
   q.push(say());return q}
  const q=[head('家具を買う',()=>{mode='look';cx.setMsg('');cx.page()}),coin()],tabs=el('div','tabs');CATS.forEach((t,i)=>{const b=btn('',t,()=>{cat=i;cx.setMsg('');cx.draw()});b.setAttribute('aria-pressed',cat===i);tabs.append(b)});q.push(tabs,say());
  const g=el('div','its');for(let id=0;id<NI;id++){const I=IT[id];if(I[1]!==cat)continue;const own=me.inv[id]||0,lk=I[6]>me.lv||I[7]>=0&&I[7]!==me.type,b=btn(lk?'lk':'',null,()=>{gy=api.$('body').scrollTop;pk=id;cx.setMsg('');cx.page()});
   b.append(pic(id),tx(el('span'),I[0]),el('small','',I[6]>me.lv?`大きさ${I[6]}から`:I[7]>=0&&I[7]!==me.type?TY[I[7]][0]:own>=I[8]?I[8]>1?`${own}個`:'持っています':`${nf(I[5])}コイン`));g.append(b)}
  q.push(g);return q};

 // ---- 出入り ----
 const leave=()=>{if(!on)return;on=false;select(null);grab=null;hush();chat=0;api.stage(null)};
 const open=id=>{init();hush();bubL='';chat=0;const tk=cx.tok(),me=cx.me(),s=cx.shopOf(id),hi=()=>{if(!on||who!==id||load||bad)return;chat=performance.now()+12000+Math.random()*8000;if(mode=='look')speak(HI[mine?0:1][0])};who=id;mine=!!(tk&&me&&tk.id===id&&!me.out&&!me.gone);mode='look';tip=bad='';ask=dirty=false;pk=-1;cz=.7;cp=1;zk=1;px=pz=0;avMake(s?api.look(s.a,s.i):null);
  if(mine){load=false;setRoom(mineData())}else{load=true;sig='';setRoom({n:4,lv:1,room:[-1,-1,[]],life:0,fame:0});
   cx.peek(id).then(r=>{if(!on||who!==id||mine)return;load=false;if(r&&r.ok===1&&isInt(r.n,4,6))setRoom({n:r.n,lv:isInt(r.lv,1,10)?r.lv:1,room:cleanRoom(r.room,r.n),life:num(r.life),fame:num(r.fame)});else bad=r&&r.e=='gone'?'この部屋は、もうありません。':cx.err(r&&r.e);cx.draw();api.wake();setTimeout(hi,700)})}
  if(!on){on=true;api.stage(ST)}else api.wake();if(mine)setTimeout(hi,900)};
 // 点検用(町の __town と同じ役目): 部屋の中身と、マスが画面のどこに見えるか
 window.__room={st:()=>({on,who,mine,mode,n,cell:av&&av.c?[...av.c]:null,w:rw,f:rf,dirty,load,sel:sel?objs.indexOf(sel):-1,objs:objs.map(o=>[o.id,o.x,o.z,o.r]),cam:[cz,cp,zk,px,pz],av:av&&av.c?[av.m.visible,av.m.position.x,av.m.position.z,av.path.length]:null,walls:walls.map(w=>w.u),say:bub&&!bub.hidden&&bub.style.visibility!='hidden'?bub.textContent:''}),talk:()=>{chat=1;api.wake()},
  at:(x,z,y=0)=>{cam.updateMatrixWorld();const v=new T.Vector3(x-n/2,y,z-n/2).project(cam),f=api.frame();return[(v.x+1)/2*f.vw,(1-v.y)/2*f.vh]},look:(z,p,k)=>{cz=z;if(p!=null)cp=p;if(k!=null)zk=k;api.wake()}};
 return{open,leave,get on(){return on},
  view(){if(!on)return null;if(mine){const me=cx.me();if(!me||me.out||me.gone||!cx.tok()){leave();return null}if(mode!='edit'&&!cx.busy()){if(JSON.stringify([me.n,me.room])!==sig)setRoom(mineData());else{data.life=me.life;data.fame=me.fame}}}
   return mode=='edit'?vEdit():mode=='buy'&&mine?vBuy():vLook()}}}
