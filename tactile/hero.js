(()=>{
const [catalog,packed]=window.FINGER,$=id=>document.getElementById(id),scene=$('model'),ctx=scene.getContext('2d'),buf=document.createElement('canvas'),raster=buf.getContext('2d'),RAD=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shift={board:[0,10,0],j08:[0,10,0],j24:[0,10,0],cord:[0,10,0],t8:[0,-16,0],t24:[0,-4,0],press:[0,-10,0],bumps:[0,-19,0]};

const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
const parts=catalog.map(([name,g,color,offset,count,n],id)=>{
 const code=name,group=g;
 const v=new Float32Array(bytes.buffer,offset,3*count), f=new Uint16Array(bytes.buffer,offset+12*count,n);
 const normals=new Float32Array(n), lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<v.length;i++){lo[i%3]=Math.min(lo[i%3],v[i]);hi[i%3]=Math.max(hi[i%3],v[i])}
 for(let i=0;i<n;i+=3){
  const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3;
  const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2], X=v[c]-v[a],Y=v[c+1]-v[a+1],Z=v[c+2]-v[a+2];
  const u=y*Z-z*Y,w=z*X-x*Z,t=x*Y-y*X,len=Math.hypot(u,w,t)||1;
  normals.set([u/len,w/len,t/len],i);
 }
 const title=name;
 return {id,name,code,group,title,color:color.match(/../g).map(v=>parseInt(v,16)),v,f,normals,lo,hi,move:shift[code]||shift[g]||[0,0,0],sv:new Float64Array(v.length)};
});
let onlyPlane=false,mode='full',base='none',hidden=new Set(),solo=null,selected=null,selectedGroup=null;
let az,el,U,V,N,center,scale=1,zoom=1,panX=0,panY=0,cut=-18,spread=1,labels=true,measuring=false,picks=[];
let w=0,h=0,pixel=1,cx,cy,unit,nx,ny,depth,layer,colors,image,pending=false,settle=0;
const isCut=()=>mode==='cut',delta=p=>mode==='explode'?p.move.map(x=>x*spread):[0,0,0];
function inModel(p){
 return mode==='hat'?p.group==='hat':mode==='base'?['tray','pi'].includes(p.group):mode==='field'?p.group!=='deploy':true;
}
function matches(p,target){return p.code===target||p.group===target}
function shown(p){return inModel(p)&&(solo?matches(p,solo):!hidden.has(p.group)&&!hidden.has(p.code))}
function active(p){return selected?p.code===selected:p.group===selectedGroup}
function axes(){
 const a=az*RAD,e=el*RAD;
 U=[Math.cos(a),Math.sin(a),0]; V=[-Math.sin(a)*Math.sin(e),Math.cos(a)*Math.sin(e),Math.cos(e)];
 N=[Math.sin(a)*Math.cos(e),-Math.cos(a)*Math.cos(e),Math.sin(e)];
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
function fit(list=parts.filter(shown)){
 axes();
 if(!list.length)list=parts.filter(inModel);
 let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity,d0=Infinity,d1=-Infinity;
 for(const p of list){
  const s=delta(p),v=p.v;
  for(let i=0;i<v.length;i+=3){
   const x=v[i]+s[0],y=v[i+1]+s[1],z=v[i+2]+s[2];
   const u=x*U[0]+y*U[1],b=x*V[0]+y*V[1]+z*V[2],d=x*N[0]+y*N[1]+z*N[2];
   u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,b);v1=Math.max(v1,b);d0=Math.min(d0,d);d1=Math.max(d1,d);
  }
 }
 center=U.map((x,i)=>(x*(u0+u1)+V[i]*(v0+v1)+N[i]*(d0+d1))/2);
 zoom=1;panX=panY=0;
 scale=Math.min(w*(w<560?.90:.77)/Math.max(2,u1-u0),h*(h<370?.75:.79)/Math.max(2,v1-v0));
 request();
}
function project(point,off=[0,0,0]){
 const q=point.map((x,i)=>x+off[i]-center[i]);
 return [w/2+panX+scale*zoom*dot(q,U),h/2+panY-scale*zoom*dot(q,V)];
}
function at(i){
 const offU=(i%nx+.5-cx)/unit,offV=(cy-Math.floor(i/nx)-.5)/unit;
 return center.map((m,k)=>m+offU*U[k]+offV*V[k]+depth[i]*N[k]);
}
function changeZoom(factor,x=w/2,y=h/2){
 const next=clamp(zoom*factor,.12,65),r=next/zoom;
 panX=panX*r+(x-w/2)*(1-r);panY=panY*r+(y-h/2)*(1-r);
 zoom=next;request(true);
}

