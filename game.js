import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.42;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101b2b');
scene.fog = new THREE.FogExp2('#101b2b', .023);
const camera = new THREE.PerspectiveCamera(56, innerWidth/innerHeight, .1, 110);
camera.position.set(-15, 10, -22);
camera.lookAt(0, 1, 0);
const clock = new THREE.Clock();

const mat = (color, roughness=.8, metalness=0, emissive=null, intensity=0) => new THREE.MeshStandardMaterial({color, roughness, metalness, emissive:emissive||color, emissiveIntensity:intensity});
const M = {
  ground:mat('#41463f'), earth:mat('#49483e'), stone:mat('#68665a'), roof:mat('#343943'), roof2:mat('#454c53'), wood:mat('#594033'), woodLight:mat('#826047'), paper:mat('#d4c8a4'), dark:mat('#121922'), cloth:mat('#20232b'), red:mat('#9b302b'), gold:mat('#d3a75e',.35,.45,'#a66a22',.25), warm:mat('#ffb650',.3,0,'#ff861e',2.4), blue:mat('#a9c9fa',.3,0,'#7399ec',1.1), guard:mat('#777265'), guardRed:mat('#8e342f'), black:mat('#10141a'), skin:mat('#c4a183'), blade:mat('#c9d6d2',.25,.8), moss:mat('#34463d')
};
scene.add(new THREE.HemisphereLight(0x9fb8dc, 0x36332c, 2.25));
const moonLight = new THREE.DirectionalLight(0xc3d5ef, 3.8); moonLight.position.set(-9,18,8); moonLight.castShadow=true; moonLight.shadow.mapSize.set(2048,2048); moonLight.shadow.camera.left=-26; moonLight.shadow.camera.right=26; moonLight.shadow.camera.top=26; moonLight.shadow.camera.bottom=-26; moonLight.shadow.bias=-.00035; scene.add(moonLight);
const moon = new THREE.Mesh(new THREE.SphereGeometry(2.25,32,24), new THREE.MeshBasicMaterial({color:0xe5e4d4})); moon.position.set(-17,20,-35); scene.add(moon);
const moonGlow = new THREE.PointLight(0x9ab9e9, 36, 75, 2); moonGlow.position.copy(moon.position); scene.add(moonGlow);

