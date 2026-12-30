"use strict";
// 两所学校都在用的临时站。身份与题面分开抽，重新打开日记也能看到同一张单子。
const stopCrews=[
 ['校对三张站牌','比较发车记录，换下印错的时间','铅笔勘误单','校对'],
 ['录一条短广播','听清来电的人着急问什么，拼好两句话','八秒广播稿','转述'],
 ['送完三份通知','三处关门时间不同，自己排先后','蓝色签收联','跑站'],
 ['画一张小地图','给第一次来的人画路，避开施工围栏','绕行图章','画图']
];
const stopClock=n=>'16:'+String(n).padStart(2,'0');
function stopPuzzle(seed,k,p){
 const roll=(cap,shift=0)=>(seed>>>shift)%cap,third=roll(3,4);
 if(k===0){
  const a=22+roll(8,9),m=2+roll(3,12),b=3+roll(4,14);
  const times=[a+m,a+m+b,a+m+b+2],clue=times[third],delta=roll(2,18)?1:-1;
  const choices=['北巷口','临时站','菜市场'].map((name,i)=>[name,stopClock(times[i]+(third===i?delta:0))]);
  const order=roll(3,21);
  const stamps=choices.map((_,j)=>[stopClock(clue+(j-order)*delta),'贴上']);
  const reveal=p.length===2;
  return {mission:'印刷厂只印错了一张。先点错的那张，再贴新时间。',clue:'从学校 '+stopClock(a)+' 发车。到北巷口 '+m+' 分钟，再过 '+b+' 分钟到临时站，再过 2 分钟到菜市场。',choices,stamps,
   sample:p[0]==null?'三张新站牌，哪张要换？':choices[p[0]][0]+'　'+choices[p[0]][1]+' → '+(reveal?stamps[p[1]-3][0]:'选一个新时间'),
   ready:reveal,ok:p[0]===third&&p[1]===order+3,answer:choices[third][0]+'应该写 '+stopClock(clue),action:'贴新站牌'};
 }
 if(k===1){
  const audiences=[
   ['手机只剩一点电的学姐','先告诉我在哪儿上，最后一班还赶得上吗？',0,1],
   ['推着婴儿车的爸爸','先说从哪边上坡。过去后，在哪儿等车？',2,0],
   ['准备骑车来的学弟','车先搁哪儿啊？最晚哪趟能走？',3,1]
  ];
  const [person,line,first,last]=audiences[third],place=roll(2,11)?'邮局':'粮店';
  const tape=[['在'+place+'门口上车',4],['末班五点半',3],['西边有缓坡',3],['车棚能停车',4],['今天天气很好',4]];
  const order=tape.map((_,i)=>(i+roll(5,16))%5);
  const spoken=p.map(i=>order[i]),seconds=sum(spoken.map(i=>tape[i][1]));
  return {mission:'广播还剩 8 秒，按提问的顺序答两句。',clue:person+'「'+line+'」',
   choices:order.map(i=>[tape[i][0],tape[i][1]+' 秒']),sample:(spoken.map(i=>tape[i][0]).join('，')||'还没选录音')+'　'+seconds+' / 8 秒',
   ready:p.length===2,ok:spoken[0]===first&&spoken[1]===last&&seconds<=8,answer:'「'+tape[first][0]+'，'+tape[last][0]+'」',action:'按下播音键'};
 }
 if(k===2){
  const start=21+roll(5,9),order=[0,1,2].map(i=>(i+third)%3);
  if(roll(2,12))order.reverse();
  const cost=[2,3,4].map((_,i)=>2+roll(3,14+i*3)),places=['广播室','门卫室','车队'];
  // 每个截止点只给一分钟余量。任意两扇窗口对调，都会错过其中一枚章。
  const end=i=>start+sum(order.slice(0,order.indexOf(i)+1).map(j=>cost[j]))+1;
  const at=i=>start+sum(p.slice(0,i+1).map(j=>cost[j]));
  const ready=p.length===3,ok=ready&&p.every((j,i)=>at(i)<=end(j));
  return {mission:'三处都要签收。时间含路程和盖章，赶在截止那分钟交也算。',clue:'现在 '+stopClock(start)+'。点窗口排先后，拿完上一枚章才能去下一处。',
    choices:places.map((name,i)=>[name,cost[i]+' 分钟 · '+stopClock(end(i))+' 截止']),
    sample:p.length?p.map((j,i)=>places[j]+' '+stopClock(at(i))+(at(i)>end(j)?' 已关门':' ✓')).join(' → '):'先拿哪一枚章？',
    ready,ok,answer:'按「'+order.map(i=>places[i]).join(' → ')+'」走，还能余一分钟',action:'照这个顺序跑'};
 }
 // 格子按实际方位编号。每步只能画向共边的格，不能斜穿工地或折返。
 const mirror=roll(2,8),flip=i=>mirror?Math.floor(i/3)*3+2-i%3:i;
 const start=flip(6),end=flip(2),origin=p.at(-1)??start;
 const path=[[3,0,1],[3,4,1],[3,4,5],[7,4,1],[7,4,5],[7,8,5]][roll(6,11)].map(flip);
 const kiosk=path[1+roll(2,17)];
 const blocked=counts(9).flatMap((_,j)=>[start,end,...path].includes(j)?[]:[j])[roll(4,21)];
 const ready=p.length===4,ok=ready&&origin===end&&p.includes(kiosk);
 const dist=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3));
 const open=j=>j!==blocked&&j!==start&&!p.includes(j)&&dist(origin,j)===1&&dist(j,end)===3-p.length&&
  (j===end||counts(9).some((_,t)=>t!==blocked&&dist(t,j)===1&&dist(t,end)===2-p.length));
 const route=[start,...path,end].slice(1).map((j,i)=>({'-3':'上','-1':'左','1':'右'})[j-[start,...path][i]]).join('、');
 const choices=counts(9).map((_,i)=>[i===start?'校门':i===end?'临时站':i===blocked?'施工':i===kiosk?'报刊亭':'小巷',i===start?'起点':i===end?'终点':i===blocked?'封闭':i===kiosk?'经过这里':'']);
 return {mission:'从校门出发，点相邻的格子，画到临时站。',clue:'先去报刊亭接一年级的孩子。只能上下左右走，不能穿工地，四笔纸就满了。',choices,open,start,end,kiosk,blocked,
  sample:'已画 '+p.length+' / 4 笔　'+(p.includes(kiosk)?'接到人了':'别漏掉报刊亭'),ready,ok,answer:'按「'+route+'」画，正好能经过报刊亭',action:'贴到校门口'};
}
// 校庆任务给天生拿手的能力留位置。其余路线练到六点也能独当一面。
function stopSkill(x,k){return k===maxIx(x.profile?.base||[5,3,2,2])||lifeGift(x,k,6);}
function stopTurn(x){
 const [k,...p]=x.picks;
 const d=k==null?null:stopPuzzle(x.chapterSeed,k,p);
 const rich=stopSkill(x,k);
 const active=i=>!!d&&!d.ready&&(k===0?(p.length?i>=3&&i<6:i>=0&&i<3):k===3?d.open(i):!p.includes(i))&&i>=0&&i<d.choices.length+(d.stamps?.length||0);
 return {kind:'stop',k,p,d,rich,active,
  body:'老站台围起来修路，16 路临时挪到街角。两所学校一起帮忙。门房摊着四张纸，你有时间接一张。',
  linger:true,on(i,state,z){
   if(!Number.isInteger(i))return false;
   if(i===61)return chooseLife(z,answer('站在门口给人指路','',mainRoad(x)?'subjects':'workshop','你举着一块硬纸板。放学以后，陆续有几个人停下来，很认真地说了一声谢谢。',{heart:1,flag:{stopDuty:-1}}));
   if(i===62&&d){x.picks=[];return true;}
   if(i===63&&p.length){x.picks.pop();return true;}
   if(!d&&i>=0&&i<4){x.picks.push(i);return true;}
   if(active(i-10)){x.picks.push(i-10);return true;}
   if(i!==60||!d?.ready)return false;
   const next=mainRoad(x)?'subjects':'workshop',thing=stopCrews[k][2];
   const note=d.ok?['开车前，邱师傅把错的那张折起来，撕下干净的半截给你当书签。','八秒过去，你留的那点空白里，录到了远处一声「知道啦」。','第三枚章还没干，风把你额前的汗吹凉了。门房在蓝联背后添了一朵小花。','那孩子沿着你画的路走。这次他在前头拉你，走到转角还会回头等你。'][k]:
    '值班同学蹲在台阶上陪你又走了一遍。'+d.answer+'。你在纸的背面改了一次，明白是哪里出了岔子。';
   return chooseLife(z,answer(stopCrews[k][0]+(d.ok?' · 赶上了':' · 一起返工'),'',next,note,
    {heart:rich?0:-1,grow:k,xp:d.ok?k:null,item:d.ok?thing:null,flag:{stopDuty:k,stopWorked:d.ok}}));
  }
 };
}
station('moveStop',3,'高一 · 放学之前',16,'16 路今天停在哪儿',stopTurn);
