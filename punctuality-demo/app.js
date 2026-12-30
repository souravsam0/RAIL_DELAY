'use strict';
const $=s=>document.querySelector(s), main=$('#main'),nav=$('#nav'),dialog=$('#dialog'),tip=$('#tooltip');
const icons={train:'<rect x="5" y="2" width="14" height="16" rx="4"/><path d="M5 11h14M12 5v6M5 6h14M8 18l-3 4m11-4 3 4M7 21h10M9 14h.2m5.8 0h.2"/>',next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',book:'<path d="M4 3h14a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM3 19a2 2 0 0 1 2-2h15M7 8h9m-9 4h6"/>',full:'<path d="M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6"/>',reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',play:'<path fill="currentColor" d="M7 4v16l12-8z"/>',pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',home:'<path d="m3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7"/>',flag:'<path d="M5 22V3m0 1q4-3 8 0t7 0v10q-3 3-7 0t-8 0"/>'};
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
const paintIcons=()=>document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
$('#logo').innerHTML=icon('train');
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=v=>Number(v).toLocaleString('en-US'),fix=(n,d=2)=>Number(n).toFixed(d),sign=n=>(n>0?'+':'')+n;
const green='#076c65',rust='#bc4924',ink='#142f38',blue='#536fa6',grey='#647781';
const names=['Opening','Terminal','Stops','Train types','Recovery','Forecast','Planner','Recap'];
const titles=['On time for whom?','How many trains finish on time?','What does an on-time finish hide?','Which journeys show the widest gap?','Where do trains make up time?','Can past arrivals predict future ones?','How much extra time should I allow?','Which arrival matters to you?'];
const notes=[
['1 min','Ask the audience who arrived on time. Both passengers took the same train on 11 December 2026. The passenger who got off at SWV lost 28 minutes, even though the train finished early.','Start the demo. The timer counts down from 15 minutes. The planned talk takes 13 minutes. Navigate with the arrow keys, or use the route along the bottom.','The raw NTES snapshot has 9,912,063 stop records. We excluded the irregular opening five dates and left 26–27 October missing. We have 56 observed dates from 15 October through 11 December 2026.'],
['1½ min','Start with the 15-minute rule. The annual figure of 77.43% applied to Mail/Express in FY 2025–26. Our shorter, later sample and 13-category proxy cannot validate an annual or international ranking.','Move the allowance from 5 to 30 minutes. The same trains now look more punctual. Return to 15.','An early arrival qualifies. The terminal sample requires a completed run, a continuous stop sequence and a usable final arrival. The proxy contains 133,154 of the 438,630 runs.'],
['2 min','Each journey gets one vote. An on-time finish is 100% for that run. If 8 of 10 reported intermediate halts were punctual, the run contributes a 20-point gap.','Switch to Last two stops. Of the 160,895 runs, 51,094 moved from late to on time and 1,807 changed the other way. Divide the net gain by all runs to get 30.63 points.','Only 65.86% of intermediate arrivals had reports. The 80% minimum favours longer, better-reported services. Try changing it. The gaps are calculated before rounding and are specific to the selected sample.'],
['1½ min','Start with Mail/Express journeys lasting 12 to under 24 hours. A positive number means the destination had a higher on-time rate. A negative number favours earlier stops.','Select a different cell, then switch to Halt count. The gap levels off beyond 20 halts.','We retained 39 of 53 observed category and duration groups with at least 30 runs and five train numbers. Blank cells have no eligible data. Route length, train type and stops can vary together. These comparisons do not isolate a cause.'],
['2 min','Return to train 11099. At Karmali it arrived 23 minutes late and stayed seven minutes longer than scheduled. The last leg took 48 minutes instead of 127. It gained 79 minutes running and 72 minutes overall from Karmali arrival.','Select SWV, KRMI and MAO. Switch to All journeys. Explain how going from 60 minutes late to 25 minutes late saves time but still counts as late.','The cohort uses the closest eligible halts near 60% and 80% of scheduled elapsed time, plus the destination. The times show where recovery occurred. They cannot establish the cause or the intention behind the timetable.'],
['2 min','We forecast the chance of arriving within 15 minutes. Each week we used only prior completed journeys, with a two-day file cutoff. This prevents future outcomes leaking into the forecast.','Compare M0, M1 and M2. A forecast of 0.8 scores 0.04 if on time and 0.64 if late. A lower Brier score means smaller squared probability errors.','Across four later weeks M2 reduced average squared error by 37.6% relative to M1. This is not a 37.6% increase in accuracy. Local probabilities require 10 reports, local allowances 25 and group estimates 30. Sparse groups use the overall history.'],
['2½ min','Choose train 17029 at HG. The first visit was scheduled for 21:40. Its first 55 observations give 69.1% punctuality. The second visit had zero on-time arrivals in 55 observations. That is a historical frequency, not a guarantee.','Move from 15 minutes to 58, then 59. The count rises from 38 to 49 to 50. Select the second HG visit. You can also search by train name or number.','The curve counts the selected visit’s past arrivals. We round the interpolated 90th percentile up and use at least zero. With few observations, the model uses a broader estimate. Separately, on later data M2 suggested a median of 60 minutes and covered 88.40%, below 90%. Add platform transfer time separately.'],
['½ min','Return to the opening question. For the passenger getting off at Sawantwadi Road, reaching Madgaon early cannot recover the 28 minutes already lost.','Invite questions. Use the route below to return directly to a finding. Restart resets the demo and timer.','These are station events, not counts of affected passengers. The sample is short, reporting varies by service, and the historical estimates do not include live disruptions.']
];
let page=0,remaining=900000,until=0,started=false;
const state={limit:15,last:0,cov:1,mode:0,heat:0,band:2,cat:'MEX',halt:3,all:0,stop:8,model:2,num:'17029',visit:-1,extra:58};
const first={...state};
function time(){
 const ms=until?Math.max(0,until-Date.now()):remaining,s=Math.ceil(ms/1000);
 if(!ms){until=remaining=0}
 const text=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 $('#play').innerHTML=icon(until?'pause':'play')+text;
 $('#play').setAttribute('aria-label',(until?'Pause':'Start')+' timer '+text);
 $('.clock').classList.toggle('urgent',ms<=120000)
}
function pause(){if(until)remaining=Math.max(0,until-Date.now());until=0;time()}
function play(){started=true;until=Date.now()+(remaining||900000);time()}
function reset(){until=0;remaining=900000;started=false;time()}
$('#play').onclick=()=>until?pause():play();$('#reset').onclick=reset;setInterval(time,500);time();
$('#notes').onclick=()=>{
 const n=notes[page];tip.hidden=true;
 $('#noteBody').innerHTML=`<div class="eyebrow">Presenter notes · ${n[0]}</div><h2>${titles[page]}</h2><h3>What to say</h3><p>${n[1]}</p><h3>What to show</h3><p>${n[2]}</p><h3>For questions</h3><p>${n[3]}</p><hr><p class="help"><b>← →</b> Navigate &nbsp; · &nbsp; <b>N</b> Notes &nbsp; · &nbsp; <b>F</b> Full screen &nbsp; · &nbsp; <b>Esc</b> Close</p><div class="help">Sourav Kumar Samant &amp; Diwakar Verma · IIIT Naya Raipur<br>Guide: Mallikharjuna Rao K · Assistant Professor, DSAI<br>Colab v2 · <a href="https://huggingface.co/datasets/pjay-in/indian-railways-delays/tree/e243789f21fe6a8bea8ea658e2dd0a3a09e70e2a" target="_blank" rel="noopener">pjay-in / NTES data</a> · CC BY 4.0 · filtered and aggregated</div>`;
 dialog.showModal();dialog.scrollTop=0
};
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()};
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').title='Use F11 for full screen'}};
function go(i){
 if(i<0||i>7)return;
 tip.hidden=true;

 if(page===7&&i===0){reset();Object.assign(state,first)}
 if(!started&&i>0&&i<7)play();
 page=i;
 nav.innerHTML=names.map((n,k)=>`<button data-go="${k}" class="${k<i?'past':''}" ${i===k?'aria-current="step"':''}><span>${k===0?icon('home'):k===7?icon('flag'):'0'+k}</span>${n}</button>`).join('');
 if(!page){main.replaceChildren($('#hero').content.cloneNode(true));paintIcons();window.scrollTo(0,0);return}
 main.innerHTML=`<section class="page"><div class="top"><div><div class="kicker">${i===7?'Takeaways':'Question 0'+i+' / 06'}</div><h2>${titles[i]}</h2></div><div class="steps"><button class="prev" title="Previous (←)" data-go="${i-1}">${icon('prev')}</button><button class="primary" data-go="${i===7?0:i+1}">${i===7?'Restart':i===6?'Recap':'Next'} ${icon(i===7?'reset':'next')}</button></div></div><div class="layout" id="view"><div class="panel" id="panel"></div><aside class="side" id="side" aria-live="polite"></aside></div><footer class="meta" id="meta"></footer></section>`;
 render();window.scrollTo(0,0)
}
const render=()=>[null,rq1,rq2,rq3,rq4,rq5,rq6,recap][page]();
function parts(panel,aside,meta,extra='15 Oct – 11 Dec 2026  ·  56 observed dates'){
 $('#panel').innerHTML=panel;side(aside);foot(meta,extra)
}
const side=s=>$('#side').innerHTML=s,foot=(a,b)=>$('#meta').innerHTML='<span>'+a+'</span><span>'+b+'</span>';
function switcher(key,items){return '<div class="switch">'+items.map((item,i)=>`<button data-state="${key}" data-v="${i}" aria-pressed="${state[key]===i}">${item}</button>`).join('')+'</div>'}
const head=(title,addon='')=>`<div class="chartHeader"><h3>${title}</h3>${addon}</div>`;
const legend=(...items)=>'<div class="legend">'+items.map(([k,c])=>'<span><i class="dot" style="background:'+c+'"></i>'+k+'</span>').join('')+'</div>';
const metric=(name,val,desc)=>`<div><div class="micro">${name}</div><div class="big">${val}</div><div class="caption">${desc}</div></div>`;
const detail=(...items)=>'<div class="detail">'+items.map(([k,v])=>'<div class="pair"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>';
function refresh(key,v){
 tip.hidden=true;state[key]=v;
 if(key==='limit')return update1();
 if(key==='extra')return update6();
 if(key==='heat'){state.cat=categories[v*6];state.band=dur.findIndex(d=>cell(state.cat,d)?.is_reliable==='True')}
 render()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-go],[data-state],[data-cell]');
 if(!a)return;
 if(a.hasAttribute('data-go'))go(+a.dataset.go);
 else if(a.dataset.cell){state.cat=a.dataset.cell;refresh('band',+a.dataset.b)}
 else refresh(a.dataset.state,+a.dataset.v)
});
document.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()==='n'&&dialog.open){dialog.close();return}
 if(e.altKey||e.ctrlKey||e.metaKey||dialog.open||e.target.matches('input,select,textarea'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1))}
 if(e.key.toLowerCase()==='n')$('#notes').click();
 if(e.key.toLowerCase()==='f')$('#full').click();
 if(e.key==='Home')go(0);if(e.key==='End')go(7)
});
function hint(e,t){
 tip.textContent=t;tip.hidden=false;tip.style.left=Math.max(4,Math.min(e.clientX+13,innerWidth-tip.offsetWidth-9))+'px';tip.style.top=Math.max(6,e.clientY-tip.offsetHeight-15)+'px'
}
document.addEventListener('pointermove',e=>{const a=e.target.closest('[data-tip]');if(a)hint(e,a.dataset.tip);else if(!e.target.closest('[data-xy]'))tip.hidden=true});
document.addEventListener('pointerdown',()=>tip.hidden=true);
window.addEventListener('blur',()=>tip.hidden=true);window.addEventListener('scroll',()=>tip.hidden=true);
const txt=(x,y,t,anchor='middle',cl='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cl}">${esc(t)}</text>`;
function chart({x0=0,x1,y0=0,y1,xt,yt,series,selected=null,rule=null,aria,h=258,step=false,pad=55}){
 const w=720,b=h-35,t=22,l=pad,r=w-36,X=n=>l+(n-x0)/(x1-x0)*(r-l),Y=n=>b-(n-y0)/(y1-y0)*(b-t);
 let s='';
 for(let [y,a] of yt)s+=`<path d="M${l} ${Y(y)}H${r}" stroke="${y===0?'#94a9a7':'#dce4e0'}"/>`+txt(l-10,Y(y)+5,a,'end');
 for(let [x,a] of xt)s+=txt(X(x),b+26,a);
 if(rule!==null)s+=`<path d="M${l} ${Y(rule)}H${r}" stroke="${rust}" stroke-dasharray="5 4"/>`;
 if(selected!==null)s+=`<path d="M${X(selected)} ${b}V${t-4}" stroke="#70847e" stroke-dasharray="4 4" stroke-width="1.7"/>`;
 for(const [arr,c,pts=true] of series){
  const line=arr.map(([x,y],i)=>i===0?'M'+X(x)+' '+Y(y):step?'H'+X(x)+'V'+Y(y):'L'+X(x)+' '+Y(y)).join(' ');
  if(step)s+=`<path d="${line}V${b}H${l}Z" fill="#e5f1ed"/>`;
  s+=`<path fill="none" stroke="${c}" d="${line}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  for(const [x,y,label] of arr){
   const sel=x===selected;
   if(pts===true||sel||Array.isArray(pts)&&pts.includes(x))s+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${sel?7:5}" fill="${c}" stroke="white" stroke-width="2.5"/>`;
   if(label!==undefined)s+=txt(X(x)+(x===x0?6:0),Y(y)-13,label,x===x0?'start':'middle','mark')
  }
 }
 if(step)s+=`<path stroke="${rust}" stroke-dasharray="4 4" stroke-width="2" d="M${l} ${Y(90)}H${r}"/><path d="M${X(selected)} ${b}V${t}" stroke="${ink}" stroke-dasharray="4 4"/><circle cx="${X(selected)}" cy="${Y(series[0][0].filter(a=>a[0]<=selected).at(-1)[1])}" r="7" fill="${ink}" stroke="white" stroke-width="2"/>`;
 return `<svg role="img" aria-label="${esc(aria)}" viewBox="0 0 ${w} ${h}">${s}<rect data-xy="1" x="${l-11}" y="0" width="${r-l+22}" height="${h}" fill="transparent" style="cursor:crosshair"/></svg>`
}
function interactive(x0,x1,describe,choose,pad=55){
 const hit=$('[data-xy]'),svg=hit.ownerSVGElement;
 const coord=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return Math.max(x0,Math.min(x1,Math.round(x0+(p.x-pad)*(x1-x0)/(684-pad))))};
 hit.onpointermove=e=>hint(e,describe(coord(e)));hit.onpointerleave=()=>tip.hidden=true;
 hit.onclick=e=>{tip.hidden=true;if(choose)choose(coord(e));else hint(e,describe(coord(e)))}
}
const pctTicks=a=>a.map(n=>[n,n+'%']),nums=a=>a.map(n=>[n,n]);
function range(key,max,ticks,label){
 return `<div><div class="rangeLabel"><label for="range">${label}</label><strong id="rangeVal"></strong></div><input type="range" min="0" max="${max}" id="range" value="${state[key]}" oninput="refresh('${key}',+this.value)"><div class="ticks">${ticks.map(n=>`<button data-state="${key}" data-v="${n}">${n}</button>`).join('')}</div></div>`
}
function showRange(v){$('#range').value=v;$('#rangeVal').textContent=v+' min';document.querySelectorAll('.ticks button').forEach(b=>b.classList.toggle('sel',+b.dataset.v===v))}