function box(parent,x,y,z,w,h,d,material,opts={}){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=opts.cast!==false;o.receiveShadow=true;parent.add(o);return o;}
function cylinder(parent,x,y,z,r1,r2,h,material,segments=10){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function sphere(parent,x,y,z,r,material,segments=12){const o=new THREE.Mesh(new THREE.SphereGeometry(r,segments,10),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
function group(parent,x=0,y=0,z=0){const o=new THREE.Group();o.position.set(x,y,z);parent.add(o);return o;}
const floor= new THREE.Mesh(new THREE.PlaneGeometry(80,80),M.ground);floor.rotation.x=-Math.PI/2;floor.position.y=-.08;floor.receiveShadow=true;scene.add(floor);
// Moonlit flagstones and a winding route through the keep.
for(let i=-9;i<=9;i++) for(let j=-9;j<=9;j++){
  if((i*17+j*13)%5===0){let tile=box(scene,i*2.05+.4,-.015,j*2.05+.3,1.9,.04,1.88,(i+j)%3?M.earth:M.stone,{cast:false});tile.material=(i+j)%5===0?mat('#3a3c39'):M.earth;}
}
// Fortress perimeter and layered Japanese buildings.
function roofedHouse(x,z,w,d,h,variant=0){
 const g=group(scene,x,0,z);const wall=variant?M.wood:M.earth;box(g,0,h/2,0,w,h,d,wall);
 for(let yy=0;yy<h;yy+=.65){box(g,0,yy+.25,d/2+.025,w*.93,.06,.06,M.woodLight,{cast:false});}
 box(g,0,h+.08,0,w+.75,.15,d+.75,M.roof2);
 const ridge=box(g,0,h+.48,0,w+.25,.14,.22,M.roof);ridge.rotation.z=variant?.025:0;
 for(const side of [-1,1]){const slab=box(g,0,h+.35,side*(d/2+.35),w+.9,.16,d*.52,M.roof);slab.rotation.x=side*.22;box(g,0,h+.13,side*(d/2+.08),w+.4,.13,.18,M.roof2);}
 for(const end of [-1,1]){cylinder(g,end*(w/2+.32),h+.18,0,.12,.12,.28,M.roof2,8);}
 for(const xw of [-w*.32,w*.32]){box(g,xw,h*.55,d/2+.04,.13,h*.9,.15,M.woodLight);}
 const door=box(g,0,h*.34,d/2+.04,w*.22,h*.68,.12,M.dark);door.castShadow=false;
 return g;
}
roofedHouse(-12,-7,7,6,4,1);roofedHouse(12,-8,7,6,4,0);roofedHouse(-13,9,6,7,3.4,0);roofedHouse(13,9,6,7,3.6,1);
// Inner compound and gates.
for(const x of [-20,20]){box(scene,x,2,0,.8,4,42,M.wood);for(let z=-18;z<=18;z+=4)box(scene,x,4.2,z,1,.5,.5,M.roof2);}
for(const z of [-20,20]){if(z<0){box(scene,-9,2,z,22,.5,.8,M.wood);box(scene,9,2,z,22,.5,.8,M.wood);}else box(scene,0,2,z,40,.6,.8,M.wood);}
// Torii extraction gate at the far end.
const gate=group(scene,0,0,-17.5);box(gate,0,3.5,0,7,.36,.48,M.red);box(gate,0,3.13,.12,5.4,.25,.4,M.woodLight);for(const x of [-2.15,2.15]){box(gate,x,1.7,0,.35,3.4,.38,M.red);box(gate,x,0,0,.8,.3,.75,M.stone);}
for(let x=-1;x<=1;x+=2){box(scene,x*5,.45,-17.5,1.1,.9,.7,M.stone);}
// Stacked crates, screens and garden stones make cover and a readable route.
function crate(x,z,s=1){const g=group(scene,x,0,z);box(g,0,s/2,0,s,s,s,M.wood);for(const a of [-1,1]){box(g,a*s*.29,s/2,0,.07,s*1.02,s*.08,M.woodLight);box(g,0,s/2,a*s*.29,s*.08,s*1.02,.07,M.woodLight);}}
crate(-7,3,1.2);crate(-8,4.3,.8);crate(8,3,1.2);crate(8.8,4.15,.8);crate(-4,-10,1);crate(5,-10,1.1);
for(const [x,z] of [[-10,1],[10,-1],[-3,-5],[4,5]]){const screen=group(scene,x,0,z);box(screen,0,1.15,0,2.6,2.3,.14,M.wood);for(let k=-1;k<=1;k++)box(screen,k*.72,1.15,.09,.035,2.2,.035,M.woodLight);}
// Garden lanterns glow amber against the blue courtyard.
function lantern(x,z){const g=group(scene,x,0,z);cylinder(g,0,.9,0,.11,.16,1.8,M.wood);box(g,0,1.65,0,.55,.5,.55,M.wood);box(g,0,1.66,0,.38,.36,.38,M.warm);for(const s of [-1,1]){box(g,s*.27,1.66,0,.045,.43,.08,M.woodLight);box(g,0,1.66,s*.27,.08,.43,.045,M.woodLight);}box(g,0,1.95,0,.72,.12,.72,M.roof2);const light=new THREE.PointLight(0xffa74f,2.2,6,2);light.position.set(x,1.75,z);scene.add(light);}
for(const [x,z] of [[-9,-1],[9,-1],[-6,-13],[6,-13],[-3,5],[3,5],[-14,0],[14,0]])lantern(x,z);
// Bamboo and sculpted garden trees.
function tree(x,z,height=4){const g=group(scene,x,0,z);cylinder(g,0,height*.36,0,.17,.28,height*.72,M.wood,7);for(let i=0;i<13;i++){const y=height*(.42+Math.random()*.52),a=Math.random()*Math.PI*2,r=.35+Math.random()*1.15;const leaf=sphere(g,Math.cos(a)*r,y,Math.sin(a)*r,.55+Math.random()*.38,i%4?M.moss:M.roof2,9);leaf.scale.set(1,.48,.8);}return g;}
for(const p of [[-17,-13],[-16,4],[17,2],[16,-14],[-10,15],[10,15],[-2,15],[4,-15]])tree(p[0],p[1],3.5+Math.random()*1.7);

// Player: an original low-poly shinobi with a crimson half-mask and back-slung katana.
const player=group(scene,0,0,11);
const playerVisual=group(player);
cylinder(playerVisual,0,.83,0,.36,.29,.93,M.cloth,9);
const belt=box(playerVisual,0,.78,0,.66,.13,.48,M.red);belt.rotation.y=.08;
const hood=sphere(playerVisual,0,1.62,.01,.39,M.black,12);hood.scale.set(.88,1.04,.9);
sphere(playerVisual,0,1.53,.25,.29,M.skin,10).scale.set(.95,.8,.42);
box(playerVisual,0,1.45,.43,.47,.17,.11,M.red);
for(const x of [-.105,.105])sphere(playerVisual,x,1.55,.465,.025,M.gold,7);
for(const x of [-.21,.21]){const arm=cylinder(playerVisual,x,.96,.02,.13,.105,.62,M.cloth,8);arm.rotation.z=x<0?-.27:.27;}
for(const x of [-.17,.17]){const leg=cylinder(playerVisual,x,.34,0,.13,.12,.55,M.black,8);leg.rotation.z=x<0?-.08:.08;box(playerVisual,x,.08,.1,.25,.14,.38,M.dark);}
const sword=group(playerVisual,.36,1.15,-.12);const blade=box(sword,0,.38,0,.075,.82,.035,M.blade);blade.rotation.z=-.22;box(sword,0,.02,0,.3,.065,.08,M.gold);box(sword,0,-.25,0,.12,.22,.12,M.wood);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.52,24),new THREE.MeshBasicMaterial({color:0x05080d,transparent:true,opacity:.35,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;player.add(shadow);

// Guards patrol distinct routes. A rear approach is quieter than a frontal strike.
const guards=[];
function makeGuard(x,z,route,commander=false){const g=group(scene,x,0,z);const uniform=commander?M.guardRed:M.guard;const body=cylinder(g,0,.83,0,.34,.3,.9,uniform,9);sphere(g,0,1.58,.02,.35,M.skin,10);const helmet=group(g);sphere(helmet,0,1.82,0,.38,commander?M.black:M.roof,10).scale.set(1,.55,1);box(helmet,0,1.69,.29,.4,.11,.12,M.red);for(const side of [-1,1]){const a=box(helmet,side*.37,1.78,0,.12,.16,.13,M.gold);a.rotation.z=side*.6;}
 for(const side of [-1,1]){cylinder(g,side*.2,.35,0,.12,.13,.58,M.black,8);cylinder(g,side*.37,.94,0,.11,.12,.48,uniform,8).rotation.z=side*.3;}
 const swordG=group(g,.4,1.05,.12);const gb=box(swordG,0,.34,0,.07,.7,.03,M.blade);gb.rotation.z=-.35;box(swordG,0,-.02,0,.22,.06,.08,M.wood);
 const marker=group(g,0,2.45,0);const halo=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0xe3a74d}));marker.add(halo);marker.visible=false;
 const light=new THREE.PointLight(0xf13c2d,0,4);light.position.set(0,2.2,0);g.add(light);
 const guard={group:g,route,index:0,home:new THREE.Vector3(x,0,z),state:'patrol',timer:0,health:commander?3:1,commander,marker,light,body,phase:Math.random()*6};guards.push(guard);return guard;}
makeGuard(-6,-2,[[-6,-2],[-6,6],[-2,6],[-2,-2]]);makeGuard(7,-4,[[7,-4],[7,5],[3,5],[3,-4]]);makeGuard(-10,7,[[-10,7],[-4,9],[-4,3]]);makeGuard(10,8,[[10,8],[5,8],[5,2]]);const captain=makeGuard(0,-7,[[0,-7]],true);captain.state='guard';captain.route=[[0,-7]];

// Three stolen imperial seals.
const seals=[];let collected=0;
function makeSeal(x,z){const g=group(scene,x,.62,z);const halo=new THREE.Mesh(new THREE.TorusGeometry(.45,.025,8,32),new THREE.MeshBasicMaterial({color:0xdcb76e,transparent:true,opacity:.6}));halo.rotation.x=Math.PI/2;g.add(halo);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.28,0),M.gold);gem.castShadow=true;g.add(gem);const glow=new THREE.PointLight(0xe6af57,1.6,4,2);g.add(glow);seals.push({group:g,active:true,phase:Math.random()*5});}
makeSeal(-9,-5);makeSeal(9,5);makeSeal(0,1);

