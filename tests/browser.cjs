'use strict';
// 可选的实机烟测。只通过浏览器页面交互，不使用游戏的状态变量或存档接口。
// 例  node tests/browser.cjs teacher trade long    可用 GAME_URL 指定在线或本地单文件。
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const entry=process.env.GAME_URL||pathToFileURL(path.join(__dirname,'../index.html')).href;
const shots=process.env.SHOTS;
const modes=process.argv.slice(2);
const scenePath={
 gate:[0,1],paper:[0,0],clock:[0,1,2],subjects:[0,2,3,6]
};
const planPath={
 farewell:[0,1],mock:[0,1,3],examDay:[0,1,2],priority:[5,8,11],
 campus:[0,2,3],degree:[0,3,4],fieldPlan:[0,1,2,3],seasons:[0,3,4,5],
 applyJob:[0,2,4],faculty:[0,2,3,4],checklist:[0],service:[1,2]
};
async function run(browser,mode){
 const trade=mode==='trade',long=mode==='long',phone=trade||mode==='small';
 const mobileWidth=+process.env.MOBILE_WIDTH||390;
 const viewport=phone?{width:mobileWidth,height:844}:{width:1440,height:864};
 const page=await browser.newPage({viewport,acceptDownloads:true,reducedMotion:'reduce'});
 const errors=[],views=new Set(),saved=new Set();
 page.setDefaultTimeout(8000);
 // 跨地区首次载入静态资源时，导航和牌面点击需要不同的等待时限。
 page.setDefaultNavigationTimeout(75000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().split('/').at(-1));});
 const snap=async key=>{
  if(!shots||saved.has(key))return;
  saved.add(key);
  await page.mouse.move(1,1);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(320);
  await page.screenshot({path:path.join(shots,key+'.jpg'),quality:89});
 };
 const buttons=(name,i)=>page.locator('button[data-a="'+name+'"]'+(i===undefined?'':'[data-i="'+i+'"]')+':visible:enabled');
 const hit=async (name,i)=>buttons(name,i).first().click();
 const opt=async(name,i)=>{if(await buttons(name,i).count()){await hit(name,i);return true;}return false;};
 const play=async seq=>{for(const i of seq)await hit('ride-custom',i);};
 const choose=async list=>{
  for(const i of list)if(await opt('ride-pick',i))return;
  await hit('ride-pick');
 };
 const screen=async()=>page.evaluate(()=>{
  const {page,frame,kind}=document.body.dataset;
  return {page,frame,kind,spill:document.documentElement.scrollWidth-innerWidth};
 });
 async function resume(){
  const prior=await screen();
  await page.reload();
  await hit('continue');
  assert.equal((await screen()).frame,prior.frame,'读档场景不一致');
 }
 let exams=0,heard=false,resumed=false,step=0;
 try{
  await page.goto(entry,{waitUntil:'load'});
  assert.match(await page.title(),/这题不考/);
  if(mode==='teacher')await snap('cover');
  if(mode==='small'){
   await hit('new');await hit('schoolQuick');await snap('pocket-school');
  }else await hit('journey');
  for(;step<440;step++){
   const {page:at,kind,frame,spill}=await screen();
   assert.deepEqual(errors,[]);
   views.add(frame);
   assert.ok(spill<=2,frame+' 横向溢出 '+spill);
   if(at!=='journey'){
    switch(at){
     case 'event':
      if(!resumed){await resume();resumed=true;}
      await hit('answer');break;
     case 'route':await hit('route');break;
     case 'fork':await hit('fork');break;
     case 'plan':await hit('confirmPlan');break;
     case 'cross':await hit('cross');break;
     case 'table':
      if(!phone)await snap('hundred');
      for(let k=0;k<3&&await opt('play');k++){}
      await hit('bank');break;
     case 'afterCross':await hit('afterCross');break;
     case 'chalk':await hit('post',0);await hit('privateLetter',1);await hit('publishPage');break;
     case 'place':if(!await opt('meetOnly'))await hit('visit');break;
     case 'hand':await opt('play');await hit('quickSleep');break;
     case 'exam':exams++;await hit('prioritize',1);await hit('prioritize',2);await hit('handIn');break;
     case 'result':await hit('result');break;
     case 'familyMeeting':await hit('familyAnswer');break;
     case 'week':await hit('draft');break;
     case 'evolve':await hit('evolve');break;
     case 'trait':await hit('learn');break;
     case 'apply':await hit('major',8);await hit('major',11);await hit('confirm');await hit('enroll');break;
     case 'end':
      assert.equal(exams,4);
      await page.locator('#words').fill('想和小满再等一次车。');
      await hit('graduate');heard=true;break;
     default:throw Error('意外的百日状态 '+at);
    }
    continue;
   }
   if(frame==='gate'){
    if(!long)await snap(phone?'pocket':'school');
    if(!phone){await hit('ride-book',0);await hit('close');}
   }
   if(phone&&frame==='waiting'&&kind!=='pause'){await hit('ride-book',0);await hit('close');}
   if(kind==='pause'){await hit('ride-next');continue;}
   if(frame==='studio'&&mode==='teacher'){
    assert.match(await page.locator('.echo').innerText(),/碗面|三个人对|四粒|桌上|字幕|剥完|追剧/);
    await snap('family');
   }
   if(kind==='end'){
    const finish=await page.locator('.ticketLetter').innerText();
    assert.match(finish,/自己的五分钟/);
    if(mode==='teacher')assert.match(finish,/青年教师/);
    if(trade)assert.match(finish,/三班带教师傅/);
    if(long||mode==='small')assert.ok(heard);
    await resume();
    assert.equal(finish,await page.locator('.ticketLetter').innerText());
    const [download]=await Promise.all([page.waitForEvent('download'),hit('ride-copy')]);
    assert.equal(await download.failure(),null);
    assert.match(download.suggestedFilename(),/我的一生/);
    if(mode==='small'){
     assert.equal(await buttons('sameChild').count(),0);
     await hit('front');await hit('saves');await hit('create',1);
    }else{
     await hit('sameChild');
     assert.equal((await screen()).frame,'gate');
     await play([0,2]);assert.equal((await screen()).frame,'waiting');
     assert.match(await page.locator('.prevNote').innerText(),/上次的选择/);
    }
    await hit('menu');await hit('saves');await hit('load',0);
    assert.equal((await screen()).kind,'end');
    assert.deepEqual(errors,[]);
    console.log(mode,'完成',step,'次场景判定',views.size,'种画面',exams,'场详细考试',finish.split('\n').slice(1,3).join(' '));
    return;
   }
   if(scenePath[frame]){
    if(frame==='clock'&&mode==='teacher'){
     await play([0,1]);await snap('route');await play([2]);
    }else if(frame==='gate'&&mode==='teacher'){
     await page.keyboard.press('1');await page.keyboard.press('2');
     assert.equal((await screen()).frame,'waiting');
     await page.keyboard.press('j');
     assert.match(await page.locator('dialog').innerText(),/拉一下书包带/);
     await page.keyboard.press('Escape');
    }else await play(scenePath[frame]);
   }else if(kind==='plan'){
    for(const i of frame==='applyJob'&&trade?[1,4]:planPath[frame]||[0])await opt('ride-mark',i);
    if(frame==='faculty'&&mode==='teacher')await snap('faculty');
    await hit('ride-submit');
   }else if(kind==='table'){
    await hit('ride-deal',2);await hit('ride-deal',0);
    if(frame==='reunion'&&!phone&&!long)await snap('cards');
    if(frame==='firstTeam'&&mode==='teacher')await snap('students');
    await hit('ride-focus',1);await hit('ride-deal',1);
    await hit('ride-bank');
   }else if(kind==='tape'){
    assert.equal(await buttons('ride-custom',1).count(),0);
    await play([3,0]);if(!phone)await snap('tape');await play([4]);
   }else if(kind==='field'){
    const seek=async name=>buttons('ride-custom').filter({hasText:name}).first().click();
    if(trade){await seek('交班本');await seek('更衣室');}
    else if(mode==='teacher'&&await page.getByText('五分钟的安静',{exact:true}).count()){
     await seek('定时录音');await seek('信号灯记录');
    }else await play([0,1]);
    await resume();if(!phone&&!long)await snap('practice');
    await play([5]);
   }else if(kind==='defend'){
    await play([0,1,2,5]);
    assert.equal((await screen()).kind,'defend');
    await play([0,1,2,1,3,4]);
    if(mode==='teacher')await snap('defence');
    await play([5]);
   }else if(kind==='flip'){
    await hit('ride-flip');if(mode==='teacher')await snap('redpencil');
    await choose([0]);
   }else if(kind==='write'){
    if(heard)assert.match(await page.locator('.blankPage').innerText(),/小满再等/);
    await page.locator('#lastWords').fill('自己的五分钟');
    await choose([0]);
   }else{
    const order={
     waiting:[0],club:[0],split:trade?[2]:[0,1],depth:long?[1]:[0],track:[0],tradePass:[0],
     sendoff:[1],store:[0,3],mentor:[2],meeting:[0],review:[1],fix:[0],
     offers:trade?[1,0]:mode==='teacher'?[0,1]:[0],contract:[0],terms:[0],
     direction:mode==='teacher'?[0,2]:[1],phdFork:[0,1],degree:[0],homecoming:mode==='teacher'?[1]:[0]
    };
    await choose(order[frame]||[0]);
   }
  }
  throw Error('未到终点');
 }catch(e){
  console.error(mode,step,await screen(),errors,(await page.locator('body').innerText()).slice(-550));
  throw e;
 }finally{await page.close();}
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
 try{for(const m of modes.length?modes:['teacher','trade','long'])await run(browser,m);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
