import * as THREE from './vendor/three.module.js';
import {createPortrait} from './portrait.js?v=hansen-ai-english-28';
import {profile,projects} from './content.js?v=hansen-ai-english-28';
const $=s=>document.querySelector(s),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
$('#wordmark').textContent=profile.name+' / PERSONAL SPACE';$('h1').firstChild.textContent=profile.name;$('#year').textContent=$('.footer-year').textContent=new Date().getFullYear();
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;try{reduced=localStorage.getItem('tw-immersive-motion')==='off'||reduced}catch{}
function motionUI(){$('#motion').textContent=reduced?'MOTION OFF':'MOTION ON';$('#motion').setAttribute('aria-pressed',String(reduced));document.documentElement.style.scrollBehavior=reduced?'auto':'smooth'}motionUI();$('#motion').onclick=()=>{reduced=!reduced;try{localStorage.setItem('tw-immersive-motion',reduced?'off':'on')}catch{}motionUI()};
const portraitExtra=2.0;
document.documentElement.style.setProperty('--portrait-height',`${(1.15+portraitExtra)*100}vh`);
const sceneScroll=()=>{const y=scrollY/innerHeight;return y<.85+portraitExtra?y*.85/(.85+portraitExtra):y-portraitExtra};
let trigger=null,detailIndex=0,currentIndex=0,worldReady=false;
function openDialog(id){trigger=document.activeElement;$(id).showModal();document.body.classList.add('modal-open')}
for(const d of document.querySelectorAll('dialog')){d.addEventListener('close',()=>{document.body.classList.remove('modal-open');trigger?.focus({preventScroll:true})});d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());$('#menu-toggle').onclick=()=>openDialog('#menu');$('#credits-open').onclick=()=>openDialog('#credits');$('#menu').querySelectorAll('a').forEach(a=>a.onclick=()=>$('#menu').close());
const contact=$('#contact-action');
const social=document.createElement('div');social.className='social-links';
const douyin=document.createElement('button');douyin.type='button';douyin.textContent='抖音 / Douyin';douyin.setAttribute('aria-haspopup','dialog');douyin.onclick=()=>{$('#douyin-copy-status').textContent='';openDialog('#douyin-follow')};social.append(douyin);
for(const [label,url] of [['小红书 / Xiaohongshu',profile.xiaohongshuUrl],['网易云音乐 / NetEase Music',projects[0].listenUrl]]){
 const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';social.append(a);
}
contact.append(social);
if(profile.email){const row=document.createElement('p');row.className='collaboration-contact';const label=document.createElement('span');label.textContent='演出与合作 / Bookings & collaborations';const a=document.createElement('a');a.href='mailto:'+profile.email;a.textContent=profile.email;row.append(label,a);contact.append(row)}
$('#contact-note').textContent='也欢迎收藏这个独立空间，常回来听新歌。 / Bookmark this space and return for new music.';
$('#douyin-name').textContent='@'+profile.douyinName;$('#douyin-id').value=profile.douyinId;
$('#copy-douyin').onclick=async()=>{const input=$('#douyin-id');try{await navigator.clipboard.writeText(input.value);$('#douyin-copy-status').textContent='抖音号已复制，可在抖音中搜索。 / ID copied. Search in Douyin.'}catch{input.focus();input.select();$('#douyin-copy-status').textContent='请复制选中的抖音号，在抖音中搜索。 / Copy the selected ID and search in Douyin.'}};
const siteAddress=$('#site-address');siteAddress.value=profile.siteUrl;
$('#save-site-open').onclick=()=>{$('#copy-status').textContent='';openDialog('#save-site')};
$('#copy-site').onclick=async()=>{try{await navigator.clipboard.writeText(siteAddress.value);$('#copy-status').textContent='地址已复制。 / Address copied.'}catch{siteAddress.focus();siteAddress.select();$('#copy-status').textContent='请复制已选中的地址。 / Copy the selected address.'}};
// Original procedural covers, generated once and shared by the 3D surfaces and accessible dialogs.
function makeCover(i){const c=document.createElement('canvas');c.width=1600;c.height=1000;const ctx=c.getContext('2d');let g;
 if(i===0){g=ctx.createLinearGradient(0,0,1600,1000);g.addColorStop(0,'#092823');g.addColorStop(.6,'#275849');g.addColorStop(1,'#93cba1');ctx.fillStyle=g;ctx.fillRect(0,0,1600,1000);for(let j=0;j<23;j++){ctx.save();ctx.translate(1000,460);ctx.rotate(j*.17);ctx.strokeStyle=`rgba(190,246,191,${.12+j*.017})`;ctx.lineWidth=2+j*.3;ctx.beginPath();ctx.ellipse(0,0,220+j*4,75+j*5,0,0,Math.PI*2);ctx.stroke();ctx.restore()}ctx.fillStyle='#d9f5c0';ctx.font='bold 42px Arial';ctx.fillText('GROW BEYOND',90,370);ctx.font='bold 120px Arial';ctx.fillText('THE SCREEN.',80,505)}
 else if(i===1){g=ctx.createLinearGradient(0,0,0,1000);g.addColorStop(0,'#d8e2e3');g.addColorStop(1,'#a7b8bb');ctx.fillStyle=g;ctx.fillRect(0,0,1600,1000);for(let j=0;j<13;j++){const x=550+j*65,y=170+j*18;ctx.fillStyle=j%2?'#576c71':'#e3eeed';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+90,y-100);ctx.lineTo(x+90,y+480);ctx.lineTo(x,y+580);ctx.fill();ctx.fillStyle='#8f9fa0';ctx.fillRect(x,y,15,580)}ctx.fillStyle='#1b3036';ctx.font='bold 108px Arial';ctx.fillText('IN',90,370);ctx.fillText('BETWEEN',85,485);ctx.font='24px monospace';ctx.fillText('A STUDY OF SPACE & SILENCE',90,550)}
 else if(i===2){ctx.fillStyle='#27150f';ctx.fillRect(0,0,1600,1000);g=ctx.createRadialGradient(1020,470,30,1020,470,530);g.addColorStop(0,'#fff2b8');g.addColorStop(.3,'#e87f35');g.addColorStop(.5,'#743215');g.addColorStop(1,'#27150f');ctx.fillStyle=g;ctx.fillRect(0,0,1600,1000);ctx.save();ctx.translate(1040,490);ctx.rotate(-.4);ctx.lineWidth=48;ctx.strokeStyle='#ecb16b';ctx.shadowBlur=45;ctx.shadowColor='#f78335';ctx.beginPath();ctx.ellipse(0,0,270,310,0,0,Math.PI*2);ctx.stroke();ctx.restore();ctx.fillStyle='#f4dac0';ctx.font='italic 110px Georgia';ctx.fillText('afterglow.',85,500);ctx.font='24px monospace';ctx.fillText('A FEELING THAT STAYS.',90,560)}
 else{ctx.fillStyle='#11162e';ctx.fillRect(0,0,1600,1000);for(let j=0;j<20;j++){ctx.save();ctx.translate(1050,480);ctx.rotate(j*.055);ctx.strokeStyle=`hsl(${230+j*3} 65% ${35+j*2}%)`;ctx.lineWidth=3;ctx.strokeRect(-260+j*5,-260+j*5,520-j*10,520-j*10);ctx.restore()}ctx.fillStyle='#b8beff';ctx.font='bold 100px Arial';ctx.fillText('OTHER',90,380);ctx.fillText('DIMENSIONS',85,490);ctx.font='24px monospace';ctx.fillText('LEAVE THE FLAT WORLD BEHIND.',90,560)}
 ctx.fillStyle=i===1?'#263a40':'#e0e9df';ctx.font='22px monospace';ctx.fillText('CONCEPT / '+projects[i].type,90,85);ctx.font='18px monospace';ctx.fillText('CONCEPT STUDY  /  DIGITAL PORTFOLIO',90,930);ctx.textAlign='right';ctx.fillText('EXPLORE THE PROJECT',1510,930);ctx.textAlign='left';
 const image=ctx.getImageData(0,0,1600,1000);for(let p=0;p<image.data.length;p+=4){const n=(Math.random()-.5)*8;image.data[p]+=n;image.data[p+1]+=n;image.data[p+2]+=n}ctx.putImageData(image,0,0);return c}
