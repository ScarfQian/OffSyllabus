"use strict";
// 家人有自己的时间表。旧物的最后一个动作留到玩家独立生活以后。
const homeScenes=[
 ['妈妈围裙上还沾着面粉，跑到跟前，往你手里塞了个热卤蛋。','晚市连着响了十几声「收款到账」。你一把摔了铅笔，说不想再在葱花味的点菜单背面背单词了。','妈妈端来早面，先把旧点菜单翻了个面。碗底下是一沓崭新的白纸。','帮忙对完晚市的单，再去楼上背','借楼上的空桌子'],
 ['爸爸额角全是汗。「我和你妈换班错开了十分钟。来，爸背你上天桥。」','家长会，你身边的椅子空了一晚。爸妈都记成对方休班。回家时，冰箱上的红蓝倒班表被你撕成了两半。','倒班表换成了大字月历。只有你返程那天，挨着画了红蓝两颗星。','把两半纸拼好，拿来两支笔','请老师再给一次见面的时间'],
 ['外婆拎着小马扎，把你的手揣进她的袖筒。「外婆腿脚慢。知道你会在这儿等。」','八点，爸妈在视频那头让外婆别再给你钱买闲书。你扣下了手机。外婆头一回打断了他们，「书是我想看的。」','视频里镜头一晃，从茶几反光里能看见外婆手机背面的白胶布。上面歪歪扭扭写着「点绿圈，接电话」。','把书读给视频两头的人听','去图书馆办张卡'],
 ['爸爸推着车，车后座夹着一本拼音读物。「书店排队。抓紧我，咱们回家。」','家里换窗户，你攒了三年的画册被麻绳捆成一摞，正要卖废品。你在楼道里一本本往外抽。','书桌那一半一直空着。书架底下码着你从麻绳里抢回来的本子，上头盖着一块挡灰的格子布。','和爸爸一起分出一格书架','把本子抱到学校去'],
 ['妈妈攥着刚配好的黄铜钥匙，为你理平衣领。「还怕你回老巷子了呢。走，今天试试八分钟能不能到家。」','窗框渗水，你缩着腿写作业，手肘碰翻了半碗汤。家里人蹲在地上，拿干毛巾一点点吸卷子边角的水。','阳台还放着那把折叠椅。翻过来才看见，四条铁腿底下，早就缠满了静音的绒布。','抬起椅子，把桌子转个方向','去学校上晚自习'],
 ['黑色登机箱的轮子还在滴水。「火车晚了二十分钟。来，把书包搁箱子上。」','生日那天桌上摆好了三双筷子。七点半，手机又弹出改签的消息。你默默把第三双收回了碗柜。','轮到你出差路过家门。虾已经剥好了。爸爸手机一亮，置顶备忘录记着你这趟车的到站钟点。','再摆上一双，留碗长寿面','去同学家分蛋糕']
];
const backHome=x=>homeScenes[x.family[0]];
const firstCards=[['看路牌','铁牌上有班级',16],['拉一下书包带','叫住走错队的人',12],['问一声','找值日老师认路',18]];
station('gate',0,'一年级 · 16:10',40,'第一次放学',x=>({
 kind:'gate',body:x.picks.length?['原来你站对了。旁边那个绿书包却往三年级钻。小满踮着脚，把你的袖子扯了扯。','你拉住了那条快散开的书包带。男生回过头，眨了两下眼。现在，你们三个都不确定自己要站哪儿。','值日老师带你们指认各班的队尾。那个绿书包还跟着哥哥们跑。'][x.picks[0]]:'黄线外全是伞和头盔。说好了来接你的人还没到。你踮起脚，还是看不见。',
 quote:x.picks.length?(x.picks[0]===1?'「咱仨先找找一年级在哪。」':'「他好像也是我们班的。」'):'「'+(g?.name||'同学')+'，咱俩是不是站错队了？」',speaker:'小满',
 on(i,state,z){
  if(!firstCards[i])return false;
  if(!state.picks.length){state.picks.push(i);return true;}
  if(state.picks[0]===i)return false;
  const help=state.picks[0]===1||i===1;
  return chooseLife(z,answer(firstCards[state.picks[0]][0]+' → '+firstCards[i][0],'','waiting',help?'他一看前面高出一截的后脑勺，嘀咕了一句，「怪不得他们都不背儿歌。」':'老师领着男孩回了队。他冲你们做了个鬼脸。',{five:1,xp:help?1:0,grow:help?1:0,flag:{tug:help,firstMove:state.picks[0]}}));
 }
}));
station('waiting',0,'一年级 · 16:15',40,'多出来的五分钟',x=>pause('队伍排好了。老师说，可以在黄线里面等。你打出的两张牌刚好合得上，省下了五分钟。',[
 answer('和绿书包站一会儿','花 5 分钟 · 认识一个人','paper','他把捂软的半片山楂拍在你手心。「我叫陆小北。明天我肯定找得到。」',{bei:2,xp:1,grow:1,item:'半包山楂片',five:-1,spend:'陪小北认队'}),
 answer('在窗台下画车','花 5 分钟 · 试一次变通','paper','你给公交车画了六个轮子。小满说，少画了两面耳朵。她说的是后视镜。',{xp:3,grow:3,item:'六轮公交',five:-1,spend:'画一辆公交'}),
 answer('借传达室的电话','把时间留下 · 和家里打个招呼','paper','转盘绕了好几圈，听筒里响起熟悉的脚步声。「别挂，先听我走一会儿。」',{home:1,xp:0,grow:2,flag:{call:true}})
].map(o=>({...o,note:o.note+' '+backHome(x)[0]})),{speaker:familyLook(x)[0],quote:'你家这会儿也有人在赶路。'}));
station('paper',0,'四年级 · 数学课',36,'满分卷背面',x=>({
 kind:'paper',image:x.picks.length?44:36,
 body:x.picks.length?(knows(x,'六轮公交')?'这回你没忘画后视镜。':'你在两个站牌中间添了一辆车。')+(x.bei?(knows(x,'六轮公交')?'陆小北在后排小声数轮子，数到六的时候，全班都笑了。':'陆小北在后排提醒你，站牌底下还少画了一个绿书包。'):'老师没擦掉画。他把粉笔给了你。'):'放学从校门走到和平路站，走老桥要 13 分钟，穿新巷要 8 分钟。你写了 5，老师打了个大红勾。',
 speaker:x.picks.length?'小满':'江老师',quote:x.picks.length?'「可你算过没有，我们会早几分钟上车？」':'「背面画了什么？借我翻一下。」',
 on(i,state,z){
  if(!state.picks.length){state.picks.push(0);return true;}
  return chooseLife(z,answer('把卷子装进口袋','','clock','',{item:'站牌草图'}));
 }
}));
station('clock',0,'四年级 · 16:25',-2,'谁先上车？',x=>({
 kind:'clock',body:'16 路每天 16:40 到和平路站。把两条路都走一遍，看看省下的时间去了哪儿。',
 on(i,state,z){
  if(i===0||i===1){if(!state.picks.includes(i))state.picks.push(i);return true;}
  if(i===2&&state.picks.length===2)return chooseLife(z,answer('16:40，同一班车','','five','穿新巷要等 7 分钟，走老桥只等 2 分钟。多出来的 5 分钟，原来全落在站台上。',{five:1,xp:0}));
  return false;
 }
}));
station('five',0,'四年级 · 和平路站',-2,'小满把鞋带又系了一遍',x=>pause('车还没来。报刊亭刚拆了一包新卡，路边有一队蚂蚁正搬饼干渣。',[
 answer('问她为什么等这班车','花 5 分钟 · 和她坐下','duty','「以前从桥那边跑过来，喘得像刚打完仗。我妈老以为我又跟人赛跑。」车停稳了，邱师傅抬起遮阳板，看了眼女儿的鞋带，冲她轻轻点头。',{five:-1,spend:'和小满等车',man:2,xp:1,item:'16:40 的点头'}),
 answer('去报刊亭看半页漫画','花 5 分钟 · 以后能多绕个弯','duty','老板拿鸡毛掸子敲了敲玻璃。16:39，你俩跑回站牌，小满帮你把歪到肩膀上的红领巾拽正。',{five:-1,spend:'看了半页漫画',heart:2,man:1,xp:3,item:'顺路绕弯'}),
 answer('撕下草图给她，先回家','留住时间 · 画交给她','duty','第二天，画贴在她铅笔盒盖子里。两个站牌中间，多了一棵歪脖子树。',{home:1,xp:2,flag:{sketch:true}})
]));
station('farewell',1,'六年级 · 毕业照那天',44,'你们被分去了两所学校',x=>timePlan(
 (x.flags.sketch?'小满把那张画从铅笔盒上揭下来。':'小满抱着台旧录音机，坐在空教室里。')+'你去城北，她去河东。五点前还要把入学材料给家里送去。只能留两个十分钟。',2,[
 planItem('送入学材料','家里在街角等，今天就能交齐'),
 planItem('写一张字条','和小满约周六一起画转车的路'),
 planItem('听完那盘磁带','两首广播操的间隙，录进了一点蝉鸣',2),
 planItem('领小报实践表','给将来的自己写一封信')
 ],p=>{
 const post=p.includes(0),map=p.includes(1),tape=p.includes(2),letter=p.includes(3);
 const items=[map&&'小满桥手绘地图',tape&&'蝉鸣旧磁带',letter&&'给未来的信'].filter(Boolean);
 return answer(p.map(i=>['送材料','约周六','听完磁带','领实践表'][i]).join('、'),'','reunion',
 (map?'周六你等了半小时。小满抱着地图跑来，「坐反了一站！咱们干脆把方向也画上。」':tape?'小满把倒带键按了三回。第三遍才听清，蝉声里有人在喊你们回家。':letter?'信封上画着一扇开着的窗。':'相片还夹在你的书包里。')+(post?' 材料在下班前交齐了。':' 家里第二天又去了一趟。你答应下次早点说。'),
 {home:post?1:-2,man:map||tape?2:0,item:items,flag:{late:!post,map,tapeKept:tape},xp:tape?1:letter?3:0});
 },{linger:true,unit:'段',min:1,button:'走出小学校门'}));

