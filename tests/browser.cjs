'use strict';
// 可选的实机烟测。只通过浏览器页面交互，不使用游戏的状态变量或存档接口。
// 例  node tests/browser.cjs teacher trade long    可用 GAME_URL 指定在线或本地单文件。
const {chromium}=require('playwright');
const path=require('node:path');
const {readFileSync}=require('node:fs');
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
 const upgrade=mode==='upgrade',demo=mode==='newcomer'||mode==='term',first=mode==='newcomer';
 const teacher=mode==='teacher'||upgrade;
 const joint=mode==='partner',late=joint||mode==='career',science=mode==='term'||mode==='career';
 let roster=false,hearing=false,retried=false;
 const trade=mode==='trade',long=mode==='long',phone=trade||mode==='small'||first||joint;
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
  await page.reload({waitUntil:'domcontentloaded'});
  await hit('continue');
  assert.equal((await screen()).frame,prior.frame,'读档场景不一致');
 }
 let exams=0,heard=false,resumed=false,step=0,updated=false,clinic=false,folio=false,reviewed=false;
 // 用旧版实际走到结尾，再让同一浏览器地址加载新版。两个版本都只读页面按钮。
 const upgradeURL='https://offsyllabus.test/';
 async function lesson(){
  await hit('practice');
  for(let k=0;k<6;k++){
   assert.equal(await buttons('practiceStep',k).count(),1);
   assert.equal((await screen()).spill,0);
   const panel=page.locator('dialog[open]');
   assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   if(k===2){
    await hit('practiceBack',2);await hit('practiceStep',1);await snap(phone?'lesson-mobile':'lesson');
   }
   await hit('practiceStep',k);
  }
  assert.match(await page.locator('dialog').innerText(),/同一班车/);
 }
 try{
  if(upgrade){
   if(!process.env.PREVIOUS_RELEASE)throw Error('请用 PREVIOUS_RELEASE 指向 1.0.1 单文件');
   await page.route(upgradeURL,route=>route.fulfill({path:updated?path.resolve(__dirname,'../OffSyllabus.html'):path.resolve(process.env.PREVIOUS_RELEASE),contentType:'text/html; charset=utf-8'}));
  }
  await page.goto(upgrade?upgradeURL:late?entry+'#career':demo?entry+(first?'#lesson':'#teacher'):entry,{waitUntil:'domcontentloaded'});
  assert.match(await page.title(),/这题不考/);
  if(mode==='teacher')await snap('cover');
  if(late){
   assert.match(await page.locator('dialog[open] h2').innerText(),/职称与团队/);
   if(!joint){
    await page.locator('dialog [data-a="termIntro"]').click();
    await page.locator('dialog [data-a="careerIntro"]').click();
    await snap('career-start');
   }
   await hit('termStart',joint?6:7);
  }else if(demo){
   assert.match(await page.locator('dialog[open] h2').innerText(),first?/新手教学/:/第一届学生/);
   await hit('close');
   await lesson();await hit('close');assert.match(await page.locator('.sideline').innerText(),/0 \/ 3/);
   await hit('practice');await hit('close');
   if(first){
    await lesson();await page.locator('dialog [data-a="termIntro"]').click();
   }else await hit('termIntro');
   await snap(first?'starter-mobile':'starter');
   await page.locator('dialog .teacherRoad summary').click();
   assert.match(await page.locator('dialog .teacherRoad').innerText(),/准备高校试讲/);
   await hit('termStart',first?0:1);
   await hit('coachOff');await resume();assert.equal(await buttons('coachOff').count(),0);
   await hit('menu');await hit('coachOn');await hit('coachAim');
   await hit('ride-mark',0);await hit('menu');await lesson();await hit('close');
   assert.equal(await page.locator('button.planTile.selected').count(),1);
   await hit('ride-clear');
   await hit('menu');await hit('help');await page.locator('dialog .teacherRoad summary').click();
   assert.match(await page.locator('dialog .teacherRoad [aria-current]').innerText(),/首聘三年/);
   await hit('close');
  }else if(mode==='small'){
   await hit('new');await hit('schoolQuick');await snap('pocket-school');
   await hit('manual');assert.match(await page.locator('#nextMove').innerText(),/已选亲自排课/);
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
     case 'plan':
      if(mode==='small'&&!exams){
       await hit('planAll',1);
       assert.match(await page.locator('.tailchores').filter({hasText:'亲自安排'}).innerText(),/亲自安排 3 天/);
       assert.match(await page.locator('#nextMove').innerText(),/确认课表/);
      }
      await hit('confirmPlan');break;
     case 'cross':await hit('cross');break;
     case 'table':
      if(!phone)await snap('hundred');
      for(let k=0;k<3&&await opt('play');k++){}
      await hit('bank');break;
     case 'afterCross':await hit('afterCross');break;
     case 'chalk':await hit('post',0);await hit('privateLetter',1);await hit('publishPage');break;
     case 'place':if(!await opt('meetOnly'))await hit('visit');break;
     case 'hand':
      if(mode==='small'){
       const aim=page.locator('button.coachAim:enabled');
       assert.match(await aim.getAttribute('data-a'),/^(play|quickSleep)$/);
       if(await aim.getAttribute('data-a')==='play')await aim.click();
      }else await opt('play');
      await hit('quickSleep');break;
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
   if(frame==='studio'&&teacher){
    assert.match(await page.locator('.echo').innerText(),/碗面|三个人对|四粒|桌上|字幕|剥完|追剧/);
    await snap('family');
   }
   if(kind==='end'){
    const finish=await page.locator('.ticketLetter').innerText();
    assert.match(finish,/自己的五分钟/);
    if(upgrade&&!updated)assert.match(finish,/青年教师/);
    if(upgrade&&!updated){
     assert.equal(await buttons('oldTerm').count(),0);
     updated=true;await resume();await hit('oldTerm');await hit('termStart',3);
     assert.equal((await screen()).frame,'termDesk');continue;
    }
    if(teacher||demo)assert.ok(clinic&&folio,'没有完成答疑和聘期考核');
    if(teacher||demo||late){
     assert.ok(roster&&hearing,'没有经过分工和职称评审');
     assert.equal(retried,joint);
     assert.match(finish,joint?/副教授 · 共同指导/:/教授 · 课题组负责人/);
     assert.match(finish,/唐穗/);
    }
    if(first)assert.match(finish,/补评通过/);
    if(mode==='term')assert.match(finish,/课题组负责人/);
    if(trade)assert.match(finish,/三班带教师傅/);
    if(long||mode==='small')assert.ok(heard);
    await resume();
    assert.equal(finish,await page.locator('.ticketLetter').innerText());
    const [download]=await Promise.all([page.waitForEvent('download'),hit('ride-copy')]);
    assert.equal(await download.failure(),null);
    assert.match(download.suggestedFilename(),/我的一生/);
    if(teacher||demo||late){
     const memory=JSON.parse(readFileSync(await download.path(),'utf8'));
     const post=memory.青年教师.职称与团队;
     assert.equal(post.最终职称,joint?'副教授':'教授');
     assert.equal(post.本轮申报,joint?'次年通过':'同行评议通过');
     assert.equal(post.证明人,science?'任青':'唐穗');
     assert.deepEqual(post.分工.map(t=>t.负责),['赵川','任青','唐穗']);
     assert.equal(post.曾独立带组,!joint);
     assert.equal(post.项目招新.length,2);
     assert.ok(post.项目招新[0].回信.includes('周三'));
     if(joint)assert.equal(post.原送审[1],'任青');
     assert.equal(memory.我的问题,'自己的五分钟');
    }
    if(upgrade){
     await hit('front');await hit('saves');await hit('load',0);
     assert.ok(await buttons('oldTerm').count());assert.match(await page.locator('.lastWords').innerText(),/自己的五分钟/);
     await hit('menu');await hit('saves');await hit('load',1);
     assert.equal(await page.locator('.ticketLetter').innerText(),finish);
     assert.equal(await buttons('oldTerm').count(),0);
     await hit('front');await hit('termIntro');await hit('termStart',2);
     await hit('menu');await hit('front');await hit('termIntro');
     assert.match(await page.locator('dialog').innerText(),/三本日记都已满/);
     await hit('termStart',3);await play([0,3,6,10]);
     await hit('menu');
     assert.match(await page.locator('dialog').innerText(),/临时试演/);
     await page.reload({waitUntil:'domcontentloaded'});await hit('saves');await hit('load',0);
     assert.ok(await buttons('oldTerm').count());
     await hit('menu');await hit('saves');await hit('load',1);
     assert.equal(await page.locator('.ticketLetter').innerText(),finish);
     await hit('menu');await hit('saves');await hit('load',2);
     assert.equal((await screen()).frame,'faculty');
     assert.deepEqual(errors,[]);
     console.log('旧版日记续篇通过 · 留言保留、续篇回到末班车、满三本时临时试演没有覆盖存档');return;
    }
    if(demo||late){
     assert.equal(await buttons('sameChild').count(),0);
     assert.equal(reviewed,first);assert.deepEqual(errors,[]);
     console.log(mode,late?'职称与团队通过':'教学与青椒篇通过',step,finish.split('\n').slice(1,3).join(' '));return;
    }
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
   if(frame==='oneMoreYear')retried=true;
   if(mode==='career'&&['rankDoor','staffMeet','rainCall','lateClass'].includes(frame))await snap(({rankDoor:'rank',staffMeet:'first-meeting',rainCall:'rain',lateClass:'late-class'})[frame]);
   if(frame==='newBadge')assert.equal(await page.locator('.jobRail').innerText(),(joint?'副教授':'教授')+' · 团队');
   if(frame==='termPhoto'&&!phone)await snap('graduation');
   if(frame==='termReturn')reviewed=true;
   if(frame==='termKeys'&&!phone)await snap('keys');
   if(kind==='roster'){
    roster=true;
    assert.equal(await buttons('ride-custom',18).count(),0);
    await play([0,4,8,9,9,10,1,5]);
    assert.equal(await page.locator('.memberPick.assigned').count(),3);
    assert.deepEqual(await page.locator('.grantControl b').allTextContents(),['2 份','1 份','0 份']);
    if(!joint)await opt('ride-custom',10);
    await opt('ride-custom',11);
    if(mode==='career')await opt('ride-custom',11);
    if(!joint&&await buttons('ride-custom',17).count()){
     await play([17,17]);
     if(await page.locator('.dutyReady').count()!==3)await play([17]);
    }
    const before=await page.locator('.dutyTable').innerText();
    await resume();
    assert.equal(await page.locator('.dutyTable').innerText(),before);
    if(late)await snap(joint?'team-mobile':'team');
    await play([18]);
    await hit('ride-book',4);
    assert.match(await page.locator('dialog[open]').innerText(),/小满桥项目/);
    assert.equal(await page.locator('.staffLine').count(),3);
    await hit('close');
   }else if(kind==='intake'){
    const send=()=>buttons('ride-custom',6).count();
    assert.equal(await send(),0);
    await play([0,3]);
    assert.equal(await send(),0);
    assert.match(await page.locator('.planTail').innerText(),/撞在了周三/);
    if(!await opt('ride-custom',4))await play([5]);
    const students=await page.locator('.newLetter h3').allTextContents();
    assert.equal(students.length,2);
    const chosen=await page.locator('.intakeSheet .choseWay').allTextContents();
    await resume();assert.equal(await send(),1);
    assert.deepEqual(await page.locator('.intakeSheet .choseWay').allTextContents(),chosen);
    if(late)await snap(joint?'letters-mobile':'letters');
    await play([6]);await hit('ride-book',4);
    const book=await page.locator('dialog[open]').innerText();
    for(const name of students)assert.ok(book.includes(name.split('　')[0]));
    await hit('close');
   }else if(kind==='hearing'){
    hearing=true;
    await play([science?1:2,science||joint?5:3]);
    const before=await page.locator('.hearingSheet').innerText();
    assert.match(before,joint?/延后一轮/:/能对上/);
    await resume();
    assert.equal(await page.locator('.hearingSheet').innerText(),before);
    if(late)await snap(joint?'hearing-mobile':'hearing');
    await play([6]);
   }else if(kind==='clinic'){
    clinic=true;await play([0,3,8]);await resume();
    assert.equal(await page.locator('.mentorWay.choseWay').count(),3);
    await snap(phone?'clinic-mobile':'clinic');await play([10]);
   }else if(kind==='folio'){
    folio=true;
    await page.locator('.doc0').first().click();
    if(!first)await page.locator('.doc1,.doc2').first().click();
    await resume();
    assert.equal(await page.locator('.dossier.choseWay').count(),first?1:2);
    await snap(phone?'portfolio-mobile':'portfolio');await play([9]);
   }else if(scenePath[frame]){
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
    const plan=frame==='rankPlan'?[0,science?2:1,3]:frame==='oneMoreYear'?[1,3]:frame==='termReturn'?[2]:frame==='applyJob'&&trade?[1,4]:planPath[frame]||[0];
    for(const i of plan)await opt('ride-mark',i);
    if(frame==='termReturn'&&first){
     assert.match(await page.locator('.planTail').innerText(),/已补齐/);
     await hit('ride-mark',2);await hit('ride-mark',3);
     assert.match(await page.locator('.planTail').innerText(),/现在交将不续聘/);
     assert.equal(await page.locator('button.coachAim').getAttribute('data-i'),'2');
     await hit('ride-mark',2);
     assert.match(await page.locator('.planTail').innerText(),/已补齐/);
    }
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
    else if(teacher&&await page.getByText('五分钟的安静',{exact:true}).count()){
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
     offers:trade?[1,0]:teacher?[0,1]:[0],contract:[0],terms:[0],
     rankDoor:science?[1]:[0],rankPanel:joint?[2]:[0],groupOffer:joint?[1]:[0],groupTerms:mode==='career'?[1]:[0],
     rainCall:[1],projectSign:[1],creditPage:science?[2]:[0],awayNight:joint?[1]:[0],newBadge:[0],
     termChoice:mode==='term'?[1]:[0],direction:teacher?[0,2]:[1],phdFork:[0,1],degree:[0],homecoming:teacher?[1]:[0]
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
