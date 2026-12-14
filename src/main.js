import * as THREE from 'three';
import './style.css';
import { initMarriageSystem } from './marriage.js';

const app = document.querySelector('#app');
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start-button');
const hud = document.querySelector('#hud');
const mobileControls = document.querySelector('#mobile-controls');
const healthBar = document.querySelector('#health-bar');
const healthValue = document.querySelector('#health-value');
const ammoLabel = document.querySelector('#ammo');
const waveLabel = document.querySelector('#wave');
const message = document.querySelector('#message');
const damageFlash = document.querySelector('#damage-flash');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87918a);
scene.fog = new THREE.FogExp2(0x87918a, 0.0065);
const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.1, 280);
camera.position.set(0, 1.7, 7);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xcbd8d0, 0x343a30, 1.6));
const sun = new THREE.DirectionalLight(0xffe5bd, 2.3);
sun.position.set(-18, 32, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const mat = (color, roughness=0.92) => new THREE.MeshStandardMaterial({ color, roughness });
const groundMat = mat(0x55594e);
const roadMat = mat(0x343936);
const concrete = [mat(0x77786d), mat(0x666a62), mat(0x858477), mat(0x555c57)];
const dark = mat(0x252b28);

// First-person viewmodel: visible hands, sleeves and a detailed survival rifle.
scene.add(camera);
const weaponRig = new THREE.Group();
camera.add(weaponRig);
weaponRig.position.set(.39, -.34, -.72);
const sleeveMat = mat(0x343d35), gloveMat = mat(0x9a8065), gunMat = mat(0x252b28,.58), metalMat = mat(0x59615a,.42);
function weaponPart(w,h,d,material,x,y,z,rx=0,ry=0,rz=0){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  m.position.set(x,y,z); m.rotation.set(rx,ry,rz); m.castShadow=false; weaponRig.add(m); return m;
}
function viewArm(x,y,z,rz){
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.075,.34,4,8),sleeveMat);
  arm.position.set(x,y,z); arm.rotation.z=rz; weaponRig.add(arm);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(.085,10,8),gloveMat);
  hand.position.set(x*.78,y+.12,z-.09); weaponRig.add(hand);
}
viewArm(-.18,-.12,.02,-.35);
viewArm(.13,-.23,-.02,.18);
weaponPart(.16,.15,.48,gunMat,0,-.015,-.08);
weaponPart(.12,.12,.24,gunMat,0,-.02,.22);
weaponPart(.055,.055,.52,metalMat,0,.015,-.47);
weaponPart(.075,.07,.19,gunMat,0,.015,-.79);
weaponPart(.07,.17,.1,gunMat,0,-.15,-.03);
weaponPart(.055,.18,.12,gunMat,0,-.14,-.31);
weaponPart(.09,.045,.12,metalMat,0,.105,-.19);
weaponPart(.035,.075,.035,metalMat,0,.16,-.19);
const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),new THREE.MeshBasicMaterial({color:0xffc66b}));
muzzleFlash.position.set(0,.015,-1.02); muzzleFlash.visible=false; weaponRig.add(muzzleFlash);
let weaponRecoil=0, weaponReload=0, weaponSway=0;
const world = new THREE.Group();
scene.add(world);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(240,280), groundMat);
ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; world.add(ground);
const road = new THREE.Mesh(new THREE.PlaneGeometry(15,230), roadMat);
road.rotation.x=-Math.PI/2; road.position.y=.012; road.receiveShadow=true; world.add(road);