// Extraction flare.
const extractLight=new THREE.PointLight(0x86a8ec,1.5,7,2);extractLight.position.set(0,2,-17);scene.add(extractLight);
const extractRing=new THREE.Mesh(new THREE.TorusGeometry(1.05,.055,8,32),new THREE.MeshBasicMaterial({color:0x89a9dc,transparent:true,opacity:.7}));extractRing.rotation.x=Math.PI/2;extractRing.position.set(0,.08,-17);scene.add(extractRing);

// Input and game state.
const keys={};let running=false,ended=false,health=100,alert=0,detections=0,kills=0,attackCooldown=0,invulnerable=0,yaw=Math.PI,dragging=false,lastX=0,moveX=0,moveZ=0,crouched=false,toastTimer=0,messageTimer=0;
const $=s=>document.querySelector(s);
const ui={title:$('#title-screen'),briefing:$('#briefing'),end:$('#end-screen'),top:$('#topbar'),left:$('#left-hud'),card:$('#objective-card'),bottom:$('#bottom-hud'),interaction:$('#interaction'),interactionText:$('#interaction-text'),mobile:$('#mobile-controls'),alertFill:$('#alert-fill'),alertLabel:$('#alert-label'),alertDot:$('#alert-dot'),healthFill:$('#health-fill'),healthCount:$('#health-count'),stance:$('#stance-label'),sealCount:$('#seal-count'),captainStatus:$('#captain-status'),objectiveTitle:$('#objective-title'),objectiveCopy:$('#objective-copy'),toast:$('#toast')};
function showToast(text){ui.toast.textContent=text;ui.toast.classList.add('show');toastTimer=2.2;}
function centerMessage(kicker,title,duration=2.8){const el=$('#center-message');el.innerHTML=`<span>${kicker}</span>${title}`;el.classList.add('show');messageTimer=duration;}
function begin(){ui.title.classList.add('hidden');ui.briefing.classList.remove('hidden');}
function deploy(){ui.briefing.classList.add('hidden');for(const e of [ui.top,ui.left,ui.card,ui.bottom])e.classList.remove('hidden');if(matchMedia('(pointer:coarse)').matches)ui.mobile.classList.remove('hidden');running=true;centerMessage('KYOTO · 1582','The hunt begins.',2.5);}
$('#start-button').addEventListener('click',begin);$('#deploy-button').addEventListener('click',deploy);$('#restart-button').addEventListener('click',()=>location.reload());
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!running&&!ended&&e.code==='Enter'&&ui.briefing.classList.contains('hidden'))begin();if(running&&!ended&&e.code==='KeyE')interact();if(running&&!ended&&e.code==='KeyF')strike();if(running&&!ended&&e.code==='KeyC')setCrouch(!crouched);if(running&&!ended&&e.code==='Space')jump();});
addEventListener('keyup',e=>{keys[e.code]=false;});
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);}});canvas.addEventListener('pointermove',e=>{if(dragging){yaw-=(e.clientX-lastX)*.004;lastX=e.clientX;}});canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
let jumpV=0,onGround=true;
function jump(){if(onGround){jumpV=5.8;onGround=false;}}
function setCrouch(val){crouched=val;ui.stance.textContent=crouched?'LOW PROFILE':'GHOST WALK';}

