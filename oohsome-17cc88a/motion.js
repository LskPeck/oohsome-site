(()=>{
'use strict';
// All motion uses one reversible playhead in document space. Only a resize or
// a change to the catalogue or typography requires a fresh layout measurement.
const relay=q('#relay'),world=q('.world'),peopleBand=q('#people'),faces=qa('#who .person'),
 grid=q('#collection'),about=q('#how'),stage=q('.scene'),screen=q('.screen'),
 outro=q('.end'),mark=q('footer img'),thumbs=qa('.thumb'),film=q('#show');
const ink='#141414', orange='#FF4A1C',paper='#F3EEE4', tile='#E8E1D3';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const S=x=>x*x*x*(10+x*(6*x-15)),ease=(lo,hi,x)=>S(clamp((x-lo)/(hi-lo)));
const flow=x=>x*x*(3-2*x),bell=t=>16*t*t*(1-t)*(1-t);
const px=x=>x.toFixed(3)+'px',num=x=>x.toFixed(5);
const colour=(a,b,t)=>'rgb('+a.map((c,i)=>Math.round(mix(c,b[i],t))).join(',')+')';
const warm=[255,74,28], cream=[243,238,228],kraft=[232,225,211],black=[20,20,20];
function put(el,key,v){if(el.style.getPropertyValue(key)!==v)el.style.setProperty(key,v)}
function svg(kind,attrs,parent){
 const el=document.createElementNS('http://www.w3.org/2000/svg',kind);
 for(const k in attrs)el.setAttribute(k,attrs[k]);parent?.appendChild(el);return el
}
const art=svg('svg',{viewBox:'0 0 100 100','stroke-linejoin':'round','stroke-linecap':'round'},relay);
const chip=svg('g',{},art);
const iris=document.createElement('span');
iris.className='iris';iris.setAttribute('aria-hidden','true');film.before(iris);
const edge=svg('path',{fill:ink},chip),face=svg('path',{stroke:ink,fill:orange},chip);
const symbol=svg('g',{'fill-rule':'evenodd',fill:ink},chip);
const strokes=Array.from({length:6},()=>svg('path',{},symbol));
// Nine cubic segments per contour, always clockwise from the top. The handles
// follow the objects' actual features (heart cleft, lid, lens and type counters).
function box(x,y,w,h,r=Math.min(w,h)/2){
 const l=x-w/2,t=y-h/2,b=y+h/2,d=x+w/2,k=r*.44771525;
 return [x,t, x,t,d-r,t,d-r,t, d-k,t,d,t+k,d,t+r,
 d,t+r,d,b-r,d,b-r, d,b-k,d-k,b,d-r,b,
 d-r,b,l+r,b,l+r,b, l+k,b,l,b-k,l,b-r,
 l,b-r,l,t+r,l,t+r, l,t+k,l+k,t,l+r,t,
 l+r,t,x,t,x,t]
}
const dot=(x,y)=>box(x,y,0,0),oval=(x,y,w,h=w)=>box(x,y,w,h);
const love=[50,24, 59,9,71,7,81,14, 88,18,93,25,93,35,
 93,46,88,54,81,62, 73,71,62,80,50,90, 50,90,50,90,50,90,
 38,80,27,71,19,62, 12,54,7,46,7,35,
 7,25,12,18,19,14, 29,7,41,9,50,24];
const blend=(a,b,t)=>t<=0?a:t>=1?b:a.map((v,i)=>mix(v,b[i],t));
const mapXY=(a,fn)=>{const b=[];for(let i=0;i<a.length;i+=2)b.push(...fn(a[i],a[i+1]));return b};
function spin(a,cx,cy,r){
 let c=Math.cos(r),s=Math.sin(r);
 return mapXY(a,(x,y)=>[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c])
}
const shrink=(a,x,y,k)=>mapXY(a,(u,v)=>[x+(u-x)*k,y+(v-y)*k]);
function path(a){
 let d='M'+a[0].toFixed(3)+' '+a[1].toFixed(3)+'C';
 for(let i=2;i<a.length;i++)d+=a[i].toFixed(3)+' ';
 return d+'Z'
}
const ring=oval(50,50,91), badge=box(50,50,99,99,27);
const cut=shrink(love,50,50,.73);
const parts=(out,hole)=>[out,hole];
const leftO=parts(oval(36.5,49,26,51),oval(36.5,49,9,33));
const rightO=parts(oval(65,55,23,39),oval(65,55,7.5,23));
const loop=parts(spin(oval(61,33,28,17),61,33,-.62),spin(oval(61,33,15,6.5),61,33,-.62));
const mirror=a=>{const result=[];for(let i=a.length-2;i>=0;i-=2)result.push(100-a[i],a[i+1]);return result};
const topBar=spin(box(48,31,57,11,2),48,31,-.207);
const strip=x=>spin(box(x,31,5.3,10.6,0),x,31,.33);
const slat=x=>spin(strip(x),48,31,-.207);
const triangle=[44,48,44,48,50,51.5,50,51.5,50,51.5,58,56,58,56,
 60,57,60,58,58,59,58,59,50,63.5,50,63.5,50,63.5,50,63.5,50,63.5,50,63.5,44,67,44,67,
 42,68,41,67,41,66,41,66,41,49,41,49,41,48,42,47,44,48];
const glyphs=[
 [],
 [leftO,rightO],
 [parts(oval(44,44,45),oval(44,44,30)),parts(spin(oval(66,66,11,29),66,66,-.7854))],
 [parts(cut,shrink(cut,50,50,.72))],
 [parts(box(50,60,50,33,4),box(50,60,7.5,34,1)),loop,loop.map(mirror),
  parts(box(50,46,58,10,2),box(50,46,7.5,10,0))],
 [parts(box(50,56,56,35,5),triangle),parts(topBar,slat(48)),
  parts(slat(32)),parts(slat(64))],
 [leftO,rightO]
];
// For each hand-off, grow new details from a seam on the previous silhouette.
// Split the bow into the clapper and its diagonal stripes, and tuck them back
// into the second O at the end.
const seams=[[],[[38,51],[56,51]],[[46,46],[59,59]],[[50,50],[65,57]],
 [[50,50],[57,42],[43,42],[50,46]],[[50,50],[48,32],[33,35],[64,28]],[[37,49],[65,55],[48,38],[67,41]]];
const pin=(k,i)=>dot(...(seams[k][i]||seams[k+1]?.[i]||[50,50]));
const intervals=glyphs.slice(0,-1).map((arr,k)=>{
 const next=glyphs[k+1];
 return Array.from({length:Math.max(arr.length,next.length)},(_,i)=>{
  const a=arr[i],b=next[i],start=a?.[0]||pin(k,i),end=b?.[0]||pin(k+1,i);
  const core=o=>dot((Math.min(...o.filter((_,i)=>i%2===0))+Math.max(...o.filter((_,i)=>i%2===0)))/2,(Math.min(...o.filter((_,i)=>i%2))+Math.max(...o.filter((_,i)=>i%2)))/2);
  return [start,end,a?.[1]||core(start),b?.[1]||core(end),!!a?.[1]||!!b?.[1],!!a,!!b]
 })
});
let lastIcon='';
function emblem(k,p,angle,onRed,saved){
 const t=flow(p),rise=bell(t),roll=angle+rise*[8,-11,8,-10,9,-9][k];
 const amp=1+.035*rise;
 chip.setAttribute('transform','translate(50 50) rotate('+num(roll)+') scale('+num(1/amp)+' '+num(amp)+') translate(-50 -50)');
 const key=[k,num(t),num(onRed),saved].join('/');
 if(lastIcon===key)return;lastIcon=key;
 const orig=k===0?1-ease(.06,.83,t):0;
 const small=k===2?ease(.36,1,t):k===3?1-ease(0,.58,t):0;
 const end=k===5?ease(.52,1,t):0;
 const profile=orig>0?blend(ring,love,orig):end>0?blend(ring,badge,end):ring;
 const outline=path(profile);
 const lift=(1-orig)*(1-small)*(1-end);
 edge.setAttribute('d',outline);edge.setAttribute('transform','translate(0 '+num(3.7*lift)+')');
 face.setAttribute('d',outline);face.setAttribute('stroke-width',num(2.35*lift+5.8*orig));
 face.setAttribute('fill',colour(warm,cream,Math.max(onRed*(1-end),small)));
 const all=intervals[k];
 for(let j=0;j<strokes.length;j++){
  const el=strokes[j],item=all[j];
  if(!item){el.removeAttribute('d');el.removeAttribute('fill');continue}
  const [a,b,ia,ib,hollow,hasA,hasB]=item;
  const phase=!hasA?ease((k===0?.025:.12)+j*.04,k===0?.88:1,t):!hasB?ease(0,.81-j*.045,t):flow(clamp((t-.04*j)/(1-.04*j)));
  const outer=blend(a,b,phase),inside=blend(ia,ib,phase);
  el.setAttribute('d',path(outer)+(hollow?path(inside):''));
  if(j===0)el.setAttribute('fill',saved&&small>.001?colour(black,warm,small):ink);
  if(j>=2)el.setAttribute('fill',k===4?colour(black,warm,phase):k===5?orange:ink);
 }
}

// A separate reversible track carries the paper itself. Its bounds are fixed,
// while its cubic silhouette changes. No layout writes during a scroll.
const mat=svg('svg',{id:'paperShape','aria-hidden':'true'});
q('main').before(mat);
const defs=svg('defs',{},mat);
const tone=svg('pattern',{id:'tone',width:5,height:5,patternUnits:'userSpaceOnUse'},defs);
svg('circle',{cx:2.5,cy:2.5,r:.96,fill:ink},tone);
const shadow=svg('path',{fill:ink},mat);
const sheet=svg('path',{fill:tile,stroke:ink,'stroke-width':0},mat);
const grain=svg('path',{fill:'url(#tone)'},mat);
const wave=[peopleBand,about,outro].map((el,i)=>{
 const shape=svg('svg',{viewBox:'0 0 1000 100',preserveAspectRatio:'none','aria-hidden':'true',class:'swell'});
 el.prepend(shape);return svg('path',{fill:i?orange:ink},shape)
});
const rect=el=>{
 const r=el.getBoundingClientRect();
 return {x:r.left+r.width/2,y:r.top+scrollY+r.height/2,w:r.width,h:r.height,t:r.top+scrollY,b:r.bottom+scrollY,l:r.left,r:r.right}
};
const measure=s=>rect(q(s));
let w,h,mobile,g,cards,route,times,max,cache,dirty=true;
function measurePage(){
 w=document.documentElement.clientWidth;h=window.innerHeight;mobile=w<=740;
 const hero=measure('.ribbons'),band=rect(peopleBand),who=measure('#who'),edit=measure('#picks .line'),title=measure('#picks h2'),tools=measure('#newPicks');
 const items=rect(grid),how=rect(about),scene=rect(stage),head=measure('.cinema h2'),caption=measure('.cinema .line p'),panel=rect(screen),picture=measure('.picture'),end=rect(outro),logo=rect(mark);
 max=Math.max(1,document.documentElement.scrollHeight-h);
 cards=qa('#collection .product').map(el=>{
  const c=rect(el),heart=el.querySelector('.heart');
  return {el,heart,x:c.x,y:c.t+c.w/2,w:c.w,t:c.t,b:c.b}
 });
 if(!cards.length)return;
 const from=cards[mobile?2:0]||cards[0],pick=cards[mobile?0:1]||cards[0],save=rect(pick.heart);
 const S=mobile?clamp(.20*w,58,89):clamp(items.w*.098,79,143);
 const gap=Math.max(10,caption.l-head.r);
 const titleX=mobile?edit.x:clamp(title.r+(tools.l-title.r)*.45,title.r+.55*S,tools.l-.55*S);
 const lensY=mobile?(edit.b+items.t)*.5:title.y-7;
 const targetX=mobile?head.r+(w-head.r)*.54:head.r+gap*.824;
 const targetW=mobile?Math.min(S,(w-head.r)*.84):Math.min(S*.90,gap*.313);
 const bx=mobile?band.r-w*.201:who.l+who.w*.625;
 const by=mobile?band.t+S*.51:band.t+3;
 const ax=scene.x+scene.w*.31,ay=scene.t+scene.w*.10;
 const hor=hero.l+hero.w*.35,vert=hero.t+hero.h*63/555;
 const origin=hero.w*61/700;
 const line=mobile?w*.974:items.x;
 const spot=mobile?items.t+pick.w*.47:items.y;
 const ends=[0,band.t-.54*h,lensY-.48*h,Math.max(lensY-.48*h+172,spot-.325*h),
   scene.y-h*.515,head.y-.415*h,max];
 // Reserve a full landing even when two sections share a tall viewport.
 const room=[0,220,210,160,320,230,Math.min(550,.44*h)];
 const fit=Math.min(1,max/room.reduce((a,b)=>a+b,0));
 for(let i=5;i>0;i--)ends[i]=Math.min(ends[i],ends[i+1]-room[i+1]*fit);
 for(let i=1;i<6;i++)ends[i]=Math.max(ends[i],ends[i-1]+room[i]*fit);
 times=ends;
 const heroGap=Math.max(items.l+items.w*.481,hero.l+hero.w*.042);
 const gapX=mobile?w*.963:who.l+who.w*.625;
 const nearTop=mobile?w*.936:heroGap;
 const sidex=mobile?w*.945:Math.max(.43*S,scene.l-S*.3);
 const aW=mobile?S*.88:S*.98;
 const frames=[];
 // The travelling mark passes behind the cast, tucks into the real shortlist
 // control, then opens into the bow. Extra points keep it clear of the copy.
 function knot(i,u,x,y,size,rot){frames.push([mix(ends[i],ends[i+1],u),x,y,size,rot])}
 knot(0,0,hor,vert,origin,-15);
 knot(0,.33,mobile?hero.l+hero.w*.865:nearTop,hero.t+hero.h*(mobile?.125:.27),S*.79,mobile?6:-22);
 knot(0,.68,nearTop,hero.b-S*.67,mobile?S*.73:S*1.12,mobile?15:-6);
 if(mobile)knot(0,.85,nearTop,band.t-S*.60,S*.61,5);
 knot(1,0,bx,by,S,7);
 knot(1,.28,gapX,who.t-S*.16,S*.62,9);
 knot(1,.54,gapX,who.y+6,mobile?S*.32:S*.26,-1);
 knot(1,.665,gapX,who.b,mobile?S*.32:S*.26,-6);
 knot(1,.77,mobile?w*.934:bx-S*.25,band.b+S*.28,mobile?S*.51:S*.73,-10);
 if(mobile)knot(1,.87,w*.943,edit.b,S*.47,-14);
 knot(2,0,titleX,lensY,S*.95,-7);
 knot(2,.41,mobile?titleX:mix(titleX,save.x,.54),mix(lensY,save.y,.27),S*.83,5);
 knot(3,0,save.x,save.y,pick.heart.offsetWidth,0);
 if(mobile){
  knot(3,.13,items.x,pick.y+15,18,5);
  knot(3,.28,items.x,from.t-18,23,-9);
  knot(3,.43,line,from.y,19,7);
  knot(3,.59,line,items.b+27,S*.26,14);
  knot(3,.74,w*.903,how.t+S*.45,S*.76,8);
  knot(3,.795,line,how.t+S*1.94,S*.27,4);
  knot(3,.89,line,scene.t-S*.78,S*.25,0);
 }else{
  knot(3,.22,line,pick.y,S*.48,9);
  knot(3,.39,line,items.b-S*.08,S*.24,-6);
  knot(3,.58,line-S*.48,how.t-S*.43,S*.91,-16);
  knot(3,.8,ax+S*.4,scene.t-S*.34,S*1.12,-2)
 }
 knot(4,0,ax,ay,aW,10);
 knot(4,.35,scene.r-S*.06,scene.y+scene.h*.06,S*.78,9);
 knot(4,.63,mobile?w*.893:scene.r+S*.42,how.b-S*.83,mobile?S*.53:S*.65,-4);
 if(!mobile)knot(4,.77,head.r+gap*.697,how.b+S*.032,S*.70,-1);
 knot(5,0,mobile?w*.62:targetX,mobile?how.b-44:head.y,mobile?S*.83:targetW,-8);
 if(mobile)knot(5,.135,w*.903,head.y,S*.57,0);
 knot(5,.26,mobile?w*.95:panel.x,panel.t+S*.18,mobile?S*.42:S*.81,-4);
 knot(5,.48,mobile?w*.968:panel.x,mix(panel.t,panel.b,.62),mobile?S*.29:S*.54,8);
 knot(5,.64,mobile?w*.946:picture.x,panel.b+S*.19,mobile?S*.44:S*.64,-2);
 knot(5,.78,mobile?w*.913:sidex,end.t+1,mobile?S*.65:S*.81,-7);
 if(mobile)knot(5,.88,w*.95,end.b-S*.59,S*.42,2);
 knot(5,.95,mobile?w*.42:sidex,end.b+S*.06,mobile?S*.6:S*.68,2);
 knot(5,1,logo.x,logo.y,logo.w,0);
 route=curve(frames);
 const into=mobile?Math.max(ends[3]+270,ends[4]-Math.min(186,h*.213)):ends[4];
 const start=Math.max(ends[3],Math.min(into-190,from.y-h*.18));
 const depart=ends[4]+Math.min(120,(ends[5]-ends[4])*.16);
 const arrive=Math.min(max,Math.max(depart+210,panel.t-h*.21));
 g={band,hero,who,items,how,scene,head,caption,panel,picture,end,logo,from,pick,start,into,depart,arrive,S};
 const top=from.t-60,depth=panel.b-top+50;g.top=top;
 mat.setAttribute('viewBox','0 0 '+w+' '+depth);
 Object.assign(mat.style,{top:px(top),width:px(w),height:px(depth)});
 cache=new Map();dirty=false
}
// Piecewise cubic Hermite interpolation, with shared, limited gradients at
// every join. This keeps the curve tangent-continuous even when reversing.
function curve(f){
 const slope=(i,j)=>(f[i+1][j]-f[i][j])/(f[i+1][0]-f[i][0]);
 const m=f.map((v,i)=>v.map((_,j)=>{
  if(!i||i===f.length-1||j===0)return 0;
  const a=slope(i-1,j),b=slope(i,j);
  return a*b<=0?0:2*a*b/(a+b)
 }));
 return y=>{
  let i=0;while(i<f.length-2&&y>f[i+1][0])i++;
  const a=f[i],b=f[i+1],span=b[0]-a[0],u=clamp((y-a[0])/span),r=flow(u);
  return a.map((v,j)=>mix(v,b[j],r)+span*u*(1-u)*((1-u)*m[i][j]-u*m[i+1][j]))
 }
}
function moveMark(y){
 let k=0;while(k<5&&y>=times[k+1])k++;
 const p=clamp((y-times[k])/(times[k+1]-times[k]));
 const [,x,cy,size,angle]=route(y);
 const {how,end,pick}=g;
 const inverse=(area)=>ease(area.t-size*.6,area.t+size*.6,cy)*(1-ease(area.b-size*.6,area.b+size*.6,cy));
 const red=Math.max(inverse(how),inverse(end));
 const hand=k===2?ease(.87,.975,p):k===3?1-ease(.001,mobile?.06:.1,p):0;
 const dock=k===5?ease(.923,.999,p):0;
 put(pick.heart,'--dock',num(k===2?1-ease(.706,.862,p)+hand:1));
 put(relay,'z-index',k===2?'4':'2');
 put(relay,'opacity',num(1-Math.max(hand,dock)));
 put(mark,'--on',num(dock));
 if(hand===1||dock===1)return;
 emblem(k,p,angle,red,pick.heart.getAttribute('aria-pressed')==='true');
 put(relay,'transform','translate3d('+px(x-size*.5)+','+px(cy-size*.5)+',0) scale('+num(size/128)+')')
}

// Surface 1 • the coral backing follows the pair of O's, leans into the
// ink edge, and resolves into the circles behind the recipient illustrations.
const once=(key,t,paint)=>{
 if(cache.get(key)===t)return;cache.set(key,t);paint(t)
};
function landing(y){
 const {band,hero,who,how,end}=g;
 const progress=ease(0,times[1],y);
 once(world,progress,t=>{
  const p=bell(t),ty=t*hero.h*.108;
  put(world,'--petal',(50+9*p)+'% '+(50-9*p)+'% '+(50+12*p)+'% '+(50-12*p)+'% / '+(50-12*p)+'% '+(50+9*p)+'% '+(50-9*p)+'% '+(50+12*p)+'%');
  put(world,'--drift','translate3d('+px(hero.w*.046*t)+','+px(ty)+',0) rotate('+num(-16*t)+'deg) scale('+num(1-.21*t)+','+num(1-.24*t+.04*p)+')')
 });
 [band,how,end].forEach((area,i)=>{
  const d=Math.min(.49*h,area.h*.66,385),p=clamp((y-(area.t-h*.97))/d);
  once(wave[i],p,t=>{
   let u=flow(t),amp=bell(u),peak=(i===1?320:670)+(i===1?1:-1)*150*u;
   const a=100-amp*84,b=100-amp*56;
   wave[i].setAttribute('d','M0 101 C165 101 '+(peak-195)+' '+a+' '+peak+' '+a+' S845 '+b+' 1000 101 L1000 103H0Z')
  })
 });
 const span=Math.min(h*.345,290);
 faces.forEach((el,i)=>{
  const delay=(mobile?(i<4?0:who.h*.53):0)+Math.abs(i-(mobile?2:4.5))*span*.056;
  const u=clamp((y-(who.t-.99*h+delay))/span);
  once(el,u,p=>{
   const t=flow(p),e=bell(t);
   put(el,'--lift',px((1-t)*20-3*e));
   put(el,'--r',(24+26*t).toFixed(2)+'%');
   put(el,'--tint',colour(warm,cream,t));
   put(el,'--pop',num(.72+.28*t+.027*e))
  })
 });
 // The background and the contents use related but offset timing, so the
 // objects settle onto their cards after the rounded silhouettes unfold.
 cards.forEach((card,i)=>{
  const {el,t,w}=card,span=Math.min(.427*h,w*1.55,380);
  const u=clamp((y-t+h*1.025-(i%(mobile?2:4))*span*.053)/span);
  once(el,u,p=>{
   const t=flow(p),snap=bell(t),open=ease(.04,.82,p),pop=ease(.09,1,p);
   put(el,'--size',num(.54+.46*t+.028*snap));
   put(el,'--ty',px((1-t)*-w*.17-6*snap));
   put(el,'--shape',px(mix(w/2,mobile?17:24,t)));
   put(el,'--panel',colour(warm,kraft,open));
   put(el,'--tilt',num((i%2?5:-5)*(1-pop))+'deg');
   put(el,'--zoom',num(.57+.43*pop));
   put(el,'--rise',num(14*(1-pop))+'%');
   put(el,'--visible',num(ease(.04,.74,p)));
   put(el,'--btnsize',num(.72+.28*open))
  })
 })
}
function place(el,x,y,scale,turn=0){
 put(el,'transform','translate3d('+px(x)+','+px(y)+',0) rotate('+num(turn)+'deg) scale('+num(scale)+')')
}
// Surface 2 • a paper tile rounds into a circular stage. Its drawing stays
// centred as the same sheet grows into the widescreen cartoon frame.
function paperFlow(y){
 const {from,scene,panel,picture,head,start,into,depart,arrive,top}=g;
 const ua=clamp((y-start)/(into-start)),ub=clamp((y-depart)/(arrive-depart));
 once(sheet,ua+ub,()=>{
  const a=flow(ua),b=flow(ub),u=bell(a),v=bell(b);
  const size=scene.w*.92,filmW=picture.w,stageW=scene.w;
  let x=mix(from.x,scene.x,a)-u*Math.min(from.w*.25,56);
  const gap=g.caption.l-head.r;
  const passage=mobile?w*.804:head.r+gap*.446;
  let cy=mix(from.y,scene.y,a);
  let sw=mix(from.w,size,a),sh=sw;
  const rounding=ease(0,.61,ua);
  let radius=mix(mobile?17:24,sw/2,rounding);
  if(mobile){
   const tuck=ease(.05,.35,ua)*(1-ease(.72,.978,ua));
   sw*=1-.843*tuck;sh*=1-.732*tuck;
   x=mix(x,w*1.035,tuck)
  }else{
   sw*=1-.35*u;sh*=1-.22*u;
  }
  const grow=mobile?ease(.602,.93,ub):ease(.625,.93,ub);
  // Interpolate the centre separately from the edges. The right edge opens
  // later than the left, leaving the drawing in the cinema's left-hand seat.
  const lead=mobile?flow(ub):flow(ub)+.073*v;
  const tuck=mobile?ease(.19,.47,ub)*(1-ease(.695,.955,ub)):ease(.294,.496,ub)*(1-ease(.641,.910,ub));
  let actorX=mix(mix(x,picture.x,b),passage,tuck);
  let actorY=mix(cy,picture.y,lead);
  const collar=mobile?.345:clamp(.60*gap/scene.w,.28,.495);
  const pinch=mobile?ease(.19,.465,ub)*(1-ease(.687,.947,ub)):ease(.20,.49,ub)*(1-ease(.662,.941,ub));
  let actorW=mix(stageW,filmW,b)*(1-(1-collar)*pinch);
  if(ub>0){
   sw=mix(size*(1-(1-collar)*pinch),panel.w,grow);
   sh=mix(size*(1-(1-collar*.97)*pinch),panel.h,grow);
   x=mix(actorX,panel.x,grow);
   cy=mix(actorY,panel.y,grow)+v*7;
   radius=mix(Math.min(sw,sh)*.5,mobile?23:36,grow)
  }
  radius=Math.min(radius,sw*.5,sh*.5);
  const offset=mobile?0:Math.min(sw,sh)*.047*(u-v);
  let shape=box(x,cy-top,sw,sh,radius);
  if(Math.abs(offset)>.001)shape=mapXY(shape,(xx,yy)=>[xx+(yy-(cy-top))*offset/sh,yy+Math.sin(Math.PI*(xx-x)/sw)*offset]);
  const d=path(shape),press=mobile?ease(.82,1,ua):ease(.56,.89,ua);
  const inked=press*(1-ease(.658,.909,ub));
  const weight=inked*(.54+.46*v);
  for(let el of [shadow,sheet,grain])el.setAttribute('d',d);
  shadow.setAttribute('transform','translate(0 '+num((mobile?3:5)*weight)+')');
  shadow.setAttribute('opacity',num(inked));
  sheet.setAttribute('stroke-width',num((mobile?1.75:2.5)*weight));
  grain.setAttribute('opacity',num(.116*inked));
  const tint=ease(.10,.79,ua)*(1-ease(.45,.99,ub));
  sheet.setAttribute('fill',colour(kraft,cream,tint));
  // Leave the catalogue tile where it is. The second sheet starts underneath
  // it at exactly the same size, colour, radius and position.
  mat.style.visibility=ua===0?'hidden':'visible';
  const act=q('#act'),flip=ease(.345,.699,ub);
  const turn=-4.5*u+4*v;
  const ax=actorX,ay=actorY;
  const active=ub>0?1:mobile?ease(.754,.935,ua):ease(.43,.735,ua);
  put(act,'opacity',num((1-ease(.448,.53,ub))*active));
  place(act,ax-scene.x,ay-scene.y,(mobile?.34+.66*active:.46+.54*active)*actorW/stageW,turn);
  // A travelling opaque iris replaces the two drawings without ghosting.
  const open=ease(.365,.555,ub),reveal=ease(.395,.618,ub);
  const irisScale=actorW/filmW*.91*open;
  put(iris,'opacity',num(ease(.36,.389,ub)*(1-ease(.547,.646,ub))));
  place(iris,actorX-picture.x,actorY-picture.y,irisScale);
  put(film,'opacity',num(ease(.39,.423,ub)));
  put(film,'clip-path',reveal===1?'none':'circle('+num(74*reveal)+'% at 50% 50%)');
  place(film,actorX-picture.x,actorY-picture.y,actorW/filmW*(.86+.14*flip),turn);
  const list=ease(.754,.949,ub);
  put(screen,'--appear',num(list));put(screen,'--inX',px((mobile?0:36)*(1-list)));put(screen,'--inY',px(22*(1-list)));
 });
 thumbs.forEach((el,i)=>{
  const r=ease(.732+i*.023,.902+i*.019,ub);
  once(el,r,t=>put(el,'--thumbSize',num(.62+.38*t+.025*bell(t))))
 });
 const z=clamp((y-g.end.t+h)/Math.min(h*.32,g.end.h*1.1));
 once(outro,z,p=>{
  let t=flow(p);put(outro,'--pose',num(-9*(1-t))+'deg');
  put(outro,'--popScale',num(.72+.28*t+.034*bell(t)))
 })
}
// Analytic critically damped response. Wheel steps and trackpad gestures get
// the same time constant at 60, 120 and 240 Hz. Native scrolling stays in charge.
let pos=scrollY,velocity=0,raf=0,clock=0;
function tick(now){
 raf=0;if(paused)return;
 if(dirty)measurePage();
 if(!g)return;
 const target=clamp(scrollY,0,max);
 let dt=clock?clamp((now-clock)*.001,.001,.046):1/60;clock=now;
 const gap=target-pos;
 if(Math.abs(gap)>Math.max(h*1.4,1280)){pos=target;velocity=0}
 else{
  const speed=22+15*ease(.13,.72,Math.abs(gap)/h);
  const dist=pos-target,exp=Math.exp(-speed*dt);
  if(velocity*gap<0)velocity*=.12;
  const c=velocity+speed*dist;
  pos=target+(dist+c*dt)*exp;
  velocity=(velocity-c*speed*dt)*exp;
  if((target-pos)*gap<=0||(Math.abs(target-pos)<.035&&Math.abs(velocity)<.8)){pos=target;velocity=0}
 }
 landing(pos);paperFlow(pos);moveMark(pos);
 if(pos!==target)raf=requestAnimationFrame(tick);
 else clock=0
}
function refresh(){if(!paused&&!raf)raf=requestAnimationFrame(tick)}
function reflow(){dirty=true;refresh()}
function mode(){
 const active=!paused;
 html.classList.toggle('scrollArt',active);relay.hidden=paused;
 pos=scrollY;velocity=clock=0;reflow()
}
window.addEventListener('scroll',refresh,{passive:true});
window.addEventListener('resize',reflow,{passive:true});
window.addEventListener('pageshow',mode);
const observer=new ResizeObserver(reflow);
for(const el of [document.body,grid,stage,screen,q('.explainer'),q('.cinema'),q('.hero')])observer.observe(el);
new MutationObserver(reflow).observe(grid,{childList:true});
new MutationObserver(()=>{if(html.classList.contains('scrollArt')===paused)mode()}).observe(html,{attributes:true,attributeFilter:['class']});
grid.addEventListener('animationend',reflow);
document.fonts.ready.then(reflow);mode()
})();
