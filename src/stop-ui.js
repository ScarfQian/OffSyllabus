"use strict";
function learnerSheet(x,z){
 const pick=x.picks[0],d=z.draft;
 const rows=[...d.lines,['签字','三行都说得通，留着原表。']];
 return `<section class="paperRide splitRide stopRoom">
  <div class="copy">${smallRow('第三年 · 夜班交接','师傅，哪一行有问题？')}<p>${z.body}</p>
   <aside>${iconTicket}<div><strong>小陈</strong><p>${x.shift.here&&x.shift.there?'「您当年那张两站换乘表，我看了三遍。」':'「您那张旧表，边上还有一小行红字。」'}</p></div></aside>
   <div class="crewFine">圈一行让他再算，也可以签字。认准了练观察，也能省复核时间。</div>
  </div>
  <div class="worksheet">
   <div class="stopPieces mission2">${rows.map(([name,detail],i)=>actionButton('custom',i,`<span>${pick===i?'✓':i===3?'✎':i+1}</span><div>${labelRide(name,detail)}</div>`,'planTile'+(pick===i?' selected':''),false,true)).join('')}</div>
   <div class="planTail">${actionButton('custom',4,'接过笔，自己排','pencil')}${actionButton('custom',5,pick===3?'签回原稿 →':'递回小陈 →','gold',pick==null)}</div>
  </div></section>`;
}
function stopBoard(x,z){
 const {d,k,p}=z;
 const btn=(i,s,c='pencil',lock=false)=>actionButton('custom',i,s,c,lock,true);
 if(!d){
  const roles=stopCrews.map(([name,how],n)=>{
   const rich=stopSkill(x,n);
   return btn(n,`<div class="crewIcon">${art([9,5,16,0][n])}</div><div>${labelRide(name,how)}<small class="crewFee">${knackNames[n]} ${(x.profile||drawProfile(x.origin)).stats[n]} · ${rich?'拿手，免心气':'跟着学，心气 −1'}</small></div>`,'planTile stopRole'+(rich?' primeRole':''));
  });
  return echoStrip(x)+`<section class="paperRide stopRoom">
   <div class="postBanner"><div>${smallRow(z.time,z.title)}<p>${z.body}</p></div><div>${view(16)}</div></div>
   <div class="stopRoles">${roles.join('')}</div>
   <div class="planTail"><span>起步特长或练到 6 点免心气。做过就能练，赶上再留一张牌。</span>${btn(61,'留在门口指路 · 心气 +1','quiet')}</div></section>`;
 }
 const tile=([name,note],i)=>{
  const ix=p.indexOf(i),chosen=ix>=0;
  const no=chosen?'✓ '+(ix+1):i===d.start?'旗':k===3&&i===d.end?'16':k===3&&i===d.blocked?'×':k===3?'·':String((k===0?i%3:i)+1);
  return btn(i+10,`<span>${no}</span><div>${labelRide(name,note)}</div>`,'planTile'+(chosen?' selected':'')+(k===3?(i===d.blocked?' sealed':i===d.start?' stopHome':i===d.end?' stopFinish':i===d.kiosk?' kiosk':''):''),!z.active(i));
 };
 const sheet=`<div class="stopPieces mission${k}">${d.choices.map(tile).join('')}${d.stamps&&p.length?d.stamps.map((pair,j)=>tile(pair,j+3)).join(''):''}</div>`;
 return `<section class="paperRide splitRide stopRoom">
  <div class="copy">${smallRow('16 路临时站　/　'+knackNames[k],stopCrews[k][0])}<p>${d.mission}</p>
   <aside>${portrait(k===1?1:8)}<div><strong>${k===1?'广播室来电':'门房的纸条'}</strong><p>${d.clue}</p></div></aside>
   <div class="crewFine">${z.rich?'拿手，免心气':'跟着学，心气 −1'}　·　赶上可带走「${stopCrews[k][2]}」</div>
  </div>
  <div class="worksheet">${sheet}
   <div class="stopReceipt" aria-live="polite">${esc(d.sample)}</div>
   <div class="planTail">${btn(62,'换一张纸')}${btn(63,'撤一步','pencil',!p.length)}${btn(60,d.action+' →','gold',!d.ready)}</div>
  </div></section>`;
}
