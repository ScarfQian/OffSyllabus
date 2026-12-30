"use strict";
// 练习只借用长篇的结算函数，不创建日记，不消耗正式局的随机序列。
const trialSteps=[
 ['先选一件事','点「认清站牌」。要填满 4 格，手里只有 3 张牌。','task',0],
 ['给下一张牌蓄力','点「喘口气」。这次走 1 步，下一张会多走 1 步。','card',0],
 ['连着做同一件事','点「再核一遍」。基础 1 步，蓄力和核对各加 1 步。','card',1],
 ['换个目标','站牌已经找到了。点「等一等小满」，把最后一张牌留给她。','task',1],
 ['熟人能来接力','点「搭一把手」。小满认得你，这一张能走 2 步。','card',2],
 ['两件事都办到啦','点「收工」。打出配合还能存 5 分钟，往后忙不过来时可以多出一张。','finish',0]
];
let lessonPage=0;
function practice(n=0){
 lessonPage=n;
 const x={hand:[{k:2},{k:0},{k:1}],uses:[1,1,1,1],style:0,man:2,picks:[]};
 const z={targets:[{label:'认清站牌',need:4},{label:'等一等小满',need:2,person:'man'}]};
 let aim=-1;
 for(const [,,key,id] of trialSteps.slice(0,n)){
  if(key==='task')aim=id;
  if(key==='card')x.picks.push([id,aim]);
 }
 const detail=boardScore(x,z),done=n===trialSteps.length;
 const [title,hint,kind,id]=trialSteps[n]||['下一班车，留给你决定','校门口的一张牌只能做一件事。长大以后，卡牌会跟着你的经历变化。'];
 const press=(key,j,body,cls)=>{
  const live=kind===key&&j===id;
  return button('practiceStep',n,body,cls+(live?' coachAim':''),!live);
 };
 const rows=z.targets.map((t,i)=>press('task',i,`<div><b>${t.label}</b><em>${detail.done[i]?'✓ 办成了':detail.progress[i]+' / '+t.need}</em></div>${scaleRail(detail.progress[i],t.need)}`,'errand'+(i===aim?' inFocus':'')+(detail.done[i]?' done':''))).join('');
 const hand=x.hand.map(({k},i)=>{
  const used=x.picks.findIndex(a=>a[0]===i),val=used<0?boardScore(x,z,[...x.picks,[i,Math.max(0,aim)]]).lines.at(-1):detail.lines[used];
  return press('card',i,`<div class="moveHead"><small>${skillNames[k]}</small><b>${used<0?'+':'✓ +'}${val.n}</b></div>${art(suitIcon[k])}<strong>${suitWord[k]}</strong><small>${suitHelp[k]}</small>`,'moveCard suit'+k+(used<0?'':' used'));
 }).join('');
 const close=mode==='play'?go('回到刚才那一步','close'):go('从一年级开始','journey')+b('new','直达高三百日','quiet')+b('termIntro','直达青椒篇','quiet');
 const body=done?`<div class="trialWin"><div>${view(40)}</div><h3>你们赶上了同一班车。</h3>
 <p>小满从书包里摸出一包饼干，掰开一块。大一点的半块塞进了你手里。</p>
 <p>先选目标，再出牌。换目标、撤一张都可以。高三的牌左上角是消耗的时段，最下方写着能帮上什么忙。</p>
 <div class="foot">${b('inkTry','自由练牌 · 换一种打法','quiet')}<div class="pair">${close}</div></div></div>`:
 `<div class="trialTalk">${portrait(0)}<div><small>小满陪你练　·　${n+1} / 6</small><h3>${title}</h3><p>${hint}</p></div></div>
 <div class="trialTasks">${rows}</div><div class="trialHand">${hand}</div>
 <div class="trialFeet">${button('practiceBack',n,'上一步','quiet',!n)}<span>还可出 ${3-x.picks.length} 张</span>${press('finish',0,'收工　→','gold')}</div>`;
 popup('新手教学　·　放学路上',`<section class="practiceBoard">${body}<div class="trialNote">不占日记，不影响进度。${done?b('practice','再练一次','link'):b('inkTry','自由练牌','link')}${b('close',done?'关闭练习':'跳过教学','link')}</div></section>`,'trialModal');
 modal.querySelector('.coachAim,.trialWin .gold')?.focus({preventScroll:true});
}
function handlePractice(a,i){
 if(a==='practice')practice();
 else if(modal.open&&modal.classList.contains('trialModal')&&i===lessonPage){
  if(a==='practiceStep'&&i<trialSteps.length)practice(i+1);
  if(a==='practiceBack'&&i>0)practice(i-1);
 }
}
// 路线说明按需展开，读者自己决定要不要提前看职业门槛。
function facultyRoad(){
 const x=mode==='play'?g.life:null;
 const part=mode!=='play'?-1:g.stage==='journey'?stations[x.at]?.part:4;
 const route=[
  [4,'先去读书','普高可以只过关键日子，也能展开高三百日。走职校或读高职，记得继续升学，在招聘会前选「准备升本」。'],
  [5,'毕业前留意十月','排两格「准备统一考试」，或修完先修课、攒到 2 点研究，同时选导师推荐和毕业作品。四月选择读研。错过报名还可以当助研，下一年再考。'],
  [6,'给实验室留一张卡','离组时把「方法说明」做完，再申请博士。来不及，先做半年科研助理也能补上。'],
  [8,'从答辩室到讲台','答辩后选「准备高校试讲」，含试讲奖励需有 4 点研究，延期则要 5 点。收到回信选「河岸学院 · 讲师」。错过试讲或点数不够，也可以申请两年博士后再回来。'],
  [9,'首聘三年','第一年陪学生答辩、面试。第二年试着把一件事交给别人。考核时带上一份教学记录，再加一份研究或共建记录。想评职称，拿到邀请后选续聘或独立带组。'],
  [9,'职称与团队','选岗位方向，改一门课，再补相应的试用或复做。暂留讲师也能先带组。分工时一人负责一件事，帮队友学会带新人。任职满五学年后，把代表作和对应分工页交给同行，再争取高一级职称。']
 ];
 const at=part<0||x?.position&&x.position!=='teach'?-1:part===9&&(x.career||x.at==='rankDoor')?route.length-1:route.findIndex(([last])=>part<=last);
 return `<details class="teacherRoad"><summary>怎样从一年级走到青椒篇？</summary><ol>${route.map(([,title,detail],j)=>`<li${at===j?' aria-current="step"':''}><b>${title}${at===j?'　· 你在这里':''}</b><p>${detail}</p></li>`).join('')}</ol></details>`;
}
const isCoached=()=>g.life?.guide??g.guide??true;
function toggleCoach(on){
 if(g.life)g.life.guide=on;
 g.guide=on;
 modal.close();
 save();render();
 if(!on)toast('引导已收起。菜单里能随时打开。');
}
const pointTo=(action,i)=>'[data-a="'+action+'"]'+(i==null?'':'[data-i="'+i+'"]')+':enabled';
const noteFor=(title,hint,action,i)=>({title,hint,aim:action?pointTo(action,i):''});
function longBoardHint(x,z){
 const p=x.picks,{done,progress,used}=boardScore(x,z),to=x.target,t=z.targets[to];
 if(x.transferStep==null&&spareStep(x,z,progress)>=0)return noteFor('创意 · 多出一步','点借步，把别处多出来的 1 步挪过来。不用出牌。','ride-shift');
 const zero=x.hand.findIndex((c,i)=>canDeal(x,z,i)&&costOfCard(x,i,p.length)===0);
 if(!turnsLeft(x,z,p)&&zero>=0&&!done.every(Boolean))return noteFor('还可打免费牌','先点一件没完成的事，再用带「免」字的牌。','ride-deal',zero);
 if(x.inkChoice==null&&(!turnsLeft(x,z,p)||done.every(Boolean))&&practiseOptions(x,used).kinds.length>1)
  return noteFor('这次练哪一门','收工旁能切换要记下的配合。只练一门，想好了就收工。','ride-studySuit');
 if(!turnsLeft(x,z,p)||done.every(Boolean))return noteFor('收工','目标不用全做完。满意就收工，想重排可先撤一张。','ride-bank');
 if(done[to])return noteFor('换目标','「'+t.label+'」已完成。点另一件还没完成的事，再出牌。','ride-focus',done.indexOf(false));
 const cards=x.hand.map((card,i)=>({i,card})).filter(({i})=>!p.some(a=>a[0]===i));
 if(!cards.length)return noteFor('收工','手牌用完了，可以收工或撤回。','ride-bank');
 const last=p.at(-1);
 const options=cards.map(({i,card})=>{
  const v=boardScore(x,z,p.concat([[i,to]])),n=v.lines.at(-1).n;
  return {i,n,card,score:Math.min(n,t.need-progress[to])*2+Number(card.k===2&&turnsLeft(x,z,p)>1)};
 });
 const trial=z.tutorial&&!p.length&&t.need-progress[to]>=3&&!to;
 const ink=options.find(o=>o.card.signature!=null&&o.n>=2);
 const ideal=ink||(!z.tutorial?null:trial?options.find(m=>m.card.k===2):last&&last[1]===to&&x.hand[last[0]].k===2?options.find(m=>m.card.k===0):null);
 const {i,n,card}=ideal||options.sort((a,b)=>b.score-a.score)[0];
 return noteFor(p.length?'看牌角':'先选目标','正在做「'+t.label+'」。试试「'+(card.title||card.gift||suitWord[card.k])+'」+'+n+' 格'+(card.k===2?'，下一张还能多走一步。':'。点其他目标也能换过去。'),'ride-deal',i);
}
function routeHint(){
 const x=g.life,z=sceneFor(x),p=x.picks;
 if(x.pause)return z.id==='waiting'?noteFor('这次的结果','变化已记进旧书包。点「下一站」接着走。','ride-next'):null;
 if(z.id==='rankDoor'||x.career&&z.part===9){
  const advice=careerHint(x,z);
  if(advice)return advice;
 }
 if(z.kind==='clinic'||z.kind==='folio'||z.id==='termReturn')return termHint(x,z);
 switch(z.kind){
  case 'proof':{
   const d=z.desk,link=d.choices.find(c=>!c.lock&&!c.fee);
   if(link)return noteFor('顺路办','现在能接「'+d.next+'」。点击同样开头的便签，不用另占一个晚上。','ride-custom',link.i);
   if(!p.length)return noteFor('两晚返修','从左往右读便签。想用访谈就先核范围，想试讲就从公开材料开始。','ride-custom',x.flags.water?2:0);
   if(d.left)return noteFor('还有一晚','可选别的事。也能撤下上一张，换个顺序。','ride-custom',d.choices.find(c=>!c.lock)?.i??7);
   return noteFor('日程排好了','核对能带去答辩的材料。确认回信才会用去时间。','ride-custom',7);
  }
  case 'shiftReview':return noteFor('批一次草稿','先核上车和到站，再想想小刘能不能赶到。点一行，或认同原表。','ride-custom',p.length?5:undefined);
  case 'examSheet':return noteFor('看一次原卷','选原答案或改选另一项，就能去下一科。原答案也可能出错，交卷后能翻看解析。','ride-custom');
  case 'stop':{
   if(!z.d)return noteFor('临时站','挑一张想试的纸。绿底的能免心气。选完能换，也可以给路人指路。','ride-custom');
   if(z.d.ready)return noteFor('准备交给门房','再看一眼手里的结果。想换顺序可以撤一步。','ride-custom',60);
   return noteFor(stopCrews[z.k][3],['点一张旧站牌，再点下面的新时间。','先答来电人问的第一件事，第二句补全。','点窗口看签收时间。已经关门就撤一步。','从校门起，走亮边的格子，路上要经过报刊亭。'][z.k],'ride-custom');
  }
  case 'windows':{
   if(z.fixed)return noteFor('红旗挂好',p.length===1?'还能赶上最后一局。下楼看一看。':'来得及换一张画片。下楼看一看。','ride-custom',5);
   if(p.length>=2)return {title:'风还没停',hint:'留在教室把窗都关好，或者赶去操场。周一记得回来看看。',aim:'.dutyFoot'};
   const clue=z.look||p.includes(z.loose^1);
   return noteFor('找风声',z.hint+'。'+(p.length?'还能看一扇，也可以决定留不留。':'点一扇窗，最多能检查两扇。'),'ride-custom',clue?z.loose:undefined);
  }
  case 'gate':return p.length?noteFor('接着出','再选另一张。两张牌合起来能省下 5 分钟。','ride-custom'):
   noteFor('第一步','任选一张。试试「看路牌」，也可以先帮人。','ride-custom',0);
  case 'paper':return noteFor('翻一面',p.length?'再点一下，去站台验证。':'点卷子，看看背面画了什么。','ride-custom');
  case 'clock':return p.length===2?noteFor('比一比','两条路都在 16:40 上车。点下面的按钮回到站台。','ride-custom',2):
   noteFor('两条路','点'+(p.length?'另一条路':'任意一条路')+'，比较走路、等车各花了多久。','ride-custom',p.length?1-p[0]:undefined);
  case 'subjects':{
   const a=p.some(i=>i<2),n=p.filter(i=>i>=2).length;
   return !a?noteFor('选科','先在物理、历史中选一门。','ride-custom',0):n<2?noteFor('再选 '+(2-n)+' 门','从下面四门里选。再点选中的科目可以取消。','ride-custom',[2,3,4,5].find(i=>!p.includes(i))):noteFor('收好课表','选科会改变能报的专业。确认后继续。','ride-custom',6);
  }
  case 'plan':{
   const {spent,locks,issue}=planInfo(x,z,p);
   const open=locks.flatMap((l,i)=>!l&&!p.includes(i)?[i]:[]);
   const can=(issue&&p.length?open.find(i=>!planInfo(x,z,p.concat(i)).issue):undefined)??open[0]??-1;
   if(issue&&can<0)return noteFor('换个组合',issue+'。再点一个选过的项目把时间腾出来。','ride-mark',p[0]);
   if(!p.length)return noteFor('排时间','最多 '+z.limit+' '+z.unit+'。点想做的事，再点一次可以撤回。灰色项写着原因。','ride-mark');
   if(issue)return noteFor('还差一步',issue+'。点已选项可以换。','ride-mark',can);
   return noteFor('已选 '+spent+'/'+z.limit,(can<0?'已经排好。':'还可多选，也可以留空。')+'确认后才结算。','ride-submit');
  }
  case 'table':return longBoardHint(x,z);
  case 'flip':return noteFor('翻牌',x.flipped?'现在是背面的做法。可以翻回去比较，点一项才会决定。':'点牌翻到背面，看看另外两种处理方法。翻牌本身不做决定。',x.flipped?'ride-pick':'ride-flip');
  case 'defend':return x.objection?noteFor('评委追问','点已划掉的句子恢复，换掉缺少证据的句子再试。','ride-custom',p[0]):p.length===3?noteFor('读给评委','保留的两句就是答辩结论。答错能修改。','ride-custom',5):noteFor('删到两句','点句子划掉，再点恢复。找出材料真正支持的两句。','ride-custom');
  case 'field':return x.circled.length===2?noteFor('两份底稿','可以交了。想换证据，先点已圈的那张，再圈另一份。','ride-custom',5):noteFor('看记录','点两个地点。最先打开的两份会自动圈上。','ride-custom',z.order.findIndex((_,i)=>!p.includes(i)&&p.length<z.budget||p.includes(i)&&!x.circled.includes(i)));
  case 'tape':return noteFor('剪一段声音',p.length?'按点选顺序拼接。再点移除，清空后可以选择私藏。':'点片段剪入。已撤回的不能用，也可以整段留给她们。','ride-custom',p.length?cuts.length:undefined);
  case 'write':return noteFor('留一句话','写给自己，或选择留白。下一站可以下载纪念册。');
  case 'end':return null;
 }
 if(z.id==='waiting')return noteFor('自由选择','你有 5 分钟。看每行小字，决定花掉它，还是存给以后。没有标准答案。','ride-pick');
 if(z.id==='inscribe')return noteFor('给常用牌加印记','两条分支都会带到工作后。留意下一桌上带红边的牌。','ride-pick');
 if(z.id==='depth')return noteFor('两种节奏','想尽快进入大学就走关键日子。想排课、打工、组牌，就展开百日。');
 if(z.id==='termReply'&&x.flags.firstPass)return noteFor('先看回信','通过了。下一步仍可以自己决定去留。','ride-pick');
 return null;
}

