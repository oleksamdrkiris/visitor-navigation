import * as THREE from './vendor/three.module.js';

const host=document.querySelector('#greenhouse-scene');
if(host){
 try{createScene(host);}catch(error){host.dataset.sceneState='unavailable';console.warn('Decorative 3D scene unavailable',error);}
}
function createScene(host){
 const scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
 renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const camera=new THREE.OrthographicCamera(-7.3,7.3,5.1,-5.1,.1,80);
 const root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight(0xfffcf2,0xa7b9a2,1.9));
 const sunlight=new THREE.DirectionalLight(0xfff0cf,2.3);sunlight.position.set(-5,9,7);sunlight.castShadow=true;
 sunlight.shadow.mapSize.set(1024,1024);Object.assign(sunlight.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:1,far:28});sunlight.shadow.bias=-.001;sunlight.shadow.normalBias=.035;scene.add(sunlight);
 const rim=new THREE.DirectionalLight(0xe4f0ff,1.4);rim.position.set(6,5,-6);scene.add(rim);

 const base=new THREE.Mesh(new THREE.BoxGeometry(10.3,.16,7.7),new THREE.MeshStandardMaterial({color:0xe6ecdc,roughness:.9}));base.position.y=-.12;base.receiveShadow=true;root.add(base);
 const greenhouse=new THREE.Group();greenhouse.position.z=-.45;root.add(greenhouse);
 const metal=new THREE.LineBasicMaterial({color:0x4d6e5d,transparent:true,opacity:.85});
 const glass=new THREE.MeshPhysicalMaterial({color:0xd9eee5,transparent:true,opacity:.22,roughness:.13,metalness:.18,side:THREE.DoubleSide,depthWrite:false});
 const lines=[];
 const line=(a,b)=>lines.push(...a,...b);
 const width=9.6,depth=6,bays=8,bay=width/bays,eave=1.64,ridge=2.1;
 const left=-width/2,front=depth/2,back=-depth/2;
 function pane(vertices){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex([0,1,2,0,2,3]);geometry.computeVertexNormals();greenhouse.add(new THREE.Mesh(geometry,glass));}
 // Connected Venlo-style roof bays, not separate domestic greenhouses.
 for(let i=0;i<bays;i++){
  const x=left+i*bay,mid=x+bay/2,next=x+bay;
  pane([x,eave,back,mid,ridge,back,mid,ridge,front,x,eave,front]);
  pane([mid,ridge,back,next,eave,back,next,eave,front,mid,ridge,front]);
  line([mid,ridge,back],[mid,ridge,front]);line([x,eave,back],[x,eave,front]);
  for(let z=back;z<=front+.01;z+=.75){line([x,eave,z],[mid,ridge,z]);line([mid,ridge,z],[next,eave,z]);}
  for(const z of [back,front]){line([x,0,z],[x,eave,z]);line([x,eave,z],[mid,ridge,z]);line([mid,ridge,z],[next,eave,z]);line([x,0,z],[next,0,z]);line([x,.83,z],[next,.83,z]);}
 }
 line([width/2,eave,back],[width/2,eave,front]);
 for(const x of [left,width/2]){
  pane([x,0,back,x,eave,back,x,eave,front,x,0,front]);
  for(let z=back;z<=front+.01;z+=.75){line([x,0,z],[x,eave,z]);}
  line([x,.83,back],[x,.83,front]);
 }
 pane([left,0,front,width/2,0,front,width/2,eave,front,left,eave,front]);
 pane([left,0,back,width/2,0,back,width/2,eave,back,left,eave,back]);
 const frameGeometry=new THREE.BufferGeometry();frameGeometry.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));greenhouse.add(new THREE.LineSegments(frameGeometry,metal));
 // Long crop rows visible through the glazed industrial building.
 const leafMaterial=new THREE.MeshStandardMaterial({color:0x447744,roughness:.8});
 const stemMaterial=new THREE.MeshStandardMaterial({color:0x4d7041,roughness:.8});
 const fruitMaterial=new THREE.MeshStandardMaterial({color:0xd93722,roughness:.32,metalness:.02});
 const stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.022,1,5),stemMaterial,64);
 const leaves=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),leafMaterial,256);
 const fruits=new THREE.InstancedMesh(new THREE.SphereGeometry(.085,9,7),fruitMaterial,128);
 const transform=new THREE.Object3D();let si=0,li=0,fi=0;
 for(let row=0;row<8;row++)for(let plant=0;plant<8;plant++){
  const x=left+(row+.5)*bay,z=back+.4+plant*.74;
  transform.position.set(x,.69,z);transform.rotation.set(0,0,0);transform.scale.set(1,1.28,1);transform.updateMatrix();stems.setMatrixAt(si++,transform.matrix);
  for(let branch=0;branch<4;branch++){
   transform.position.set(x+(branch%2?-.12:.12),.4+branch*.23,z);transform.rotation.set(.35,branch*1.4,branch%2?.45:-.45);transform.scale.set(.23,.055,.1);transform.updateMatrix();leaves.setMatrixAt(li++,transform.matrix);
  }
  for(let fruit=0;fruit<2;fruit++){transform.position.set(x+(fruit?-.08:.1),.47+fruit*.25,z+.1);transform.rotation.set(0,0,0);transform.scale.set(1,1,1);transform.updateMatrix();fruits.setMatrixAt(fi++,transform.matrix);}
 }
 for(const mesh of [stems,leaves,fruits]){mesh.instanceMatrix.needsUpdate=true;greenhouse.add(mesh);}

 const tomatoGeometry=new THREE.SphereGeometry(.67,40,28);
 const positions=tomatoGeometry.attributes.position;
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),angle=Math.atan2(z,x);
  const lobes=1+.025*Math.cos(angle*5)*(1-Math.abs(y)/.67);
  positions.setXYZ(i,x*lobes,y*.88,z*lobes);
 }
 tomatoGeometry.computeVertexNormals();
 const calyxShape=new THREE.Shape();
 for(let i=0;i<10;i++){const angle=i*Math.PI/5,r=i%2?.095:.33,x=Math.cos(angle)*r,y=Math.sin(angle)*r;if(i===0)calyxShape.moveTo(x,y);else calyxShape.lineTo(x,y);}calyxShape.closePath();
 const calyxGeometry=new THREE.ExtrudeGeometry(calyxShape,{depth:.025,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2,steps:1});
 const foreground=new THREE.Group();root.add(foreground);
 const tomatoes=[];
 for(const [x,z,size,rotation]of [[-2.7,3.5,1.35,.2],[-1.2,3.8,1.05,-.3],[.05,3.55,.72,.4]]){
  const tomato=new THREE.Group();tomato.position.set(x,.62*size,z);tomato.scale.setScalar(size);tomato.rotation.y=rotation;
  const fruit=new THREE.Mesh(tomatoGeometry,new THREE.MeshPhysicalMaterial({color:0xe33c24,roughness:.29,metalness:0,clearcoat:.4,clearcoatRoughness:.35}));fruit.castShadow=true;tomato.add(fruit);
  const calyx=new THREE.Mesh(calyxGeometry,stemMaterial);calyx.rotation.x=-Math.PI/2;calyx.position.y=.57;tomato.add(calyx);
  const stalkCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.59,0),new THREE.Vector3(.05,.77,.02),new THREE.Vector3(.17,.82,.07)]);
  tomato.add(new THREE.Mesh(new THREE.TubeGeometry(stalkCurve,10,.025,5,false),stemMaterial));
  foreground.add(tomato);tomatoes.push(tomato);
 }
 const vineCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-3.5,.4,3.3),new THREE.Vector3(-3.1,1.6,3.3),new THREE.Vector3(-2.2,1.9,3.5),new THREE.Vector3(-1.5,1.6,3.7)]);
 foreground.add(new THREE.Mesh(new THREE.TubeGeometry(vineCurve,24,.035,6,false),stemMaterial));
 const swayingLeaves=[];
 for(const [x,y,z,rotation]of [[-3.5,1.3,3.25,.4],[-3.2,1.8,3.3,-.4],[-2.35,1.94,3.4,.6]]){
  const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,18,10),leafMaterial);leaf.position.set(x,y,z);leaf.scale.set(.48,.035,.23);leaf.rotation.set(.2,rotation,.35);foreground.add(leaf);swayingLeaves.push({leaf,rotation});
 }
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.215;floor.receiveShadow=true;scene.add(floor);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let visible=true,frames=0,last=0,elapsed=0,dirty=true;
 const resize=()=>{const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height,false);const aspect=width/height,halfHeight=4.8;camera.left=-halfHeight*aspect;camera.right=halfHeight*aspect;camera.top=halfHeight;camera.bottom=-halfHeight;camera.updateProjectionMatrix();dirty=true;};
 new ResizeObserver(resize).observe(host);resize();
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;});observer.observe(host);
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();host.dataset.sceneState='paused';});
 renderer.setAnimationLoop(time=>{
  const dt=last?Math.min((time-last)/1000,.05):0;last=time;
  if(document.hidden||!visible)return;
  if(!reduced.matches)elapsed+=dt;
  if(reduced.matches&&frames>0&&!dirty)return;
  const angle=.62+Math.sin(elapsed*.22)*.16;
  camera.position.set(Math.sin(angle)*13,7.7+Math.sin(elapsed*.3)*.12,Math.cos(angle)*13);camera.lookAt(0,.65,.2);
  tomatoes.forEach((tomato,index)=>{tomato.rotation.y=elapsed*.13+index*.5;tomato.position.y=.62*tomato.scale.y+Math.sin(elapsed*.8+index)*.018;});
  swayingLeaves.forEach(({leaf,rotation},index)=>{leaf.rotation.z=.35+Math.sin(elapsed*1.3+index)*.06;leaf.rotation.y=rotation+Math.sin(elapsed*.8+index)*.07;});
  sunlight.position.x=-5+Math.sin(elapsed*.18)*1.5;
  renderer.render(scene,camera);frames++;dirty=false;
  host.dataset.sceneState='running';if(frames%20===0)host.dataset.frame=String(frames);
 });
 window.addEventListener('pagehide',event=>{if(event.persisted)return;renderer.setAnimationLoop(null);observer.disconnect();renderer.dispose();},{once:true});
}