station('reunion',2,'初一 · 第一个双休日',24,'哪一头先挂电话',x=>{
 const late=x.flags.late;
 const close=x.flags.map||x.flags.tapeKept;
 return suitBoard((late?'上回晚交材料，家里想亲眼看你写完作业。':'每科老师都说只占五分钟。五门功课加起来，已经吞掉一节课。')+(close?'小满按约在桥那头等。':'小满换了校服。你们已经两个月没见面了。'),3,[
  errand('周一的听写',3,'功课 +2 · 错题本',{study:2,item:'边角错题本'},{heart:-1}),
  errand('和小满走一站',2,'小满 +2 · 熟人能接力',{man:2,flag:{bridge:true}},{man:-1},'man'),
  errand('跟家里对个时间',late?3:2,'信任 +2 · 约好周末',{home:2,flag:{promise:true}},{},'home')
 ],d=>answer('周末收工','','club',
  (d[1]?'你们在两所学校中间找了一家文具店。店主记住了，总把两支同色的笔捆在一起。':'她把落在桥边的自动铅笔收进笔袋，下回再给你。')+(d[0]?' 听写只错一个字，错的是「赢」。':' 听写还得找个早读补上。')),
 {gift:knows(x,'顺路绕弯')?{k:3,gift:'顺路绕弯'}:x.bei?{k:1,gift:'小北的山楂片'}:moodGift(x),tutorial:true});
});
station('club',2,'初二 · 模型组',1,'胶水干在手上了',x=>pause(
 (x.bei?'小北冲你晃了晃粘在一起的手指。「完了，这回你得帮我写作业了。」':'寸头男生来借尺子。「我叫陆小北。咱们见过吧？一年级我站错队，传达室底下有个小孩，'+(x.flags.call?'抱着电话不肯挂。':'在画六个轮子的车。')+'」')+' 模型底座摔裂了。邻班小齐刚画好换乘图，老师却建议你退组，补一补弱科。',[
 answer('先列清单，再把模型交给小齐','留一下午交接 · 以后带进牌桌','dinner','小齐对完最后一颗螺丝，给你画了一条从家到实验楼最凉快的路。「路过往里看一眼就行。」',{study:2,qi:2,grow:2,xp:0,item:'移交清单',flag:{list:true}}),
 answer('重新分工，每天只干二十分钟','三个人凑一辆车 · 心气 −1','dinner','只拿了三等奖，还有个轮子歪着。三个人在看台分吃了一包辣条，谁也没提排名。',{craft:2,qi:3,grow:3,bei:2,heart:-1,xp:1,item:'歪轮子模型',flag:{model:true}}),
 answer('直接不去了，把时间都拿来补课','功课 +4 · 留下半截约定','dinner','弱科往上蹿了十二名。小齐把你的尺子搁在窗台，点点头，走了。',{study:4,xp:2,grow:0,flag:{gap:true}})
]));
station('dinner',2,'初三 · 模考前夜',26,'餐桌旁那把空椅子',x=>{
 const [,conflict,,a,b]=backHome(x);
 const style=x.family[1];
 return dialogueBeat(conflict,[
 answer(a,'跟家里说开 · 留下商量的机会','mock',['晚饭比平时长了十分钟。','最后一名是谁，今晚终于没人问了。','「那我也有件事没跟你说。」饭盛了第二碗。','家里把写好的时间表翻过来，背面留给了你。','没有人接话。第二天，书包里多了一盒切好的梨。'][style],{home:style===0||style===2?3:2,heart:1,flag:{open:true}}),
 answer(b,'想自己试试 · 获得一段自习','mock','你第一次自己决定周末怎么过。'+(style===3?' 冰箱上的安排还没撤下来。':' 回家时，门口的灯还亮着。'),{study:2,home:style===3?-1:0,xp:3}),
 ...(x.flags.promise?[answer('拿出初一商量好的办法','一家人分担 · 能多复习一轮','mock','你以为他们早忘了。抽屉里，那张小纸条和存折放在一起。',{home:1,study:2,flag:{open:true},five:1})]:[])
 ],{image:homePic(x),speaker:familyMode(x)[0],quote:familyMode(x)[1]});
});
station('mock',2,'初三 · 中考前两周',12,'中考前的三个下午',x=>{
 const rainy=x.chapterSeed%2===1;
 return timePlan((rainy?'周三的体育练习挪到了周五，和实验开放日撞了。':'周三开实验室，和数学答疑撞了。')+'本校把模考、平时训练和这几次准备合在一起看。离家近的走读班需要 7 点功课，住校和职教都能填。',3,[
 planItem('错题回放','功课 +2 · 周三',1,'三'),
 planItem('到操场练折返','功课 +1 · 心气 +2 · 周五',1,'五'),
 planItem('物理实验开放日','功课 +2 · 实作 +1',1,rainy?'五':'三'),
 planItem('和小齐查招生简章','实作 +1 · 懂得看轮岗条件'),
 planItem('带小满看桥下的猫','心气 +2 · 留一张合照')
 ],p=>answer('收起准考证','','split','校门口有一排卖冰粉的小车。你终于把计时的表摘了下来。',p.map(i=>[
 {study:2,xp:0,grow:0,item:'边角错题本'},{study:1,heart:2,grow:2,xp:2,flag:{sport:true}},{study:2,craft:1,grow:3,xp:3},{craft:1,qi:1,grow:1,flag:{brochure:true}},{man:1,heart:2,grow:3,item:'桥下的猫'}][i])),
 {unit:'格',button:'去看中考回音',tip:p=>'预估功课 '+(x.study+sum(p.map(i=>[2,1,2,0,0][i])))+' / 7 · 路线门槛为虚构'});
});
station('split',2,'初三 · 出分夜',26,'三张不同的简章',x=>{
 const next=x.flags.gap?'repairQi':'track';
 return dialogueBeat('电风扇把折页吹得哗哗响。拿出来比一比，哪条路你愿意亲自走三年？',[
 answer('河岸中学 · 走读','普高 · 每天通勤，放学能回家',next,'小齐也报了河岸中学。你俩将来隔着一堵墙上课。',{set:{route:'regular',dorm:false},home:1},x.study<7?'功课 '+x.study+' / 7，差一点':''),
 answer('河岸中学 · 寄宿','普高 · 周末回家，平时有室友',next,'家里把西瓜最甜的心儿留给你，行李单上写了两遍拖鞋。小齐分去了邻班。',{set:{route:'regular',dorm:true},xp:1}),
 answer('河岸交通职校','中职实训 · 可选贯通培养或进班组',next,'小齐也选了这儿。他发来一张实训楼平面图，红圈圈的是食堂炸鸡腿的窗口。',{set:{route:'trade'},craft:1})
 ],{speaker:'小齐',quote:x.flags.gap?'「尺子还在窗台。你明天来吗？」':'「别光看名字。翻到背面，有实习要去的地方。」',face:9});
});
station('repairQi',3,'暑假 · 实验楼',1,'窗台上的旧尺子',x=>pause('胶水早干了。小齐没提那次展评，低头把圆规收进盒子。',[
 answer('承认自己没说一声就走了','把今天留给他 · 可以重新搭档','track','「我那天还以为你病了。」他没有说没事。你们坐了一会儿，总算把剩下的零件分了。',{flag:{gap:false,list:true},qi:2,item:'补上的清单',heart:-1}),
 answer('收好尺子，先走了','保留距离 · 下次得自己做','track','你们后来还会点头，偶尔在群里替对方答一句话。',{study:1})
]));
station('track',3,'新学期 · 教务处',9,'带着哪种办法往下走',x=>dialogueBeat('你是个'+natures[x.temper][0]+'的人。'+(mainRoad(x)?'新学期要走班了。':'明天要去领工装了。')+' 选一种最想练的打法。之前练过的牌都留着。',lines5.map(([title,pattern,text],i)=>answer(title,
 ['连续处理同一件事','请熟人接一棒','攒力气给下一张','换目标，回头补一步'][i]+' · '+(i===matchOf[x.temper]?'性格拿手':'目前 '+grown(x,i)+' 级'),'moveStop','你把「'+title+'」写在了课表边上。',{set:{style:i},xp:i,grow:i})),{image:mainRoad(x)?0:37}));
