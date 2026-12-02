/* Synthetic geometry for the portfolio's interactive illustrations. */
(() => {
  'use strict';
  const canvas = document.getElementById('scene');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const palette = ['#235c60','#287779','#359397','#5dc5bb','#99e3cb','#ffe0a1','#f7b563','#d5f4d8'];
  let seed = 9117;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const sets = {perception:[], retrieval:[], privacy:[]};
  let writing = sets.perception;
  function point(x,y,z,shade=2,size=0.65) {
    writing.push([x,y,z,shade,size]);
  }
  function line(a,b,shade=3,step=0.34,size=0.82) {
    const count = Math.max(1, Math.ceil(Math.hypot(...a.map((v,i)=>b[i]-v))/step));
    for(let i=0;i<=count;i++) {
      const t = i/count;
      point(...a.map((v,k)=>v+(b[k]-v)*t),shade,size);
    }
  }
  function box(x,y,z,w,d,h,shade=3) {
    for(const level of [z,z+h]) {
      line([x,y,level],[x+w,y,level],shade);
      line([x,y+d,level],[x+w,y+d,level],shade);
      line([x,y,level],[x,y+d,level],shade);
      line([x+w,y,level],[x+w,y+d,level],shade);
    }
    for(const X of [x,x+w]) for(const Y of [y,y+d]) line([X,Y,z],[X,Y,z+h],shade);
  }
  function building(x,y,w,d,h) {
    box(x,y,0,w,d,h,3);
    box(x+0.45,y+0.45,h,w-0.9,d-0.9,0.42,2);
    for(let i=0;i<(w+d)*h*2;i++) {
      const f=random(), z=random()*h, shade=random()<0.78?0:2;
      if(f<0.25) point(x,y+random()*d,z,shade);
      else if(f<0.5) point(x+w,y+random()*d,z,shade);
      else point(x+random()*w,f<0.75?y:y+d,z,shade);
    }
    for(let z=2;z<h-1;z+=2.7) {
      for(let X=x+1;X<x+w-1;X+=1.7) {
        line([X,y,z],[X+0.62,y,z],random()<0.18?5:2,0.2);
        line([X,y+d,z],[X+0.62,y+d,z],2,0.2);
      }
      for(let Y=y+1;Y<y+d-1;Y+=1.7) {
        line([x+w,Y,z],[x+w,Y+0.68,z],3,0.22);
        line([x,Y,z],[x,Y+0.68,z],2,0.22);
      }
    }
    box(x+w*0.25,y+d*0.35,h+0.3,w*0.27,d*0.24,0.9,2);
  }
  for(let i=0;i<5600;i++) {
    const x=(random()-0.5)*74, y=(random()-0.5)*65;
    if(Math.abs(x)<7 || Math.abs(y)<7) point(x,y,0,random()<0.83?0:1,0.58);
  }
  for(const sign of [-1,1]) {
    for(const [a,b] of [[-36,-6.6],[6.6,36]]) {
      line([a,sign*6.6,0],[b,sign*6.6,0],3);
      line([sign*6.6,a,0],[sign*6.6,b,0],3);
    }
    for(let v=12;v<33;v+=4) {
      line([v*sign,0.13,0.03],[(v+2)*sign,0.13,0.03],5,0.3);
      line([0.13,v*sign,0.03],[0.13,(v+2)*sign,0.03],5,0.3);
    }
    for(let k=-5.2;k<=5.2;k+=1.25) {
      for(let j=0;j<3;j++) {
        line([k+j*0.18,sign*8,0.04],[k+j*0.18,sign*10,0.04],4,0.23);
        line([sign*8,k+j*0.18,0.04],[sign*10,k+j*0.18,0.04],4,0.23);
      }
    }
  }
  [[-31,-24,10,13,14],[-19,-23,8,12,8],[-22,13,10,11,10],[13,-25,11,11,17],[26,-22,7,12,9],[13,15,8,11,5]].forEach(b=>building(...b));
  function tree(x,y,h) {
    line([x,y,0],[x,y,h],3,0.22);
    for(let i=0;i<440;i++) {
      const a=random()*Math.PI*2, u=random()*2-1;
      const r=(1.8+random()*0.7)*Math.sqrt(1-u*u);
      point(x+Math.cos(a)*r,y+Math.sin(a)*r,h+u*2.8,random()<0.23?4:2,0.72);
    }
  }
  [[-8,-13,5],[-8,-23,5],[9,-19,5],[11,8,4.6],[22,9,5],[-15,8,5],[-25,8,4.5],[8,24,5]].forEach(t=>tree(...t));
  function car(x,y,turn,shade) {
    const transform=(u,v,z)=> turn?[x+v,y+u,z]:[x+u,y+v,z];
    const layers=[[-2.1,2.1,0.9,0.35],[-2.15,2.13,1,0.92],[-1.05,1.16,0.82,1.12],[-0.74,0.79,0.68,1.7]];
    let prev;
    for (const [lo,hi,half,z] of layers) {
      const corners=[[lo,-half],[hi,-half],[hi,half],[lo,half]].map(([u,v])=>transform(u,v,z));
      corners.forEach((p,i)=>{line(p,corners[(i+1)%4],shade,0.14);if(prev) line(p,prev[i],shade,0.16);});
      prev=corners;
    }
    for(let n=0;n<110;n++) point(...transform(-0.72+random()*1.48,(random()-0.5)*1.26,1.72),shade);
  }
  [[-16,3,false,4],[20,-3,false,6],[3,14,true,4],[-3,-19,true,5],[-3,-27,true,3],[3,25,true,3]].forEach(c=>car(...c));
  writing=sets.retrieval;
  for(let i=0;i<5;i++) {
    const x=-24+i*1.2, y=-6+i*0.7, z=i*0.8;
    box(x,y,z,16,13,0.25,3);
    for(let j=0;j<7;j++) line([x+2,y+1.5+j*1.4,z+0.35],[x+5+random()*9,y+1.5+j*1.4,z+0.35],j===3?6:2,0.23);
  }
  for(let i=0;i<4;i++) {
    const y=-9+i*5;
    line([-4,0,4],[7,y,5],i===2?6:2);
    box(7,y,5,4,2.7,0.5,i===2?6:3);
    line([11,y,5.3],[18,0,7],i===2?5:2);
  }
  box(18,-3,7,7,6,0.5,4);
  writing=sets.privacy;
  for(const [x,y] of [[-16,-12],[16,-12],[-16,12],[16,12]]) {
    building(x-3.5,y-3,7,6,5.5);
    line([x,y,5.6],[0,0,9],4,0.63);
    line([x-1.2,y,5.8],[x+1.2,y,5.8],5,0.16,1.3);
    line([x,y-1.2,5.8],[x,y+1.2,5.8],5,0.16,1.3);
  }
  box(-2.5,-2.5,7,5,5,5,6);
  let mode='perception', angle=-0.67, width=1,height=1, drag=null;
  const titles={perception:'Illustrative LiDAR street intersection',retrieval:'Document retrieval and reranking diagram',privacy:'Encrypted updates from four simulated hospitals'};
  function render() {
    const density=Math.min(window.devicePixelRatio||1,2);
    ctx.setTransform(density,0,0,density,0,0);
    ctx.clearRect(0,0,width,height);
    const scale=mode==='perception'?Math.min(width/76,height/50):Math.min(width/57,height/34);
    const co=Math.cos(angle), si=Math.sin(angle);
    const cx=width*0.5,cy=height*(mode==='perception'?0.6:0.58);
    const pixels=[[],[],[],[],[],[],[],[]];
    for(const [x,y,z,c,r] of sets[mode]) {
      const px=cx+(x*co-y*si)*scale, py=cy+((x*si+y*co)*0.52-z*0.86)*scale;
      if(px<-2 || py<-2 || px>width+2 || py>height+2) continue;
      pixels[c].push(px,py,Math.max(0.58,Math.min(r*scale/4,1.7)));
    }
    pixels.forEach((items,i)=>{
      ctx.fillStyle=palette[i]; ctx.beginPath();
      for(let j=0;j<items.length;j+=3) ctx.rect(items[j],items[j+1],items[j+2],items[j+2]);
      ctx.fill();
    });
  }
  function resize() {
    const bounds=canvas.getBoundingClientRect();
    width=Math.max(1,bounds.width);height=Math.max(1,bounds.height);
    const density=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);
    render();
  }
  window.setScene=(name)=>{
    const key=String(name).toLowerCase();
    if(!sets[key]) return;
    mode=key;angle=mode==='retrieval'?0.15:-0.67;
    canvas.setAttribute('aria-label',titles[mode]+'. Use left and right arrow keys to rotate.');
    render();
  };
  canvas.tabIndex=0;canvas.style.touchAction='pan-y';canvas.style.cursor='grab';
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();angle+=e.key==='ArrowLeft'?-0.12:0.12;render();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,angle};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag && drag.id===e.pointerId){angle=drag.angle+(e.clientX-drag.x)*0.007;render();}
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.style.cursor='grab';});
  new ResizeObserver(resize).observe(canvas);
  window.setScene(mode);
  resize();
})();
