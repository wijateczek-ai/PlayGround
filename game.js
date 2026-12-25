const c=document.getElementById('game'),x=c.getContext('2d');
let W,H,started=false,keys={},last=0,mouse=false,shake=0,flicker=0;
const player={x:1.5,y:1.5,a:0,stamina:100,faith:100,items:2,reliquary:false};
const map=[
'111111111111111111',
'100000000000000001',
'101111011110111101',
'100001000010100001',
'101101111010111101',
'101000001010100001',
'101011101010101101',
'100010100000100001',
'111010111111101111',
'100010000000100001',
'101111011110111101',
'100000010000000001',
'101111011111111101',
'100000000000000001',
'111111111111111111'];
const items=[{x:12.5,y:12.5,taken:false,name:'Missing Reliquary'},{x:8.5,y:1.5,taken:false,name:'Candle'}];
const demons=[{x:13,y:7,a:0,alive:true,seen:false},{x:7,y:11,a:0,alive:true,seen:false},{x:3,y:3,a:0,alive:true,seen:false}];
let subtitles=[],subTimer=0;
function resize(){W=c.width=innerWidth*devicePixelRatio;H=c.height=innerHeight*devicePixelRatio;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px'}addEventListener('resize',resize);resize();
function blocked(px,py){let mx=Math.floor(px),my=Math.floor(py);return my<0||my>=map.length||mx<0||mx>=map[0].length||map[my][mx]==='1'}
function castRay(angle){let dx=Math.cos(angle),dy=Math.sin(angle),d=0,sx=px(),sy=py();for(;d<18;d+=.025){let rx=sx+dx*d,ry=sy+dy*d;if(blocked(rx,ry)){let cell=map[Math.floor(ry)][Math.floor(rx)],edge=Math.sin(rx*9+ry*13)*.5+.5;return{d,hit:true,rx,ry,edge}}}return{d:18,hit:false}}
function px(){return player.x}function py(){return player.y}
function render(){let w=innerWidth,h=innerHeight,xScale=W/w,yScale=H/h;x.setTransform(xScale,0,0,yScale,0,0);x.fillStyle='#090b0a';x.fillRect(0,0,w,h);x.fillStyle='#111310';x.fillRect(0,h*.50,w,h*.50);
 let zBuf=[];const rays=420,fov=Math.PI/3;for(let i=0;i<rays;i++){let ang=player.a-fov/2+(i/rays)*fov,ray=castRay(ang),dist=ray.d*Math.cos(ang-player.a);zBuf[i]=dist;let wallH=Math.min(h*1.5,h/(dist+.001));let shade=Math.max(14,118-dist*8);let r=Math.floor(shade*.75),g=Math.floor(shade*.72),b=Math.floor(shade*.65);if(flicker>0&&Math.random()<.15){shade*=.35;r*=.35;g*=.35;b*=.35}let sx=i*w/rays;x.fillStyle=`rgb(${r},${g},${b})`;x.fillRect(sx,(h-wallH)/2,w/rays+1,wallH);x.fillStyle=`rgba(0,0,0,${Math.min(.55,dist*.025)})`;x.fillRect(sx,(h-wallH)/2,w/rays+1,wallH)}
 // floor cross texture
 for(let y=h*.51;y<h;y+=8){let a=(y-h*.5)/h;x.fillStyle=`rgba(75,74,65,${.04*a})`;x.fillRect(0,y,w,1)}
 drawObjects(zBuf,w,h,fov,rays);x.fillStyle='rgba(255,246,210,.018)';x.fillRect(0,0,w,h);
 if(shake){shake*=.85;if(shake<.3)shake=0}}
function drawObjects(z,w,h,fov,rays){
 items.forEach(o=>{if(o.taken)return;drawSprite(o.x,o.y,'item',w,h,z,fov,rays)});
 demons.forEach(d=>{if(!d.alive)return;drawDemon(d,w,h,z,fov,rays)});
}
function project(objX,objY,w,h,z,fov,rays){let dx=objX-player.x,dy=objY-player.y,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)-player.a;while(angle<-Math.PI)angle+=Math.PI*2;while(angle>Math.PI)angle-=Math.PI*2;if(Math.abs(angle)>fov*.66)return null;let sx=(.5+angle/fov)*w,scale=Math.min(1.5,h/(dist+.001));let col=Math.floor(sx/w*rays);return{sx,scale,dist,col}}
function drawSprite(objX,objY,type,w,h,z,fov,rays){let p=project(objX,objY,w,h,z,fov,rays);if(!p||p.col<0||p.col>=rays||p.dist>=z[p.col])return;let s=p.scale*68;x.save();x.translate(p.sx,h*.54);x.fillStyle='#8f8a70';x.fillRect(-s*.18,-s*.38,s*.36,s*.55);x.fillStyle='#c7b978';x.fillRect(-s*.12,-s*.32,s*.24,s*.28);x.fillStyle='#2b2e27';x.fillRect(-s*.08,-s*.28,s*.16,s*.05);x.restore()}
function drawDemon(d,w,h,z,fov,rays){let p=project(d.x,d.y,w,h,z,fov,rays);if(!p||p.col<0||p.col>=rays||p.dist>=z[p.col])return;let s=p.scale*170;if(p.dist<5)d.seen=true;x.save();x.translate(p.sx,h*.55);let alpha=Math.max(.25,1-p.dist/14);x.globalAlpha=alpha;x.fillStyle='#090909';x.beginPath();x.ellipse(0,-s*.3,s*.22,s*.46,0,0,7);x.fill();x.fillStyle='#16130f';x.beginPath();x.arc(0,-s*.78,s*.18,0,7);x.fill();x.fillStyle='#a7a58e';circle(x,{x:-s*.07,y:-s*.82},s*.025);circle(x,{x:s*.07,y:-s*.82},s*.025);x.fillStyle='#090909';x.fillRect(-s*.3,-s*.52,s*.12,s*.12);x.fillRect(s*.18,-s*.52,s*.12,s*.12);x.globalAlpha=1;x.restore();}
function circle(g,p,r){g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill()}
function update(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;if(started){let turn=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);player.a+=turn*1.5*dt;if(mouse){}let forward=(keys.ArrowUp||keys.w?1:0)-(keys.ArrowDown||keys.s?1:0);let side=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);let sprint=keys.Shift&&player.stamina>0&&forward>0,spd=(sprint?3:1.7)*dt;if(sprint)player.stamina-=20*dt;else player.stamina=Math.min(100,player.stamina+12*dt);let dx=forward*Math.cos(player.a)*spd+side*Math.cos(player.a+Math.PI/2)*spd*.5,dy=forward*Math.sin(player.a)*spd+side*Math.sin(player.a+Math.PI/2)*spd*.5;if(!blocked(player.x+dx,player.y))player.x+=dx;if(!blocked(player.x,player.y+dy))player.y+=dy;
 demons.forEach(d=>{if(!d.alive)return;let dist=Math.hypot(player.x-d.x,player.y-d.y);if(dist<5){let a=Math.atan2(player.y-d.y,player.x-d.x);d.x+=(player.x-d.x)/dist*.12*dt*10;d.y+=(player.y-d.y)/dist*.12*dt*10;if(dist<.75){player.faith-=18*dt;shake=8;if(player.faith<=0)endGame()}}});items.forEach(o=>{if(!o.taken&&Math.hypot(player.x-o.x,player.y-o.y)<.85){document.getElementById('prompt').textContent='Press E to take '+o.name;document.getElementById('prompt').classList.add('show')}});flicker=Math.random()<.008?1:0;if(flicker<=0)flicker=Math.max(0,flicker-dt);updateHUD()}render();requestAnimationFrame(update)}
