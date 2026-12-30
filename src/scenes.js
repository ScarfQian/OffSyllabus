"use strict";
// 百日篇保留逐日模型。进出章节都搬运实得经历，童年关系只影响练习和邀约，绝不直接给高考加分。
function intoHundred(x){
 const known=typeof pastChoices==='function'?pastChoices():{};
 const mem=knows(x,'蝉鸣旧磁带')?0:knows(x,'小满桥手绘地图')?1:knows(x,'给未来的信')?3:knows(x,'边角错题本')?2:1;
 const route=x.style;
 const config={name:g.name,seed:g.seed,mem,family:x.family,combo:x.combo,dorm:x.dorm,trait:[6,4,12,19][route],
  goal:x.goal||550,temper:x.temper,way:x.way||0,wish:x.origin%4,draws:1,method:route,known,journey:x};
 start(config);
}
function schoolInheritance(x){
 g.life=x;
 g.home.trust=clamp(g.home.trust+3*(x.home-5));
 g.friend[0]=Math.max(g.friend[0],Math.min(7,x.man));
 g.friend[9]=x.flags.gap?0:Math.max(g.friend[9],Math.min(6,x.qi));
 if(x.flags.gap)g.bonds[9].miss=1;
 if(x.flags.mentor)g.friend[2]+=2;
 if(x.flags.sport)g.friend[3]+=2;
 if(x.flags.radio)g.friend[1]+=2;
 if(x.flags.call)g.home.talks++;
 g.spare=x.five;
 g.xp[lineBase+x.style]=grown(x,x.style)>=2?4:1;
 // 从长篇带入的余额属于期初，不能让百日账本的收支平白多出一笔。
 g.c+=x.cash;g.run.beginMoney=g.c;
 g.m=clamp(g.m+(x.heart-6)*3);
 if(x.flags.model)g.skill[3]+=3;
 if(x.study>=6)g.extra.draw++;
 if(x.flags.list)g.extra.review=true;
 log('从初中带来','家里信任 '+g.home.trust+'，零用钱结余 '+x.cash+' 元，留了 '+(x.five*5)+' 分钟。');
}
function fromHundred(){
 if(g.stage!=='end')return false;
 const x=g.life||newChild(g.origin,[g.home.house,g.home.style,g.home.account]);
 if(!g.life){x.profile=ensureProfile(g);x.guide=g.guide!==false;x.uses=[0,0,0,0];x.uses[matchOf[g.run.temper]]=1;}
 x.style=g.method.id;x.combo=g.combo;x.dorm=g.dorm;x.temper=g.run.temper;
 x.score=g.tests.at(-1).total;x.major=g.ending.id;x.route='regular';
 x.home=Math.round(g.home.trust/10);x.cash=g.c;x.heart=clamp(Math.round((g.m+g.e)/20),10);
 x.man=g.friend[0];x.qi=g.friend[9];x.yao=g.friend[2];x.five=g.spare;
 const training=carrySchool(x);
 if(g.flags.futureDay)x.flags.futureDay=g.flags.futureDay;
 if(g.flags.anotherLetter)x.flags.anotherLetter=true;
 x.study=clamp(Math.round((x.score-380)/23),12,2);x.work+=Number(sum(g.run.job)>=2);
 x.flags.tape=g.flags.cutText?'口述':g.flags.tape;x.flags.tapeClub=g.flags.tapeClub;x.flags.apology=g.flags.tape==='错过'&&g.bonds[0].miss>0&&g.bonds[0].miss===g.bonds[0].repaired;
 x.flags.gap=g.bonds[9].miss>g.bonds[9].repaired;
 x.flags.radio=!!g.stories[0];x.flags.mentor=!!g.stories[1];x.flags.sport=!!g.stories[2];
 x.flags.sixth=g.stories.indexOf(4);
 x.school=keepsake();x.schoolWords=g.ending.words;
 const keeps=[memories[g.mem][0],...g.ending.method.map(id=>cards[id].name),...g.run.bought.map(i=>goods[i][0])];
 for(const item of keeps)if(!knows(x,item))x.items.push(item);
 x.story.push({id:'hundred',part:4,image:17,time:'高三 · 六月',title:'整整一百天',label:lines5[x.style][0],note:'高考 '+x.score+' 分，'+(x.major<0?'这轮志愿落空。':'收到'+majors[x.major][0]+'的信。'),changes:training.concat(keeps)});
 g.life=x;g.stage='journey';x.echo=null;
 arrive(x,'recording');
 return true;
}
function rideGift(x){
 if(x.flags.list)return {k:0,gift:'移交清单'};
 if(x.flags.model)return {k:1,gift:'歪轮子'};
 if(x.flags.mentor)return {k:0,gift:'知遥的便签'};
 if(x.flags.sport)return {k:2,gift:'陈放的秒表'};
 if(x.flags.radio)return {k:3,gift:'阿澈的底噪'};
 if(x.flags.call&&x.home>=5)return {k:1,gift:'回家电话'};
 return null;
}
const schoolSigns={
 物理:['推理','能顺着式子找回被擦掉的一步',0],历史:['史料','问同一件事，听两份讲述',1],
 化学:['步骤','按清单检查遗漏',0],地理:['空间','试着把道路转成一张图',3],
 政治:['论证','帮别人把话讲明白',1],生物:['观察','多留一轮时间等变化',2]
};
function collegeIds(combo){
 const sub=combinations[combo];
 return majors.map((m,i)=>[i,m[3]]).filter(([,r])=>!r||(r==='物化'?sub.includes('物理')&&sub.includes('化学'):sub.includes(r))).map(([i])=>i);
}
function choosePath(x,i){
 x.combo=i;
 return {grow:[...new Set(combinations[i].map(v=>({物理:2,历史:1,地理:3,化学:0,生物:0,政治:1})[v]))],xp:combinations[i].map(v=>schoolSigns[v][2]),item:'走班课表 · '+combinations[i].map(v=>v[0]).join('')};
}
function moodGift(x){
 if(x.temper===1)return {k:2,gift:'再来一次'};
 if(x.temper===2)return {k:0,gift:'漏掉的一行'};
 if(x.temper===3)return {k:1,gift:'多带一把伞'};
 if(x.temper===4)return {k:3,gift:'试个新法子'};
 return {k:0,gift:'先听完'};
}
const birthday=x=>['春','夏','秋','冬'][x.origin%4];
// 人生中相同的一件东西可以用许多年。每次只在相应剧情里点明一次缘由。
const familyLook=x=>households[x.family[0]];
const familyMode=x=>atmospheres[x.family[1]];
const familyPocket=x=>budgets[x.family[2]];
const homePic=x=>18+x.family[0];
function chapterResult(x){
 const s=x.flags;
 const job=x.job||'河岸城';
 const stay=s.apprentice?.lastChoice||({wait:'在门外多等五分钟',chair:'把过道的椅子往旁边挪一点',photo:'请家里人也来听'}[x.career?.lastLine])||(s.flip?'把五分钟交了出去':s.sharedEnd?'留下了半张纸':'按自己的步子走');
 const who=s.termChoice?termPeople(x):jobAfter(x);
 if(x.career?.finalRole)who.push(...teamAfter(x));
 who.push(...routeMessages(x));
 if(s.tableAtHome)who.push(tableAtHome[x.family[0]][3]);
 if(quietFriend(x))who.push('小满的消息停在「改天吧」。她照旧寄来了一张没有写字的明信片。');
 else if(s.release==='private')who.push('小满给你看过新做的节目单。你们没播的那几秒钟，她和妈妈自己留着。');
 else if(s.release==='public')who.push(s.mix?'小满的新节目没有旁白。第一声还是你剪进去的「'+s.mix[0]+'」。':'小满的新节目没有旁白。你还能听出16路的车门声。');
 else if(s.release==='club')who.push('毕业时的那段试音，始终只在你、小满和阿澈之间流转。');
 else if(s.apology)who.push('小满重新约你走了一站路。她肯写下一句话，那次没能一起录下的声音，就让它过去了。');
 else if(x.man>=3)who.push('小满换了城市，你们照旧互发窗外的天气。');
 else who.push('群里偶尔有人发来一班16路。小满有自己的日子，你也是。');
 if(s.gap)who.push('小齐见面还会点头。你收回了尺子，那次交接却一直没说完。');
 else if(x.qi>=3)who.push('小齐把你家的站标在新版换乘本上，旁边多了一家开到凌晨的面馆。');
 if(s.liang==='no')who.push('梁敏回邮件一向准时。她的近况，你要从别人嘴里听了。');
 if(s.liang==='yes')who.push('梁敏发来下一次合作的空白分工表，这回请你先填不想接的事。');
 if(s.relinked)who.push('小北发了个定位。说来都来了，顺手给车打个气。');
 return {job,stay,who};
}
// 去向由实际带教结果、交接方式和最后的选择共同决定。旧档用原来的职业结尾。
function endTitle(x){
 const s=x.flags,a=s.apprentice;
 if(x.career?.finalRole)return badgeTitle(x);
 if(s.termChoice)return termJobs[s.termChoice][1];
 if(a?.ending){
  if(a.track==='counter')return a.ready?'有人坐上小凳子':a.closed||a.passed||a.quick?'早班和晚班':'流动的三号窗';
  if(a.track==='transit')return a.exam?'夜班调度室':'等下一班车的人';
  return a.exam?'所有人都停过表':'小陈的红笔';
 }
 return s.flip?{tech:'晚五分钟的汽水',office:s.receipt?'对得上的两道齿':'陈皮糖纸',teach:'一页新的记录'}[x.position]:s.sharedEnd?'愿意一起晚一点':'下一班车';
}
function tripCopy(x){
 const result=chapterResult(x);
 return {游戏:'这题不考 · 五分钟的去向',名字:g.name,结局:endTitle(x),人物:profileCopy(x),印章:cardStamp(x)?.title,百日训练:x.schoolPractice,局号:x.origin,家庭:[familyLook(x)[0],familyMode(x)[0],familyPocket(x)[0]],性格:natures[x.temper][0],
  走过的路:x.story.map(d=>[d.time,d.title,d.label,d.note,d.changes]),高三:x.school||x.score,手艺:skillNames.map((n,i)=>[n,grown(x,i)]),曾经留下:x.items,花掉的时间:x.spent,
  ...(x.flags.termChoice?{青年教师:termResult(x)}:{}),去向:result.job,同行:result.who,最后的选择:result.stay,我的问题:x.words||'这题先空着'};
}
