"use strict";
// 黑板上和信封里各放一张。公开后的反应与私信回音分开写，信要隔两天才到。
function issueForWeek(){
 const h=g.home;
 switch(g.run.weekInk){
 case 2:return {
  title:'交白卷的那一面',who:2,tip:'知遥把名字折到背面。「能不能先讲讲，你也没做出来的那道题？」',
  cards:[
   [9,'我的半页草稿','画到这里，我也把辅助线擦掉了。','抽屉里多了四张没画完的图。','那行擦掉的字还看得见。下次咱俩从那儿接着算。'],
   [5,'没有名字的错题','请在第二行，换一支颜色的笔。','放学前有人添了一种解法。','看见你换了颜色。我也想试试，能不能不用红笔。'],
   [14,'午睡时关灯','总有人要睡十分钟才能接着听。','最后一排开始替大家拉窗帘。','你发现了啊。那天我把头埋在手臂里，根本没睡着。'],
   [7,'两个人的板书','粉笔递给你，错了我也在旁边。','周五的讲台多了一把椅子。','你站在那儿，我就敢把第二种解法讲完。']
  ],wants:0,unlock:g.friend[2]>=4,require:'许知遥信任达到4'};
 case 6:return {
  title:'家长开放日',who:house()[6],tip:'值日生要画一件家里的小事。还有一只信封，封口写着「我想自己做主的事」。',
  cards:[
   [19,'家里的夜灯',house()[0]+'，有人等到灯灭才去睡。','班里画出了二十几扇不同的窗。','昨晚我试着先睡了。今天你自己关的灯，我知道。'],
   [18,'志愿表的首行','我想先写自己想去的地方。','桌上摊开了两张写着不同答案的志愿表。','你先写吧。下一张留给我，咱们吃完饭再交换。'],
   [13,'留一口热饭','吃饭的时候，先不问卷子。','家委会把请家长发言改成了一起吃饭。','那就说好。星期天不谈分数，你来点菜。'],
   [2,'门口的声音',house()[2]+'。这些事我都记得。','有位家长站了很久，摘下眼镜擦了两遍。','我原以为你只顾读书，没留意过这些。']
  ],wants:1,unlock:h.changed||h.help>=2,require:'家里改变习惯，或一起做过两次事'};
 case 10:return {
  title:'被截掉的后半句',who:1,tip:'阿澈把耳机摘了。「大家都在等我解释。你愿不愿意先把话听完？」',
  cards:[
   [8,'十秒静音','传话前，留十秒问当事人。','课代表把群公告改成了这句话。','那十秒里，我想起最先该跟谁说对不起。'],
   [18,'一封更正信','只说已经弄清楚的事，不带别人的名字。','有人在群里撤回了一张截屏。','你没有让我交出另一个人的私事。谢谢你。'],
   [2,'等你说完','今天不赶末班车，你慢慢说。','晚自习以后，广播室的门开了一会儿。','你等到磁带空转也没问我。其实，前半句话也是真的。'],
   [7,'话筒的开关','能说话的人也可以自己按停。','从那天起，校广播站留了一份撤稿单。','我第一次发现，播到一半也能停下来。']
  ],wants:2,unlock:g.room.mutual>=44,require:'六班互助达到44'};
 case 14:{
  const past=g.pages.filter(y=>!y.passed);
  return {title:g.week===14?'最后一块黑板':'桥上的五分钟',who:0,tip:'明早值日生就来擦黑板。小满想知道，五分钟的近路，你现在还会选吗？',
   cards:[
    [16,'八分钟的小巷','赶时间的时候，我知道怎么早点到家。','有人画了一条到新车站的近路。','没关系，你先走。我在下一站等你。'],
    [22,'十三分钟的桥','走慢一点，能和你一起看晚霞。','值日生把擦黑板的时间推迟了五分钟。','今天不用赶车了，我妈也想跟我们一起走。'],
    [3,'留一处空白','这一块，给还没想好去哪儿的人。','直到最后一节课，空白里都有人添字。','我也不知道自己能去哪儿。还好你没问我。'],
    [9,'把第一期翻回来',past.length?'还记得「'+past[0].public[1]+'」吗？':'我们还缺第一期。','当初留下的粉笔印，湿抹布一擦又显出来了。','哪怕别的人都忘了，你还记得我们当时写的字。']
   ],wants:1,unlock:past.length>=2,require:'一起出过两期黑板报'};
 }
 default:return null;
 }
}
function afterCollision(){
 if(g.stage!=='afterCross')return;
 const issue=issueForWeek();
 if(!issue){afterEvent();return;}
 g.issue={...issue,slots:[-1,-1]};g.stage='chalk';
}
function mountSlip(i,target){
 const z=g.issue;
 if(g.stage!=='chalk'||!z?.cards[i]||i===3&&!z.unlock||![0,1].includes(target))return;
 const prev=z.slots[target];
 if(z.slots[1-target]===i)z.slots[1-target]=prev;
 z.slots[target]=prev===i?-1:i;
}
function setIssue(pass=false){
 if(g.stage!=='chalk')return;
 const z=g.issue,[a,b]=z.slots;
 if(!pass&&(a<0||b<0||a===b))return;
 if(pass){
  g.pages.push({week:g.week,title:z.title,passed:true});
  log('交给值日生',z.title+'这期你没有动笔。');
 }else{
  const visible=z.cards[a],letter=z.cards[b];
  // 公开的内容改变班级，私信改变人与人的关系。喜欢的那张能换来一次主动帮助。
  groupChange([2,6,1,5][a],[6,2,6,5][a]);
  const item={week:g.week,title:z.title,public:visible,letter,who:z.who,matched:b===z.wants,due:g.d+2,delivered:false};
  g.pages.push(item);log('六班黑板报 · '+visible[1],visible[2]+'　'+visible[3]);log('折进信封 · 给'+names[z.who],letter[2]);
  g.last=visible[3];feed(3,visible[3]);
 }
 g.issue=null;g.stage='afterCross';afterEvent();
}
function mailToday(){
 for(const letter of g.pages){
  if(letter.passed||letter.delivered||letter.due>g.d)continue;
  letter.delivered=true;
  const p=letter.who,x=g.bonds[p];
  if(!x){g.home.talks++;familyChange(letter.matched?9:4,-6,'读到了你写的那封信。');}
  else{
   apply({['p'+p]:letter.matched?4:2});
   if(letter.matched)x.credit=Math.min(2,x.credit+1);
  }
  feed(p,letter.letter[4],true);g.unread=letter.letter[4];
 }
}
