import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function furnish(room: T.Scene) {
  const ivory = "#fff4dc", wood = "#d69259", oak = "#ffca87", dark = "#263e46";
  const pine = "#127965", red = "#fa5631", blue = "#4c84bd", gold = "#ffb62c";
  const materials = new Map<string,T.MeshStandardMaterial>();
  const shapes = new Map<string, T.BufferGeometry>();
  function piece(color:string,x:number,y:number,z:number,w:number,h:number,d:number,r=.04, round=false) {
    const key=[w,h,d,r,round].join(",");
    if(!shapes.has(key)) shapes.set(key,round?new T.CylinderGeometry(w/2,d/2,h,32):new RoundedBoxGeometry(w,h,d,1,r));
    if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.79}));
    const mesh=new T.Mesh(shapes.get(key), materials.get(color)!);
    mesh.position.set(x,y,z);
    mesh.receiveShadow=mesh.castShadow=true;
    room.add(mesh);
    return mesh;
  }
  function disc(color:string,x:number,y:number,z:number,w:number,h:number,d=w){
    return piece(color,x,y,z,w,h,d,0,true);
  }
  function plant(x:number,y:number,z:number,s:number) {
    disc(ivory,x,y+.27*s,z,.62*s,.54*s,.46*s);
    disc("#654535",x,y+.55*s,z,.54*s,.03*s);
    for(let i=0;i<9;i++){
      const a=i*2.4;
      const leaf=piece(["#13956b","#479b4e","#77bb4c"][i%3],x+.22*s*Math.cos(a),y+s*(.9+i%3*.09),z+.22*s*Math.sin(a),.2*s,(.66+i%3*.14)*s,.12*s,.1);
      leaf.rotation.set(.68*Math.sin(a),0,-.68*Math.cos(a));
    }
  }
  // Two cutaway walls, planked floor and a deep window sill.
  piece("#517873",0,-.18,0,6.4,.4,6.4,.11);
  for(let i=0;i<14;i++) piece([oak,"#f6bd7b","#ffcb91"][i%3],0,.04,-2.86+i*.44,6.19,.13,.439,.02);
  piece("#8ec7bc",-3.07,2,0,.21,4.2,6.36);
  piece("#b3dfcd",0,2,-3.07,6.36,4.2,.22);
  piece("#438a84",-3.07,4.11,0,.24,.09,6.39);
  piece("#438a84",0,4.11,-3.07,6.39,.09,.24);
  piece(ivory,-2.94,.24,0,.09,.28,6.15);
  piece(ivory,0,.24,-2.94,6.15,.28,.09);
  piece("#80d6ff",-2.93,2.57,.42,.08,2.3,3.03);
  for(let i=0;i<10;i++){
    const h=.25+(i*7%5)*.12;
    piece(i%2?"#8ebfdd":"#a5d6e6",-2.87,1.44+h/2,-.93+i*.3,.04,h,.32);
  }
  for(const z of [-.4,1.31]){
    piece("#fffcf3",-2.85,3.1,z,.05,.19,.71,.09);
    piece("#fffcf3",-2.85,3.2,z,.05,.25,.33,.09);
  }
  for(const z of [-1.12,.42,1.96]) piece(ivory,-2.8,2.57,z,.16,2.42,.1);
  for(const y of [1.4,2.56,3.74]) piece(ivory,-2.79,y,.42,.17,.1,3.16);
  piece(oak,-2.71,1.34,.42,.55,.14,3.42);
  plant(-2.62,1.42,1.6,.54);
  // Print above the sofa, with cut-paper mountain shapes.
  piece(wood,1.84,2.8,-2.88,1.68,1.94,.15);
  piece(ivory,1.84,2.8,-2.79,1.55,1.81,.05);
  piece("#ffdd89",1.84,2.8,-2.75,1.29,1.54,.03);
  disc(red,2.07,3.08,-2.71,.58,.045).rotation.x=Math.PI/2;
  for(let i=0;i<2;i++) piece(i?pine:blue,1.57+i*.52,2.46-i*.09,-2.67+i*.05,.69,.69,.04).rotation.z=Math.PI/4;
  piece(oak,-.78,3.12,-2.69,2.74,.11,.58);
  for(let i=0;i<8;i++){
    const h=.45+i%3*.11;
    piece([red,ivory,blue,gold][i%4],-1.9+.16*i,3.18+h/2,-2.65,.15,h,.34,.018);
  }
  plant(.13,3.17,-2.65,.63);
  // Writing desk and monitor.
  for(const x of [-2.36,.51]) for(const z of [-2.48,-1.19]) piece(wood,x,.76,z,.16,1.32,.16);
  piece(oak,-.92,1.43,-1.83,3.28,.19,1.68,.06);
  piece(dark,-.86,1.76,-2.19,.16,.45,.21);
  piece(dark,-.86,1.55,-2.19,.65,.07,.39);
  piece(dark,-.86,2.28,-2.19,1.93,1.16,.14,.08);
  piece("#224060",-.86,2.29,-2.11,1.79,1.02,.04);
  piece("#377f80",-1.53,2.29,-2.08,.36,.99,.03);
  for(let i=0;i<7;i++){
    const length=[.81,.5,.93,.71,.53,.88,.63][i];
    piece([ivory,"#93f4cf","#ffc352"][i%3],-1.21+length/2,2.65-.11*i,-2.08,length,.048,.02);
  }
  piece("#f4e2c4",-.85,1.57,-1.38,1.26,.08,.43);
  for(let row=0;row<3;row++) for(let i=0;i<10;i++)
    piece(i===9?red:ivory,-1.39+.12*i,1.62,-1.51+.123*row,.104,.05,.106,.015);
  piece(ivory,.09,1.59,-1.37,.2,.14,.3,.07);
  disc(gold,.39,1.72,-2.01,.27,.38);
  disc("#613822",.39,1.91,-2.01,.23,.01);
  plant(-2.13,1.53,-2.12,.69);
  disc(dark,-.92,.19,-.43,.83,.09);
  disc(dark,-.92,.53,-.43,.14,.7);
  piece("#326c73",-.92,.89,-.43,1.03,.25,.93,.12);
  piece("#31747a",-.92,1.32,-.02,1.06,1.04,.25,.12).rotation.x=.13;
  // Apricot two-seater and woven rug.
  disc("#e79549",.61,.119,.5,3.8,.026);
  disc("#fff0bf",.61,.14,.5,3.66,.03);
  disc("#efbd79",.61,.16,.5,3.24,.02);
  disc("#ffedc3",.61,.18,.5,3.11,.02);
  piece("#c65a30",2,.41,-1.34,1.65,.53,2.92,.15);
  piece("#f67438",2.67,1.11,-1.34,.46,1.4,2.97,.2);
  for(const z of [-1.94,-.74]) piece("#ff9956",1.84,.79,z,1.31,.41,1.18,.16);
  for(const z of [-2.65,-.03]) piece("#ff7839",2,.86,z,1.73,.98,.37,.15);
  piece(ivory,2.16,1.35,-1.98,.39,.79,.8,.17).rotation.z=-.28;
  piece("#ffcb3c",2.15,1.29,-.88,.36,.72,.7,.17).rotation.x=.32;
  plant(2.53,.11,2.36,1.05);
  // Two tables. Each project label is anchored to its own props.
  disc(wood,1.01,.5,.79,.83,.67,.59);
  disc("#b87139",1.01,.87,.79,1.82,.15);
  disc(oak,1.01,.96,.79,1.81,.06);
  for(let i=0;i<2;i++){
    const x=.64+i*.46;
    piece(ivory,x,1.02,.95,.42,.06,.63).rotation.y=i?-.21:.23;
    piece(i?dark:red,x,1.058,.95,.18,.025,.18).rotation.y=.79;
  }
  for(let i=0;i<3;i++) for(let j=0;j<5-i;j++)
    disc(j%2?ivory:[red,dark,blue][i],.84+i*.29,1.03+j*.066,.37+i*.055,.27,.067);
  for(const x of [-2.28,-.87]) for(const z of [1.15,2.46]) piece(wood,x,.46,z,.16,.76,.16);
  piece(wood,-1.58,.81,1.8,1.93,.26,1.85,.08);
  piece(pine,-1.58,.94,1.8,1.73,.06,1.64);
  for(let i=0;i<7;i++){
    piece(ivory,-2.23+.22*i,1.15,1.35,.21,.36,.15,.025);
    piece(i%2?red:pine,-2.23+.22*i,1.16,1.435,.075,.14,.03);
    piece(ivory,-2.23+.22*i,.999,2.33,.21,.09,.33,.025);
    piece("#2cb193",-2.23+.22*i,1.06,2.33,.21,.07,.33,.025);
  }
  for(let i=0;i<3;i++){
    piece(ivory,-1.87+i*.33,1.04,1.85,.23,.15,.31).rotation.y=.28*i;
    disc(i===1?red:dark,-1.87+i*.33,1.12,1.85,.11,.02);
  }
  plant(-2.45,.1,.33,1.14);
}

