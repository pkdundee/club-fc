// Club FC portraits v5 (QA-324 art sheet): v4 plus face shapes, brows, noses, eye shapes, more hair and hair colours, freckles; coaches with greying, lines, glasses and beards.
// Club FC portraits v4: head-and-shoulders, shaded. Players in kit; coaches older (mid-30s to 50s) in staff wear.
// Stand-in for a commissioned layered avatar kit / facesjs.
(function(){
let uid=0;
const sh=(hex,f)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=v=>Math.round(f<0?v*(1+f):v+(255-v)*f);return '#'+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,'0')).join('')};
const mix=(a,b,t)=>{const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};

function face(o){
 const id='g'+(uid++);const f=o.female;const skin=o.skin,hair=o.hair,coach=o.role==='coach';
 const hairG=coach&&o.grey?mix(hair,'#a8a29e',o.grey):hair;
 const k1=o.k1||'#1e3a8a',k2=o.k2||'#f97316';
 const lip=mix(skin,f?'#b4505e':'#9a5a52',f?.45:.3);
 const iris=o.eyes||'#4b3621';
 const s=[];
 s.push(`<defs>
  <radialGradient id="${id}sk" cx=".38" cy=".34" r=".78"><stop offset="0" stop-color="${sh(skin,.14)}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="${sh(skin,-.2)}"/></radialGradient>
  <linearGradient id="${id}nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sh(skin,-.28)}"/><stop offset=".5" stop-color="${sh(skin,-.1)}"/><stop offset="1" stop-color="${skin}"/></linearGradient>
  <linearGradient id="${id}hr" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${sh(hairG,.22)}"/><stop offset=".5" stop-color="${hairG}"/><stop offset="1" stop-color="${sh(hairG,-.25)}"/></linearGradient>
  <radialGradient id="${id}jr" cx=".45" cy=".25" r=".9"><stop offset="0" stop-color="${sh(o.top||k1,.22)}"/><stop offset=".7" stop-color="${o.top||k1}"/><stop offset="1" stop-color="${sh(o.top||k1,-.3)}"/></radialGradient>
  <radialGradient id="${id}bl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e86a6a" stop-opacity=".22"/><stop offset="1" stop-color="#e86a6a" stop-opacity="0"/></radialGradient>
 </defs>`);
 // ---- back hair (behind head) ----
 const back={
  pony:`<path d="M76 38 C92 40 96 62 90 80 C88 90 82 96 78 92 C84 80 86 62 78 50Z" fill="url(#${id}hr)"/>`,
  long:`<path d="M34 60 C30 30 46 15 60 15 C75 15 91 30 86 60 L90 98 C84 102 78 100 76 96 L78 52 L42 52 L44 96 C42 100 36 102 30 98Z" fill="url(#${id}hr)"/>`,
  bob:`<path d="M33 64 C29 30 45 15 60 15 C75 15 91 30 87 64 C86 72 81 75 78 72 L78 46 L42 46 L42 72 C39 75 34 72 33 64Z" fill="url(#${id}hr)"/>`,
  braids:`<g fill="url(#${id}hr)">${[0,1,2,3,4,5].map(i=>`<ellipse cx="${35-i*.4}" cy="${60+i*7}" rx="3.6" ry="4.4"/><ellipse cx="${85+i*.4}" cy="${60+i*7}" rx="3.6" ry="4.4"/>`).join('')}</g>`,
  afro:`<g fill="url(#${id}hr)">${[[60,26,22],[42,32,14],[78,32,14],[36,46,11],[84,46,11],[50,20,12],[70,20,12]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
  locs:`<g stroke="url(#${id}hr)" stroke-width="3.6" stroke-linecap="round" fill="none">${[36,40,80,84].map((x,i)=>`<path d="M${x} 40 Q${x+(x<60?-3:3)} 62 ${x+(x<60?-2:2)} ${82+(i%2)*6}"/>`).join('')}</g>`,
  curlylong:`<g fill="url(#${id}hr)">${[[34,56,8],[32,70,8],[34,84,7.5],[86,56,8],[88,70,8],[86,84,7.5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
  puff:`<circle cx="60" cy="10" r="12" fill="url(#${id}hr)"/>`,
  manbun:`<circle cx="60" cy="14" r="7" fill="url(#${id}hr)"/>`,
  pixie:'',
  bun:`<circle cx="60" cy="13" r="9.5" fill="url(#${id}hr)"/><circle cx="57" cy="10" r="3" fill="${sh(hairG,.3)}" opacity=".5"/>`};
 if(back[o.style])s.push(back[o.style]);
 // ---- torso ----
 const T=o.top||k1;
 s.push(`<path d="M8 120 C10 100 27 90 49 87.5 L60 95 L71 87.5 C93 90 110 100 112 120Z" fill="url(#${id}jr)"/>`);
 s.push(`<path d="M27 95 C31 104 32 112 31 120 M93 95 C89 104 88 112 89 120" stroke="rgba(0,0,0,.16)" stroke-width="1.2" fill="none"/>`);
 // neck
 const nk=coach&&!f?3.2:coach?1.4:0;   // v2.2: coaches get thicker necks
 s.push(`<path d="M${51.5-nk} 68 L${51.5-nk} 89 Q60 ${95+nk*.4} ${68.5+nk} 89 L${68.5+nk} 68Z" fill="url(#${id}nk)"/>`);
 if(!coach){ // player kit: V collar, sleeve trim, crest, chest number
  s.push(`<path d="M47 87.5 L60 100 L73 87.5" fill="none" stroke="${k2}" stroke-width="4" stroke-linejoin="round"/><path d="M47 87.5 L60 100 L73 87.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>`);
  s.push(`<path d="M14 112 Q22 106 30 104 M106 112 Q98 106 90 104" stroke="${k2}" stroke-width="3" fill="none"/>`);
  s.push(`<path d="M78 101 l5 1.6 v4 c0 3 -2.5 4.8 -5 5.6 c-2.5 -.8 -5 -2.6 -5 -5.6 v-4z" fill="${k2}" stroke="#fff" stroke-width=".7"/>`);
  if(o.num)s.push(`<text x="44" y="113" text-anchor="middle" font-family="Graduate,serif" font-size="10" fill="${k2}" opacity=".95">${o.num}</text>`);
 }else if(o.wear==='polo'){
  s.push(`<path d="M47 86 L60 97 L50 99 L42 91Z M73 86 L60 97 L70 99 L78 91Z" fill="${sh(T,.12)}" stroke="rgba(0,0,0,.18)" stroke-width=".6"/>`);
  s.push(`<path d="M60 97 V112" stroke="rgba(0,0,0,.2)" stroke-width=".8"/><circle cx="60" cy="102" r=".9" fill="#e5e7eb"/><circle cx="60" cy="107" r=".9" fill="#e5e7eb"/>`);
  s.push(`<path d="M80 100 l4 1.3 v3 c0 2.4 -2 3.8 -4 4.5 c-2 -.7 -4 -2.1 -4 -4.5 v-3z" fill="${k2}"/>`);
 }else{ // quarter-zip with lanyard + whistle
  s.push(`<path d="M47 84 L47 91 Q60 96 73 91 L73 84 Q60 89 47 84Z" fill="${sh(T,.1)}" stroke="rgba(0,0,0,.2)" stroke-width=".6"/>`);
  s.push(`<path d="M60 93 V120" stroke="#cbd5e1" stroke-width="1.1"/><rect x="58.6" y="94" width="2.8" height="5" rx="1" fill="#e5e7eb"/>`);
  s.push(`<path d="M18 104 Q30 98 40 96" stroke="${k2}" stroke-width="2.4" fill="none"/><path d="M102 104 Q90 98 80 96" stroke="${k2}" stroke-width="2.4" fill="none"/>`);
  s.push(`<path d="M80 101 l4 1.3 v3 c0 2.4 -2 3.8 -4 4.5 c-2 -.7 -4 -2.1 -4 -4.5 v-3z" fill="${k2}"/>`);
  if(o.whistle)s.push(`<path d="M50 90 Q52 104 57 110 M70 90 Q68 104 63 110" stroke="${k2}" stroke-width="1.2" fill="none"/><rect x="55" y="109" width="10" height="5" rx="2.4" fill="#d1d5db" stroke="#6b7280" stroke-width=".6"/>`);
 }
 const SH={oval:[21.5,56,14,82,4.6],round:[22.6,54,16,80,6],square:[22.2,57,18,81.4,7.5],long:[20.6,58.5,13,85,4.4],heart:[22.4,53,11,82.6,3.4]}[o.shape||'oval'];
 const hw=SH[0]-(f?1:0),y1=SH[1]-(f?1:0),jw=SH[2]-(f?1.4:0),yc=SH[3]-(f?.2:0),cw=SH[4]-(f?1:0),x0=60-hw,x1=60+hw;
 const head=`M${x0} 46 C${x0} 30 ${x0+9.5} 22 60 22 C${x1-9.5} 22 ${x1} 30 ${x1} 46 L${x1} ${y1} C${x1} ${y1+11.5} ${60+jw} ${yc-5} ${60+cw} ${yc-1.4} Q60 ${yc} ${60-cw} ${yc-1.4} C${60-jw} ${yc-5} ${x0} ${y1+11.5} ${x0} ${y1}Z`;
 const eo=hw-21.5;
 // jaw shadow onto neck
 s.push(`<ellipse cx="60" cy="74" rx="${11+(coach?2.4:0)}" ry="4" fill="${sh(skin,-.35)}" opacity=".45"/>`);
 // ---- ears + head ----
 s.push(`<ellipse cx="${37.6-eo}" cy="54" rx="${4.2*(o.ears||1)}" ry="${6.6*(o.ears||1)}" fill="${sh(skin,-.06)}"/><ellipse cx="${38.4-eo}" cy="54" rx="2" ry="3.8" fill="${sh(skin,-.25)}" opacity=".5"/>
  <ellipse cx="${82.4+eo}" cy="54" rx="${4.2*(o.ears||1)}" ry="${6.6*(o.ears||1)}" fill="${sh(skin,-.1)}"/><ellipse cx="${81.6+eo}" cy="54" rx="2" ry="3.8" fill="${sh(skin,-.3)}" opacity=".5"/>`);

 s.push(`<path d="${head}" fill="url(#${id}sk)"/>`);
 if(!coach&&!o.noBlush)s.push(`<ellipse cx="47" cy="62" rx="6" ry="4" fill="url(#${id}bl)"/><ellipse cx="73" cy="62" rx="6" ry="4" fill="url(#${id}bl)"/>`);
 // age detail (coaches): faint lines, a touch heavier lids
 const age=o.age||(coach?45:20),ag=Math.max(0,Math.min(1,(age-28)/24));
 if(coach){s.push(`<path d="M45 57.2 Q49.5 59 54 57.6 M66 57.6 Q70.5 59 75 57.2" stroke="${sh(skin,-.35)}" stroke-width=".55" fill="none" opacity="${(.2+.5*ag).toFixed(2)}"/>`);
  if(age>=34)s.push(`<path d="M53.5 64 Q51.8 68.5 53.6 72 M66.5 64 Q68.2 68.5 66.4 72" stroke="${sh(skin,-.3)}" stroke-width=".7" fill="none" opacity="${(.15+.45*ag).toFixed(2)}"/>`);
  if(age>=42)s.push(`<path d="M50 38 Q60 36.4 70 38 M52 35 Q60 33.8 68 35" stroke="${sh(skin,-.25)}" stroke-width=".5" fill="none" opacity="${(.5*ag).toFixed(2)}"/>`)}
 // ---- eyes ----
 const ES={almond:[1,1,0,0],round:[1.22,1.15,0,0],hooded:[.85,1,1,0],narrow:[.72,.85,0,0],wide:[1,1,0,1.3]}[o.eyeShape||'almond'];
 for(const [cx0,dir] of [[50,-1],[70,1]]){ const cx=cx0+dir*ES[3], ut=52-4.6*ES[0], lb=52+3.6*ES[1];
  s.push(`<path d="M${cx-6} 52 Q${cx} ${ut} ${cx+6} 52 Q${cx} ${lb} ${cx-6} 52Z" fill="#fbfbf8"/>`);
  s.push(`<circle cx="${cx+.3}" cy="52.1" r="2.75" fill="${iris}"/><circle cx="${cx+.3}" cy="52.1" r="2.75" fill="none" stroke="${sh(iris,-.4)}" stroke-width=".5"/><circle cx="${cx+.3}" cy="52.1" r="1.25" fill="#0b0b0b"/><circle cx="${cx+1.2}" cy="51.1" r=".75" fill="#fff"/>`);
  if(ES[2])s.push(`<path d="M${cx-6.6} 50.6 Q${cx} 46.2 ${cx+6.6} 50.4" fill="none" stroke="${sh(skin,-.3)}" stroke-width=".8" opacity=".8"/>`);
  s.push(`<path d="M${cx-6.4} 52 Q${cx} ${ut-.8} ${cx+6.4} 51.6" fill="none" stroke="#2a1d17" stroke-width="${f?1.5:1.15}" stroke-linecap="round"/>`);
  if(f)s.push(`<path d="M${cx+dir*6.2} ${dir>0?51.4:51.8} l${dir*1.8} -1.4" stroke="#2a1d17" stroke-width="1" stroke-linecap="round"/>`);
  s.push(`<path d="M${cx-5} 53.6 Q${cx} 55.8 ${cx+5} 53.6" fill="none" stroke="${sh(skin,-.3)}" stroke-width=".45" opacity=".7"/>`);
  if(coach&&age>=38)s.push(`<path d="M${cx-6} 50.4 Q${cx} 46 ${cx+6} 50" fill="none" stroke="${sh(skin,-.22)}" stroke-width=".7" opacity=".6"/>`);
 }
 // brows
 const bw=f?1.7:2.5,bc=coach&&o.grey>.6?mix(sh(hair,-.15),'#9ca3af',o.grey*.6):sh(hairG,-.15);
 const BR={soft:[0,0,1,0],straight:[1.6,0,1,0],arched:[-1.4,0,.9,0],thick:[0,0,1.6,0],thin:[0,0,.6,0],angled:[-.6,1.6,1.05,0],low:[1,0,1.1,1.4]}[o.brows||'soft'];
 const bA=f?45:45.6,bB=(f?41.8:42.8)+BR[0],bC=f?44:44.4,bY=BR[3];
 s.push(`<path d="M43.5 ${bA+bY} Q49 ${bB+bY} 56 ${bC+bY-BR[1]}" stroke="${bc}" stroke-width="${bw*BR[2]}" fill="none" stroke-linecap="round"/><path d="M64 ${bC+bY-BR[1]} Q71 ${bB+bY} 76.5 ${bA+bY}" stroke="${bc}" stroke-width="${bw*BR[2]}" fill="none" stroke-linecap="round"/>`);
 // nose
 const NS={med:[1,1,0],small:[.8,.85,0],broad:[1.35,1,0],long:[.95,1.18,0],button:[.9,.8,1],straight:[1,1.05,2]}[o.nose||'med'],nw=NS[0],nl=NS[1],ny=63.4+(nl-1)*5;
 s.push(`<path d="M61 53 Q${NS[2]===2?61:61.6} ${53+6.5*nl} ${60+3.4*nw} ${ny-.8}" stroke="${sh(skin,-.28)}" stroke-width=".9" fill="none" opacity=".75"/>
  <path d="M${60-3.6*nw} ${ny} Q${60-2*nw} ${ny+2} 60 ${ny+1.2} Q${60+2*nw} ${ny+2} ${60+3.6*nw} ${ny}" stroke="${sh(skin,-.38)}" stroke-width="1" fill="none" stroke-linecap="round"/>
  <ellipse cx="60" cy="${ny-2}" rx="${2.2*nw}" ry="${NS[2]===1?1.8:1.4}" fill="${sh(skin,.2)}" opacity=".55"/>`);
 if(o.freckles)s.push(`<g fill="${sh(skin,-.32)}" opacity=".55">${[[46,58],[49,60.5],[44,61],[51,57.6],[48,63],[74,58],[71,60.5],[76,61],[69,57.6],[72,63],[57,56],[63,56.4]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${.55+(i%3)*.15}"/>`).join('')}</g>`);
 if(o.mole)s.push(`<circle cx="${o.mole>0?68:52}" cy="66.6" r=".8" fill="${sh(skin,-.5)}" opacity=".8"/>`);
 // mouth
 const mc=70-(o.smile||0);
 s.push(`<path d="M53.6 ${mc} Q57 68.2 60 69.2 Q63 68.2 66.4 ${mc} Q60 71.2 53.6 ${mc}Z" fill="${sh(lip,-.12)}"/>
  <path d="M54 ${mc+.2} Q60 75.2 66 ${mc+.2} Q60 71.6 54 ${mc+.2}Z" fill="${lip}"/><path d="M57 72.2 Q60 73.2 63 72.2" stroke="${sh(lip,.3)}" stroke-width=".7" fill="none" opacity=".7"/>
  <path d="M53.4 ${mc} Q60 71.4 66.6 ${mc}" stroke="${sh(lip,-.4)}" stroke-width=".55" fill="none"/>`);
 // facial hair
 if(o.beard==='stubble')s.push(`<path d="M41 61 C42 72 50 79.5 60 80.5 C70 79.5 78 72 79 61 C77 69 71 73.5 66 74 Q60 76.4 54 74 C49 73.5 43 69 41 61Z" fill="${hairG}" opacity=".28"/><path d="M53.6 66.8 Q60 65 66.4 66.8 Q60 67.4 53.6 66.8Z" fill="${hairG}" opacity=".3"/>`);
 if(o.beard==='beard')s.push(`<path d="M40 58 C40 72 49 82 60 83 C71 82 80 72 80 58 C77 66 72 69.5 66.6 70.4 Q66 75 60 75.6 Q54 75 53.4 70.4 C48 69.5 43 66 40 58Z" fill="url(#${id}hr)" opacity=".95"/><path d="M52.6 67.2 Q60 64.6 67.4 67.2 Q60 67.8 52.6 67.2Z" fill="${hairG}"/>`);
 if(o.beard==='goatee')s.push(`<path d="M54 74 Q60 72.6 66 74 Q66 80.6 60 81.6 Q54 80.6 54 74Z" fill="url(#${id}hr)" opacity=".95"/><path d="M52.6 67.2 Q60 64.6 67.4 67.2 Q60 67.8 52.6 67.2Z" fill="${hairG}"/>`);
 if(o.beard==='moustache')s.push(`<path d="M52.6 67.4 Q56 64.4 60 65.8 Q64 64.4 67.4 67.4 Q64 66.6 60 67.1 Q56 66.6 52.6 67.4Z" fill="${hairG}"/>`);
 // ---- front hair ----
 const H=`fill="url(#${id}hr)"`;
 const front={
  fade:`<path d="M37.6 48 C35.4 26 47 17.4 60 17.4 C73.6 17.4 84.6 26 82.4 48 C80.6 40 77.4 34 71 32 C63 30 52 30.4 47 33.4 C41.6 36.4 39.4 42 37.6 48Z" ${H}/><path d="M38.4 46 L38.6 56 M81.6 46 L81.4 56" stroke="${hairG}" stroke-width="2.4" opacity=".35"/>`,
  buzz:`<path d="M38.6 45 C38.6 27 48.4 20.4 60 20.4 C71.6 20.4 81.4 27 81.4 45 C79.6 36.6 73 31 60 31 C47 31 40.4 36.6 38.6 45Z" ${H} opacity=".92"/>`,
  sidepart:`<path d="M37.4 50 C34.6 26 48 16.4 62 17 C76 17.6 86 28 82.6 50 C81.6 41 79.4 35.6 75.6 33.4 C69.6 30.4 60 33.4 51.6 31.4 C44.6 33.4 39.6 40 37.4 50Z" ${H}/><path d="M50 19.6 Q47 25 46 31" stroke="${sh(hairG,-.35)}" stroke-width=".8" fill="none"/><path d="M58 18 Q70 20 76 28" stroke="${sh(hairG,.35)}" stroke-width="1" fill="none" opacity=".6"/>`,
  receding:`<path d="M38.4 50 C37 34 44 24 52 22.6 C50 27 49.6 30 48 33 C43.6 36.6 40.4 42 38.4 50Z" ${H}/><path d="M81.6 50 C83 34 76 24 68 22.6 C70 27 70.4 30 72 33 C76.4 36.6 79.6 42 81.6 50Z" ${H}/><path d="M52 22.6 Q60 20 68 22.6 Q60 23.6 52 22.6Z" ${H} opacity=".7"/>`,
  curly:`<g ${H}>${[[42,34,7.5],[48,26,8],[58,22,8.5],[68,23,8],[76,29,7.5],[80,38,6.5],[40,42,6],[54,30,6],[66,30,6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>${[[46,24],[60,18],[72,22],[52,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="${sh(hairG,.35)}" opacity=".45"/>`).join('')}`,
  afro:`<path d="M39 44 C42 34 50 30 60 30 C70 30 78 34 81 44 C79 36 70 28 60 28 C50 28 41 36 39 44Z" fill="${hairG}"/>`,
  pony:`<path d="M36.4 52 C33.4 26 47 16 61 16 C76 16 87.4 27 84.4 52 C82.4 40 77.4 32 66 31 C56 30 46 35 40.4 44 C38.4 47 37.4 50 36.4 52Z" ${H}/><path d="M48 21 Q56 28 62 30 M66 19 Q74 25 78 34" stroke="${sh(hairG,.35)}" stroke-width=".9" fill="none" opacity=".6"/><rect x="77" y="36" width="4" height="5" rx="1.4" fill="${k2}" transform="rotate(25 79 38)"/>`,
  bun:`<path d="M37 50 C35 27 48 18 60 18 C73 18 86 27 83 50 C81 40 76 32 60 31 C45 32 39 40 37 50Z" ${H}/><path d="M60 18 V31" stroke="${sh(hairG,-.3)}" stroke-width=".6" opacity=".6"/>`,
  braids:`<path d="M37 52 C35 27 48 17 60 17 C73 17 86 27 83 52 C81 41 76 32 60 31 C45 32 39 41 37 52Z" ${H}/>${[44,50,56,62,68,74].map(x=>`<path d="M${x} ${x<60?22:21} Q${x-2} 30 ${x-4} 38" stroke="${sh(hairG,-.35)}" stroke-width=".7" fill="none" opacity=".7"/>`).join('')}`,
  bob:`<path d="M37 50 C35 27 48 17 61 17 C75 17 86 28 83 50 C80 38 72 33 64 32 C60 36 52 38 44 38 C40 42 38 46 37 50Z" ${H}/>`,
  crop:`<path d="M38.2 47 C37 27 48 19 60 19 C72 19 83 27 81.8 47 C80.4 38 76 33 68 31.6 C62 33 54 33 49 31.4 C43 33.4 39.6 39 38.2 47Z" ${H}/>`,
  quiff:`<path d="M38.4 47 C37 28 46 20 56 15 C66 11.6 78 16 82 26 C83.6 32 83 40 81.6 47 C80 38 76 33 70 31.4 C62 30 52 31 46 33 C42 36 39.6 41 38.4 47Z" ${H}/><path d="M54 17 Q66 13 76 20" stroke="${sh(hairG,.35)}" stroke-width="1" fill="none" opacity=".6"/>`,
  locs:`<path d="M37 50 C35 27 48 17 60 17 C73 17 86 27 83 50 C81 40 75 32 60 31 C45 32 39 40 37 50Z" ${H}/>${[[38,0],[41.5,1],[78.5,1],[82,0]].map(([x,i])=>`<path d="M${x} ${34+i*2} Q${x+(x<60?-1.6:1.6)} 52 ${x+(x<60?-1:1)} ${64+i*6}" stroke="${hairG}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`).join('')}${[46,53,60,67,74].map(x=>`<path d="M${x} 21 Q${x+(x-60)*.25} 27 ${x+(x-60)*.4} 31" stroke="${sh(hairG,.3)}" stroke-width=".8" fill="none" opacity=".55"/>`).join('')}`,
  twists:`<g ${H}>${[[42,36],[47,28],[54,23],[61,21],[68,23],[74,28],[79,35],[50,32],[58,29],[66,30],[44,44],[80,44]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="3.2" ry="5.4" transform="rotate(${(x-60)*1.6} ${x} ${y})"/>`).join('')}</g>`,
  cornrows:`<path d="M38.6 46 C38.6 27 48.4 20.4 60 20.4 C71.6 20.4 81.4 27 81.4 46 C79.6 36.6 73 31 60 31 C47 31 40.4 36.6 38.6 46Z" ${H}/>${[46,53,60,67,74].map(x=>`<path d="M${x} 22 Q${x+(x-60)*.3} 30 ${x+(x-60)*.5} 36" stroke="${sh(hairG,.3)}" stroke-width=".8" stroke-dasharray="1.6 1.2" fill="none" opacity=".6"/>`).join('')}`,
  bald:`<path d="M39 46 C39 30 48 23 60 23 C72 23 81 30 81 46" fill="none" stroke="${sh(skin,.2)}" stroke-width="1.2" opacity=".35"/><path d="M38.6 44 C38 50 38.4 54 38.8 57 M81.4 44 C82 50 81.6 54 81.2 57" stroke="${hairG}" stroke-width="2.4" opacity=".55"/>`,
  pixie:`<path d="M37.6 50 C35 27 48 17 61 17 C75 17 85.6 27 82.6 48 C81 39 77 33 70 32 C64 36 56 38 47 37 C42 40 39 44 37.6 50Z" ${H}/><path d="M48 22 Q58 30 66 33" stroke="${sh(hairG,.35)}" stroke-width=".9" fill="none" opacity=".55"/>`,
  puff:`<path d="M38.6 46 C38.6 27 48.4 20.4 60 20.4 C71.6 20.4 81.4 27 81.4 46 C79.6 36.6 73 31 60 31 C47 31 40.4 36.6 38.6 46Z" ${H}/>`,
  curlylong:`<g ${H}>${[[40,36,7],[46,27,8],[56,22,8],[66,22,8],[75,27,8],[81,36,7],[37,48,6.4],[83,48,6.4]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
  hijab:`<path d="M34 60 C30 26 46 14 60 14 C74 14 90 26 86 60 C86 74 80 84 72 90 L48 90 C40 84 34 74 34 60Z M40 50 C40 36 48 27 60 27 C72 27 80 36 80 50 C80 64 72 76 60 78 C48 76 40 64 40 50Z" fill-rule="evenodd" fill="${o.scarf||k1}"/><path d="M40 50 C40 36 48 27 60 27 C72 27 80 36 80 50" fill="none" stroke="${sh(o.scarf||k1,-.3)}" stroke-width="1.4"/>`,
  manbun:`<path d="M37.6 48 C35.4 26 47 17.4 60 17.4 C73.6 17.4 84.6 26 82.4 48 C80.6 40 77.4 34 71 32 C63 30 52 30.4 47 33.4 C41.6 36.4 39.4 42 37.6 48Z" ${H}/><path d="M48 22 Q60 18 72 22" stroke="${sh(hairG,.35)}" stroke-width=".9" fill="none" opacity=".6"/>`,
  skinfade:`<path d="M38.6 50 C38 42 38.6 36 41 32 L41.6 46 Z M81.4 50 C82 42 81.4 36 79 32 L78.4 46Z" fill="${hairG}" opacity=".16"/><path d="M41.2 40 C40.6 26 49.6 19 60 19 C70.4 19 79.4 26 78.8 40 C75 34.4 68.6 32 60 32 C51.4 32 45 34.4 41.2 40Z" ${H}/><path d="M41.4 39.6 Q60 30.4 78.6 39.6" stroke="${sh(skin,-.15)}" stroke-width=".5" fill="none" opacity=".5"/>`,
  mohawk:`<path d="M38.6 50 C38 40 39 33 42 29 L42.6 46Z M81.4 50 C82 40 81 33 78 29 L77.4 46Z" fill="${hairG}" opacity=".14"/><path d="M52.4 33 C51.6 22 55 15.6 60 14.4 C65 15.6 68.4 22 67.6 33 C64 30.8 56 30.8 52.4 33Z" ${H}/><path d="M60 15 V30" stroke="${sh(hairG,.35)}" stroke-width=".8" opacity=".5"/>`,
  long:`<path d="M36.6 54 C34 27 47 16 60 16 C74 16 86 27 83.4 54 C81 40 74 32 62 31 C60 31 59 33 58 31 C48 32 40 40 36.6 54Z" ${H}/><path d="M60 17 Q59 24 59 31" stroke="${sh(hairG,-.35)}" stroke-width=".8" fill="none"/>`};
 s.push(front[o.style]||'');
 if(o.razor)s.push(`<path d="M${o.razor>0?44.5:75.5} 30.6 L${o.razor>0?40.6:79.4} 36.4 M${o.razor>0?46:74} 32.6 L${o.razor>0?42.4:77.6} 38.2" stroke="${sh(skin,-.05)}" stroke-width=".9" stroke-linecap="round" fill="none"/>`);
 if(coach&&o.grey)s.push(`<path d="M38.4 46 L38.6 56" stroke="#d6d3d1" stroke-width="2.6" opacity=".7"/><path d="M81.6 46 L81.4 56" stroke="#d6d3d1" stroke-width="2.6" opacity=".7"/>`);
 if(o.cap){s.push(`<path d="M36 44 C36 25 47 18 60 18 C73 18 84 25 84 44 Q60 38 36 44Z" fill="${o.cap}"/><path d="M36 44 Q60 37 84 44 Q86 48 80 48 Q60 42 40 48 Q34 48 36 44Z" fill="${sh(o.cap,-.25)}"/><path d="M60 18 V40" stroke="rgba(0,0,0,.2)" stroke-width=".6"/><text x="60" y="34" text-anchor="middle" font-family="Graduate,serif" font-size="8" fill="${k2}">CF</text>`)}
 if(o.headband)s.push(`<path d="M38.4 38 Q60 30 81.6 38 L81.2 42.6 Q60 34.6 38.8 42.6Z" fill="${o.headband}"/>`);
 if(o.glasses==='round')s.push(`<g fill="none" stroke="#7c5a2a" stroke-width="1.05"><circle cx="50" cy="52.4" r="6.4"/><circle cx="70" cy="52.4" r="6.4"/><path d="M56.4 52 Q60 50.2 63.6 52 M43.6 51.4 L38.6 49.6 M76.4 51.4 L81.4 49.6"/></g>`);
 else if(o.glasses==='rimless')s.push(`<g fill="rgba(200,220,255,.12)" stroke="#9ca3af" stroke-width=".6"><rect x="43" y="48" width="14" height="9" rx="4"/><rect x="63" y="48" width="14" height="9" rx="4"/><path d="M57 51 Q60 49.6 63 51 M43 50.4 L38.6 49 M77 50.4 L81.4 49" fill="none"/></g>`);
 else if(o.glasses)s.push(`<g fill="none" stroke="#1f2937" stroke-width="1.15"><rect x="42.6" y="47.4" width="14.6" height="10" rx="3.6"/><rect x="62.8" y="47.4" width="14.6" height="10" rx="3.6"/><path d="M57.2 51 Q60 49.4 62.8 51 M42.6 50.4 L38.6 49 M77.4 50.4 L81.4 49"/></g><path d="M44 49 l4 -1" stroke="#fff" stroke-width=".8" opacity=".6"/>`);
 return s.join('')}
window.faceV4=face;window.faceV5=face;
})();
