import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FLOORS } from '../../shared/jcssm-directory.js';

// Standalone tower view. The existing live office renderer remains untouched.
export function mountTower(host, onSelect = () => {}) {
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
  const picks=[];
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
    // Alternating equipment layouts; dedicated interior art is a later pass.
    for(let i=0;i<3;i++){
      const x=-5+i*5;
      if(f.id==='data'||f.id==='security'){
        box(1.6,2.1,1.4,0x1b293b,x,1.25,-3,g);
        box(1.2,.15,.08,f.accent,x,1.9,-2.25,g,true);
      }else{
        box(2.5,.65,1.3,0x46566b,x,.55,-2,g);
        box(1.5,.8,.12,f.accent,x,1.3,-2.3,g,true);
      }
    }
    return g;
  });
  const lift=box(1.7,2.3,1.7,0x789bb8,10,1.65,0,tower);
  let selected=0, targetY=1.65,disposed=false;
  function select(n){
    if(!Number.isInteger(n)||n<0||n>20)return;
    selected=n;groups.forEach(g=>{g.visible=!n||g.userData.floor<=n;});
    targetY=n?(n-1)*3+1.65:1.65;
    controls.target.y=n?(n-1)*3+1.5:29;
    camera.position.set(n?30:75,controls.target.y+(n?19:36),n?35:90);
    controls.update();onSelect(n);
  }
  const ray=new THREE.Raycaster(), pointer=new THREE.Vector2();
  function click(e){
    const r=renderer.domElement.getBoundingClientRect();
    pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects(picks.filter(m=>m.parent.visible),false)[0];
    if(hit)select(hit.object.parent.userData.floor);
  }
  let down=null;
  function start(e){down=[e.clientX,e.clientY];}
  function end(e){if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)click(e);down=null;}
  renderer.domElement.addEventListener('pointerdown',start);
  renderer.domElement.addEventListener('pointerup',end);
  const resize=()=>{const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  renderer.setAnimationLoop(()=>{if(disposed)return;lift.position.y+=(targetY-lift.position.y)*.08;controls.update();renderer.render(scene,camera);});
  return {select,dispose(){disposed=true;renderer.setAnimationLoop(null);observer.disconnect();controls.dispose();
    renderer.domElement.removeEventListener('pointerdown',start);renderer.domElement.removeEventListener('pointerup',end);
    scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of [].concat(o.material))m.dispose();}});
    renderer.dispose();renderer.domElement.remove();}};
}
