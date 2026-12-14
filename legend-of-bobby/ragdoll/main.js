import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as C from 'cannon-es'

const scene=new T.Scene(), camera=new T.PerspectiveCamera(39,1,.03,100)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
scene.background=new T.Color(0x13283e)
scene.fog=new T.FogExp2(0x13283e,.068)
const orbit=new OrbitControls(camera,renderer.domElement)
orbit.enablePan=false
orbit.maxPolarAngle=1.51
orbit.minDistance=2
orbit.maxDistance=14
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
}
onresize=resize
resize()
const sun=new T.DirectionalLight(0xffedd0,2)
sun.position.set(4,9,4)
sun.castShadow=true
sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9})
sun.shadow.normalBias=.018
scene.add(sun,new T.HemisphereLight(0xe2faff,0xffcfac,1.8))
const V=C.Vec3, world=new C.World({gravity:new V(0,-10,0)})
world.solver.iterations=42
world.defaultContactMaterial.friction=.58
function block(x,y,z,w,h,d,color){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  mesh.position.set(x,y,z)
  mesh.receiveShadow=true
  scene.add(mesh)
  world.addBody(new C.Body({position:new V(x,y,z),shape:new C.Box(new V(w/2,h/2,d/2))}))
}
block(0,-2,0,100,1,100,0x244058)
scene.add(new T.GridHelper(60,60,0x426379,0x426379).translateY(-1.49))
for(let i=0;i<5;i++){
  block(i*1.15,-.75-i*.15,0,i?1.15:1.16,1.5-i*.3,3,0x356377)
}
block(-1.57,-.75,0,2,1.5,3,0x356377)
for(let i=0;i<5;i++){
  const edge=new T.Mesh(new T.BoxGeometry(.055,.012,3),new T.MeshBasicMaterial({color:0x66efd1}))
  edge.position.set(.54+i*1.15,-i*.3,0)
  scene.add(edge)
}
// Add bend rings to the sparse trouser mesh. Keep the waist under the shirt.
function fitSkin(mesh){
 if(!mesh.isSkinnedMesh)return
 const id=name=>mesh.skeleton.bones.findIndex(b=>b.name===name)
 const {position:p,skinIndex:i,skinWeight:w}=mesh.geometry.attributes
 if(mesh.material.name==='Warm skin'){
   for(let k=0;k<p.count;k++){
     const y=p.getY(k)
     if(i.getX(k)!==id('torso')||y<1.85||y>2.17||Math.abs(p.getX(k))>.15)continue
     // The two ends of the neck follow the collar and skull respectively.
     const t=y>2 ? 1 : .14
     i.setXYZW(k,id('head'),id('torso'),0,0)
     w.setXYZW(k,t,1-t,0,0)
   }
 }
 if(mesh.material.name!=='Khaki twill')return
 const g=mesh.geometry.index ? mesh.geometry.toNonIndexed():mesh.geometry
 const positions=[],indices=[],weights=[]
 function vertex(v,side){
   const y=v.y
   const thigh=id('thigh_'+side)
   const hip=y>.85
   const mix=hip ? T.MathUtils.smoothstep(y,1.035,1.24) : 1-T.MathUtils.smoothstep(y,.535,.745)
   positions.push(v.x,y,v.z)
   indices.push(thigh,hip?id('hips'):id('shin_'+side),0,0)
   weights.push(1-mix,mix,0,0)
 }
 const pos=g.attributes.position
 for(let k=0;k<pos.count;k+=3){
   const [a,b,c]=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,k+j))
   const side=a.x+b.x+c.x>0?'R':'L'
   const ab=a.clone().lerp(b,.5),bc=b.clone().lerp(c,.5),ca=c.clone().lerp(a,.5)
   for(const v of [a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca])vertex(v,side)
 }
 const pants=new T.BufferGeometry()
 pants.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 pants.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 pants.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 pants.computeVertexNormals()
 mesh.geometry=pants
}

