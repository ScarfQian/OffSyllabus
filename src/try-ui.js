"use strict";
// 与长篇共用出牌结算。只拿练习中的五张牌，不触碰正在玩的日记、抽牌或随机数。
let rehearsal=null;
const delivery={
 kind:'table',turns:3,targets:[
  {label:'校广播改稿',need:4,person:'yao'},
  {label:'等小满一起走',need:2,person:'man'},
  {label:'交还录音笔',need:2,person:'qi'}
 ]
};
const lastShift={
 kind:'table',turns:3,targets:[
  {label:'核对末班时刻',need:6},
  {label:'请小满试播',need:3,person:'man'},
  {label:'替新人交班',need:2}
 ]
};
const shiftLetters=[
 ['站长留下一张铅笔画的问号。','站牌上添了一行小字，周日的车晚七分钟。'],
 ['小满保存了草稿。末班车先用旧广播。','小满把语速放慢，阿姨这次听清了站名。'],
 ['值班长陪新人又走了一趟。','新人把帽子戴正，头一回独自按亮了发车灯。']
];
function draftTrial(style,branch,night=false){
 const x={style,night,uses:[1,1,1,1],picks:[],target:0,extra:false,man:3,qi:2,yao:2,flags:{},home:4,
  specialtyPath:{[style]:branch},hand:[0,1,2,3].map(k=>({k}))};
 x.uses[style]=5;
 x.hand.push(cardStamp(x));
 return x;
}
const finishLines=[
 ['广播站没来得及改稿。又念成了「河岸小雪」。','播音员在「小学」两个字下画了双横线。'],
 ['小满发来一张后窗的照片，写着「明天见」。','你们又坐在老位子，鞋尖并着鞋尖。'],
 ['小齐发来语音，说明天早读给他也行。','小齐接过录音笔，顺手按停了还在走的秒表。']
];
function renderRehearsal(keep=false){
 const x=rehearsal,k=x.style,card=x.hand[4],p=x.picks,z=x.night?lastShift:delivery;
 const info=boardScore(x,z),remain=turnsLeft(x,z,p),last=info.lines.at(-1);
 const method=skillNames.map((n,i)=>button('inkKind',i,n,i===k?'chosen':'')).join('');
 const sub=evolutions[k].map(([n],j)=>button('inkPath',j,n,j===card.signature?'chosen':'')).join('');
 const finish=x.settled;
 const targets=z.targets.map((t,i)=>button('inkFocus',i,`<div><b>${t.label}</b><em>${info.done[i]?'✓':info.progress[i]+'/'+t.need}</em></div>${scaleRail(info.progress[i],t.need)}`,'errand'+(i===x.target?' inFocus':'')+(info.done[i]?' done':''),finish)).join('');
 const hand=x.hand.map(({k,gift,title,signature},i)=>{
  const used=p.findIndex(a=>a[0]===i),z2=boardScore(x,z,p.concat([[i,x.target]]));
  const val=z2.lines.at(-1),extra=sum(z2.progress)-sum(info.progress)-val.n;
  const gain=(costOfCard(x,i,p.length)?'':'免 ')+'+'+val.n+(extra?' / +'+extra:'');
  return button('inkDeal',i,`<div class="moveHead"><small>${title?'印章':skillNames[k]}</small><b>${used>=0?'✓ '+(used+1):gain}</b></div>${art(suitIcon[k])}<strong>${title||suitWord[k]}</strong><small>${title?masteryHint[k]:suitHelp[k]}</small>`,'moveCard suit'+k+(used>=0?' used':'')+(title?' inked':''),!canDeal(x,z,i));
 }).join('');
 const hit=info.lines.some(row=>row.added.some(t=>t.startsWith(card.title)));
 const clock=turnCost(x,p)>z.turns,pin=timePinned(x,p);
 const msg=last?z.targets[last.to].label+' +'+last.n+(last.added.length?' · '+last.added.join('、'):''):'先选上面一件事，再出牌。斜线后面是帮别处走的步数。';
 const recap=info.done.map((ok,i)=>(x.night?shiftLetters:finishLines)[i][Number(ok)]).join(' ');
 const bottom=finish?`<div class="inkReport"><b>办成了 ${info.done.filter(Boolean).length} 件 · ${hit?'触发了「'+card.title+'」':'还没用出印章的配合'}</b>
  <p>${recap}</p><p>${clock?'用了攒下的五分钟。':info.combos.length?'有配合，能存下五分钟。':'没有用去额外时间。'}${k===2&&card.signature===1&&hit?' 最后一棒少 1 点心气。':''}</p></div>
  <div class="trialFeet">${b('inkAgain','重排这手牌','gold')}${button('inkPath',1-card.signature,'试试另一种进阶','quiet')}${b('close','结束试打','quiet')}</div>`:
  `<div class="inkStatus" aria-live="polite">${msg}</div><div class="trialHand">${hand}</div>
  <div class="trialFeet"><b>余 ${remain} 次</b>${b('inkUndo','撤一张','quiet',!p.length)}
  ${b('inkSpend',pin?'冲刺时间已定':x.extra?'退回 5 分钟':'用 5 分钟加一次','pencil',clock||pin)}
  ${b('inkDone','收工，看看后来','gold',!p.length)}</div>`;
 popup((x.night?'夜班交接':'放学前')+' · 自由练牌',`<section class="practiceBoard">
  <div class="inkTabs"><div>${method}</div><div>${sub}</div></div>
  <div class="inkHint"><b>${card.title}</b>　${signatureRules[k][card.signature]}。<small>三级拿手牌首次多走 1 步，首次打成拿手配合再多 1 步。</small></div>
  <div class="trialTasks">${targets}</div>${bottom}
  <div class="trialNote">${b('inkBoard','换题 · '+(x.night?'放学前':'夜班交接'),'quiet')}<span>${x.night?'只有小满能接力，可用五分钟加时':'换打法会重开这手牌'} · 不写入日记</span>${b('practice','回到基础教学','link')}</div></section>`,'trialModal freeTrial',keep);
}
function inkTrialAction(a,i){
 if(a==='inkTry'){
  const x=mode==='play'?g.life:null,k=x?.style??(mode==='play'?g.method?.id:0)??0;
  rehearsal=draftTrial(k,x?.specialtyPath?.[k]??0);
  return renderRehearsal();
 }
 if(!modal.open||!modal.classList.contains('freeTrial')||!rehearsal)return;
 const x=rehearsal,p=x.picks,z=x.night?lastShift:delivery;
 if(a==='inkBoard')rehearsal=draftTrial(x.style,x.hand[4].signature,!x.night);
 else if(a==='inkKind'&&evolutions[i])rehearsal=draftTrial(i,x.hand[4].signature,x.night);
 else if(a==='inkPath'&&evolutions[x.style][i])rehearsal=draftTrial(x.style,i,x.night);
 else if(a==='inkAgain')rehearsal=draftTrial(x.style,x.hand[4].signature,x.night);
 else if(x.settled)return;
 else if(a==='inkSpend'&&turnCost(x,p)<=z.turns&&!timePinned(x,p))x.extra=!x.extra;
 else if(a==='inkFocus'&&z.targets[i])x.target=i;
 else if(a==='inkDeal'&&canDeal(x,z,i))p.push([i,x.target]);
 else if(a==='inkUndo'&&p.length)p.pop();
 else if(a==='inkDone'&&p.length)x.settled=true;
 else return;
 renderRehearsal(!x.settled&&a!=='inkAgain');
}
