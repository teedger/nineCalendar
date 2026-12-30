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

// Mongolian strings from i18n/20261230_9calendar_EN-MN_draft.json (built by tools/build_mn.py)
const L={"today": {"ariaLabel": "Өнөөдөр, тооллоор", "heading": "Өнөөдөр, тооллоор", "stripAriaLabel": "81 хоног, нэг дөрвөлжин нь нэг өдөр", "legend": "Нэг дөрвөлжин нь нэг өдөр. Цэнхэр нь өнөөдөр, саарал нь өнгөрсөн. Блок бүрийн дээрх тэмдэг нь зүйр үгийг илтгэнэ. Блок сонгож тухайн есийг уншаарай.", "inSeason": {"count": "{day} /81", "name": "{label}: {title}", "detail": "Есийн {n} дэх өдөр. “{saying}.”"}, "offSeason": {"countOne": "{n} хоног үлдлээ", "countOther": "{n} хоног үлдлээ", "name": "Тоолол эхлээгүй байна", "detail": "Нэгдүгээр ес өвлийн туйл буюу {date}-нд эхэлнэ."}, "facts": {"thisNine": "Энэ ес: {range}", "nextNine": "Дараах ес: {label}, {date}", "nextNineLast": "Дараах ес: Хавар", "daysLeft": "Үлдсэн хоног: {n}", "countBegins": "Тоолол эхлэх: {date}", "coldestStretch": "Хамгийн хүйтэн үе: {range}", "countEnds": "Тоолол дуусах: {date}"}}, "grid": {"heading": "Есөн ес", "text": "Аль ч есийг сонгож бүрэн өгүүллийг уншаарай", "stripButtonAriaLabel": "{label}", "cardAriaLabel": "{label}, {title}. Өгүүллийг унших", "todayStamp": "Өнөөдөр", "cardSaying": "“{saying}.”", "readStory": "Өгүүллийг унших →"}, "story": {"back": "← Нүүр хуудас", "siteName": "Есийн Тоолол", "prev": "‹ Өмнөх", "prevAriaLabel": "Өмнөх ес", "next": "Дараах ›", "nextAriaLabel": "Дараах ес", "kicker": "{label} · {range} · 81-ээс {first}–{last} дэх өдөр", "caption": "{caption} Зүйр үг: “{saying}.”", "facts": {"position": "дэх ес", "firstDay": "эхний өдөр", "status": "төлөв"}, "status": {"passed": "Өнгөрсөн", "now": "Одоо, {n}/9 дэх өдөр", "upcoming": "{n} хоногийн дараа"}}, "stories": {"1": {"deck": "Тоолол жилийн хамгийн урт шөнөөр эхэлнэ. Гэрийн хүйтэн буланд шимийн архи мөс болно.", "body": ["Тоолол өвлийн туйл буюу 12-р сарын 22-нд, жилийн хамгийн урт шөнөөр эхэлдэг. Улаанбаатарт нар есөн цаг хүрэхгүй хугацаанд л гарч, хээр талд гэрэл орой ирж эрт явна.", "Малчид исгэсэн сүүнээс тунгалаг, зөөлөн шимийн архи нэрдэг. Хүч нь архинаас илүү дарсанд ойр тул зүйр үг ч үүнийг онцолдог: нэгдүгээр есөд гэрийн хүйтэн буланд орхисон архи хүртэл хөлдөж мөс болно.", "Энэ бол бэлтгэлийн ес. Түлээ түлшээ хаалганы дэргэд овоолж, малаа салхинаас нөмөртэй өвөлжөөнд оруулж, айлууд шөнөжин зуухаа галлах урт хэмнэлдээ орно."], "caption": "Лонхонд хөлдөж буй шимийн архи. Нэгдүгээр есийн зүйр үг."}, "2": {"deck": "Дахин дахин нэрсэн ч хөлдөнө. Хүйтэн бүрмөсөн тогтжээ.", "body": ["Шимийн архийг дахин нэрэх тусам хүчтэй болж, хөлдөхөд хэцүү болдог. Олон удаа нэрсэн хорз архи хүртэл мөс болох үед хүйтэн бүрмөсөн тогтсоныг хүн бүр мэднэ.", "Шинэ жил энэ есөд таардаг. Хот гэрэлтэй ч хөдөө орон нутагт шөнө −30 °C-ээс хамаагүй доош хүйтрэх нь энгийн бөгөөд хашаа руу харсан цонх бүрийн дотор талд мөсөн хээ ургана.", "Амьдрал гэрт ордог. Зуух өдрийн төв болж, цай чанаж, мах буцалгаж, гутал хатааж, үлгэр яриа эхэлнэ."], "caption": "Цонхны шилээр мөлхөх мөсөн хээ. Хоёрдугаар ес."}, "3": {"deck": "Өвлийн цөм. Хүйтэн залуу үхрийн эврийг хагалж чадна гэдэг.", "body": ["Өвлийн цөм. Хүйтэн гурван настай гунан үхрийн эврийг хөлдөөж хагалж чадна гэдэг. Гунан үхэр бол хараахан хатуужаагүй залуу мал.", "Малчид малаа хашаа хороондоо ойр байлгаж, тэжээлийг нь нэмж, зайлшгүй үед л аян замд гарна. Хүн малын амьсгал агаарт мөс болон унжиж, хөлдүү газар дээгүүр дуу хол сонсогдоно.", "1-р сарын дунд үеийн гурав, дөрөвдүгээр ес уламжлалаар жилийн хамгийн хатуу өдрүүд. Бүх тоолол чухам энэ үеийг тойрон бүтжээ."], "caption": "Гуравдугаар есийн залуу үхэр. Хүйтэн эврийг нь хагална."}, "4": {"deck": "Одоо насанд хүрсэн үхрийн эвэр ч аюулгүй биш. Жилийн хамгийн гүн хүйтэн.", "body": ["Дөрөвдүгээр есөд зүйр үг нэг нас ахина: одоо дөрвөн настай дөнөн үхрийн эвэр ч хөлдөнө. Энэ ес жилийн хамгийн хүйтэн үеийг хаадаг.", "Хатуу өвөл энэ үед зуд нүүрлэж болно: зузаан цас эсвэл мөсөн бүрхүүл бэлчээрийг хааж, мал өвсөндөө хүрч чадахгүй, бүхэл бүтэн сүрэг эрсдэлд орно. Айлууд цаг агаар, өвс тэжээлийн нөөцөө анхааралтай ажиглана.", "Хүйтнээс гадна салхи ч дайсан. Малчид гэрийнхээ хаалгыг урагш харуулж, хойд талд нь цас, эсгий овоолно."], "caption": "Цасан шуурга, буурах мөнгөн ус. Дөрөвдүгээр ес, хамгийн гүн хүйтэн."}, "5": {"deck": "Эргэлтийн цэг. Тавган дээрх будаа зөөлөн хэвээр; хүйтэн ялагдаж эхэллээ.", "body": ["Эргэлтийн цэг. Өдөр туйлынхаас мэдэгдэхүйц уртасч, үдийн наранд бага зэрэг илч орж, тавган дээр орхисон түүхий будаа хөлдөхөө больдог.", "Өвөл хэвээр, шөнө нь хүйтэн. Гэвч зааг давсныг хүн бүр мэднэ: тавдугаар есөөс эхлэн ес бүр өмнөхөөсөө жаахан зөөлөн болно.", "Хүмүүс үүнийг амсхийсэн сэтгэлээр хэлдэг. Айл түлш, хүнс, малаа сайн байлгаад энд хүрсэн бол хамгийн хүнд нь ард хоцорсон гэсэн үг."], "caption": "Будаатай тавгийг ээх нар. Тавдугаар ес, эргэлт."}, "6": {"deck": "Цас нимгэрч, тал дээрх зам дахин цухуйна.", "body": ["Цас нимгэрч, хээр тал дахь нягтарсан зам цас доороос дахин цухуйна. Аян замд гарахад амар болж, газар нутаг өөрийн төрхөө олж эхэлнэ.", "Энэ нь золгох цагт яг таарна. Цагаан сар ихэвчлэн сүүлийн есүүдэд тохиодог бөгөөд айлууд ахмадаа золгохоор орон даяар морьтой, машинтай аялна.", "Ил гарсан зам бол хот суурин, өвөлжөө хаваржаа хоорондын эртний зам, өвлийн аяны түүхүүдэд гардаг тэр л зам."], "caption": "Замаас хайлж буй цасан толбо. Зургаадугаар ес."}, "7": {"deck": "Нар одоо толгодын орой, наран талын энгэрийн цасыг хайлуулна.", "body": ["Нар толгодын орой болон наран талын энгэрийн цасыг хайлуулна. Холоос харахад газар алаг цоог, бор цагаан болно.", "Малчид тэр толбыг уншдаг. Өвөр энгэрийн ил гарсан газар бол анхны ногоо ургах, мал хамгийн түрүүнд очих газар.", "Хөндий цасаа барьсан, гол мөрөн хөлдүү хэвээр. Гэвч толгод бол улирал эргэж буйн холоос харагдах анхны тэмдэг."], "caption": "Толгодын оройн цасан малгай багасна. Долдугаар ес."}, "8": {"deck": "Газар өдөр гэсэж, шөнө дахин хөлдөнө. Алхам бүр шалчигнана.", "body": ["Газар өдөр гэсэж, шөнө дахин хөлдөнө. Зам шавар болж, алхам бүр шалчигнана.", "Замбараагүй ч жилийн хамгийн хүлээлттэй шавар. Мөсөн доогуур ус урсаж, үд дунд хашаа шалбааг болж, зуухны дэргэд хатаасан гутал орой гэхэд шавар болоод ирнэ.", "Төл энэ үеэр гарч эхэлдэг бөгөөд малчид үлдсэн хүйтэн шөнүүдэд хурга ишгээ дулаацуулах гэж олон цагийг өнгөрөөнө."], "caption": "Гэсэж буй шавар дээрх мөр. Наймдугаар ес."}, "9": {"deck": "81 дэх өдөр тоолол дуусна. Хуанлиар бол өвөл өнгөрлөө.", "body": ["81 дэх өдөр тоолол дуусч, хуанлиар бол өвөл өнгөрнө. Есдүгээр ес зүгээр л түүнийг дагаж ирэх дулааны нэрээр нэрлэгддэг.", "Монголын хавар салхитай, хувирамтгай гэдгээрээ алдартай бөгөөд тавдугаар сар хүртэл цасан шуурга шуурч магадгүй. Гэвч урт хүйтэн дууссан бөгөөд өвөлжин зуухны дэргэд ярьсан түүхүүд шинэ жилд үргэлжилнэ.", "Дараа нь тоолол туйлыг хүлээж, дахин эхэлнэ."], "caption": "Шинэ ногоон дээгүүр мандах хаврын нар. Есдүгээр ес."}}, "dates": {"monthsShort": ["1-р сарын", "2-р сарын", "3-р сарын", "4-р сарын", "5-р сарын", "6-р сарын", "7-р сарын", "8-р сарын", "9-р сарын", "10-р сарын", "11-р сарын", "12-р сарын"], "monthsLong": ["1-р сарын", "2-р сарын", "3-р сарын", "4-р сарын", "5-р сарын", "6-р сарын", "7-р сарын", "8-р сарын", "9-р сарын", "10-р сарын", "11-р сарын", "12-р сарын"], "weekdays": ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"], "short": "{month} {day}", "range": "{start} – {end}", "railDate": "Улаанбаатар · {year} оны {month} {day}, {weekday}"}, "status": {"railEditionInSeason": "Өвлийн дугаар · 81-ээс {day} дэх өдөр", "railEditionOffSeason": "Өвлийн дугаар · Нэгдүгээр ес хүртэл {n} хоног", "weatherInSeason": "Цаг агаар: {saying}", "weatherOffSeason": "Цаг агаар: тоолол эхлээгүй байна"}, "errors": {"loadFailed": "Есийг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.", "consoleLoadFailed": "Есийн тоолол: nine-translation.json-г ачаалж чадсангүй"}};
const f=(s,o={})=>s.replace(/\{(\w+)\}/g,(m,k)=>k in o?o[k]:m);
const sp=s=>{const i=s.indexOf(': ');return i<0?[s,'']:[s.slice(0,i),s.slice(i+2)]};
const A=Object.fromEntries(Object.entries(L.stories).map(([k,v])=>[k,{dek:v.deck,b:v.body,fig:v.caption}]));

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
const DAY=864e5,M=L.dates.monthsShort;
const fmt=d=>f(L.dates.short,{month:M[d.getMonth()],day:d.getDate()});
const rg=(a,b)=>f(L.dates.range,{start:fmt(a),end:fmt(b)});
const pick=()=>{const q=new URLSearchParams(location.search).get('date')||(location.hash.match(/^#date-(\d{4}-\d\d-\d\d)$/)||[])[1];if(q){const[y,m,d]=q.split('-').map(Number);return new Date(y,m-1,d)}const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())};
const today=pick();
const sy=(today.getMonth()===11&&today.getDate()>=22)?today.getFullYear():today.getFullYear()-1;
let start=new Date(sy,11,22),idx=Math.round((today-start)/DAY);
let state;
if(idx>=0&&idx<81)state={on:true,day:idx+1,nine:Math.floor(idx/9)+1,inNine:idx%9+1};
else{start=new Date(today.getFullYear(),11,22);state={on:false,until:Math.round((start-today)/DAY),day:0,nine:0}}
const rng=n=>{const a=new Date(start.getTime()+(n-1)*9*DAY),b=new Date(a.getTime()+8*DAY);return[a,b]};

const W=L.dates.weekdays;
document.getElementById('r-date').textContent=f(L.dates.railDate,{year:today.getFullYear(),month:L.dates.monthsLong[today.getMonth()],day:today.getDate(),weekday:W[today.getDay()]});
document.getElementById('r-no').textContent=state.on?f(L.status.railEditionInSeason,{day:state.day}):f(L.status.railEditionOffSeason,{n:state.until});
document.getElementById('d-wx').textContent=state.on?f(L.status.weatherInSeason,{saying:T[state.nine][2]}):L.status.weatherOffSeason;
const big=document.getElementById('t-big'),tt=document.getElementById('t-title'),ts=document.getElementById('t-sub');
const bg=(t,k,v)=>{const[p,q]=t.split(`{${k}}`);return`<small>${p}</small>${v}<small>${q}</small>`};
if(state.on){big.innerHTML=bg(L.today.inSeason.count,'day',state.day);tt.textContent=f(L.today.inSeason.name,{label:T[state.nine][0],title:T[state.nine][1]});ts.textContent=f(L.today.inSeason.detail,{n:state.inNine,saying:T[state.nine][2]})}
else{big.innerHTML=bg(state.until===1?L.today.offSeason.countOne:L.today.offSeason.countOther,'n',state.until);tt.textContent=L.today.offSeason.name;ts.textContent=f(L.today.offSeason.detail,{date:fmt(start)})}
const F=L.today.facts,facts=(state.on?[f(F.thisNine,{range:rg(...rng(state.nine))}),state.nine<9?f(F.nextNine,{label:T[state.nine+1][0],date:fmt(rng(state.nine+1)[0])}):F.nextNineLast,f(F.daysLeft,{n:81-state.day})]:[f(F.countBegins,{date:fmt(start)}),f(F.coldestStretch,{range:rg(rng(3)[0],rng(4)[1])}),f(F.countEnds,{date:fmt(new Date(start.getTime()+80*DAY))})]).map(sp);
document.getElementById('facts').innerHTML=facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
document.getElementById('strip').innerHTML=Array.from({length:9},(_,n)=>`<button data-n="${n+1}" aria-label="${f(L.grid.stripButtonAriaLabel,{label:T[n+1][0]})}">${ic(n+1)}<span class="sq">${Array.from({length:9},(_,k)=>{const d=n*9+k+1;return`<i class="${state.on&&d<state.day?'past':''}${state.on&&d===state.day?'on':''}"></i>`}).join('')}</span></button>`).join('');

const svg=(n,lbl)=>`<svg viewBox="0 0 200 140" role="img" aria-label="${lbl}">${D[n]}</svg>`;
document.getElementById('grid').innerHTML=Object.keys(T).map(n=>{const[a,b]=rng(+n),cls=state.on&&+n===state.nine?' now':state.on&&+n<state.nine?' done':'';return`<button class="nine${cls}" data-n="${n}" aria-label="${f(L.grid.cardAriaLabel,{label:T[n][0],title:T[n][1]})}">
 <span class="top"><span><span class="no">${n}</span>${ic(n)}</span><span>${rg(a,b)}</span></span>
 <span class="stamp">${L.grid.todayStamp}</span><span class="mong" lang="mn-Mong">${T[n][3]}</span>
 ${svg(n,A[n].fig)}<h3>${T[n][1]}</h3><span class="say">${f(L.grid.cardSaying,{saying:T[n][2]})}</span><span class="more">${L.grid.readStory}</span></button>`}).join('');

const art=document.getElementById('art'),front=document.querySelector('body>.paper');let cur=0,last=null;
const open=n=>{n=+n;cur=n;const[a,b]=rng(n),$=i=>document.getElementById(i);
 $('a-kick').textContent=f(L.story.kicker,{label:T[n][0],range:rg(a,b),first:(n-1)*9+1,last:n*9});
 $('a-title').textContent=T[n][1];$('a-deck').textContent=A[n].dek;$('a-mong').textContent=T[n][3];
 $('a-fig').innerHTML=svg(n,A[n].fig);$('a-cap').textContent=f(L.story.caption,{caption:A[n].fig,saying:T[n][2]});
 $('a-body').innerHTML=A[n].b.map((p,i)=>`<p${i?'':' class="drop"'}>${p}</p>`).join('');
 const S=L.story.status,up=f(S.upcoming,{n:Math.round((a-today)/DAY)}),st=state.on?(n<state.nine?S.passed:n===state.nine?f(S.now,{n:state.inNine}):up):up;
 $('a-aside').innerHTML=[[n,f(L.story.facts.position,{n})],[fmt(a),sp(L.story.facts.firstDay)[0]],[st,sp(L.story.facts.status)[0]]].map(([x,y])=>`<div><b>${x}</b><span>${y}</span></div>`).join('');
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

fetch('/mn/nine-translation.json').then(r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()}).then(render)
 .catch(e=>{console.warn(L.errors.consoleLoadFailed,e);document.getElementById('grid').innerHTML=`<p style="padding:16px">${L.errors.loadFailed}</p>`});
})();