function rq1(){
 parts(head('On-time arrivals at the final stop')+legend(['All categories',green],['Mail/Express proxy',rust])+'<div class="plot"></div>'+range('limit',30,[0,5,10,15,20,25,30],'Allowed delay in minutes'),'','<b>438,630</b> completed journeys with valid terminal arrivals');
 update1()
}
function update1(){
 const n=state.limit,a=DATA.limits[n];showRange(n);
 $('.plot').innerHTML=chart({x1:30,y0:0,y1:100,xt:nums([0,5,10,15,20,25,30]),yt:pctTicks([0,25,50,75,100]),series:[1,2].map(i=>[DATA.limits.map(r=>[r[0],r[i]]),i===1?green:rust,[0,5,10,15,20,25,30]]),selected:n,aria:'Share on time by allowed delay. Select a minute to compare both groups.'});
 interactive(0,30,i=>i+' min allowed\nAll categories  '+fix(DATA.limits[i][1])+'%\nMail/Express proxy  '+fix(DATA.limits[i][2])+'%',i=>refresh('limit',i));
 side(metric('All train categories',fix(a[1])+'%','finished on time with a '+n+'-minute allowance.')+detail(['Mail/Express proxy',fix(a[2])+'%'],['Proxy sample','133,154 runs'])+'<p>Changing the rule from 5 to 30 minutes raises the all-train rate from <b>62.49% to 81.91%</b> for the same journeys.</p><div class="help">The proxy covers 13 train categories. The remaining views use 15 minutes and count early arrivals as on time.</div>')
}
function rq2(){
 const last=state.last,a=last?{runs:160895,term_pct:68.12,inter_pct:37.49,gap_pp:30.63}:DATA.paired[state.cov];
 const labels=last?['Second-to-last stop','Final stop']:['Intermediate average','Final stop'];
 const bars=[a.inter_pct,a.term_pct].map((n,i)=>`<div data-tip="${labels[i]} · ${fix(n)}% on time"><div class="barLabel">${labels[i]}<b style="color:${i?green:rust}">${fix(n)}%</b></div><div class="bar"><div style="background:${i?green:rust};width:${n}%"></div></div></div>`).join('');
 parts(head('On-time share',switcher('last',['Along the route','Last two stops']))+'<div class="bars">'+bars+'</div>'+(last?'<p class="help">Both stops must have an arrival report. We never substitute an earlier stop.</p>':'<div class="control"><label>Minimum halt reporting</label>'+switcher('cov',['60%','80%','100%'])+'</div>'),
 metric('Terminal advantage',fix(a.gap_pp)+' <small>pts</small>',last?'higher punctuality over a single leg.':'higher punctuality at the final stop.')+(last?detail(['Late → on time','51,094'],['On time → late','1,807'])+'<p>Of trains that finished on time, <b>46.62%</b> were late just one stop earlier.</p>':detail(['Paired journeys',fmt(a.runs)],['Each journey','Equal weight'])+'<p>Among on-time finishes, <b>'+fix(a.one_in_five_pct)+'%</b> were late at more than one in five reported halts.</p>'+(state.cov===1?'<div class="help">49.10% had at least one intermediate delay over 30 minutes.</div>':'')),
 '<b>'+fmt(a.runs)+'</b> matched journeys · gaps in percentage points, calculated before rounding','On time = no more than 15 min late')
}
const categories=['MEX','SUF','PAS','RAJ','SHT','SUB','DMU','JSH','VNDB','EMU','MEMU','TOD','AMTB','DRNT','GBR','PEXP','TEJ'];
const cats={MEX:'Mail/Express',SUF:'Superfast',PAS:'Passenger',RAJ:'Rajdhani',SHT:'Shatabdi',SUB:'Suburban',JSH:'Jan Shatabdi',VNDB:'Vande Bharat',DRNT:'Duronto',GBR:'Garib Rath',AMTB:'Amrit Bharat',TEJ:'Tejas'};
const dur=['<6h','6-<12h','12-<24h','24h+'],dband=['Under 6 h','6 to <12 h','12 to <24 h','24 h+'];
const cell=(c,d)=>DATA.groups.find(r=>r.category===c&&r.dur_band===d);
function rq3(){
 const tabs=switcher('mode',['Train & duration','Halt count']);
 if(!state.mode){
 let html='<div class="heat"><div></div>'+dband.map(s=>'<div class="col">'+esc(s)+'</div>').join('');
 for(const c of categories.slice(state.heat*6,state.heat*6+6)){
  html+='<div class="label">'+(cats[c]||c)+'</div>';
  for(let i=0;i<4;i++){
   const a=cell(c,dur[i]);
   if(a?.is_reliable!=='True'){html+='<span class="blank" data-tip="'+(a?'Fewer than 30 runs or five train numbers':'No journeys in this group')+'">'+(a?'Sparse':'—')+'</span>';continue}
   const g=+a.gap_pp,s=g<0?'#f5d2bc':g>=30?'#096960':g>=22?'#318177':g>12?'#afd7ca':'#e1efea';
   html+=`<button style="color:${g>=22?'white':ink};background:${s}" class="${c===state.cat&&i===state.band?'chosen':''}" data-cell="${c}" data-b="${i}" data-tip="${esc((cats[c]||c)+' · '+dband[i]+' · '+fmt(a.runs)+' runs')}" aria-label="${esc(c+' '+dband[i]+', '+g+' points')}">${sign(+fix(g,1))}</button>`
  }
 }
 html+='</div>';
 const a=cell(state.cat,dur[state.band]),g=+a.gap_pp;
 parts(head('Punctuality gap (points)',tabs)+html+'<div class="row">'+legend(['Final stop higher',green],['Earlier stops higher','#e4a078'])+'<div class="mini"><button aria-label="Previous train groups" data-state="heat" data-v="'+((state.heat+2)%3)+'">‹</button>'+(state.heat+1)+' / 3<button aria-label="Next train groups" data-state="heat" data-v="'+((state.heat+1)%3)+'">›</button></div></div>',
 metric((cats[state.cat]||state.cat)+' · '+esc(dband[state.band]),fix(Math.abs(g))+' <small>pts</small>',g<0?'higher at intermediate stops.':'higher at the destination.')+detail(['Terminal',fix(a.term_pct)+'%'],['Intermediate average',fix(a.inter_pct)+'%'],['Journeys',fmt(a.runs)],['Train numbers',fmt(a.services)])+'<p>Choose a cell to compare the same journeys. The widest gap was on <b>Mail/Express</b> journeys lasting 12 to under 24 hours.</p>',
 'Groups need <b>30 journeys</b> and <b>5 train numbers</b>. A dash means no data.','39 qualifying groups · 17 train types');
 }else{
 const labs=['1–5','6–10','11–20','21–30','31+'],r=DATA.stops[state.halt];
 parts(head('Gap by scheduled halts',tabs)+'<div class="plot"></div>'+switcher('halt',labs),
 metric(labs[state.halt]+' intermediate halts',fix(r[2])+' <small>pts</small>','higher at the destination.')+detail(['Journeys',fmt(r[1])])+'<p>The gap grows from about 10 to 26 points, then levels off after 20 halts. Longer routes and different train types may also explain the pattern.</p>',
 'All <b>177,699</b> paired journeys · grouped by scheduled halt count','Vertical axis · gap in percentage points')
 $('.plot').innerHTML=chart({x1:4,y1:30,xt:labs.map((l,i)=>[i,l]),yt:nums([0,10,20,30]),series:[[DATA.stops.map(([i,n,v])=>[i-1,v,fix(v)]),green]],selected:state.halt,aria:'Terminal advantage by scheduled halt count'});
 interactive(0,4,i=>labs[i]+' halts · '+fmt(DATA.stops[i][1])+' runs',i=>refresh('halt',i))
 }
}
const stations=['Lokmanya Tilak Terminus','Thane','Panvel','Roha','Khed','Chiplun','Ratnagiri','Kankavali','Sawantwadi Road','Thivim','Karmali','Madgaon'];
function rq4(){
 const tabs=switcher('all',['Train 11099','All journeys']);
 if(!state.all){
 const a=DATA.trace[state.stop],delay=a[1];
 parts(head('Delay in minutes',tabs)+'<div class="plot"></div>'+range('stop',11,[0,8,10,11],'Explore the route'),
 metric('11099 · '+a[0],Math.abs(delay)+' <small>min '+(delay<0?'early':'late')+'</small>',(state.stop?'Arrival at ':'Departure from ')+stations[state.stop])+detail(['Scheduled',a[2]],['Actual',a[3]])+'<p>From Karmali to Madgaon, the train saved <b>79 minutes</b> in motion. Seven extra minutes at Karmali left <b>72 minutes</b> of net recovery.</p>',
 'LTT Madgaon Express · <b>11 Dec 2026</b> · departure at LTT, then arrivals','Below zero = early · dashed line = 15 min')
 const ticks=[0,8,10,11];
 document.querySelectorAll('.ticks button').forEach((b,i)=>{b.textContent=DATA.trace[ticks[i]][0];b.classList.toggle('sel',ticks[i]===state.stop)});
 $('#rangeVal').textContent=(state.stop+1)+' / 12';$('#range').oninput=e=>{state.stop=+e.target.value;updateStop()};
 function updateStop(){const ar=DATA.trace[state.stop];$('#range').value=state.stop;$('#rangeVal').textContent=(state.stop+1)+' / 12';$('#range').setAttribute('aria-valuetext',stations[state.stop]);document.querySelectorAll('.ticks button').forEach(b=>b.classList.toggle('sel',+b.dataset.v===state.stop));
 $('#side').firstElementChild.outerHTML=metric('11099 · '+ar[0],Math.abs(ar[1])+' <small>min '+(ar[1]<0?'early':'late')+'</small>',(state.stop?'Arrival at ':'Departure from ')+stations[state.stop]);
 $('#side .big').style.color=ar[1]>15?rust:green;
 $('#side .detail').outerHTML=detail(['Scheduled',ar[2]],['Actual',ar[3]]);
 $('.plot').innerHTML=chart({x1:11,y0:-60,y1:36,xt:DATA.trace.flatMap(([st],i)=>innerWidth>900||[0,2,5,8,11].includes(i)?[[i,st]]:[]),yt:nums([-60,-40,-20,0,20]),series:[[DATA.trace.map(([st,v],i)=>[i,v,[2,8,10,11].includes(i)?sign(v):undefined]),green]],selected:state.stop,rule:15,aria:'Train 11099 station delays in schedule order, from one minute late to 49 minutes early.'});
 interactive(0,11,i=>stations[i]+' · '+sign(DATA.trace[i][1])+' min\nScheduled '+DATA.trace[i][2]+' · Actual '+DATA.trace[i][3],i=>{state.stop=i;updateStop()})
 }
 updateStop()
 }else{
 const labs=['Near 60%','Near 80%','Terminal'];
 parts(head('Delay in minutes',tabs)+legend(['Median',green],['75th percentile',blue],['90th percentile',rust])+'<div class="plot"></div><p class="help">Checkpoints follow scheduled journey time. On a 10-hour trip, we look near hours 6 and 8, then at the destination.</p>',
 metric('From 80% to the final stop','80.63%','of journeys reduced their delay.')+detail(['Median change, 60% to 80%','+2 min'],['Median change, 80% to end','−15 min'])+'<p>Of 112,445 journeys late at the 80% mark, <b>49.76%</b> finished on time. A train can gain time and still arrive late.</p>',
 '<b>194,175</b> journeys with all three arrival reports','Changes calculated within each journey');
 const vals=[[18,20,4],[45,50,28],[102,118,104]];
 $('.plot').innerHTML=chart({x1:2,y1:135,xt:labs.map((l,i)=>[i,l]),yt:nums([0,30,60,90,120]),series:vals.map((v,i)=>[v.map((n,j)=>[j,n,n]),[green,blue,rust][i]]),aria:'Median delay rises from 18 to 20 minutes before falling to four.'});
 interactive(0,2,i=>labs[i]+'\nMedian '+vals[0][i]+' min · P75 '+vals[1][i]+' min · P90 '+vals[2][i]+' min')
 }
}

