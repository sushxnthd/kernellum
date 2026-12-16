const menu=document.querySelector('.menu');
document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('nav a'))menu.open=false});
document.addEventListener('focusin',e=>{if(!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
const groups=[...document.querySelectorAll('.archive details')],search=document.querySelector('#query'),type=document.querySelector('#type');
if(search){
 const items=[...document.querySelectorAll('[data-record]')];
 const update=()=>{
 const terms=search.value.trim().toLowerCase().split(/\s+/);
 let count=0;
 for(const item of items){
 const text=(item.textContent+' '+item.dataset.record).toLowerCase().replaceAll('_',' ');
 item.hidden=!terms.every(t=>text.includes(t.replaceAll('_',' ')))||(type&&type.value&&item.dataset.type!==type.value);
 if(!item.hidden)count++}
 groups.forEach((g,i)=>{g.hidden=!g.querySelector('[data-record]:not([hidden])');g.open=!!(i===0||search.value||type?.value)});
 document.querySelector('#count').textContent=count?count+' '+(count===1?'match':'matches'):'No matches. Clear the filters or try a different term.';
 };
 search.addEventListener('input',update);type?.addEventListener('change',update);
 document.querySelector('#reset').onclick=()=>{search.value='';if(type)type.value='';update();search.focus()};update();
}
const workload=document.querySelector('#workload');
if(workload){
 function plot(){
 const {initial,random,active}=workload.selectedOptions[0].dataset;
 for(const [key,value] of Object.entries({initial,random,active})){
 document.querySelector('#'+key).textContent=(+value).toFixed(2)+' ms';
 document.querySelector('.bar.'+key+' i').style.width=100*value/Math.max(initial,random,active)+'%';
 }
 document.querySelector('#gain').textContent=(100*(1-active/initial)).toFixed(2)+'% below the initial best';
 }
 workload.onchange=plot;plot();
}
const motion=matchMedia('(prefers-reduced-motion: reduce)'),hero=document.querySelector('.hero');
if(hero&&!motion.matches&&matchMedia('(pointer:fine)').matches){
 const pics=hero.querySelectorAll('img');
 hero.addEventListener('pointermove',e=>pics.forEach((img,i)=>img.style.setProperty('--drift',(e.clientY/innerHeight-.5)*[2,-3,2.5,-2][i]+'%')),{passive:true});
}
const field=document.querySelector('canvas');
if(field){
 const ctx=field.getContext('2d');let w,h,timer=0,active=false,last=0;
 function size(){w=field.width=field.clientWidth;h=field.height=field.clientHeight;draw(0)}
 function draw(ms){
 if(!ctx)return;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#80e982';
 const t=ms/3500;
 for(let i=0;i<48;i++){
 const z=i/47;
 for(let j=0;j<=125;j++){
 const x=j/125,phase=x*6+z*2.5+t;
 const y=.5+.25*Math.sin(phase)+.12*Math.sin(phase*1.8-z*4)+.39*(z-.5);
 ctx.globalAlpha=(.12+.55*Math.pow(Math.abs(x-.5)*2,2))*(1-.6*z);
 ctx.fillRect(x*w,y*h,1.55,1.55)
 }}}
 function frame(ms){if(!active||motion.matches||document.hidden){timer=0;return}if(ms-last>45){draw(ms);last=ms}timer=requestAnimationFrame(frame)}
 function start(){if(!timer&&active&&!motion.matches&&!document.hidden)timer=requestAnimationFrame(frame)}
 size();window.addEventListener('resize',size);document.addEventListener('visibilitychange',start);motion.addEventListener('change',start);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{active=e.isIntersecting;start()}).observe(field);
}