async function start(){
 const {scene:model}=await new GLTFLoader().loadAsync('../characters/bobby/bobby_rig.glb?v=4')
 model.traverse(fitSkin)
 scene.add(model)
 model.updateMatrixWorld()
 const parts=[]
 // Body axes match world axes at bind time. Store each bone's original rotation.
 model.traverse(bone=>{
   if(bone.isMesh){bone.castShadow=true;bone.frustumCulled=false}
   if(!bone.isBone || ['root','grip'].includes(bone.name))return
   const name=bone.name.split('_')[0]
   const [mass,w,h,d,dy,dz,limit]={
     hips:[5,.27,.12,.18,.04,0,0],torso:[10,.29,.29,.19,.3,0,.42],
     head:[4,.32,.43,.29,.5,0,.48],upper:[2,.11,.15,.1,-.12,0,1.5],
     forearm:[1,.09,.105,.09,-.09,0,1.35],hand:[.6,.085,.09,.09,-.08,.03,.55],
     thigh:[4,.13,.24,.13,-.24,0,1.05],shin:[2,.095,.2,.095,-.2,0,1.3],
     foot:[1,.11,.11,.2,-.11,.09,.48]
   }[name]
   const p=bone.getWorldPosition(new T.Vector3())
   const offset=new V(name==='upper'?Math.sign(p.x)*.085:0,dy,dz)
   const home=new V(p.x,p.y,p.z).vadd(offset)
   const body=new C.Body({collisionFilterGroup:2,mass,position:home,shape:new C.Box(new V(w,h,d)),angularDamping:.75})
   world.addBody(body)
   const parent=parts.find(a=>a.bone===bone.parent)
   if(parent){
     const anchors={
       pivotA:new V(p.x,p.y,p.z).vsub(parent.home),pivotB:offset.negate(),
       collideConnected:false
     }
     // Bobby faces +Z. Positive local X folds the lower leg behind him.
     // The bind pose already has about 11 degrees of knee flexion.
     const range={shin:[-4,118],forearm:[-123,4],foot:[-30,18]}[name]
     if(range){
       const x=new V(1,0,0)
       const hinge=new C.HingeConstraint(parent.body,body,{...anchors,axisA:x,axisB:x})
       const [lo,hi]=range.map(T.MathUtils.degToRad)
       const mid=(lo+hi)/2
       const reference=new V(0,Math.cos(mid),Math.sin(mid))
       const stop=new C.RotationalEquation(parent.body,body)
       stop.maxAngle=(hi-lo)/2
       stop.maxForce=0 // unilateral stop, free motion within the arc
       stop.setSpookParams(1e7,3,1/120)
       hinge.equations.push(stop)
       const update=hinge.update.bind(hinge)
       hinge.update=()=>{
         update()
         parent.body.vectorToWorldFrame(reference,stop.axisA)
         body.vectorToWorldFrame(V.UNIT_Y,stop.axisB)
       }
       world.addConstraint(hinge)
     }else{
       // Bias the hip cone forward so the thigh can't swing far behind the pelvis.
       const hip=name==='thigh'
       const axis=new V(0,1,0)
       world.addConstraint(new C.ConeTwistConstraint(parent.body,body,{
         ...anchors,axisA:hip?new V(0,Math.cos(.57),-Math.sin(.57)):axis,
         axisB:axis,angle:hip ? .91:limit,twistAngle:hip ? .49:limit*.52
       }))
     }
   }
   parts.push({bone,body,home,offset,bind:bone.getWorldQuaternion(new T.Quaternion())})
 })
 function pose(){
   for(const {body,bone,offset,bind} of parts){
     const origin=body.position.vsub(body.quaternion.vmult(offset))
     // Keep child joints at their bind distance even during hard impacts.
     if(bone.name==="hips")bone.parent.worldToLocal(bone.position.copy(origin))
     bone.parent.getWorldQuaternion(bone.quaternion).invert().multiply(new T.Quaternion().copy(body.quaternion)).multiply(bind)
     bone.updateMatrixWorld()
   }
 }
 let running=false
 const canvas=renderer.domElement
 const ray=new T.Raycaster()
 const plane=new T.Plane()
 const point=new T.Vector3()
 const handle=new C.Body({type:C.Body.KINEMATIC,collisionFilterMask:0})
 world.addBody(handle)
 let grab=null
 function aim(e){
   const rect=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera)
 }
 function release(e){
   if(!grab || (e?.pointerId!=null && e.pointerId!==grab.id))return
   world.removeConstraint(grab.joint)
   grab=null
   orbit.enabled=true
   canvas.style.cursor='grab'
 }
 canvas.addEventListener('pointerdown',e=>{
   if(grab||!e.isPrimary||e.button!==0)return
   aim(e)
   const hit=new C.RaycastResult()
   const from=new V().copy(ray.ray.origin)
   const to=new V().copy(ray.ray.at(50,point))
   if(!world.raycastClosest(from,to,{collisionFilterMask:2},hit))return
   const body=hit.body
   handle.position.copy(hit.hitPointWorld)
   plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new T.Vector3()),point.copy(handle.position))
   const joint=new C.PointToPointConstraint(body,body.pointToLocalFrame(handle.position),handle,new V(),1400)
   world.addConstraint(joint)
   grab={id:e.pointerId,joint}
   orbit.enabled=false
   canvas.setPointerCapture(e.pointerId)
   canvas.style.cursor='grabbing'
   running=true
 },true)
 canvas.addEventListener('pointermove',e=>{
   if(grab?.id!==e.pointerId)return
   aim(e)
   if(ray.ray.intersectPlane(plane,point))handle.position.copy(point)
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release)
 window.addEventListener('blur',release)
 function reset(initial=false){
   release()
   const view=camera.position.clone().sub(orbit.target)

   running=false
   for(const {body,home} of parts){
     body.position.copy(home)
     body.quaternion.set(0,0,0,1)
     body.velocity.setZero()
     body.angularVelocity.setZero()
     body.aabbNeedsUpdate=true
   }
   pose()
   orbit.target.set(0,1.32,0)
   if(initial)camera.position.set(1.65,2.32,Math.max(innerHeight<550?8:6.6,3/camera.aspect))
   else camera.position.copy(orbit.target).add(view)
   orbit.update()
 }
 function act(i){
   release()
   if(i===2)return reset()
   if(i===0)reset()
   running=true
   for(const {body} of parts)body.velocity.set(i?3.5:.35,i?5:0,i?Math.random()-.5:.45)
   parts[1].body.angularVelocity.set(1,0,i?-10:0)
   for(const {body,bone} of parts){
     if(bone.name.startsWith("thigh"))body.angularVelocity.x=-1.3
     if(bone.name.startsWith("shin"))body.angularVelocity.x=1.3
   }
 }
 document.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>act(i))
 onkeydown=e=>{
   const i=['KeyR','KeyF','Escape'].indexOf(e.code)
   if(i>=0&&!e.repeat)act(i)
 }
 reset(true)
 let last=performance.now()
 renderer.setAnimationLoop(now=>{
   if(running){
     world.step(1/120,Math.min(.06,(now-last)/1000),8)
     pose()
     const delta=new T.Vector3().copy(parts[1].body.position).sub(orbit.target).multiplyScalar(grab ? 0 : .35)
     camera.position.add(delta)
     orbit.target.add(delta)
     orbit.update()
     if(parts[0].body.position.y < -4)reset()
   }
   last=now
   renderer.render(scene,camera)
 })
}
start()
