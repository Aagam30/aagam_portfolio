import * as THREE from 'three';

const ROOM_WIDTH = 15;
const WALL_Z = -4.8;
const palette = {wall:0x34382f, trim:0x171c17, floor:0x4c4e43, accent:0xc9fa72, bronze:0xa5a58c};

export function createMuseum(canvas: HTMLCanvasElement) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111710);
  scene.fog = new THREE.Fog(0x111710, 32, 76);
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  const camera = new THREE.PerspectiveCamera(44, 1, .1, 100);
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  const textures = new Set<THREE.Texture>();
  const exhibitMeshes: THREE.Mesh[] = [];
  const loader = new THREE.TextureLoader();

  function material(color: number, metalness = 0, roughness = .8) {
    const mat = new THREE.MeshStandardMaterial({color, metalness, roughness});
    materials.add(mat);
    return mat;
  }
  const wall = material(palette.wall);
  const trim = material(palette.trim, .28, .6);
  const bronze = material(palette.bronze, .6, .35);
  const glow = new THREE.MeshBasicMaterial({color:palette.accent});
  materials.add(glow);

  function mesh(geometry: THREE.BufferGeometry, mat: THREE.Material, x:number,y:number,z:number) {
    geometries.add(geometry);
    const object = new THREE.Mesh(geometry,mat);
    object.position.set(x,y,z);
    scene.add(object);
    return object;
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material){
    return mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  }
  function floorTexture(){
    const tile = document.createElement('canvas'); tile.width=512;tile.height=512;
    const ctx=tile.getContext('2d')!;
    ctx.fillStyle='#555b50'; ctx.fillRect(0,0,512,512);
    let seed=5213;
    for(let i=0;i<12000;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const x=seed%512;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      ctx.fillStyle=i%2?'#ffffff0b':'#00000012';ctx.fillRect(x,seed%512,1+(seed%3),1);
    }
    ctx.strokeStyle='#2f352d';ctx.lineWidth=3;ctx.strokeRect(0,0,512,512);
    const texture=new THREE.CanvasTexture(tile);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(25,12);
    textures.add(texture);return texture;
  }

  const floorMaterial = new THREE.MeshStandardMaterial({map:floorTexture(),roughness:.56,metalness:.08});
  materials.add(floorMaterial);
  box(15,-.11,0,52,.2,24,floorMaterial);
  box(15,2.95,WALL_Z,52,5.9,.24,wall);
  box(15,5.9,0,52,.22,23,trim);
  box(15,.12,WALL_Z+.20,52,.24,.32,trim);
  box(15,5.56,WALL_Z+.16,52,.12,.24,bronze);
  box(15,5.43,WALL_Z+.18,52,.027,.25,glow);
  box(15,.025,3.6,51,.032,.033,glow);
  box(15,.026,4.0,51,.032,.028,bronze);
  scene.add(new THREE.HemisphereLight(0xe4f0d8,0x282925,2.15));
  const sunlight = new THREE.DirectionalLight(0xfff0cb,1.4);
  sunlight.position.set(6,8,10);scene.add(sunlight);

  function plate(text: string, detail:string, x:number, y:number, width:number){
    const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=256;
    const c=sheet.getContext('2d')!;
    c.fillStyle='#10150f';c.fillRect(0,0,1024,256);
    c.fillStyle='#c9fa72';c.fillRect(0,0,12,256);
    c.font='bold 72px Arial';c.fillStyle='#fcf9eb';c.fillText(text,45,105,930);
    c.font='36px monospace';c.fillStyle='#c9fa72';c.fillText(detail,48,180,930);
    const texture=new THREE.CanvasTexture(sheet);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);
    const mat=new THREE.MeshBasicMaterial({map:texture});materials.add(mat);
    return mesh(new THREE.PlaneGeometry(width,width/4),mat,x,y,WALL_Z+.3);
  }

  function frame(x:number,y:number,w:number,h:number,image:string,title:string,detail:string,href:string){
    box(x,y,WALL_Z+.22,w+.24,h+.24,.20,trim);
    box(x,y,WALL_Z+.35,w+.13,h+.13,.07,bronze);
    const mat=new THREE.MeshBasicMaterial({color:0xffffff});
    materials.add(mat);
    const surface=mesh(new THREE.PlaneGeometry(w,h),mat,x,y,WALL_Z+.395);
    surface.userData.href=href;exhibitMeshes.push(surface);
    loader.load(image,texture=>{
      texture.colorSpace=THREE.SRGBColorSpace;
      texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
      // Keep the complete artwork visible inside each exhibit frame.
      const imageRatio=texture.image.width/texture.image.height;
      const panelRatio=w/h;
      if(imageRatio>panelRatio){surface.scale.y=panelRatio/imageRatio;}
      else{surface.scale.x=imageRatio/panelRatio;}
      textures.add(texture);
      mat.map=texture;mat.needsUpdate=true;
    });
    plate(title,detail,x,y-h/2-.39,w);
    box(x,y+h/2+.28,WALL_Z+.52,w*.8,.044,.17,glow);
    const spotlight=new THREE.SpotLight(0xf6ffda,24,10,Math.PI/5,.75,1.7);
    spotlight.position.set(x,5.4,-1.9);
    spotlight.target.position.set(x,y,WALL_Z);
    scene.add(spotlight,spotlight.target);
  }

  for(let room=0;room<3;room++){
    const x=room*ROOM_WIDTH;
    for(const offset of [-7.45,7.45]){
      box(x+offset,2.9,WALL_Z+.65,.42,5.8,1.15,trim);
      box(x+offset,2.7,WALL_Z+1.22,.055,4.8,.035,glow);
    }
    box(x,5.68,2.2,13.4,.12,.65,bronze);
    box(x,5.59,2.2,12.7,.08,.19,glow);
    for(let j=-1;j<=1;j++){
      box(x+j*4.2,.01,-.3,2.1,.02,2.1,trim);
    }
  }
  frame(3.3,3.03,3.45,4.12,'/aagam-studio.webp','AAGAM JAIN','Data & AI engineering','#about');
  frame(-3.0,3.0,4.55,2.65,'/museum/data-city.jpg','DATA CITY','Interactive project map','#data-city');
  frame(10.5,3.12,3.85,2.7,'/recallgraph-dashboard.png','RECALLGRAPH','10,008 synthetic orders','#case-recall');
  frame(15,3.12,3.85,2.7,'/museum/contract.png','CONTRACTHUB','Enterprise automation','#case-contract');
  frame(19.5,3.12,3.85,2.7,'/museum/retail.png','RETAIL INTELLIGENCE','1.46M transaction lines','#featured-retail');
  frame(27.0,3.15,4.7,3.3,'/museum/ibm-data.jpg','IBM SKILLSBUILD','Data Fundamentals','#credentials');
  frame(32.6,3.15,4.7,3.3,'/museum/nvidia.png','NVIDIA','AI on Jetson Nano','#credentials');

  // A kinetic data sculpture on a low stone pedestal in the entrance hall.
  box(-.15,.22,1.6,2.2,.44,2.2,trim);
  box(-.15,.47,1.6,1.8,.04,1.8,bronze);
  const sculpture = new THREE.Group();
  sculpture.position.set(-.15,1.65,1.6);
  const coreMat=new THREE.MeshStandardMaterial({color:0x9ddf54,metalness:.48,roughness:.24,emissive:0x435916,emissiveIntensity:.55});
  materials.add(coreMat);
  const coreGeo=new THREE.IcosahedronGeometry(.66,1);geometries.add(coreGeo);
  sculpture.add(new THREE.Mesh(coreGeo,coreMat));
  const ringMat=new THREE.MeshBasicMaterial({color:palette.accent});
  materials.add(ringMat);
  for(let i=0;i<3;i++){
    const ringGeo=new THREE.TorusGeometry(.99+i*.19,.012,8,80);geometries.add(ringGeo);
    const ring=new THREE.Mesh(ringGeo,ringMat);
    ring.rotation.set(.55+i*.8,i*.6,i*.24);
    sculpture.add(ring);
  }
  scene.add(sculpture);
  let width=1,height=1,compact=false;
  let roomPosition=0,initialized=false;
  const aim=new THREE.Vector3();
  const raycaster=new THREE.Raycaster();
  const pointer=new THREE.Vector2();
  function resize(w:number,h:number){
    width=w;height=h;compact=w/h<1.08;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,compact?1.4:1.7));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.fov=44;camera.updateProjectionMatrix();
  }
  function render(progress:number,seconds:number,parallax:{x:number,y:number},reduced:boolean){
    const location=progress*ROOM_WIDTH;
    roomPosition=(!initialized||reduced)?location:THREE.MathUtils.lerp(roomPosition,location,.09);
    initialized=true;
    const entrance=reduced?1:Math.min(1,seconds/2.1);
    const eased=1-Math.pow(1-entrance,3);
    const swing=reduced?0:Math.sin(progress*Math.PI)*.7;
    const depth=compact?8.4:10.3;
    camera.position.set(roomPosition+(compact?1.5:-1.65)+parallax.x*.38,2.65+parallax.y*.18,depth+(1-eased)*7+swing);
    aim.set(roomPosition+(compact?3.0:1.0),compact?1.85:2.66,-4.0);
    camera.lookAt(aim);
    sculpture.rotation.y=reduced?.55:seconds*.30;
    sculpture.rotation.x=.1+Math.sin(reduced?0:seconds*.65)*.09;
    renderer.render(scene,camera);
  }
  function hit(clientX:number,clientY:number){
    const rect=canvas.getBoundingClientRect();
    pointer.set((clientX-rect.left)/width*2-1,-(clientY-rect.top)/height*2+1);
    raycaster.setFromCamera(pointer,camera);
    return raycaster.intersectObjects(exhibitMeshes,false)[0]?.object.userData.href as string|undefined;
  }
  function dispose(){
    for(const geometry of geometries)geometry.dispose();
    for(const mat of materials)mat.dispose();
    for(const texture of textures)texture.dispose();
    renderer.dispose();
  }
  return {resize,render,hit,dispose};
}
