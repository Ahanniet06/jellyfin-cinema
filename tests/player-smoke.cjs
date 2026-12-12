const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2],username='CinemaTest',password=require('node:crypto').randomUUID();
const auth='MediaBrowser Client="Cinema CI", Device="CI", DeviceId="cinema-ci", Version="1.0"';
async function req(path,method='GET',body,token){const headers={Authorization:auth+(token?', Token='+JSON.stringify(token):'')};if(body)headers['Content-Type']='application/json';const r=await fetch(base+path,{method,headers,body:body?JSON.stringify(body):undefined});const t=await r.text();assert(r.ok,path+' returned '+r.status+' '+t);return t?JSON.parse(t):null;}
(async()=>{
 await req('/Startup/User');await req('/Startup/User','POST',{Name:username,Password:password});await req('/Startup/Complete','POST');
 const login=await req('/Users/AuthenticateByName','POST',{Username:username,Pw:password}),token=login.AccessToken;
 await req('/Library/VirtualFolders?name=Cinema%20Movies&collectionType=movies&refreshLibrary=true','POST',{LibraryOptions:{PathInfos:[{Path:'/media'}],EnableInternetProviders:false,EnableRealtimeMonitor:false}},token);
 await req('/Library/Refresh','POST',undefined,token);
 let item;for(let i=0;i<90;i++){const r=await req('/Items?Recursive=true&IncludeItemTypes=Movie&UserId='+login.User.Id,'GET',undefined,token);item=r.Items?.find(x=>x.Name.includes('Cinema Test'));if(item)break;await new Promise(r=>setTimeout(r,1000));}
 assert(item,'Generated video must be scanned');
 const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 let page;
 try{
 page=await browser.newPage({viewport:{width:1440,height:900}});page.on('pageerror',e=>console.log('Page error:',e.message));
 await page.goto(base+'/web/index.html');const manual=page.getByRole('button',{name:/manual login|manual sign in/i});if(await manual.isVisible().catch(()=>false))await manual.click();
 const pass=page.locator('input[type=password]:visible').first(),user=page.locator('input[autocomplete=username]:visible,input[type=text]:visible,input:not([type]):visible').first();await user.waitFor({timeout:30000});await user.fill(username);await pass.fill(password);await pass.press('Enter');
 await page.locator('#homeTab').waitFor({state:'visible',timeout:45000});assert.equal(await page.locator('link[href="../Cinema/PlayerStyle"]').count(),1);
 await page.evaluate(id=>{const server=window.ApiClient?.serverId?.();location.hash='/details?id='+encodeURIComponent(id)+(server?'&serverId='+encodeURIComponent(server):'');},item.Id);
 const play=page.locator('.btnPlay:visible').first();await play.waitFor({timeout:45000});await play.click();
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&v.readyState>=2&&v.currentTime>0&&!v.paused;},{},{timeout:90000});
 const osd=page.locator('#videoOsdPage .videoOsdBottom-maincontrols'),pause=osd.locator('.btnPause');await osd.waitFor({state:'attached'});
 async function show(){await page.mouse.move(110,110);await page.mouse.move(130,125);await page.waitForFunction(()=>{const x=document.querySelector('#videoOsdPage .videoOsdBottom-maincontrols');return x&&getComputedStyle(x).opacity>0.5;});}
 await show();assert.equal(await page.locator('video').count(),1);
 assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('videoOsdPage')).getPropertyValue('--cinema-accent').trim()),'#e50914','Cinema matches actual native player');
 const art=await page.evaluate(()=>{const root=document.getElementById('videoOsdPage');const icon=root.querySelector('.btnPause .material-icons');const track=root.querySelector('.sliderContainer:has(.osdPositionSlider) .mdl-slider-background-flex');return {version:getComputedStyle(root).getPropertyValue('--cinema-version').trim(),mask:getComputedStyle(icon).maskImage,height:track?parseFloat(getComputedStyle(track).height):null,titleAlignment:getComputedStyle(root.querySelector('.osdMainTextContainer')).justifyContent,titlePosition:getComputedStyle(root.querySelector('.osdMainTextContainer .osdTitle')).position,titleTop:root.querySelector('.osdMainTextContainer .osdTitle').getBoundingClientRect().top,titleLeft:root.querySelector('.osdMainTextContainer .osdTitle').getBoundingClientRect().left};});
 assert.equal(art.version,'2.0.3');assert(art.mask.includes('data:image/svg+xml'),'Native pause icon must use the vector mask');assert.equal(art.height,4);assert(['flex-start','start','flow-start'].includes(art.titleAlignment),'Title container must align to the start');assert.equal(art.titlePosition,'fixed');assert(art.titleTop>=0&&art.titleTop<180&&art.titleLeft>=0&&art.titleLeft<180,'Desktop title is positioned at the upper left: '+JSON.stringify(art));
 // Freeze playback while measuring the hover effect, so changing time labels or buffering
 // cannot contaminate the geometry test. The next steps still verify real seeking and playback.
 await pause.click();await page.waitForFunction(()=>document.querySelector('video').paused);await show();
 const nativeSlider=osd.locator('input.osdPositionSlider');
 const trackLocator=osd.locator('.sliderContainer:has(.osdPositionSlider) .mdl-slider-background-flex');
 await page.waitForFunction(()=>{const t=document.querySelector('#videoOsdPage .sliderContainer:has(.osdPositionSlider) .mdl-slider-background-flex');return t&&Math.abs(new DOMMatrix(getComputedStyle(t).transform).m22-1)<.01;});
 const stableBox=async()=>{let prev=null;for(let i=0;i<30;i++){const now=await nativeSlider.boundingBox();if(now&&prev&&['x','y','width','height'].every(k=>Math.abs(now[k]-prev[k])<.25))return now;prev=now;await page.waitForTimeout(100);}throw Error('Native seek geometry never stabilized');};
 const hitBefore=await stableBox();assert(hitBefore.width>30&&hitBefore.height>0);
 const trackBefore=await trackLocator.boundingBox();
 await nativeSlider.hover();
 await page.waitForFunction(()=>{const t=document.querySelector('#videoOsdPage .sliderContainer:has(.osdPositionSlider) .mdl-slider-background-flex');return t&&new DOMMatrix(getComputedStyle(t).transform).m22>1.65;});
 const hitAfter=await stableBox(),trackAfter=await trackLocator.boundingBox();
 assert(['x','y','width','height'].every(k=>Math.abs(hitBefore[k]-hitAfter[k])<1),'Timeline hover moved seek hit area: '+JSON.stringify({hitBefore,hitAfter}));
 assert(trackAfter.height>trackBefore.height*1.5,'Decorative progress bar visibly expands');
 await page.mouse.click(hitAfter.x+hitAfter.width*.32,hitAfter.y+hitAfter.height*.5);
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&v.currentTime>15&&v.currentTime<45;},{},{timeout:25000});
 await show();if(await page.evaluate(()=>document.querySelector('video').paused)){await pause.click();await page.waitForFunction(()=>!document.querySelector('video').paused);}
 console.log('PASS: stable seek hit area during hover and actual seek while expanded');
 const seekIcons=await osd.locator('.btnRewind .material-icons,.btnFastForward .material-icons').evaluateAll(nodes=>nodes.map(n=>{const style=getComputedStyle(n),rect=n.getBoundingClientRect();return {mask:style.maskImage,w:rect.width,h:rect.height,visible:rect.width>0&&rect.height>0};}));
 assert.equal(seekIcons.length,2);for(const icon of seekIcons){assert(icon.mask.includes('data:image/svg+xml'));if(icon.visible)assert(Math.abs(icon.w-icon.h)<1);}
 assert(seekIcons[1].mask.includes('translate(24')||decodeURIComponent(seekIcons[1].mask).includes('translate(24 0) scale(-1 1)'),'Forward arrow is the mirrored rewind artwork');
 require('node:fs').mkdirSync('test-artifacts',{recursive:true});await page.screenshot({path:'test-artifacts/cinema-desktop.png'});
 await page.evaluate(()=>{window.__cinemaNativeVideo=document.querySelector('video');window.__cinemaNativePause=document.querySelector('#videoOsdPage .btnPause');});
 await pause.click();await page.waitForFunction(()=>document.querySelector('video').paused);
 await page.waitForFunction(()=>{const x=document.querySelector('#videoOsdPage .btnPause .material-icons');return x?.classList.contains('play_arrow')&&getComputedStyle(x).maskImage.includes('data:image/svg+xml');});
 await show();await pause.click();await page.waitForFunction(()=>!document.querySelector('video').paused);
 await show();const slider=osd.locator('input.osdPositionSlider'),rect=await slider.boundingBox();assert(rect&&rect.width>30);await page.mouse.click(rect.x+rect.width*.55,rect.y+rect.height*.5);await page.waitForFunction(()=>document.querySelector('video').currentTime>15,{},{timeout:25000});
 assert(await page.evaluate(()=>window.__cinemaNativeVideo===document.querySelector('video')&&window.__cinemaNativePause===document.querySelector('#videoOsdPage .btnPause')),'Native video and button identities retained');
 await show();const full=osd.locator('.btnFullscreen');if(await full.isVisible()){await full.click();await page.waitForFunction(()=>!!document.fullscreenElement);await page.evaluate(()=>document.exitFullscreen());}
 await page.setViewportSize({width:390,height:844});await show();assert.notEqual(await osd.locator('.osdMainTextContainer .osdTitle').evaluate(x=>getComputedStyle(x).position),'fixed','Mobile title must remain in native flow');const m=await pause.boundingBox();assert(m&&m.width>15&&m.x>=0&&m.x+m.width<=391);await page.screenshot({path:'test-artifacts/cinema-mobile.png'});await pause.click();await page.waitForFunction(()=>document.querySelector('video').paused);
 console.log('PASS: real playback, native play/pause, seek, responsive controls and unchanged video element');
 }catch(e){if(page){require('node:fs').mkdirSync('test-artifacts',{recursive:true});await page.screenshot({path:'test-artifacts/cinema-failure.png'}).catch(()=>{});}throw e;}finally{await browser.close();}
 const wk=await webkit.launch({headless:true});try{const p=await wk.newPage();await p.goto(base+'/web/index.html');await p.waitForFunction(()=>Array.from(document.styleSheets).some(s=>s.href?.includes('/Cinema/PlayerStyle')));assert(await p.evaluate(()=>CSS.supports('selector(:has(*))')));console.log('PASS: WebKit stylesheet loads');}finally{await wk.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