const covers=projects.map((_,i)=>makeCover(i)),coverURLs=covers.map((c,i)=>projects[i].image||c.toDataURL('image/jpeg',.9));
// Keep the supplied artwork intact, contained within a landscape gallery composition.
const coverTextures=[];
projects.forEach((p,i)=>{if(!p.image)return;const c=covers[i],ctx=c.getContext('2d');
 function albumCover(img){if(p.audio){ctx.fillStyle='#101b1c';ctx.fillRect(0,0,c.width,c.height);if(img)ctx.drawImage(img,0,0,c.width,c.height);if(coverTextures[i])coverTextures[i].needsUpdate=true;return}ctx.fillStyle='#11171c';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#c8d5da';ctx.font='24px monospace';ctx.fillText(p.galleryMeta||'HANSEN / INDEPENDENT EP / 2019',80,115);ctx.font='56px "PingFang SC",sans-serif';ctx.fillText(p.title,80,380);ctx.font='56px Georgia';ctx.fillText(p.en,80,465,700);ctx.fillStyle='#7e999f';ctx.font='24px monospace';ctx.fillText(p.galleryCaption||'CITY FOLK',80,540);ctx.fillText(p.galleryAction||'LISTEN / EXPLORE',80,875);if(img){const ratio=Math.min(760/img.width,920/img.height),w=img.width*ratio,h=img.height*ratio;ctx.drawImage(img,820+(760-w)/2,(1000-h)/2,w,h)}if(coverTextures[i])coverTextures[i].needsUpdate=true}
 albumCover();const img=new Image();img.onload=()=>albumCover(img);img.onerror=()=>console.info('Project image unavailable; text cover displayed.');img.src=p.image;
});
$('#project-nav').innerHTML=projects.map((p,i)=>`<button data-goto="${i}" aria-label="前往${p.title} / Explore ${p.en.replace('\n',' ')}">${p.en.replace('\n',' ')}</button>`).join('');
function goProject(i){window.scrollTo({top:(1.15+i*.8+portraitExtra)*innerHeight,behavior:reduced?'instant':'smooth'})}
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>goProject(+b.dataset.goto));
const liveVideo=$('#detail-video');
function releaseVideo(){liveVideo.pause();liveVideo.removeAttribute('src');liveVideo.removeAttribute('poster');liveVideo.load();$('#video-fallback').hidden=true;$('#video-fallback').removeAttribute('href');$('#video-status').textContent='';$('#play-video').disabled=false;$('#play-video').hidden=false;$('#play-video').textContent='播放现场 / Play session'}
$('#project').addEventListener('close',releaseVideo);
$('#play-video').onclick=async()=>{if(!liveVideo.getAttribute('src'))return;$('#play-video').disabled=true;$('#video-status').textContent='正在加载现场… / Loading session…';try{await liveVideo.play()}catch{if(liveVideo.getAttribute('src')){$('#video-status').textContent='未能开始播放，请重试或在新窗口观看。 / Retry or open the video in a new window.';$('#video-fallback').hidden=false}}finally{$('#play-video').disabled=false}};
liveVideo.addEventListener('playing',()=>{$('#play-video').hidden=true;$('#video-status').textContent=''});
liveVideo.addEventListener('pause',()=>{if(liveVideo.getAttribute('src')){$('#play-video').hidden=false;$('#play-video').textContent=liveVideo.ended?'重新播放 / Replay':liveVideo.currentTime>0?'继续播放 / Resume':'播放现场 / Play session'}});
liveVideo.addEventListener('ended',()=>{$('#play-video').hidden=false;$('#play-video').textContent='重新播放 / Replay'});
liveVideo.addEventListener('error',()=>{if(liveVideo.getAttribute('src')){$('#video-status').textContent='视频暂时无法加载，请重试或在新窗口观看。 / Video unavailable. Retry or open it in a new window.';$('#video-fallback').hidden=false;$('#play-video').disabled=false}});
const trackAudio=$('#detail-audio'),audioButton=$('#play-audio');
function releaseAudio(){trackAudio.pause();trackAudio.removeAttribute('src');trackAudio.load();$('#audio-fallback').hidden=true;$('#audio-fallback').removeAttribute('href');$('#audio-status').textContent='';audioButton.disabled=false;audioButton.textContent='播放作品 / Play track'}
$('#project').addEventListener('close',releaseAudio);
audioButton.onclick=async()=>{if(!trackAudio.getAttribute('src'))return;if(!trackAudio.paused){trackAudio.pause();return}audioButton.disabled=true;$('#audio-status').textContent='正在加载音频… / Loading audio…';try{await trackAudio.play()}catch{if(trackAudio.getAttribute('src')){$('#audio-status').textContent='未能开始播放，请重试或在新窗口收听。 / Retry or open the audio.';$('#audio-fallback').hidden=false}}finally{audioButton.disabled=false}};
trackAudio.addEventListener('playing',()=>{audioButton.textContent='暂停 / Pause';$('#audio-status').textContent='';$('#audio-fallback').hidden=true});
trackAudio.addEventListener('pause',()=>{audioButton.textContent=trackAudio.ended?'重新播放 / Replay':trackAudio.currentTime>0?'继续播放 / Resume':'播放作品 / Play track'});
trackAudio.addEventListener('ended',()=>{audioButton.textContent='重新播放 / Replay'});
trackAudio.addEventListener('error',()=>{if(trackAudio.getAttribute('src')){$('#audio-status').textContent='音频暂时无法加载，请重试或在新窗口收听。 / Audio unavailable. Retry or open it in a new window.';$('#audio-fallback').hidden=false;audioButton.disabled=false}});
let offstageItems=[],offstageIndex=0;
const offstageVideo=$('#offstage-video');
function releaseOffstage(){offstageVideo.pause();offstageVideo.removeAttribute('src');offstageVideo.removeAttribute('poster');offstageVideo.load()}
function showOffstage(index){
 releaseOffstage();offstageIndex=(index+offstageItems.length)%offstageItems.length;const item=offstageItems[offstageIndex];
 $('#offstage-photo-link').hidden=!!item.video;offstageVideo.hidden=!item.video;$('#offstage-video-link').hidden=!item.video;$('#offstage-error').hidden=true;
 if(item.video){offstageVideo.src=item.video;offstageVideo.poster=item.image;$('#offstage-video-link').href=item.video;$('#offstage-photo').removeAttribute('src')}else{$('#offstage-photo').src=item.image;$('#offstage-photo').alt=item.alt;$('#offstage-photo-link').href=item.image;$('#offstage-video-link').removeAttribute('href')}
 $('#offstage-label').textContent=item.title+(item.duration?' · '+item.duration:'');$('#offstage-count').textContent=(offstageIndex+1)+' / '+offstageItems.length;
 $('#offstage-tabs').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===offstageIndex))});
}
function setupOffstage(items){
 releaseOffstage();offstageItems=items||[];$('#offstage-gallery').hidden=!offstageItems.length;$('#project').classList.toggle('has-offstage',!!offstageItems.length);$('#offstage-tabs').replaceChildren();
 offstageItems.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.textContent=item.title;b.onclick=()=>showOffstage(i);$('#offstage-tabs').append(b)});
 if(offstageItems.length)showOffstage(0);
}
$('#offstage-prev').onclick=()=>showOffstage(offstageIndex-1);$('#offstage-next').onclick=()=>showOffstage(offstageIndex+1);
offstageVideo.addEventListener('error',()=>{if(offstageVideo.getAttribute('src'))$('#offstage-error').hidden=false});
$('#project').addEventListener('close',releaseOffstage);
function projectMeta(p){return [p.type,p.year,p.durationLabel].filter(Boolean).join(' · ')}
function detail(i){
 releaseVideo();releaseAudio();detailIndex=(i+projects.length)%projects.length;const p=projects[detailIndex];setupOffstage(p.gallery);
 $('#detail-image').hidden=!!p.video||!!p.gallery;$('#detail-image').src=coverURLs[detailIndex];$('#detail-image').alt=p.imageAlt||p.title+(p.demo===false?' EP 原始封面':' 概念作品封面');$('#detail-image').classList.toggle('album-cover',p.demo===false&&!p.audio);$('#detail-image').classList.toggle('audio-cover',!!p.audio);
 $('#detail-audio-wrap').hidden=!p.audio;$('#project').classList.toggle('has-audio',!!p.audio);if(p.audio){trackAudio.src=p.audio;trackAudio.setAttribute('aria-label',p.title+' / '+p.en+' / AI music');$('#audio-fallback').href=p.audio}
 $('#detail-video-wrap').hidden=!p.video;$('#project').classList.toggle('has-video',!!p.video);
 if(p.video){liveVideo.poster=p.image;liveVideo.src=p.video;$('#video-fallback').href=p.video}
 $('#detail-title').textContent=p.title;$('#detail-type').textContent=projectMeta(p);$('#detail-lyrics').hidden=!p.lyrics;$('#detail-lyrics').replaceChildren();if(p.lyrics){p.lyrics.split('\n').forEach((line,i)=>{const pair=document.createElement('span');pair.className='lyric-pair';const zh=document.createElement('span');zh.lang='zh-CN';zh.textContent=line;pair.append(zh);if(p.lyricsEn?.[i]){const en=document.createElement('span');en.className='lyric-translation';en.lang='en';en.textContent=p.lyricsEn[i];pair.append(en)}$('#detail-lyrics').append(pair)})}$('#detail-copy').textContent=p.detail;$('#detail-copy').hidden=!p.detail;$('#detail-tags').textContent=p.tags;$('#detail-tags').hidden=!p.tags;$('#detail-count').textContent=(detailIndex+1)+' / '+projects.length;$('#detail-meta').textContent=p.en.replace('\n',' ');
 const listen=$('#detail-listen');listen.hidden=!p.listenUrl;if(p.listenUrl)listen.href=p.listenUrl;else listen.removeAttribute('href');
 $('#detail-note').textContent=p.note||(p.demo===false?'首张实体 EP · Debut physical EP':'概念演示作品 · CONCEPT STUDY');
 const quote=$('#detail-quote');quote.hidden=!p.quote;quote.replaceChildren();if(p.quote){const zh=document.createElement('p'),en=document.createElement('p'),cite=document.createElement('cite');zh.textContent='“'+p.quote+'”';en.lang='en';en.textContent=p.quoteEn;cite.textContent='— 专辑海报文案 / Album poster';quote.append(zh,en,cite)}
 $('#album-archive').hidden=!p.poster;if(p.poster){$('#poster-image').src=p.poster;$('#poster-link').href=p.poster}else{$('#poster-image').removeAttribute('src');$('#poster-link').removeAttribute('href')}
}

