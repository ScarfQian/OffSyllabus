"use strict";
// 博士返修用一叠可以前后相接的便签。答辩只能使用已经允许的材料，接力也不能替别人作答。
function replySlips(x){
 const s=x.flags,old=!s.changed,linked=s.liang==='yes'||s.coEdited;
 const local=!!(s.pilot&&old||s.access||s.fieldCall&&old);
 const notes=[
  ['档案','底稿','核对两份公开材料',lens(x)[0]+' · 先核对，再重演'],
  ['底稿',linked?'电话':'图书馆',linked?'请同门照说明重做':'请校外同行复做','接在核对之后 · 带走一份可演示的结果'],
  [local?'电话':'档案','回执',s.water?'核对本次同意与撤回':'剔除没有许可的材料',s.water?'留住样本内描述，记录当事人的选择':'只留公开材料，写清他人的贡献'],
  ['电话','旧物','接家里的电话',s.promise&&s.open?'还记得初一那个约定 · 另存 5 分钟':'听完那条长语音 · 心气 +2'],
  ['回执','电话','教下一届怎样收回一张表','同门能接手 · 入职带学生少走一步']
 ];
 if(!linked&&s.transfer)notes[1][1]='回执';
 if(old&&s.trace&&s.fieldRecords?.length)notes[0][3]='翻出「'+s.fieldRecords[0]+'」核对版本';
 return notes;
}
function replyPlan(x,p=x.picks){
 const notes=replySlips(x),stamp=cardStamp(x);
 let nights=0,free=0,previous=null;
 const s=x.flags;
 const limit=1+Number(s.coEdited||stamp?.k===1&&s.liang==='yes'||s.folio==='steps'&&!s.changed);
 // 这次家里来电与现场教学定在同一刻。完整示范课能改为课前看录像、课后再答疑。
 const overlap=i=>s.folio==='steps'&&(i===3&&p.includes(4)||i===4&&p.includes(3));
 const cost=i=>previous!=null&&free<limit&&notes[previous][1]===notes[i][0]?0:1;
 const log=[];
 for(const id of p){
  const fee=cost(id);
  log.push({id,fee});
  nights+=fee;free+=1-fee;previous=id;
 }
 const total=2+Number(x.extra),left=total-nights;
 const choices=notes.map((n,i)=>({n,i,fee:cost(i),lock:p.includes(i)?'已经办过':i===1&&!p.includes(0)?'先核对公开材料':overlap(i)?'和另一件事同在 16:40':left<cost(i)?'这周排满了':''}));
 const replayed=p.includes(1),boundary=p.includes(2),called=p.includes(3),taught=p.includes(4);
 const support=!!(x.flags.promise&&x.flags.open&&called);
 const next=previous!=null&&free<limit?notes[previous][1]:'';
 return {choices,log,left,total,next,limit,free,proof:{replayed,boundary,called,taught,support,order:p.slice(),free,nights}};
}
function answerSlips(i,x,z){
 const d=z.desk,p=x.picks;
 if(!Number.isInteger(i)||i<0||i>7)return false;
 if(i<5){
  if(d.choices[i].lock)return false;
  p.push(i);return true;
 }
 if(i===5){if(!p.length)return false;p.pop();return true;}
 if(i===6){
  if(!x.five||x.extra&&d.left===0)return false;
  x.extra=!x.extra;return true;
 }
 if(!p.length)return false;
 const proof=d.proof,s=x.flags,used=proof.nights>2;
 const {replayed,boundary,called,taught,support}=proof;
 let note=called?(support?'电话那头的人翻出初一的纸条，念出当时约好的时间。「只要你说几点，家里就等到几点。」':backHome(x)[2]+' 你没急着挂。'):'再拿起手机，家里的语音只有两秒。「不急，明天也行。」';
 if(replayed)note+=' 复做的人在最后一行打了勾。那页以后可以拿去试讲。';
 if(boundary)note+=s.water?' 你把同意范围和撤回记录分开装好。':' 没有获准的内容留在了原处。';
 else if(s.water)note+=' 没来得及核授权范围。答辩先用公开材料，或改期重访。';
 if(taught)note+=' 学妹亲手拿出撤回的纸页，还给原主。';
 return chooseLife(z,answer(p.map(j=>d.choices[j].n[2]).join(' → '),'','review',note,[
  used?{five:-1,spend:'把返修的第三晚腾出来'}:{},
  {flag:{proof,homeSeen:!!s.homeSeen||called},heart:called?2:0,home:Number(called),five:Number(support),
   item:[replayed?'带版本号的复做记录':'',taught?'交给下一届的撤回说明':'',boundary?'归过档的许可范围':''].filter(Boolean),
   paper:Number(replayed),grow:p.map(j=>[0,2,0,1,1][j]),xp:proof.free?1:null}
 ]));
}
station('proofDesk',7,'博士 · 返修前两晚',42,'催还单和未接来电',x=>{
 const s=x.flags,desk=replyPlan(x);
 const clash=s.folio==='steps'?'来电和带新同学都在16:40，只能选一个。':s.folio==='lesson'?'给下一届放示范课，接电话也赶得上。':'';
 const lead=s.folio==='steps'&&!s.changed?'同题样例可用，能接两次。':s.coEdited?'初稿互读过，可以接两次。':desk.limit===2?'梁敏认得你的接力印章，可以接两次。':'这次能接一次。';
 return {kind:'proof',body:'还书期限和回信撞在一起。上张便签右侧的字，正好接上下张左侧的字，就能在同一个晚上办。'+lead+clash,
  speaker:s.liang==='yes'?'梁敏':'馆员',quote:s.liang==='yes'?'「我们分头读。你把刚校完的那版给我。」':'「还书箱就在门外。你先接电话吧。」',
  desk,linger:true,on:answerSlips};
});