function box(w,h,d,material,x,y,z,shadow=true){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z); mesh.castShadow=shadow; mesh.receiveShadow=true; world.add(mesh); return mesh;
}
// Abandoned city blocks, storefronts and broken silhouettes.
for(let side of [-1,1]){
  for(let i=0;i<11;i++){
    const z=-65+i*12+Math.random()*3;
    const w=5+Math.random()*5, h=7+Math.random()*12, d=7+Math.random()*5;
    const x=side*(11+Math.random()*5);
    box(w,h,d,concrete[Math.floor(Math.random()*concrete.length)],x,h/2,z);
    for(let yy=2.5;yy<h-1;yy+=3.1){
      for(let xx=-w/2+1.2;xx<w/2-0.5;xx+=2.1){
        const window=box(.85,1.25,.08,Math.random()>.35?dark:mat(0x3e4842),x+xx,yy,z-d/2-.045,false);
        window.material=dark;
      }
    }
    if(Math.random()>.45) box(w*.65,.35,d+.2,mat(0x333a35),x,h+0.2,z);
  }
}
// Road markings, debris and wrecked cars.
for(let z=-112;z<112;z+=9) box(.13,.025,3,mat(0x9b987d),0,.035,z,false);
for(let i=0;i<38;i++){
  const x=(Math.random()-.5)*12, z=(Math.random()-.5)*125;
  const rubble=box(.25+Math.random()*.8,.12+Math.random()*.22,.3+Math.random()*.9,concrete[i%4],x,.12,z,false);
  rubble.rotation.y=Math.random()*Math.PI;
}
for(let i=0;i<5;i++){
  const x=(i%2?1:-1)*(4.2+Math.random()*1.8),z=-25+i*17;
  const car=box(2.1,.85,4.3,mat(i%2?0x424b4b:0x555044),x,.75,z);
  box(1.8,.65,1.8,mat(0x202927),x,1.45,z-.2,false);
  for(const dx of [-1,1]) for(const dz of [-1.35,1.35]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),dark);
    wheel.rotation.z=Math.PI/2;wheel.position.set(x+dx, .4,z+dz);wheel.castShadow=true;world.add(wheel);
  }
}
// Sparse dead trees.
const trunkMat=mat(0x3d3930);
for(let i=0;i<28;i++){
  const x=(Math.random()>.5?1:-1)*(12+Math.random()*20),z=(Math.random()-.5)*135;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.28,3.5,6),trunkMat);
  trunk.position.set(x,1.75,z);trunk.rotation.z=(Math.random()-.5)*.2;trunk.castShadow=true;world.add(trunk);
  for(let b=0;b<3;b++){
    const branch=new THREE.Mesh(new THREE.CylinderGeometry(.035,.09,1.8,5),trunkMat);
    branch.position.set(x+(Math.random()-.5),3+Math.random(),z);branch.rotation.z=(Math.random()-.5)*1.8;world.add(branch);
  }
}


// Expanded open world: connected districts beyond the original city street.
const crossRoad= new THREE.Mesh(new THREE.PlaneGeometry(170,11),roadMat);
crossRoad.rotation.x=-Math.PI/2;crossRoad.position.set(0,.018,54);world.add(crossRoad);
// Forest reserve in the north-west.
const pineMat=mat(0x293b2c), pineTrunk=mat(0x514638);
for(let i=0;i<95;i++){
  const x=-78+Math.random()*48,z=-108+Math.random()*62;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.2,6),pineTrunk);
  trunk.position.set(x,1.1,z);world.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.15,3.8,7),pineMat);
  crown.position.set(x,3.25,z);crown.castShadow=true;world.add(crown);
}
// Military checkpoint and hangars in the north-east.
const fenceMat=mat(0x59604e), militaryMat=mat(0x555d50);
for(let x=34;x<=78;x+=11){box(.22,2.2,.22,fenceMat,x,1.1,-75,false);box(.22,2.2,.22,fenceMat,x,1.1,-32,false);}
for(let z=-75;z<=-32;z+=11){box(.22,2.2,.22,fenceMat,34,1.1,z,false);box(.22,2.2,.22,fenceMat,78,1.1,z,false);}
box(18,7,12,militaryMat,56,3.5,-55);
box(10,4,8,concrete[1],48,2,-39);
// Hospital complex on the west side of the city.
box(19,13,17,concrete[0],-43,6.5,3);
box(21,.5,19,mat(0x9b9c88),-43,13.1,3,false);
for(let floor=3;floor<12;floor+=3) for(let wx=-49;wx<=-37;wx+=4) box(1.5,1.25,.1,dark,wx,floor,-5,false);
box(5,3,1,mat(0x3b4943),-43,1.5,-5,false);
// Farmland and scattered farm buildings to the south.
const fieldMat=mat(0x6b7048);
for(let i=0;i<8;i++){
  const field=new THREE.Mesh(new THREE.PlaneGeometry(12,17),fieldMat);
  field.rotation.x=-Math.PI/2;field.position.set(38+(i%4)*14,.025,68+Math.floor(i/4)*20);world.add(field);
}
box(10,4,9,mat(0x77715c),48,2,82);
box(6,3,7,mat(0x66604d),69,1.5,69);
for(let i=0;i<14;i++){
  const x=25+Math.random()*58,z=58+Math.random()*48;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,2.8,6),trunkMat);
  trunk.position.set(x,1.4,z);world.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.5,7,6),mat(0x43533a));
  crown.position.set(x,3.1,z);world.add(crown);
}
\nconst player={health:100,ammo:12,speed:5.2, yaw:0,pitch:0};
const keys={};
let started=false,locked=false,shootCooldown=0,damageCooldown=0,elapsed=0;
const zombies=[];
const zombieBody=mat(0x69715f), zombieDark=mat(0x343b32), zombieSkin=mat(0x777b68);
function spawnZombie(x,z){
  const group=new THREE.Group();
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.72,4,8),zombieBody);torso.position.y=1.05;torso.castShadow=true;group.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,10,8),zombieSkin);head.position.y=1.72;head.castShadow=true;group.add(head);
  const armGeo=new THREE.CapsuleGeometry(.12,.62,3,6);
  for(const s of [-1,1]){const arm=new THREE.Mesh(armGeo,zombieBody);arm.position.set(s*.48,1.08,.08);arm.rotation.x=-.55;arm.rotation.z=s*.18;group.add(arm);}
  for(const s of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.65,3,6),zombieDark);leg.position.set(s*.17,.35,0);group.add(leg);}
  group.position.set(x,0,z);scene.add(group);zombies.push({group,hp:3,attack:0,phase:Math.random()*5});
}
for(let i=0;i<12;i++) spawnZombie((Math.random()-.5)*35,-18-Math.random()*75);

