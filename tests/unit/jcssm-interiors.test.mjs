import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { FLOORS } from '../../src/shared/jcssm-directory.js';
import { INTERIORS, buildInterior } from '../../src/office/world/jcssm-interiors.js';
test('every floor has distinct equipment configuration and selectable meshes',()=>{
 assert.equal(Object.keys(INTERIORS).length,20);
 assert.equal(new Set(Object.values(INTERIORS).map(x=>JSON.stringify(x))).size,20);
 for(const f of FLOORS){
  const group=new THREE.Group();
  const box=(w,h,d,color,x,y,z,parent)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
  const picks=buildInterior(THREE,group,f,box);
  assert.equal(picks.length,3);
  assert.ok(picks.every(m=>m.parent===group&&m.userData.equipment.floor===f.floor&&m.userData.equipment.mode==='visual-only'));
  group.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
 }
});
