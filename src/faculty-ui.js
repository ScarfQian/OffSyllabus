"use strict";
function crewControl(id,body,cls,off=false,label=''){
 const html=actionButton('custom',id,body,cls,off);
 return label?html.replace('<button ','<button aria-label="'+esc(label)+'" '):html;
}
function rosterView(x,z){
 const a=x.career,d=z.sheet;
 const rows=d.jobs.map(t=>{
  const j=t.j;
  const options=groupMembers.map((m,i)=>{
   const curr=t.id===i,where=d.jobs.find(v=>v.id===i&&v.j!==j),bonus=i===a.convener;
   const marker=m.wish===j?'想学':m.skill[j]===2?'拿手':'新手';
   const html=`<strong>${curr?'✓ ':''}${m.name} <em>+${m.skill[j]+Number(bonus)}</em></strong>
   <small>${where?'换岗 · ':bonus?'轮值 · ':''}${marker}</small>`;
   return crewControl(j*3+i,html,'memberPick'+(curr?' assigned':'')+(where?' borrowed':''),false,t.title+'，'+m.name+'，'+marker+'，准备 '+(m.skill[j]+Number(bonus))+' 格'+(curr?'，已选':''));
  }).join('');
  const bonus=x.five||x.flags.lineWork===3?crewControl(15+j,t.coach?'✓ 退回陪练':x.flags.lineWork===3?'轮班 +1':'陪练 +1','pairUp'+(t.coach?' coaching':''),false,(t.coach?'撤销':'安排')+t.title+'的五分钟陪练'):'';
  const cost=`<div class="grantControl">
   ${crewControl(12+j,'−','lessGrant',!t.grant,'减少一份'+t.title+'经费')}<b>${t.grant} 份</b>${crewControl(9+j,'＋','moreGrant',!d.left||t.grant>=3,'增加一份'+t.title+'经费')}
  </div>`;
  return `<div class="dutyLine${t.ready?' dutyReady':''}">
   <div class="jobTitle"><small>${idx(j)}　目标 ${t.need} 格</small><strong>${t.title}</strong>${t.prepaid?'<small>已预付 1 格</small>':''}${t.prop?'<small>创意 · 教具 +1</small>':''}</div>
   <div class="DutyNames">${options}</div><div class="dutyCost">${cost}${bonus}</div>
   <div class="dutyWork">${scaleRail(Math.min(t.need,t.work),t.need)}<b>${!t.who?'等人来':t.ready?'✓ 就绪'+(t.work>t.need&&t.grant+Number(t.coach)?' · 可省 '+Math.min(t.grant+Number(t.coach),t.work-t.need)+' 格':''):'差 '+(t.need-t.work)+' 格'}</b></div>
  </div>`;
 }).join('');
 const lead=groupMembers[a.convener].name+'轮值，多 1 格。'+(d.staffed&&lifeGift(x,0,8)?'观察 · 留意「'+groupTasks[d.risk]+'」。':'');
 const issue=!d.staffed?'三行都要选人。点已经在别处的人能换岗。':d.count<3?'有 '+(3-d.count)+' 项没准备好，可以先出发。':'三个岗位都准备好了。';
 const learning=d.jobs.filter(t=>t.wish).length;
 const book=x.flags.lineWork===3?(d.coaching>=0?'高远帮你换班，这次陪练不花五分钟。':'有高远的轮换单，可免费陪练一项。'):d.coaching>=0?'预留五分钟陪练「'+groupTasks[d.coaching]+'」，确认后扣除。':x.five?'五分钟可陪练一项。':'没有额外的五分钟。';
 return `<section class="paperRide crewSheet">
 <div class="teamTop">
 <div class="teamPicture">${view(57)}</div>
 <div>${smallRow(z.chapter+'　·　'+z.time,z.title)}<p>${z.body}</p></div>
 <div class="alloc"><strong>剩 ${d.left} / ${a.budget} 份</strong>${scaleRail(d.left,a.budget)}<small>留下的经费可应急</small></div>
 </div>
 <div class="dutyLegend"><span>${lead}${book}</span>${actionButton('clear',0,'重新排','pencil',!x.picks.length)}</div>
 <div class="dutyTable">${rows}</div>
 <div class="planTail"><span aria-live="polite">${issue}${d.staffed?learning?' '+learning+' 人能试试自己想学的事。':' 还没有人分到想学的工作。':''}</span>${crewControl(18,'发出分工　→','gold',!d.staffed)}</div>
 </section>`;
}
function intakeView(x,z){
 const a=x.career,d=z.inbox;
 const letters=d.rows.map(({id,peer,way},j)=>{
  const student=projectInvites(a)[id],partner=groupMembers[id].name;
  const options=[
   [a.role==='lead'?'我来带一学期':'和任青共同指导','每周三见 · 留下带教记录'],
   ['请'+partner+'来示范',peer?'带一次'+student.topic+' · 不占周三':partner+'还没学会带新人'],
   [id===1?'约社区走访日':'邀请来听公开课','告诉对方时间和地点']
  ];
  const choices=options.map(([title,detail],i)=>crewControl(j*3+i,`<em>${way===i?'✓':i===1&&!peer?'×':idx(i)}</em><span>${labelRide(title,detail)}</span>`,'mentorWay casePiece'+(way===i?' choseWay':''),i===1&&!peer,student.name+'，'+title+'，'+detail+(way===i?'，已选':''))).join('');
  return `<section><div class="newLetter"><h3>${student.name}　·　${student.topic}</h3><p>${student.line}</p></div>${choices}</section>`;
 }).join('');
 return `<section class="paperRide crewSheet hearingSheet intakeSheet">
 <div class="teamTop"><div class="teamPicture">${view(z.image)}</div><div>${smallRow(z.chapter+' · '+z.time,z.title)}<p>${z.body}</p></div></div>
 <div class="evidencePair">${letters}</div>
 <div class="planTail"><span aria-live="polite">${d.issue||(d.mine?'给自己留出每周三，带完这一个学期。':'周三留给自己，心气 +1。')}</span>${crewControl(6,'寄出两封回信　→','gold',!!d.issue)}</div>
 </section>`;
}
function postedRank(x){
 const a=x.career;
 return a.finalRank??(a.rank+Number(x.at==='newBadge'&&!!a.promoted));
}
function hearingView(x,z){
 const a=x.career,f=z.file;
 const works=claimLabels(a).map((label,j)=>{
  const reason=!a.done[j]?'本期没有做完':!isCoached()?'原件已归档':f.open[j]?'符合方向，有原始记录':'不属于这次方向';
  return crewControl(j,`<em>${f.task===j?'✓ ':''}${reason}</em><span>${labelRide(label,caseNotes[j])}</span>`,'mentorWay casePiece'+(f.task===j?' choseWay':''));
 }).join('');
 const names=groupMembers.map((m,i)=>{
  const job=a.crew.indexOf(i);
  return crewControl(i+3,`<em>${f.id===i?'✓ ':''}${m.post}</em><span>${labelRide(m.name,isCoached()?groupTasks[job]+(job===a.rescue?' · 由你补位':' · '+caseNotes[job]):['记下现场没料到的事','别人换了条件再做一遍','听完一堂课，背面留了便签'][job]+(job===a.rescue?' · 你收尾':''))}</span>`,'mentorWay casePiece'+(f.id===i?' choseWay':''));
 }).join('');
 const issue=!f.complete?'两栏各选一项，再点可撤下。':!isCoached()?'可翻「团队」核对当年分工。材料不齐会延后一轮。':f.pass?'代表作、分工和带教经历能对上。':'还缺'+f.needs.join('和')+'。按此提交会延后一轮。';
 return `<section class="paperRide crewSheet hearingSheet">
 <div class="teamTop"><div class="teamPicture">${view(56)}</div><div>${smallRow(z.time+' · 申报'+nextRank(a),z.title)}<p>${z.body}</p></div></div>
 <div class="witnessRow"><strong>${ranks[a.rank]}　→　${nextRank(a)}</strong><span>${z.note}　${a.absence}</span></div>
 <div class="evidencePair"><section><h3>01　我的代表作</h3>${works}</section><section><h3>02　原始分工页</h3>${names}</section></div>
 <div class="planTail"><span aria-live="polite">${issue}</span><div class="pair">${crewControl(7,'本轮不申报','quiet')}${crewControl(6,'送交同行　→','gold',!f.complete)}</div></div>
 </section>`;
}
function crewBook(x){
 const a=x.career;
 const role=a.finalRole||a.role||(a.hadGroup?'lead':'share');
 const now=postName(postedRank(x),role);
 const summary=`<h3>${now}</h3><p>${tracks[a.track]}型　·　${a.review||'准备申报副教授'}</p>`;
 const reason=a.promoted==null?'':`<p>下一轮评议　${a.request}。${a.promoted?'获聘'+nextRank(a)+'。':'保留现职。'}</p>`;
 if(a.budget==null)return summary+'<p>留校后的教学、团队和职称会分别记在这里。申报条件是河岸学院的故事设定。</p>';
 const roster=groupMembers.map((m,i)=>{
  const job=a.crew?.indexOf(i)??-1;
  const jobNote=job<0?'等你分工':groupTasks[job]+' · '+a.funds[job]+' 份'+(a.coach===job?' · 陪练':'')+(a.done[job]?(a.rescue===job?' · 老师补位':' · 完成'):' · 未完成');
  return `<div class="staffLine"><b>${m.name}　${m.post}${a.convener===i?'　· 轮值':''}</b><p>「${a.project&&i===1?'我想跟着社区居民跑现场。':m.request}」</p><span>${jobNote}${(a.mentors?.[i]||a.joint&&i===1)?'　· 能带新人':''}</span></div>`;
 }).join('');
 const mail=a.mail?'<h3>项目招新 · 两封回信</h3>'+a.mail.map(r=>'<p>'+projectInvites(a)[r.id].name+' · '+mailDecision(a,r)+'。'+projectInvites(a)[r.id].after[r.way]+'</p>').join(''):'';
 return summary+reason+`<h3>小满桥项目 · ${projectOf(a).name}　·　${a.ceiling??a.budget} 份额度</h3><p>${a.scope?esc(a.scope)+'。':''}${a.reserve!=null?'剩 '+a.reserve+' 份。':'学院经费不从个人零钱支出。'}${a.storm?'雨夜 · '+a.storm+'。':''}${a.absence?'现场交接 · '+a.absence+'。':''}</p>${roster}${mail}`;
}
// 所有提示只读当前方案，资格和缺项与实际结算来自同一套函数。
function crewCue(x,z){
 const d=z.sheet,pick=(s,i)=>noteFor('团队分工',s,'ride-custom',i);
 const row=d.jobs.find(t=>!t.who);
 if(row){
  const unused=groupMembers.map((m,i)=>i).filter(i=>!d.jobs.some(t=>t.id===i));
  const wish=unused.find(i=>groupMembers[i].wish===row.j);
  const best=wish??unused.sort((i,k)=>groupMembers[k].skill[row.j]-groupMembers[i].skill[row.j])[0];
  return pick('先给「'+row.title+'」选人。拿手的做得快，想学的完成后更容易带新人。',3*row.j+best);
 }
 const short=d.jobs.find(t=>!t.ready),waste=d.jobs.find(t=>t.work>t.need&&(t.grant||t.coach));
 if(short){
  if(d.left&&short.grant<3)return pick('点加号给「'+short.title+'」拨经费。留一份，突发事件时还能用。',short.j+9);
  if(waste)return pick('「'+waste.title+'」多出一格，先收回，再挪给需要的人。',waste.j+(waste.grant?12:15));
  if((x.five||x.flags.lineWork===3)&&d.coaching<0)return pick(x.flags.lineWork===3?'有轮换单，可免费陪练一次。':'可陪练一次，发出分工才花五分钟。也可以调换人选。',short.j+15);
  return pick('有工作还没备好。可以换岗，也可以先出发，途中再补。',18);
 }
 if(waste)return pick('都够了。「'+waste.title+'」多出一格，可先收回。',waste.j+(waste.grant?12:15));
 return pick(d.left?'准备好了。留下的经费可以应急。':'都够了，没有机动经费。想换岗可以直接点另一位。',18);
}
function careerHint(x,z){
 const p=x.picks,a=x.career;
 if(z.kind==='roster')return crewCue(x,z);
 if(z.id==='rankDoor')return noteFor('评副教授','两条路都能晋升。点选一个方向，再准备相应的代表作。','ride-pick');
 if(z.id==='rankPlan'||z.id==='oneMoreYear'||z.id==='rankAgain'){
  const early=z.id==='rankPlan',must=early?[0,a.track?2:1]:z.id==='rankAgain'?rankFixes.flatMap(([n],i)=>firstDefects(a).includes(n)?[i]:[]):['本方向有记录的代表作','相应的分工页','带新人的实例',null,creditGap].flatMap((s,i)=>a.reviewNeeds.includes(s)?[i]:[]);
  const {locks}=planInfo(x,z),i=must.find(i=>!p.includes(i));
  if(i==null)return noteFor('准备齐了','余下的时间可以自由安排，提交后查看评审。','ride-submit');
  const spare=p.find(j=>!must.includes(j));
  return locks[i]?noteFor('时间不够','可点已选项腾时间，或按现有情况提交。','ride-mark',spare):
   noteFor('准备材料','还需要「'+z.items[i].label+'」。点击已选项可以撤下。','ride-mark',i);
 }
 if(z.id==='groupOffer')return noteFor('带组资格','职称与带组分开。已接手可继续主持，还没有经验可以先试带。','ride-pick');
 if(z.id==='staffMeet')return noteFor('选轮值','三个人都在组里。选谁来协调，谁就多 1 格准备。','ride-pick');
 if(z.kind==='intake'){
  const d=z.inbox,missing=d.rows.findIndex(r=>r.way<0);
  const prompt=(line,i)=>noteFor('招新回信',line,'ride-custom',i);
  if(d.mine>1)return prompt('周三只能带一人。可以请伙伴示范或推荐公开活动。',d.rows[1].peer?4:5);
  if(missing<0)return prompt('现在可以寄信。两封回信都会留在「团队」里。',6);
  const row=d.rows[missing];
  return prompt('为'+projectInvites(a)[row.id].name+'选一份回复。再点一次可以撤回。',3*missing+(!d.mine?0:row.peer?1:2));
 }
 if(z.kind==='hearing'){
  const f=z.file,primary=rankAim(x),active=f.open[primary]?primary:f.open.findIndex(Boolean);
  const aim=(title,s,i)=>noteFor(title,s,'ride-custom',i);
  if(f.task<0)return aim('第一栏','选自己做过的代表作。'+(active>=0?'亮框的记录符合方向。':'这次没有合适的成品，可以先送审听反馈。'),active<0?primary:active);
  if(active>=0&&!f.open[f.task])return aim('换一份','这份尚未完成或不合方向，点亮框可换一份。',active);
  if(!f.match)return aim('核对分工','选这项工作最初分给的那个人。点顶栏的「团队」能查看当年排班。',3+a.crew[f.task]);
  return aim('同行评议',f.pass?'材料能互相印证，可以送审。':'还缺'+f.needs.join('和')+'，现有材料可先听反馈。',6);
 }
 return null;
}