// A small software Z-buffer keeps the viewer usable even without WebGL.
// For a closed mesh clipped by a half-space, a nearest backface means the ray
// entered through the cut plane. Replace that hit by its exact plane depth.
function prepare(ratio){
 pixel=ratio;nx=Math.round(w*pixel);ny=Math.round(h*pixel);
 if(nx!==buf.width||ny!==buf.height){
  buf.width=nx;buf.height=ny;
  image=raster.createImageData(nx,ny);
  colors=new Uint32Array(image.data.buffer);depth=new Float32Array(nx*ny);layer=new Uint8Array(nx*ny);
 }
 depth.fill(-1e9);colors.fill(0);layer.fill(0);
 unit=scale*zoom*pixel;cx=(w/2+panX)*pixel;cy=(h/2+panY)*pixel;
}
function paintPart(p){
 const off=delta(p),q=sub(center,off),{v,sv,f,normals}=p;
 const cutOn=isCut(),k=cut-center[2],zY=V[2]/unit,zD=N[2],flag=active(p);
 if(cutOn&&p.lo[2]>cut)return;
 const crosses=cutOn&&p.hi[2]>cut;
 const ox=cx-dot(q,U)*unit,oy=cy+dot(q,V)*unit,oz=-dot(q,N);
 for(let i=0;i<v.length;i+=3){
  const x=v[i],y=v[i+1],z=v[i+2];
  sv[i]=ox+(x*U[0]+y*U[1])*unit;
  sv[i+1]=oy-(x*V[0]+y*V[1]+z*V[2])*unit;
  sv[i+2]=oz+x*N[0]+y*N[1]+z*N[2];
 }
 let [R,G,B]=p.color;
 if(flag){R=R*.62+24;G=G*.62+92;B=B*.62+98}
 const tag=p.id+1;
 for(let j=0;j<f.length;j+=3){
  const a=f[j]*3,b=f[j+1]*3,c=f[j+2]*3;
  const ax=sv[a],ay=sv[a+1],bx=sv[b],by=sv[b+1],cx1=sv[c],cy1=sv[c+1];
  const minY=Math.max(0,Math.ceil(Math.min(ay,by,cy1)-.500001)),maxY=Math.min(ny-1,Math.floor(Math.max(ay,by,cy1)-.499999));
  if(minY>maxY||Math.max(ax,bx,cx1)<0||Math.min(ax,bx,cx1)>=nx)continue;
  const det=(bx-ax)*(cy1-ay)-(cx1-ax)*(by-ay);
  const back=det>0;
  if((back&&(!crosses||zD<=1e-7))||Math.abs(det)<1e-9)continue;
  const dzb=sv[b+2]-sv[a+2],dzc=sv[c+2]-sv[a+2];
  const dx=(dzb*(cy1-ay)-dzc*(by-ay))/det,dy=(dzc*(bx-ax)-dzb*(cx1-ax))/det;
  const oxn=normals[j],oyn=normals[j+1],ozn=normals[j+2];
  const du=oxn*U[0]+oyn*U[1],dv=oxn*V[0]+oyn*V[1]+ozn*V[2],dn=oxn*N[0]+oyn*N[1]+ozn*N[2];
  const light=-.39*du+.63*dv+.67*dn;
  const shade=back?1.09:.65+.12*dn+.34*Math.max(0,light)+.09*dv+.06*ozn;
  const sheen=back?14:Math.pow(Math.max(0,-.21*du+.34*dv+.915*dn),28)*27+Math.pow(1-clamp(dn,0,1),4)*13;
  const color=(255<<24)|(Math.min(255,B*shade+sheen+4)<<16)|(Math.min(255,G*shade+sheen+2)<<8)|Math.min(255,R*shade+sheen);
  const id=tag|(back?128:0);
  const m1=(bx-ax)/(by-ay),m2=(cx1-bx)/(cy1-by),m3=(ax-cx1)/(ay-cy1);
  for(let y=minY;y<=maxY;y++){
   const sy=y+.5;
   let l=Infinity,r=-Infinity;
   if((ay<=sy)!==(by<=sy)){const x=ax+(sy-ay)*m1;l=x;r=x}
   if((by<=sy)!==(cy1<=sy)){const x=bx+(sy-by)*m2;l=Math.min(l,x);r=Math.max(r,x)}
   if((cy1<=sy)!==(ay<=sy)){const x=cx1+(sy-cy1)*m3;l=Math.min(l,x);r=Math.max(r,x)}
   const left=Math.max(0,Math.ceil(l-.500001)),right=Math.min(nx-1,Math.floor(r-.499999));
   let d=sv[a+2]+dx*(left+.5-ax)+dy*(sy-ay);
   const limit=k-(cy-sy)*zY;
   for(let ix=y*nx+left,end=y*nx+right;ix<=end;ix++,d+=dx){
    if(d<=depth[ix]||(crosses&&d*zD>limit+1e-7))continue;
    depth[ix]=d;colors[ix]=color;layer[ix]=id;
   }
  }
 }
}
function finish(quick){
 const r=Math.max(1,Math.round(pixel*.76)), r2=Math.max(2,Math.round(pixel*3.1)), r3=r2*3;
 const a=r2*nx,b=r3*nx,b1=b-r3,b2=b+r3,dy=nx*r,d2=r2/unit,d3=r3/unit;
 if(isCut()&&onlyPlane)for(let i=0;i<layer.length;i++)if(!(layer[i]&128)){layer[i]=0;colors[i]=0;depth[i]=-1e9}
 if(isCut()&&N[2]>1e-7){
  for(let i=0;i<layer.length;i++)if(layer[i]&128)depth[i]=(cut-center[2]-(cy-Math.floor(i/nx)-.5)*V[2]/unit)/N[2];
 }
 const ao=(diff,range)=>diff>range*.48?Math.min(.96,(diff/range-.48)*.56)/(1+diff/(range*9)):0;
 const focus=parts.map(active);
 for(let y=0;y<ny;y++){
  for(let i=y*nx,end=i+nx;i<end;i++){
   const id=layer[i];if(!id)continue;
   const d=depth[i],picked=focus[(id&127)-1];
   const edge=layer[i-r]!==id||layer[i+r]!==id||layer[i+dy]!==id||layer[i-dy]!==id;
   let k=edge?.73:1;
   if(!quick&&y>r3&&y<ny-r3&&i%nx>r3&&i%nx<nx-r3){
    const u=depth[i-r2]-d,v=depth[i+r2]-d,m=depth[i-a]-d,n=depth[i+a]-d;
    const occ=ao(u,d2)+ao(v,d2)+ao(m,d2)+ao(n,d2)+ao(depth[i-b1]-d,d3)+ao(depth[i+b1]-d,d3)+ao(depth[i-b2]-d,d3)+ao(depth[i+b2]-d,d3);
    k*=1-Math.min(.34,occ*.069);
    if(!edge&&(Math.abs(depth[i-r]+depth[i+r]-2*d)>1.3*r/unit||Math.abs(depth[i-dy]+depth[i+dy]-2*d)>1.3*r/unit))k*=.86;
   }
   if((id&128)&&((i%nx+y)/pixel)%6<1.15)k*=.8;
   k*=1.035-.063*y/ny;
   const c=colors[i];
   colors[i]=picked&&edge?0xfffbf033:(255<<24)|(Math.min(255,((c>>16)&255)*k)<<16)|(Math.min(255,((c>>8)&255)*k)<<8)|Math.min(255,(c&255)*k);
  }
 }
 raster.putImageData(image,0,0);
}
function draw(quick=false){
 if(!center||!w||!h)return;
 axes();
 const ratio=quick?Math.min(1,Math.sqrt(570000/(w*h))):Math.min(2.25,Math.sqrt(4800000/(w*h)));
 prepare(ratio);
 for(const p of parts)if(shown(p))paintPart(p);
 finish(quick);
 const dpi=Math.min(Math.max(1.5,window.devicePixelRatio||1),2);
 if(scene.width!==Math.round(w*dpi)||scene.height!==Math.round(h*dpi)){scene.width=Math.round(w*dpi);scene.height=Math.round(h*dpi)}
 ctx.setTransform(scene.width/w,0,0,scene.height/h,0,0);
 ctx.clearRect(0,0,w,h);
 if(!quick){
  ctx.shadowColor='rgba(20,43,55,.14)';ctx.shadowOffsetY=6*dpi;ctx.shadowBlur=10*dpi;
 }
 ctx.imageSmoothingQuality=quick?'low':'high';
 ctx.drawImage(buf,0,0,w,h);ctx.shadowColor='transparent';ctx.shadowOffsetY=ctx.shadowBlur=0;
 overlay();
 $('percent').textContent=Math.round(zoom*100)+'%';
}
let preview=false;
function request(quick=false){
 clearTimeout(settle);
 preview=quick;
 if(quick)settle=setTimeout(()=>request(),135);
 if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;draw(preview)})}
}
function hit(x,y){
 const i=clamp(Math.floor(y*pixel),0,ny-1)*nx+clamp(Math.floor(x*pixel),0,nx-1);
 const id=layer[i]&127;
 return id?{p:parts[id-1],point:at(i)}:null;
}
function local(e){const r=scene.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}


