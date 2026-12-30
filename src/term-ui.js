"use strict";
function oldChapterLink(){
 return canResumeTerm(g)?b('oldTerm','补玩首聘与晋升','gold copyTerm'):'';
}
function openTerm(a,i){
 const free=slots.indexOf(null);
 if(a==='termIntro'||a==='oldTerm'||a==='careerIntro'){
  const later=a==='careerIntro',intro=a!=='oldTerm';
  const program=later?secondTermStarts:termStarts;
  const back=slots.map((s,j)=>canResumeTerm(s)?button('termStart',3+j,'<b>接着第 '+(j+1)+' 本日记 · '+esc(s.name)+'</b><small>从两周后的回信继续，最后回到旧日记停下的地方。</small>','termPath prior'):'').join('');
  const opts=intro?program.map(([title,detail],j)=>button('termStart',j+(later?6:0),'<b>'+title+'</b><small>'+detail+'</small>','termPath')).join(''):'';
  popup(later?'青椒篇　·　职称与团队':intro?'青椒篇　·　第一届学生':'从那封回信接着写',`<div class="termIntro">
  <div class="helloTerm">${view(later?57:52)}<div><b>河岸学院</b>　${later?'第二聘期':'青年教师'}</div></div>
  ${intro?'<div class="phaseTabs">'+b('termIntro','从首聘开始',later?'quiet':'activePhase')+b('careerIntro','职称与带组',later?'activePhase':'quiet')+'</div>':''}
  <p>${later?'选一段首聘已通过的前情，从讲师开始。评副教授、排项目经费、带两名硕士生和一位同事。任职满五学年后，还能再申报高一级职称。':intro?'同事们把刚入职的青年教师叫作「青椒」。你和导师组一起带两名学生。陪他们走到毕业。选择续聘，还能评职称、组建团队。':'当年，林禾和小周的故事只写到那封回信。你可以从这里接着带他们到毕业、参加考核，留校可以接着评职称、带组。最后再翻回原来的结尾。'}</p>
  <small>${free>=0?'另存到第 '+(free+1)+' 本空白日记，保留原有进度。':'三本日记都已满。本次只能临时试演，回首页或刷新后不保留这段进度。'}</small>
  ${back&&!later?'<h3>沿用旧日记的经历</h3>'+back:''}
  ${intro?'<h3>'+(later?'选择第二聘期的起点':'选一段前情直接入职')+'</h3><div class="termPaths">'+opts+'</div>':''}
  ${intro?facultyRoad():''}
  </div>`,'termPicker');
  return;
 }
 if(a!=='termStart'||!modal.open||!modal.classList.contains('termPicker'))return;
 if(i===6||i===7)beginSecondTerm(i-6,((Date.now()^Math.floor(Math.random()*1e9))>>>0));
 else if(i>=3){if(!resumeTerm(slots[i-3]))return;}
 else if(termStarts[i])beginTerm(i,((Date.now()^Math.floor(Math.random()*1e9))>>>0));
 else return;
 slot=free;mode='play';startingJourney=false;replayPending=null;modal.close();save();render();
 if(slot<0)toast('临时试演 · 不写入日记');
}
function clinicView(x,z){
 const {rows,choices,cost,limit,issue}=z.desk;
 const groups=rows.map(([name,event,reason,items],j)=>`<div class="officeRow">
  <div class="officeName"><strong>${name}</strong><b>${event}</b><small>${reason}</small></div>
  <div class="officeWays">${items.map(([title,n,tip],k)=>{
   const id=3*j+k,sel=choices[j]===id;
   return actionButton('custom',id,`<em>${sel?'✓ ':''}${n?n+' 格':'不占时间'}</em>${labelRide(title,tip)}`,'mentorWay'+(sel?' choseWay':''),false,true);
  }).join('')}</div></div>`).join('');
 const extra=x.five?actionButton('custom',9,x.extra?'退回 5 分钟':'用 5 分钟加一格','pencil'):'';
 return `<section class="paperRide termPaper">
 <div class="termBanner"><div>${smallRow(z.time,z.title)}<p>${z.body}</p></div>
 <div class="officeTime"><strong class="${cost>limit?'alertTime':''}">${cost} / ${limit} 格</strong>${scaleRail(Math.min(cost,limit),limit)}${extra}</div></div>
 <div class="officeHours">${groups}</div>
 <div class="planTail"><span aria-live="polite">${issue||'都排好了。'+(cost>3?'确认后会使用五分钟。':cost<=1?'空出两格休息，心气额外 +1。':'没有用到的五分钟会保留。')}</span>
 ${actionButton('custom',10,'发出时间表　→','gold',!!issue)}</div></section>`;
}
function folioView(x,z){
 const {docs,items,pass,need}=z.folder;
 const rows=docs.map(({kind,title,detail},i)=>{
  const picked=x.picks.indexOf(i);
  return actionButton('custom',i,`<em>${picked===-1?'＋':'✓ '+(picked+1)}　${['教学','研究','共建'][kind]}</em>${labelRide(title,detail)}`,
   'mentorWay dossier doc'+kind+(picked===-1?'':' choseWay'),picked===-1&&items.length===2,true);
 }).join('');
 return `<section class="paperRide termPaper annual">
  <div class="termIntroCol"><div class="briefPic">${view(54)}</div>${smallRow(z.time,z.title)}<p>${esc(z.body)}</p>
  <div class="filePack"><b>档案袋　${items.length} / 2</b>${[0,1].map(i=>'<span>'+idx(i)+'　'+(items[i]?.title||'待放入')+'</span>').join('')}</div></div>
  <div class="briefCase"><div class="fileGrid">${rows||'<p>这一期还没有可交的记录。可以递一份说明，向学院申请补评。</p>'}</div>
  <div class="planTail"><span aria-live="polite">${pass?'两类材料齐全。':('还缺'+need.join('和')+'。')}</span>${actionButton('custom',9,pass?'送交评审　→':docs.length?'按现有材料交　→':'递交说明　→','gold',!items.length&&!!docs.length)}</div></div>
  </section>`;
}
function termHint(x,z){
 if(z.id==='termReturn'){
  const p=x.picks,left=reviewGaps(x);
  if(!left.length)return noteFor('材料齐了','可以递交。拿到邀请后，再决定留不留下。','ride-submit');
  const {locks}=planInfo(x,z);
  const fill=[0,2,1].find(i=>!p.includes(i)&&!locks[i]&&reviewGaps(x,p.concat(i)).length<left.length);
  if(fill!=null)return noteFor('补评',left.length===2?'两项都缺，互听课和社区试讲刚好三格。':'还缺'+left[0]+'，点亮框的安排能补上。','ride-mark',fill);
  const drop=p.find(i=>reviewGaps(x,p.filter(k=>k!==i)).length===left.length)??p[0];
  return noteFor('再排一次','现在交将不续聘。可以先点已选项腾出时间，再补缺项。','ride-mark',drop);
 }
 const next=(title,t,i)=>noteFor(title,t,'ride-custom',i);
 if(z.kind==='clinic'){
  const {choices,cost,limit}=z.desk;
  const k=choices.findIndex(n=>n==null);
  if(cost>limit)return next('时间超了',x.five&&!x.extra?'改选花费更少的办法，或多用五分钟。':'每行都能替换，改成占用更少的安排。',x.five&&!x.extra?9:choices.find(n=>n%3!==0));
  if(k>=0)return next('分配时间','每行选一项。已经学会的事可以放心让学生自己做。点同一行的其他项能替换。',k*3);
  return next('最后看看','还有想陪他们做的事吗？确认后就去答辩和面试。',10);
 }
 if(z.kind==='folio'){
  const {docs,pass}=z.folder;
  if(!docs.length)return next('递交说明','这次没有可交的记录，先递说明，再决定要不要补评。',9);
  if(pass)return next('准备好了','核对档案袋，再送交学院。',9);
  if(x.picks.length===2)return next('同类材料','两份属于同一类要求。可以点亮着的材料撤下，也能先交再补评。',x.picks[1]);
  const other=docs.findIndex((d,i)=>!x.picks.includes(i)&&(!x.picks.length?d.kind===0:(d.kind===0)!==(docs[x.picks[0]].kind===0)));
  return next('装档案','点材料放入，再点撤回。一份教学，加一份研究或共建。现有材料不齐可以补评。',other<0?x.picks.length?9:0:other);
 }
 return null;
}