station('subjects',3,'高一 · 走班前一晚',9,'选出自己的三门课',x=>({
 kind:'subjects',body:'语数外固定。物理、历史先选一门，再选两门。下方会跟着变化，看看自己喜欢的专业还在不在。',
 on(i,state,z){
  const sel=state.picks;
  if(i===6){
   const n=combinationIndex(sel);
   if(n<0)return false;
   return chooseLife(z,answer(combinations[n].join('、'),'','hallway','六本书，新课表。每门课都给你留下了一种习惯。',s=>choosePath(s,n)));
  }
  if(i<0||i>5)return false;
  if(sel.includes(i))state.picks=sel.filter(j=>i!==j);
  else if(i<2)state.picks=[i,...sel.filter(j=>j>=2)];
  else if(sel.filter(j=>j>=2).length<2)sel.push(i);else return false;
  return true;
 }
}));
function combinationIndex(picks){
 const picked=picks.map(i=>[...first,...extras][i]);
 return combinations.findIndex(c=>c.every(a=>picked.includes(a)));
}
station('hallway',3,'高二 · 课间',0,'两栋楼之间',x=>suitBoard('许知遥在走廊栏杆上摊开草稿。阿澈抱着录音机等一阵风。下节课在楼那头。',3,[
 errand('核对漏掉的一步',3,'功课 +2 · 认识许知遥',{study:2,yao:2,flag:{mentor:true}}),
 errand('给阿澈挡一挡风',2,'拿到录音机 · 心气 +1',{heart:1,flag:{radio:true},item:'广播室钥匙'}),
 errand('给小齐带课表',2,'实作 +1 · 小齐 +1',{craft:1,qi:1,flag:{brochure:true}},{},x.flags.gap?'':'qi')
],d=>answer('预备铃响了','','depth',d[1]?'录音里最好听的，是你们憋着没敢笑的那几秒。':d[0]?'「这回让我先讲。」她把红笔从你手里抽走了。':'你们踩着铃声进了教室。'),{gift:rideGift(x)||moodGift(x)}));
station('depth',4,'高三 · 2 月 26 日',9,'黑板上第一次写下了 100',x=>dialogueBeat('同一场高考，两种走法。'+combinations[x.combo].join('、')+'，'+(x.dorm?'住校':'走读')+'，拿手的牌是「'+lines5[x.style][0]+'」。两条路都会接上大学和工作。',[
 answer('先走几个关键日子','初次推荐 · 备考、赴约、考场和志愿','before','开学第一天，小满带来一只空的磁带盒。'),
 answer('完整过这 100 天','展开手牌、日历、兼职、补课和四条长约','hundred',''),
 answer('100 天 · 轻故事','更多时候聊完就走，每周多五分钟','hundred','',{set:{way:1}})
]));