export function mount(parent: HTMLDivElement) {
  const canvas=parent.querySelector("canvas")!;
  const pins=parent.querySelectorAll<HTMLElement>(".pin");
  const anchors=[new T.Vector3(-1.58,1.55,1.8),new T.Vector3(1.3,1.75,.91),new T.Vector3(-.86,3.03,-2)];
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  const room=new T.Scene();
  const camera=new T.OrthographicCamera(-5,5,5,-5,.1,80);
  const sun=new T.DirectionalLight(0xffefd5,2.15);
  sun.position.set(4,10,6);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=.022;
  room.add(sun,new T.HemisphereLight(0xfffcf4,0xd0e7ff,1.95));
  furnish(room);
  const floor=new T.Mesh(new T.PlaneGeometry(22,22),new T.ShadowMaterial({opacity:.13}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-.39;
  floor.receiveShadow=true;
  room.add(floor);

  let yaw=.76, target=yaw, frame=0;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  function render(){
    frame=0;
    yaw=reduced||Math.abs(target-yaw)<.001?target:yaw+.2*(target-yaw);
    camera.position.set(16*Math.sin(yaw),12.7,16*Math.cos(yaw));
    camera.lookAt(0,1.92,0);
    camera.updateMatrixWorld();
    const {clientWidth:w,clientHeight:h}=parent;
    const width=Math.max(10,9.35*w/h);
    camera.left=-width/2;
    camera.right=width/2;
    camera.top=width*h/w/2;
    camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    renderer.render(room,camera);
    let lastRight=0;
    anchors.forEach((a,i)=>{
      const p=a.clone().project(camera);
      const offset=pins[i].offsetWidth/2+5;
      const left=Math.max(offset,Math.min(w-offset,(1+p.x)*w/2),i===1?lastRight+offset:0);
      pins[i].style.left=left+"px";
      lastRight=left+offset;
      pins[i].style.top=Math.max(pins[i].offsetHeight+5,(1-p.y)*h/2)+"px";
    });
    if(target!==yaw) frame=requestAnimationFrame(render);
  }
  const draw=()=>{if(!frame) frame=requestAnimationFrame(render)};
  function resize(){
    renderer.setSize(parent.clientWidth,parent.clientHeight,false);
    draw();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(parent);
  resize();
  let start=0,angle=0;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    start=e.clientX;
    angle=yaw;
  };
  const setAngle=(a:number)=>{
    target=T.MathUtils.clamp(a,.35,1.19);
    draw();
  };
  canvas.onpointermove=e=>{
    if(canvas.hasPointerCapture(e.pointerId)) setAngle(angle+(start-e.clientX)*2/parent.clientWidth);
  };
  return {
    rotate(dir:number){
      const atLimit=(target===1.19 && dir===1) || (target===.35 && dir===-1);
      setAngle(atLimit ? .76 : target+dir*.23);
    },
    dispose(){
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.onpointerdown=canvas.onpointermove=null;
      room.traverse(obj=>{
        if(obj instanceof T.Mesh){
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      sun.shadow.dispose();
      renderer.dispose();
    }
  };
}