function rq5(){
 const k=state.model,m=DATA.compare[k],labels=['9 Nov','16 Nov','23 Nov','30 Nov'],colors=[grey,blue,green],mods=['M0 · Overall','M1 · Group','M2 · Local'];
 const lines=mods.map((name,i)=>[DATA.weeks.filter(r=>r.model==='M'+i).map((r,j)=>[j,+r.brier,i===k?fix(r.brier,4):undefined]),colors[i]]);
 parts(head('Weekly Brier score','<div class="help">Lower is better ↓</div>')+legend(...mods.map((s,i)=>[s,colors[i]]))+'<div class="plot"></div>'+switcher('model',['M0 Overall','M1 Group','M2 Local']),
 metric(mods[k]+' · pooled error',fix(m.brier,5),['One rate for all arrivals','Train type and journey duration','Train, station and visit number'][k])+detail(['Median extra time',Number(m.median_allow_min)+' min'],['Arrivals within allowance',fix(m.coverage_pct)+'%'])+'<p>M2 had the lowest error in all four weeks. Its average squared error was <b>37.6% lower</b> than M1’s.</p><div class="help">Brier score measures how close predicted probabilities are to the outcomes, scored 1 for on time and 0 for late.</div>',
 '<b>2,699,826</b> later arrivals · forecasts use only earlier completed journeys','Test weeks starting 9 Nov – 30 Nov 2026');
 $('.plot').innerHTML=chart({x1:3,y0:.10,y1:.28,xt:labels.map((l,i)=>[i,l]),yt:[.10,.15,.20,.25].map(n=>[n,n.toFixed(2)]),series:lines,aria:'Weekly Brier scores. M2 has the lowest error across all four weeks.'});
 interactive(0,3,i=>'Week of '+labels[i]+' · '+fmt(DATA.weeks[i*3].arrivals)+' arrivals\n'+mods.map((m,j)=>m+'  '+fix(lines[j][0][i][1],5)).join('\n'))
}
let token=0,current=null,trainRows=null,loaded='',chunk=null;
const source={L:'Local',G:'Group',O:'Overall'},trains=Object.keys(DATA.index).sort();
function clockPlus(str,mins){
 const [h,m]=str.split(':').map(Number),v=h*60+m+mins;
 return String(Math.floor(v/60)%24).padStart(2,'0')+':'+String(v%60).padStart(2,'0')+(v>=1440?' (+'+Math.floor(v/1440)+'d)':'')
}
async function rq6(){
 const nonce=++token,num=state.num,id=num.slice(0,2);
 if(!chunk||loaded!==id){
  $('#panel').innerHTML='<p>Loading station histories…</p>';
  try{
   const raw=Uint8Array.from(atob(DATA.lookup[id]),c=>c.charCodeAt(0));
   const json=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
   if(nonce!==token||page!==6)return;
   loaded=id;chunk=json
  }catch(e){$('#panel').innerHTML='<p>Please open this file in a current version of Chrome, Edge, Firefox or Safari to load the offline histories.</p>';return}
 }
 trainRows=chunk[num];
 if(state.visit<0){
  state.visit=num==='17029'?trainRows.findIndex(r=>r[0]==='HG'&&r[1]===1):0;
  state.extra=trainRows[state.visit][5]
 }
 const a=current=trainRows[state.visit], [st,v,tm,p,med,allow,src,history]=a;
 const options=trainRows.map(([s,v,t],i)=>`<option value="${i}" ${i===state.visit?'selected':''}>${esc(s)} · ${t} · visit ${v}</option>`).join('');
 const max=Math.max(90,allow+15,Math.ceil(history.at(-1)/10)*10);
 const controls=`<div class="entry"><label class="field">Train number or name<input type="search" id="train" autocomplete="off" aria-label="Train number or name" placeholder="Search 10,678 trains" value="${esc(num)}"><div id="suggest"></div></label><label class="field">Station · time (IST) · visit<select id="station">${options}</select></label><button class="plain" id="demo">Reset example</button></div>`;
 parts('<div id="lookup">'+controls+'</div>'+head('Past arrivals by time limit',legend(['Arrived',green],['90% target',rust]))+'<div class="plot" id="curve"></div>'+range('extra',max,[],'Extra time after '+tm),
 metric('By <span id="planned"></span> IST','<span id="share"></span>','<span id="count"></span> past arrival'+(history.length===1?'':'s')+' at '+esc(st)+' · visit '+v)+detail(['On-time forecast · '+source[src[0]],fix(p,1)+'%'],['Median delay · '+source[src[0]],sign(med)+' min'],['Allowance · '+source[src[1]],allow+' min'])+'<div class="control"><button class="primary" id="use">Use '+allow+' min</button><button class="plain" id="fifteen">Try 15 min</button></div><div class="help">'+(src==='LL'?'The allowance targets 90% using this visit’s history.':'Limited history. The model uses broader estimates where indicated. The curve shows this visit only.')+' Allow separate time for changing platforms.</div>',
 '<b>'+esc(num)+' · '+esc(DATA.index[num])+'</b> &nbsp; / &nbsp; '+history.length+' local observation'+(history.length===1?'':'s'),'Historical estimates through 11 Dec 2026 · no live data');
 $('#curve').parentElement.classList.add('planner');
 $('#station').onchange=e=>{state.visit=+e.target.value;state.extra=trainRows[state.visit][5];rq6()};
 $('#demo').onclick=()=>{state.visit=-1;state.num='17029';rq6()};
 $('#use').onclick=()=>refresh('extra',allow);$('#fifteen').onclick=()=>refresh('extra',15);
 const input=$('#train'),box=$('#suggest');
 let pick=-1,choices=[];
 function choose(x){state.num=x;state.visit=-1;rq6()}
 function search(){
  const q=input.value.trim().toUpperCase();pick=-1;
  choices=q?trains.filter(n=>n.startsWith(q)||DATA.index[n].toUpperCase().includes(q)).slice(0,45):['17029','11099'];
  if(Object.hasOwn(DATA.index,q))choices=[q,...choices.filter(n=>n!==q)];
  box.innerHTML=choices.length?choices.map(n=>'<button type="button" data-train="'+esc(n)+'">'+esc(n)+' · '+esc(DATA.index[n])+'</button>').join(''):'<p>No match. Try a train number.</p>'
 }
 input.onfocus=()=>{input.select()};input.oninput=search;
 input.onkeydown=e=>{
  if(e.key==='Escape'){box.innerHTML='';input.value=num;input.blur();return}
  if(e.key==='Enter'){e.preventDefault();if(!box.innerHTML)search();if(choices.length)choose(choices[Math.max(0,pick)]);return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(!box.innerHTML)search();
  pick=Math.max(0,Math.min(choices.length-1,pick+(e.key==='ArrowDown'?1:-1)));
  box.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('hot',i===pick));box.querySelector('.hot')?.scrollIntoView({block:'nearest'})
 };
 box.onclick=e=>{const b=e.target.closest('[data-train]');if(b){e.preventDefault();choose(b.dataset.train)}};
 $('.entry').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget)){box.innerHTML='';input.value=num}};
 input.onblur=e=>{if(!box.contains(e.relatedTarget)){box.innerHTML='';input.value=num}};
 update6()
}
function update6(){
 const [st,v,tm,p,med,allow,src,h]=current,n=state.extra,max=+$('#range').max,lo=Math.min(-5,h[0]-1);
 showRange(n);const count=t=>h.filter(x=>x<=t).length,share=t=>fix(count(t)/h.length*100,1)+'%';
 $('#planned').textContent=clockPlus(tm,n);$('#share').textContent=share(n);$('#count').textContent=count(n)+' of '+h.length;
 const arr=[[lo,0],...Array.from(new Set(h),x=>[x,100*count(x)/h.length]),[max,100]];
 const base=Math.pow(10,Math.floor(Math.log10((max-lo)/5))),unit=base*[1,2,2.5,5,10].find(x=>x*base>=(max-lo)/6);
 const ticks=[];for(let i=Math.ceil(lo/unit)*unit;i<=max;i+=unit)ticks.push(i);
 $('#curve').innerHTML=chart({x0:lo,x1:max,y1:100,xt:nums(ticks),yt:pctTicks([0,25,50,75,100]),series:[[arr,green,false]],step:true,selected:n,h:206,aria:'Cumulative percentage of historical visits arriving by each minute after scheduled time.'});
 interactive(lo,max,t=>sign(t)+' min · '+count(t)+' of '+h.length+' arrivals ('+share(t)+')',t=>refresh('extra',Math.max(0,t)));
 $('#range').setAttribute('aria-valuetext',n+' minutes, '+share(n)+' covered')
}
function recap(){
 $('#view').className='summary';$('#view').innerHTML=[
 ['01 / Along the route','21.43','pts','The destination on-time rate exceeded the intermediate average across 177,699 paired runs.','Compare stops',2],
 ['02 / The last leg','30.63','pts','Punctuality rose from 37.49% to 68.12% between the last two stops on 160,895 journeys.','See recovery',4],
 ['03 / Passenger planning','88.40','%','M2 gave the best probability forecasts. Its time allowances still fell short of 90% coverage on later arrivals.','Try the planner',6]
 ].map(([k,v,u,desc,link,i])=>`<div><div class="micro">${k}</div><div class="sumNum">${v} <small>${u}</small></div><p>${desc}</p><button class="plain" data-go="${i}">${link} →</button></div>`).join('');
 $('#view').insertAdjacentHTML('afterend','<div class="closing"><i>'+icon('train')+'</i><p>For a passenger getting off at Sawantwadi Road, an early finish at Madgaon cannot give back those 28 minutes.</p></div>');
 foot('Sourav Kumar Samant &amp; Diwakar Verma · IIIT Naya Raipur','NTES via pjay-in · 56 observed dates · incomplete intermediate reporting')
}
go(0);
