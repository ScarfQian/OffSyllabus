'use strict';
const fs=require('node:fs');
const path=require('node:path');
const read=(file,mode='utf8')=>fs.readFileSync(path.join(__dirname,file),mode);
const chapters=[];
for(const n of ['01-从入学到选科','03-从大学到第一届学生']){
 const doc=read('../docs/261230-'+n+'.md');
 let heading='';
 for(const row of doc.split('\n')){
  if(row.startsWith('## '))heading=row.slice(3);
  if(!/^\|\s*\d\d\s/.test(row))continue;
  const [title,...body]=row.split('|').slice(1,-1).map(x=>x.trim().replace(/\[([^\]]+)\]\([^)]+\)/g,'$1'));
  chapters.push([heading,title,...body]);
 }
}
if(chapters.length!==125)throw Error('设计事件数量不符 '+chapters.length);
const images=['cover','days','campus','items','faces','homes','street','river','ages','city','memory','work','term','faculty'];
const styles=['style','home','spring','table','journey','notebook','faculty','growth','stop','album'];
const core=['catalog','events','life','paths','classroom','neighborhood','calendar','chalk','dispatches','spring','street','methods','table','growth'];
const modules=[...core,'journey','scenes','little','shift','older','field','topics','lab','apprentice','along','stop','handcraft','term','faculty','projects','replies','turns','views','neighborhood-ui','chalk-ui','spring-ui','street-ui','table-ui','journey-ui','lesson','term-ui','faculty-ui','growth-ui','stop-ui','try-ui','album-ui','main'];
const inline=(name,type)=>'data:'+type+';base64,'+read('../art/'+name,'base64');
function build(offline){
 const art=(name,type)=>offline?inline(name,type):'art/'+name;
 const textures=images.map(k=>'.asset-'+k+'{background-image:url("'+art('web/'+k+'.webp','image/webp')+'")}').join('\n');
 // 两种入口使用相同脚本和样式。在线版在解析第一屏时并行获取封面，减少首屏串行请求。
 const preload=offline?'':'<link rel="preload" as="image" fetchpriority="high" href="art/web/river.webp">';
 const css=styles.map(k=>'<style>'+read(k+'.css')+'</style>').join('\n');
 const data='const chapters='+JSON.stringify(chapters).replaceAll('<','\\u003c')+';';
 const code=modules.map(k=>'<script>\n'+read(k+'.js')+'\n</script>').join('\n');
 return read('page.html').replace('/*STYLE*/',()=>preload+css+'\n<style>'+textures+'</style>')
  .replace('/*GAME*/',()=>'<script>'+data+'</script>\n'+code)
  .replace('ICON',()=>art('ticket.svg','image/svg+xml')).replace('SOUND',()=>art('river.m4a','audio/mp4'));
}
if(require.main===module){
 const check=process.argv.includes('--check');
 for(const [file,offline] of [['index.html',false],['OffSyllabus.html',true]]){
  const html=build(offline);
  if(!check)fs.writeFileSync(path.join(__dirname,'..',file),html);
  else if(offline&&!fs.existsSync(path.join(__dirname,'..',file))){
   console.log(file,'可生成，工作区暂无离线文件');continue;
  }else if(read('../'+file)!==html)throw Error(file+' 需要重新生成，请运行 node src/build.cjs');
  console.log(file,check?'检查完成':'已生成',Buffer.byteLength(html),'字节');
 }
}
module.exports={chapters,modules,core,build,images};
