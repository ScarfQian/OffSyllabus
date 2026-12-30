"use strict";
// 登记表里的数据先放草稿里。关掉窗口不会占日记，也不会改掉正在玩的这一本。
let pupilDraft=null;
const blankSeed=()=>((Date.now()^Math.floor(Math.random()*1e9))>>>0);
function openPupil(source,onAccept,kind='child'){
 const {seed,family,temper,name,profile}=source;
 pupilDraft={seed,family,temper,name:name||'江禾',profile:startProfile(profile||drawProfile(seed)),onAccept,kind};
 drawPupil(false);
}
function knackBars(p,live=false){
 const best=maxIx(p.stats);
 return `<div class="knacks">${knackNames.map((n,i)=>{
  const k=p.stats[i];
  return `<div class="knackRow ${k>=5?'hasKnack':''}"><b>${n}</b><span aria-hidden="true">${Array.from({length:9},(_,j)=>j<k?'<i></i>':'<em></em>').join('')}</span><strong>${k}</strong><small>${live&&k!==p.base[i]?'起初 '+p.base[i]:best===i?'拿手':k>=5?'熟悉':''}</small></div>`;
 }).join('')}</div>`;
}
function drawPupil(keep){
 const d=pupilDraft,p=d.profile,[h,s,t]=d.family,k=maxIx(p.base);
 const [sex,pal,title,voice]=identityLines[p.gender];
 const teacher=d.kind==='teacher',school=d.kind==='school';
 const changesHome=!teacher&&!school;
 const info=teacher?'教师篇带着入职前的练习。开始时，起步天赋最高的一项从 5 升到 8。':households[h][1];
 const caption=teacher?'河岸学院 · 教师证':school?'河岸中学 · 学生证':'河岸小学 · 入学登记';
 const note=teacher?'直达教师篇，从这次值班认识'+pal+'。':school?'高三直达，继续人生后有机会认识'+pal+'。':voice+'。';
 popup(caption,`<div class="rollPage">
  <div class="rollPicture"><div>${view(teacher?52:18+h)}<span>${iconTicket} ${teacher?'新来的老师':households[h][0]}</span></div>
  <div class="rollText"><b>${atmospheres[s][0]}　·　${budgets[t][0]}</b><p>${info}</p>${changesHome?actionButton('refresh',0,'换一个家庭','quiet'):''}</div></div>
  <div class="rollWrite">
   <div class="rollName"><label>姓名<input id="childName" maxlength="8" value="${esc(d.name)}" autocomplete="off" placeholder="最多 8 个字"></label>
    <div><small>性别</small><div class="sexTabs" role="group" aria-label="性别">${[1,2,0].map(i=>button('roleGender',i,identityLines[i][0],i===p.gender?'chosen':'').replace('<button ','<button aria-pressed="'+(p.gender===i)+'" ')).join('')}</div></div>
   </div>
   <div class="roleThread"><b>${pal} · ${title}</b><small>${note} 不限制选科、求职或职称。</small></div>
   <label class="rollTemper">性格<select id="nature">${natures.map(([n],i)=>'<option value="'+i+'" '+(d.temper===i?'selected':'')+'>'+n+' · '+lines5[matchOf[i]][0]+'</option>').join('')}</select></label>
   <div class="rollTitle"><b>起步天赋</b>${b('roleReroll','↻　重抽天赋','quiet')}</div>
   ${knackBars(p)}
   <div class="rollPerk" aria-live="polite"><b>${knackNames[k]} · ${knackText[k][0]}</b><small>${school?knackSchool[k]:teacher?(k===0?'分工排好后，预判雨夜哪一项会出问题':knackText[k][2])+'（教师前情）':knackText[k][1]}。能力上限为 9。</small></div>
  </div>
 </div>
 <div class="rollDone"><small>重抽只换天赋。开始后可在菜单改名。</small>${actionButton('accept',0,teacher?'去办公室　→':school?'看看我的家　→':'就从这里开始　→','gold')}</div>`,'pupilCard',keep);
}
function readPupil(){
 if(!pupilDraft||!modal.open||!modal.classList.contains('pupilCard'))return false;
 pupilDraft.name=$('childName').value;
 pupilDraft.temper=+$('nature').value;
 return true;
}
function pupilAction(a,i){
 if(a==='roleDetails')return showPupil();
 if(a==='roleRename'&&$('myNewName')&&mode==='play'){
  const name=roleName($('myNewName').value,g.name);
  g.name=name;
  if(g.life?.school)g.life.school.姓名=name;
  modal.close();save();render();toast('日记上写着「'+name+'」');return;
 }
 if(!readPupil())return;
 const d=pupilDraft;
 if(a==='accept'){
  d.name=roleName(d.name);
  pupilDraft=null;modal.close();d.onAccept(d);return;
 }
 if(a==='refresh'&&d.kind==='child'){
  const current=d.family.join();
  do{d.seed=(Math.imul(d.seed,1664525)+1013904223)>>>0;d.family=familyDraw(d.seed);}while(current===d.family.join());
 }else if(a==='roleGender'&&identityLines[i])d.profile.gender=i;
 else if(a==='roleReroll')d.profile=redrawProfile(d.profile);
 else return;
 drawPupil(true);
 modal.querySelector('[data-a="'+(a==='refresh'?'ride-refresh':a)+'"][data-i="'+i+'"]')?.focus({preventScroll:true});
}
function registerChild(i,again=false){
 const seed=again?g.life.origin:blankSeed(),x=again?g.life:newChild(seed);
 const source={seed,family:x.family,temper:x.temper,name:again?g.name:'江禾',profile:x.profile};
 openPupil(source,d=>{
  const previous=again&&d.seed===x.origin?x.previous:null;
  beginJourney(d.seed,d.name);
  resetChild(d.name,d.temper,false);
  g.life.profile=d.profile;
  if(again)g.life.guide=x.guide;
  if(previous)g.life.previous=previous;
  slot=i;mode='play';startingJourney=false;replayPending=null;save();render();
 });
}
function registerSchool(i=slot){
 openPupil(setupData,d=>{
  slot=i;
  Object.assign(setupData,{name:d.name,temper:d.temper,profile:d.profile});
  mode='family';render();
 },'school');
}
function registerTeacher(i,free){
 const seed=blankSeed(),x=newChild(seed);
 openPupil({...x,seed},d=>{
  if(i>=6)beginSecondTerm(i-6,d.seed);else beginTerm(i,d.seed);
  teacherProfile(g.life,d);g.name=d.name;
  slot=free;mode='play';startingJourney=false;replayPending=null;save();render();
  if(slot<0)toast('临时试演 · 不写入日记');
 },'teacher');
}
function showPupil(){
 if(mode!=='play')return;
 const x=g.life||g,p=ensureProfile(x),[gender,pal,title]=identityLines[p.gender];
 popup('我的成长　／　'+gender,`<div class="pupilDetails">
 <div class="pickName"><label>日记署名<input maxlength="8" id="myNewName" autocomplete="off" value="${esc(g.name)}"></label>${b('roleRename','保存名字','gold')}</div>
 <div class="roleThread"><b>${pal} · ${title}</b><small>${esc(x.flags?.lineNote||'同一班 16 路，后来会在哪站再见呢？')}</small></div>
 ${knackBars(p,true)}
 <small>起步拿手的${knackNames[maxIx(p.base)]}每练一次加 1。其他能力练到 5 后，每两次加 1。每个学段第一次记下配合也能练对应能力。</small>
 <div class="knackMap">${knackNames.map((n,i)=>'<div><b>'+n+(p.marks?.[i]?' · 再练一次升级':'')+'</b><small>'+['连着复盘同一件事','请熟人接力','蓄力后打出下一张','换目标再用变通'][i]+'</small>'+[5,8].map((k,j)=>'<small class="'+(p.stats[i]>=k?'hasKnack':'')+'">'+(p.stats[i]>=k?'✓ ':k+' · ')+knackText[i][j+1]+'</small>').join('')+'</div>').join('')}</div>
 ${p.trained.length?'<div class="benefitRow">'+chips(p.trained.slice(-5))+'</div>':''}
 </div>`,'pupilNotes');
}
function windowView(x,z){
 const p=x.picks,stop=z.fixed||p.length===2;
 const panes=windowNames.map((name,i)=>{
  const open=z.checked.includes(i);
  const words=open?i===z.loose?'咔哒，扣好了':'这里关着':z.look&&i===z.loose?'窗帘在动':stop?'没查':'检查插销';
  return actionButton('custom',i,`<span class="windowLight"><i></i></span><strong>${name}</strong><small>${words}</small>`,'checkWindow'+(open?' shutPane':''),stop||open,true);
 }).join('');
 const task=z.fixed?p.length===1?'风停了。最后一局还赶得上。':'风停了。下楼还能换一张画片。':stop?'风还没停。现在下楼，周一可能得来收拾。':(z.look?'观察 · ':'')+z.hint+'。';
 return `<section class="paperRide splitRide windowRoom">
 <div>${textBlock(x,z)}<div class="chalkNote">${art(5)}<div><b>操场封场前，还能查 ${2-p.length} 扇</b><p aria-live="polite">${task}</p></div></div></div>
 <div class="windowTasks"><div class="windowGrid">${panes}</div>
 ${z.canAsk&&!stop?actionButton('custom',4,(x.flags.tug?'那天你拉过他':x.bei>=2?'分过山楂片':'表达拿手')+' · 喊小北帮忙找漏风的窗','pairDuty',false,true):''}
 <div class="dutyFoot">${!z.fixed&&p.length?actionButton('custom',6,'留下检查到底','quiet',false,true):''}
 ${actionButton('custom',5,z.fixed?(p.length===1?'红旗挂好，去拍画片 →':'红旗挂好，去换画片 →'):'去操场，留到周一','gold',!p.length,true)}</div></div>
 </section>`;
}

