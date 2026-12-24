'use strict';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const pair=qa('.runner').map((el,i)=>{
 const black='#141414',cream='#fff6e5',fill=i?cream:black;
 const limb=side=>'<g><path class="outer" stroke="'+black+'" stroke-width="6" fill="none"/><path class="inner" stroke="'+fill+'" stroke-width="3.7" fill="none"/><g class="shoe" fill="'+cream+'"><path d="M-3 1v-5h6v3C14-4 14 4 10 4H-2Z" stroke-width="1.6"/><path d="M-2 2h13" /></g></g>';
 const hand=()=>'<g><path class="outer" stroke="'+black+'" stroke-width="5.8" fill="none"/><path class="inner" stroke="'+fill+'" stroke-width="3.3" fill="none"/><g class="glove" fill="'+cream+'"><path d="M-5 2q-3-3 0-5 1-3 4-2 3-2 5 1 3 1 1 4 1 4-3 5-4 2-7-3Z" stroke-width="1.5"/><path d="M4 1q-2-3-5 0" /></g></g>';
 el.innerHTML='<i></i><svg viewBox="-41 -73 82 76" fill="none" stroke="'+black+'" stroke-linejoin="round" stroke-linecap="round">'+limb()+hand()+'<g class="torso" fill="'+fill+'" stroke-width="1.8"><rect x="-6" y="-38" width="12" height="18" rx="5"/><path fill-rule="evenodd" d="M-9-54a9 9 0 0 1 18 0v16a9 9 0 0 1-18 0ZM-3-54v16a3 3 0 0 0 6 0v-16a3 3 0 0 0-6 0Z"/></g>'+limb()+hand()+'</svg>';
 const still=q('i',el);still.style.backgroundImage='url("'+media('assets/'+(i?'c':'k')+'-look.webp')+'")';
 const rig=q('svg',el),limbs=Array.from(rig.children).filter(g=>!g.classList.contains('torso')).map(g=>[q('.outer',g),q('.inner',g),q('g',g)]);
 return {el,i,still,rig,limbs,torso:q('.torso',el),x:0,y:0,dir:1,mode:-1,step:0,depth:!i,air:null}
});
let dest=null,lastTime=0,frame=0,postpone,hot=false,scrollTimer;
const ch=()=>innerWidth<741?46:clamp(innerWidth*.048,57,82);
function pose(o,k,h){
 const {still,rig,i}=o;
 if(k!==o.mode||h!==o.h){
  o.mode=k;o.h=h;
  Object.assign(still.style,{display:k?'none':'block',width:h*(i ? .74:.78)+'px',height:h*1.04+'px',top:-h*1.02+'px',left:-h*(i ? .37:.46)+'px'});
  Object.assign(rig.style,{display:k?'block':'none',width:h*1.28+'px',height:h*1.19+'px',left:-h*.64+'px',top:-h*1.135+'px'});
 }
 if(!k){
  const f=clamp(Math.round(Math.abs(dest.x-o.x)/h*14),0,27);
  still.style.backgroundPosition=(f%7/6*100)+'% '+(Math.floor(f/7)/3*100)+'%';return
 }
 const t=o.step*(i?14.5:16.9)+i*1.8;
 const s=k===2 ? .88:Math.sin(t),lift=k===2?5:s*s*3;
 o.torso.setAttribute('transform','translate(0 '+(-lift)+') rotate('+(k===2?7:12)+' 0 -25)');
 o.limbs.forEach(([outer,inner,end],j)=>{
  const sign=j<2?1:-1,arm=j%2;
  const stride=s*sign*(arm?-1:1);
  const x=arm?stride*19:stride*17;
  const y=arm?-33-lift-Math.max(0,stride)*10:-3-lift-(k===2?5:Math.max(0,Math.cos(t)*sign)*8);
  const d='M'+(sign*3)+' '+((arm?-32:-23)-lift)+' Q'+(arm?x*.7-7:x*.6+5)+' '+(arm?-18-lift:y-10)+' '+x+' '+y;
  outer.setAttribute('d',d);inner.setAttribute('d',d);
  end.setAttribute('transform','translate('+x+' '+y+') rotate('+(arm?stride*25:-stride*37)+')');
 })
}
function show(o,h,k){
 pose(o,k,h);o.el.style.display='block';o.el.classList.toggle('front',o.depth);o.el.classList.toggle('air',!!o.air);
 o.el.style.transform='translate3d('+o.x.toFixed(2)+'px,'+o.y.toFixed(2)+'px,0) scaleX('+o.dir+')';
}
function hide(){cancelAnimationFrame(frame);clearTimeout(postpone);frame=0;lastTime=0;dest=null;pair.forEach(o=>{o.el.style.display='none';o.air=null;o.mode=-1})}
function go(x,y,rest=false,hop=false){
 if(paused||dialog.open||q('nav').classList.contains('open'))return;
 const h=ch();
 if(!dest)pair.forEach((o,i)=>{o.x=clamp(x+(x<innerWidth/2?1:-1)*h*3.5,h*1.25,innerWidth-h*1.25)+(i?1:-1)*h*.56;o.y=clamp(y+h*1.7,h*1.35,innerHeight-10);o.step=0;o.depth=!i});
 dest={x,y,rest,hop};
 if(!frame){lastTime=performance.now();frame=requestAnimationFrame(tick)}
}
function tick(t){
 const dt=Math.max(.001,Math.min(.037,(t-lastTime)/1000));lastTime=t;frame=0;
 if(!dest||paused)return;
 const h=ch(),spread=h*.57;let moving=false;
 pair.forEach(o=>{
  const x=clamp(dest.x,spread+h*.63,innerWidth-spread-h*.63)+(o.i?spread:-spread);
  const y=clamp(dest.y,h+8,innerHeight-10);
  const dx=x-o.x,dy=y-o.y,speed=(o.i?690:920)*clamp(innerWidth/1250,.77,1.35);
  if(Math.abs(dx)>3)o.dir=Math.sign(dx);
  o.step+=dt;
  if(!o.air&&(Math.abs(dy)>h*.43||dest.hop||dest.rest&&Math.abs(dy)>2)){
   o.air={x:o.x,y:o.y,tx:x,ty:y,elapsed:0,duration:clamp(.23+Math.hypot(dx,dy)/speed*.26,.24,.55)+(o.i ? .036 : 0),height:Math.min(Math.max(4,Math.min(o.y,y)-h-4),h*1.03+Math.abs(dy)*.12)};
  }
  if(o.air){
   const a=o.air;a.elapsed+=dt;const u=Math.min(1,a.elapsed/a.duration);
   a.tx+=(x-a.tx)*Math.min(1,9*dt);a.ty+=(y-a.ty)*Math.min(1,7*dt);
   o.x=a.x+(a.tx-a.x)*u;o.y=a.y+(a.ty-a.y)*u-4*u*(1-u)*a.height;
   if(u>=1)o.air=null;moving=true;
  }else{
   o.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*speed,Math.abs(dx)*Math.min(1,dt*(o.i?12:18))+.48);o.y+=Math.sign(dy)*Math.min(Math.abs(dy),speed*.7*dt);
   if(Math.abs(dx)>1||Math.abs(dy)>1)moving=true;
  }
  if(Math.abs(dx)>3||o.air)o.depth=(Math.floor(t/590)+o.i)%2===0;
  else if(dest.rest)o.depth=true;
  if(!o.air&&Math.abs(x-o.x)<1.5&&Math.abs(o.y-y)<2){o.dir=o.i?1:-1;o.x=x;o.y=y}
  o.k=o.air?2:Math.abs(x-o.x)>2?1:0;
 });
 const [l,r]=pair;
 if(r.x-l.x<h*1.05&&Math.abs(r.y-l.y)<h*.8){
  const centre=clamp((l.x+r.x)/2,h*1.12,innerWidth-h*1.12);
  l.x=centre-h*.525;r.x=centre+h*.525;
 }
 pair.forEach(o=>show(o,h,o.k));
 dest.hop=false;if(moving)frame=requestAnimationFrame(tick)
}
function settle(x,y){
 const h=ch(),width=innerWidth,margin=h*1.18;
 const clips=qa('.ostage,header a,header button,h1 span,h2,h3,p,.bar button,.steps button,.product,.label,.btn,.person,.playlist,.hand,.links').map(el=>{
   const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};
 }).filter(r=>r.right>r.left&&r.bottom>0&&r.top<innerHeight);
 let best=Infinity,bx=x,by=innerHeight-10;
 const candidates=[clamp(x,margin,width-margin)];
 for(let i=1;i<8;i++)candidates.push(...[x-h*i*.62,x+h*i*.62].filter(u=>u>=margin&&u<=width-margin));
 const floors=clips.map(r=>r.top-3).concat(qa('.scene,.hero,.world,.call,.picture').map(el=>el.getBoundingClientRect().bottom-6),innerHeight-9);
 for(const px of candidates)for(const py of floors){
  if(py<h+6||py>innerHeight-3)continue;
  let cost=Math.abs(px-x)*1.35+Math.abs(py-y);
  if(cost>=best)continue;
  if(clips.some(r=>r.bottom>py-h+2&&r.top<py-1&&r.left<px+h*.89&&r.right>px-h*.89))cost+=innerHeight*.78;
  if(cost<best){by=py;bx=px;best=cost}
 }
 go(bx,by,true)
}
function chase(x,y,poke=false){
 if(paused||dialog.open)return;clearTimeout(postpone);
 const h=ch();go(x,y+h*.55,false,poke);postpone=setTimeout(()=>settle(x,y),285);
 const scene=q('.world').getBoundingClientRect();
 if(scene.bottom>0){html.style.setProperty('--px',((x/innerWidth-.5)*15).toFixed(2)+'px');html.style.setProperty('--py',((y/innerHeight-.5)*12).toFixed(2)+'px')}
}
function bounceAt(b){if(paused)return;clearTimeout(postpone);const r=b.getBoundingClientRect();if(r.width&&r.top>0&&r.bottom<innerHeight+12){go(r.x+r.width/2,r.y-4,true,true);postpone=setTimeout(()=>settle(r.x+r.width/2,r.y-4),545)}}
let prev=null;
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||paused||dialog.open)return;
 if(e.target.closest('.ostage,.mast')){if(hot||dest)window.parkOs();return}
 if(!prev){prev=[e.clientX,e.clientY];return}
 if(Math.hypot(prev[0]-e.clientX,prev[1]-e.clientY)<3)return;
 prev=[e.clientX,e.clientY];hot=true;chase(e.clientX,e.clientY)
},{passive:true});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('dialog,button,a,.ostage,.mast')){hot=true;chase(e.clientX,e.clientY,true)}},{passive:true});
window.addEventListener('scroll',()=>{if(!hot||paused)return;clearTimeout(scrollTimer);clearTimeout(postpone);scrollTimer=setTimeout(()=>settle(prev?.[0]??innerWidth*.53,prev?.[1]??innerHeight*.58),95)},{passive:true});
window.addEventListener('resize',()=>{hide();hot=false;prev=null});

window.parkOs=()=>{hide();hot=false;prev=null;clearTimeout(scrollTimer)};
document.addEventListener('click',e=>{let b=e.target.closest('button');if(b&&!b.closest(".mast")&&!paused&&!dialog.open&&!b.matches('.menu,.world,#pauseAll'))bounceAt(b)});

