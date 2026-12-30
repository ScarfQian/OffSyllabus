"use strict";
// 打法的两种进阶沿用高三卡名，进入成人牌桌后改成适合多目标的动作。
const signatureRules=[
 ['连查同一件 +2，做完可把多出的 2 步以内给最急的一件','上一件已经办妥，换到新目标 +2'],
 ['有人接力，就给另一件最急的事 +2','换目标且有人接力，所有没做完的事 +1'],
 ['第二张以后打出不占次数，还给下一张蓄力','最后一个时段才出手，额外 +3，心气 −1'],
 ['换目标时，刚离开和现在这件事各多 +1','连续跑三件不同的事，前两件各多 +1，当前 +1']
];
const masteryHint=['连着做同一件','找一个熟人接棒','接在另一种牌后面蓄力','换目标给前一件补步'];
const imprintName=(k,j)=>evolutions[k][j][0];
function partnerAtTable(x){
 const ids=['man','qi','bei','min','lin','zhou','yao','tang','chuan','ren'];
 const key=ids.find(t=>x[t]>=3&&!(t==='qi'&&x.flags.gap)&&!(t==='min'&&x.flags.liang==='no')&&!(t==='man'&&x.flags.quiet));
 return key?bondName[key]:x.home>=7?'家里':'';
}
function cardStamp(x){
 const k=x.style,path=x.specialtyPath?.[k];
 if(path==null)return null;
 return {k,signature:path,title:imprintName(k,path)};
}
station('inscribe',4,'毕业前 · 收拾旧书包',44,'有张牌一直没舍得扔',x=>{
 const k=x.style,p=x.profile,report=x.schoolPractice;
 const old=x.specialtyPath?.[k],best=maxIx(p?.stats||[0,0,0,0]);
 const body=report?'高三亲手出了 '+report.plays+' 张牌，打成 '+report.links+' 次配合。'+(old!=null?'「'+imprintName(k,old)+'」还带着你从前画的星号。':'趁现在，给常用的牌留个新用法。'):
 '橡皮只剩半块，书皮掉了一个角。「'+lines5[k][0]+'」还在夹层里。小满把修正带递给你。「你后来还是这么办事吗？」';
 const pick=(id,j,swap=false)=>{
  const sticky=old===j&&!swap,name=imprintName(id,j),skill=skillNames[id];
  return answer((swap?'转练'+skill+' · ':sticky?'沿用 · ':skill+' · ')+name,signatureRules[id][j]+(sticky?' · 保留 1 次免费换手':''),
   'sendoff','纸角多了一枚印章。以后打「'+name+'」之前，先看一眼角上的步数。'+(swap?'旧本子还带着。':''),
   {set:{specialtyPath:{...x.specialtyPath,[id]:j},style:id},grow:id,xp:id,flag:{inherited:sticky,imprint:name}});
 };
 const list=[pick(k,0),pick(k,1)];
 if(best!==k)list.push(pick(best,(x.chapterSeed>>>11)%2,true));
 return dialogueBeat(body,list,{quote:'每桌多一个用法。打带印章的牌，按牌面条件触发。',speaker:'牌组 · '+lines5[k][0]});
});
// 签名牌每桌只一张。不凭空添加牌，替换原本重复的第五张同类牌。
function costOfCard(x,id,prefix){
 const c=x.hand[id];
 return c.k===2&&(c.once||c.signature===0&&prefix>0)?0:1;
}
function canDeal(x,z,i,p=x.picks){
 const card=x.hand[i];
 return z.kind==='table'&&!!card&&!p.some(pair=>pair[0]===i)&&turnsLeft(x,z,p)>=costOfCard(x,i,p.length);
}
function stampMove(x,z,card,used,to,progress,linked,added){
 const j=card.signature,k=card.k,prev=used.at(-1);
 if(j==null)return 0;
 const change=prev&&prev.to!==to;
 let bonus=0,msg='';
 if(k===0&&prev){
  if(j===0&&!change||j===1&&change&&progress[prev.to]>=z.targets[prev.to].need){bonus=2;msg='额外 +2';}
 }else if(k===1&&linked){
  const rest=z.targets.map((t,i)=>({i,gap:t.need-progress[i]})).filter(t=>t.i!==to&&t.gap>0);
  if(j===0&&rest.length){
   const next=rest.sort((a,b)=>b.gap-a.gap)[0].i;
   progress[next]+=2;msg=z.targets[next].label+' +2';
  }else if(j===1&&change){
   for(const t of rest)progress[t.i]++;
   if(z.targets[to].need>progress[to])bonus++;
   msg='未完的事各 +1';
  }
 }else if(k===2){
  if(j===0&&prev)msg='不占次数';
  if(j===1&&z.turns+Number(x.extra)-turnCost(x,used.map(v=>[v.id,v.to]))===1){bonus=3;msg='冲刺 +3 · 心气 −1';}
 }else if(k===3&&change){
  const last=used.at(-2);
  if(j===0||last&&last.to!==prev.to&&last.to!==to){
   progress[prev.to]++;bonus++;
   if(j===1)progress[last.to]++;
   msg=j===1?'三件各多 +1':'两件各多 +1';
  }
 }
 if(msg)added.push(card.title+' · '+msg);
 return bonus;
}
function passCorrection(z,to,progress,n,added){
 const room=z.targets[to].need-progress[to];
 if(room<=0||room>=n)return n;
 const gaps=z.targets.map((t,j)=>j===to?0:Math.max(t.need-progress[j],0));
 const other=maxIx(gaps),passed=Math.min(gaps[other],n-room,2);
 if(passed){
  progress[other]+=passed;
  added.push('抄给'+z.targets[other].label+' +'+passed);
 }
 return n-passed;
}
function spareStep(x,z,progress,to=x.target){
 if(!lifeGift(x,3)||progress[to]>=z.targets[to].need)return -1;
 return progress.findIndex((v,i)=>i!==to&&v>z.targets[i].need);
}
// 一页练习只装一组配合。先记本局常用的那一门，想改练副手，收工前可以换。
function practiseOptions(x,used){
 const kinds=[];
 used.forEach(({k,skillLink},i)=>{
  if((skillLink||k===2&&i+1<used.length)&&!kinds.includes(k))kinds.push(k);
 });
 const fallback=kinds.includes(x.style)?x.style:kinds[0];
 return {kinds,chosen:kinds.includes(x.inkChoice)?x.inkChoice:fallback};
}
function playLesson(x,z,info){
 const {chosen}=practiseOptions(x,info.used);
 if(chosen==null)return null;
 const key=z.part===9&&x.career?'带组':stops[z.part],prior=x.profile?.trained||[];
 if(prior.some(t=>t.startsWith(key+' · ')))return null;
 return {grow:chosen,learn:key+' · '+knackNames[chosen]};
}
function skillsPractised(x,used){
 const {chosen}=practiseOptions(x,used);
 const xp=new Set(used.map(c=>c.k).filter(k=>x.uses[k]<2||k===chosen));
 return {honed:chosen==null?[]:[chosen],xp:[...xp]};
}
// 第六张可以换成练过的副手。出牌前可循环，回到原牌不消耗随机数。
function backupChoice(x){
 if(x.picks.length||x.hand.length<6||x.hand[5].gift||x.hand[5].signature!=null)return null;
 const c=x.hand[5],origin=c.original??c.k;
 const options=[0,1,2,3].filter(k=>k!==x.style&&grown(x,k)>=2);
 if(!options.length)return null;
 const pos=c.backup?options.indexOf(c.k)+1:0;
 return pos>=options.length?{k:origin}:{k:options[pos],backup:true,original:origin};
}
function boardPreview(x,z){
 const base=boardScore(x,z),current=base.progress;
 const guide=spareStep(x,z,current),offer=guide>=0&&!x.transferStep;
 const remake=x.flags.inherited&&!x.flags.refiled&&!x.picks.length&&x.hand.length>=6&&x.hand[5]?.signature==null&&!x.hand[5]?.backup;
 return {base,current,guide,offer,remake};
}
function boardAction(a,x,z){
 if(z.kind!=='table')return false;
 const {base,offer,guide,remake}=boardPreview(x,z);
 if(a==='studySuit'){
  const {kinds,chosen}=practiseOptions(x,base.used);
  if(kinds.length<2)return false;
  x.inkChoice=kinds[(kinds.indexOf(chosen)+1)%kinds.length];return true;
 }
 if(a==='backup'){
  const choice=backupChoice(x);
  if(!choice)return false;
  x.hand[5]=choice;return true;
 }
 if(a==='shift'){
  if(x.transferStep){x.transferStep=null;return true;}
  if(!offer)return false;
  x.transferStep=[guide,x.target,x.picks.length];return true;
 }
 if(a==='refile'&&remake){
  const prev=x.hand[5].k;
  x.hand[5]={k:(prev+1+(x.chapterSeed%3))%4,gift:'百日旧题'};
  x.flags.refiled=true;return true;
 }
 return false;
}