let down=null;
function overlay(){
 if(w<440||zoom>1.55||!labels||spread<.6)return;
 ctx.textAlign='left';ctx.textBaseline='middle';
 const items=[['E3','USB 读板',[96,25, -12],1,.15,'#006e6c'],['E2','驱动层',[102,17,-15],1,.55,'#b55216'],['E1','采样层',[76,17,-15],0,.77,'#057165']];
 for(let [id,t,point,side,f,color] of items){
  const d=id==='E3'?shift.board:id==='E2'?shift.t24:shift.t8;
  const [x,y]=project(point,d.map(n=>n*spread)),u=side?w-117:18,v=h*f;
  const dest=side?u-8:u+95;
  if(Math.abs(dest-x)<32||x<0||x>w||y<0||y>h)continue;
  ctx.strokeStyle='#849997';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(dest+(side?-17:17),v);ctx.lineTo(dest,v);ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='white';ctx.stroke();
  ctx.fillStyle='rgba(247,249,246,.94)';ctx.fillRect(u-3,v-11,98,22);
  ctx.fillStyle=color;ctx.font='bold 12px Consolas, monospace';ctx.fillText(id,u,v);ctx.font='500 13px Segoe UI, Microsoft YaHei';ctx.fillStyle='#263e47';ctx.fillText(t,u+23,v-.4);
 }
}
mode='explode';
function reset(){az=24;el=49;spread=.97;labels=true;$('spacing').value=97;fit()}
function size(){if(scene.offsetWidth<2||scene.offsetHeight<2)return;w=scene.clientWidth;h=scene.clientHeight;fit()}
w=scene.clientWidth;h=scene.clientHeight;reset();new ResizeObserver(size).observe(scene);
scene.onpointerdown=e=>{scene.setPointerCapture(e.pointerId);down=[...local(e),az,el]};
scene.onpointermove=e=>{if(!down)return;let [x,y]=local(e);if(Math.hypot(x-down[0],y-down[1])<3)return;az=down[2]-(x-down[0])*.4;el=clamp(down[3]+(y-down[1])*.4,-90,90);labels=false;request(true)};
scene.onpointerup=e=>{if(!down)return;const [x,y]=local(e);if(Math.hypot(x-down[0],y-down[1])<4){const p=hit(x,y)?.p;if(p)location.hash=['t8','t24','press','bumps'].includes(p.group)?'flex':'reader'}down=null};
scene.onpointercancel=()=>down=null;
$('reset').onclick=reset;$('spacing').oninput=e=>{spread=+e.target.value/100;request(true)};
$('minus').onclick=()=>changeZoom(.85);$('plus').onclick=()=>changeZoom(1.17);


})();