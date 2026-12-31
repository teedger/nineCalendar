// Nine Calendar: newspaper front page.
// Built from the approved sample design/newspaper-sample.html (18 Dec 2026): ink drawings,
// the Today box, the 3x3 grid of the nine and the article page.
(()=>{
// Ink drawings, one per nine (200x140), plus small icons
const snow=(n,seed=1)=>{let s=seed,o='';const r=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<n;i++)o+=`<circle class="fall" style="--d:${(4+r()*4).toFixed(1)}s;--w:-${(r()*8).toFixed(1)}s;--x:${(-20+r()*14).toFixed(0)}px" cx="${(r()*200).toFixed(0)}" cy="0" r="${(0.8+r()*1.4).toFixed(1)}" fill="currentColor" opacity=".7"/>`;return o};
const flake=(cx,cy,R,cls)=>{let o=`<g class="${cls}">`;for(let a=0;a<6;a++){const t=a*Math.PI/3,c=Math.cos(t),s=Math.sin(t),p=(k)=>[cx+c*R*k,cy+s*R*k];const[x1,y1]=p(1),[bx,by]=p(.55);const b=.28*R;o+=`<path class="ln bl" d="M${cx} ${cy}L${x1.toFixed(1)} ${y1.toFixed(1)}M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(t+.8)*b).toFixed(1)} ${(Math.sin(t+.8)*b).toFixed(1)}M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(t-.8)*b).toFixed(1)} ${(Math.sin(t-.8)*b).toFixed(1)}"/>`}return o+'</g>'};
const ox=(big)=>{const h=big?1.25:1;return `<g class="shiv">
 <path class="ln" d="M${100-34*h} 52 C${100-60*h} 50 ${100-66*h} 30 ${100-56*h} ${18}"/><path class="ln" d="M${100+34*h} 52 C${100+60*h} 50 ${100+66*h} 30 ${100+56*h} 18"/>
 <path class="ln pap" d="M70 50q30-14 60 0l-6 46q-24 20-48 0z"/>
 <path class="ln pap" d="M70 54l-14 8 14 6M130 54l14 8-14 6"/>
 <circle cx="88" cy="66" r="2" fill="currentColor"/><circle cx="112" cy="66" r="2" fill="currentColor"/>
 <path class="ln" d="M90 96q10 6 20 0"/><path class="th" d="M84 52q16-6 32 0M86 58q14-4 28 0"/></g>
 <path class="ln bl draw" style="--l:40;--d:3.5s" d="M${100-50*h} ${big?30:34}l5 3-4 4 6 3-4 4"/>
 <path class="ln bl draw" style="--l:40;--d:3.5s;--w:1.2s" d="M${100+50*h} ${big?30:34}l-5 3 4 4-6 3 4 4"/>
 <g class="th bl"><circle class="puff" cx="94" cy="108" r="4"/><circle class="puff" style="--w:1.5s" cx="106" cy="108" r="4"/></g>`};

const D={
1:`<path class="ln" d="M20 128h160"/>
 <path class="ln pap" d="M91 14h18v20c11 6 15 14 15 26v60a6 6 0 0 1-6 6H82a6 6 0 0 1-6-6V60c0-12 4-20 15-26z"/>
 <path class="th" d="M91 22h18"/><rect x="80" y="70" width="40" height="52" class="blf" opacity=".15"/>
 <path class="ln bl draw" style="--l:60" d="M100 74v44M84 96h32M88 82l24 28M112 82l-24 28"/>
 <path class="ln bl draw" style="--l:30;--w:1.5s" d="M92 74l8 6 8-6M92 118l8-6 8 6"/>
 <path class="th" d="M84 52q-4 10 0 16" />
 <g class="ln br"><path d="M36 128v-30M28 104l8-6 8 8M150 128v-22M150 112l-8-6"/></g>${snow(16,3)}`,
2:`<rect class="ln pap" x="44" y="10" width="112" height="118"/><path class="ln" d="M100 10v118M44 69h112"/>
 <g class="th bl"><path class="draw" style="--l:90" d="M44 128c16-12 18-30 40-34M60 128c4-10 10-14 20-16M44 108c10-4 14-12 26-14"/>
 <path class="draw" style="--l:90;--w:1s" d="M156 10c-16 12-18 30-40 34M140 10c-4 10-10 14-20 16M156 30c-10 4-14 12-26 14"/>
 <path class="draw" style="--l:90;--w:2s" d="M156 128c-14-10-16-24-34-30M138 128c-2-8-8-12-16-14"/></g>
 ${flake(72,40,16,'spin')}${flake(128,98,12,'spin')}`,
3:`<path class="ln" d="M10 128h180"/>${ox(false)}${snow(14,7)}`,
4:`<path class="ln" d="M10 128h180"/>${ox(true)}
 <g class="th"><path class="wind" d="M0 30h40"/><path class="wind" style="--w:.4s;--d:1.1s" d="M0 56h28"/><path class="wind" style="--w:.9s" d="M0 84h48"/><path class="wind" style="--w:.2s;--d:1.7s" d="M0 112h34"/><path class="wind" style="--w:1.2s;--d:1s" d="M0 18h22"/></g>
 <rect class="ln pap" x="172" y="24" width="12" height="86" rx="6"/><circle class="ln blf" cx="178" cy="114" r="9"/><rect class="blf merc" x="175.5" y="40" width="5" height="70"/>
 <path class="th" d="M166 40h5M166 60h5M166 80h5M166 100h5"/>${snow(24,11)}`,
5:`<path class="ln" d="M20 128h160"/>
 <g class="rays"><path class="ln br" d="M160 14v-8M160 50v8M142 32h-8M178 32h8M147 19l-5-5M173 45l5 5M173 19l5-5M147 45l-5 5"/></g><circle class="ln brf" cx="160" cy="32" r="11" opacity=".9"/>
 <path class="ln pap" d="M46 86h108q-6 38-54 38T46 86z"/><path class="th" d="M60 100h80M68 112h64"/>
 <g class="ln">${Array.from({length:13},(_,i)=>`<ellipse cx="${60+i*6.7}" cy="${84-Math.sin(i/12*Math.PI)*16}" rx="4" ry="2" transform="rotate(${(i*37)%60-30} ${60+i*6.7} ${84-Math.sin(i/12*Math.PI)*16})" class="pap"/>`).join('')}</g>
 <g class="th br"><path class="rise" d="M80 62c-4-6 4-10 0-16"/><path class="rise" style="--w:1s" d="M100 58c-4-6 4-10 0-16"/><path class="rise" style="--w:2s" d="M120 62c-4-6 4-10 0-16"/></g>`,
6:`<path class="ln" d="M0 46h200"/><path class="ln br" d="M14 46l10-10 8 10M168 46l8-12 10 12"/>
 <path class="ln" d="M94 46L30 140M106 46l64 94"/>
 <path class="ln br dash" stroke-dasharray="8 6" d="M100 48v92"/>
 <g class="ln pap"><ellipse class="melt" style="transform-origin:70px 100px" cx="70" cy="100" rx="22" ry="7"/><ellipse class="melt" style="transform-origin:128px 80px;animation-delay:-2s" cx="128" cy="80" rx="16" ry="5"/><ellipse class="melt" style="transform-origin:108px 120px;animation-delay:-4s" cx="108" cy="120" rx="26" ry="8"/><ellipse class="melt" style="transform-origin:90px 66px;animation-delay:-1s" cx="90" cy="66" rx="12" ry="3.5"/></g>
 <path class="th" d="M10 70h40M150 64h40M6 104h30M168 110h28"/>`,
7:`<circle class="ln brf sunup" cx="150" cy="44" r="13"/>
 <path class="ln pap" d="M0 118L46 52l38 40 30-30 36 34 22-20 28 24v40H0z"/>
 <path class="pap ln cap" d="M38 64l8-12 9 9-6 4z"/><path class="pap ln cap" style="animation-delay:-2s" d="M107 70l7-8 8 8-7 3z"/><path class="pap ln cap" style="animation-delay:-4s" d="M166 92l6-6 7 6-6 3z"/>
 <g class="th br"><path d="M30 100l10-8M60 96l12-10M120 96l12-12M90 104l8-6M150 108l10-8"/></g>
 <path class="ln" d="M0 132h200"/>`,
8:`<path class="ln" d="M0 60h200"/><g class="th br"><path d="M10 74q10-4 20 0t20 0M70 90q10-4 20 0t20 0M130 76q10-4 20 0t20 0M20 110q10-4 20 0t20 0M110 118q10-4 20 0t20 0"/></g>
 ${[[30,112],[62,96],[94,114],[126,98],[158,116]].map(([x,y],i)=>`<g class="step" style="--w:${i*0.8}s"><path class="ln brf" d="M${x} ${y}c-6-2-7-12-2-16 5-3 9 3 8 9-1 5-3 8-6 7z"/><circle class="brf" cx="${x+1}" cy="${y+6}" r="3"/></g><ellipse class="th ring" style="--w:${i*0.8}s" cx="${x+2}" cy="${y-2}" rx="10" ry="4"/>`).join('')}
 <path class="ln br" d="M170 60v-26M162 40l8 4 8-8"/>`,
9:`<g class="sunup"><g class="rays"><path class="ln br" d="M100 12v-8M100 80v8M66 46h-8M134 46h8M76 22l-6-6M124 70l6 6M124 22l6-6M76 70l-6 6"/></g><circle class="ln brf" cx="100" cy="46" r="20"/></g>
 <rect x="0" y="96" width="200" height="50" fill="var(--bg)"/><path class="ln" d="M0 96h200"/>
 ${Array.from({length:14},(_,i)=>`<path class="ln grow" style="--w:${(i%5)*0.4}s;stroke:light-dark(#4f7a3a,#9cc985)" d="M${10+i*13.5} 130q${i%2?3:-3}-8 0-${10+(i*7)%9}"/>`).join('')}
 <path class="ln" d="M0 132h200"/>
 <g class="th"><path class="fly" d="M10 40l5 3 5-3"/><path class="fly" style="--w:3s" d="M10 60l4 2 4-2"/><path class="fly" style="--w:6s" d="M10 30l5 3 5-3"/></g>`
};
window.NINE_ART=D; // the share video (share.js) draws these too


const A={
1:{dek:"The count opens on the longest night. In the coldest corner of the ger, the household spirit turns to ice.",
 b:["The count opens on the solstice, 22 December, the longest night of the year. In Ulaanbaatar the sun is up for less than nine hours, and on the steppe the light comes late and leaves early.",
 "Herders distil a clear, mild spirit from fermented milk. It is gentle stuff, closer in strength to wine than to vodka, and that is the point of the saying: in the first nine, even the household spirit left in a cold corner of the ger freezes solid.",
 "This is the nine of getting ready. Fuel is stacked by the door, animals are moved to winter camps sheltered from the wind, and families settle into the long routine of feeding the stove through the night."],
 fig:"Milk vodka freezing in its bottle. Folk saying of the First Nine."},
2:{dek:"Distil it again and again, and it still freezes. The cold has settled in for good.",
 b:["Distil milk vodka once more and it grows stronger; distil it four times and it becomes hard to freeze. When even that quadruple-distilled spirit turns to ice, people know the cold has settled in for good.",
 "The New Year falls in this nine. Cities light up, but across the countryside nights far below −30 °C are normal, and frost ferns climb the inside of every window that faces the yard.",
 "Life moves indoors. The ger stove is the centre of the day: tea is boiled, meat is cooked, boots are dried and stories begin."],
 fig:"Frost creeping across a window pane. Second Nine."},
3:{dek:"The heart of winter. The saying goes that the frost can crack the horns of a young ox.",
 b:["The heart of winter. The saying goes that the cold can freeze and crack the horns of a three-year-old ox, an animal still young and not yet hardened.",
 "Herders keep their animals close to shelter, feed them more, and travel only when they must. The breath of people and animals hangs in the air as ice, and sounds carry far across the frozen ground.",
 "The third and fourth nines, in the middle of January, are traditionally the hardest days of the year. This is the stretch that the whole count is built around."],
 fig:"A young ox in the third nine. Frost cracks its horns."},
4:{dek:"Now even a grown ox’s horns are not safe. The deepest cold of the year.",
 b:["The fourth nine moves the saying up a year: now the cold can crack the horns of a four-year-old ox, a grown animal. It closes the coldest stretch of the year.",
 "In a hard winter this is when a dzud can strike: deep snow or ice locks the pasture away, animals cannot reach the grass, and whole herds are at risk. Families watch the weather and the hay store closely.",
 "Wind is the enemy as much as the frost. Herders face their ger doors to the south and pile snow and felt against the north side."],
 fig:"Blizzard and falling mercury. Fourth Nine, the deepest cold."},
5:{dek:"The turning point. Rice left out on a plate stays soft; the cold has started to lose.",
 b:["The turning point. The days are clearly longer than at the solstice and the midday sun has a little warmth in it, enough that raw rice left out on a plate no longer freezes.",
 "It is still winter, and the nights are bitter. But everyone knows the line has been crossed: from the fifth nine on, each nine is a little kinder than the one before.",
 "People say it with relief. If the household has made it this far with fuel, food and animals in good shape, the worst is behind them."],
 fig:"Sun on a bowl of rice. Fifth Nine, the turn."},
6:{dek:"Snow thins and the packed tracks across the steppe show through again.",
 b:["Snow thins and the packed tracks across the steppe show through again. Travel gets easier, and the land starts to look like itself.",
 "It comes just in time for visiting. Tsagaan Sar, the Lunar New Year, usually falls in the later nines, and families ride and drive across the country to greet their elders.",
 "The roads that appear are the old routes between camps and towns, the same ones the stories of winter travel are told about."],
 fig:"Snow patches melting off the road. Sixth Nine."},
7:{dek:"The sun now melts the snow on the tops of hills and on the slopes that face it.",
 b:["The sun now melts snow on the tops of hills and on slopes that face it. From a distance the land turns patchy, brown and white.",
 "Herders read those patches. Bare ground on the south slopes is where the first grass will be, and where the animals will go first.",
 "The valleys still hold their snow, and the rivers stay frozen. But the hills are the first sign, visible from far away, that the season is turning."],
 fig:"Snow caps shrinking on the hilltops. Seventh Nine."},
8:{dek:"The ground thaws by day and freezes by night. Every footstep squelches.",
 b:["The ground thaws by day and freezes again by night. Paths turn to mud, and every footstep squelches.",
 "It is messy, and it is the most welcome mud of the year. Water runs under the ice, the yard fills with puddles at noon, and boots dried by the stove come back caked by evening.",
 "Young animals are born around this time, and herders spend long hours keeping lambs and kids warm through the cold nights that remain."],
 fig:"Footprints in the thawing mud. Eighth Nine."},
9:{dek:"On day 81 the count ends. By the calendar, winter is over.",
 b:["On day 81 the count ends and, by the calendar, winter is over. The ninth nine is named simply for the warmth that arrives with it.",
 "Mongolian spring is famously windy and changeable, and snowstorms can still blow in until May. But the long cold is done, and the stories told by the stove all winter are carried into a new year.",
 "Then the count waits for the solstice, and starts again."],
 fig:"The spring sun over new grass. Ninth Nine."}
};

const I={1:'M10 3h4v4c2 1 3 3 3 5v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-8c0-2 1-4 3-5zM10 5h4',
2:'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M10 4l2 2 2-2M10 20l2-2 2 2',
3:'M5 4c0 4 2 6 4 6M19 4c0 4-2 6-4 6M8 9h8l-1.5 10h-5z',
4:'M3 3c0 6 3 7 5 7M21 3c0 6-3 7-5 7M8 9h8l-1.5 10h-5zM2 16h3M19 16h3',
5:'M3 12h18a9 7 0 0 1-18 0zM8 9q2-3 4 0t4 0',
6:'M10 3L5 21M14 3l5 18M12 5v2M12 10v3M12 16v3',
7:'M2 20l7-11 4 5 3-3 6 9zM7 12l2-3 2 2',
8:'M8 3c-2 0-3 3-2 6s3 3 4 0 0-6-2-6zM16 11c-2 0-3 3-2 6s3 3 4 0 0-6-2-6z',
9:'M12 8a4 4 0 1 0 0.01 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M5 19l1.5-1.5'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;

// Everything below uses the names, sayings and Mongolian script from nine-translation.json:
// T[n] = [label, title, saying, Mongolian script]
const render=T=>{
const DAY=864e5,M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt=d=>`${d.getDate()} ${M[d.getMonth()]}`;
const pick=()=>{const q=new URLSearchParams(location.search).get('date')||(location.hash.match(/^#date-(\d{4}-\d\d-\d\d)$/)||[])[1];if(q){const[y,m,d]=q.split('-').map(Number);return new Date(y,m-1,d)}const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
const today=pick();
const sy=(today.getMonth()===11&&today.getDate()>=22)?today.getFullYear():today.getFullYear()-1;
let start=new Date(sy,11,22),idx=Math.round((today-start)/DAY);
let state;
if(idx>=0&&idx<81)state={on:true,day:idx+1,nine:Math.floor(idx/9)+1,inNine:idx%9+1};
else{start=new Date(today.getFullYear(),11,22);state={on:false,until:Math.round((start-today)/DAY),day:0,nine:0}}
const rng=n=>{const a=new Date(start.getTime()+(n-1)*9*DAY),b=new Date(a.getTime()+8*DAY);return[a,b]};

const W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
document.getElementById('r-date').textContent=`Ulaanbaatar · ${W[today.getDay()]}, ${today.getDate()} ${['January','February','March','April','May','June','July','August','September','October','November','December'][today.getMonth()]} ${today.getFullYear()}`;
document.getElementById('r-no').textContent=state.on?`Winter edition · Day ${state.day} of 81`:`Winter edition · ${state.until} days to the first nine`;
document.getElementById('d-wx').textContent=state.on?T[state.nine][2].toLowerCase():'the count has not begun';
const big=document.getElementById('t-big'),tt=document.getElementById('t-title'),ts=document.getElementById('t-sub');
if(state.on){big.innerHTML=`${state.day}<small>of 81</small>`;tt.textContent=`${T[state.nine][0]}: ${T[state.nine][1]}`;ts.textContent=`Day ${state.inNine} of 9. “${T[state.nine][2]}.”`}
else{big.innerHTML=`${state.until}<small>${state.until===1?'day':'days'} to go</small>`;tt.textContent='The count has not begun';ts.textContent=`The First Nine starts on ${fmt(start)}, the winter solstice.`}
const facts=state.on?[['This nine',`${fmt(rng(state.nine)[0])} – ${fmt(rng(state.nine)[1])}`],['Next nine',state.nine<9?`${T[state.nine+1][0]}, ${fmt(rng(state.nine+1)[0])}`:'Spring'],['Days left',`${81-state.day}`]]:[['Count begins',fmt(start)],['Coldest stretch',`${fmt(rng(3)[0])} – ${fmt(rng(4)[1])}`],['Count ends',fmt(new Date(start.getTime()+80*DAY))]];
document.getElementById('facts').innerHTML=facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
document.getElementById('strip').innerHTML=Array.from({length:9},(_,n)=>`<button data-n="${n+1}" aria-label="${T[n+1][0]}">${ic(n+1)}<span class="sq">${Array.from({length:9},(_,k)=>{const d=n*9+k+1;return`<i class="${state.on&&d<state.day?'past':''}${state.on&&d===state.day?'on':''}"></i>`}).join('')}</span></button>`).join('');

const svg=(n,lbl)=>`<svg viewBox="0 0 200 140" role="img" aria-label="${lbl}">${D[n]}</svg>`;
document.getElementById('grid').innerHTML=Object.keys(T).map(n=>{const[a,b]=rng(+n),cls=state.on&&+n===state.nine?' now':state.on&&+n<state.nine?' done':'';return`<button class="nine${cls}" data-n="${n}" aria-label="${T[n][0]}, ${T[n][1]}. Read the story">
 <span class="top"><span><span class="no">${n}</span>${ic(n)}</span><span>${fmt(a)} – ${fmt(b)}</span></span>
 <span class="stamp">Today</span><span class="mong" lang="mn-Mong">${T[n][3]}</span>
 ${svg(n,A[n].fig)}<h3>${T[n][1]}</h3><span class="say">“${T[n][2]}.”</span><span class="more">Read the story →</span></button>`}).join('');

const art=document.getElementById('art'),front=document.querySelector('body>.paper');let cur=0,last=null;
const open=n=>{n=+n;cur=n;const[a,b]=rng(n),$=i=>document.getElementById(i);
 $('a-kick').textContent=`${T[n][0]} · ${fmt(a)} – ${fmt(b)} · Days ${(n-1)*9+1}–${n*9} of 81`;
 $('a-title').textContent=T[n][1];$('a-deck').textContent=A[n].dek;$('a-mong').textContent=T[n][3];
 $('a-fig').innerHTML=svg(n,A[n].fig);$('a-cap').textContent=`${A[n].fig} The saying: “${T[n][2]}.”`;
 $('a-body').innerHTML=A[n].b.map((p,i)=>`<p${i?'':' class="drop"'}>${p}</p>`).join('');
 const st=state.on?(n<state.nine?'Passed':n===state.nine?`Now, day ${state.inNine} of 9`:`Starts in ${Math.round((a-today)/DAY)} days`):`Starts in ${Math.round((a-today)/DAY)} days`;
 $('a-aside').innerHTML=[[n,'of nine'],[`${fmt(a)}`,'first day'],[st,'status']].map(([x,y])=>`<div><b>${x}</b><span>${y}</span></div>`).join('');
 $('a-prev').disabled=n===1;$('a-next').disabled=n===9;
 if(!art.classList.contains('open')){last=document.activeElement;art.classList.add('open');front.inert=true;document.body.style.overflow='hidden'}
 art.scrollTop=0;$('a-close').focus();if(location.hash!=='#nine-'+n)history.replaceState(null,'','#nine-'+n)};
const close=()=>{art.classList.remove('open');front.inert=false;document.body.style.overflow='';history.replaceState(null,'',location.pathname+location.search);last?.focus()};
document.getElementById('grid').addEventListener('click',e=>{const b=e.target.closest('.nine');if(b)open(b.dataset.n)});
document.getElementById('strip').addEventListener('click',e=>{const b=e.target.closest('button');if(b)open(b.dataset.n)});
document.getElementById('a-close').addEventListener('click',close);
document.getElementById('a-prev').addEventListener('click',()=>cur>1&&open(cur-1));
document.getElementById('a-next').addEventListener('click',()=>cur<9&&open(cur+1));
addEventListener('keydown',e=>{if(!art.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'&&cur>1)open(cur-1);if(e.key==='ArrowRight'&&cur<9)open(cur+1)});
const route=()=>{const m=location.hash.match(/^#nine-([1-9])$/);if(m)open(m[1]);else if(art.classList.contains('open'))close()};
addEventListener('hashchange',route);route();
};

fetch('nine-translation.json').then(r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()}).then(render)
 .catch(e=>{console.warn('Nine Calendar: could not load nine-translation.json',e);document.getElementById('grid').innerHTML='<p style="padding:16px">The nine could not be loaded. Please reload the page.</p>'});
})();