// 即使毕业后直接去窗口，印章也有用。前两项按顺序配合，第三件事可由同伴或旧方法接上。
const windowRecipes=[
 [2,3,1,'回家前复查副联，一并改掉表格上的小字'],
 [1,0,2,'把大字表的编号印成可撕的两联'],
 [0,3,1,'同事接过快线轮值，替你试印了大字表'],
 [3,1,0,'同事吃过早饭回来，接下了取件快线'],
 [1,3,2,'晚饭时把表格折了个角，次日改成两联'],
 [0,1,2,'最后一班加印两联单，心气 −1'],
 [2,1,0,'分色装订时，顺手给取件人开了快线'],
 [3,0,2,'两位同事换岗，各留一联，号码接上了']
];
const windowRoles=['取件快线','大字表','两联单','回家吃饭'];
function windowStamp(x,p){
 const card=cardStamp(x);
 if(!card)return null;
 const index=2*card.k+card.signature,[a,b,c,story]=windowRecipes[index];
 const fits=p[0]===a&&p[1]===b,earned=fits&&!p.includes(c);
 return {name:card.title,c,earned,story,rush:earned&&index===5,
  hint:'「'+card.title+'」先排 '+windowRoles[a]+' → '+windowRoles[b]+'，追加'+windowRoles[c]+(index===5?'，心气 −1':'')+'。',
  message:earned?'印章接上了 · 另有'+windowRoles[c]+(index===5?' · 心气 −1':''):fits?'这项已手动排过，撤下它能腾时间。':'按点选顺序排班，点已选项能移除。'};
}
