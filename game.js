const c=document.getElementById('game'),x=c.getContext('2d');
let W,H,cam={x:0,y:0},keys={},last=0,dialogue=null,shake=0;
const world={w:2600,h:1800};
const player={x:1300,y:900,r:18,hp:100,maxHp:100,mana:60,maxMana:60,face:1,atk:0,inv:0,potion:3,gold:20,level:1};
const enemies=[{x:950,y:840,hp:45,maxHp:45,type:'wolf',r:17},{x:1780,y:760,hp:45,maxHp:45,type:'wolf',r:17},{x:2040,y:1280,hp:70,maxHp:70,type:'bandit',r:19},{x:700,y:1350,hp:70,maxHp:70,type:'bandit',r:19},{x:1450,y:420,hp:90,maxHp:90,type:'wraith',r:20},{x:2230,y:470,hp:90,maxHp:90,type:'wraith',r:20}];
const npcs=[{x:1170,y:880,name:'ELDER ROWAN',icon:'♟',kind:'elder',talked:false},{x:520,y:620,name:'WATCHMAN OSRIC',icon:'♞',kind:'quest',talked:false},{x:2270,y:880,name:'CAPTAIN MAER',icon:'♜',kind:'captain',talked:false}];
let state='elder',trees=[],rocks=[],flowers=[],particles=[];
function rand(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}const R=rand(45);for(let i=0;i<150;i++)trees.push({x:R()*world.w,y:R()*world.h,s:35+R()*35});for(let i=0;i<55;i++)rocks.push({x:R()*world.w,y:R()*world.h,s:10+R()*20});for(let i=0;i<160;i++)flowers.push({x:R()*world.w,y:R()*world.h,c:R()>.5?'#d9c56c':'#8ca6a0'});
function resize(){W=c.width=innerWidth*devicePixelRatio;H=c.height=innerHeight*devicePixelRatio;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';x.setTransform(1,0,0,1,0,0)}addEventListener('resize',resize);resize();
function screen(a){return{x:a.x-cam.x,y:a.y-cam.y}}function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function circle(g,c,rad){g.beginPath();g.arc(c.x,c.y,rad,0,7);g.fill()}
function rect(g,a,b,w,h){g.fillRect(a,b,w,h)}
function draw(){x.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);x.save();if(shake){x.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);shake*=.85;if(shake<.3)shake=0}cam.x=player.x-innerWidth/2;cam.y=player.y-innerHeight/2;cam.x=Math.max(0,Math.min(world.w-innerWidth,cam.x));cam.y=Math.max(0,Math.min(world.h-innerHeight,cam.y));
 x.translate(-cam.x,-cam.y); // ground
 x.fillStyle='#2f4830';x.fillRect(0,0,world.w,world.h);x.fillStyle='#263e29';for(let gy=0;gy<world.h;gy+=80)for(let gx=(gy/80%2)*40;gx<world.w;gx+=80){x.globalAlpha=.18;x.fillRect(gx,gy,35,35)}x.globalAlpha=1;
 // paths
 x.fillStyle='#746e55';x.beginPath();x.moveTo(0,920);x.bezierCurveTo(500,850,700,920,1170,880);x.bezierCurveTo(1450,850,1700,900,2600,780);x.lineTo(2600,830);x.bezierCurveTo(1700,950,1450,900,1170,930);x.bezierCurveTo(700,970,500,900,0,970);x.fill();
 // castle
 x.fillStyle='#6a6f67';x.fillRect(2180,320,360,390);for(let bx=2180;bx<2540;bx+=60){x.fillRect(bx,285,45,65)}x.fillStyle='#424943';x.fillRect(2325,570,70,140);x.fillStyle='#1d2420';x.beginPath();x.moveTo(2325,570);x.lineTo(2360,530);x.lineTo(2395,570);x.fill();
 // trees / details
 flowers.forEach(f=>{let p=screen(f);if(p.x>-20&&p.x<innerWidth+20&&p.y>-20&&p.y<innerHeight+20){x.fillStyle=f.c;x.fillRect(f.x,f.y,3,3)}});
 trees.forEach(t=>{let p=screen(t);if(p.x>-80&&p.y>-80&&p.x<innerWidth+80&&p.y<innerHeight+80){x.fillStyle='#1a2d20';circle(x,{x:t.x-4,y:t.y+8},t.s*.45);x.fillStyle='#355538';circle(x,{x:t.x,y:t.y-t.s*.18},t.s*.48);x.fillStyle='#1e3322';x.fillRect(t.x-5,t.y+t.s*.2,10,t.s*.45)}});
 rocks.forEach(r=>{x.fillStyle='#5d6258';circle(x,r,r.s*.6);x.fillStyle='#777a6d';circle(x,{x:r.x-r.s*.2,y:r.y-r.s*.2},r.s*.25)});
 // NPCs
 npcs.forEach(n=>drawChar(n.x,n.y,n.name,n.icon,n.kind));
 // enemies
 enemies.forEach(e=>{if(e.hp<=0)return;drawEnemy(e);if(e.hp<e.maxHp){x.fillStyle='#301a18';x.fillRect(e.x-20,e.y-32,40,5);x.fillStyle='#b94a3d';x.fillRect(e.x-20,e.y-32,40*(e.hp/e.maxHp),5)}});
 particles.forEach(p=>{x.globalAlpha=p.a;x.fillStyle=p.c;circle(x,p,p.r);x.globalAlpha=1});
 // player
 drawPlayer();
 x.restore();updateHud();}