station('before',4,'高三 · 三月',45,'两张写着周六的纸条',x=>pause('小满预约了剪辑机。后排传来新消息，江老师也把最后一堂压轴题课挪到了周六。',[
 answer('按约去广播室','赴约 · 毕业后一起听样带','sprint','小满把右耳的耳机扣到你头上。空白带头转了很久。你听见她小声说，「来了。」',{man:2,xp:1,flag:{tape:'兑现'}}),
 answer('下课再说吧','去答疑 · 小满会白等一场','sprint','老师讲到最后一步时，器材室的灯灭了。门卫筐里躺着个空带盒。',{study:3,man:-2,xp:0,flag:{tape:'错过'}}),
 answer('提前说，换成口述','花 5 分钟 · 两个人都不必白等','sprint','「那我带两只麦去，顺便录录阿澈吞口水。」这次你们说好不留原声。',{five:-1,study:2,man:1,spend:'提前改约',flag:{tape:'口述'}},x.five?'':'没有存下的五分钟')
],{face:0,speaker:'小满',quote:knows(x,'16:40 的点头')?'「我妈想听听那天的车门声。你还记得她抬起遮阳板的时候吗？」':'「你答应过，来帮我听一遍的。」'}));
station('sprint',4,'高三 · 五月',3,'刘姨关窗前的最后一勺',x=>suitBoard('拖堂四分钟。刘姨一抖勺，两块肉掉回锅里。她隔着热气认出你，又把那两块精准地捞了回来。「慢点吃，紫菜汤还热。」',3,[
 errand('订正三次错题',4,'功课 +3 · 心气 −1',{study:3,heart:-1}),
 errand('许知遥的讲义',3,'功课 +2 · 她也会教你',{study:2,yao:2,flag:{mentor:true}},{},x.flags.mentor?'yao':''),
 errand('去操场透气',2,'心气 +3 · 考场少分心',{heart:3,flag:{sport:true}})
],d=>answer('交最后一叠卷子','','examDay',d[1]?'讲义第一页，两个不同笔迹的错字挤在一起。':'讲台上的粉笔被装进了铁盒。'),{gift:rideGift(x)||moodGift(x)}));
// 关键日子。先定复查哪几科，再看题。重新读档、试改、撤销都用同一张原卷。
function rapidExam(x,p,edits=[]){
 const sub=['语文','数学','英语',...combinations[x.combo]];
 const base=386+Math.min(13,x.study)*10+Math.max(0,x.study-13)*5+Math.round((x.heart-6)*4);
 const seed=x.examSeed??x.chapterSeed;
 const rows=sub.map((name,i)=>{
  const top=i<3?150:100,spread=((seed>>>(i*4))%15)-7;
  const risk=3+(x.origin>>>(3*i))%11+(i<3?5:2);
  const pool=quickBank.filter(row=>row[0]===name);
  const [,question,...answers]=pool[(seed>>>(i*3))%pool.length],why=answers.pop();
  const order=[[0,2,1],[0,1,2],[1,2,0],[1,0,2],[2,1,0],[2,0,1]][(seed>>>(i*3+1))%6];
  const correct=(seed>>>(i*4+2))%4<(risk>=13?1:risk>=9?2:3);
  const original=correct?0:1+((seed>>>i)%2);
  const j=p.indexOf(i),selected=j>=0,answer=selected?(edits[j]??original):original;
  const fill=selected&&risk>=9?3:0;
  const gain=fill+(Number(!answer)-Number(correct))*(risk-(risk>=9?3:0));
  const marks=clamp(Math.round(base*top/750)+spread+gain,top,0);
  return {name,top,risk,gain,marks,question,answers,why,order,original,answer,fill,selected};
 });
 return {rows,total:sum(rows.map(r=>r.marks))};
}
station('examDay',4,'高三 · 6 月 7 至 9 日',12,'每场考试，最后一遍检查',x=>{
 const attempt=rapidExam(x,[]);
 return timePlan('先选打算复查的科目。圈上就会核对填涂，接着你能看一道犹豫过的题，决定改不改。没圈的按原卷交。',x.heart>=8?4:3,
 attempt.rows.map(r=>planItem(r.name,(r.risk>=13?'很不踏实':r.risk>=9?'有点犹豫':'比较有把握')+' · '+(r.risk>=9?'填涂待核':'填涂齐全'))),
 p=>answer('复查'+p.map(i=>attempt.rows[i].name).join('、'),'','lastLook','', {set:{examSeed:x.chapterSeed,examOrder:p}}),
 {unit:'科',button:'翻回卷面',tip:()=>x.heart>=8?'心气充足，多留了一次检查。':'圈好后不能换科，选择不改也可以。'});
});
station('lastLook',4,'考场 · 铃响之前',12,'橡皮停在哪一行',x=>{
 const order=x.examOrder,p=x.picks,at=p.length;
 const {rows}=rapidExam(x,order,p),r=rows[order[at]];
 const visit=x.flags.stopWorked&&at===0;
 const discard=r.original===1?2:r.original===2?1:r.order.find(i=>i!==0);
 return {kind:'examSheet',r,order,at,visit,discard,linger:true,body:r.question,
  on(i,state,z){
   if(!Number.isInteger(i)||i<0||i>4||visit&&i===discard)return false;
   const edits=i===4?p.slice():p.concat(i===3?r.original:i);
   if(i!==4&&edits.length<order.length){state.picks=edits;return true;}
   const {rows:done,total}=rapidExam(x,order,edits);
   const changed=done.filter(row=>row.answer!==row.original);
   const diff=sum(done.map(row=>row.gain-row.fill));
   const note=done.map(t=>t.name+' '+t.marks).join('，')+'。核填涂找回 '+sum(done.map(row=>row.fill))+' 分。'+
    (changed.length?'改了 '+changed.length+' 题，共'+(diff>=0?'多得 ':'少得 ')+Math.abs(diff)+' 分。':'你保留了原来的答案。');
   return chooseLife(z,answer('查分 · '+total+' / 750','','priority',note,{set:{score:total,quickRows:done}}));
  }
 };
});
station('priority',4,'高三 · 六月',17,'志愿表的第一行',x=>{
 const ids=collegeIds(x.combo);
 return timePlan(x.score+' 分 · '+combinations[x.combo].join('、')+'。从最想读的开始，按顺序填至多三个。只投第一个达到虚构门槛的志愿，可以点回去重选。',3,
 majors.map(([college,name,score,req],i)=>planItem(name,college+' · '+score+' 分'+(score>x.score?' · 未达':' · 可投'),1,'',ids.includes(i)?'':'缺少'+req)),
 p=>{
  const id=p.find(i=>majors[i][2]<=x.score)??-1;
  return answer(id===-1?'这一轮没投出去':majors[id][0]+' · '+majors[id][1],'','recording',id===-1?'餐桌上多了一本新计划册。你还有下一轮。':majors[id][4],{set:{major:id,priority:p}});
 },{unit:'个',button:'提交志愿',linger:true,compact:true,tip:p=>p.map(i=>majors[i][1]).join(' → ')||'可以填未达的志愿，也会有落空的可能'});
});
station('workshop',3,'职校一年级 · 开学',37,'领到第一套工装',x=>dialogueBeat((x.flags.brochure?'招生简章的折角处，写着两条实践路线。':'钟师傅把两张工位卡放在桌边。')+' 小齐'+(x.flags.gap?'去了另一组。':'已经找到炸鸡腿窗口了。'),[
 answer('机电实训','查台号、比记录，再决定怎么报告','check','工装袖子长了，师傅给了你一圈松紧带。',{craft:1,xp:0,set:{specialty:'机电实训',shift:{enter:true}}}),
 answer('交通运营 · 贯通班','排末班车，兼顾推车和夜班换乘','check','上课第一件事，老师把最后两班车的衔接时间擦掉了。',{study:1,xp:3,set:{specialty:'交通运营'},flag:{joint:true}})
]));
station('check',3,'职校二年级 · 实训考核',37,'第一次值班',x=>shiftChallenge(x));
station('tradeTest',3,'职校三年级 · 技能展',49,'技能展上的工位卡',x=>tradeBoard(x));
station('tradePass',3,'职教 · 毕业季',49,'实习证和下一张学生证',x=>dialogueBeat(
 (x.flags.joint?'贯通班的转段考核':'学校的升学模拟考核')+(x.flags.passed?'通过了。':'还差一项。可以先花一个暑假补考。')+'小齐想先进车队看看。',[
 answer('进班组实习','早点领工资 · 可以留在技术线','recording','师傅在你的衣柜上贴了一张手写的名字条。',{flag:{direct:true},set:{major:-1},cash:40,work:1}),
 answer(x.flags.passed?'读交通运营管理':'补考后读交通运营管理',x.flags.passed?'高职 · 有转入本科的通道':'暑假用来补考 · 心气 −2','recording','这张课表上多了两门关于人的课。',{set:{major:11},heart:x.flags.passed?0:-2}),
 answer('用技能作品申请数字媒体','高职 · 给图纸添上声音','recording',x.flags.model?'入学作品集的最后一页，是那只歪轮子。':'技能展上你们一起讲过的那张图，放在了作品集的最后一页。',{set:{major:12}},x.flags.team?'':'这次没有做搭档展示')
]));
const cuts=[
 ['00:00','车门轻响',4,'压缩空气，随后是咔哒一声。',0],
 ['00:04','母女闲聊',5,'邱师傅撤回了这一段。不能放进广播。',-1],
 ['00:09','风过树梢',5,'站牌上的纸角翻过来，又翻回去。',2],
 ['00:14','单车铃',3,'来自桥的那一侧。叮，叮。',3]
];
station('recording',4,'毕业季 · 和平路站',45,'B 面留给谁',x=>{
 const s=x.flags;
 const arc=x.school?.共同经历?.[0];
 const original=s.tapeClub?'三个人的试音还锁在小抽屉里。':s.tape==='口述'?'最早那卷带子已经撤下，你把写好的口述留在了日记里。':'';
 const later=original?original+'小满另录了一卷车声。':'';
 if(arc&&arc[1]===4){
  const own=arc[2].includes('母女');
  return pause(later+'小满把你们那期节目翻到背面。'+(own?'只压了两张的封面。一张给坐在车上的妈妈，一张给等车的女儿。':'十七秒，没有旁白。车门一开，隔壁班就猜中是哪趟车。'),[
   answer('把那段沉默听完','沿用百日篇的决定','sendoff','她把一只旧卡套推了过来。「我妈让带的。别把拉链又忘了。」',{flag:{release:own?'private':'public'},item:'16路旧站名卡套'})]);
 }
 if(arc&&arc[2].includes('母女')){
  return pause(later+'广播站来借带子。小满指指你们一起写下的标签。「说好了，只有两个人能听。」'+(arc[1]>=3?'邱师傅的回信留在背面。':'后半面仍然是空的。'),[
   answer('把原带交还给她','不交广播站 · 保留原先的约定','sendoff','她把磁带揣进贴身的口袋。「以后还有好长时间，可以慢慢录完。」',{flag:{release:'private'},item:'没寄出的节目单',man:1})
  ]);
 }
 if(arc&&arc[1]>=2&&arc[2].includes('同意')&&original)return pause(later+'这次她想给同学们听。邱师傅划掉了那段车里的谈话。',[
  answer('陪她从新带子里剪掉谈话','原先的选择不变 · 用新录的环境声','sendoff','广播响起，先是一声车门响。小满从口袋里掏出了一张新的借用单，上面还留着她们商量好的撤回日期。',{flag:{release:'public'},item:'第二张借用单',man:1})
 ]);
 if(s.tapeClub)return pause('你们约好只在三个人之间传阅。阿澈把借来的耳机擦干净，一副一副绕好。',[
  answer('把试音留在广播室的小抽屉里','只有你、小满和阿澈听过','sendoff','三个人轮流在小纸条上签名，给最后一个句号描了三圈。',{flag:{release:'club'},item:'三个人的签名条',man:1})
 ]);
 if(s.tape==='错过'&&!s.apology)return pause('器材室门口有两个纸箱。小满给录音机套好防尘罩，没说没关系。「那天我等到五点十分。后来自己借了台双卡机，录完了。」',[
  answer('说声对不起，帮她搬下楼','不会补回双人录音 · 还可以联系','sendoff','她撕下一张空标签贴在你手背。「车声我只留给我妈了。去了北方，要是录到好玩的，看心情发给你。」',{man:2,item:'空白磁带贴纸',flag:{apology:true}}),
  answer('把器材室钥匙还回去','不再许下新约定','sendoff','纸箱从你身边经过。胶带黏住了一小片树叶。',{flag:{quiet:true}})]);
 if(s.tape==='口述'||s.apology)return dialogueBeat('小满自己收好了母带，你们按说好的另做一段口述。',[
  answer('写下进站时间','不留原声','sendoff','她把 16:40 圈了两遍，塞进钱包。',{man:1,item:'口述小纸条'}),
  answer('只画站牌','不写她的名字','sendoff','她拿起笔，又补上了一棵歪脖子树。',{xp:3,item:'第二张站牌草图'})]);
 return {
  kind:'tape',linger:true,
  body:'小满把一盘十七秒的样带推了过来。邱师傅撤回了车上的闲聊。剩下的声音按什么顺序播，或者整盘留给她们，交给你定。',
  on(i,state,z){
   const p=state.picks;
   if(i===cuts.length){
    const mix=p.map(k=>cuts[k][1]),first=p[0];
    const note=p.length?['第一声气响出来，小满就笑了。「这辆车一开门，我就知道我妈来了。」','','风吹了好久。小满说，「以前我总怕迟到，原来站台上还有这个声音。」','第一声铃响的时候，小满不自觉地给右边让了点路。'][first]+' 她递来两只旧卡套。「以后我录谁的话，也给人家留把剪刀。」':'小满把耳机线接长，和妈妈一人一边。她们又重听了一遍。';
    return chooseLife(z,answer(p.length?'公开版 · '+mix.join(' → '):'只留给母女两人','','sendoff',note,
     {item:p.length?'16路旧站名卡套':'两张手绘封面',man:2,flag:{release:p.length?'public':'private',mix},xp:p.length?cuts[first][4]:1}));
   }
   if(!cuts[i]||cuts[i][4]<0)return false;
   if(p.includes(i))state.picks=p.filter(k=>k!==i);else p.push(i);
   return true;
  }
 };
});
