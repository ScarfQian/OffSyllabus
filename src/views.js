"use strict";
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const button=(a,i,body,cls='',off=false,hint='')=>`<button class="${cls}" data-a="${a}" data-i="${i}" ${off?'disabled':''} ${hint?'title="'+esc(hint)+'"':''}>${body}</button>`;
const b=(a,title,cls='',off=false)=>button(a,0,title,cls,off);
const tile=(key,n,cols,rows,cls)=>`<i aria-hidden="true" class="tile ${cls} asset-${key}" style="background-size:${cols*100}% ${rows*100}%;background-position:${(n%cols)/(cols-1)*100}% ${Math.floor(n/cols)/(rows-1)*100}%"></i>`;
const portrait=n=>tile('faces',n,4,3,'face');
const art=n=>tile('items',n,6,4,'object');
const view=n=>n>=36?tile(n<40?'ages':n<44?'city':n<48?'memory':n<52?'work':n<56?'term':'faculty',n%4,2,2,'landscape'):tile(n<9?'campus':n<18?'days':n<27?'homes':'street',n%9,3,3,'landscape');
const idx=i=>String(i+1).padStart(2,'0');
const pill=t=>`<span class="tag">${t}</span>`;
const bar=(n,cls='')=>`<span class="bar ${cls}"><i style="width:${clamp(n)}%"></i></span>`;
const go=(t,a='next')=>b(a,t+'　→','gold main');
const line=(small,big,more='')=>`<div class="caption"><small>${small}</small><h2>${big}</h2>${more?'<p>'+more+'</p>':''}</div>`;
const head=(small,big,more='')=>`<div class="headerline">${line(small,big)}<div>${more}</div></div>`;
const options=(a,arr,cls='')=>`<div class="options ${cls}">${arr.map(([t,u,locked,k],i)=>button(a,k??i,`<em>${idx(i)}</em><div><strong>${t}</strong><small>${u}</small></div>`,'choice',locked)).join('')}</div>`;
function effects(fx){
 return describe(fx).split('　').map(t=>`<span class="effect ${(t.includes('-')!==t.startsWith('压力'))?'cost':''}">${t}</span>`).join(' ');
}
function backdrop(n){
 const scene=$('scene'),key=String(n);
 if(scene.dataset.src!==key){
  scene.dataset.src=key;
  scene.innerHTML=n<0?'<i class="coverpic asset-'+(n===-2?'river':'cover')+'"></i>':view(n);scene.classList.remove('rise');void scene.offsetWidth;scene.classList.add('rise');
 }
}
function controls(){
 return `<div class="tools">${b('music',music?'♫　开':'♫　关','glass')}${b('screen','全屏','glass')}${b('help','玩法','glass')}</div>`;
}
function front(){
 backdrop(-2);
 const saved=slots.filter(Boolean).length,last=slots[newest()];
 return `<div class="coverTop"><span class="edition"><i class="route16">16</i> 河岸城　/　小满桥</span>${controls()}</div>
 <main class="titlepage riverTitle">
 <div class="ribbon">一 场 可 以 重 来 的 人 生</div>
 <h1>这题不考</h1>
 <p>走近路能省下五分钟。<br>小满问，省下来的时间去哪儿了？</p>
 <div class="start">${saved?go('继续上次的生活','continue'):go('从一年级开始','journey')}
 ${saved?b('journey','重过一生','glass wide'):''}${b('new','直达高三百日','glass wide')}</div>
 <div class="sideEntrances">${b('practice','<i>?</i> 新手教学 · 跟小满练一手','lessonStart')}${b('termIntro','<i>↗</i> 直达青椒篇','termStart')}</div>
 <div class="sideline">${saved?'<span>'+esc(last.name)+' · '+slotLabel(last)+'</span>':''}${b('life','人生地图','link')}${b('tickets','车票夹 '+collectedTickets().size+'/'+ticketKeys.length,'link')}${Object.keys(pastChoices()).length?b('atlas','高三图鉴','link'):''}${b('saves','本机日记 '+saved+' / 3','link')}</div></main>
 <footer class="coverFoot"><span>五分钟的去向　 ·　1.2.0</span><span>按决定自动存档　 ·　可随时离开</span></footer>`;
}
function setup(){
 backdrop(9);
 const pre=setupData;
 return `<main class="center"><section class="sheet setup">
 ${head('河岸中学　/　高三（六）班','开学前，翻一翻书包',b('prep','返回上一页','quiet'))}
 <small>${familyLabel()}</small>
 <div class="formline">
 <label>姓名<input id="player" value="${esc(pre.name)}" maxlength="8"></label>
 <label>高一已经选好了<select id="combo">${combinations.map((x,i)=>`<option value="${i}" ${pre.combo===i?'selected':''}>${x.join(' ＋ ')}</option>`).join('')}</select></label>
 <label>住在哪里<select id="dorm"><option value="0">走读 · 家人和公交</option><option value="1" ${pre.dorm?'selected':''}>住校 · 寝室和同伴</option></select></label>
 <label>阶段目标（200 至 640）<input id="goal" type="number" min="200" max="640" value="${pre.goal}"></label>
 </div>
 <div class="footnote" id="comboNote">${comboHint()}</div>
 <div class="minor">带一件小时候的东西 <small>开局就能用这张牌，也会遇到不同的事。</small></div>
 <div class="four">${memories.map(([n,t,,icon],i)=>button('memory',i,art(icon)+'<strong>'+n+'</strong><small>'+t+'</small>','startcard '+(i===pre.mem?'on':''))).join('')}</div>
 <div class="minor">选一种已经养成的习惯 <small>每三周还可以再学一种。</small></div>
 <div class="three">${pre.offer.map(i=>button('talent',i,'<strong>'+talents[i][0]+'</strong><small>'+talents[i][1]+'</small>','habit '+(pre.trait===i?'on':''))).join('')}</div>
 <div class="foot"><small>四川普通类 · 英语　/　选科、旧物和住处从高中以前带入。</small>${go('翻到 2 月 27 日','start')}</div></section></main>`;
}
function comboHint(){
 const c=combinations[setupData.combo],pc=c.includes('物理')&&c.includes('化学');
 return '语数英 ＋ '+c.join('、')+'　·　习惯练习 '+c.map(x=>skills[apt[x]]).join('、')+'。'+(pc?'可以考虑本作的工医类专业。':'本作的部分工医专业要求同时选物理和化学。')+(setupData.dorm?' 住校晚间恢复稍多。':' 走读初始观察和家人信任更高。');
}
function timeName(){
 if(['exam','result','apply','end'].includes(g.stage)&&g.d===100){
  if(g.stage==='exam')return calendar(101+Math.floor(g.exam.i/2));
  return {date:g.stage==='end'?'毕业以后':'6月25日',week:g.stage==='end'?'夏天':'查分'};
 }
 return calendar(g.d);
}
function historyLine(){return `<div class="history">${g.last}</div>`;}
function subjectPanel(){
 return `<div class="subjectrow">${g.sub.map((s,i)=>button('subject',i,`<b>${s}</b><span>${g.k[i]} <i>/ ${g.r[i]}</i></span>${bar(g.k[i])}`,'subject '+(g.sel===i?'on ':'')+(g.neglect[i]>=6?'neglected':''),false,'掌握 / 稳定 · 已有'+g.neglect[i]+'天未接触')).join('')}</div>`;
}
const eventWhy=ev=>ev.when[0]==='@'?'上次的约定':ev.when[0]==='!'?'因为你的经历':ev.when==='-'?'放假那天':ev.when==='*'?'校园一刻':'校历上的一天';
function story(){
 const x=events[g.event];backdrop(x.scene);
 return `<section class="eventstage"><div class="dialogue paper">
 <div class="speaker">${portrait(x.pic)}<b>${names[x.pic]}</b></div>
 <div class="words">${head(eventWhy(x)+'　/　'+people[x.pic][0],x.title,'<small>第 '+g.d+' 天</small>')}<p>${x.body}</p></div></div>
 ${bookend()?guidedSchool()?'<div class="schoolSoon">本周将遇见　'+dispatches[g.run.options[0].id].title+'　·　<span>'+b('manual',g.method.manual?'已选排课 ✓':'排课','glass')+'</span></div>':forecastStrip():''}
 ${options('answer',x.opts.map(([t,fx,q])=>{
  const f=parseFx(fx),short=g.c+(f.c||0)<0;
  return [t,(short?'零钱不足　':'')+((f.r||f.k)?g.sub[minIx(g.k)]+' ':'')+effects(f)+(q&&!g.flags[q]?' <u>后续</u>':''),short];
 }),'evopts')}
 <div class="hint">${g.d===1?'点选回答，或按 1 / 2 / 3。决定会自动存档。':'<span>'+g.last+'</span>'}</div>
 </section>`;
}
function placeScreen(){
 backdrop(g.weather==='阵雨'?10:0);
 const due=nextPromise();
 if(!g.t&&urgent()){
  const dueNow=g.pending.find(p=>p.places&&!p.met&&p.due===g.d+1);
  const id=g.locations.find(n=>dueNow.places.includes(n)&&g.c+(placeFx(n).c||0)>=0);
  if(id!==undefined)return `<section class="sheet afterHours">
  ${head('赶在关门前　/　'+placeName(id),'还记得和谁约好了吗？',b('journal','看手账','quiet'))}
  <p>今天的自习时间用完了。还有一件事，${dueNow.what}。现在出发，还来得及。</p>
  <div class="foot">${b('auto','今晚不去了','quiet')}${button('visit',id,'赴约，再看今晚的安排','quiet')}${button('meetOnly',id,'赴约后直接休息　→','gold')}</div></section>`;
 }
 return `<section class="surface">${head('今天有 '+g.t+' 个课余时段　/　每周首组连携省五分钟','放学去哪里？',b('auto','今天按课表过　»','glass'))}
 <p class="instruction">${due?'别忘了在'+calendar(due.due-1).date+'结束前，'+due.what+'。':g.route>=0?arcEntry()[0]+'　·　'+taskLine()+'。加练可以自由选地点。':g.d>=99?'最后两天，给自己留一点余地。':'这周不接长约。看看今天想见谁，或者直接照课表过。'}</p>
 <div class="paths">${g.locations.map((n,i)=>{
  const [title,t]=locs[n],p=locationPeople(n),fx=placeFx(n),off=g.c+(fx.c||0)<0;
  const tag=due?.places.includes(n)?'赴约':routes[g.route]?.[3].includes(n)?'熟悉的地方':'';
  return button('visit',n,`<div class="strip">${view(n)}${tag?'<b>'+tag+'</b>':''}</div>${portrait(p)}<div><small>${names[p]}　·　信任 ${g.friend[p]}</small><h3>${placeName(n)}</h3><p>${t}</p><u>${off?'零钱不够':(fx.k||fx.r?g.sub[g.sel]+' ':'')+effects(fx)}</u></div>`,'path',off);
 }).join('')}</div>
 ${errands()}<div class="tail">${historyLine()}<small>照课表只复习和睡觉，不替你赴约或出牌。</small></div></section>`;
}
// 先看现有牌能不能配上，通用牌可以切换科目。标注只提醒组合，不承诺一定抽到。
function draftNote(id){
 const c=cards[id],t=c.type,d=g.deck.map(i=>cards[i]),m=g.method.id,sub=c.sub;
 if(m===0&&[0,3,1].includes(t)){
  const can=d.some(p=>(t===1?[0,3].includes(p.type):p.type===1)&&(!sub||!p.sub||sub===p.sub));
  return can?(t===1?'接同科专注或挑战':'后接同科复盘'):'缺同科'+(t===1?'专注或挑战':'复盘');
 }
 if(m===1&&t===2)return '起手 · 叫来同伴接棒';
 if(m===2&&(t===3||t===4)){
  const other=t===4?3:4;
  return d.some(p=>p.type===other)?(t===4?'为下一张挑战蓄力':'放在休息后出'):'还缺'+types[other]+'牌';
 }
 if(m===3){
  if(t===5)return '万能起手 · 再凑两色';
  if(!d.some(p=>p.type===5))return '先带一张灵感';
  if(!d.some(p=>p.type===t))return '灵感后 · 补一种新牌';
 }
 const count=d.filter(p=>p.type===t).length;
 if(c.sub===g.sub[minIx(g.k)])return '补薄弱科 · '+c.sub;
 return count?'已有'+count+'张'+types[t]:'第一张'+types[t]+'牌';
}
function cardFace(id,action='play'){
 const c=cards[id],active=action==='play',deck=action==='store',v=active?planCard(id):null;
 const f=v?v.f:parseFx(c.fx),off=deck?(g.deck.includes(id)&&g.deck.length<=10||['table','hand'].includes(g.stage)&&g.hand.includes(id)):!!v?.block;
 const i=g.hand.indexOf(id);
 const caption=v?.method.wild?'万能 · '+types[c.type]+(v.ap?'':' · 免时段'):v?.method.ready?'★ '+types[c.type]+' · '+lines5[g.method.id][0]:v?.method.free?'免时段 · '+types[c.type]+(v.method.wild?' · 万能':''):v?(v.combo?'连携 · '+v.combo:types[c.type]+' · '+skills[c.skill]):types[c.type]+' · '+skills[c.skill];
 const sub=c.sub||(v&&(f.k||f.r)?g.sub[g.sel]:c.from==='周末选牌'?'通用':c.from);
 return button(action,id,`<div class="cardtop"><b>${v?v.ap:c.ap}</b>${sub}<span>${'◆'.repeat(lv(id))}</span></div>${art(c.icon)}
 <div class="cardbody"><h3>${c.name}</h3><small>${caption}</small><div class="benefits">${effects(f)}</div></div>
 <div class="cardfoot">${deck?(g.archive.includes(id)?'放回牌组':['table','hand'].includes(g.stage)&&g.hand.includes(id)?'正在手里':'暂存')+(g.xp[id]?' · '+g.xp[id]+' 次':''):v?.block||(active&&g.stage==='table'?tablePreview(id,v):v?.free?'首次使用减免':v?.issues.join(' / '))||(active?'['+(i+1)+']　'+(lv(id)<3?g.xp[id]+'/'+(lv(id)===1?4:10)+' 次':'已熟练'):draftNote(id))}</div>`,'card type'+c.type+(v?.method.wild||v?.method.ready||v?.method.free||v?.combo?' chain':''),off,'基础作用 · '+describe(c.fx));
}
function handScreen(){
 backdrop(g.loc);
 const pips=Array.from({length:g.t},()=>'<i></i>').join('');
 const last=cards[g.spent.at(-1)],left=g.hand.some(id=>!planCard(id).block);
 if(!g.t&&!left)return `<section class="sheet afterHours">
 ${head(placeName(g.loc),'今天就到这里',b('journal','看手账','quiet'))}
 <p>${esc(g.last)}。安排好的时间用完了。${g.spare&&!g.extraQuestion?'攒下的五分钟，还能换一次加练。':'明天接着来。'}</p>
 <div class="foot">${b('toNight','改作息','quiet')}${g.spare&&!g.extraQuestion&&g.hand.length?b('stayFive','用五分钟，问一题','quiet'):''}
 ${go(beds[g.plan.bed][0]+' '+beds[g.plan.bed][1]+'h','quickSleep')}</div></section>`;
 const suggest=last?['接复盘或结伴','接结伴或灵感','接专注','接复盘','接专注或挑战','接挑战'][last.type]:lines5[g.method.id][1];
 return `<section class="handzone">
 <div class="handtop">${head(placeName(g.loc)+'　/　'+(g.rest?'自由安排':'课余时间')+'　·　点科目切换通用牌目标','今天练什么？','<span class="pips">'+pips+'</span> 还剩 '+g.t+' 时段')}
 <div class="subnote"><span>通用牌 → ${g.sub[g.sel]}　·　${g.d>=99?'临考练习':'本周加练 '+g.method.drills+' 张，4 张后收益递减'}</span><span>掌握 / 稳定　·　红点表示需要回看</span></div>
 ${subjectPanel()}${advice()}</div>
 <div class="comboLine"><span>${g.spent.map(id=>cards[id].name).join(' → ')||'连携提示'}　<span class="amber">${g.t?suggest:g.todayCombo||'今天的时段用完了'}</span></span>
 ${b('redraw','换手牌　'+g.refresh,'glass',!g.refresh||!g.t)}${b('stayFive',g.extraQuestion?'本周已加时':'问一题 · 5分钟换1时段','glass',!g.spare||g.extraQuestion||!g.hand.length)}</div>
 <div class="hand">${g.hand.map(id=>cardFace(id)).join('')}</div>
 <div class="foot">${historyLine()}<div class="pair">${b('toNight','改作息','glass')}${go((g.t&&left?'收牌 · ':'')+beds[g.plan.bed][0]+' '+beds[g.plan.bed][1]+'h','quickSleep')}</div></div>
 </section>`;
}
function bedtime(){
 backdrop(g.dorm&&!g.rest?8:7);
 return `<section class="eventstage night">
 ${line('睡前　/　还有 '+g.t+' 个空余时段','台灯还亮着',g.t?'每个没用完的时段会回5点精力。':'今晚的睡眠影响明天的恢复和临场发挥。')}
 <div class="sleepbox"><small>睡前整理的科目　·　可以切换</small>${subjectPanel()}</div>
 ${options('sleep',beds.map(([n,h],i)=>[n+' · '+h+' 小时',effects(nightFx(i))]),'evopts')}
 <div class="hint">${exams[g.d]?'睡醒进入'+exams[g.d]+'　·　'+(g.d===100?'6月7日至9日':'校内考试压缩为一轮'):'显示整晚净变化，含日常消耗。连着晚睡会影响恢复。'}</div>
 ${historyLine()}</section>`;
}
function weekScreen(){
 const [title,,place,,who]=routes[g.route]||['自己的一周','','',[],4],done=g.weekDone,[souvenir,message]=g.weekEntry;
 backdrop(done?14:11);
 return `<section class="surface">
 ${head('第 '+g.week+' 周　/　'+title+'　'+g.weekTask,g.route<0?'把这周留给自己':done?souvenir:'这次先缓一缓',portrait(who))}
 <p class="instruction">${g.route<0?'没有接长约，没人白等。下周想好再出发。':done?message+'　'+names[who]+' 信任 +3'+(g.stories[g.route]===4?'　获得 '+rewardText(g.route):''):'故事停在这一章，下回和'+names[who]+'一起继续。'}</p>
 <div class="latest">${g.sub.map((s,i)=>{const v=round(g.k[i]-g.weekStart[i]);return pill(s+' '+(v>=0?'+':'')+v);}).join('')}　掌握变化</div>
 <div class="weekNote">${g.cases.at(-1).title}　·　${g.cases.at(-1).choice}　/　现场出牌 ${g.method.results.find(x=>x.week===g.week)?.cards.length||0} 张 · 自选 ${g.activeDays.filter(d=>Math.ceil(d/7)===g.week).length} 天　/　家里信任 ${g.home.trust}　担心 ${g.home.worry}</div>
 <h3>下次先抽哪张牌　<small>${lines5[g.method.id][0]} · ${lines5[g.method.id][1]}</small></h3>
 <div class="hand draft">${g.draft.map(id=>cardFace(id,'draft')).join('')}</div>
 <div class="foot"><small>可在牌组里暂存不用的牌，调节抽到常用牌的机会。</small>${button('draft',-1,'这周休息 · 压力−10 健康+4','glass')}</div></section>`;
}
function traitScreen(){
 backdrop(14);
 return `<section class="eventstage">${line('第 '+g.week+' 周　/　习惯养成','有些事，渐渐顺手了','挑一个习惯，从今天持续到毕业。')}
 ${options('learn',g.offer.map(i=>[talents[i][0],talentDetail(i),false,i]),'evopts')}</section>`;
}
function testTable(test,prev){
 return `<div class="tablewrap"><table><thead><tr><th>科目</th><th>本次</th><th>比上次</th><th>掌握 / 稳定</th><th>状态</th><th>波动</th><th>考场选择</th></tr></thead>
 <tbody>${test.rows.map((r,i)=>{
  const change=prev?r.score-prev.rows[i].score:0;
  return `<tr><td>${r.sub}</td><td><strong>${r.score}</strong> / ${r.max}</td><td>${prev?(change>0?'+':'')+change:'—'}</td><td>${r.master} / ${r.steady}</td><td>${r.state}</td><td>${r.swing>0?'+':''}${r.swing}</td><td>${r.tactic}</td></tr>`;
 }).join('')}</tbody></table></div>`;
}
function results(){
 backdrop(13);
 const t=g.tests.at(-1),weak=g.sub[minIx(t.rows.map(r=>r.score/r.max))],mort=g.sub[minIx(g.r)];
 return `<section class="sheet">
 ${head(t.title+'成绩单　/　河岸中学　·　'+esc(g.name),t.total+' <small> / 750 分</small>',pill('目标 '+g.goal+'　'+(t.total>=g.goal?'已经达到':'还差 '+(g.goal-t.total)+' 分')))}
 ${testTable(t,g.tests.at(-2))}
 <p class="advice">${g.d===100?'查分那天，你发现自己的手一直握着那支早就没油的笔。接下来，轮到你排列学校和专业了。':'按得分比例，'+weak+'最有提升空间。'+mort+'的稳定性最低。'+(t.rows[0].state<-3?'这次身体状态也影响了发挥。':'可以先练一道专题，再接复盘。')}</p>
 <small>状态和波动为百分制影响。再选两科为虚构等级分，未做真实全省赋分。</small>
 <div class="foot"><span>${g.tests.map(x=>x.title+' '+x.total).join('　→　')}</span>${go(g.d===100?'填报志愿':'收起成绩单','result')}</div></section>`;
}
function application(){
 backdrop(17);
 const score=g.tests.at(-1).total;
 return `<section class="sheet application">${head('河岸中学　/　高考 '+score+' 分　·　'+g.sub.slice(3).join('、'),'把最想去的地方放前面',pill(g.priority.length+' / 3'))}
 <p>下列学校和门槛均为虚构。按顺序检索，第一项满足选科和分数的志愿录取。可以少填，也可能全部落空。再点一次可取消。</p>
 <div class="majorGrid">${majors.map(([u,m,v,req],i)=>{
  const k=g.priority.indexOf(i),yes=eligible(i);
  return button('major',i,`<b>${k<0?'＋':k+1}</b><div><strong>${m}</strong><small>${u} · ${v} 分 · ${req||'不限'}${!yes?' · 不符':v>score?' · 未达':''}</small></div>`,'major '+(k<0?'':'on ')+(v>score?'miss':''),!yes||(k<0&&g.priority.length===3));
 }).join('')}</div>
 <div class="foot"><span>${g.priority.map(i=>majors[i][1]).join(' → ')||'至少选择一项志愿'}</span>${b('confirm','提交志愿　→','gold main',!g.priority.length)}</div></section>`;
}
function ending(){
 backdrop(17);
 const {id,method,who,story,words}=g.ending,m=majors[id],book=g.stories[story]?arcEntry(story,g.stories[story]-1):null;
 return `<section class="sheet finish">
 ${head('这一百天　/　'+esc(g.name)+'　·　'+g.tests.at(-1).total+' 分',m?m[0]+' · '+m[1]:'这一轮没能投出去',portrait(who))}
 <p>${m?m[4]:'餐桌上多了一本新的计划册。征集、其他批次和再来一年，都值得认真商量。今晚先一起把饭吃完。'}</p>
 <div class="letters"><div>${view(book?[6,0,2,1][story]:11)}</div><div><h3>${book?book[0]:'那条慢一点的路'}</h3><p>${book?book[1]:'走到桥头时，没人再催。你把试卷翻面，在原来的站牌旁添上了今天的日期。'}</p><small>${names[who]}是这段日子里最亲近的人。${g.flags.tape==='兑现'?'那盘录音也一直留到了今天。':g.flags.tape==='错过'?'你没能赶上那次录音。这是你还记得的事。':''}</small></div></div>
 <div class="latest">${[memories[g.mem][0],...method.map(i=>cards[i].name+' · '+lv(i)+'级'),skills[maxIx(g.skill)]+' '+g.skill[maxIx(g.skill)],g.combos+' 次连携',g.short+' 天晚睡'].map(pill).join('')}</div>
 ${journeyEnd()}${graduationNotes()}${b("album","翻开六班黑板报","quiet")}
 <label class="wish">如果再多五分钟，你想留给谁？<input id="words" maxlength="100" placeholder="把你的问题写在试卷背面……" value="${esc(words)}"></label>
 <small>离校后，成绩、家人、来往、卡牌和你写的话会一起带走。日记仍可在「旧书包」里翻阅。</small>
 <div class="foot">${b('front','回首页','quiet')}${b('journal','看这100天','quiet')}${b('export','导出纪念册','quiet')}${go('继续我的人生','graduate')}</div></section>`;
}
const screens={event:story,fork:forkScreen,place:placeScreen,hand:handScreen,night:bedtime,week:weekScreen,trait:traitScreen,result:results,apply:application,end:ending};
function render(){
 const page=mode==='play'?g.stage:mode;
 const frame=page==='journey'?g.life.at+(g.life.pause?'-after':''):page;
 const again=document.body.dataset.frame===frame,offset=window.scrollY;
 document.body.dataset.frame=frame;
 document.body.dataset.page=page;
 $('game').innerHTML=page==='journey'?journeyScreen():mode==='front'?front():mode==='family'?familyDrawScreen():mode==='profile'?profileScreen():mode==='method'?methodPicker():mode==='setup'?setup():topbar()+'<main class="play">'+screens[page]()+'</main>';
 showCoach();
 window.scrollTo(0,again?offset:0);
}
