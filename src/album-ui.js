"use strict";
// 车票夹只收录到达的结局名。姓名、存档内容和寄给自己的话都只留在日记里。
const ticketShelf=[
 ['教室与课题组',[
  ['教授坐在最后一排','晋升教授后，继续和同事共同指导。'],
  ['窗边的两张课表','与任青共同带组，按自己的步调安排下一轮晋升。'],
  ['不在群里的四十分钟','试着让两位同伴都能带新人，自己在桥头接人。'],
  ['第三把钥匙','独立带组，在现职上多带完一届。'],
  ['讲台和第三把钥匙','晋升教授，和队员一起带半程，主持下一期。'],
  ['灯亮到十一点','到教授那年，项目里最后一班总是自己顶上。'],
  ['把门留给下一个人','独立主持一期后，把下一期交给任青。'],
  ['倒数第二排的听课人','让团队独立带完一晚，核准每个人的署名，晋升后交接。'],
  ['每个人自己落笔','曾经伤过梁敏的信任。后来在授权或分工上作出改变，一路晋升到教授。']
 ]],
 ['走出校门的课',[
  ['下车就是教室','首聘期结束，去社区办长期实践课。'],
  ['第十七站','和站点一起做过事，再考虑去公交站做公众教育。']
 ]],
 ['工位与站台',[
  ['所有人都停过表','在机电班组带小陈练交接，再参加自己的技能考核。'],
  ['小陈的红笔','留在机电班组，把自己的考核约到下一期。'],
  ['夜班调度室','跟班学站务，教新人查漏，再试试行车组织考核。'],
  ['等下一班车的人','在运营班组，留出时间重新走一遍换乘路。']
 ]],
 ['三号窗口',[
  ['有人坐上小凳子','让方宁能接住窗口里的急事，再试着交给新人。'],
  ['早班和晚班','一个班办不完的事，和下一个班约好怎么做。'],
  ['流动的三号窗','看看窗口试点到期后，社区还需要什么。']
 ]]
];
const ticketKeys=ticketShelf.flatMap(([,rows])=>rows.map(([t])=>t));
const shelfKey='offsyllabus-tickets-1';
function readTickets(){
 let list=[];
 try{list=JSON.parse(localStorage.getItem(shelfKey)||'[]');}catch{}
 return new Set(Array.isArray(list)?list.filter(s=>ticketKeys.includes(s)):[]);
}
function collectedTickets(){
 const set=readTickets();
 for(const file of slots){
  if(file?.stage==='journey'&&file.life?.at==='last'){
   const name=endTitle(file.life);
   if(ticketKeys.includes(name))set.add(name);
  }
 }
 return set;
}
function keepTicket(){
 if(g?.stage!=='journey'||g.life.at!=='last'||slot<0||!persist)return;
 const all=collectedTickets();
 try{localStorage.setItem(shelfKey,JSON.stringify([...all]));}catch{}
}
function showTickets(){
 const set=collectedTickets();
 const groups=ticketShelf.map(([area,items])=>`<section class="ticketGroup"><h3>${area}　<small>${items.filter(([s])=>set.has(s)).length} / ${items.length}</small></h3>
 <div>${items.map(([title,trail])=>{
  const seen=set.has(title),n=ticketKeys.indexOf(title)+1;
  return `<details class="ticketStub${seen?' punched':''}"><summary><i>${String(n).padStart(2,'0')}</i><span>${seen?title:'未到站'}<small>${seen?'已收好 · 翻面':'看一条线索'}</small></span></summary><p>${trail}</p></details>`;
 }).join('')}</div></section>`).join('');
 popup('车票夹　'+set.size+' / '+ticketKeys.length,`<p class="shelfNote">${persist?'合上日记就会留下一张车票，重开日记也还在。本机只记结局名。':'当前只能看三本日记里的车票。'} 试演不收票。点开一张，看看怎样走到那里。</p>${groups}`,'shelfPopup');
}
// 取这一局真实经历过的站点。高三、青椒直达的玩家不会读到虚构的小学往事。
function ticketOrigins(x){
 const rows=[['duty','gate'],['seatmate','oldSeat','lateSeat'],['workshop','subjects','inscribe'],['phdFork','choice','coachEcho'],['bracket','gradCrisis','factoryLast','windowLast']];
 const cards=rows.map(ids=>ids.map(id=>x.story.find(c=>c.id===id)).find(Boolean)).filter(Boolean).sort((a,b)=>x.story.indexOf(a)-x.story.indexOf(b));
 if(!cards.length)return '';
 return `<details class="ticketPath"><summary>翻到背面 · 那时我选了什么</summary>${cards.map(c=>`<div><small>${esc(c.time)}</small><b>${esc(c.label)}</b><p>${esc(c.note)}</p></div>`).join('')}</details>`;
}
function afterLetters(x,r){
 const team=x.career?.finalRole,work=x.flags.termChoice?termPeople(x).length:jobAfter(x).length;
 const rest=work+(team?teamAfter(x).length:0);
 const groups=[
  [x.flags.termChoice?'林禾和小周':'和我交过班的人',r.who.slice(0,work)],
  ['唐穗、赵川和任青',r.who.slice(work,rest)],
  ['家里和老朋友',r.who.slice(rest)]
 ].filter(([,letters])=>letters.length);
 return groups.map(([label,letters],index)=>`<details ${index===groups.length-1?'open':''} class="endLetters"><summary>${label}<small>${letters.length} 条近况</small></summary>
  ${letters.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`).join('');
}