const raycaster=new THREE.Raycaster();
function shoot(){
  if(!started||shootCooldown>0)return;
  if(player.ammo<=0){showMessage('OUT OF AMMO — RELOAD WITH R');return;}
  player.ammo--;ammoLabel.textContent=player.ammo;shootCooldown=.32;weaponRecoil=.11;muzzleFlash.visible=true;setTimeout(()=>muzzleFlash.visible=false,55);
  raycaster.setFromCamera(new THREE.Vector2(0,0),camera);
  const targets=[];zombies.forEach(z=>z.group.traverse(o=>{if(o.isMesh)targets.push(o)}));
  const hit=raycaster.intersectObjects(targets,false)[0];
  if(hit){
    const zombie=zombies.find(z=>{let found=false;z.group.traverse(o=>{if(o===hit.object)found=true});return found});
    if(zombie){zombie.hp--;if(zombie.hp<=0){scene.remove(zombie.group);zombies.splice(zombies.indexOf(zombie),1);showMessage('INFECTED ELIMINATED');}}
  }
}
function reload(){if(player.ammo<12&&weaponReload<=0){weaponReload=1.05;showMessage('RELOADING');}}
function showMessage(text){message.textContent=text;message.style.opacity=1;clearTimeout(showMessage.timer);showMessage.timer=setTimeout(()=>message.style.opacity=0,1500);}

function updatePlayer(dt){
  const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
  const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
  const move=new THREE.Vector3();
  if(keys.KeyW||keys.ArrowUp)move.add(forward);
  if(keys.KeyS||keys.ArrowDown)move.sub(forward);
  if(keys.KeyD||keys.ArrowRight)move.add(right);
  if(keys.KeyA||keys.ArrowLeft)move.sub(right);
  move.x+=mobileMove.x;move.z+=mobileMove.y;
  if(move.lengthSq()>0){move.normalize();const sprint=keys.ShiftLeft||mobileSprint?1.65:1;camera.position.addScaledVector(move,player.speed*sprint*dt);weaponSway+=dt*(sprint>1?13:9);} 
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,-82,82);
  camera.position.z=THREE.MathUtils.clamp(camera.position.z,-108,105);
  camera.position.y=1.7;
  camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;\n  if(!worldMap?.classList.contains('hidden'))updateWorldMap();
  const moving=move.lengthSq()>0;
  const bob=moving?Math.sin(weaponSway)*.012:0;
  weaponRecoil=Math.max(0,weaponRecoil-dt*.42);
  weaponRig.position.set(.39+(moving?Math.cos(weaponSway*.5)*.009:0),-.34+bob,-.72+weaponRecoil);
  weaponRig.rotation.x=weaponReload>0?Math.sin((1.05-weaponReload)*Math.PI/1.05)*.42-weaponRecoil*.3:-weaponRecoil*.55;
  weaponRig.rotation.z=weaponReload>0?-.16:0;
  if(weaponReload>0){weaponReload=Math.max(0,weaponReload-dt);if(weaponReload===0){player.ammo=12;ammoLabel.textContent=12;showMessage('RELOADED');}}
}
let mobileSprint=false;
function updateZombies(dt){
  for(const z of zombies){
    const dx=camera.position.x-z.group.position.x,dz=camera.position.z-z.group.position.z;
    const dist=Math.hypot(dx,dz);z.attack-=dt;z.phase+=dt*7;
    if(dist>1.35){z.group.position.x+=dx/dist*dt*(.75+Math.min(1,elapsed/180));z.group.position.z+=dz/dist*dt*(.75+Math.min(1,elapsed/180));}
    else if(z.attack<=0){z.attack=1.05;player.health=Math.max(0,player.health-8);healthBar.style.width=player.health+'%';healthValue.textContent=player.health+'%';damageFlash.style.opacity='.28';setTimeout(()=>damageFlash.style.opacity='0',100);if(player.health<=0)gameOver();}
    z.group.rotation.y=Math.atan2(dx,dz);z.group.position.y=Math.abs(Math.sin(z.phase))*.06;
  }
}
function gameOver(){started=false;document.exitPointerLock?.();startScreen.classList.remove('hidden');startScreen.querySelector('h1').innerHTML='YOU <span>FELL</span>';startScreen.querySelector('.subtitle').textContent='THE CITY CLAIMED ANOTHER';startButton.textContent='TRY AGAIN';}
function startGame(){
  player.health=100;player.ammo=12;camera.position.set(0,1.7,7);player.yaw=0;player.pitch=0;ammoLabel.textContent=12;healthBar.style.width='100%';healthValue.textContent='100%';
  zombies.forEach(z=>scene.remove(z.group));zombies.length=0;for(let i=0;i<12;i++)spawnZombie((Math.random()-.5)*35,-18-Math.random()*75);
  started=true;elapsed=0;startScreen.classList.add('hidden');hud.classList.remove('hidden');
  if(matchMedia('(pointer:coarse)').matches){mobileControls.classList.remove('hidden');}
  else renderer.domElement.requestPointerLock?.();
}