function openProject(i){detail(i);openDialog('#project');$('#project').scrollTop=0}
$('#timeline-album').onclick=()=>openProject(0);
$('#open-current').onclick=()=>openProject(currentIndex);$('#next-project').onclick=()=>detail(detailIndex+1);$('#previous-project').onclick=()=>detail(detailIndex-1);
$('#fallback-work').innerHTML=projects.map((p,i)=>`<button data-fallback="${i}"><img src="${coverURLs[i]}" alt="${p.title}"><h3>${p.title}</h3><span>${p.type}</span></button>`).join('');document.querySelectorAll('[data-fallback]').forEach(b=>b.onclick=()=>openProject(+b.dataset.fallback));
function updateUI(s){document.body.classList.toggle('portrait-stage',s<.8);document.body.classList.toggle('portrait-closeup',s>.18&&s<.8);const inWork=s>.78&&s<4.15;document.body.classList.toggle('view-work',inWork);currentIndex=Math.round(clamp((s-1.15)/.8,0,3));const p=projects[currentIndex];$('#work-title').textContent=p.title;$('#work-type').textContent=projectMeta(p);$('#open-current').textContent=p.video?'观看现场 / Watch session':p.audio?'收听作品 / Listen':p.gallery?'看看舞台之外 / Explore life':'探索这个作品';document.querySelectorAll('[data-goto]').forEach((b,i)=>{b.classList.toggle('active',i===currentIndex);b.setAttribute('aria-current',i===currentIndex?'true':'false')});const progress=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));$('#progress').style.width=progress*100+'%';$('#percent').textContent=String(Math.round(progress*100)).padStart(3,'0')+'%';$('#chapter').textContent=s<.8?'PORTRAIT':s<4.15?'SELECTED WORK':scrollY<$('#contact').offsetTop?'ABOUT HANSEN':'STAY IN TUNE'}
let scroll=sceneScroll();addEventListener('scroll',()=>updateUI(sceneScroll()),{passive:true});updateUI(scroll);
const load=$('#load');function ready(){load.classList.add('done');setTimeout(()=>load.hidden=true,600)}
try{
 const canvas=$('#world'),renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.25:2,Math.sqrt(3000000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x050908);scene.fog=new THREE.FogExp2(0x050908,.035);const camera=new THREE.PerspectiveCamera(46,innerWidth/innerHeight,.1,180);camera.position.set(0,0,9);
 const ambient=new THREE.HemisphereLight(0xb9d9d1,0x07100e,1.1);scene.add(ambient);const light=new THREE.DirectionalLight(0xcce5d5,4);light.position.set(4,3,5);scene.add(light);const edge=new THREE.DirectionalLight(0x6689a7,1.2);edge.position.set(-5,1,0);scene.add(edge);
 const portraitRig=createPortrait(renderer,scene,canvas),portrait=portraitRig.group,headPromise=portraitRig.promise;
 // A curved screen has actual vertex depth, not a CSS perspective card.
 const gallery=new THREE.Group();scene.add(gallery);const panels=[];
 function curvedGeometry(width,height){const geo=new THREE.PlaneGeometry(width,height,64,1);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,-.065*x*x)}geo.computeVertexNormals();return geo}
 covers.forEach((cover,i)=>{const tex=new THREE.CanvasTexture(cover);coverTextures[i]=tex;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();const panel=new THREE.Mesh(curvedGeometry(8.4,5.25),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));panel.userData.project=i;gallery.add(panel);panels.push(panel);const frame=new THREE.Mesh(curvedGeometry(8.57,5.42),new THREE.MeshBasicMaterial({color:0x17201c,side:THREE.DoubleSide}));frame.position.z=-.045;panel.add(frame)});
 const galleryFloor=new THREE.GridHelper(100,100,0xa9b4aa,0xcbd1ca);galleryFloor.position.y=-4.5;gallery.add(galleryFloor);
 // An architectural passage leads into a procedural city of instanced buildings.
 const passage=new THREE.Group();scene.add(passage);const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,160),new THREE.MeshStandardMaterial({color:0x0a1416,roughness:.6,metalness:.4}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-3.3,-60);passage.add(floor);
 const passageGrid=new THREE.GridHelper(160,100,0x33504c,0x142723);passageGrid.position.set(0,-3.28,-60);passage.add(passageGrid);
 for(let i=0;i<18;i++){const frame=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(9,9,.25)),new THREE.LineBasicMaterial({color:i%3?0x264442:0x527c6f,transparent:true,opacity:.65}));frame.position.set(0,1,-i*7);passage.add(frame);const strip=new THREE.Mesh(new THREE.BoxGeometry(7,.035,.06),new THREE.MeshBasicMaterial({color:0x92c1ae}));strip.position.set(0,5.45,-i*7);passage.add(strip)}
 const facade=document.createElement('canvas');facade.width=256;facade.height=512;const fc=facade.getContext('2d');fc.fillStyle='#405250';fc.fillRect(0,0,256,512);for(let row=0;row<24;row++){for(let col=0;col<8;col++){fc.fillStyle=(row*7+col*11)%9===0?'#75958b':'#162b2b';fc.fillRect(4+col*32,5+row*21,21,12);fc.fillStyle='#536d65';fc.fillRect(4+col*32,17+row*21,23,2)}}const facadeTexture=new THREE.CanvasTexture(facade);facadeTexture.colorSpace=THREE.SRGBColorSpace;facadeTexture.anisotropy=4;const buildingMat=new THREE.MeshStandardMaterial({color:0x789b90,map:facadeTexture,roughness:.85,metalness:.25});const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),buildingMat,180);const edges=new THREE.Group();const dummy=new THREE.Object3D();
 let seed=67;function random(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
 for(let i=0;i<180;i++){const side=i%2?-1:1,x=side*(6+random()*15),h=3+random()*18,z=8-Math.floor(i/2)*1.5;dummy.position.set(x,h/2-3.3,z);dummy.scale.set(1+random()*3,h,1.8+random()*3);dummy.rotation.set(0,0,0);dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix);if(i<80){const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(dummy.scale.x,dummy.scale.y,dummy.scale.z)),new THREE.LineBasicMaterial({color:0x577c74,transparent:true,opacity:.2}));e.position.copy(dummy.position);edges.add(e)}}passage.add(blocks,edges);
 const starPositions=new Float32Array(1200*3);for(let i=0;i<starPositions.length;i+=3){starPositions[i]=(random()-.5)*50;starPositions[i+1]=random()*25-4;starPositions[i+2]=-random()*140}const starsGeo=new THREE.BufferGeometry();starsGeo.setAttribute('position',new THREE.BufferAttribute(starPositions,3));passage.add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0x9cc7b4,size:.025,transparent:true,opacity:.55})));
 const endRing=new THREE.Mesh(new THREE.TorusGeometry(3.4,.025,8,96),new THREE.MeshBasicMaterial({color:0x8cb9a6}));endRing.position.set(0,1,-100);passage.add(endRing);
 let pointer={x:0,y:0,touch:false},last=0,hover=-1;const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
 addEventListener('pointermove',e=>{pointer.touch=e.pointerType==='touch';pointer.x=(e.clientX/innerWidth-.5)*2;pointer.y=(e.clientY/innerHeight-.5)*2;mouse.set(pointer.x,-pointer.y)},{passive:true});
 const resetPointer=()=>{pointer.x=pointer.y=0};
 document.addEventListener('pointerleave',resetPointer);addEventListener('blur',resetPointer);
 let pointerDown=null;canvas.addEventListener('pointerdown',e=>pointerDown={x:e.clientX,y:e.clientY});canvas.addEventListener('pointerup',e=>{if(!pointerDown||Math.hypot(e.clientX-pointerDown.x,e.clientY-pointerDown.y)>8)return;pointerDown=null;if(!gallery.visible||scroll<.8||scroll>4.15)return;mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);raycaster.setFromCamera(mouse,camera);const hit=raycaster.intersectObjects(panels,false)[0];if(hit)openProject(hit.object.userData.project)});
 function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.25:2,Math.sqrt(3000000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();updateUI(sceneScroll())}addEventListener('resize',resize);
 const black=new THREE.Color(0x050908),white=new THREE.Color(0xe5e9e3),night=new THREE.Color(0x071012);let frames=0;
 function render(t){requestAnimationFrame(render);if(document.hidden||document.body.classList.contains('modal-open')||t-last<(innerWidth<760?32:16))return;const dt=Math.min((t-last)/1000,.06);last=t;const target=sceneScroll();scroll=reduced?target:mix(scroll,target,1-Math.exp(-dt*7));if(Math.abs(scroll-target)<.0001)scroll=target;const s=scroll,mobile=innerWidth<760,time=reduced?0:t*.001;
 const lightness=smooth(.68,1.13,s)*(1-smooth(3.8,4.15,s));scene.background.copy(black).lerp(white,lightness);scene.fog.color.copy(scene.background);scene.fog.density=s>4?.038:.025;renderer.toneMappingExposure=lightness>.5?1:1.1;
 portrait.visible=s<.98;gallery.visible=s>.65&&s<4.15;passage.visible=s>3.75;
 const px=reduced?0:pointer.x,py=reduced?0:pointer.y;
 ambient.intensity=s<.98?.25:1.1;light.intensity=s<.98?0:4;edge.intensity=s<.98?0:1.2;
 portraitRig.update(s,dt,pointer,reduced,mobile,camera,time);
 if(s<.85){renderer.toneMappingExposure=1.05;}
 else if(s<4.15){camera.position.set(px*.1,mobile?-.2:-.1,mobile?22.5:9);camera.lookAt(0,mobile?-.2:-.1,0);}

 else{const travel=(s-4.15)*30;camera.position.set(px*.35,1+Math.sin(s*.8)*.3,9-travel);camera.lookAt(Math.sin(s*.6)*1.2,2,-120);camera.rotation.z=reduced?0:Math.sin((s-4.15)*.9)*.055;scene.background.copy(night);scene.fog.color.copy(night)}
 if(gallery.visible){const index=clamp((s-1.15)/.8,0,3);for(let i=0;i<panels.length;i++){const d=i-index;panels[i].position.set((mobile?0:1.45)+d*9.25,mobile?3.1:.5,-Math.abs(d)*1.5);panels[i].rotation.y=-d*.22;panels[i].rotation.z=Math.sin(d*.5)*.035}gallery.rotation.z=(reduced?0:Math.sin(s*.7)*.012);gallery.position.z=-3*(1-smooth(.7,1.1,s));}
 if(gallery.visible&&++frames%4===0){raycaster.setFromCamera(mouse,camera);const hit=raycaster.intersectObjects(panels,false)[0];hover=hit?hit.object.userData.project:-1;canvas.style.cursor=hover>=0?'pointer':'default'}else if(!gallery.visible)canvas.style.cursor='default';
 renderer.render(scene,camera);portraitRig.renderQuality(camera);
 }
 resize();requestAnimationFrame(render);worldReady=true;await Promise.race([headPromise,new Promise(r=>setTimeout(r,4500))]);ready();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.add('no-webgl');ready()});
}catch(error){console.warn('3D unavailable: readable portfolio enabled.',error);document.body.classList.add('no-webgl');ready()}
