"use strict";
// 长篇与百日共用 g 和三本日记。sceneFor 只读，随机变动只发生在做决定时。
const stations=Object.create(null);
const stops=['河岸小学','小升初','初中与中考','高中与职教','高三百日','大学与实习','硕士','博士','求职','初为人师','工作以后','末班车'];
function station(id,part,time,image,title,build){
 if(stations[id])throw Error('重复站点 '+id);
 stations[id]={id,part,time,image,title,build};
}
function sceneFor(x){
 const {id,part,time,image,title,build}=stations[x.at];
 const z={id,part,time,image,title,chapter:stops[part],kind:'scene',...build(x)};
 if(!mainRoad(x)&&z.part===4)z.chapter='职校毕业季';
 if(z.part===5&&x.flags.direct)z.chapter='班组实习';
 useDay(x,z);
 if(canClip(x,z)&&x.extra)z.limit++;
 return z;
}
const answer=(label,hint,next,note,fx={},lock='')=>({label,hint,next,note,fx,lock});
const dialogueBeat=(body,answers,extra={})=>({body,answers,...extra});
const pause=(body,answers,extra={})=>dialogueBeat(body,answers,{linger:true,...extra});
const cap5=3;
const statName={heart:'心气',study:'功课',home:'家人信任',cash:'可用零钱',five:'五分钟',craft:'实作',paper:'研究',work:'履历'};
const limit={heart:10,home:10,study:20,five:cap5};
const skillNames=['复盘','接力','蓄力','变通'];
const suitIcon=[5,7,21,0];
const suitWord=['再核一遍','搭一把手','喘口气','换个画法'];
const suitHelp=['接着处理同一件事，多做1步','熟人来帮忙，第一次多做1步','让紧跟着的牌多做1步','换个目标，上一件事也多做1步'];
const skillEnds=['替你改完','我来接手','再赶一趟','替你选好'];
// 1.1 旧日记没有配合计数，保留原有等级。
const grown=(x,k)=>1+Number(x.uses[k]>=2)+Number(x.uses[k]>=5&&(!x.honed||x.honed[k]>=2));
const familiar=x=>maxIx(x.uses);
const knows=(x,thing)=>x.items.includes(thing);
const mainRoad=x=>x.route!=='trade';
const majorName=x=>majors[x.major]?.[1]||x.specialty||'岗位见习';
const bondName={man:'小满',qi:'小齐',bei:'陆小北',min:'梁敏',lin:'林禾',zhou:'小周',yao:'许知遥',tang:'唐穗',chuan:'赵川',ren:'任青'};
function newChild(seed,family=familyDraw(seed)){
 const [h,s,budget]=family;
 const temper=seed%5,style=matchOf[temper];
 const x={at:'gate',profile:drawProfile(seed),origin:seed,chapterSeed:seed,family,temper,style,story:[],items:[],hand:[],picks:[],flags:{},pages:[],
  heart:7,home:Math.round(atmospheres[s][2]/10),cash:budgets[budget][2],study:1,craft:0,paper:0,work:0,
  man:1,bei:0,qi:0,min:0,lin:0,zhou:0,yao:0,uses:[0,0,0,0],honed:[0,0,0,0],five:0,spent:[],echo:null,guide:true,
  major:-1,combo:0,route:'regular',dorm:false,target:0,extra:false,words:''};
 x.uses[style]=1;
 return x;
}
function beginJourney(seed=((Date.now()^Math.floor(Math.random()*1e9))>>>0),name='江禾'){
 g={v:10,name,stage:'journey',seed,origin:seed,life:newChild(seed)};
}
// 再走一遍时只保留开局与已走过的岔路，不带资源、他人台词、玩家手写内容或整份嵌套存档。
function secondTicket(x){
 const paths={};
 for(const row of x.story)if(row.id!=='detour'&&row.id!=='writeBack')paths[row.id]=row.label;
 return {seed:x.origin,name:g.name,profile:startProfile(x.profile||drawProfile(x.origin)),temper:x.temper,guide:x.guide,job:x.job,paths};
}
function rideAgain(old){
 beginJourney(old.seed,old.name);
 resetChild(old.name,old.temper,false);
 if(old.profile)g.life.profile=startProfile(old.profile);
 g.life.guide=old.guide;g.life.previous={job:old.job,paths:old.paths};
}
function resetChild(name,temper,reroll){
 const x=g.life;
 if(x.at!=='gate'||x.picks.length)return;
 g.name=roleName(name);
 if(reroll){
  let seed=g.seed;
  do{seed=(Math.imul(1664525,seed)+1013904223)>>>0;}while(familyDraw(seed).join()===x.family.join());
  beginJourney(seed,g.name);g.life.guide=x.guide;
 }else if(natures[temper]){
  x.temper=temper;x.style=matchOf[temper];x.uses=[0,0,0,0];x.uses[x.style]=1;
 }
}
// 收益只在提交时写入。重排、预览和重读都不写入 xp，也不会把一枚筹码用两次。
function applyLife(x,fx={},changes=[]){
 if(typeof fx==='function')fx=fx(x)||{};
 if(Array.isArray(fx)){for(const f of fx)applyLife(x,f,changes);return changes;}
 for(const [key,value] of Object.entries(fx)){
  if(!value&&value!==0)continue;
  if(key==='set'){Object.assign(x,value);continue;}
  if(key==='flag'){Object.assign(x.flags,value);continue;}
  if(key==='spend'){x.spent.push(value);continue;}
  if(key==='item'){
   for(const obj of [value].flat())if(!knows(x,obj)){x.items.push(obj);changes.push('收好「'+obj+'」');}
   continue;
  }
  if(key==='learn'){ensureProfile(x).trained.push(value);continue;}
  if(key==='grow'){trainGift(x,value,changes);continue;}
  if(key==='honed'){
   if(x.honed)for(const id of value){
    if(x.honed[id]>=2)continue;
    const was=grown(x,id);x.honed[id]++;
    changes.push(skillNames[id]+'配合 '+x.honed[id]+'/2'+(grown(x,id)>was?' · 升至 3 级':''));
   }
   continue;
  }
  if(key==='xp'){
   for(const id of [value].flat()){
    const last=grown(x,id);x.uses[id]++;
    if(grown(x,id)>last)changes.push(skillNames[id]+'升至 '+grown(x,id)+' 级');
   }
   continue;
  }
  const name=statName[key]||bondName[key];
  if(!name)throw Error('长篇事件未知效果 '+key);
  const old=x[key];x[key]=clamp(old+value,limit[key]??9999,0);
  const n=x[key]-old;
  if(n)changes.push(key==='cash'?(n>0?'收到':'花去')+' ¥'+Math.abs(n)+' · 还剩 ¥'+x.cash:name+' '+(n>0?'+':'')+n);
 }
 return changes;
}
function arrive(x,dest){
 x.at=dest;x.inkChoice=null;x.transferStep=null;x.target=0;x.picks=[];x.extra=false;x.flipped=false;x.hand=[];x.circled=[];x.objection='';
 x.chapterSeed=Math.floor(rand()*4294967296);
 const scene=sceneFor(x);
 if(scene.kind==='table')x.hand=dealMoves(x,scene);
}
function chooseLife(z,reply){
 if(!reply||reply.lock)return false;
 const x=g.life;
 const note=reply.note||'',changes=applyLife(x,reply.fx);
 const next=typeof reply.next==='function'?reply.next(x):reply.next;
 const row={id:z.id,part:z.part,time:z.time,title:z.title,image:z.image,label:reply.label,note,changes};
 x.story.push(row);
 if(z.linger||reply.linger){
  x.pause=next;x.echo=null;
 }else{
  x.echo=note||changes.length?row:null;
  advanceJourney(next);
 }
 return true;
}
function advanceJourney(dest){
 const x=g.life;x.pause=null;
 if(dest==='homecoming'&&x.returnTerm)return backToEpilogue(x);
 if(dest==='hundred')return intoHundred(x);
 const next=routeVisit(x,dest);
 if(next==='lateSeat')x.flags.lineDest=dest;
 dest=next;
 if(!detour(x,dest))arrive(x,dest);
}
// 课表、招募、求职、证据取舍等共用带冲突的时段选择器，具体后果由各场景决定。
const planItem=(label,detail,cost=1,group='',lock='')=>({label,detail,cost,group,lock});
function timePlan(body,limit,items,resolve,other={}){
 return {kind:'plan',body,limit,items,resolve,min:1,unit:'格',button:'就这么安排',...other};
}
function planInfo(x,z,p=x.picks){
 const spent=sum(p.map(i=>z.items[i].cost));
 const locks=z.items.map((it,i)=>{
  if(p.includes(i))return '';
  if(it.lock)return it.lock;
  if(it.group&&p.some(j=>z.items[j].group===it.group))return '与「'+z.items[p.find(j=>z.items[j].group===it.group)].label+'」撞期';
  if(spent+it.cost>z.limit)return '超过上限，先撤掉一项';
  return z.block?.(p,i)||'';
 });
 const issue=p.length<z.min?'至少选 '+z.min+' 项':(z.check?.(p,spent)||'');
 return {spent,locks,issue};
}
const suitBoard=(body,turns,targets,finish,other={})=>({kind:'table',body,turns,targets,finish,...other});
const errand=(label,need,hint,fx,miss={},person='')=>({label,need,hint,fx,miss,person});
// 不同学段复用童年四式。首张专长牌必在手，另有1张由种子抽出，熟悉的人可以再借一张。
function dealMoves(x,z){
 const base=[0,1,2,3,x.style,Math.floor(rand()*4)];
 if(x.temper===0||x.home>=7)base.push(Math.floor(rand()*4));
 const gift=z.gift;
 const hand=base.map(k=>({k}));
 const stamp=cardStamp(x);
 if(stamp)hand[4]=stamp;
 if(x.flags.stopWorked&&['hallway','tradeTest'].includes(z.id)){
  const k=x.flags.stopDuty;
  hand[5]={k,gift:stopCrews[k][2]};
 }
 if(gift)hand.push(gift);
 if(x.flags.lineWork>0&&(z.id==='teamJob'||z.id==='motorCoach'||z.id==='transitCoach'||z.id==='firstTeam'))hand.push({k:partnerSkills[lineID(x)],gift:lineOf(x)[1]+'的便签'});
 if(x.ticket)hand.push(x.ticket);
 return hand;
}
function turnCost(x,p){return p.reduce((n,[id],i)=>n+costOfCard(x,id,i),0);}
function timePinned(x,p){
 return p.some(([id])=>x.hand[id].k===2&&x.hand[id].signature===1);
}
function turnsLeft(x,z,p=[]){return z.turns+Number(x.extra)-turnCost(x,p);}
function boardScore(x,z,p=x.picks){
 const progress=counts(z.targets.length),used=[],lines=[];
 const combos=[],bonds=[];
 for(const [id,to] of p){
  const card=x.hand[id],k=card.k,person=z.targets[to].person;
  const prev=used.at(-1);
  let n=1,added=[];
  if(card.once){
   added.push('夹页·'+card.gift);
   if(k===0&&prev?.to===to){n+=2;added.push('再查 +2');}
   if(k===1&&person&&x[person]>=2){progress.forEach((v,j)=>{if(j!==to)progress[j]++;});added.push('其余各 +1');}
   if(k===2)added.push('不占次数');
   if(k===3&&prev&&prev.to!==to){progress[prev.to]+=2;added.push('再补 +2');}
  }else if(card.gift){n++;added.push(card.gift);}
  if(prev?.k===2){n++;added.push('蓄力');}
  if(k===0&&prev?.to===to){n++;added.push('核对');}
  const help=k===1&&(person&&x[person]>=2&&!bonds.includes(person)?person:card.signature!=null&&partnerAtTable(x)?'partner':'');
  if(help){
   n++;bonds.push(help);added.push(help==='home'?'家里帮忙':(help==='partner'?partnerAtTable(x):bondName[help])+'接力');
  }
  if(k===3&&prev&&prev.to!==to){
   progress[prev.to]++;added.push('上一件 +1');
  }
  if(grown(x,k)>=2&&!used.some(c=>c.k===k)&&k===x.style){n++;added.push('拿手');}
  const link=k===0&&prev?.to===to||k===1&&help||k===2&&prev&&prev.k!==2||k===3&&prev&&prev.to!==to;
  if((k===x.style||card.backup)&&grown(x,k)===3&&link&&!used.some(u=>u.expert)){n++;added.push('精通');}
  const extra=stampMove(x,z,card,used,to,progress,help,added);
  n+=extra;
  if(k===0&&card.signature===0&&extra)n=passCorrection(z,to,progress,n,added);
  // 蓄力如果没有打出下一张，就只在当张确实触发精通或冲刺时记为配合。
  const release=k===2&&(added.includes('精通')||extra>0);
  if(release||added.some(t=>['蓄力','核对','上一件 +1'].includes(t)||t.endsWith('接力')||t==='家里帮忙'))combos.push(id);
  used.push({id,k,to,skillLink:k===2?release:!!link,expert:added.includes('精通')});progress[to]+=n;
  if(x.transferStep&&x.transferStep[2]===used.length){const [from,dest]=x.transferStep;progress[from]--;progress[dest]++;added.push('创意 · 转给'+z.targets[dest].label+' 1 步');}
  lines.push({to,n,added});
 }
 const done=z.targets.map((t,i)=>progress[i]>=t.need);
 return {progress,used,lines,combos,done};
}
function finishBoard(x,z){
 const info=boardScore(x,z);
 const {done,used,combos}=info;
 const paid=turnCost(x,x.picks)>z.turns;
 const study=playLesson(x,z,info);
 const fx=[paid?{five:-1,spend:z.targets[used.at(-1).to].label}:null,skillsPractised(x,used),study].filter(Boolean);
 if(info.lines.some(row=>row.added.some(t=>t.includes('冲刺 +3'))))fx.push({heart:-1});
 if(used.some(c=>x.hand[c.id].once))fx.push(clipCost(x,true));
 if(combos.length&&!paid)fx.push({five:1});
 z.targets.forEach((t,i)=>fx.push(done[i]?t.fx:t.miss));
 const result=z.finish(done,info,x);
 result.fx=[...fx,result.fx];
 return result;
}
function travel(action,i){
 if(g.stage!=='journey')return false;
 const x=g.life,z=sceneFor(x),p=x.picks;
 if(x.pause){
  if(action!=='next')return false;
  advanceJourney(x.pause);return true;
 }
 switch(action){
  case 'pick':return chooseLife(z,z.answers?.[i]);
  case 'shift':case 'refile':case 'studySuit':case 'backup':return boardAction(action,x,z);
  case 'clear':x.inkChoice=null;x.transferStep=null;x.picks=[];x.extra=false;x.target=0;return true;
  case 'undo':if(p.length){p.pop();if(z.kind==='table'&&x.inkChoice!=null&&!practiseOptions(x,boardScore(x,z).used).kinds.includes(x.inkChoice))x.inkChoice=null;if(x.transferStep?.[2]>p.length)x.transferStep=null;return true;}return false;
  case 'mark':
   if(z.kind!=='plan'||!z.items[i])return false;
   if(p.includes(i))x.picks=p.filter(n=>n!==i);
   else if(!planInfo(x,z).locks[i])p.push(i);
   else return false;
   return true;
  case 'clip':
   if(!canClip(x,z)||x.extra&&planInfo(x,z).spent>=z.limit)return false;
   x.extra=!x.extra;return true;
  case 'submit':{
   if(z.kind!=='plan'||planInfo(x,z).issue)return false;
   const reply=z.resolve([...p],x);
   if(x.extra&&canClip(x,z)&&planInfo(x,z).spent===z.limit)reply.fx=[clipCost(x),reply.fx];
   return chooseLife(z,reply);
  }
  case 'focus':
   if(z.kind!=='table'||!z.targets[i])return false;
   x.target=i;return true;
  case 'deal':{
   if(!canDeal(x,z,i,p))return false;
   p.push([i,x.target]);return true;
  }
  case 'extra':
   if(z.kind!=='table'||!x.five||turnCost(x,p)>z.turns||timePinned(x,p))return false;
   x.extra=!x.extra;return true;
  case 'bank':
   if(z.kind!=='table'||!p.length)return false;
   return chooseLife(z,finishBoard(x,z));
  case 'flip':if(z.kind!=='flip')return false;x.flipped=!x.flipped;x.picks=[];return true;
  case 'custom':return z.on?.(i,x,z)||false;
  default:return false;
 }
}