// 推荐只看手牌与规则预览。既不读取下次随机结果，也不替玩家出牌。
function deskHint(){
 const o=g.table,k=o.kind,m=g.method;
 const stop=t=>noteFor(challenges[k],t,'bank');
 if(o.bust)return stop('车开走了。点「接受晚点」，之前做的决定仍然算数。');
 if(completeNow())return stop(k===2&&o.points<6?'已赶上车！现在收手能保住奖励，冲到 6 格会多一份，也可能超时。':'已经办成！点「完成这件事」结算，余下时段不用花完。');
 const pool=g.hand.map(id=>({id,p:planCard(id),type:typeOf(id)})).filter(c=>!c.p.block);
 const homeHelp=assistOpen(true)&&(g.t||[1,3,4,5].includes(g.home.house));
 if(k===1&&o.scores[o.side]>=o.goals[o.side]&&(pool.length||g.t||homeHelp||assistOpen(false)))return noteFor('换到另一边','这边已满。先点另一边的名字，再选一张牌。','side',1-o.side);
 const safe=pool.map(c=>({...c,v:impact(c.id,c.p)})).filter(c=>k!==2||c.v.hi+o.risk<=o.limit);
 const rest=k===2&&safe.find(c=>c.type===4&&((!g.spent.length&&m.id===2&&safe.some(j=>j.type===3&&c.p.ap+j.p.ap<=g.t))||o.risk>=o.limit-1));
 const score=({id,p,v,type})=>{
  const n=k===1?Math.min(o.goals[o.side]-o.scores[o.side],v.add):v.add;
  return n*10-p.ap*2+Number(p.method.ready)*3+Number(!!p.combo)+Number(type===o.seq[k===0?o.step:o.side])+Number(p.method.free);
 };
 const best=rest||safe.filter(c=>c.v.add>0).sort((a,b)=>score(b)-score(a))[0];
 if(!best){
  if(homeHelp)return noteFor('找人帮忙','手里暂时没有合适的牌，看看家里能帮什么忙。','assist',1);
  if(g.t&&g.refresh)return noteFor('换手牌','暂时没有能稳妥推进的牌，试试换一手。','redraw');
  if(assistOpen(false))return noteFor('借一张牌','可以用五分钟请朋友帮忙。也可以先收工。','assist',0);
  return stop(!g.t?'时段用完了。先收工，有些事做到一半也有后文。':k===2?'继续赶有晚点的风险，可以收手。':'能打的牌暂时帮不上忙。可以先收工。');
 }
 const {id,p,v}=best;
 const title='试试「'+cards[id].name+'」';
 const target=k===0?'照上面的顺序，前进 '+v.add+' 步。':k===1?'给'+(o.side?'家里':names[invitation().p])+'补 '+Math.min(o.goals[o.side]-o.scores[o.side],v.add)+' 格，点名字可以换边。':
 rest?'先休息，不往前走，留意下张挑战牌。':'再走 '+v.add+' 格，最多用 '+v.hi+' 分钟。满 4 格可以收手。';
 return noteFor(challenges[k],title+(p.ap?'，花 '+p.ap+' 时段。':'，这张免费。')+target,'play',id);
}
function schoolCoach(){
 const stage=g.stage;
 const due=nextPromise();
 const reminder=due?calendar(due.due-1).date+'结束前，'+due.what+'。':'';
 switch(stage){
  case 'event':
   if(bookend())return noteFor('这一周',g.method.manual?'已选亲自排课。先回答，稍后挑选亲自安排的日期。':'先点一句回答。普通日子按课表快进，想自己安排可先点「排课」。','answer');
   return g.week===1||due?noteFor('今天',reminder+'点一个回应。带「后续」的话，过几天会有回音。','answer'):null;
  case 'plan':return g.plan.days.length?noteFor('确认课表','选中的日期可以自己安排。其余日子，按计划上课休息。','confirmPlan'):noteFor('挑日子','试试「选三天」，也可自己点日期或直接用课表。','planAll',1);
  case 'route':return noteFor('选一封信','这周想亲自去见谁？先选一条线，遇见时再决定怎么做。','route');
  case 'fork':return noteFor('约定','选一条你愿意继续的路。以后的来信会跟着变。','fork');
  case 'cross':
   if(g.method.direct||g.run.kind===3)return noteFor('只聊天','再点一句回应才会继续。这次不用出牌。','cross');
   return noteFor('碰到一件事',reminder+'前两个回应会开牌桌。只想讲两句，就点「只聊天」再选回应。','cross',0);
  case 'table':return deskHint();
  case 'afterCross':return noteFor('记下结果',reminder+'点右下角继续。想看事情的起因可以翻翻往事。','afterCross');
  case 'evolve':return noteFor('选一种打法','点选进阶方向，以后打出配合时会用上。','evolve');
  case 'place':{
   const id=due&&g.locations.find(n=>due.places.includes(n)&&g.c+(placeFx(n).c||0)>=0);
   if(id!=null)return noteFor('赴约',reminder+'选带「赴约」的地点。按课表不会替你去。',!g.t&&urgent()?'meetOnly':'visit',id);
   return noteFor('放学后',reminder+'选个地点再练牌。想跳过今天可以按课表过。','visit');
  }
  case 'hand':{
   const can=g.hand.map(i=>[i,planCard(i)]).filter(([,p])=>!p.block);
   const gap=g.hurdles[g.sel],pair=gap>=0&&hurdles[gap],last=g.spent.at(-1);
   const started=pair&&last!=null&&cards[last].type===pair[1]&&g.priorSubject===g.sel;
   const matches=k=>can.filter(([i,p])=>p.target===g.sel&&cards[i].type===k);
   const correction=pair&&(started?matches(pair[2])[0]:matches(pair[1]).find(([,a])=>matches(pair[2]).some(([,b])=>a.ap+b.ap<=g.t&&g.e+(a.f.e||0)+(b.f.e||0)>=0&&g.c+(a.f.c||0)+(b.f.c||0)>=0)));
   const c=correction||can.find(([,v])=>v.combo)||can[0];
   return c?noteFor('加练',correction?g.sub[g.sel]+'可以订正。'+pair[3]+'，两张都用在同一科。':'通用牌会练'+g.sub[g.sel]+'。左上角是时段消耗，打完可以直接睡。','play',c[0]):noteFor('早点睡','今天可以收工了。没花掉的时段也能恢复精力。','quickSleep');
  }
  case 'night':return noteFor('今晚','选个作息，明早见。','sleep');
  case 'chalk':{
   const [a,c]=g.issue.slots;
   return a<0?noteFor('黑板报','选一张点「上墙」，让全班看见。想跳过可交给值日生。','post',c===0?1:0):
    c<0?noteFor('写私信','换一张素材，点「私信」。两张纸条不能相同。','privateLetter',a===0?1:0):
    noteFor('寄出去','确认后放进信封，两天后再看回信。','publishPage');
  }
  case 'week':return noteFor('挑一张新牌','点想带走的牌。新学会的牌能在牌组里调整。','draft');
  case 'trait':return noteFor('新习惯','选一种习惯，以后遇到对应的情况会自动生效。','learn');
  case 'exam':return noteFor('怎么考',focusBudget()===1?'每行可点一科核对，留空保基础。也可以直接交六科。':(focusBudget()===2?'偏重一科会让另一科只保基础。':'每行可偏重一科，再点取消。')+'留空就平分，直接交六科。','handIn');
  case 'result':return noteFor('成绩单',g.d===100?'看完分数，去填报志愿。':'先收起成绩单，接着和家里商量。','result');
  case 'familyMeeting':return noteFor('和家里商量','点一项约定。这会影响之后几周的生活。','familyAnswer');
  case 'apply':{
   const line=g.tests.at(-1).total;
   const fits=i=>eligible(i)&&majors[i][2]<=line;
   const backup=majors.findIndex((_,i)=>fits(i));
   if(g.priority.some(fits))return noteFor('看一遍顺序','已有够分的选择。最多三项，按顺序录取，再点可取消。','confirm');
   if(backup<0)return noteFor('征集志愿','这轮没有够分的选项。填好意向提交后，可以参加征集。',g.priority.length?'confirm':'major');
   if(g.priority.length===3)return noteFor('都未达线','三项都够不着。可以点掉一个志愿，换成够分的。','major',g.priority[2]);
   return noteFor('填志愿',g.priority.length?'当前还没有够分的志愿。可以加一个保底。':'按喜好排序，至少填一项。亮框是够分的例子。','major',backup);
  }
  case 'end':return noteFor('毕业啦','可以留一句话。点「继续我的人生」，带着这本日记去下一站。','graduate');
  case 'outing':return g.run.session?.done?noteFor('放学街','记下今天的收入或收获。','outNext'):noteFor('放学街','点一项决定今天怎么做。','doOuting');
 }
 return null;
}
function pointAtCoach(){
 const el=document.querySelector('#game .coachAim, #game .coachGroup');
 if(!el)return;
 el.scrollIntoView({block:'center',inline:'center'});
 el.focus({preventScroll:true});
}
function showCoach(){
 if(mode!=='play')return;
 const story=g.stage==='journey',root=$('game');
 const note=isCoached()&&(story?routeHint():schoolCoach());
 if(!note)return;
 const option=note.aim&&root.querySelector(note.aim);
 const group=option&&!note.aim.includes('data-i')&&option.closest('.rideOptions,.evopts,.paths,.planGrid,.officeWays,.firstHand,.majorGrid,.pinboard,.schoolweek,.draftLines,.tapeTrack,.meetchoices,.examrow,.windowGrid,.dutyFoot,.stopRoles,.stopPieces,.examScrap .worksheet');
 const target=group||option;
 const box=document.createElement('aside');
 box.className='pathCoach';
 box.setAttribute('aria-label','新手引导');
 const where=target?b('coachAim','定位','coachGo'):'';
 box.innerHTML=`<div id="nextMove" aria-live="polite"><strong>${esc(note.title)}</strong>${esc(note.hint)}</div><div>${where}${b('coachOff','收起','coachOff')}</div>`;
 if(target){
  target.classList.add(group?'coachGroup':'coachAim');
  if(group)target.tabIndex=-1;
  target.setAttribute('aria-describedby','nextMove');
 }
 const dock=root.querySelector('.coachDock');
 if(dock){dock.replaceWith(box);box.classList.add('onPaper');}
 else root.insertBefore(box,root.querySelector('main'));
}