const worldMap=document.querySelector('#world-map');
const mapMarker=document.querySelector('#map-player');
const mapButton=document.querySelector('#map-button');
function toggleWorldMap(force){
  const open=typeof force==='boolean'?force:worldMap.classList.contains('hidden');
  worldMap.classList.toggle('hidden',!open);
  if(open) updateWorldMap();
}
function updateWorldMap(){
  if(!mapMarker)return;
  const px=(camera.position.x+85)/170*100;
  const pz=(camera.position.z+112)/224*100;
  mapMarker.style.left=THREE.MathUtils.clamp(px,1,99)+'%';
  mapMarker.style.top=THREE.MathUtils.clamp(pz,1,99)+'%';
}
mapButton?.addEventListener('click',()=>toggleWorldMap());\ndocument.querySelector('#map-close')?.addEventListener('click',()=>toggleWorldMap(false));
document.addEventListener('keydown',e=>{if(e.code==='KeyM'&&started)toggleWorldMap();if(e.code==='Escape')toggleWorldMap(false);});
\nstartButton.addEventListener('click',startGame);
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
document.addEventListener('mousemove',e=>{if(locked&&started){player.yaw-=e.movementX*.0022;player.pitch=THREE.MathUtils.clamp(player.pitch-e.movementY*.0022,-1.35,1.35);}});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyR')reload();});
document.addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{if(started&&!matchMedia('(pointer:coarse)').matches){if(!locked)renderer.domElement.requestPointerLock?.();else shoot();}});
document.addEventListener('mousedown',e=>{if(e.button===0&&locked)shoot();});
document.addEventListener('contextmenu',e=>e.preventDefault());
let mobileMove={x:0,y:0},joyActive=false,joyOrigin={x:0,y:0};
const joystick=document.querySelector('#joystick'),stick=document.querySelector('#stick');
joystick.addEventListener('pointerdown',e=>{joyActive=true;joystick.setPointerCapture(e.pointerId);const r=joystick.getBoundingClientRect();joyOrigin={x:r.left+r.width/2,y:r.top+r.height/2};});
joystick.addEventListener('pointermove',e=>{if(!joyActive)return;let dx=e.clientX-joyOrigin.x,dy=e.clientY-joyOrigin.y;const len=Math.hypot(dx,dy),scale=Math.min(1,42/(len||1));dx*=scale;dy*=scale;stick.style.transform='translate('+dx+'px,'+dy+'px)';mobileMove={x:dx/42,y:dy/42};});
function resetJoy(){joyActive=false;mobileMove={x:0,y:0};stick.style.transform='translate(0,0)';}
joystick.addEventListener('pointerup',resetJoy);joystick.addEventListener('pointercancel',resetJoy);
document.querySelector('#mobile-fire').addEventListener('pointerdown',e=>{e.preventDefault();shoot();});
const sprintButton=document.querySelector('#mobile-sprint');sprintButton.addEventListener('pointerdown',()=>mobileSprint=true);['pointerup','pointercancel','pointerleave'].forEach(ev=>sprintButton.addEventListener(ev,()=>mobileSprint=false));
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
  if(started){elapsed+=dt;shootCooldown=Math.max(0,shootCooldown-dt);updatePlayer(dt);updateZombies(dt);waveLabel.textContent=String(Math.floor(elapsed/45)+1).padStart(2,'0');}
  renderer.render(scene,camera);
}
animate();

// Persistent survivor relationship, engagement, marriage and household system.
initMarriageSystem({ app, hud, showMessage });