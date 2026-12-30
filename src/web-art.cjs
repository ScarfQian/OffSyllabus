'use strict';
// 原画保持不动。仅当更新 PNG 时，才需要给发布目录生成等尺寸的网页编码。
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
const {images}=require('./build.cjs');
async function encode(){
 const art=path.join(__dirname,'..','art');
 const out=path.join(art,'web');
 fs.mkdirSync(out,{recursive:true});
 for(const name of images){
  const source=sharp(path.join(art,name+'.png'));
  const {width,height}=await source.metadata();
  const web=await source.webp({quality:92,smartSubsample:true,effort:5}).toFile(path.join(out,name+'.webp'));
  if(web.width!==width||web.height!==height)throw Error('图集尺寸变化 '+name);
  console.log(name,width+' × '+height,web.size);
 }
}
encode().catch(error=>{console.error(error);process.exitCode=1;});