function drawPlayer(){x.save();x.translate(player.x,player.y);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,12,23,10,0,0,7);x.fill();x.fillStyle='#9ba0a0';x.beginPath();x.arc(0,-5,16,0,7);x.fill();x.fillStyle='#c7c8bd';x.fillRect(-13,-2,26,24);x.fillStyle='#3b5144';x.fillRect(-10,19,7,12);x.fillRect(3,19,7,12);x.fillStyle='#d7cba1';x.fillRect(-17,-8,34,7);x.fillStyle='#5d4b31';x.fillRect(-5,-31,10,16);x.fillStyle='#9d9d91';x.beginPath();x.moveTo(-16,-17);x.lineTo(-11,-32);x.lineTo(11,-32);x.lineTo(16,-17);x.closePath();x.fill();x.fillStyle='#a79a65';circle(x,{x:0,y:-27},3);x.strokeStyle='#cbd0ca';x.lineWidth=4;x.beginPath();x.moveTo(13,2);x.lineTo(29,17);x.stroke();x.restore()}
function drawChar(a,b,name,icon,kind){x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(a,b+20,20,8,0,0,7);x.fill();x.fillStyle=(kind==='elder'?'#755e45':'#53614d');x.fillRect(a-12,b-5,24,28);x.fillStyle='#b49c76';circle(x,{x:a,y:b-10},10);x.fillStyle='#39493d';circle(x,{x:a,y:b-17},9);x.fillStyle='#dfd2a7';x.font="bold 11px Georgia";x.textAlign="center";x.fillText(name,a,b-43)}
function drawEnemy(e){x.save();x.translate(e.x,e.y);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,15,20,7,0,0,7);x.fill();if(e.type==='wolf'){x.fillStyle='#4d514a';x.beginPath();x.moveTo(-17,8);x.lineTo(-14,-10);x.lineTo(-6,-16);x.lineTo(14,-10);x.lineTo(18,8);x.closePath();x.fill();x.fillStyle='#b7ad91';circle(x,{x:-7,y:-7},2);circle(x,{x:7,y:-7},2)}else if(e.type==='bandit'){x.fillStyle='#6b4b38';x.fillRect(-12,-5,24,25);x.fillStyle='#4a3027';circle(x,{x:0,y:-10},11);x.fillStyle='#1e201d';x.fillRect(-12,-15,24,6)}else{x.globalAlpha=.75;x.fillStyle='#82918a';circle(x,{x:0,y:-8},18);x.globalAlpha=1}x.restore()}
function update(t){let dt=Math.min(.032,(t-last)/1000||0);last=t;if(dialogue){draw();requestAnimationFrame(update);return}let dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0),dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);if(dx||dy){let m=Math.hypot(dx,dy);dx/=m;dy/=m;player.x+=dx*180*dt;player.y+=dy*180*dt;player.face=dx||1}player.x=Math.max(25,Math.min(world.w-25,player.x));player.y=Math.max(25,Math.min(world.h-25,player.y));player.inv=Math.max(0,player.inv-dt);
 enemies.forEach(e=>{if(e.hp<=0)return;let d=dist(player,e);if(d<260){let sp=e.type==='wolf'?75:45;e.x+=(player.x-e.x)/d*sp*dt;e.y+=(player.y-e.y)/d*sp*dt;if(d<e.r+player.r+5&&player.inv<=0){player.hp-=e.type==='wraith'?12:8;player.inv=.8;shake=12;if(player.hp<=0)gameOver()}}});
 npcs.forEach(n=>{if(dist(player,n)<55&&!dialogue){}});
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt*1.7;p.vy+=30*dt});particles=particles.filter(p=>p.a>0);draw();requestAnimationFrame(update)}
function attack(){if(dialogue||player.atk>0)return;player.atk=.28;shake=3;for(let i=0;i<8;i++)particles.push({x:player.x+(Math.random()*20-10),y:player.y+(Math.random()*20-10),vx:Math.random()*100-50,vy:Math.random()*100-50,r:2,c:'#f1dd9b',a:.8});enemies.forEach(e=>{if(e.hp>0&&dist(player,e)<70){e.hp-=28+player.level*5;shake=7;if(e.hp<=0){player.gold+=e.type==='wraith'?12:7;toast(e.type==='wolf'?'+7 crowns':'+7 crowns');if(e.hp<=0&&enemies.every(q=>q.hp<=0)){state='castle';quest('The Hollow Crown','Cross the threshold of the castle')}}}});}
function potion(){if(dialogue)return;if(player.potion>0&&player.hp<player.maxHp){player.potion--;player.hp=Math.min(player.maxHp,player.hp+45);toast('Potion brewed +45 health')}else toast(player.potion?'Health is already full':'No potions remaining')}
function interact(){if(dialogue){closeDialogue();return}for(const n of npcs){if(dist(player,n)<70){openNpc(n);return}}let castle=dist(player,{x:2358,y:650});if(castle<110){if(enemies.every(e=>e.hp<=0)){toast('The Hollow Crown is yours!');quest('Victory','The realm is safe at last')}else{toast('The eastern garrison still threatens the realm')}}}
function openNpc(n){dialogue=n;document.getElementById('dialogue').classList.add('open');document.getElementById('speaker').textContent=n.name;if(n.kind==='elder'){document.getElementById('dialogueText').textContent=n.talked?'The grove remembers your courage. Slay the Hollow Guard and return to me.':'Brave Aldric, the Hollow Crown wakes. Six dark creatures infest these roads. Defeat them, then enter the eastern castle.'}else if(n.kind==='quest'){document.getElementById('dialogueText').textContent=n.talked?'Keep to the roads. The eastern pass is dangerous.':'The west road leads to the Whispering Grove. Rowan waits near the old stones.'}else{document.getElementById('dialogueText').textContent=n.talked?'The castle gate is open only after all enemies fall.':'I will hold the eastern gate. Drive back the Hollow Guard and I shall let you through.'}n.talked=true}
function closeDialogue(){document.getElementById('dialogue').classList.remove('open');dialogue=null}
function quest(t,s){document.getElementById('questTitle').textContent=t;document.getElementById('questText').textContent=s}
function toast(s){let t=document.getElementById('toast');t.textContent=s;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),1800)}
function updateHud(){document.getElementById('hpfill').style.width=(player.hp/player.maxHp*100)+'%';document.getElementById('manafill').style.width=(player.mana/player.maxMana*100)+'%';document.getElementById('gold').textContent=player.gold;document.getElementById('level').textContent='LV. '+player.level}
function gameOver(){document.getElementById('gameOver').style.display='block'}
document.getElementById('restart').onclick=()=>location.reload();document.getElementById('continueBtn').onclick=closeDialogue;
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key===' '||e.key==='Enter')interact();if(e.key==='e'||e.key==='E')interact();if(e.key==='j'||e.key==='J')attack();if(e.key==='k'||e.key==='K')potion()});addEventListener('keyup',e=>keys[e.key]=false);
document.querySelectorAll('#dpad button').forEach(b=>{let d=b.dataset.dir;let k={up:'w',down:'s',left:'a',right:'d'}[d];b.addEventListener('pointerdown',e=>{e.prevent;keys[k]=true});b.addEventListener('pointerup',()=>keys[k]=false);b.addEventListener('pointercancel',()=>keys[k]=false)});
document.getElementById('attack').addEventListener('pointerdown',attack);document.getElementById('potion').addEventListener('pointerdown',potion);c.addEventListener('pointerdown',e=>{if(innerWidth<900)return;let r=c.getBoundingClientRect();player.x=cam.x+(e.clientX-r.left);player.y=cam.y+(e.clientY-r.top)});
requestAnimationFrame(update);setTimeout(()=>openNpc(npcs[0]),700);