function replyDeskView(x,z){
 const {choices,log,left,total,next,free,limit,proof}=z.desk;
 const offer=choices.some(t=>!t.lock&&t.fee===0);
 const slip=(c)=>{
  const {n,i,fee,lock}=c,done=x.picks.indexOf(i);
  return actionButton('custom',i,`<span class="paperPath"><b>${n[0]}</b> → <b>${n[1]}</b></span>
  <span><strong>${n[2]}</strong><small>${n[3]}</small></span><em>${done!==-1?'第 '+(done+1)+' 张':lock||(fee?'占一晚':'接上了 · 0 晚')}</em>`,'slipNote'+(!lock&&!fee?' noNight':'')+(done>=0?' filed':''),!!lock,true);
 };
 const list=log.map(({id,fee},j)=>`<li class="${fee?'':'matches'}"><b>${fee?'第 '+sum(log.slice(0,j+1).map(c=>c.fee))+' 晚':'接上'}</b><span>${choices[id].n[2]}</span></li>`).join('');
 const info=proof.boundary&&x.flags.water?'样本内描述可用':x.flags.water?'未核授权，暂用公开材料':'本轮只有公开材料';
 return `<section class="paperRide crewSheet replyDesk">
 <div class="teamTop"><div class="teamPicture">${view(z.image)}</div><div>${smallRow(z.time,z.title)}<p>${esc(z.body)}</p></div></div>
 <div class="replyRows"><div class="slipPad">${choices.map(slip).join('')}</div>
 <aside class="replyRail">
 <b>还剩 ${left} / ${total} 晚　·　已接 ${free} / ${limit} 次</b>
 <ol>${list||'<li>先拿一张便签，把它贴到这里。</li>'}</ol>
 <p aria-live="polite">${offer?'下张接「'+next+'」开头的便签。':!log.length?'「档案 → 底稿」可以接「底稿 → …」。':left?'可以另起一晚。':'还有想办的事可以调整次序。'}</p>
 <small>${esc(z.speaker)}　${esc(z.quote)}</small>
 <div class="pair">${actionButton('custom',5,'撤一张','quiet',!log.length,true)}${x.five?actionButton('custom',6,x.extra?'退回 5 分钟':'用 5 分钟换班','pencil',x.extra&&!left,true):''}</div>
 </aside></div>
 <div class="planTail"><span>${info}${proof.replayed?' · 试讲少一格':''}${proof.taught?' · 带教少一步':''}</span>
 ${actionButton('custom',7,'寄出回信　→','gold',!log.length,true)}</div>
 </section>`;
}
