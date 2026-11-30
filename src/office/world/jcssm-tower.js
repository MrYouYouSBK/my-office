import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FLOORS } from '../../shared/jcssm-directory.js';
import { buildInterior } from './jcssm-interiors.js';

// Standalone tower view. The existing live office renderer remains untouched.
export function mountTower(host, onSelect = (_n) => {}, onEquipment = (_item) => {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d19);
  const camera = new THREE.PerspectiveCamera(42,1,0.1,500);
  const renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const controls = new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;
  controls.target.set(0,29,0);
  camera.position.set(75,65,90);
  controls.update();
  scene.add(new THREE.HemisphereLight(0xbadfff,0x293149,2));
  const key = new THREE.DirectionalLight(0xffffff,2);
  key.position.set(25,70,35); scene.add(key);
  scene.add(new THREE.GridHelper(100,40,0x275575,0x17263d));
  const tower = new THREE.Group(); scene.add(tower);
  const picks=[], equipment=[];
  const box=(w,h,d,color,x,y,z,parent,emissive=false)=>{
    const material=new THREE.MeshStandardMaterial({color,metalness:.45,roughness:.45,
      ...(emissive?{emissive:color,emissiveIntensity:.7}:{})});
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  };
  const groups=FLOORS.map(f=>{
    const g=new THREE.Group();g.position.y=(f.floor-1)*3+.5;g.userData.floor=f.floor;tower.add(g);
    const slab=box(18,.35,12,0x24334a,0,0,0,g);picks.push(slab);
    box(18,.1,.13,f.accent,0,.23,6,g,true);
    box(18,.1,.13,f.accent,0,.23,-6,g,true);
    box(.13,.1,12,f.accent,9,.23,0,g,true);
    for(const x of [-8.7,8.7])for(const z of [-5.7,5.7])box(.22,2.65,.22,0x53657a,x,1.5,z,g);
    box(17.5,2.5,.15,0x17243a,0,1.45,-5.8,g);
    equipment.push(...buildInterior(THREE,g,f,box));
    return g;
  });
  const lift=box(1.7,2.3,1.7,0x789bb8,10,1.65,0,tower);
  let targetY=1.65,disposed=false, selected=0;
  const desiredTarget=new THREE.Vector3(),desiredCamera=new THREE.Vector3();
  let moving=false;
  function cancelMove(){moving=false;}
  controls.addEventListener('start',cancelMove);
  function select(n){
    if(!Number.isInteger(n)||n<0||n>20)return;
    selected=n;
    groups.forEach(g=>{g.visible=!n||g.userData.floor===n;});
    targetY=n?(n-1)*3+1.65:1.65;
    desiredTarget.set(0,n?(n-1)*3+1.5:29,0);
    desiredCamera.set(n?21:75,desiredTarget.y+(n?13:36),n?24:90);
    moving=true;onSelect(n);onEquipment(null);
  }
  const ray=new THREE.Raycaster(), pointer=new THREE.Vector2();
  function click(e){
    const r=renderer.domElement.getBoundingClientRect();
    pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects([...picks,...equipment].filter(m=>m.parent.visible),false)[0];
    if(hit){ const item=hit.object.userData.equipment; if(item){if(selected!==item.floor)select(item.floor);onEquipment(item);}else select(hit.object.parent.userData.floor); }
  }
  let down=null;
  function start(e){down=[e.clientX,e.clientY];}
  function end(e){if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)click(e);down=null;}
  renderer.domElement.addEventListener('pointerdown',start);
  renderer.domElement.addEventListener('pointerup',end);
  const resize=()=>{const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.1;
  const clock=new THREE.Clock();
  renderer.setAnimationLoop(()=>{if(disposed)return;const alpha=1-Math.exp(-5*Math.min(clock.getDelta(),.1));lift.position.y+=(targetY-lift.position.y)*alpha;if(moving){camera.position.lerp(desiredCamera,alpha);controls.target.lerp(desiredTarget,alpha);if(camera.position.distanceTo(desiredCamera)<.03&&controls.target.distanceTo(desiredTarget)<.03){camera.position.copy(desiredCamera);controls.target.copy(desiredTarget);moving=false;}}controls.update();renderer.render(scene,camera);});
  return {select,dispose(){disposed=true;renderer.setAnimationLoop(null);observer.disconnect();controls.removeEventListener('start',cancelMove);controls.dispose();
    renderer.domElement.removeEventListener('pointerdown',start);renderer.domElement.removeEventListener('pointerup',end);
    scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of [].concat(o.material))m.dispose();}});
    renderer.dispose();renderer.domElement.remove();}};
}