const stick=$('#stick'),knob=stick.querySelector('.stick-knob');let stickId=null;
function moveStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.max(1,Math.hypot(dx,dy)),scale=Math.min(1,40/len);moveX=dx/40*scale;moveZ=-dy/40*scale;knob.style.transform=`translate(calc(-50% + ${moveX*32}px),calc(-50% - ${moveZ*32}px))`;}
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e);});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e);});function resetStick(){stickId=null;moveX=moveZ=0;knob.style.transform='translate(-50%,-50%)';}stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
document.querySelectorAll('.mobile-actions button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();const a=b.dataset.action;if(a==='attack')strike();if(a==='jump')jump();if(a==='crouch')setCrouch(!crouched);});});

function nearestInteraction(){let best=null,bestD=2.05;for(const s of seals)if(s.active){const d=player.position.distanceTo(s.group.position);if(d<bestD){best=s;bestD=d;}}for(const g of guards)if(g.health>0){const d=player.position.distanceTo(g.group.position);if(d<bestD){best=g;bestD=d;}}return best;}
function interact(){if(!running||ended)return;const target=nearestInteraction();if(!target){if(collected===3&&captain.health<=0&&player.position.distanceTo(new THREE.Vector3(0,0,-17))<3.1)finish(true);return;}
 if(target.active!==undefined){target.active=false;target.group.visible=false;collected++;ui.sealCount.textContent=`${collected} / 3`;showToast('IMPERIAL SEAL RECOVERED');if(collected===3){ui.objectiveTitle.textContent='The final silence';ui.objectiveCopy.textContent='Silence the Iron Captain';showToast('ALL SEALS FOUND · THE CAPTAIN AWAITS');}return;}
 if(target.health>0){const toPlayer=new THREE.Vector3().subVectors(player.position,target.group.position).normalize();const forward=new THREE.Vector3(0,0,1).applyQuaternion(target.group.quaternion);const behind=forward.dot(toPlayer)<-.15;if(alert<.72||behind||target.state==='guard'){if(target.commander&&collected<3){showToast('THE CAPTAIN IS ARMORED · FIND ALL THREE SEALS');return;}damageGuard(target,target.commander?target.health:99,true);}else showToast('TOO EXPOSED · BREAK LINE OF SIGHT');}
}
function strike(){if(!running||ended||attackCooldown>0)return;attackCooldown=.62;playerVisual.rotation.y=.22;setTimeout(()=>{playerVisual.rotation.y=0;},170);let target=null,d=2.5;for(const g of guards)if(g.health>0){const distance=player.position.distanceTo(g.group.position);if(distance<d){d=distance;target=g;}}if(target){const toward=new THREE.Vector3().subVectors(target.group.position,player.position).normalize(),front=new THREE.Vector3(0,0,1).applyQuaternion(player.quaternion);if(front.dot(toward)>-.1||d<1.3){if(target.commander&&collected<3)showToast('THE CAPTAIN SHRUGS OFF YOUR BLADE');else damageGuard(target,1,false);}else showToast('TOO FAR TO STRIKE');}else showToast('YOUR BLADE CUTS ONLY AIR');}
function damageGuard(g,amount,silent){g.health-=amount;if(g.health<=0){g.state='dead';g.group.visible=false;kills++;if(g.commander){ui.captainStatus.textContent='SILENCED';ui.objectiveTitle.textContent=collected>=3?'Reach the torii gate':'Recover the seals';ui.objectiveCopy.textContent=collected>=3?'Escape through the torii gate':'Recover the remaining seals';showToast('THE IRON CAPTAIN IS SILENT');}else showToast(silent?'SENTRY SILENCED':'GUARD DOWN');}else{g.state='alert';g.timer=7;g.marker.visible=true;g.light.intensity=2;showToast('THE CAPTAIN IS WOUNDED');}}
function finish(won){ended=true;running=false;ui.end.classList.remove('hidden');$('#end-eyebrow').textContent=won?'CONTRACT COMPLETE':'CONTRACT FAILED';$('#end-symbol').textContent=won?'影':'刃';$('#end-title').innerHTML=won?'The night<br><em>remembers.</em>':'Lost to<br><em>the dawn.</em>';$('#end-copy').textContent=won?'The seals are returned. Kyoto sleeps on.':'The keep has swallowed its shadow. Gather your strength and try again.';$('#final-seals').textContent=`${collected} / 3` ;$('#final-kills').textContent=kills;$('#final-detections').textContent=detections;}

function updatePlayer(dt){let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),iz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);ix+=moveX;iz+=moveZ;const mag=Math.hypot(ix,iz);if(mag>1){ix/=mag;iz/=mag;}const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(forward.z,0,-forward.x);const speed=(crouched?2.05:(keys.ShiftLeft||keys.ShiftRight?6.1:3.6));const vx=(right.x*ix+forward.x*iz)*speed,vz=(right.z*ix+forward.z*iz)*speed;player.position.x=THREE.MathUtils.clamp(player.position.x+vx*dt,-18.5,18.5);player.position.z=THREE.MathUtils.clamp(player.position.z+vz*dt,-19,18.5);
 if(mag>.12){const dir=Math.atan2(vx,vz);player.rotation.y=THREE.MathUtils.dampAngle?THREE.MathUtils.dampAngle(player.rotation.y,dir,10,dt):player.rotation.y+(Math.atan2(Math.sin(dir-player.rotation.y),Math.cos(dir-player.rotation.y)))*Math.min(1,dt*10);}
 if(!onGround){jumpV-=15*dt;player.position.y+=jumpV*dt;if(player.position.y<=0){player.position.y=0;jumpV=0;onGround=true;}}
 const moving=mag>.1;playerVisual.position.y=(moving?Math.sin(clock.elapsedTime*(speed>4?14:9))*.045:0)+(onGround?0:player.position.y*.35);playerVisual.rotation.x=moving&&!crouched?Math.sin(clock.elapsedTime*9)*.035:0;shadow.material.opacity=onGround?.35:.18;
 camera.position.set(player.position.x-Math.sin(yaw)*9,player.position.y+5.1,player.position.z-Math.cos(yaw)*9);camera.lookAt(player.position.x,player.position.y+1.0,player.position.z);camera.position.y+=Math.sin(clock.elapsedTime*.8)*.04;
}
function updateGuards(dt){const alertAtStart=alert;let maxAlert=0;for(const g of guards){if(g.health<=0)continue;g.phase+=dt*4;g.group.position.y=Math.sin(g.phase)*.025;if(g.state==='dead')continue;const delta=new THREE.Vector3().subVectors(player.position,g.group.position);delta.y=0;const distance=delta.length();const dir=new THREE.Vector3(0,0,1).applyQuaternion(g.group.quaternion);const facing=dir.dot(delta.clone().normalize());const sees=distance<(crouched?3.1:keys.ShiftLeft||keys.ShiftRight?10:7.5)&&(facing>.25||distance<2.2)&&player.position.y<1.4;
 if(sees){const gain=(distance<2.7?.58:.22)*dt*(crouched?.48:1);g.timer=3;g.state='alert';alert=Math.min(1,alert+gain);maxAlert=Math.max(maxAlert,alert);g.marker.visible=true;g.light.intensity=1.8;}
 else if(distance<8&&g.state==='patrol'){g.state='suspicious';g.timer=1.4;g.marker.visible=true;}
 if(g.state==='alert'&&distance<9){const angle=Math.atan2(delta.x,delta.z);g.group.rotation.y=angle;const step=Math.min(distance-.85,dt*(g.commander?1.4:1.75));if(step>0){g.group.position.x+=delta.x/distance*step;g.group.position.z+=delta.z/distance*step;}if(distance<1.35&&invulnerable<=0){health-=g.commander?18:12;invulnerable=1.15;showToast('WOUNDED · BREAK AWAY');}}
 else if(g.state==='patrol'||g.state==='suspicious'){if(g.route.length>1){const p=g.route[g.index],dx=p[0]-g.group.position.x,dz=p[1]-g.group.position.z,d=Math.hypot(dx,dz);if(d<.3){g.index=(g.index+1)%g.route.length;}else{g.group.position.x+=dx/d*dt*.8;g.group.position.z+=dz/d*dt*.8;g.group.rotation.y=Math.atan2(dx,dz);}}if(g.state==='suspicious'){g.timer-=dt;if(g.timer<=0){g.state='patrol';g.marker.visible=false;}}}
 }
 if(alert>0)alert=Math.max(0,alert-dt*(maxAlert?0:.16));if(maxAlert>.15&&alert<.75)alert=.75;if(alertAtStart<.15&&alert>=.15)detections++;if(maxAlert===0&&alert<.75){for(const g of guards)if(g.state==='alert'&&g.timer>0){g.timer-=dt;if(g.timer<=0){g.state='patrol';g.marker.visible=false;g.light.intensity=0;}}}
 ui.alertFill.style.width=`${Math.round(alert*100)}%`;ui.alertLabel.textContent=alert>.78?'HUNTED':alert>.45?'SPOTTED':alert>.08?'SUSPICIOUS':'UNSEEN';ui.alertDot.style.background=alert>.75?'#e43d31':alert>.35?'#e59a3e':'#91a987';ui.alertDot.style.boxShadow=`0 0 8px ${alert>.75?'#e43d31':alert>.35?'#e59a3e':'#91a987'}`;ui.healthFill.style.width=`${health}%`;ui.healthCount.textContent=Math.max(0,Math.ceil(health));if(health<=0)finish(false);
}
function updateWorld(dt){for(const s of seals)if(s.active){s.group.rotation.y+=dt*.65;s.group.position.y=.65+Math.sin(clock.elapsedTime*2+s.phase)*.12;}extractRing.rotation.z+=dt*.32;extractRing.material.opacity=.5+Math.sin(clock.elapsedTime*2)*.18;extractLight.intensity=1.1+Math.sin(clock.elapsedTime*2)*.3;
 const target=nearestInteraction();let text='';if(target){if(target.active!==undefined)text='COLLECT SEAL';else text=target.commander&&collected<3?'CAPTAIN · ARMORED':'SILENT ASSASSINATION';}else if(collected===3&&captain.health<=0&&player.position.distanceTo(new THREE.Vector3(0,0,-17))<3.2)text='ESCAPE THE KEEP';ui.interaction.classList.toggle('hidden',!running||!text);ui.interactionText.textContent=text;
 if(collected===3&&captain.health<=0&&player.position.distanceTo(new THREE.Vector3(0,0,-17))<2.3&&keys.KeyE)finish(true);
}
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.04);if(running&&!ended){updatePlayer(dt);updateGuards(dt);updateWorld(dt);if(attackCooldown>0)attackCooldown-=dt;if(invulnerable>0)invulnerable-=dt;if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove('show');}if(messageTimer>0){messageTimer-=dt;if(messageTimer<=0)$('#center-message').classList.remove('show');}}
 renderer.render(scene,camera);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false);}
addEventListener('resize',resize);resize();
// Loading cover fades only after the real 3D scene is ready.
setTimeout(()=>$('#loading').classList.add('done'),500);
frame();
