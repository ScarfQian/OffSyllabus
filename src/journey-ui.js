"use strict";
const actionButton=(a,i,body,cls='',disabled=false,key=false)=>button('ride-'+a,i,body,cls,disabled).replace('<button ',key?'<button data-key="yes" ':'<button ');
const iconTicket='<span class="route16">16</span>';
const chips=items=>items.map(t=>'<span>'+esc(t)+'</span>').join('');
const illustrated=n=>n<0?'<i class="asset-river landscape tile"></i>':view(n);
const sign=(t)=>'<span class="stamp">'+esc(t)+'</span>';
const labelRide=(label,sub)=>'<strong>'+esc(label)+'</strong><small>'+esc(sub)+'</small>';
const rideHint=(x,t)=>x.guide&&t?'<div class="teach"><i>?</i><span>'+t+'</span></div>':'';
const smallRow=(top,title)=>'<div class="kicker"><span></span>'+esc(top)+'</div><h2>'+esc(title)+'</h2>';
function journeyScreen(){
 const x=g.life,z=sceneFor(x);
 const panel=x.pause?'pause':z.kind;
 const last=panel==='end';
 backdrop(z.image);
 document.body.dataset.kind=panel;
 const first=z.id==='gate'&&!x.picks.length;
 const hud=`<header class="rail">
 <div class="railLine">${iconTicket}<b>${z.chapter}</b><em></em><span>${z.time}</span></div>
 <div class="railTools">
 ${x.at!=='last'?oldChapterLink():''}
 ${first?actionButton('profile',0,esc(g.name)+' · '+familyLook(x)[0]+'　换开局','editHome'):''}
 ${!first&&!last?actionButton('book',1,'<i>◷</i> '+x.five*5+' 分钟'+(z.part>=4&&!x.career?'　¥ '+x.cash:''),'timeCoin'):''}
 ${x.career?actionButton('book',4,ranks[postedRank(x)]+' · 团队','railLink jobRail'):''}
 ${b('music',music?'音乐开':'音乐关','railLink musicRail')}
 ${actionButton('book',0,'旧书包','railLink')}${b('menu','菜单','railLink')}
 </div></header>`;
 const renderers={intake:intakeView,roster:rosterView,hearing:hearingView,clinic:clinicView,folio:folioView,tape:tapeView,defend:defendView,field:fieldView,pause:scenePause,gate:gateScene,paper:paperScene,clock:clockScene,scene:talkScene,plan:plannerView,subjects:subjectsView,table:cardTableView,flip:flipView,write:questionView,end:ticketEnd};
 return hud+`<main class="routeBoard ${panel==='intake'||panel==='roster'||panel==='hearing'||panel==='clinic'||panel==='folio'||panel==='tape'||panel==='defend'||panel==='field'||panel==='plan'||panel==='table'||panel==='subjects'||last?'fullBoard':''}">
 ${renderers[panel](x,z)}</main>`;
}
function formerPage(x,z){
 const previous=x.previous?.paths[z.id];
 if(!previous||['paper','clock','gate','detour'].includes(z.id))return '';
 return '<details class="prevNote"><summary>翻看上次的选择</summary>'+esc(previous)+'</details>';
}
function textBlock(x,z){
 return `<div class="copy">${smallRow(z.time,z.title)}<p>${esc(z.body)}</p>${z.quote?`<aside>${z.face!=null?portrait(z.face):''}<div><strong>${esc(z.speaker)}</strong><p>${esc(z.quote)}</p></div></aside>`:''}${formerPage(x,z)}</div>`;
}
function echoStrip(x){
 const last=x.echo;
 if(!last)return '';
 return `<div class="echo" role="status"><span>${esc(last.note||last.label)}</span><small>${last.changes.slice(0,3).map(esc).join('　')}</small></div>`;
}
function choicesView(x,z){
 return '<div class="rideOptions">'+z.answers.map((a,i)=>actionButton('pick',i,
  '<em>'+idx(i)+'</em><div>'+labelRide(a.label,a.lock||a.hint)+'</div><span>'+(a.lock?'×':'›')+'</span>',
  'answerBtn'+(a.lock?' dim':''),!!a.lock,true)).join('')+'</div>';
}
function talkScene(x,z){
 return echoStrip(x)+'<section class="paperRide splitRide">'+textBlock(x,z)+choicesView(x,z)+'</section>';
}
function scenePause(x,z){
 const r=x.story.at(-1);
 const dest=x.returnTerm&&x.pause==='homecoming'?'回到原来的日记':x.pause==='hundred'?'高考百日':stations[x.pause].title;
 return `<section class="afterRide">${smallRow(z.time,r.label)}
 <p>${esc(r.note)}</p><div class="afterBottom"><div class="benefitRow">${chips(r.changes)}</div>${actionButton('next',0,'下一站 · '+dest+'　→','gold',false,true)}</div></section>`;
}
function gateScene(x,z){
 const active=x.picks.length;
 return `<section class="paperRide gateRide">
 ${textBlock(x,z)}<div>${isCoached()?'<div class="coachDock"></div>':''}
 <div class="firstHand">${firstCards.map(([a,t,icon],i)=>actionButton('custom',i,
  '<span>'+(active&&i===0?'已打出':idx(i))+'</span>'+art(icon)+labelRide(a,t),
  'firstCard '+(i===0&&!active?'glow':active&&i===0?'down':''),
  active?i===0:i!==0,true)).join('')}</div></div></section>`;
}
function paperScene(x,z){
 return `<section class="paperRide splitRide">${textBlock(x,z)}${actionButton('custom',0,
 `<div class="examPage ${x.picks.length?'drawn':''}">${x.picks.length?view(44):'<div><small>河岸小学　·　随堂练习</small><strong>13 − 8 = 5 <small>（分钟）</small></strong><em>✓</em></div>'}</div><b>${x.picks.length?'和小满一起放学　→':'点一下，翻到背面　↻'}</b>`,'turnPage',false,true)}</section>`;
}
function clockScene(x,z){
 return `<section class="paperRide splitRide timetable">${textBlock(x,z)}<div class="roadTimes">
 ${['过老桥','穿新巷'].map((r,i)=>{
  const checked=x.picks.includes(i);
  return actionButton('custom',i,`<b>${r}</b><div class="roadTicks"><small>走 ${i?8:13} 分钟</small><span style="--time:${(i?8:13)/15*100}%"><i></i></span>${checked?'<em>16:'+(i?'33':'38')+' 到 · 等 '+(i?7:2)+' 分钟</em>':'<em>点这里走一遍</em>'}</div><strong>${checked?'16:40':'? : ?'}</strong>`,'walk '+(checked?'walked':''),checked,true);
 }).join('')}
 ${actionButton('custom',2,x.picks.length===2?'回到站台，等这班车　→':'试过 '+x.picks.length+' / 2 条路','gold',x.picks.length!==2,true)}</div></section>`;
}
function sideSheet(x,z){
 return `<div class="sideSheet"><figure>${illustrated(z.image)}<span>${z.chapter}</span></figure>${textBlock(x,z)}
 ${x.echo?.note?'<div class="prevNote">'+esc(x.echo.note)+'</div>':''}</div>`;
}
function scaleRail(spent,count){
 return '<div class="scaleRail" aria-hidden="true">'+Array.from({length:count},(_,i)=>'<i class="'+(i<spent?'lit':'')+'"></i>').join('')+'</div>';
}
function plannerView(x,z){
 const p=x.picks,{spent,issue,locks}=planInfo(x,z);
 return `<section class="paperRide largeRide ${z.compact?'longPlan':''}">${sideSheet(x,z)}<div class="worksheet">
 <div class="noteTop"><b>已选 ${spent} / ${z.limit} ${z.unit}</b>${scaleRail(spent,z.limit)}${actionButton('clear',0,'清空','pencil',!p.length)}</div>
 ${canClip(x,z)?actionButton('clip',0,'夹页　'+(x.extra?'取消预留「'+esc(x.ticket.gift)+'」':'用「'+esc(x.ticket.gift)+'」多排 1 格')+(x.extra&&spent===z.limit?' · 先撤一项':''),'paperClip'+(x.extra?' applied':''),x.extra&&spent===z.limit):''}
 <div class="planGrid ${z.compact?'compactPlan':''}">${z.items.map((it,i)=>{
  const ix=p.indexOf(i);
  return actionButton('mark',i,`<span>${ix<0?'＋':ix+1}</span><div>${labelRide(it.label,locks[i]||it.detail)}</div>${!z.compact&&it.cost>1?'<em>×'+it.cost+'</em>':''}`,
  'planTile '+(ix>=0?'selected':'')+(locks[i]?' grey':''),!!locks[i],true);
 }).join('')}</div>
 <div class="planTail"><span>${issue&&p.length?esc(issue):z.tip?esc(z.tip(p)):x.guide?'点选要做的事，再点一次撤回。':'选好后提交。'}</span>
 ${actionButton('submit',0,z.button+'　→','gold',!!issue)}</div></div></section>`;
}
function subjectsView(x,z){
 const p=x.picks,n=combinationIndex(p),by=n>=0?collegeIds(n):[];
 const set=(list,offset)=>'<div class="subjectPicks">'+list.map((v,i)=>{
  const j=i+offset;
  return actionButton('custom',j,labelRide(v+' · '+schoolSigns[v][0],schoolSigns[v][1]),'planTile '+(p.includes(j)?'selected':''),j>=2&&!p.includes(j)&&p.filter(k=>k>=2).length===2,true);
 }).join('')+'</div>';
 return `<section class="paperRide largeRide">${sideSheet(x,z)}<div class="worksheet">
 <div class="noteTop"><b>先选一门</b>${actionButton('clear',0,'重新选','pencil')}</div>${set(first,0)}
 <div class="noteTop"><b>再选两门</b></div>${set(extras,2)}
 <div class="eligibility">${n<0?'选好三门，就能看到可报的专业。':'<b>能报 '+by.length+' / '+majors.length+' 个专业</b><p>'+by.map(i=>majors[i][1]).join('、')+'</p><small>本次不符　'+majors.filter((_,i)=>!by.includes(i)).map(m=>m[1]).join('、')+'</small>'}</div>
 <div class="planTail"><span>${n<0?'首选 1 门 · 再选 2 门':combinations[n].join(' / ')}</span>${actionButton('custom',6,'收好新课表　→','gold',n<0)}</div></div></section>`;
}
function cardTableView(x,z){
 const p=x.picks,left=turnsLeft(x,z,p),info=boardScore(x,z),tg=z.targets[x.target];
 const shifts=x.hand.map(({k,gift,once},i)=>{
  const used=p.findIndex(c=>c[0]===i);
  const next=boardScore(x,z,p.concat([[i,x.target]]));
  const n=next.lines.at(-1);
  const move=used>=0?'✓'+(used+1):'+'+n.n+(n.added.includes('再补 +2')?' / +3':n.added.includes('上一件 +1')?' / +1':n.added.includes('其余各 +1')?' / 全':'');
  return actionButton('deal',i,`<div class="moveHead"><small>${skillNames[k]} ${'✦'.repeat(grown(x,k))}</small><b>${move}</b></div>${art(suitIcon[k])}${labelRide(gift||suitWord[k],once?'夹页 · '+pocketHelp[k]:gift?'来自旧经历，额外 +1':suitHelp[k])}`,
    'moveCard suit'+k+(used>=0?' used':'')+(once?' pocket':gift?' gift':'')+(k===x.style?' styleCard':''),used>=0||left<=0,true);
 });
 let helper=left?'正在做「'+tg.label+'」。牌角是这次能走的步数。':'时间用完了。可以收工，也可以撤回重排。';
 if(info.done[x.target]&&left)helper='这一件完成了。点上面另一个目标，再出一张。';
 if(!p.length&&z.tutorial)helper='先试「喘口气」，再对同一件事打「再核一遍」。格子填满就办成了。';
 const recent=info.lines.at(-1);
 const result=info.combos.length?(turnCost(x,p)>z.turns?'时间已经用来加牌':x.five>=cap5?'连携 · 时间已经攒满':'连携 · 收工存 5 分钟'):'出牌配合可存 5 分钟';
 return echoStrip(x)+`<section class="paperRide boardRide">
 <div class="boardTop"><div>${smallRow(z.time,z.title)}<p>${esc(z.body)}</p></div>
 <div class="timeLeft"><b>还可出 ${left} 张</b>${scaleRail(left,z.turns+Number(x.extra))}
 ${actionButton('extra',0,x.extra?'退回 5 分钟':'用 5 分钟加一张','pencil',!x.five||turnCost(x,p)>z.turns)}</div></div>
 <div class="taskRow">${z.targets.map((t,i)=>{
  const yes=info.done[i],v=info.progress[i];
  return actionButton('focus',i,`<div><b>${t.label}</b><em>${yes?'办成了':v+' / '+t.need}</em></div>${scaleRail(v,t.need)}<small>${t.hint}</small>`,'errand '+(x.target===i?'inFocus':'')+(yes?' done':''));
 }).join('')}</div>
 <div class="boardTip"><span>${x.guide?helper:'当前目标　'+tg.label}</span>${actionButton('undo',0,'↶ 撤一张','pencil',!p.length)}</div>
 <div class="playMoves" style="--size:${shifts.length}">${shifts.join('')}</div>
 <div class="planTail"><span aria-live="polite">${recent?z.targets[recent.to].label+' +'+recent.n+' '+recent.added.join(' · ')+'　':''}<b>${result}</b></span>
 ${actionButton('bank',0,'办成 '+info.done.filter(Boolean).length+' 件，收工　→','gold',!p.length)}</div>
 </section>`;
}
function tapeView(x,z){
 const p=x.picks,length=sum(p.map(i=>cuts[i][2]));
 return `<section class="paperRide largeRide cassette">${sideSheet(x,z)}
 <div class="worksheet"><div class="noteTop"><b>母带　00:17</b><small>按点选的顺序拼接 · 再点移除</small></div>
 <div class="tapeTrack">${cuts.map(([stamp,title,len,,k],i)=>{
  const level=[2,4,5,9,4,8,14,7,4,5,10,3,7,5,2,4,6,3];
  return actionButton('custom',i,`<span>${stamp}</span><i>${level.map((n,j)=>'<s style="height:'+((k<0?1:level[(j+3*i)%18])*2)+'px"></s>').join('')}</i><b>${k<0?'已撤回':p.includes(i)?(p.indexOf(i)+1)+' · '+title:title}</b>`,'splice'+(p.includes(i)?' kept':''),k<0,true);
 }).join('')}</div>
 <div class="tapeLog">${cuts.map(([stamp,title,,detail,k])=>'<div><b>'+title+'</b><span>'+detail+'</span></div>').join('')}</div>
 <div class="planTail"><span aria-live="polite">${p.length?length+' 秒 · '+p.map(i=>cuts[i][1]).join(' → '):'还没剪入片段。留空，整盘只给母女听。'}</span>
 ${actionButton('custom',cuts.length,p.length?'剪出公开版　→':'不公开，留给母女　→','gold',false,true)}</div></div></section>`;
}
function defendView(x,z){
 const count=z.lines.length-x.picks.length;
 return `<section class="paperRide largeRide">${sideSheet(x,z)}<div class="worksheet">
 <div class="noteTop"><b>还剩 ${count} / 2 句</b><small>点句子划掉 · 再点恢复</small></div>
 <div class="draftLines">${z.rows.map(i=>actionButton('custom',i,`<b>${x.picks.includes(i)?'↶':'－'}</b><span>${z.lines[i][0]}</span>`,'draftLine'+(x.picks.includes(i)?' crossed':''),false,true)).join('')}</div>
 <div class="planTail"><span aria-live="polite">${esc(x.objection||('这次答辩的范围是「'+x.flags.scope+'」。'))}</span>
 ${actionButton('custom',5,count===2?'念给评委听　→':count>2?'再删 '+(count-2)+' 句':'再恢复 '+(2-count)+' 句','gold',count!==2)}</div>
 </div></section>`;
}
function fieldView(x,z){
 const seen=x.picks,pair=x.circled,left=z.budget-seen.length;
 const notes=z.order.map((id,i)=>{
  const [place,label,note]=z.records[id],open=seen.includes(i),mark=pair.indexOf(i);
  return actionButton('custom',i,`<div><b>${place}</b><em>${mark>=0?'已圈 '+(mark+1):open?'圈上':left?'走访 ↗':'未访'}</em></div>
  <strong>${label}</strong><p>${open?note:'点开查看现场记录'}</p>`,
   'sourceNote '+(open?'opened ':'')+(mark>=0?'marked':''),!open&&!left,true);
 }).join('');
 const help=!seen.length?'先挑两个地点。打开的前两份会自动圈上。':seen.length===1?'再找一份能跟它对照的记录。':pair.length<2?'还要再圈一份记录。':left?seen.length===2?'再查一处可换证据，但会错过内推。':'点开新记录，再点一次就能换入。':seen.length>2?'点未圈的记录可换入，再点已圈的可撤下。':'交稿后仍有机会返工。';
 return `<section class="paperRide largeRide caseSheet">${sideSheet(x,z)}<div class="worksheet">
 <div class="noteTop"><b>可再查 ${left} 处</b>${scaleRail(left,z.budget)}<small>${z.tool?z.tool+' · 多 '+z.bonus+' 处':'两处内交稿有内推'}</small></div>
 <p class="detectRule">哪两份记录合在一起，能解释「${esc(z.title)}」？</p>
 <div class="noteGrid">${notes}</div>
 <div class="footCase"><b>${seen.length<=2?'赶得上内推 · 履历 +1':'留下做现场 · 实作 +1'}</b>
 ${left||x.extra||z.budget===4?'':actionButton('custom',4,x.five?'用 5 分钟再查一处':'手里没有 5 分钟','pencil',!x.five)}</div>
 <div class="planTail"><span aria-live="polite">${help}</span>${actionButton('custom',5,'交出这两份　→','gold',pair.length!==2,true)}</div>
 </div></section>`;
}
function flipView(x,z){
 const k=z.skill;
 return echoStrip(x)+`<section class="paperRide flipRide">${textBlock(x,z)}
 <div class="flipStage">${actionButton('flip',0,`<small>${skillNames[k]}　·　从小用到大</small>${art(x.flipped?15:suitIcon[k])}<strong>${x.flipped?z.back:z.front}</strong><em>↻　${x.flipped?'翻回正面':'翻开背面'}</em>`,'turnCard '+(x.flipped?'back':'onFace'))}
 <small>${esc(x.flipped?z.cost:'翻一翻最熟的牌，看看还能怎样做。')}</small></div>${choicesView(x,z)}</section>`;
}
function questionView(x,z){
 return `<section class="paperRide splitRide">${textBlock(x,z)}<div class="blankPage">
 ${x.schoolWords?'<small>高三那天你写下了「'+esc(x.schoolWords)+'」</small>':''}
 <label for="lastWords">省下的五分钟，后来我拿去……</label>
 <textarea id="lastWords" maxlength="120" rows="2" placeholder="只写给自己，也可以留空">${esc(x.words)}</textarea>
 <div class="planTail">${actionButton('pick',1,'今晚先空着','pencil')}${actionButton('pick',0,'合上日记　→','gold')}</div></div></section>`;
}
function ticketEnd(x,z){
 const r=chapterResult(x),s=x.flags;
 const title=x.career?.finalRole?badgeTitle(x):s.termChoice?termJobs[s.termChoice][1]:s.flip?{tech:'晚五分钟的汽水',office:s.receipt?'对得上的两道齿':'陈皮糖纸',teach:'一页新的记录'}[x.position]:s.sharedEnd?'愿意一起晚一点':'下一班车';
 return `<section class="paperRide lastTicket"><div class="ticketPhoto"><div>${illustrated(x.career?.finalRole?59:s.termChoice?53:41)}</div><strong>${esc(g.name)}　/　${esc(title)}</strong></div>
 <div class="ticketLetter">${smallRow('末班车 · '+x.story.length+' 段记忆',title)}
 <h3>我的去向　·　${esc(r.job)}</h3><p>${esc(z.body)}</p>
 <h3>同行的人</h3><p>${r.who.map(esc).join(' ')}</p>
 <h3>我的问题</h3><p class="lastWords">${x.words?'「'+esc(x.words)+'」':'这一行还空着。今晚决定早点睡。'}</p>
 <small>${x.spent.length?'日记里有 '+x.spent.length+' 个「五分钟」。最后一次留给了「'+esc(x.spent.at(-1))+'」。':'没有人来收这张卷子。'}</small>
 ${x.previous?'<details class="prevNote"><summary>两本日记 · 上一次去了'+esc(x.previous.job||'河岸城')+'</summary>'+x.story.filter(r=>x.previous.paths[r.id]&&x.previous.paths[r.id]!==r.label).map(r=>'<p><b>'+esc(r.title)+'</b>　'+esc(x.previous.paths[r.id])+' → '+esc(r.label)+'</p>').join('')+'</details>':''}
 <div class="lastBtns">${oldChapterLink()}${actionButton('book',0,'翻日记','quiet')}${actionButton('copy',0,'下载纪念册','quiet')}${b('front','回首页','quiet')}${x.story[0]?.id==='gate'?b('sameChild','同一家人再来一次','quiet'):''}${b('journey','新的人生　→','gold')}</div></div>
 </section>`;
}
function travelGuide(){
 const game=mode==='play'&&g.stage==='journey';
 return popup('第一张车票',`<div class="travelGuide">
 <h3>初次来河岸城</h3><p>选「从一年级开始」。先点「看路牌」，再出一张。两张牌配合好，就能省五分钟。开局可以点顶栏的家庭，换名字、性格和家里。决定会自动保存在当前浏览器。</p>
 ${facultyRoad()}
 <h3>事情挤在同一天</h3><p>点一个目标，再点手牌。牌角的数字是这次能推进的步数。填满就办成，剩下的事来不及也能继续。收工前可撤回，点「用 5 分钟」能再打一张。连携后收工可存一次，最多存三次，加牌时不能再存。</p>
 <h3>长大以后</h3><p>旧书包里有你留下的东西、每一站的后果和牌的用法。有时可以翻到牌的背面，再决定要怎么做。高三可以只过几个关键日子，也能从首页「直达高三百日」进入更细的日历。学校、岗位和成绩是游戏设定。</p>
 <p>J 打开旧书包，B 看牌，Esc 打开菜单或关掉弹窗。数字键可选对话或当前手牌。音乐默认关闭。</p>
 ${b('practice','新手教学 · 跟小满练一手','gold')}${game?b(isCoached()?'coachOff':'coachOn',isCoached()?'收起沿途引导':'打开沿途引导','quiet'):''}</div>`);
}
function journeyBook(which=0){
 const x=g.life;
 const tabs=['沿途日记','手里的牌','家人朋友','旧物与信'];
 if(x.career)tabs.push('职称与团队');
 let s='<div class="tabs">'+tabs.map((n,i)=>actionButton('book',i,n,which===i?'gold':'quiet')).join('')+'</div>';
 const header=esc(g.name)+' · '+natures[x.temper][0]+' · '+lines5[x.style][0];
 if(which===0){
  s+='<h3>'+header+'</h3><div class="benefitRow">'+chips(Object.entries(statName).filter(([k])=>k!=='five').map(([k,n])=>n+' '+x[k]))+'</div>';
  if(!x.story.length)s+='<p>今天的决定会写在这里。第一天，先在黄线里面站好。</p>';
  else s+='<div class="storyLog">'+x.story.slice().reverse().map((r,i)=>'<details '+(i<2?'open':'')+'><summary>'+esc(r.time+' · '+r.title)+'</summary><b>'+esc(r.label)+'</b><p>'+esc(r.note)+'</p><small>'+r.changes.map(esc).join('　')+'</small></details>').join('')+'</div>';
 }else if(which===1){
  s+='<h3>'+header+'</h3><p>拿手的打法每次必有一张。每种牌在第 2、5 点熟练时升级。拿手牌到二级后，每场第一次出它多 1 步。其他牌到三级后，换花色时多 1 步。亮金边的旧物牌多 1 步。</p>';
  s+=suitWord.map((name,k)=>`<div class="methodNote">${art(suitIcon[k])}<div><b>${esc(name)} · ${grown(x,k)} 级　${x.uses[k]} 点${x.style===k?' · 拿手':''}</b><p>${suitHelp[k]}。</p></div></div>`).join('');
  if(x.ticket)s+='<p>夹页里有「'+esc(x.ticket.gift)+'」。'+pocketHelp[x.ticket.k]+'。只生效一次，收工才会消耗。也能在标出夹页的日程里多排一格。</p>';
  s+='<p>还存着 '+x.five*5+' 分钟。'+(x.spent.length?'日记里的五分钟有「'+esc(x.spent.join('」「'))+'」。':'先留着，之后可多出一张牌。')+'</p>';
 }else if(which===2){
  s+='<h3>'+familyLook(x)[0]+' · '+familyMode(x)[0]+'</h3><p>'+familyLook(x)[1]+' '+familyMode(x)[1]+'</p><small>'+familyPocket(x)[0]+' · 家人信任 '+x.home+' / 10，达到 7 时多一张手牌。</small>';
  s+='<h3>同行的人</h3><p>同一个目标上，熟悉的人第一次接力多走 1 步。往来达到 2 就能帮忙。</p>';
  s+=Object.entries(bondName).filter(([k])=>x[k]||k==='man'||k==='qi'&&x.flags.gap||k==='min'&&x.flags.liang).map(([k,n])=>'<p><b>'+n+'</b>　'+(k==='qi'&&x.flags.gap?'欠他一次交接':k==='min'&&x.flags.liang==='no'?'只回公事邮件':k==='man'&&quietFriend(x)?'暂时没有联络':'往来 '+x[k])+'</p>').join('');
 }else if(which===4&&x.career){
  s+=crewBook(x);
 }else{
  s+='<h3>舍不得扔的东西</h3><div class="benefitRow">'+chips(x.items)+'</div>';
  if(!x.items.length)s+='<p>书包里有一格是空的，正好装得下今天。</p>';
  if(x.score)s+='<h3>高三 · '+x.score+' 分</h3><p>'+combinations[x.combo].join('、')+'　'+(x.schoolWords?esc(x.schoolWords):'')+'</p>';
  if(x.school)s+='<details><summary>翻开完整百日日记</summary>'+x.school.日记.map(([d,t,n])=>'<p>第 '+d+' 天 · '+esc(t)+'　'+esc(n)+'</p>').join('')+'</details>';
 }
 popup('旧书包',s);
}
function identityPanel(){
 const x=g.life;
 popup('站在黄线里的人',`<div class="familyNow"><div>${view(homePic(x))}</div><h3>${familyLook(x)[0]} · ${familyMode(x)[0]}</h3>
 <p>${familyLook(x)[1]}</p><small>${familyMode(x)[1]}　${familyPocket(x)[0]}</small></div>
 <div class="identity"><label>叫什么<input id="childName" value="${esc(g.name)}" maxlength="8"></label><label>性格<select id="nature">${natures.map(([n],i)=>'<option value="'+i+'" '+(x.temper===i?'selected':'')+'>'+n+' · '+lines5[matchOf[i]][0]+'</option>').join('')}</select></label></div>
 <div class="foot">${actionButton('refresh',0,'换一个家庭','quiet')}${actionButton('accept',0,'就从这里开始','gold')}</div>`,'compact');
}
function rideAction(a,i){
 if(!g||mode!=='play'||g.stage!=='journey')return;
 if(a==='book')return journeyBook(i);
 if(a==='profile')return identityPanel();
 if(a==='copy')return download(tripCopy(g.life),'这题不考-我的一生.json');
 if(a==='accept'||a==='refresh'){
  resetChild($('childName').value,+$('nature').value,a==='refresh');save();render();
  if(a==='refresh')return identityPanel();
  modal.close();return;
 }
 if(!travel(a,i))return;
 save();render();
}
document.addEventListener('input',e=>{
 if(e.target.id==='lastWords'&&g?.stage==='journey'){
  g.life.words=e.target.value;save();
 }
});
