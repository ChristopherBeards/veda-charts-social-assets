// Makes Reels from specs. See ../../README.md, "kit/reels".
//   node reels/render.js specs.json out/ --stills    pictures of each scene and the checks, no video
//   node reels/render.js specs.json out/             the checks, the pictures and the .mp4
const{chromium}=require('playwright');const fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process');
const[,,specFile,outDir='out',...flags]=process.argv,FPS=30,stillsOnly=flags.includes('--stills');
const synth=require('./sound.js');
const ffmpeg=process.env.FFMPEG||(()=>{try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'});return'ffmpeg'}catch{return execFileSync('python3',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim()}})();
(async()=>{const raw=JSON.parse(fs.readFileSync(specFile));const specs=Array.isArray(raw)?raw:[raw];fs.mkdirSync(outDir,{recursive:true});let bad=0;
 const browser=await chromium.launch({...(process.env.REEL_CHANNEL?{channel:process.env.REEL_CHANNEL}:{}),args:['--allow-file-access-from-files']});
 for(const spec of specs){if(!['atlas','sky','chat'].includes(spec.look))throw Error(`${spec.file}: "look" must be atlas, sky or chat`);
  if(spec.look==='sky')spec.eph=JSON.parse(execFileSync(process.env.PYTHON||'python3',[path.join(__dirname,'positions.py'),JSON.stringify({lat:spec.lat??40,lon:spec.lon??-95,when:[...new Set(spec.cam.map(c=>c.when||spec.when))]})]));
  const page=await browser.newPage({viewport:{width:1080,height:1920}});const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto('file://'+path.join(__dirname,spec.look+'.html'));const info=await page.evaluate(s=>init(s),spec);
  const problems=[...errs,...await page.evaluate(()=>audit())];if(info.len<10||info.len>32)problems.push(`${info.len.toFixed(1)} seconds long: keep it between 10 and 32`);
  const base=path.join(outDir,spec.file),times=await page.evaluate(()=>stills());
  for(const[i,t]of times.entries()){await page.evaluate(t=>seek(t),t);await page.screenshot({path:`${base}-${String(i+1).padStart(2,'0')}.png`})}
  // every scene side by side in one picture: what to look at, and what to keep beside the video
  execFileSync(ffmpeg,['-v','error','-y','-framerate','1','-i',`${base}-%02d.png`,'-vf',`scale=360:-1,tile=${Math.min(6,times.length)}x${Math.ceil(times.length/6)}:padding=12:color=0x777777`,'-frames:v','1','-q:v','3',`${base}-sheet.jpg`]);
  console.log(`${spec.file}: ${info.len.toFixed(1)}s, ${times.length} stills`);
  if(problems.length){bad++;problems.forEach(p=>console.log('  FIX  '+p));await page.close();continue}
  if(!stillsOnly){synth(base+'.wav',info.len,info.ev,info.bed);
   const ff=spawn(ffmpeg,['-v','error','-y','-f','image2pipe','-framerate',FPS+'','-c:v','mjpeg','-i','-','-i',base+'.wav','-c:v','libx264','-pix_fmt','yuv420p','-crf',spec.look==='sky'?'26':'21','-preset','medium','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',base+'.mp4'],{stdio:['pipe','inherit','inherit']});
   for(let f=0;f<Math.round(info.len*FPS);f++){await page.evaluate(t=>seek(t),f/FPS);if(!ff.stdin.write(await page.screenshot({type:'jpeg',quality:94})))await new Promise(r=>ff.stdin.once('drain',r))}
   ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)throw Error('ffmpeg failed');fs.unlinkSync(base+'.wav');console.log(`  ${base}.mp4  ${(fs.statSync(base+'.mp4').size/1e6).toFixed(1)} MB`)}
  await page.close()}
 await browser.close();process.exit(bad?1:0)})().catch(e=>{console.error(e.message);process.exit(2)});