function updateHUD(){document.querySelector('#faith i').style.width=player.faith+'%';document.querySelector('#stamina i').style.width=player.stamina+'%';document.getElementById('items').textContent=player.items}
function interact(){if(!started)return;let nearest=null,nd=99;items.forEach(o=>{if(!o.taken){let d=Math.hypot(player.x-o.x,player.y-o.y);if(d<1&&d<nd){nearest=o;nd=d}}});if(nearest){nearest.taken=true;player.items++;if(nearest.name==='Missing Reliquary'){player.reliquary=true;document.getElementById('objective').textContent='Return to the altar'}subtitle('The relic is cold. It remembers a name not spoken in centuries.',5)}else{demons.forEach(d=>{let dist=Math.hypot(player.x-d.x,player.y-d.y);if(dist<2.2){player.faith=Math.min(100,player.faith+8);d.alive=false;subtitle('Depart, in the name of the Father.',5)}})}document.getElementById('prompt').classList.remove('show')}
function subtitle(s,seconds){const el=document.getElementById('subtitle');el.textContent=s;subTimer=seconds}function endGame(){started=false;document.getElementById('gameOver').style.display='block'}
function start(){started=true;document.getElementById('titleScreen').classList.add('hidden');subtitle('The bell rang three times. There should only have been one.',6);requestAnimationFrame(update)}document.getElementById('begin').onclick=start;document.getElementById('restart').onclick=()=>location.reload();document.getElementById('use').addEventListener('pointerdown',interact);
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key==='e'||e.key==='E')interact()});addEventListener('keyup',e=>keys[e.key]=false);c.addEventListener('mousemove',e=>{if(started&&document.pointerLockElement===c)player.a+=e.movementX*.002});c.addEventListener('click',()=>{if(started&&innerWidth>900)c.requestPointerLock()});
document.querySelectorAll('#touch button:not(#use)').forEach(b=>{let k={moveUp:'w',moveDown:'s',moveLeft:'a',moveRight:'d'}[b.id];b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});b.addEventListener('pointerup',()=>keys[k]=false);b.addEventListener('pointercancel',()=>keys[k]=false)});
setInterval(()=>{if(subTimer>0){subTimer--;if(subTimer<=0)document.getElementById('subtitle').textContent=''}},1000);render();