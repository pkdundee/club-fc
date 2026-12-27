// 1.32 icon sheet v1 (SCOPE_1.32 item 15, QA-558): the 22 approved icons. Same badge as C.kBadge and C.I131. C.I132[name](size)
(function (C) {
const W='stroke="#fff" fill="none" stroke-linecap="round" stroke-linejoin="round"',dk=(h,f=.68)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
const bd=(c,g)=>s=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><rect x="1.5" y="2.4" width="21" height="21" rx="5.5" fill="${dk(c)}"/><rect x="1.5" y="1.5" width="21" height="21" rx="5.500" fill="${c}"/>${g}</svg>`;
const teeth=Array.from({length:8},(_,i)=>`<rect x="10.400" y="4.200" width="3.200" height="4" rx=".8" fill="#fff" transform="rotate(${i*45} 12 12)"/>`).join('');
const spk='<path d="M5 9.800h2.800L12 6.300v11.400L7.800 14.200H5z" fill="#fff" stroke="#fff" stroke-width="1.200" stroke-linejoin="round"/>';
const cloud=(y=0,f='#fff')=>`<path transform="translate(0 ${y})" d="M7.500 16.500a3.400 3.400 0 0 1-.2-6.800 4.700 4.700 0 0 1 9-.6 3.700 3.700 0 0 1 .4 7.400z" fill="${f}"/>`;
const sun=(x,y,r,f='#fde047')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`+Array.from({length:8},(_,i)=>`<path d="M${x} ${y-r-1.500}v-1.700" stroke="${f}" stroke-width="1.700" stroke-linecap="round" transform="rotate(${i*45} ${x} ${y})"/>`).join('');
C.I132={
 settings:bd('#475569',teeth+'<circle cx="12" cy="12" r="5.200" fill="#fff"/><circle cx="12" cy="12" r="2.200" fill="#475569"/>'),
 soundon:bd('#0891b2',spk+`<path d="M14.700 9.300a4 4 0 0 1 0 5.400M17 7.300a7 7 0 0 1 0 9.400" ${W} stroke-width="1.800"/>`),
 soundoff:bd('#64748b',spk+`<path d="M15 9.800l4.200 4.400M19.200 9.800L15 14.200" ${W} stroke-width="2"/>`),
 profile:bd('#2563eb','<circle cx="12" cy="8.700" r="3.500" fill="#fff"/><path d="M5.200 18.800c0-4 2.800-5.900 6.800-5.900s6.800 1.900 6.800 5.900z" fill="#fff"/>'),
 help:bd('#1d4ed8',`<path d="M8.800 9.300a3.300 3.300 0 1 1 4.900 2.900c-1.200.7-1.700 1.200-1.700 2.400" ${W} stroke-width="2.500"/><circle cx="12" cy="17.700" r="1.500" fill="#fff"/>`),
 refresh:bd('#16a34a',`<path d="M17.700 10.300A6 6 0 0 0 6.900 9M6.300 13.700A6 6 0 0 0 17.100 15" ${W} stroke-width="2.300"/><path d="M18.600 6.300v4.600h-4.600zM5.400 17.700v-4.600H10z" fill="#fff"/>`),
 tier:bd('#d97706','<path d="M4.500 18.500v-4h5v-4h5v-4h5v12z" fill="#fff" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>'),
 camp:bd('#15803d','<path d="M12 6.200L4.300 18h15.400z" fill="#fff" stroke="#fff" stroke-width="1.200" stroke-linejoin="round"/><path d="M12 11.500L8.900 18.300h6.200z" fill="#15803d"/><path d="M12 6.500V4M12 4l3 1.100-3 1.100" stroke="#fff" stroke-width="1.200" fill="#fff" stroke-linejoin="round"/>'),
 agency:bd('#0e7490',`<circle cx="12" cy="12" r="7" ${W} stroke-width="1.700"/><path d="M5.200 12h13.600M12 5c-4 4-4 10 0 14M12 5c4 4 4 10 0 14" ${W} stroke-width="1.500"/>`),
 talk:bd('#7c3aed','<path d="M7 5.800h10a2.200 2.200 0 0 1 2.200 2.200v5a2.200 2.200 0 0 1-2.200 2.200h-4.200L9 18.700v-3.500H7A2.200 2.200 0 0 1 4.800 13V8A2.200 2.200 0 0 1 7 5.800z" fill="#fff"/><circle cx="8.800" cy="10.500" r="1.100" fill="#7c3aed"/><circle cx="12" cy="10.500" r="1.100" fill="#7c3aed"/><circle cx="15.200" cy="10.500" r="1.100" fill="#7c3aed"/>'),
 captain:bd('#eab308',`<path d="M15.800 8.400a5 5 0 1 0 0 7.200" stroke="#172033" stroke-width="3.100" fill="none" stroke-linecap="round"/>`),
 map:bd('#b91c1c','<path d="M12 4.300a5.600 5.600 0 0 0-5.600 5.600c0 4 5.600 9.600 5.600 9.600s5.600-5.600 5.600-9.600A5.600 5.600 0 0 0 12 4.300z" fill="#fff"/><circle cx="12" cy="9.900" r="2.200" fill="#b91c1c"/>'),
 warning:bd('#f59e0b','<path d="M12 5L4.200 18.200h15.600z" fill="#fff" stroke="#fff" stroke-width="1.600" stroke-linejoin="round"/><path d="M12 9.400v4.200" stroke="#b45309" stroke-width="2.100" stroke-linecap="round"/><circle cx="12" cy="16.300" r="1.200" fill="#b45309"/>'),
 edit:bd('#475569','<path d="M5.500 18.500l1-4L15.200 5.800a1.500 1.500 0 0 1 2.100 0l.9.900a1.500 1.500 0 0 1 0 2.100L9.500 17.500z" fill="#fff" stroke="#fff" stroke-width=".8" stroke-linejoin="round"/><path d="M13.700 7.300l3 3" stroke="#475569" stroke-width="1.300"/>'),
 remove:bd('#dc2626',`<path d="M7 9h10l-.8 9.300a1.200 1.200 0 0 1-1.200 1.100H9a1.200 1.200 0 0 1-1.200-1.100z" fill="#fff"/><path d="M5.800 7.200h12.400M10 7V5.400h4V7" ${W} stroke-width="1.700"/><path d="M10.300 11.500v5M13.700 11.500v5" stroke="#dc2626" stroke-width="1.300" stroke-linecap="round"/>`),
 pause:bd('#1d6fd0','<rect x="7" y="6.300" width="3.700" height="11.400" rx="1.200" fill="#fff"/><rect x="13.300" y="6.300" width="3.700" height="11.400" rx="1.200" fill="#fff"/>'),
 skip:bd('#1d6fd0','<path d="M6 6.800l8 5.200-8 5.200z" fill="#fff" stroke="#fff" stroke-width="1.300" stroke-linejoin="round"/><rect x="15.300" y="6.300" width="3" height="11.400" rx="1.100" fill="#fff"/>'),
 clear:bd('#0ea5e9',sun(12,12,3.700)),
 mild:bd('#38a0dc',sun(9,8.800,2.700)+cloud(2)),
 rain:bd('#475f86',cloud(-2.300)+`<path d="M8.500 16.200l-1 2.600M12.300 16.200l-1 2.600M16.100 16.200l-1 2.600" stroke="#7dd3fc" stroke-width="1.900" stroke-linecap="round"/>`),
 wind:bd('#0d9488',`<path d="M4.800 9.300h8.700a2.200 2.200 0 1 0-2.100-2.900M4.800 12.500h11.700a2.300 2.300 0 1 1-2.200 3M4.800 15.700h5.700" ${W} stroke-width="1.900"/>`),
 night:bd('#1e2a5a','<path d="M13.600 5.200a7 7 0 1 0 5.200 9.600 5.800 5.800 0 0 1-5.200-9.600z" fill="#fde68a"/><path d="M17 5.500l.6 1.500 1.500.6-1.500.6-.6 1.500-.6-1.500-1.500-.6 1.500-.6z" fill="#fff"/>')};
})(window.CFC);
