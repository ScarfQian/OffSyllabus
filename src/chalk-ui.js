"use strict";
function chalkScreen(){
 backdrop(24);
 const z=g.issue,[a,letterIndex]=z.slots,desc=(i,fill)=>i<0?fill:z.cards[i][1];
 return `<section class="surface chalkboard">
 ${head('六班黑板报　/　第 '+(g.pages.length+1)+' 期　·　两张纸条',z.title,b('album','看往期','glass'))}
 <div class="blackboard">${portrait(z.who)}<div><small>${names[z.who]}递给你一支粉笔</small><p>${z.tip}</p></div></div>
 <div class="pinboard">${z.cards.map(([icon,name,body],i)=>{
  const locked=i===3&&!z.unlock;
  return `<article class="slip ${locked?'waiting':''}">${art(icon)}<h3>${name}</h3><p>${locked?z.require+'后可用。':body}</p>
   <div class="pair">${button('post',i,a===i?'✓ 上墙':'上墙','chip '+(a===i?'picked':''),locked)}${button('privateLetter',i,letterIndex===i?'✓ 私信':'私信','chip '+(letterIndex===i?'picked':''),locked)}</div></article>`;
 }).join('')}</div>
 <div class="selection"><span>全班看见　·　${desc(a,'选一张上墙')}</span><span>只给${names[z.who]}　·　${desc(letterIndex,'选另一张写信')}</span></div>
 <div class="foot">${b('noPage','本期交给值日生','glass')}<small>上墙影响班风，私信两天后收到回复。可以反复改。</small>${b('publishPage','写好，放进信封　→','gold main',a<0||letterIndex<0)}</div>
 </section>`;
}
screens.chalk=chalkScreen;
function replayPages(){
 const pages=g.pages.map((x,i)=>{
  const header='<small>第 '+(i+1)+' 期　·　'+x.title+'</small>';
  if(x.passed)return '<article>'+header+'<p>这一期是值日生写的。</p></article>';
  return `<article>${header}<div class="blackboard">${art(x.public[0])}<div><b>${x.public[1]}</b><p>${x.public[2]}</p></div></div>
  <p>${x.public[3]}</p><small>信封背面　·　给${names[x.who]}</small><p>${x.letter[2]}</p><p class="reply">${x.delivered?'「'+x.letter[4]+'」':'信还在路上。'}</p></article>`;
 }).join('');
 popup('六班黑板报',`<div class="pastpages">${pages||'<p>与同学一起做事时，可能触发一期黑板报。每次能留一件事在墙上，另一件事只说给一个人听。</p>'}</div>`);
}
