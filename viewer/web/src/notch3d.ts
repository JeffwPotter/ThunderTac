import * as THREE from 'three';
import type { corridor } from './notch';

type Geometry = NonNullable<ReturnType<typeof corridor>>;
const rad = Math.PI/180;
const hud = { transparent:true, depthWrite:false, depthTest:false };
const up = new THREE.Vector3(0,1,0);

// Angles follow game bearings clockwise from north (-Z in the scene).
function direction(degrees:number, pitch:number) {
  const a = degrees*rad, h = Math.cos(pitch);
  return new THREE.Vector3(h*Math.sin(a),Math.sin(pitch),-h*Math.cos(a));
}

function rod(width:number, length:number, color:string) {
  return new THREE.Mesh(new THREE.CylinderGeometry(width,width,length,10),
    new THREE.MeshBasicMaterial({...hud,color}));
}

function cardinal(letter:string) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.font = 'bold 44px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#101824'; ctx.lineWidth = 8; ctx.strokeText(letter,32,32);
  ctx.fillStyle = 'white'; ctx.fillText(letter,32,32);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({...hud,map:new THREE.CanvasTexture(c)}));
  sprite.scale.setScalar(19);
  return sprite;
}

// A sector follows the current climb angle. A short vertical rim makes its
// end visible near the horizon. Rim height is visual, not a pitch tolerance.
class Sector {
  private vertices = new THREE.BufferAttribute(new Float32Array(33*4*3),3);
  private surface = new THREE.BufferGeometry();
  private edges = new THREE.BufferGeometry();
  private fill = new THREE.MeshBasicMaterial({...hud,side:THREE.DoubleSide,opacity:0.36});
  private line = new THREE.LineBasicMaterial({...hud});
  constructor(group:THREE.Group) {
    const faces:number[] = [], edges:number[] = [];
    for (let i=0;i<128;i+=4) {
      faces.push(i,i+1,i+4,i+1,i+5,i+4, i+2,i+3,i+6,i+3,i+7,i+6);
      edges.push(i,i+4,i+2,i+6,i+3,i+7);
    }
    edges.push(0,1,128,129,2,3,130,131);
    this.surface.setAttribute('position',this.vertices); this.surface.setIndex(faces);
    this.edges.setAttribute('position',this.vertices); this.edges.setIndex(edges);
    const mesh = new THREE.Mesh(this.surface,this.fill);
    const border = new THREE.LineSegments(this.edges,this.line);
    mesh.frustumCulled = border.frustumCulled = false;
    mesh.renderOrder = 2; border.renderOrder = 3;
    group.add(mesh,border);
  }
  update(g:Geometry, sign:number, tint:string) {
    this.fill.color.set(tint); this.line.color.set(tint);
    for (let i=0;i<=32;i++) {
      const d = direction(g.bearing+sign*(g.lo+(g.hi-g.lo)*i/32),g.climb);
      this.vertices.setXYZ(i*4,d.x*23,d.y*23,d.z*23);
      d.multiplyScalar(126);
      this.vertices.setXYZ(i*4+1,d.x,d.y,d.z);
      this.vertices.setXYZ(i*4+2,d.x,d.y-6,d.z);
      this.vertices.setXYZ(i*4+3,d.x,d.y+6,d.z);
    }
    this.vertices.needsUpdate = true;
  }
}

export class Notch3D {
  readonly group = new THREE.Group();
  private left = new Sector(this.group);
  private right = new Sector(this.group);
  private shaft = rod(1.8,73,'white');
  private tip = new THREE.Mesh(new THREE.ConeGeometry(6,16,12),this.shaft.material);
  private marker = new THREE.Mesh(new THREE.OctahedronGeometry(6),new THREE.MeshBasicMaterial({...hud,color:'white'}));
  private ray = new THREE.Group();
  private labels:THREE.Sprite[] = [];
  constructor() {
    this.group.name = 'Notch compass';
    this.group.renderOrder = 100;
    this.group.visible = false;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(96,0.72,6,128),
      new THREE.MeshBasicMaterial({...hud,color:0xe3efff,opacity:0.85}));
    ring.rotation.x = Math.PI/2;
    this.group.add(ring,this.shaft,this.tip,this.marker,this.ray);
    for(let i=0;i<24;i++) {
      const d = direction(i*15,0);
      const tick = rod(0.8,i%3 ? 4 : 8,'white');
      tick.position.copy(d).multiplyScalar(i%3 ? 94 : 92);
      tick.quaternion.setFromUnitVectors(up,d);
      this.group.add(tick);
      if (i%6===0) {
        const label = cardinal('NESW'[i/6]);
        label.position.copy(d).multiplyScalar(108);
        this.labels.push(label);
        label.renderOrder = 4;
        this.group.add(label);
      }
    }
    for(let i=24;i<120;i+=9) {
      const dash = rod(0.85,5,'white');
      dash.position.y = i; this.ray.add(dash);
    }
    this.tip.renderOrder = this.shaft.renderOrder = this.marker.renderOrder = 5;
  }

  show(camera:THREE.PerspectiveCamera, height:number, g:Geometry, color:string,
       left:string, right:string, x:number, y:number, z:number) {
    const root = this.group;
    root.position.set(x,y,z);
    const depth = -root.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
    root.visible = depth > camera.near && height > 0;
    if (!root.visible) return;
    // Same angular size on zoom, perspective foreshortening on orbit.
    const size = Math.min(1.25,height/440);
    root.scale.setScalar(size*2*depth/(height*camera.projectionMatrix.elements[5]));
    // Separate near and far labels when their horizontal bearings overlap
    // in projection. Leave the actual ticks on the horizontal plane.
    const eye = camera.position.clone().sub(root.position).normalize();
    const lift = 23*Math.max(0,1-Math.abs(eye.y)/0.48);
    for (const {position:p} of this.labels) {
      p.y = -lift*(p.x*eye.x+p.z*eye.z)/108;
    }
    this.left.update(g,-1,left); this.right.update(g,1,right);
    const travel = direction(g.course,g.climb);
    this.shaft.material.color.set(color);
    this.shaft.position.copy(travel).multiplyScalar(59.5);
    this.tip.position.copy(travel).multiplyScalar(104);
    this.shaft.quaternion.setFromUnitVectors(up,travel);
    this.tip.quaternion.copy(this.shaft.quaternion);
    const threat = direction(g.bearing,g.emitterElevation);
    this.ray.quaternion.setFromUnitVectors(up,threat);
    this.marker.position.copy(threat).multiplyScalar(124);
  }
}
