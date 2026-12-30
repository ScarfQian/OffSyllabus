"use strict";
// 人物的抽取独立于故事、家庭与考卷。初始画像是二周目的底稿，训练只改当前值。
const knackNames=['观察','表达','执行','创意'];
const identityLines=[
 ['不填','游然','单人导播席','把车厢里没人注意的座位画进展板'],
 ['女','沈茵','九点四十的灯','和沈茵沿着夜路，找一找亮着灯的地方'],
 ['男','高远','后门的扶杆','两个人怎么开口，说这周实在扛不住']
];
const knackText=[
 ['找出别人略过的细节','走访可手绘现场，返工时能远程核对','答辩时看出一句夸张的话，分工后能预判突发状况'],
 ['让别人听懂，也听见别人','走访可保留口述，返工时能电话核对','职称评议时可多回应一项追问'],
 ['把事排到能做完','排课用夹页扩格，免去额外的心气消耗','独立带组时，第一次改排班不花机动经费'],
 ['换一种办法试试看','牌桌有多余的进度时，可挪 1 步给另一件事','带组可用手绘教具省下一份材料费']
];
function drawProfile(seed,gender=0){
 let r=(seed^0xc1095d47)>>>0;
 const next=limit=>{r^=r<<13;r^=r>>>17;r^=r<<5;return Math.floor((r>>>0)/4294967296*limit);};
 const base=[[5,3,2,2],[5,3,3,1],[5,4,2,1]][next(3)].slice();
 for(let i=3;i>0;i--){const j=next(i+1);[base[j],base[i]]=[base[i],base[j]];}
 return {seed,gender,base,stats:[...base],marks:[0,0,0,0],trained:[],route:0};
}
function redrawProfile(p){
 let next=p;
 do{next=drawProfile((Math.imul(next.seed,1664525)+1013904223)>>>0,p.gender);}
 while(maxIx(next.base)===maxIx(p.base));
 return next;
}
const startProfile=p=>drawProfile(p.seed,p.gender);
const lifeGift=(x,i,threshold=5)=>(x.profile?.stats?.[i]??0)>=threshold;
function ensureProfile(x){
 if(!x.profile)x.profile=drawProfile(x.origin);
 return x.profile;
}
function trainGift(x,value,changes=[]){
 const p=ensureProfile(x);
 for(const i of [value].flat()){
  if(!Number.isInteger(i)||!knackNames[i]||p.stats[i]>=9)continue;
  // 起点相同的练习机会。拿手项每练一次加一点，其余项目到五后两次练习合成一点。
  p.marks??=[0,0,0,0];
  if(p.stats[i]>=5&&i!==maxIx(p.base)&&!p.marks[i]){
   p.marks[i]=1;
   changes.push(knackNames[i]+' · 再练一次升级');
   continue;
  }
  p.marks[i]=0;
  const n=++p.stats[i];
  changes.push(knackNames[i]+' +1'+(n===5||n===8?' · '+knackText[i][n===5?1:2]:''));
 }
}
function profileCopy(x){
 const p=x.profile||drawProfile(x.origin);
 const list=values=>Object.fromEntries(knackNames.map((n,i)=>[n,values[i]]));
 return {性别:identityLines[p.gender][0],初始:list(p.base),现在:list(p.stats),初始特长:knackNames[maxIx(p.base)],再练一次升级:knackNames.filter((_,i)=>p.marks?.[i]),沿途练习:p.trained.slice()};
}
const knackSchool=['下一手优先带上复盘牌','开学多一次邀同学搭手的 5 分钟','第一场学习多一个时段','开学多一次换故事的机会'];
function schoolGift(){
 const x=g.life||g,p=ensureProfile(x),k=maxIx(p.stats);
 if(k===0)g.extra.review=true;
 if(k===1)spare(1);
 if(k===2)g.extra.ap++;
 if(k===3)g.run.rolls++;
 log('带进高三的特长',knackNames[k]+' · '+knackSchool[k]);
}
// 同一场百日只交接一次。旁听、老师代班以及空收工都不会给长篇流派加经验。
function carrySchool(x){
 const report=schoolTraining(),{plays,links,wins,choices,id,path}=report;
 const gained=Number(plays>=3)+Number(links>=1)+Number(links>=4)+Number(wins>=1)+Number(choices>=3&&wins>=2);
 // 旧档里出牌数由原手艺换算。先记下交接前的值，免得毕业纪念册重算时多扣。
 g.method.plays??=plays;
 x.uses[id]+=gained;
 if(x.honed)x.honed[id]=Math.min(2,x.honed[id]+Math.min(links,2));
 x.schoolPractice={...report,gained};
 const notes=['亲手出牌 '+plays+' 张','流派连携 '+links+' 次','实战得手 '+wins+' 次','带回 '+gained+' 点手艺'];
 if(links>=2&&path>=0){
  x.specialtyPath??={};
  x.specialtyPath[id]=path;
  notes.push('带回「'+evolutions[id][path][0]+'」');
 }
 if(gained>=2)trainGift(x,id,notes);
 if(g.run.classes>=2||sum(g.run.job)>=2)trainGift(x,2,notes);
 if(g.questions.filter(q=>q.answer===0||q.fixed).length>=4)trainGift(x,0,notes);
 return notes;
}
const roleName=(value,fallback='江禾')=>Array.from(String(value??'').replace(/[\u0000-\u001f\u007f]/g,'').trim()).slice(0,8).join('')||fallback;

function teacherProfile(x,d){
 // 章节直达保留开局画像。把此前练习标明是角色前情，在进入办公室时才加入当前能力。
 x.profile=d.profile;x.temper=d.temper;
 const key=maxIx(x.profile.base),previous=x.style;
 x.profile.stats[key]+=3;
 x.profile.trained.push('教师前情 · '+knackNames[key]+' +3');
 const next=matchOf[x.temper];
 if(next!==previous){
  x.uses[next]=x.uses[previous];x.uses[previous]=2;
  x.honed[next]=x.honed[previous];x.honed[previous]=0;
  x.specialtyPath={[next]:x.specialtyPath[previous]};
  x.style=next;
 }
}
