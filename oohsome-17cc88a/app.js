'use strict';
const q=(s,p=document)=>p.querySelector(s),qa=(s,p=document)=>[...p.querySelectorAll(s)];
const artwork={
 "anim/v190.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/e2823cf1-4a6b-403d-8bcb-1298c8e7dfe7.webp",
 "anim/c-dance.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/11bd8ff7-70bc-4d6c-9bde-43a1db83a333.webp",
 "anim/c-jump.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/348aa877-3015-472d-94e7-6bf8ad76f056.webp",
 "anim/k-bow.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/b6da0eda-6f27-4fed-afa8-78a9ef0ce3ff.webp",
 "anim/k-gift.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/5a2ee083-1739-4ef6-8002-379570446be9.webp",
 "anim/v161.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/2a25bc14-85fb-4918-a3ad-ce91bbadd1c8.webp",
 "anim/v162.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/ef6011eb-738d-4881-9ea8-63dca66d063a.webp",
 "anim/v172.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/ffe4470d-92a4-4949-814b-21d4c3450a02.webp",
 "anim/v174.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/799d7427-2805-40c4-ac65-59b557330b0d.webp",
 "anim/v175.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/7553a759-092f-4f84-8def-954ccd72351f.webp",
 "anim/v176.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/3fb2d044-99fc-4d52-8db2-c7a2e3c60c2c.webp",
 "anim/v181.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/336c98d0-821f-404d-a07c-766e8cdfc86f.webp",
 "anim/v182.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/d5f940fd-49f7-40a7-9b9f-e7b0350fe7bb.webp",
 "anim/v186.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/8e6999af-4490-40d1-a0f7-44d8ebdd6ffa.webp",
 "anim/v189.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/482f158a-9a56-445b-b849-0cc82fd8a6ba.webp",
 "anim/v191.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/12cb8eea-26b3-42fc-b0f6-136fc0234685.webp",
 "anim/v223.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/6466b098-c573-4788-85c6-68f83bd20b6b.webp",
 "anim/v240.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/7512762b-56cb-4d41-89a0-2d53ea90f416.webp",
 "anim/v241.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/a75784d5-a4f6-4908-a459-97e773231691.webp",
 "anim/v242.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/21ca5db0-8bb3-473b-a78f-4a49777f3a33.webp",
 "anim/v244.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/2aa26976-b02c-4d96-a341-1bd93634a224.webp",
 "anim/v245.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/30322c16-d020-4f1a-a3ea-754e21928029.webp",
 "anim/v247.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/92bc4be4-d878-44af-8b04-e17c4cb5dcf0.webp",
 "anim/v248.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/22590c33-d1a7-4c5d-9651-7f42c8d96430.webp",
 "anim/v260.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/ea76d1a1-8dde-4fac-ad53-067a9bd571e7.webp",
 "anim/v266.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/490a044c-3410-42ae-94d0-5616edce8f20.webp",
 "anim/v267.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/5d557f4f-48c6-424b-b4d8-ac0a90f0038e.webp",
 "anim/v268.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/d1fa1438-495d-45fc-b0b0-fca1b8cbb8e7.webp",
 "anim/v269.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/c4ff1f77-0770-4080-845a-d66bfc14935c.webp",
 "assets/g53.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/5990a0e6-16a3-44da-94cc-b836c7e63ae5.webp",
 "assets/m0.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/b1ee14ad-d292-4f58-831a-421503b1f514.webp",
 "assets/sv161.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/a6c36dfb-7ec8-42ad-b4bc-ac692e99f881.webp",
 "assets/sv162.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/8d842f8b-0f50-4b57-aa57-f680c721e724.webp",
 "assets/sv172.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/59b56651-9cd2-452a-a4e7-23fe673a71a2.webp",
 "assets/sv174.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/4f634d3d-8e40-46b5-a3d5-10ab2a99f930.webp",
 "assets/sv175.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/cdfdc334-b450-4bf2-88d0-bb8e9c434732.webp",
 "assets/sv176.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/5879769e-025d-4e23-b22a-b920281db675.webp",
 "assets/sv181.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/f62b0ee6-bcf8-489f-955e-2e735159cf8f.webp",
 "assets/sv182.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/c4feb1d0-57d7-4d9e-aa39-c718772ac958.webp",
 "assets/sv186.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/7e01559d-af23-48cf-9f1b-211073ef292d.webp",
 "assets/sv189.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/2cce12b5-4096-4fc7-8034-16d09af36bd0.webp",
 "assets/sv190.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/b7597b6c-875c-4883-9a79-699bf350df09.webp",
 "assets/sv191.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/cc8de5c3-f5d3-4bb6-83b7-ea723fc65b01.webp",
 "assets/sv223.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/38ea00ba-304f-45e6-8153-eb4088cda173.webp",
 "assets/sv240.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/a07b9cf0-4980-4d0d-864a-d6057ae4c5c9.webp",
 "assets/sv241.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/46007015-1ebc-4788-b965-5f3a8850741c.webp",
 "assets/sv242.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/c7743ee4-0eea-46fc-a448-95c06b8d29b6.webp",
 "assets/sv244.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/32c7fc5e-5362-401d-9270-47efea5fb48d.webp",
 "assets/sv245.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/e43aba08-9fd9-4ec5-9d9a-04a31c71d63e.webp",
 "assets/sv247.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/2e71cb36-f8cf-4f56-ade9-c068c5a1eb31.webp",
 "assets/sv248.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/5376285d-ec42-448b-8a36-25b86619128d.webp",
 "assets/sv260.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/a8ed0bd1-1b4c-4c0f-9920-3b5c10be984f.webp",
 "assets/sv266.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/dfe971b5-2c11-47f7-bc7e-9d271bf7eb9b.webp",
 "assets/sv267.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/f9cb65dc-674d-4498-824e-b0a8c95c61c4.webp",
 "assets/sv268.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/25128ea6-8459-43aa-821c-20be8d808650.webp",
 "assets/sv269.webp": "https://d2ol7oe51mr4n9.cloudfront.net/user_3JFWOtxaoc9tcDS2ymONVzoKDNk/39827383-b3ca-4b46-8e62-48cc0e506b88.webp",
 "assets/baby.webp": "/img/who/baby.webp",
 "assets/c-look.webp": "/clips/stage/c-look.webp",
 "assets/child.webp": "/img/who/child.webp",
 "assets/colleague.webp": "/img/who/colleague.webp",
 "assets/friend.webp": "/img/who/friend.webp",
 "assets/grand.webp": "/img/who/grand.webp",
 "assets/k-look.webp": "/clips/stage/k-look.webp",
 "assets/mark.png": "/icon-180.png",
 "assets/parent.webp": "/img/who/parent.webp",
 "assets/partner.webp": "/img/who/partner.webp",
 "assets/teen.webp": "/img/who/teen.webp"
};
const media=path=>artwork[path]||('/'+path), sprite=(id,still=false)=>media((still?'assets/s':'anim/')+id+'.webp');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const html=document.documentElement,dialog=q('#finder'),view=q('#view');
const esc=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const currency=document.body.dataset.currency;
const symbols={AUD:'A$',GBP:'£',CAD:'C$',NZD:'NZ$',EUR:'€',INR:'₹',SGD:'S$',ZAR:'R',USD:'US$'};
const price=p=>(p.approx?'~':'')+symbols[currency]+p.price.toLocaleString(document.documentElement.lang,{minimumFractionDigits:Number.isInteger(p.price)?0:2,maximumFractionDigits:2});
const image=p=>'/img/p/'+p.id+'.webp',find=id=>catalogue.find(p=>p.id===id);
const random=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{const r=a.slice();for(let i=r.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
const people=[['Partner','partner'],['Parent','parent'],['Friend','friend'],['Colleague','colleague'],['Grandparent','grand'],['Teen','teen'],['Child','child'],['Baby','baby']];
function faces(){return people.map(([name,id],i)=>'<button class="person" data-person="'+i+'"><i><img alt="" src="'+media('assets/'+id+'.webp')+'"></i>'+name+'</button>').join('')}
q('#who').innerHTML=faces();

const flecks=[[9,40,2.4,42],[23,8,2.1,80],[19,25,1.4,68],[5,57,1.6,0],[26,17,1.1,90],[81,27,2.3,-33],[93,21,1.5,12],[83,13,2.1,32],[88,63,1.8,32],[73,89,2.2,-21],[36,91,1.4,36],[10,87,1.8,15],[25,87,1.4,-19],[65,20,1.35,45],[33,67,1.25,38],[64,71,1.25,32],[13,65,1.4,50],[51,88,1.5,-34],[4,21,1.2,61],[95,52,2,34],[43,12,1.2,-26],[86,85,1.4,30],[96,37,1.6,-56],[49,74,1.4,0]];
q('.flecks').innerHTML=flecks.map(([x,y,w,r],i)=>'<i style="left:'+x+'%;top:'+y+'%;--size:'+w+'%;--r:'+r+'deg;--delay:-'+i*.31+'s;--s:'+(2+i%4*.6)+'s;--c:var(--'+(i%3===1?'ink':'accent')+')"></i>').join('');
function menu(open){q('nav').classList.toggle('open',open);q('.menu').setAttribute('aria-expanded',open)}
q('.menu').onclick=()=>menu(!q('nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open)menu(false)});
function intro(e){e.preventDefault();window.scrollTo({top:0})}
qa('.brand').forEach(b=>b.onclick=intro);
const episodes=[
[190,'Mum rocks.','She said she had enough candles. Turns out she meant it.'],
[174,'Full throttle.','The best hints are sometimes parked in the garage.'],
[175,'A hive of activity.','A little detective work goes a long way with a beekeeper.'],
[176,'A stellar choice.','For the person who knows every constellation but can never find their glasses.'],
[181,'The boss on the mic.','There’s a very good reason the office party needs a microphone.'],
[182,'Heavy lifting.','What do you get someone who can already lift both of you?'],
[186,'Over the fence.','The trick to a good neighbourly gift is knowing when to duck.'],
[189,'The polite smile.','Everyone knows that face. Time for a second attempt.'],
[191,'A little bird told us.','Sometimes the person with the sharpest eyes is the hardest one to shop for.'],
[172,'Nan knows best.','Never underestimate the person in the armchair.']
];
let episode=0,how=0;
q('#thumbnails').innerHTML=episodes.map(([id,title],i)=>'<button class="thumb" aria-label="'+esc(title)+'" title="'+esc(title)+'" data-ep="'+i+'"><img loading="lazy" alt="" src="'+sprite('v'+id,true)+'"></button>').join('');
function showEpisode(i){episode=i;const [id,title,plot]=episodes[i];q('#episode').textContent=title;q('#plot').textContent=plot;q('#show').src=sprite('v'+id,paused);q('#show').alt=title+' '+plot;qa('.thumb').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}
q('#nextEpisode').onclick=()=>showEpisode((episode+1)%episodes.length);
function showStep(i){how=i;qa('.steps button').forEach((b,j)=>b.setAttribute('aria-expanded',j===i));q('#act').src=sprite('v'+[268,267,245,260][i],paused);q('#act').alt=q('.steps button[aria-expanded="true"] b').textContent}
qa('.steps button').forEach((b,i)=>b.onclick=()=>showStep(i));
function motion(){html.classList.toggle('paused',paused);const b=q('#pauseAll');b.title=paused?'Resume motion':'Pause motion';b.setAttribute('aria-label',b.title);b.innerHTML=icon(paused?'play':'pause');showStep(how);showEpisode(episode);if(paused)window.parkOs?.()}
q('#pauseAll').onclick=()=>{paused=!paused;motion()};reduced.addEventListener('change',e=>{paused=e.matches;motion()});motion();
let saved=[];const shelfKey='oohsome-favourites-1';let persistent=true;
try{saved=JSON.parse(localStorage.getItem(shelfKey)||'[]').filter(find)}catch{persistent=false}
let toastTimer;
function toast(msg){clearTimeout(toastTimer);q('.toast').textContent=msg;q('.toast').classList.add('on');toastTimer=setTimeout(()=>q('.toast').classList.remove('on'),1850)}
function mark(){
 const b=q('#saved b');b.textContent=saved.length;b.hidden=!saved.length;q('#saved').setAttribute('aria-label','Saved gifts, '+saved.length);
 qa('[data-save]').forEach(el=>{let id=el.dataset.save,on=saved.includes(id);el.setAttribute('aria-pressed',on);el.setAttribute('aria-label',(on?'Remove from saved gifts, ':'Save gift, ')+find(id).n);if(el.classList.contains('btn'))el.innerHTML=icon('heart')+(on?'Saved':'Save gift')})
}
function save(id){
 const add=!saved.includes(id);saved=add?[id,...saved]:saved.filter(s=>s!==id);try{localStorage.setItem(shelfKey,JSON.stringify(saved))}catch{persistent=false}
 mark();if(page==='saved'&&dialog.open)showSaved();if(!dialog.open)toast(add?'Gift saved':'Gift removed')
}
function card(p,i){
 return '<article class="product" style="--delay:'+Math.min(i,5)*.055+'s"><button class="item" data-gift="'+p.id+'"><span class="cutout"><img loading="lazy" src="'+image(p)+'" alt=""></span><strong>'+esc(p.n)+'</strong><span class="pricebar"><span>'+esc(p.shop)+'</span><b>'+price(p)+'</b></span><span class="mini">'+(p.approx?'Estimated price':p.date?'Checked '+esc(p.date):'Indicative price')+'</span></button><button class="round heart" data-save="'+p.id+'">'+icon('heart')+'</button></article>'
}
let current=[];
function picks(initial=false){
 current=initial?['instax-mini-41','ag-firstscope-moon-signature','koko-black-dark-chocolate-macadamias-tin','marshall-emberton-3'].map(find).filter(Boolean):[];
 if(current.length<4)current.push(...shuffle(catalogue.filter(p=>!current.includes(p))).slice(0,4-current.length));
 q('#collection').innerHTML=current.map(card).join('');mark()
}
picks(true);q('#newPicks').onclick=()=>picks();
const allGroups={
 'Music':['gifts-for-music-lovers'],'Food & coffee':['gifts-for-home-cooks'],'Games':['gifts-for-gamers'],'Books':['gifts-for-readers'],'Self-care':['wellness-gifts'],'Outdoors':['outdoor-gifts','gifts-for-sporty-people'],'Travel':['gifts-for-travellers'],'Creative':['creative-gifts','gifts-for-builders'],'Keepsakes':['sentimental-gifts'],'Collecting':['gifts-for-collectors'],'Animals':['gifts-for-animal-lovers'],'Secret Santa':['secret-santa-gifts']
};
function groups(p){return Object.keys(allGroups).filter(t=>p.groups.some(k=>allGroups[t].includes(k)))}
const preferred=[['sentimental-gifts','wellness-gifts','gifts-for-travellers'],['gifts-for-home-cooks','gifts-for-readers','gifts-for-adults'],['creative-gifts','gifts-for-music-lovers','outdoor-gifts'],['secret-santa-gifts','gifts-on-a-budget','stocking-stuffers'],['gifts-for-readers','gifts-for-home-cooks','sentimental-gifts'],['gifts-for-teens'],['gifts-for-kids'],['gifts-for-babies']];
function eligible(p,i){
 const min=parseFloat(p.age)||0,has=g=>p.groups.includes(g);
 if(i===7)return has('gifts-for-babies')&&!min;
 if(i===6)return min>0&&min<=childAge&&(+p.age.split(' to ')[1]||99)>=childAge&&(has('gifts-for-kids')||has('gifts-for-tweens')||has('gifts-for-toddlers')||has('gifts-for-babies'));
 if(i===5)return (has('gifts-for-teens')||has('teen-gifts-on-a-budget')||min>=10&&min<=15&&!p.age.includes(' to '))&&min<=childAge&&(+p.age.split(' to ')[1]||99)>=childAge;
 if(min<5||has('gifts-for-babies')||has('gifts-for-toddlers')||p.age.includes(' to ')||has('gifts-for-kids')&&!has('gifts-for-adults'))return false;
 if(i===3)return has('secret-santa-gifts')||p.price<=100&&!has('wellness-gifts')&&!has('sentimental-gifts');
 return true
}
let person=0,childAge=12,interest='',budget=0,page='',selection=[],cursor=0,delay,historyStack=[];
const contact='<p class="micro">'+currency+'. The shop confirms price and availability. Oohsome may earn a commission at no extra cost to you.</p>';
const title=(s,tag='')=>(tag?'<div class="label">'+esc(tag)+'</div>':'')+'<h2 id="question" tabindex="-1">'+s+'</h2>';
const btn=(a,label,mod='outline')=>'<button class="btn '+mod+'" data-act="'+a+'">'+label+'</button>';
function render(name,markup){
 clearTimeout(delay);qa('.transport').forEach(el=>el.remove());page=name;view.innerHTML='<div class="stepview">'+markup+'</div>';q('#back').hidden=historyStack.length===0;
 if(!dialog.open){window.parkOs?.();dialog.showModal()}dialog.scrollTop=0;
 q('#question').focus({preventScroll:true});mark();
 if(!paused&&['age','interest','budget','who'].includes(name)){
  qa('.choices button,.recipientGrid .person',view).forEach((el,i)=>el.animate([{translate:'0 22px',opacity:.05},{translate:'0 0',opacity:1}],{duration:430,delay:i*26,easing:'cubic-bezier(.2,.9,.1,1)',fill:'backwards'}))
 }
}
function showWho(){historyStack=[];render('who',title('Who’s it for<em>?</em>','Gift finder')+'<div class="recipientGrid">'+faces()+'</div>')}
function choose(i){
 person=i;interest='';budget=0;historyStack=[showWho];
 if(i===6||i===5)showAge();else showInterest()
}
function showAge(){
 const ages=person===6?Array.from({length:12},(_,i)=>i+1):[13,14,15,16,17];
 render('age','<div class="pairline"><img src="'+sprite('v266',paused)+'" alt=""><div>'+title('How old are they<em>?</em>',people[person][0])+'</div></div><div class="choices">'+ages.map(age=>'<button class="btn outline" data-age="'+age+'">'+age+(age===1?' year':' years')+'</button>').join('')+'</div><p class="micro">We use the ages in the gift guides. Check the shop’s age information before buying.</p>')
}
function personName(){return people[person][0]+([5,6].includes(person)?' • '+childAge+(childAge===1?' year':' years'):'')}
const personPool=()=>catalogue.filter(p=>eligible(p,person));
function showInterest(){
 const pool=personPool();if(!pool.length){render('interest',title('No current matches','Gift finder')+'<p>Try another age or person.</p>'+btn('finder','Start again','hot'));return}const opts=Object.keys(allGroups).filter(key=>pool.some(p=>groups(p).includes(key)));
 if(!opts.length){showBudget();return}
 render('interest','<div class="pairline"><img src="'+sprite(person===2?'v244':'v268',paused)+'" alt=""><div>'+title('What do they love<em>?</em>',personName())+'</div></div><div class="choices">'+opts.map(k=>'<button class="btn outline" data-interest="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div>'+btn('anything','Keep it open','hot'))
}
function filtered(){return personPool().filter(p=>!interest||groups(p).includes(interest))}
function showBudget(){
 const pool=filtered(),options=(currency==='INR'?[1000,2500,5000,10000,25000]:currency==='ZAR'?[250,500,1000,2500,5000]:[25,50,100,200,500]).filter(v=>pool.some(p=>p.price<=v)&&pool.some(p=>p.price>v));
 render('budget','<div class="pairline"><img src="'+sprite('v'+({'Music':248,'Creative':241,'Books':223,'Keepsakes':245,'Games':269,'Collecting':247,'Secret Santa':266}[interest]||240),paused)+'" alt=""><div>'+title('How much<em>?</em>',[personName(),interest].filter(Boolean).join(' • '))+'</div></div><p>Pick your maximum spend.</p><div class="choices">'+options.map(k=>'<button class="btn outline" data-budget="'+k+'">Up to '+price({price:k})+'</button>').join('')+'<button class="btn outline" data-budget="0">Any budget</button></div><p id="found" class="budgetNote"></p><div class="popbuttons">'+btn('reveal',icon('gift')+'Unwrap a pick','hot')+'</div>');pickBudget(budget)
}
function pickBudget(n){
 budget=n;qa('[data-budget]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.budget===n));const count=filtered().filter(p=>!n||p.price<=n).length;q('#found').textContent=count+' matching '+(count===1?'gift at ':'gifts from ')+price({price:Math.min(...filtered().map(p=>p.price))});q('[data-act=reveal]').disabled=!count
}
function reveal(){
 const sorted=shuffle(filtered().filter(p=>!budget||p.price<=budget));const rank=p=>preferred[person].some(g=>p.groups.includes(g))?1:0;
 selection=sorted.sort((a,b)=>rank(b)-rank(a));cursor=0;historyStack.push(showBudget);unbox()
}
function roll(){
 selection=shuffle(catalogue);cursor=0;historyStack=[];unbox()
}
function unbox(){
 if(paused){detail();return}
 const im=sprite(random(['v162','v161']));render('opening','<div class="giftview">'+title('One little <em>second…</em>')+'<img src="'+im+'" alt="The brothers unwrap your present"><button class="textlink" data-act="skip">Show my gift</button></div>');
 delay=setTimeout(()=>{if(dialog.open&&page==='opening')detail()},2380)
}
function detail(start=null){
 const opening=page==='opening'&&!paused;
 const origin=opening?q('.giftview img')?.getBoundingClientRect():start;
 const p=selection[cursor];if(!p)return showWho();
 render('detail','<div class="detail"><div class="cutout"><img alt="'+esc(p.n)+'" src="'+image(p)+'"></div><div><div class="label">'+esc(p.brand)+'</div><h3 id="question" tabindex="-1">'+esc(p.n)+'</h3><p>'+esc(p.desc)+'</p><div class="pricebar"><b>'+price(p)+'</b><span>'+esc(p.shop)+'</span></div><div class="mini">'+(p.approx?'Estimated price':p.date?'Checked '+esc(p.date):'Indicative price')+(p.age?' • Ages '+esc(p.age):'')+'</div><div class="popbuttons"><a href="'+esc(p.url)+'" target="_blank" rel="noopener sponsored nofollow" class="btn hot">'+(p.search?'Find at ':'View at ')+esc(p.shop)+'</a><button class="btn outline" data-save="'+p.id+'">Save gift</button></div></div></div><div class="popbuttons">'+(selection.length>1?btn('another',icon('dice')+'Another idea'):'')+'<button class="textlink" data-act="finder">Start again</button></div>'+contact);
 if(origin&&!paused){
  const img=q('.detail .cutout img'),tile=img.parentElement;
  q('.stepview').style.animation='none';dialog.style.animation='none';img.style.animation='none';
  const dest=img.getBoundingClientRect(),dx=origin.x+origin.width/2-dest.x-dest.width/2,dy=origin.y+origin.height*.5-dest.y-dest.height/2;
  const fx=img.cloneNode();fx.alt='';fx.className='transport';fx.style.cssText='position:fixed;pointer-events:none;z-index:17;object-fit:contain;left:'+dest.x+'px;top:'+dest.y+'px;width:'+dest.width+'px;height:'+dest.height+'px';dialog.append(fx);img.style.visibility='hidden';
  const sc=opening ? .1:Math.min(origin.width/dest.width,origin.height/dest.height),len=opening?660:420;
  const glide=fx.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sc+') rotate('+(opening?-18:0)+'deg)'},{offset:.73,transform:'translate('+(dx*.06)+'px,'+(dy*.06-12)+'px) scale(1.045) rotate(3deg)'},{transform:'none'}],{duration:len,easing:'cubic-bezier(.23,.73,.14,1)'});
  glide.onfinish=glide.oncancel=()=>{img.style.visibility='';fx.remove()};
  tile.animate([{borderRadius:'50%',backgroundColor:'#FF4A1C',scale:.44},{borderRadius:'24px',backgroundColor:'#E8E1D3',scale:1}],{duration:len,easing:'cubic-bezier(.2,.92,.2,1)'});
  if(opening)for(let i=0;i<11;i++){
    const a=i*2.4,r=74+i%4*20,chip=document.createElement('i');tile.append(chip);
    chip.style.cssText='position:absolute;pointer-events:none;width:7px;height:12px;background:var(--'+(i%3?'accent':'ink')+');border-radius:'+(i%2?'50%':'1px');
    chip.animate([{transform:'scale(.1)'},{offset:.54,opacity:1},{transform:'translate('+(Math.cos(a)*r)+'px,'+(Math.sin(a)*r+12)+'px) rotate('+(i%2?-130:175)+'deg)',opacity:0}],{duration:660,delay:i*8,fill:'both',easing:'cubic-bezier(.13,.62,.3,1)'}).onfinish=()=>chip.remove()
  }
 }
}
function showSaved(){
 historyStack=[];render('saved',title('Saved <em>gifts.</em>')+(saved.length?'<p>'+(persistent?'Your shortlist on this device.':'Saved for this visit.')+'</p><div class="products">'+saved.map(find).map(card).join('')+'</div>':'<div class="pairline"><img src="'+sprite('v242',paused)+'" alt=""><p>Tap the heart on a gift to keep it here.</p></div>')+'<div class="popbuttons">'+btn('finder','Find a gift','hot')+'</div>')
}
q('#saved').onclick=showSaved;
q('.close').onclick=()=>dialog.close();dialog.onclose=()=>{clearTimeout(delay);historyStack=[];page='';dialog.style.animation='';qa('.transport').forEach(el=>el.remove());view.innerHTML=''};
q('#back').onclick=()=>historyStack.pop()?.();
dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()});
document.addEventListener('click',e=>{
 if(!e.target.closest('.menu'))menu(false);
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.person!==undefined)choose(+d.person);
 if(d.age!==undefined){childAge=+d.age;interest='';budget=0;historyStack.push(showAge);showInterest()}
 if(d.interest!==undefined||d.act==='anything'){interest=d.interest||'';budget=0;historyStack.push(showInterest);showBudget()}
 if(d.budget!==undefined)pickBudget(+d.budget);
 if(d.save)save(d.save);
 if(d.gift){historyStack=page==='saved'?[showSaved]:[];selection=(page==='saved'?saved.map(find):current).slice();cursor=selection.indexOf(find(d.gift));detail(q('img',b).getBoundingClientRect())}
 if(d.ep!==undefined)showEpisode(+d.ep);
 if(d.act==='finder')showWho();if(d.act==='random')roll();if(d.act==='reveal')reveal();if(d.act==='skip')detail();
 if(d.act==='another'){cursor=(cursor+1)%selection.length;detail()}
});

