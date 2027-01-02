/* Wind Atlas. The legacy campaign does not share a write key with this
 * journal. Trial is a separate in-memory game and never opens a real save. */
(()=>{'use strict';
const W=window.WindSpace,C=window.WindCampaign;
if(!W?.ChapterSpace||!C)return;
const d=document,$=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
const esc=v=>String(v??'').replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]));
const path={
 sand:'M7 3H25M7 29H25M9 3V7Q9 13 16 16 9 19 9 24V29M23 3V7Q23 13 16 16 23 19 23 24V29M13 9H19L16 13ZM13 25H19L16 22Z',
 field:'M4 4H28V28H4ZM12 4V28M20 4V28M4 12H28M4 20H28',
 eye:'M2 16Q16-5 30 16Q16 37 2 16ZM21 16A5 5 0 1 0 11 16 5 5 0 1 0 21 16Z',

 back:'M20 5 9 16l11 11M10 16h17',exit:'m8 8 16 16M8 24 24 8',pause:'M11 7v18M21 7v18',
 next:'m11 6 10 10-10 10',prev:'m21 6-10 10 10 10',check:'m5 17 8 7L27 8',reset:'M6 14a11 11 0 1 1 2 10M5 6l1 8 8-1',
 map:'m3 7 9-3 9 3 8-3v21l-8 3-9-3-9 3ZM12 4v21M21 7v21',lock:'M7 14h18v14H7ZM11 14V9a5 5 0 1 1 10 0v5M16 20v3',
 book:'M16 7q-6-4-13-1v20q7-3 13 1 6-4 13-1V6q-7-3-13 1v20',play:'M10 6v20l16-10Z',
 hint:'M11 21c0-4-5-5-5-10a10 10 0 0 1 20 0c0 5-5 6-5 10ZM13 25h6m-5 4h4M16 21v-7m-3-3 3 3 3-3',
 star:'m16 3 4 8.4 9 1.4-6.5 6.3 1.5 9.2-8-4.4-8 4.4 1.5-9.2L3 12.8l9-1.4Z',
 box:'M4 13h24v15H4ZM3 8h26v5H3ZM16 8v20M16 8Q12-1 8 3t8 5q4-9 8-5t-8 5',
 feather:'M5 27Q7 6 27 4q-1 13-6 16h-6l3 2Q11 26 5 27zM5 27 19 13',list:'M5 7h4m5 0h13M5 16h4m5 0h13M5 25h4m5 0h13',
 stamp:'M12 15V9a4 4 0 0 1 8 0v6l7 4v5H5v-5ZM6 28h20',help:'M10 11a6 6 0 1 1 10 4c-3 2-4 2-4 6M16 26v.2M30 16A14 14 0 1 1 2 16a14 14 0 1 1 28 0Z',
 rain:'M16 3C11 10 6 14 6 19a10 10 0 0 0 20 0C26 14 21 10 16 3ZM10 18q0 6 6 6',cup:'M4 13h19v4a9 9 0 0 1-19 0ZM23 14h4a3 3 0 0 1 0 6h-4M5 28h19M8 4q-2 2 1 5m6-5q-2 2 1 5'
};
const ico=(name,size=22)=>'<svg viewBox="0 0 32 32" width="'+size+'" height="'+size+'" fill="'+(name==='star'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='pause'?5:2.6)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path[name]+'"/></svg>';
const specialShapes={
  thinIce:'<path fill="#26719e" d="M2 9 7 4h18l5 5-1 16-6 4H7l-5-5z"/><path fill="#acf5ff" stroke="#edffff" stroke-width="2" d="M3 8 7 4h10l-9 12h9l-7 9H6l-3-3zM22 4h3l4 4-1 13-4 4h-9l9-12H14z"/>',
  ribTip:'<path d="M8 28 24 4" stroke="#a65727" stroke-width="6" stroke-linecap="round"/><path fill="#1e6793" d="m18 7 5-7 8 4-5 7zM1 27l5-7 9 6-6 6z"/><circle fill="#ffd875" cx="16" cy="16" r="5"/>',
  chalkDust:'<path fill="#a26340" d="m4 23 9-19 7 4-9 19zm11 4 12-14 4 5-11 13z"/><path d="m1 21 9-19 7 4-9 19zm11 4 12-14 5 5-11 13z" fill="#ffefcc"/>',
  fullDew:'<path d="M16 1Q-5 22 11 29C27 34 32 18 16 1" fill="#1f81a5"/><path d="M9 19q0-3 4-6" fill="none" stroke="#fbffff" stroke-width="3.5" stroke-linecap="round"/>',
  tinyTrack:'<path fill="#775643" d="M16 11C31 9 34 29 17 30 0 31-1 12 16 11"/><g fill="#9d7750"><circle cx="6" cy="9" r="4"/><circle cx="15" cy="5" r="4"/><circle cx="25" cy="8" r="4"/></g>',
  rollLeaf:'<path fill="#389561" d="M2 29Q0-1 30 3 30 32 2 29"/><path d="M4 28 25 8" stroke="#e5ea86" stroke-width="2.5"/>',
  waxPrint:'<path d="M17 2a14 14 0 0 0 0 28" fill="#cf742a"/><path d="M17 6q-6-7-6 4-13-1-3 7-4 11 9 6Z" fill="#fff7d2"/>',
  waxDust:'<path fill="#e48e25" d="m9 14 7 3v9l-7 4-7-4v-9zm14-12 7 3v9l-7 4-7-4V5z"/><path fill="#ffe99f" d="m9 16 6 2-6 5-6-4zm14-12 6 2-6 5-6-4z"/>',
  shuttle:'<path d="M1 16q14-23 30 0Q16 39 1 16Z" fill="#9a5127"/><path d="M9 10h14v12H9z" fill="#20607a"/>',
  washFlower:'<path fill="#2e6580" d="M2 2h28v28H2z"/><path fill="#fff4d9" d="M16 11q8-14 8 0 11-2 1 8 4 12-9 4-12 8-9-4Q-3 9 10 11 9-3 16 11"/>',
  printPlate:'<path fill="#204d54" d="M2 4h28v24H2z"/><path fill="#f6e5be" d="M4 6h24v20H4z"/><path fill="#68b8cc" d="M6 8h20v15H6z"/><path fill="#206873" d="m6 20 7-8 5 6 4-4 4 6v3H6z"/><circle cx="21" cy="11" r="2.6" fill="#ffe298"/>',
  filmLight:'<rect x="4" y="5" width="24" height="22" rx="2" fill="#985334"/><rect x="6" y="7" width="20" height="18" fill="#fff1cb"/><path fill="#4494a2" d="m7 22 7-9 4 6 3-2 4 5z"/><path fill="#326580" d="M13 2h6v9h-6z"/>',
  footLamp:'<path fill="#315455" d="M4 24h24v5H4zM10 18h12v7H10z"/><circle cx="16" cy="13" r="10" fill="#ce8037"/><circle cx="16" cy="13" r="7" fill="#ffdc79"/><circle cx="13" cy="11" r="3" fill="#fffad3"/>',
  curledBark:'<path fill="none" stroke="#b36334" stroke-width="5" stroke-linecap="round" d="M17 16a6 6 0 1 0-3 5l9-11a5 5 0 1 1 5 8L19 28"/><path stroke="#edb869" stroke-width="3" fill="none" d="M4 14q2-8 10-6M15 22l8-10"/>',
  seedNote:'<rect x="2" y="6" width="28" height="21" rx="4" fill="#588958"/><path fill="#ffefd0" d="M4 8h24l-12 9z"/><circle fill="#dd5a28" cx="16" cy="17" r="4"/>',
  coneCord:'<path fill="#8f4529" d="M15 2h3v4q17 8-2 25Q-3 14 15 6Z"/><path stroke="#e6a155" stroke-width="3" fill="none" d="m8 12 8 4 8-4M9 19l7 3 7-3"/>',
  bedWindow:'<rect x="3" y="3" width="26" height="26" rx="3" fill="#a66943"/><path fill="#316c5b" d="M5 7h10v18H5zm12 0h10v18H17z"/><circle fill="#ffd976" cx="16" cy="16" r="4"/>',
  rushSeeds:'<path fill="#dda04a" d="M9 5Q16 8 23 5L19 12C32 20 27 30 16 30S0 21 13 12Z"/><path fill="#285e56" d="M10 11h12v4H10z"/><path fill="#55904c" d="M16 11Q4 12 5 2Q15 2 16 11Q16 0 27 1Q25 11 16 11"/><ellipse fill="#fff4b4" cx="11" cy="21" rx="3" ry="4"/>',
  newPot:'<path fill="#aa4b29" d="M5 10h22l-3 16Q16 31 8 26Z"/><path fill="#db7042" d="M8 12h15l-3 15H10Z"/><ellipse fill="#ffcd89" cx="16" cy="10" rx="14" ry="7"/><ellipse fill="#713828" cx="16" cy="9" rx="11" ry="4"/><path fill="#75aa51" d="M16 12Q7 11 7 3Q16 4 16 12Q15 1 26 1Q25 11 16 12"/>',
  gateBolt:'<rect x="2" y="10" width="28" height="14" rx="6" fill="#225662"/><path d="M7 17h20" stroke="#e7a92c" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="14" r="6" fill="#ca4530"/><circle cx="12" cy="12" r="2" fill="#fff4ce"/>',
  waterBud:'<ellipse fill="#278882" cx="16" cy="22" rx="15" ry="8"/><ellipse fill="#99e5c3" cx="16" cy="20" rx="13" ry="6"/><path fill="#397643" d="M16 24Q4 24 3 11Q16 12 16 24Q11 7 28 5Q30 18 16 24"/><path d="m16 22 6-9" stroke="#ffed96" stroke-width="2.5" stroke-linecap="round"/>',
  curls:'<path d="M5 24c19 4 22-19 10-18S4 20 12 20s8-7 4-7" stroke="#994427" stroke-width="6" fill="none"/><path d="M5 23c19 4 22-19 10-18S4 19 12 19s8-7 4-7" stroke="#ffcb75" stroke-width="3.5" fill="none"/>',
  autumnLeaf:'<path fill="#d27b25" d="M5 25Q1 6 29 3Q30 27 5 25"/><path stroke="#fff2be" stroke-width="2.5" d="M3 29 21 11"/>',
  semaphore:'<path stroke="#315b63" stroke-width="5" d="M8 6v24"/><path fill="#cf5037" d="m4 9 23-7 3 9-23 7Z"/><path stroke="#fff3ca" stroke-width="4" d="m21 4 3 9"/><circle fill="#ffc75e" cx="9" cy="12" r="2"/>',
  pierLantern:'<path fill="#265965" d="m16 2 12 9h-3v14h2v4H5v-4h2V11H4Z"/><path fill="#ffbd54" d="M10 12h12v12H10Z"/><ellipse fill="#fff7be" cx="16" cy="17" rx="4.5" ry="5"/>',
  portmanteau:'<path fill="none" stroke="#743e25" stroke-width="3" d="M10 11V6h12v5"/><rect width="28" height="18" x="2" y="10" rx="4" fill="#c87538"/><path stroke="#f6cd81" stroke-width="3" d="M9 10v18m14-18v18"/>',
  daisies:'<path fill="#53875e" d="M6 12h21L18 31h-5Z"/><g fill="#fff8da" stroke="#f2c577" stroke-width=".95"><circle cx="7" cy="13" r="6"/><circle cx="24" cy="14" r="6"/><circle cx="16" cy="8" r="7"/></g><path fill="#eb971d" d="M5 11h4v4H5zm17 1h4v4h-4zm-9-7h6v6h-6z"/>',
  flourPile:'<path fill="#b58052" d="M1 23Q2 10 13 12 21 1 27 15L31 24Q14 30 1 23"/><path fill="#fff4db" d="M2 21Q6 10 12 14 20 4 24 14 31 15 30 22Q9 26 2 21"/><circle fill="#fffbf3" cx="6" cy="6" r="2"/>',
  pollenPile:'<path fill="#ffbc39" d="M1 23Q4 11 11 13 19 1 24 14 29 14 31 23Q15 30 1 23"/><circle fill="#ffe191" cx="6" cy="8" r="2"/><circle fill="#ffe191" cx="25" cy="5" r="2"/>',
  freshLoaf:'<path fill="#369486" d="M2 9h28v15H2z"/><ellipse fill="#ffb454" cx="16" cy="15" rx="15" ry="9" transform="rotate(-21 16 15)"/><path fill="none" stroke="#fff0b8" stroke-width="2" d="M8 12l3 6m3-9l3 6m3-9l3 6"/>',
  breakfastBag:'<path fill="none" stroke="#b3743a" stroke-width="3" d="M4 17A12 12 0 0 1 28 17"/><path fill="#ffbc54" d="M4 18Q1 7 10 11Q15 1 20 10Q29 6 28 18Z"/><path fill="#bd6330" d="M1 15h30l-4 12H5Z"/><path fill="#ffce82" d="M2 15h28v3H2zm2 6h24v2H4z"/>',
  flowerCrown:'<path fill="#67a645" d="M15 23Q14 14 1 17Q4 29 16 27Q30 28 31 17Q18 14 15 23"/><path fill="#f68c86" d="M16 6C27-3 32 12 24 13Q26 27 16 20Q4 27 8 13C-4 11 7-4 16 6"/><circle fill="#ffe068" cx="16" cy="12" r="5"/>',
  freshBunch:'<path fill="#ffe3a1" d="M1 11h30L16 31Z"/><circle fill="#e36354" cx="7" cy="10" r="6"/><circle fill="#668dcc" cx="25" cy="10" r="6"/><circle fill="#fff2ca" cx="16" cy="8" r="7"/><circle fill="#f2ab40" cx="16" cy="8" r="3"/><path fill="#3e9384" d="M8 16l8 3 8-3v8l-8-2-8 2Z"/>',
  kilnFire:'<path fill="#c55736" d="M15 1q1 9-7 14L5 12Q0 29 16 31 37 26 22 8v5z"/><path fill="#ffdc74" d="M16 14q-9 15 0 15 11-4 0-15"/>',
  wetSlip:'<path fill="#aa593b" d="M2 17Q4 6 14 9C24 9 35 14 29 22Q12 32 2 17"/><path fill="none" stroke="#ffca88" stroke-width="2" d="M6 16q3-5 10-4"/>',
  blueBowl:'<path fill="#a76a39" d="M2 23h28v4H2z"/><path fill="#f9ebcf" stroke="#437895" stroke-width="2" d="M4 11a12 12 0 0024 0z"/><ellipse cx="16" cy="10" rx="12" ry="4" fill="#77aec4"/>',
  scope:'<path fill="#226683" d="M4 21L21 4l7 8L10 27z"/><path fill="#d59949" d="M19 6l4-4 8 9-4 3zM2 23l4-4 6 8-4 3z"/>',
  starMail:'<path fill="#ffdfa8" d="M1 6h30v21H1z"/><path stroke="#a16645" fill="#fff1c8" d="M1 6l15 14L31 6z"/><path fill="#274a67" d="M16 11l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>',
  skyBeacon:'<path fill="#d99339" d="M16 0l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/>',
 moonLetter:'<path fill="#f7e8be" d="M2 6h28v21H2z"/><path fill="#c58a56" d="m2 6 14 11L30 6v3L16 20 2 9Z"/><path fill="#3a6962" d="M20 16a5 5 0 1 1-6-6 5 5 0 0 0 6 6Z"/>',
 plumeMail:'<path fill="#b67e42" d="M1 5h30v23H1z"/><path fill="#fff4d1" d="M3 7h26v19H3z"/><path fill="none" stroke="#b37b4d" stroke-width="2" d="m3 8 13 10L29 8"/><circle cx="16" cy="17" r="4" fill="#ba4426"/><path fill="#2d7967" d="M16 17Q16 9 25 8Q24 16 16 17"/>',
 collectedRain:'<path fill="#1f96ac" d="M16 1Q4 14 4 20a12 11 0 1 0 24 0Q28 14 16 1Z"/><path fill="#86e1e3" d="M16 4Q6 16 6 19q2 7 13 7 10-2 6-10Z"/><circle fill="#fff" cx="12" cy="16" r="3"/>',
 mainsail:'<path fill="#bd7a47" d="M2 27h28v3H2ZM8 2h3v26H8Z"/><path fill="#f26641" d="M11 1v5l9-3Z"/><path fill="#2c8694" d="M12 7v18h17Q25 15 12 7Z"/><path fill="#ffd176" d="M7 12v13H1Z"/>',
 buoy:'<path fill="#377582" d="M3 22h26l-5 7H8Z"/><path fill="#e5a23a" d="M3 21h26v3H3Z"/><circle cx="16" cy="14" r="8" fill="#ffbf39"/><circle cx="16" cy="13" r="4" fill="#fff4bb"/>',
 mailSack:'<path fill="#954231" d="M8 4h16l-3 6c12 11 9 20-5 20S-1 21 11 10Z"/><path fill="#f47b39" d="M11 4h11l-3 6c11 13 6 17-4 17S4 19 13 10Z"/><path stroke="#fec45f" stroke-width="3" d="M9 10h14"/><path fill="#fff1c9" d="M9 15h14v9H9Z"/><path fill="none" stroke="#bd4f31" d="m9 15 7 6 7-6"/>',
 airbox:'<path fill="#994433" d="M2 7h28v20H2Z"/><path fill="#edbd79" d="M2 5h28v17H2Z"/><path stroke="#e04828" stroke-width="3" d="M11 5v22M2 13h28"/><path fill="#fff4df" d="M16 7h10v7H16Z"/><path fill="#2175a8" d="M19 10h6l-3 3-5-2Z"/>',
 boatLeaf:'<path fill="#186952" d="M1 16q12 8 30-2c-4 16-24 20-30 2"/><path fill="#83c946" d="M1 15q14-10 30-1-14 11-30 1"/><path fill="#ffefb9" d="M15 2V18H4Z"/><circle fill="#e55b59" cx="20" cy="15" r="5"/><circle fill="#fff49d" cx="20" cy="15" r="2"/>',
 riverweed:'<path fill="#248a77" d="M4 25q-2-6 2-14l-4-7q9 4 9 11l-1 8q6-6 3-13l6-7q-3 6 0 11l-1 9q3-2 4-8l6-6q-2 5-1 9l-1 8Z"/><path fill="#80cd4a" d="M3 26q17-9 26 0l-12 4Z"/>',
 redSail:'<path fill="#bb5730" d="M2 22h28l-6 7H8z"/><path stroke="#542d20" stroke-width="1.6" d="M17 3v21"/><path fill="#ed5131" d="M15 5 4 20h11z"/><path fill="#ffdb9b" d="M18 9v11h11z"/><rect x="11" y="19" width="10" height="6" rx="1" fill="#fff1c9"/><path d="m11 19 5 4 5-4" stroke="#87472c" fill="none"/>',
 letterGlider:'<path d="M2 13 30 2 19 30l-5-11-7 2z" fill="#ffefc1"/><path d="M30 2 19 30l-5-11z" fill="#dc4027"/><path d="M30 2 10 17l4 2z" fill="#ee9640"/><rect x="2" y="19" width="12" height="9" rx="1" fill="#fff6cc"/><path d="m3 20 5 4 5-4" fill="none" stroke="#8f3729" stroke-width="1.7"/>',
 paperPacket:'<rect x="2" y="7" width="28" height="22" rx="2" fill="#ffd786"/><path d="M16 8v21M2 17h28M16 8C4 8 6-4 16 7 25-3 27 8 16 8Z" stroke="#d94128" stroke-width="3" fill="none"/>',
 crate:'<path d="M2 9h28v19H2z" fill="#b5632e"/><path d="M3 10h26v14H3z" fill="#804539"/><path fill="#ffbe52" d="M1 5h30v5H1zM1 22h30v5H1z"/><circle cx="9" cy="15" r="6" fill="#ff5e14"/><circle cx="22" cy="15" r="6" fill="#ffb20c"/><path d="M1 13h30v4H1z" fill="#158796"/><path d="M14 12h5v6h-5z" fill="#ffd678"/>',
 folio:'<path fill="#20536c" d="M3 3h24v26H3z"/><path fill="#198e83" d="M8 3h20v23H8z"/><path fill="#ffdda0" d="M7 26h22v3H7zM18 6l4 4-4 4-4-4z"/><path fill="#ef4932" d="M3 17h26v4H3z"/><circle cx="16" cy="19" r="4" fill="#ffc641"/>',
 cloche:'<path fill="#d7eff7" d="M3 22C3 5 29 5 29 22Z"/><path fill="#8cbbbd" d="M26 22q-1-8-6-12 9 2 9 12Z"/><path stroke="#eba548" stroke-width="3" d="M2 23h28"/><circle cx="16" cy="8" r="3.4" fill="#ffae31"/>',
 lightboat:'<path fill="#f95330" d="M6 9h9v12H6zm10-3h9v13h-9z"/><path fill="#ffffbd" d="M6 11h9v6H6zm10-2h9v7h-9z"/><path fill="#155d66" d="M.5 16q15 6 31 0l-6 10H7Z"/><path d="M1 16q15 6 30 0" stroke="#ffbf3d" stroke-width="3" fill="none"/>',
 lotus:'<path fill="#ff8231" d="M16 26Q3 27 1 12l11 4L16 4l5 12 10-4q-3 16-15 14Z"/><circle cx="16" cy="18" r="6" fill="#fff2a1"/>',
 gondola:'<path fill="#ffc541" d="M.5 15q8 9 31 0l-5 9H6Z"/><path fill="#df352d" d="M6 17Q8 1 24 8l2 9Z"/><path fill="#ffefbd" d="M10 17 12 7l3-1-1 11Zm8 0 1-11 3 .5 1 10Z"/><path fill="none" stroke="#5fd4e4" stroke-width="2" d="M1 27q4-2 8 0t8 0 8 0 6 0"/>',
 parcels:'<g fill="#ffd680"><rect x="3" y="6" width="26" height="23" rx="3"/><path d="M3 13h26M16 6v23" stroke="#dc3931" stroke-width="4"/></g><path fill="none" stroke="#e54c37" stroke-width="2.8" d="M16 8C-3 5 12-5 16 8C20-5 35 5 16 8"/>',
 deliveries:'<path d="M3 8h26v17H3Z" fill="#379b94"/><path fill="#fff5dc" d="M7 5h18v14H7Z"/><path d="m7 6 9 6 9-6" fill="none" stroke="#e86642" stroke-width="2"/><circle cx="8" cy="26" r="4" fill="#604333"/><circle cx="24" cy="26" r="4" fill="#604333"/>',
 seal:'<path d="M6 9Q16 4 26 9Q31 17 22 24Q2 28 6 9" fill="none" stroke="#54a441" stroke-width="5"/><path d="M7 21Q15 27 25 21" fill="none" stroke="#b54124" stroke-width="5"/><g fill="#ffd361"><circle cx="10" cy="24" r="3"/><circle cx="16" cy="25" r="3"/><circle cx="22" cy="24" r="3"/></g><g fill="#b9f4ff"><circle cx="6" cy="8" r="5"/><circle cx="26" cy="8" r="5"/></g>',
 mist:'<path d="M4 10h17c8 0 5-9 1-6M2 16h26M4 22h16c8 0 5 9 1 6" stroke="#c2fcff" stroke-width="4" fill="none" stroke-linecap="round"/>',
 bow:'<path d="M16 17Q3 2 3 13T16 17Q29 2 29 13T16 17L7 27M16 17l9 10" fill="none" stroke="#dc6325" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="16" r="4" fill="#ffc14e"/>',
 roots:'<g stroke="#f5b35e" stroke-width="6"><path d="m5 5 22 22M5 27 27 5"/></g>',moss:'<path fill="#82c747" d="M8 28q-8-2-5-9-4-9 4-9Q11 0 18 6q9-5 10 6 6 6-1 12-6 7-10 4t-9 0Z"/><path d="m8 18 7-7m3 11 5-5" stroke="#387040" stroke-width="4"/>',
 chimes:'<path d="M6 18 9 9q7-10 14 0l3 9 3 4H3Z" fill="#ffc555"/><path d="M16 22v8" stroke="#f4673e" stroke-width="6"/>',
 basket:'<path d="M3 5h26M6 5 3 15m23-10 3 10" fill="none" stroke="#663e32" stroke-width="3"/><circle fill="#9dd534" cx="10" cy="16" r="6"/><circle fill="#ee9e3d" cx="20" cy="16" r="6"/><path d="M2 15h28l-5 13H7Z" fill="#df352d"/><path d="M7 20h18M9 24h14" stroke="#ffd85b" stroke-width="2"/>',
 starLamp:'<path d="m16 1 5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1Z" fill="#ffab1f"/><circle cx="16" cy="16" r="5" fill="#fffacf"/>',
 saltLight:'<path d="m11 12-3 17h16l-3-17Z" fill="#fffbe2"/><path d="M10 19h12l1 5H9Zm-2-12 8-7 8 7Z" fill="#f44028"/><path d="M10 7h12v7H10ZM1 7l9 3-9 3Zm30 0-9 3 9 3Z" fill="#ffdb44"/><path d="M7 15h18M6 29h20" stroke="#17437c" stroke-width="3"/>',
 beacons:'<path d="m16 2 11 8-3 16H8L5 10Z" fill="#f89e32"/><path d="M10 11h12v12H10Z" fill="#fff9af"/>',
 lines:'<path d="M2 16 11 7v6h10V7l9 9-9 9v-6H11v6Z" fill="#ffd371"/>'
};
function twinRoute(s){return s.region==='canal'||s.region==='cliffmarket'}
function boatName(s,frame){
 const key=W.boatGoal?.(s,frame);
 if(s.region==='cliffmarket')return key==='deliveriesBlue'?'蓝吊篮':key==='deliveriesPair'?'红吊篮和蓝吊篮':'红吊篮';
 return key==='deliveriesBlue'?'蓝篷船':key==='deliveriesPair'?'红篷船和蓝篷船':'红篷船'
}
function iconGoal(k,s=status,frame){
 const group=s?.region||region().id;
 if(k==='deliveries'&&(group==='canal'||group==='cliffmarket')&&W.boatGoal){
  const model=W.boatGoal(s,frame),red=group==='cliffmarket'?specialShapes.basket:specialShapes.gondola;
  const blue='<g transform="translate(32) scale(-1 1)">'+red.replace('#df352d','#2455d9')+'</g>';
  const mark=model==='deliveriesPair'?'<g transform="scale(.72)">'+red+'</g><g transform="translate(8 11) scale(.72)">'+blue+'</g>':model==='deliveriesBlue'?blue:red;
  return '<svg viewBox="0 0 32 34" width="29" height="31" aria-hidden="true">'+mark+'</svg>'
 }
 if(/^type[0-5]$/.test(k)){
  const icon=W.tokenIcon(group,+k[4]);if(icon)return '<img width="32" height="32" draggable="false" alt="" src="'+icon.url()+'">'
 }

 const desk=group==='mirrorice'?{moss:'thinIce'}:
  group==='bambooyard'?{moss:'chalkDust',beacons:'fullDew',deliveries:'ribTip'}:
  group==='elephantbend'?{moss:'tinyTrack',beacons:'fullDew',deliveries:'rollLeaf'}:
  group==='beegarden'?{moss:'waxDust',beacons:'bedWindow',deliveries:'waxPrint'}:
  group==='dyebrook'?{moss:'collectedRain',beacons:'washFlower',deliveries:'shuttle'}:
  group==='flowerclock'?{moss:'collectedRain',beacons:'flowerCrown',deliveries:'seedNote'}:
  group==='firclock'?{moss:'curledBark',beacons:'bedWindow',deliveries:'coneCord'}:
  group==='bakehouse'?{moss:'flourPile',beacons:'kilnFire',deliveries:W.dispatchFigure(k,s)==='deliveriesLoaf'?'freshLoaf':'breakfastBag'}:
  group==='darkroom'?{moss:'collectedRain',beacons:'filmLight',deliveries:'printPlate'}:
  (group==='boatlift'||group==='springsteps')?{moss:'collectedRain',beacons:group==='boatlift'?'gateBolt':'waterBud',deliveries:W.dispatchFigure(k,s)==='deliveriesSeeds'?'rushSeeds':'newPot'}:
  group==='playhouse'?{moss:'curls',beacons:'footLamp',deliveries:'printPlate'}:
  group==='cloudrail'?{moss:'autumnLeaf',beacons:'semaphore',deliveries:W.dispatchFigure(k,s)==='deliveriesFlowers'?'daisies':'portmanteau'}:
 group==='steamer'?{moss:'collectedRain',beacons:'pierLantern',deliveries:W.dispatchFigure(k,s)==='deliveriesFlowers'?'daisies':'portmanteau'}:
 group==='flowercart'?{moss:'pollenPile',beacons:'flowerCrown',deliveries:'freshBunch'}:
  group==='kilnyard'?{beacons:'kilnFire',moss:'wetSlip',deliveries:'blueBowl'}:
  group==='starcape'?{beacons:'skyBeacon',moss:'collectedRain',deliveries:W.dispatchFigure(k,s)==='deliveriesScope'?'scope':'starMail'}:null;
 const svg=specialShapes[desk?.[k]?desk[k]:k==='deliveries'&&group==='airfield'?'mailSack':k==='parcels'&&group==='airfield'?'airbox':
  k==='deliveries'&&group==='glowwood'?'moonLetter':k==='moss'&&group==='glowwood'?'collectedRain':k==='deliveries'&&group==='reedbank'?'plumeMail':k==='deliveries'&&group==='glasshouse'?'collectedRain':k==='deliveries'&&group==='whitesail'?'mainsail':
  k==='beacons'&&group==='whitesail'?'buoy':k==='moss'&&['glasshouse','whitesail','reedbank'].includes(group)?'mist':
  k==='deliveries'&&group==='millrace'?'boatLeaf':k==='moss'&&group==='millrace'?'riverweed':k==='moss'&&group==='airfield'?'mist':
  k==='deliveries'&&group==='atoll'?'redSail':k==='deliveries'&&group==='kitehouse'?'letterGlider':k==='parcels'&&group==='kitehouse'?'paperPacket':k==='beacons'&&group==='bluegrotto'?'starLamp':k==='deliveries'&&group==='bluegrotto'?'lightboat':k==='parcels'&&group==='cliffmarket'?'crate':k==='roots'&&group==='dawnvale'?'bow':k==='beacons'&&group==='saltmirror'?'saltLight':k==='beacons'&&group==='riverlight'?'lotus':k==='deliveries'&&group==='riverlight'?'lightboat':k==='parcels'&&group==='citrus'?'crate':k==='parcels'&&group==='library'?'folio':k==='deliveries'&&group==='canal'?'gondola':k==='parcels'&&group==='bistro'?'cloche':k==='moss'&&['falls','windcourt','lagoon','paddy','canal','citrus','glassbay','saltmirror','bluegrotto','atoll'].includes(group)?'mist':k==='roots'&&status?.region==='windcourt'?'seal':k];return svg?'<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">'+svg+'</svg>':ico('star',23)
}
const button=(id,body,style='',label='')=>'<button type="button" data-go="'+id+'" class="'+style+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+body+'</button>';
const round=(id,art,label,style='')=>button(id,ico(art),'w-round '+style,label);
const paper=(tag,html)=>'<div class="w-paper '+tag+'">'+html+'</div>';
// Folded paper, a linen book and the sunlit edge of the play arrow.
// These are limited to the atlas. The board uses its own modelled controls.
const pictures={
 home:'<path fill="#ffe5af" d="M5 12h22v17H5z"/><path fill="#c64d36" d="M1 14 16 1l15 13-3 3L16 7 4 17Z"/><path fill="#207d80" d="M12 29V18q4-5 8 0v11Z"/>',
 map:'<path fill="#a2d8bd" d="M2 7l9-3 10 3 9-3v21l-9 3-10-3-9 3Z"/><path fill="#ffefc1" d="M2 7l9-3v21l-9 3Zm19 0 9-3v21l-9 3Z"/><path fill="#74ad83" d="m2 15 9-4v6l-3 1-2 5-4-2Zm19 3 4-1 5-6v8l-9 6Z"/><path fill="#407b77" d="m11 11 5 4-2 6-3-4Z"/><path fill="#fa7950" d="M20 3a4 4 0 0 1 4 4q0 3-4 8-4-5-4-8a4 4 0 0 1 4-4"/><circle cx="20" cy="7.2" r="1.6" fill="#fff6cc"/>',
 book:'<path fill="#ce8d48" d="M1 7q6-3 15 1 9-4 15-1v20q-8-2-15 2-7-4-15-2Z"/><path fill="#ffe9b1" d="M3 5q7-2 13 2v19q-6-4-13-2Z"/><path fill="#fff7d5" d="M29 5q-7-2-13 2v19q6-4 13-2Z"/><path fill="#ec6245" d="m21 5 4-.5V18l-2-2-2 2.5Z"/>',
 play:'<path fill="#d89133" d="M7 6q0-4 4-2l17 11q3 2 0 4L11 30q-4 2-4-2Z"/><path fill="#ffdf80" d="M7 5q0-4 4-2l17 11q3 2 0 4L11 28q-4 2-4-2Z"/><path fill="#fff6c1" d="M8 5q0-3 3-1l16 10L8 17Z"/>',
 box:'<path fill="#b5572c" d="M3 13h26v15H3Z"/><path fill="#ffb638" d="M3 14h26v12H3Z"/><path fill="#ffe080" d="M1 9h30v6H1Z"/><path fill="#e95738" d="M13 9h6v19h-6Z"/><path fill="none" stroke="#ff8452" stroke-width="3" d="M16 9Q6 10 7 5t9 4q8-9 9-4t-9 4"/>'
};
const picture=(name,size=32)=>pictures[name]?'<svg class="w-art" aria-hidden="true" viewBox="0 0 32 32" width="'+size+'" height="'+size+'">'+pictures[name]+'</svg>':ico(name,size);
const primary=(id,art,label)=>button(id,picture(art,45),'w-action w-emblem',label);
const modeLine=()=>game.trial?'试玩不存档':'旅程存档';
const stars=n=>'<span class="w-stars" aria-label="'+n+'颗星">'+[1,2,3].map(j=>'<i class="'+(j<=n?'lit':'')+'">'+ico('star',23)+'</i>').join('')+'</span>';
const root=d.createElement('section');root.id='wind-journey';root.hidden=true;root.setAttribute('aria-label','远行');
d.body.appendChild(root);
root.innerHTML='<div class="w-scene"></div><div class="w-shade" hidden></div><div role="status" aria-live="polite" class="w-msg" hidden></div><div class="w-cut" hidden></div>';
const surface=$('.w-scene'),shade=$('.w-shade'),banner=$('.w-msg'),cut=$('.w-cut');
let game,formal,trial,chosen=0,sel='',where='',busy=false,crossing=null,studio=null,status=null,timer=0,hintClock=0,sticky=-1,armed=null,gesture=null,navTouch=null,keyboard=24,previousFocus=null;
const seen=new Set(),sleep=t=>new Promise(r=>setTimeout(r,t));
function play(name,vol=.78){window.__windHost?.fx?.('sfx_'+name,name.startsWith('ui_')?vol*.57:vol)}
let strokeSerial=0;
const soundPlace=id=>window.__windHost?.soundPlace?.(id);
const liftSound=()=>window.__windHost?.brush?.(-1,0,0);
function storage(){try{return window.localStorage}catch(e){return undefined}}
// A derived view, never an extra save or a trial side effect. Read once on
// cabin entry, then invalidate only when the source progress actually changes.
let sillGifts=null;
function rememberGifts(v){
 sillGifts=0;
 try{
  if(!v){
   const store=storage();if(!store||!store.getItem(C.keys.campaign))return 0;
   v=C.create({storage:store,typeNames:W.tokenNames});
  }
  if(v.trial||v.progress().error)return 0;
  for(const r of v.regions())if(r.claimed&&r.complete){
   if(r.id==='glassbay')sillGifts|=1;
   if(r.id==='riverlight')sillGifts|=2;
  }
 }catch(_){sillGifts=0}
 return sillGifts
}
window.addEventListener('storage',e=>{
 if(e.key===null||e.key===C.keys.campaign||e.key===C.keys.regional)sillGifts=null;
});
window.addEventListener('pageshow',e=>{if(e.persisted)sillGifts=null});
function flash(s,ms=2300){
 clearTimeout(timer);banner.textContent=s||'';banner.hidden=!s;
 if(s)timer=setTimeout(()=>{banner.hidden=true},ms)
}
function setContent(name,html){
 where=name;surface.className='w-scene w-'+name;surface.innerHTML=html;navTouch=null;flash();
}
let mini=null,returnFocus=null;
function clearModels(){
 if(!mini)return;
 mini.dispose();mini=null;
 if(props&&!studio?.celebrating&&where==='playing')props.root.active=true
}
function modal(name,html){
 liftSound(); if(shade.hidden)returnFocus=surface.contains(d.activeElement)?d.activeElement:null;
 clearModels();
 flash();removeMove();armed=null;if(where==='playing'&&status)paintHUD(status);
 clearTimeout(hintClock);gesture=null;sticky=-1;
 if(studio){studio.stopWheel();studio.stop=!studio.celebrating;studio.resetPointer()}
 // Block both voice/keyboard and touch navigation to the controls behind
 // the paper. The 3D scene itself stays visible and keeps its own lens.
 surface.setAttribute('inert','');surface.classList.toggle('shelved',where==='map');
 shade.hidden=false;shade.className='w-shade '+name;
 shade.innerHTML='<div class="w-dialog" role="dialog" aria-modal="true" aria-labelledby="wind-dialog-title">'+html+'</div>';
 const title=shade.querySelector('h2');if(title)title.id='wind-dialog-title';
 else {const box=shade.querySelector('[role=dialog]');box.removeAttribute('aria-labelledby');box.setAttribute('aria-label',name==='post'?'旅途来信':'旅程')}
 const album=shade.querySelector('[data-scrapbook]');
 const diary=shade.querySelector('[data-diary]');
 const chart=shade.querySelector('.w-islets');
 if(studio&&(where==='playing'||album||diary||chart)&&['directory','post','journal','w-finish','paused','rules'].includes(name)&&W.Miniatures){
  if(studio.celebrating)shade.classList.add('scenic');
  if(props)props.root.active=false;
  try{mini=new W.Miniatures(studio,root,shade,chart?{status:'selecting',region:studio.key}:diary?{status:'browsing',region:diary.dataset.diary}:album?{status:'won',region:album.dataset.scrapbook==='two'?'saltmirror':'library'}:status)}
  catch(e){console.error('Memento geometry',e);clearModels()}
 }
 shade.querySelector('button:not([disabled])')?.focus({preventScroll:true})
}
function cancel(){
 clearModels();shade.hidden=true;shade.textContent='';
 surface.removeAttribute('inert');surface.classList.remove('shelved');
 if(returnFocus?.isConnected&&!busy)returnFocus.focus({preventScroll:true});
 returnFocus=null;
 if(studio){studio.stop=false;studio.last=performance.now();resetHint()}
}
let props=null,propFrame=0,propTouch=null;
function refreshProps(){
 if(!props)return;
 props.tick(studio?.reduced);
 if(!propFrame&&!studio?.reduced&&[...props.slots.values()].some(a=>a.base.active&&Date.now()-a.born<430)){
  propFrame=requestAnimationFrame(()=>{propFrame=0;refreshProps()})
 }
}
function clearChapterUI(keepRack=false){
 liftSound(); settling=null;clearModels();
 cancelAnimationFrame(propFrame);propFrame=0;propTouch=null;
 if(props){
  if(keepRack&&props.cam===studio?.cam&&props.site===studio.key)props.stow();
  else{props.dispose();props=null}
 }
 clearTimeout(hintClock);gesture=null;armed=null;sticky=-1;releaseView();
}
function release(){
 clearChapterUI();
 if(studio){studio.dispose();studio=null}
}
function close(){
 if(busy)return;
 cancel();release();soundPlace('');surface.textContent='';root.hidden=true;outerFrame()?.use(root,false);where='';navTouch=null;
 if(previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});
 window.WindCrossing?.refresh();
}

const region=()=>game.regions()[chosen],rows=()=>game.list(region().id),row=()=>rows().find(r=>r.id===sel);
const fine=(ms)=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms;
const lead=()=>rows().find(r=>r.canResume)||rows().find(r=>r.unlocked&&!r.cleared)||rows()[0];
const routeIds=W.ids;
let sceneId='',entry=null,dragBubble=null,cueTimer=0,windTimer=0,rotateDrag=null;
// The Web canvas keeps a 390-unit camera. Use the real display ratio
// for input: 320-wide phones need a wider stop in these coordinates.
function fitStops(center=false){
 const track=$('.w-track');if(!track)return;
 const rail=track.querySelector('.w-stages'),items=[...rail.querySelectorAll('.w-station')];
 if(!items.length)return;
 const w=track.clientWidth,min=Math.max(40,Math.ceil(44/(outerFrame()?.scale||1)));
 const slots=Math.max(3,Math.floor(w/min));
 const spill=items.length>slots;
 const pitch=spill?w/slots:Math.min(w/items.length,Math.max(51,min));
 const visible=spill?slots-2:items.length;
 const current=items.findIndex(b=>b.classList.contains('now'));
 track.style.setProperty('--pitch',pitch+'px');
 track.classList.toggle('overflow',spill);
 rail.dataset.visible=String(visible);
 if(!spill)rail.scrollLeft=0;
 else if(center)rail.scrollLeft=Math.round(Math.max(0,current-Math.floor(visible*.5))*pitch);
 track.querySelector('.rewind').hidden=!spill||rail.scrollLeft<2;
 track.querySelector('.advance').hidden=!spill||rail.scrollWidth-rail.clientWidth-rail.scrollLeft<2
}
function turnStops(dir){
 const rail=$('.w-stages');
 if(!rail||where!=='map')return;
 const pitch=rail.querySelector('button').getBoundingClientRect().width;
 const by=Math.max(1,Number(rail.dataset.visible)-1);
 const index=Math.round(rail.scrollLeft/pitch)+dir*by;
 rail.scrollTo({left:index*pitch,behavior:fine(1)?'smooth':'instant'})
}
const pageWing='<svg width="32" height="29" viewBox="0 0 32 29" aria-hidden="true"><path d="M4 15Q10 12 19 13L15 7Q14 4 17 5L29 14Q30 15 28 16L15 23Q13 24 14 21L19 16Q10 17 4 16Z" fill="#ffdb78"/><path d="M4 15Q10 12 19 13L15 7Q15 5 17 6L28 14 20 14Z" fill="#fff4ba"/></svg>';
function stopsRow(stops){
 return '<div class="w-track">'+button('rail/-1',pageWing,'w-peek rewind','前面的关卡')+
  '<div class="w-stages"><div role="group" aria-label="选择关卡">'+stops+'</div></div>'+
  button('rail/1',pageWing,'w-peek advance','后面的关卡')+'</div>'
}
function bindStops(){
 const rail=$('.w-stages');
 rail.querySelector('.now')?.setAttribute('aria-current','step');
 rail.addEventListener('scroll',()=>{
  const track=rail.parentNode;if(!track?.classList.contains('overflow'))return;
  track.querySelector('.rewind').hidden=rail.scrollLeft<2;
  track.querySelector('.advance').hidden=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<2
 },{passive:true});
 fitStops(true)
}
function ribbon(){
 const r=region(),v=row(),list=rows();
 const stops=list.map((u,i)=>{
  const state=u.canResume?'可继续':u.cleared?'已通关':u.unlocked?'':'未解锁';
  const sign=u.canResume?picture('play',13):u.cleared?ico('star',14):'';
  return button('stage/'+i,'<b>'+u.ordinal+'</b>'+(sign?'<small>'+sign+'</small>':''),
    'w-station'+(u.id===v.id?' now':'')+(u.cleared?' earned':'')+(!u.unlocked?' closed':''),
    '第'+u.ordinal+'关 '+u.name+' '+state);
 }).join('');
 const info=!v.unlocked?ico('lock',18)+esc(v.precondition.replace(/[。]$/u,'')):
   v.canResume?'继续上次进度':v.cleared?stars(v.stars)+'<span>最佳 '+v.record.bestScore+' 分</span>':
   ico('sand',18)+'<b>'+v.moves+'</b> 步';
 const action=v.unlocked?v.canResume?'继续':v.cleared?'再玩一次':'出发':'试玩这关';
 setContent('map','<header>'+round('close','back','返回小岛或灯塔')+
  button('index',picture('map',31),'w-round','远行地图')+button('journal',picture('book',31),'w-round','旅行手帐')+'</header>'+
  '<div class="w-pan" aria-label="拖动环视场景"></div>'+
  '<div class="w-route">'+round('prev','prev','上个地点')+
  '<div class="w-place"><h1>'+esc(r.name)+'</h1></div>'+round('next','next','下个地点')+'</div>'+
  '<section class="w-ports'+(game.trial?' trial':'')+'">'+
  stopsRow(stops)+
  '<div class="w-choice"><div><h2>'+esc(v.name)+'</h2><p>'+info+'</p></div>'+
  button('begin',(v.unlocked?'':'试玩')+picture('play',v.unlocked?43:33),'w-action w-emblem',action)+'</div>'+
  '<div class="w-under">'+button('mode',game.trial?'退出试玩':'自由试玩','w-text')+
  '<span>'+(game.trial?modeLine():modeLine()+'　'+r.cleared+' / '+r.count)+'</span></div></section>');
 if(studio?.art?.paper)surface.classList.add('workshop');
 bindStops();
 if(game.progress().error&&!game.trial)flash('无法读取进度，可用自由试玩，原存档会保留。',4000);
}
function setCurtain(label){
 cut.hidden=false;cut.className='w-cut';
 cut.innerHTML='<div>'+ico('feather',46)+'<b>'+esc(label)+'</b></div>';
}
async function tour(id,instant=false){
 if(busy)return;busy=true;cancel();clearTimeout(cueTimer);
 const r=region(),list=rows();sel=list.some(v=>v.id===id)?id:lead().id;
 if(sceneId===sel&&studio&&where==='map'){ribbon();busy=false;return}
 try{
  if(!instant){setCurtain(r.name);await sleep(fine(189))}
  if(root.hidden)return;
  release();sceneId='';status=null;
  studio=await W.ChapterSpace.load(r.id,row(),inset);
  if(root.hidden){release();return}
  sceneId=sel;soundPlace(studio.key);
  ribbon();const a=studio.yaw,b=studio.pitch,c=studio.distance;
  await sleep(52);cut.classList.add('clear');
  if(!studio.reduced)await studio.tween(218,t=>{const u=(1-t)**3;studio.orbit(a-6*u,b+3*u,c+1.91*u)});
  await sleep(fine(35))
 }catch(e){
  console.error('Journey scenery',e);release();soundPlace('');
  setContent('failure',paper('error','<h2>暂时无法到达这里</h2><p>请重新进入这个地点。</p>'+button('retry','重试','w-action')+button('close','回去','w-text')))
 }finally{cut.hidden=true;busy=false}
}
function chooseRegion(j,id){chosen=(j+routeIds.length)%routeIds.length;return tour(id)}
function keepCurrent(){
 const active=game.progress().activeStageId;
 return active&&active!==sel&&game.list().some(v=>v.id===active&&v.canResume)
}
async function start(trusted=false){
 if(busy)return;
 const r=row();
 if(!r.unlocked){
   if(game.trial){flash(r.precondition);return}
   trial??=C.create({trial:true,typeNames:W.tokenNames});game=trial;trusted=true
 }
 if(!trusted&&!game.trial&&keepCurrent()){
  modal('replace',paper('w-note','<h2>开始新的一关？</h2><p>这会替换远行里尚未完成的那一局。已经收集的星星和明信片会保留。</p>'+button('yes','开始新关','w-action')+button('cancel','先保留进度','w-text')));return
 }
 const q=game.enter(sel);
 if(!q.ok){flash(q.toast||'现在还不能出发');return}
 return enter(q.after,false)
}
async function enter(s,fast,onward=false){
 if(busy)return;busy=true;
 try{
  cancel();clearTimeout(hintClock);clearTimeout(cueTimer);
  status=s;sel=s.stageId;chosen=routeIds.indexOf(s.region);
  if(!studio||sceneId!==sel){
   const ride=onward&&studio?.celebrating&&!studio.reduced?W.connectJourney?.(studio,s):null;
   if(ride){
    crossing=ride;setContent('crossing','');cut.hidden=true;
    try{
     await ride.depart(studio);
     if(ride.stay){
      clearChapterUI(true);studio.clearStop();sceneId=sel
     }else{
     const cc=studio.cc,stop=studio.takeStop(s);
     ride.prep=stop?.stats;
     try{
      release();sceneId='';
      studio=await W.ChapterSpace.load(s.region,s,inset,cc,stop?.art,stop?.rack);sceneId=sel
     }finally{stop?.rack?.close()}
     soundPlace(studio.key);
     }
     // Fit the first board only after leaving the former room. A
     // short/aborted ride falls through to normal construction.
     if(!ride.stay&&!ride.fast&&ride instanceof W.JourneyBridge.Bridge&&
        (studio.art?.summer?.waxValley||studio.art?.summer?.shelter)){
      ride.luggage=packArrival(studio,s)
     }
     await ride.arrive(studio,ride.stay&&props?onTheWay(s,props):null);
     fast=ride.fast;studio.entering=!fast
    }finally{ride.dispose();crossing=null}
   }else{
    setCurtain(s.regionName);await sleep(fine(193));release();
    studio=await W.ChapterSpace.load(s.region,s,inset);sceneId=sel;soundPlace(studio.key);await sleep(82);
    cut.classList.add('clear');await sleep(fine(295));cut.hidden=true;fast=false;
   }
  }
  play('ui_confirm');
  setContent('playing','<div class="w-playfield" tabindex="0" role="application" aria-label="三消棋面。按方向键选择，回车交换，空格启动魔法棋子。"></div>'+
    '<header>'+round('pause','pause','暂停游戏')+
    '<div class="w-info" aria-label="'+esc(s.name)+'">'+
    '<div class="w-targets"></div></div>'+round('guide','help','关卡规则')+'</header>'+
    '<footer>'+round('explore','eye','环视场景')+'<div class="w-tools"></div>'+round('hint','hint','提示一步')+'</footer>'+
    '<div class="w-runs" aria-hidden="true"></div>');
  sticky=-1;armed=null;gesture=null;surface.classList.add('arriving');keyboard=24;
  // A retry can reuse the same scenery. Start its descent without
  // the previous result's ticks or hourglass.
  if(props)props.root.active=false;
  const ok=await studio.enter(s,fast,welcome(s,fast));if(!ok)return;paintHUD(s);surface.classList.remove('arriving');
  if(s.status!=='playing'){if(s.status==='won')await liftBoard();result();return}
  const firstMove=W.atDesk?.(s.region)?s.region+'-'+(s.postRoute?.length?'send'+s.initialGoals.deliveries:s.goals?.beacons?'ignite':s.goals?.moss?'wipe':'collect'):
   s.region==='glowwood'?(s.postRoute?.length?(s.postRoutes?.length>1?'tree-pair':'root-mail'):s.goals?.beacons?'fireflies':s.goals?.moss?'dewdrop':'forest'):
   s.region==='reedbank'&&s.postRoute?.length?(s.postRoutes?.length>1?'letters-out':'plume-post'):
   s.region==='reedbank'&&s.goals?.moss?'rush-dry':s.region==='glasshouse'&&s.postRoute?.length?(s.postRoutes?.length>1?'two-dewdrops':'watering'):
   s.region==='whitesail'&&s.postRoute?.length?'up-sail':s.region==='whitesail'&&s.goals?.beacons?'lamplit-route':
   s.region==='glasshouse'&&s.goals?.moss?'pane':s.region==='whitesail'&&s.goals?.moss?'dry-deck':
   s.region==='airfield'&&s.postRoute?.length?(s.postRoutes?.length>1?'twin-airmail':'aviation'):
   s.region==='millrace'&&s.postRoute?.length?(s.postRoutes?.length>1?'two-leaves':'leaf-sail'):
   s.region==='airfield'&&s.goals?.moss?'mist-strip':s.region==='millrace'&&s.goals?.moss?'reed-bed':
   s.region==='atoll'&&s.postRoute?.length?'red-sail':s.region==='kitehouse'&&s.postRoute?.length?(s.postRoutes?.length>1?'two-folds':'first-flight'):s.region==='cliffmarket'&&s.postRoute?.length?(s.postRoutes?.length>1?'two-baskets':'basket'):s.region==='bluegrotto'&&s.postRoute?.length?'star-skiff':s.postRoutes?.length>1?'two-boats':s.postRoute?.length?(s.region==='riverlight'?'lightboat':s.region==='canal'?'boat':'rail'):
   ['bistro','citrus','library','cliffmarket','kitehouse'].includes(s.region)&&s.targets.some(x=>x.key==='parcels')?s.region+'-unwrap':s.region==='postwood'?'parcel':
   s.region==='windcourt'?'seal':s.regionPieces?.some(p=>p.mate!==undefined)?'resonance':'first';
  if(!seen.has(firstMove)&&s.turn===0){seen.add(firstMove);const a=game.hint();if(a&&firstMove!=='first')studio.focus(a[1],a[2]);showMove(a)}
 }catch(e){console.error('Board arrival',e);cut.hidden=true;release();soundPlace('');sceneId='';
  setContent('failure',paper('error','<h2>这段路暂时走不通</h2>'+button('retry','回到场景','w-action')+button('close','返回小岛','w-text')))
 }finally{busy=false;resetHint()}
}
let inset=0;
function outerFrame(){try{return window.parent?.__windViewport}catch{return null}}
window.addEventListener('wind-reserve',()=>{
 inset=outerFrame()?.lip||0;
 if(root.hidden||!studio)return;
 studio.reserve=inset;studio.state.trim=inset;
 if(where==='map'){fitStops(true);if(!shade.hidden)fitChart()}
 if(!busy&&studio.art?.scenicFov&&(where==='map'||where==='admire'))studio.setLens(0);
 if(!status)return;
 if(where==='playing'&&!busy&&shade.hidden)displayModels(status);
 if(where==='admire'&&props){props.data.inset=inset;props.returnModel()}
});
function goalsOf(s,frame){return W.playCounters.rowGoals(s,frame)}
function counters(s){
 const plan=goalsOf(s).map(([k,v,figure])=>[k,figure||k,v]);
 plan.push(['sand','sand',s.moves],['pause','pause'],['guide','guide'],['explore','explore'],['hint','hint']);
 if(s.tool.kind)plan.push(['tool',s.tool.kind,s.tool.charges]);
 return plan
}
// The previous room's counters are offscreen. Fit the new woodwork
// there, before all 49 renderers are reactivated. The ordinary descent
// still finishes the job when a crossing is shortened or skipped.
function* packArrival(view,s){
 yield* view.stageFreight(s);
 // An interrupted pass falls back to the same rack. Only build the
 // next face when the previous one has been put away for a full frame.
 const open=()=>view===studio&&view.running&&!view.reduced&&where==='crossing'&&s===status;
 if(!open()||props||!W.Instruments)return;
 let rack;
 try{
  rack=props=new W.Instruments(view.cc,view.cam,s.region,view.eye.layer);
  rack.root.active=false;yield;
  for(const entry of counters(s)){
   if(!open()||props!==rack||rack.root.active)return;
   const pieces=rack.cut(entry[1],entry[2]);
   while(!pieces.next().done){
    yield;
    if(!open()||props!==rack||rack.root.active)return
   }
   rack.prepare(...entry);yield
  }
  if(open()&&props===rack&&!rack.root.active)rack.stow()
 }catch(e){
  console.warn('Entrance inlay',e);
  if(rack&&rack===props){rack.dispose();props=null}
 }
}
function* onTheWay(s,rack){
 try{
  for(const entry of counters(s)){
   if(!studio||studio.reduced||where!=='crossing'||rack!==props||
     rack.site!==s.region||rack.root.active||s!==status)return;
   if(entry.length<3)continue;
   rack.prepare(...entry);yield
  }
 }catch(e){
  console.warn('Counter fitting',e);
  if(rack===props){rack.dispose();props=null}
 }
}
function welcome(s,fast){
 if(studio.reduced||!W.Instruments)return;
 const plan=counters(s);
 let i=0,shown=false,failed=false,landed=0;
 const start=fast?.583:.886;
 return (t,atRest)=>{
  if(failed||!studio||where!=='playing')return;
  try{
   if(!shown&&t>.019&&t<start&&i<plan.length){
    props??=new W.Instruments(studio.cc,studio.cam,s.region,studio.eye.layer);
    // Do not mutate hidden counters or reclaim slots already on screen.
    const row=plan[i++];
    props.prepare(...row)
   }
   // A delivery flight settles after the ordinary descent. Old points
   // can still belong to the last game during an in-room restart.
   if(t<start||!atRest||!studio.points)return;
   if(!shown){displayModels(s);shown=true;landed=t}
   props?.arrive(t>=1?1:(t-landed)/(1-landed))
  }catch(e){
   failed=true;console.warn('Prop arrival',e);
   props?.dispose();props=null;surface.classList.remove('sculpted')
  }
 }
}
function displayModels(s,frame){
 if(!studio||!studio.points||!studio.cc||where!=='playing')return;
 const goals=goalsOf(s,frame);
 try{
  props??=new W.Instruments(studio.cc,studio.cam,s.region,studio.eye.layer);
  // Keep the controls below the fringe in the cropped player. The large
  // transparent touch buttons and the physical models use the same offset.
  const {room,track,floorInset}=W.playCounters.railSpace(s,inset),footer=$('footer');
  if(footer){
   footer.style.bottom=room?(42+floorInset)+'px':'';
   footer.classList.toggle('w-rail-tools',track)
  }
  props.layout({track,w:390,h:844,x:195,y:studio.shelfRow,pitch:studio.playPitch,shelf:studio.shelf,px:39,py:45+inset,inset:floorInset,away:true,goals,moves:s.moves,tool:s.tool.kind,charges:s.tool.charges});
  surface.classList.add('sculpted');
  const tool=props.slots.get('tool');
  if(tool){tool.armed=!!armed;tool.face.setRotationFromEuler(80+Math.atan((422-778+floorInset)*Math.tan(studio.cam.fov*Math.PI/360)/422)*180/Math.PI,armed?-9:2.2,0)}
  refreshProps()
 }catch(e){console.error('instruments',e);props?.dispose();props=null;surface.classList.remove('sculpted')}
}
function paintHUD(s,frame){
 const t=$('.w-targets');if(!t)return;
 t.innerHTML=s.targets.map(v=>{
  let n=frame?.goalsAfter?.[v.key]??v.remaining;
  return '<span class="'+(n?'':'w-done')+'" data-target="'+esc(v.key)+'" aria-label="'+esc(v.key==='deliveries'&&twinRoute(s)?boatName(s,frame):v.name)+'剩余'+n+'">'+iconGoal(v.key,s,frame)+(n||ico('check',18))+'</span>'
 }).join('');
 $('.w-tools').innerHTML='<div class="w-count" aria-label="还剩'+s.moves+'步">'+ico('sand',22)+'<b>'+s.moves+'</b></div>'+(s.tool.kind?button('tool',ico(s.tool.kind==='rainVeil'?'rain':'cup',25)+s.tool.charges,'w-skill'+(!s.tool.enabled?' dim':'')+(armed?' armed':''),s.tool.name):'');displayModels(s,frame);
}
function resetHint(){
 clearTimeout(hintClock);
 if(shade.hidden&&where==='playing'&&!busy&&!armed&&!gesture&&sticky<0&&status?.status==='playing')hintClock=setTimeout(()=>suggest(false),9000)
}
function suggest(manual){
 if(where!=='playing'||!shade.hidden||!studio?.ready||busy||gesture)return;
 let a=game.hint();if(!a)return;
 sticky=-1;armed=null;paintHUD(status);
 studio.focus(a[1],a[2]??-1);
 showMove(a)
}
const littleHand='<svg width="47" height="55" viewBox="0 0 47 55"><g transform="rotate(-18 16 16)"><path d="M13 29V8c0-6 9-6 9 0v11c1-5 7-4 8 0 2-3 7-2 7 3 4-2 7 1 7 5l-1 8q0 6-6 12H19L7 33q-2-5 1-6 1-1 5 2Z" stroke="#75442e" fill="#fff8dc" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 45h20v6H18z" fill="#ffb246" stroke="#884427" stroke-width="2"/><path d="M22 19v6m8-6v5m7-2v4" stroke="#b47952" stroke-width="2" stroke-linecap="round"/></g></svg>';
function showMove(a){
 removeMove();
 if(!a||studio?.reduced||!shade.hidden||where!=='playing')return;
 const start=studio.points?.[a[1]],to=studio.points?.[a[2]]||start;
 if(!start)return;
 const el=d.createElement('div');el.className='w-gesture';el.setAttribute('aria-hidden','true');
 el.innerHTML=littleHand;
 const dx=to[0]-start[0],dy=to[1]-start[1];
 el.style.left=(start[0]-14)+'px';el.style.top=(start[1]-5)+'px';
 el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');
 surface.append(el);
 el.addEventListener('animationend',()=>el.remove(),{once:true})
}
function removeMove(){$('.w-gesture')?.remove()}
function collectIcons(f){
 const w=f.wave;
 if(studio.reduced||!w)return;
 const b=surface.getBoundingClientRect();
 for(const [key,after]of Object.entries(f.goalsAfter||{})){
  const count=(f.goalsBefore?.[key]??after)-after;
  if(!(count>0))continue;
  // Use the actual trigger cell even if it was not the first cell removed.
  const cells=key==='beacons'?[w.beaconHit]:
   key==='parcels'?(w.postHits||[]).filter(q=>q.kind==='box'&&!q.after).map(q=>q.index):
   key==='roots'||key==='moss'?(w.obstacleHits||[]).filter(q=>q.kind===key&&q.removed).map(q=>q.index):
   key==='specials'||key==='lines'?(w.created||[]).filter(q=>key!=='lines'||['row','column'].includes(q.special)).map(q=>q.index):
   /^type[0-5]$/.test(key)?w.removed.filter(q=>q.type===Number(key.slice(4))).map(q=>q.index):
   (f.events||[]).map(q=>q.index);
  const hits=[...new Set(cells)].filter(i=>Number.isInteger(i)&&i>=0&&i<49);
  // Several simultaneous matches change the count by their full value,
  // but only one sample travels to each goal. Keep the digits legible.
  for(let i=0;i<Math.min(count,hits.length,1);i++){
   if(studio.carry(hits[i],props?.slots.get(key),i*.053))continue;
   if(props)continue;
   // Fallback to the unmodelled HUD only when it is actually visible.
   const end=$('.w-targets [data-target="'+key+'"]');
   if(!end||!b.width||!b.height)continue;
   const dst=end.getBoundingClientRect(),p=studio.points[hits[i]];
   const dx=(dst.x+15-b.x)*390/b.width-p[0],dy=(dst.y+dst.height*.5-b.y)*844/b.height-p[1];
   const chip=d.createElement('div');
   chip.className='w-gather';chip.innerHTML=iconGoal(key);chip.setAttribute('aria-hidden','true');
   Object.assign(chip.style,{left:(p[0]-15)+'px',top:(p[1]-15)+'px'});
   surface.append(chip);
   const anim=chip.animate([{transform:'scale(.65)'},{transform:'translate('+(.22*dx+(p[0]<195?-25:25))+'px,'+(.31*dy)+'px) scale(1.1)',offset:.35},{transform:'translate('+dx+'px,'+dy+'px) scale(.68)'}],{duration:428,delay:i*53,easing:'ease-in-out',fill:'both'});
   anim.onfinish=()=>chip.remove()
  }
 }
}
function stopFocus(){removeMove();sticky=-1;clearTimeout(hintClock);studio.resetPointer();flash()}
function onWave(kind,f,combo){
 if(kind!=='wave'){
   if(kind==='delivered'){play('ui_confirm',.63);props?.pulse('deliveries',false)}
   paintHUD(status,f);return
 }
 collectIcons(f);
 if(combo>1&&!studio.reduced){
  const chip=d.createElement('b');chip.textContent='×'+combo;
  chip.style.left='195px';chip.style.top='266px';
  const runs=$('.w-runs');runs?.replaceChildren(chip);chip.addEventListener('animationend',()=>chip.remove(),{once:true})
 }
 const cells=f.wave?.removed||[],col=cells.length?cells.reduce((sum,c)=>sum+c.index%7,0)/cells.length:3;
 if(!window.__windHost?.wave?.(sel+'/'+strokeSerial,combo,col))
  play(combo===1?'match_normal':'combo_'+Math.min(combo-1,3),.64)
}
let rebounds=0;
// Keep one non-mutating request while pieces are still landing. A pause
// (including the app going into the background) overrides exploration.
// Never replay a swap, a booster or a request for a different board.
let settling=null;
const afterRoll=key=>settling&&where==='playing'&&settling.view===studio&&shade.hidden&&status?.status==='playing'&&
  ['pause','guide','explore','hint'].includes(key);
function remember(key){
 if(!afterRoll(key))return;
 if(settling.request!=='pause')settling.request=key
}
function finishRoll(turn){
 if(settling!==turn)return;
 settling=null;busy=false;
 const key=d.hidden?'pause':turn.request;
 if(!key||where!=='playing'||root.hidden||studio!==turn.view||!studio.ready||
    !shade.hidden||status?.status!=='playing'){resetHint();return}
 // Dispatch once, after the physical tokens, counter and moves agree.
 // Public controls still validate the current scene and do not consume
 // taps made after a result or during the next camera move.
 command(key).catch(onControlError)
}
async function act(a){
 if(busy||!studio?.ready||where!=='playing'||!shade.hidden)return;
 busy=true;stopFocus();
 const turn=settling={view:studio,request:''};
 try{
  const o=game.act(a);armed=null;
  if(!o.ok){
    rebounds++;
    await studio.recoil(a[1],a[2]);play('ui_back',.36);
    if(!['illegal-action','invalid-swap'].includes(o.reason))flash(o.toast||'换个方向试试',1330);paintHUD(status);return;
  }
  if(o.preview){
    const p=o.preview;status=o.after;paintHUD(status);studio.focus(p.action[1],p.action[2]??-1);
    for(const i of p.cells)studio.burst(i,0,7);
    showMove(p.action);return
  }
  status=o.after;paintHUD({...o.before,moves:status.moves});
  ++strokeSerial;await studio.play(o,onWave);paintHUD(status);
  if(status.status!=='playing'){
   if(status.status==='won'){play('level_clear');await liftBoard()}
   result()
  }else if(o.toast&&o.frames.some(f=>f.kind==='shuffle'))flash('海风吹来，棋子换了位置。')
 }catch(e){
  console.error('Travel play',e);
  const v=game.snapshot();
  if(v){status=v;studio.sync(v.board);studio.trims(v);studio.ready=true;paintHUD(v);if(v.status!=='playing')result()}
 }finally{finishRoll(turn)}
}
function fixed(i){
 if(!status?.board[i]?.post)return false;
 stopFocus();suggest(true);resetHint();return true
}
function selectTile(i){
 if(fixed(i))return;
 if(i<0){stopFocus();return}
 if(armed==='sunSeed'){act(['tool','sunSeed',i]);return}
 if(sticky>=0&&neighbor(i,sticky)){act(['swap',sticky,i]);return}
 if(status.board[i].special){act(['activate',i]);return}
 sticky=sticky===i?-1:i;studio.resetPointer();studio.focus(sticky)
}
function neighbor(i,j){return i>=0&&j>=0&&i<49&&j<49&&Math.abs(i%7-j%7)+Math.abs(Math.floor(i/7)-Math.floor(j/7))===1}

function pause(){
 if(busy||!studio||status?.status!=='playing')return;
 const save=!game.trial&&game.progress().error?'未能保存本局进度':'';
 modal('paused',paper('w-note','<h2>'+esc(status.name)+'</h2>'+(save?'<p>'+save+'</p>':'')+
  primary('cancel','play','继续游戏')+'<div class="w-options">'+
  button('restart',ico('reset',30),'w-plain','重新开始')+
  button('map',picture('map',32),'w-plain','返回远行')+'</div>'))
}
// No reading required. The lesson borrows local pieces and the same relief
// as the actual board. All demonstration motion lives outside the save port.
function rules(tab=-1){
 if(!status||!['playing','lost'].includes(status.status)||where!=='playing')return;
 const v=status,pages=v.targets.slice();
 if(v.tool.kind)pages.push({key:v.tool.kind,name:v.tool.name,instruction:v.tool.description,remaining:v.tool.charges});
 if(!pages.length)return;
 if(!pages[tab])tab=Math.max(0,pages.findIndex(t=>t.remaining));
 const t=pages[tab],key=t.key;
 const nameFor=item=>item.key==='deliveries'&&twinRoute(v)?boatName(v):item.name;
 const help=nameFor(t)+'。'+t.instruction;
 const nav=pages.map((item,j)=>{
  const k=item.key,isTool=k===v.tool.kind;
  const fig=isTool?ico(k==='rainVeil'?'rain':'cup',34):iconGoal(k);
  const label=nameFor(item)+'，'+(item.remaining?'剩余'+item.remaining:'完成')+'。'+item.instruction;
  return '<button type="button" data-go="lesson/'+j+'" aria-pressed="'+(j===tab)+'" aria-label="'+esc(label)+'"><span data-lesson-goal="'+esc(k)+'">'+fig+'</span><b>'+(item.remaining||ico('check',18))+'</b></button>'
 }).join('');
 const type=t.type??(key==='beacons'&&v.beaconTarget?.type!=null?v.beaconTarget.type:v.targets.find(e=>e.type!=null)?.type??0);
 const wide=key==='lines'||key==='specials',four=wide?4:3;
 const stamps=Array.from({length:four},()=>tokenStamp(v.region,type,47)).join('');
 const area='<div class="w-stagelet" data-lesson="'+esc(key)+'" data-type="'+type+'" aria-label="'+esc(help)+'，再看一次" role="button" tabindex="0">'+
  '<div class="w-example" aria-hidden="true"><span>'+stamps+'</span>'+ico('next',32)+iconGoal(key)+'</div>'+
  '<div class="w-imitate" aria-hidden="true">'+littleHand+'</div></div>';
 modal('rules',paper('w-note','<div class="w-picks" role="group" aria-label="目标和道具">'+nav+'</div>'+area+(v.status==='lost'?primary('backToResult','back','返回本关结果'):primary('cancel','play','继续游戏'))));
 const current=shade.querySelector('[aria-pressed="true"]');if(current)current.focus({preventScroll:true})
}
function reward(id){
 const r=game.claim(id);if(!r.ok){flash(r.toast||'尚未通关');return false}
 if(!r.duplicate)play('chest_open',.85);
 if(game===formal&&!game.trial)rememberGifts(game);
 if(status)status=game.snapshot();
 return r
}
async function liftBoard(){
 if(status?.nextStageId)studio.prepareStop(C.catalog.find(v=>v.id===status.nextStageId));
 if(props)props.root.active=false;
 surface.classList.add('away');
 await studio.finish()
}
const finalStop=id=>id===C.catalog[C.catalog.length-1]?.id;
// Keep the original alternating rest stops. From the millrace on,
 // every new chapter is a stopping point. A former terminus still
 // offers the cabin after a new destination has been added.
const restChapters=new Set(['windcourt','bistro','library','riverlight','saltmirror','bluegrotto','kitehouse']);
const restStops=new Set();
let everyLanding=false;
for(const chapter of C.chapters){
 if(chapter.id==='millrace')everyLanding=true;
 if(!everyLanding&&!restChapters.has(chapter.id))continue;
 const last=C.catalog.find(x=>x.region===chapter.id&&x.ordinal===chapter.count);
 if(last)restStops.add(last.id)
}
const homeStop=id=>finalStop(id)||restStops.has(id);
const cabinButton=()=>button('cabin',picture('home',36),'w-text','回到灯塔小屋');
function result(){
 const v=status,won=v.status==='won';
 const title=won?(v.regionComplete?region().short+'完成':v.name):'再试一次';
 // The remaining pieces double as doors into their own short demonstration.
 const missed=won?'':v.targets.map((o,index)=>{
  if(!o.remaining)return '';
  const label=o.key==='deliveries'&&twinRoute(v)?boatName(v):o.name;
  return button('lesson/'+index,'<span data-wish="'+esc(o.key)+'">'+iconGoal(o.key,v)+'</span>'+
   '<b data-wish-number="'+o.remaining+'">'+o.remaining+'</b>','w-wish',label+'还差'+o.remaining+'，看一遍玩法')
 }).join('');
 const action=won&&v.canClaim?primary('claim','box','收下奖励'):
  won&&(finalStop(v.stageId)||!v.nextStageId)?primary('cabin','home','回到灯塔小屋'):
  won?primary('continue','play','下一关'):primary('restart','reset','再玩一次');
 modal('w-finish',paper('w-note','<h2 class="w-a11y">'+esc(title)+'</h2>'+
  (won?stars(v.stars)+'<div class="w-score" aria-label="'+v.score+'分"><b data-score="'+v.score+'">'+v.score+'</b></div>':
   '<div class="w-wishes" role="group" aria-label="'+esc(v.failHint)+'">'+missed+'</div>')+
  action+'<div class="w-end-row">'+
  (won&&!v.canClaim&&homeStop(v.stageId)&&v.nextStageId&&!finalStop(v.stageId)?cabinButton():'')+
  button('map',picture('map',31),'w-text','返回远行')+
  (won&&!v.canClaim?button('restart',ico('reset',30),'w-text','重玩这一关'):'')+'</div>'))
}
function showCard(id,fromResult=false){
 const item=game.list().find(x=>x.id===id),r=game.regions().find(t=>t.id===item.region);
 const next=fromResult&&status?.nextStageId;
 const home=fromResult&&(finalStop(id)||!next),invitation=fromResult&&(homeStop(id)||id==='r21-bamboo-05');
 const stamp=(item.ordinal-1)%6;
 const menu=home?primary('cabin','home','回到灯塔小屋')+'<div class="w-end-row">'+
    button('map',picture('map',32),'w-text','选择目的地')+button('restart',ico('reset',31),'w-text','重玩这一关')+'</div>':
  next?primary('continue','play','下一关')+'<div class="w-end-row">'+
   button('map',picture('map',32),'w-text','选择目的地')+(homeStop(id)?cabinButton():'')+
   (id==='r35-kitehouse-05'?button('restart',ico('reset',31),'w-text','重玩这一关'):'')+'</div>':
  primary('journal','book','回到手帐');
 // This particular keepsake remains available even after later chapters
 // are added. It is also reachable through the collected-card index.
 if((id==='r27-library-05'||id==='r31-saltmirror-05')&&W.TravelAlbum){
  const book='<button type="button" data-go="leaf" data-scrapbook="'+(item.region==='saltmirror'?'two':'one')+'" class="w-album" aria-label="翻阅旅途画册">'+
   tokenStamp(item.region,0,87)+ico('next',30)+'</button>';
  return modal('post',paper('w-note w-scrapbook',book+menu))
 }
 // A collected card can be read in full by deliberately opening the journal.
 if(!fromResult){
  // Reading is opt-in. The play route only sees a folded gift.
  const note=item.note?'<p class="w-letter">'+esc(item.note)+'</p>':'';
  return modal('post','<article class="w-paper w-note w-kept" data-diary="'+item.region+'">'+
    '<div data-keep="'+stamp+'">'+tokenStamp(item.region,stamp,80)+'</div><h2>'+esc(item.name)+'</h2>'+note+
    (r.claimed?'<div class="w-printed">'+ico('stamp',23)+esc(r.memento)+'</div>':'')+
    menu+'</article>')
 }
 const mark=r.claimed?'<div class="w-sign">'+ico('stamp',21)+esc(r.memento)+'</div>':'';
 modal('post',paper('w-note','<div data-token="'+stamp+'" class="w-postage folded">'+tokenStamp(item.region,stamp,67)+'</div>'+
   '<div class="w-got" aria-label="收到了明信片">'+ico('check',23)+'</div>'+mark+
   (invitation&&next&&!home?'<div class="w-invite">'+tokenStamp(game.list().find(x=>x.id===next)?.region||'coast',id==='r21-bamboo-05'?3:id==='r25-bistro-05'?0:1,33)+'</div>':'')+menu))
}
function tokenStamp(id,n,size){
 const a=W.tokenIcon(id,(Number.isInteger(n)?n:0)%6);
 return a?'<img width="'+size+'" height="'+size+'" draggable="false" alt="" src="'+a.url()+'">':ico('feather',size);
}
function journal(direction=0){
 const r=region(),v=rows(),n=game.progress().openedChests.length;
 const items=v.map((x,i)=>{
  const label=x.chestOpened?x.stars+'颗星，阅读明信片':x.cleared?'收下奖励':'尚未通关';
  const star=x.chestOpened?Math.max(1,x.stars):x.cleared?0:-1;
  const fallback=x.chestOpened?stars(x.stars):x.cleared?picture('box',24):ico('lock',17);
  return '<button type="button" data-go="post/'+i+'" data-mark="'+i+'" data-stars="'+star+'"'+(!x.cleared?' aria-disabled="true"':'')+
    ' aria-label="'+(i+1)+'，'+esc(x.name+'，'+label)+'">'+tokenStamp(r.id,i,52)+'<span class="w-roll">'+(i+1)+'</span><span class="w-stamp-mark">'+fallback+'</span></button>'
 }).join('');
 const prize=r.claimed?'<div class="w-printed">'+ico('stamp',26)+esc(r.memento)+'</div>':
   r.complete?button('memento',picture('box',42),'w-book-gift','收下'+r.memento):'';
 const body='<div class="w-paper w-diary" data-diary="'+r.id+'" data-direction="'+direction+'">'+
  '<div class="w-placket"><span class="w-edition" aria-label="'+modeLine()+'，'+n+' 张明信片"><i data-mail>'+ico('stamp',24)+'</i>'+n+'</span>'+
   round('cancel','exit','合起手帐')+'</div>'+
  '<div class="w-diary-head">'+round('pageBack','prev','上一页')+'<h2 aria-label="旅行手帐，'+esc(r.short)+'">'+esc(r.short)+'</h2>'+round('pageNext','next','下一页')+'</div>'+
  '<div class="w-stamps" style="--columns:'+(v.length===4?2:3)+'">'+items+'</div>'+prize+'</div>';
 modal('journal',body);
 if(direction)shade.querySelector(direction>0?'[data-go=pageNext]':'[data-go=pageBack]')?.focus({preventScroll:true})
}
// Select by region ID so the six newer routes and any future reordering
// cannot pass an undefined index to the miniature mesh builder.
const stampType={coast:2,snow:1,rail:0,cloud:0,spring:2,fjord:1,oasis:2,harbor:2,mossgarden:5,falls:4,summit:0,
 paddy:2,lagoon:1,clocktown:4,lavender:2,mirrorice:4,bamboo:2,postwood:3,windcourt:1,canal:1,bistro:5,citrus:4,library:0,glassbay:3,riverlight:2,dawnvale:2,saltmirror:0,cliffmarket:1,bluegrotto:2,atoll:5,kitehouse:4,airfield:4,millrace:0,glasshouse:0,whitesail:4,reedbank:1,glowwood:0,kilnyard:0,starcape:0,bakehouse:0,flowercart:3,cloudrail:0,steamer:0,darkroom:0,playhouse:2,boatlift:2,springsteps:0,flowerclock:0,firclock:1,beegarden:0,dyebrook:4,bambooyard:0,elephantbend:4};
// The atlas only ever gets the numbers and stars of proven clears. A move
// from the directory cannot mutate the trip, or borrow a trial's ledger.
function visited(){
 if(where!=='map'||game!==formal||game.trial||game.progress().error)return [];
 try{return window.__windHost?.visited?.()||[]}catch{return []}
}
function footprints(){
 const here=visited();
 if(!here.length){index();return}
 const routes=[
  ['灯塔海岛',1,['beach',0],['beach',4],['beach',5],['island',0]],
  ['风车草甸',5,['meadow',2],['meadow',3],['meadow',4],['meadow',0]],
  ['天空之城',9,['skycity',0],['skycity',2],['skycity',3],['skycity',5]],
  ['风铃湖畔',13,['lakeside',0],['lakeside',1],['lakeside',2],['lakeside',3],['lakeside',4],['lakeside',5]]
 ];
 const stops=routes.map(([title,first,...pieces])=>{
  const seen=here.filter(x=>x.number>=first&&x.number<first+pieces.length);
  if(!seen.length)return '';
  const head='<b>'+title+'</b>';
  const icons=seen.map(({number,stars})=>{
   const [site,k]=pieces[number-first];
   return button('visit/'+number,tokenStamp(site,k,36)+'<strong>'+number+'</strong>','w-foot',
    title+'，第'+number+'关，已获'+stars+'颗星，练习')
  }).join('');
  return '<div class="w-trail'+(first===13?' w-lake':'')+'" role="group" aria-label="'+title+'">'+head+icons+'</div>'
 }).join('');
 modal('directory',paper('w-note w-steps',round('index','back','回到地图','w-dismiss')+
  '<h2>我的足迹</h2><p class="w-save">练习不改进度</p>'+stops));
}
function takeWalk(i){
 if(!Number.isInteger(i)||!shade.querySelector('.w-steps')||!visited().some(x=>x.number===i))return;
 const host=window.__windHost,owner=game;
 const comeBack=async played=>{
  // Preserve the exact map position and the same campaign instance. No
  // switch to trial, resume, reward, or implicit start when closing a walk.
  if(!root.hidden||game!==owner||!host.available())return;
  // Keep the campaign revision. A parallel save still trips its stale-save guard.
  previousFocus=d.activeElement;inset=outerFrame()?.use(root,true)||0;root.hidden=false;
  setCurtain(region().name);play('ui_book');
  await tour(sel,true);
  if(where!=='map'||root.hidden||game!==owner)return;
  if(!game.progress().error){
   footprints();
   shade.querySelector('[data-go="visit/'+i+'"]')?.focus({preventScroll:true})
  }
  if(!played)flash('这次没能出发，请再试一次。')
 };
 if(host?.visit?.(i,comeBack))close();
 else flash('等一等，再出发。')
}
function footprintEntry(){
 if(!visited().length)return '';
 const pair='<svg width="31" height="31" viewBox="0 0 36 36" aria-hidden="true"><g fill="#ffdf8b" transform="rotate(-12 10 21)"><ellipse cx="10" cy="19" rx="5.5" ry="8"/><path d="M6 28h8v2a4 4 0 0 1-8 0z"/></g><g fill="#fff7db" transform="rotate(12 26 14)"><ellipse cx="26" cy="10" rx="5.4" ry="8"/><path d="M22 19h8v2a4 4 0 0 1-8 0z"/></g></svg>';
 return button('footprints',pair+'我的足迹','w-steps-open','我的足迹，练习已过关的地方')
}
const shortPlace={coast:'灯塔',snow:'雪山',rail:'铁路',cloud:'云海',spring:'温泉',fjord:'峡湾',
 oasis:'绿洲',harbor:'白港',mossgarden:'苔庭',falls:'云瀑',summit:'茶室',paddy:'梯田',lagoon:'珊瑚湾',
 clocktown:'钟楼',lavender:'花坡',mirrorice:'冰湖',bamboo:'竹海',postwood:'邮局',windcourt:'风庭',canal:'水城',
 bistro:'餐厅',citrus:'橘园',library:'书屋',glassbay:'风铃铺',riverlight:'灯会',dawnvale:'岩谷',saltmirror:'盐湖',
 cliffmarket:'果市',bluegrotto:'蓝洞',atoll:'白沙岛',kitehouse:'纸坊',airfield:'飞行场',millrace:'水磨坊',glasshouse:'温室',whitesail:'白帆湾',reedbank:'浅滩',glowwood:'树谷',kilnyard:'陶窑',starcape:'观星台',bakehouse:'面包房',flowercart:'花车',cloudrail:'云桥',steamer:'轮渡',darkroom:'相馆',playhouse:'剧场',boatlift:'水梯',springsteps:'泉阶',flowerclock:'花钟',firclock:'报时屋',beegarden:'蜂园',dyebrook:'染花溪',bambooyard:'伞院',elephantbend:'象湾'};
// Keep the name and the landform in one row on short phones, including
// the last scroll position. The hit targets keep their physical size.
function chartRibbon(){
 const list=shade.querySelector('.w-islets');if(!list)return;
 const h=list.clientHeight,H=list.scrollHeight;
 const ribbon=list.nextElementSibling;ribbon.hidden=H<=h;
 const l=Math.round((h-14)*h/Math.max(H,1));
 ribbon.style.height=l+'px';
 ribbon.style.transform='translateY('+Math.round(Math.min(1,Math.max(0,list.scrollTop/Math.max(1,H-h)))*(h-l-14))+'px)';
}
function fitChart(center=false){
 const list=shade.querySelector('.w-islets');if(!list)return;
 const panel=list.closest('.w-chart');
 const free=shade.clientHeight-(panel.offsetHeight-list.offsetHeight)-34;
 const oldStep=list.querySelector('button').offsetHeight;
 const n=Math.max(1,Math.min(5,Math.floor(free/119)));
 const step=Math.max(116,Math.min(142,Math.floor(free/n)));
 const here=list.querySelector('.here');
 const prior=Math.round(list.scrollTop/oldStep);
 list.style.setProperty('--stops-height',n*step+'px');
 list.style.setProperty('--stop-height',step+'px');
 const row=center&&here?Math.round(here.offsetTop/step)-Math.floor((n-1)/2):prior;
 list.scrollTop=Math.max(0,row*step);
 chartRibbon();mini?.position();
}
function index(){
 const regions=game.regions(),allTrial=regions.every(r=>!r.unlocked);
 const places=regions.map((r,i)=>{
  const count=r.cleared+' / '+r.count;
  // Unstarted stops don't need rows of zeroes. Give each the same large
  // finger target. The full name and precise tally stay on the button.
  const state=!r.unlocked?(allTrial?'':ico('lock',19)):r.cleared===r.count?ico('star',21):r.cleared?count:'';
  return button('goto/'+i,'<span data-place="'+esc(r.id)+'" data-figure="'+(stampType[r.id]??0)+'"></span>'+
   '<b>'+esc(shortPlace[r.id]||r.name)+'</b>'+(state?'<em>'+state+'</em>':''),
   'w-islet'+(chosen===i?' here':''),
   r.name+'，'+(r.unlocked?'已完成 '+count:'未解锁，可试玩'))
 }).join('');
 const feet=footprintEntry();
 const mode=game.trial?modeLine():allTrial?ico('lock',17)+'可试玩':'';
 modal('directory',paper('w-note w-chart',round('cancel','exit','合起地图','w-dismiss')+
  '<h2>去哪里？</h2><div class="w-step-row">'+(mode?'<p class="w-save">'+mode+'</p>':'')+feet+
  '</div><div class="w-archipelago"><div class="w-records w-islets">'+places+'</div><i aria-hidden="true"></i></div>'));
 const list=shade.querySelector('.w-islets'),here=list.querySelector('.here');
 if(!mini?.chart)for(const el of list.querySelectorAll('[data-place]'))el.innerHTML=tokenStamp(el.dataset.place,+el.dataset.figure,64);
 if(here)here.setAttribute('aria-current','location');
 list.addEventListener('scroll',chartRibbon,{passive:true});
 fitChart(true);
}
async function admire(){
 if(!studio||busy||!studio.ready)return;
 busy=true;stopFocus();armed=null;paintHUD(status);studio.ready=false;
 // Goals use per-chapter keys. Withdraw the whole instrument set before
 // the first camera move, then paintHUD restores it after the return.
 if(props)props.root.active=false;
 surface.classList.add('away');
 let b=d.createElement('aside');b.innerHTML=button('return',ico('field',32),'w-round w-return','回到棋面');
 root.appendChild(b);
 studio.studying=true;
 if(studio.reduced)studio.setLens(0);else await studio.tween(studio.art.blue?1600:911,p=>studio.setLens(1-p));
 if(props&&studio){
  try{
   props.returnModel();b.classList.add('sculpted');
   studio.returnModel=()=>props?.returnModel();
  }catch(e){console.warn('Return inlay',e);props.root.active=false}
 }
 where='admire';busy=false
}
async function returnToBoard(){
 if(busy||where!=='admire')return;
 busy=true;where='playing';root.querySelector('aside')?.remove();
 studio.returnModel=null;if(props)props.root.active=false;
 if(studio.reduced)studio.setLens(1);else await studio.tween(studio.art.blue?1360:793,p=>studio.setLens(p));
 studio.studying=false;studio.ready=true;surface.classList.remove('away');paintHUD(status);busy=false;resetHint()
}
let savedRegion=0;
async function command(raw){
 if(root.hidden)return;
 if(busy){remember(raw);return}
 let [op,arg]=raw.split('/'),i=Number(arg);
 const r=region();
 play(op==='close'||op==='cancel'?'ui_back':op==='journal'||op==='leaf'?'ui_book':'ui_click',.55);
 switch(op){
  case 'cabin':{
   const host=window.__windHost;
   const leave=()=>{close();void Promise.resolve(host?.goHome?.()).then(r=>{
     if(r?.ok===false)console.warn('Homecoming',r.reason)
   }).catch(e=>console.error('Homecoming',e))};
   return window.WindCrossing?.veil?window.WindCrossing.veil(leave):leave()
  }
  case 'close':return close();
  case 'retry':return tour(sel);
  case 'rail':return turnStops(i);
  case 'stage':{
   const item=rows()[i];
   if(!item)return;
   if(item.id!==sel)return tour(item.id);
   if(!item.unlocked){surface.querySelector('[data-go=begin]')?.focus({preventScroll:true});return}
   return start()
  }
  case 'prev':return chooseRegion(chosen-1);
  case 'next':return chooseRegion(chosen+1);
  case 'goto':return chooseRegion(i);
  case 'cancel':if(['journal','post'].some(n=>shade.classList.contains(n)))chosen=savedRegion;return cancel();
  case 'map':case 'home':return tour(sel);
  case 'begin':return start();
  case 'yes':cancel();return start(true);
  case 'mode':trial??=C.create({trial:true,typeNames:W.tokenNames});game=game.trial?formal:trial;
   if(!game.trial)game.reload();
   return tour(sel);
  case 'index':return index();
  case 'footprints':return footprints();
  case 'visit':return takeWalk(i);
  case 'leaf':
   if(mini?.album)return mini.album.flip();
   if(shade.querySelector('[data-scrapbook]')){
    const el=shade.querySelector('[data-scrapbook]'),n=(Number(el.dataset.page||0)+1)%routeIds.length;
    el.dataset.page=String(n);el.innerHTML=tokenStamp(routeIds[n],n%6,87)+ico('next',30)
   }
   return;
  case 'journal':if(shade.hidden)savedRegion=chosen;return journal();
  case 'pageNext':case 'pageBack':chosen=(chosen+(op==='pageNext'?1:-1)+routeIds.length)%routeIds.length;return journal(op==='pageNext'?1:-1);
  case 'memento':reward(r.id);return journal();
  case 'post':{let s=rows()[i];if(!s?.cleared)return;
   if(s.chestOpened||reward(s.id))showCard(s.id);return}
  case 'guide':return rules();
  case 'lesson':return rules(i);
  case 'backToResult':if(status?.status==='lost'&&shade.classList.contains('rules'))return result();return;
  case 'pause':return pause();
  case 'restart':case 'retryRun':{
   if(op==='restart'&&status?.status==='playing'){
    return modal('paused',paper('w-note w-confirm','<h2>重新开始？</h2>'+
     '<div class="w-options">'+
     button('cancel',picture('play',41),'w-plain','继续当前游戏')+
     button('retryRun',ico('reset',35),'w-plain','确认重新开始')+'</div>'))
   }
   if(op==='retryRun'&&(!shade.querySelector('.w-confirm')||status?.status!=='playing'))return;
   const q=game.restart();if(!q.ok){flash(q.toast);return}
   return enter(q.after,true)
  }
  case 'hint':suggest(true);return;
  case 'explore':return admire();
  case 'return':return returnToBoard();
  case 'tool':{
   const tool=status.tool;
   if(!tool.enabled){flash(tool.precondition||'本局已使用');return}
   if(tool.kind==='rainVeil')return act(['tool','rainVeil']);
   if(!armed){stopFocus();armed='sunSeed'}
   else{armed=null;flash('');resetHint()}
   paintHUD(status);return
  }
  case 'claim':if(reward())showCard(sel,true);return;
  case 'continue':{
   const q=game.next();if(!q.ok){return tour(sel)}
   return enter(q.after,false,true)
  }
 }
}
function point(e){
 const r=root.getBoundingClientRect();
 return [(e.clientX-r.x)*390/r.width,(e.clientY-r.y)*844/r.height]
}
function displacement(i,x,y){
 const dst=Math.abs(x)>Math.abs(y)?i+Math.sign(x):i+7*Math.sign(y);return neighbor(i,dst)?dst:-1
}
function releaseView(complete=false){
 if(rotateDrag?.wheel&&!complete)studio?.stopWheel();
 rotateDrag=null;
 surface.classList.remove('scouting')
}
function turnCameraStart(e){
 if(!studio||busy||!shade.hidden)return;
 const [x,y]=point(e);
 rotateDrag={id:e.pointerId,x,y,yaw:studio.yaw,pitch:studio.pitch};
 if(where==='map')surface.classList.add('scouting');
 studio.rippleAt(x,y)
}
// Keep the last stops reachable with a regular mouse as well as a trackpad.
root.addEventListener('pointerdown',e=>{
 if(crossing){
  if(e.isPrimary!==false&&e.button===0){e.preventDefault();crossing.skip()}
  return
 }
 if(e.isPrimary===false&&studio?.art.summer?.hand){
  const wheel=rotateDrag?.wheel&&rotateDrag;
  if(wheel){
   releaseView();
   if(root.hasPointerCapture(wheel.id))root.releasePointerCapture(wheel.id);
   resetHint()
  }else studio.stopWheel();
  return
 }
 const prop=e.target.closest('button[data-go]')?.dataset.go;
 if(props&&(where==='playing'||where==='admire'&&prop==='return')&&shade.hidden&&(!busy||afterRoll(prop))&&e.isPrimary!==false&&e.button===0&&props.slots.has(prop)){
  propTouch={id:e.pointerId,prop};props.pulse(prop,true);refreshProps();
 }
 const rail=e.target.closest('.w-stages');
 if(rail&&e.pointerType==='mouse'&&e.button===0&&shade.hidden&&!busy)
  navTouch={rail,id:e.pointerId,x:e.clientX,start:rail.scrollLeft};
 if(e.isPrimary===false||busy||e.button!==0||!shade.hidden||e.target.closest('button'))return;
 if(!studio)return;
 if(where==='admire'||e.target.closest('.w-pan')){
  turnCameraStart(e);root.setPointerCapture(e.pointerId);return
 }
 // In a short portrait the transparent gap on either side of the
 // counter is still beach. Buttons have priority, including a tool.
 if(where==='playing'&&studio.ready&&studio.art.sand&&e.target.closest('footer')&&!e.target.closest('.w-count')){
  studio.beachAt(...point(e));return
 }
 if(where!=='playing'||!studio.ready||!e.target.closest('.w-playfield'))return;
 let [x,y]=point(e),from=studio.near(x,y);if(from<0){
  if(studio.art.summer&&studio.summerAt(x,y,false)){
   const wheel=!!studio.art.summer.hand&&(!studio.art.summer.turnAt||studio.summerAt(x,y,false,true));
   rotateDrag={id:e.pointerId,x,y,solo:true,wheel};
   if(wheel){
    clearTimeout(hintClock);removeMove();
    studio.art.summer.hand('start',x,y,studio.clock)
   }
   root.setPointerCapture(e.pointerId);return
  }
  const bank=studio.art.summer;
  if((bank?.boatlift||bank?.springsteps)&&bank.splash){
   rotateDrag={id:e.pointerId,x,y,solo:true,river:true};
   root.setPointerCapture(e.pointerId);return
  }
  if(!studio.beachAt(x,y))stopFocus();return
 }
 if(fixed(from))return;
 removeMove();gesture={id:e.pointerId,x,y,from,start:e.timeStamp};clearTimeout(hintClock);root.setPointerCapture(e.pointerId);
 studio.focus(from);studio.drag(from,0,0);
 if(studio.art.summer?.hand)window.__windHost?.brush?.(from,0,0)
});
root.addEventListener('pointermove',e=>{
 if(navTouch?.id===e.pointerId){
  const {x,rail,start}=navTouch;
  if(Math.abs(x-e.clientX)>4||rail.hasPointerCapture(e.pointerId)){
   rail.parentNode.classList.add('drag');rail.setPointerCapture(e.pointerId);rail.scrollLeft=start+x-e.clientX
  }
  return
 }
 let [x,y]=point(e);
 if(rotateDrag?.id===e.pointerId&&studio){
  const q=rotateDrag;if(Math.hypot(x-q.x,y-q.y)>8)q.moved=true;
  if(q.solo){
   if(q.wheel&&!busy&&shade.hidden)studio.art.summer.hand('move',x,y,studio.clock);
   return
  }
  studio.orbit(q.yaw-(x-q.x)*.27,q.pitch+(q.y-y)*.172,studio.distance);
  studio.rippleAt(x,y,true);
  return
 }
 const g=gesture;if(!g||e.pointerId!==g.id||busy)return;
 let dx=x-g.x,dy=y-g.y;
 if(Math.max(Math.abs(dx),Math.abs(dy))>10){
  g.to=displacement(g.from,dx,dy);studio.focus(g.from,g.to)
 }
 studio.drag(g.from,dx/51,dy/51);
 window.__windHost?.brush?.(g.from,dx/51,dy/51)
});
function endPointer(e){
 if(propTouch?.id===e.pointerId){props?.pulse(propTouch.prop,false);propTouch=null;refreshProps()}
 if(navTouch?.id===e.pointerId){navTouch.rail.parentNode?.classList.remove('drag');navTouch=null;}
 if(e.pointerId===rotateDrag?.id){
  const a=rotateDrag;
  if(a.wheel){
   const end=e.type==='pointerup'&&studio&&!busy&&shade.hidden;
   if(end)studio.art.summer.hand('end',...point(e),studio.clock);
   releaseView(!!end);resetHint();return
  }
  releaseView();
  if(!a.moved&&e.type==='pointerup'&&studio?.art?.summer&&!busy&&shade.hidden){
   const [x,y]=point(e);if(Math.hypot(a.x-x,a.y-y)<8){
    if(a.river)studio.rippleAt(x,y,false,true);else studio.summerAt(x,y,true)
   }
  }
 }
 if(gesture?.id!==e.pointerId)return;
 const g=gesture;gesture=null;liftSound();
 if(!studio||busy)return;
 studio.resetPointer(e.type==='pointerup');
 if(e.type!=='pointerup'){sticky=-1;resetHint();return}
 const [x,y]=point(e),dx=x-g.x,dy=y-g.y;
 if(armed&&(Math.hypot(dx,dy)>=12||e.timeStamp-g.start>720)){armed=null;paintHUD(status);stopFocus()}
 else if(Math.hypot(dx,dy)<12)selectTile(g.from);
 else{
  const to=displacement(g.from,dx,dy);
  if(to===-1)stopFocus();else if(!fixed(to))act(['swap',g.from,to])
 }
 resetHint()
}
for(let type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,endPointer);
root.addEventListener('wheel',e=>{
 const rail=e.target.closest('.w-stages');
 if(rail&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();rail.scrollLeft+=e.deltaY;return}
 if((where==='admire'||e.target.closest('.w-pan'))&&studio&&shade.hidden){
  e.preventDefault();studio.orbit(studio.yaw,studio.pitch,studio.distance+.009*e.deltaY)
 }
},{passive:false});
function onControlError(e){console.error('Journey control',e);busy=false;flash('请再试一次。')}
root.addEventListener('click',e=>{
 const b=e.target.closest('button[data-go]');if(!b||!root.contains(b)||!shade.hidden&&!shade.contains(b))return;
 command(b.dataset.go).catch(onControlError)
});
d.addEventListener('keydown',e=>{
 if(root.hidden)return;
 if(busy){
  if(crossing&&!e.repeat&&['Enter',' ','Escape'].includes(e.key)){e.preventDefault();crossing.skip();return}
  if(e.key==='Escape'&&afterRoll('pause')){e.preventDefault();remember('pause')}
  return
 }
 const k=e.key,dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[k];
 if(k==='Escape'){
  e.preventDefault();
  if(!shade.hidden){if(status?.status==='lost'&&shade.classList.contains('rules'))command('backToResult');else if(status?.status==='won'||status?.status==='lost')command('map');else command(shade.querySelector('.w-steps')?'index':'cancel')}
  else if(where==='playing')pause();else if(where==='admire')returnToBoard();else close();return
 }
 if(!shade.hidden){
  if(mini?.album&&k==='ArrowRight'){e.preventDefault();if(!e.repeat)command('leaf')}
  if(k==='Tab'){
   const choices=Array.from(shade.querySelectorAll('button:enabled,[tabindex="0"]')).filter(n=>n.offsetWidth);
   if(!choices.length)return;
   const i=choices.indexOf(d.activeElement);
   if(i===-1||i===(e.shiftKey?0:choices.length-1)){
    e.preventDefault();choices[e.shiftKey?choices.length-1:0].focus({preventScroll:true})
   }
  }
  return
 }
 if(where==='map'&&e.target.closest('.w-stages')&&['Home','End','ArrowRight','ArrowLeft'].includes(k)){
  e.preventDefault();
  const stops=all('.w-station'),i=stops.indexOf(e.target);
  const next=k==='Home'?0:k==='End'?stops.length-1:i+dir;
  if(stops[next]){stops[next].focus({preventScroll:true});stops[next].scrollIntoView({inline:'nearest',block:'nearest'})}
  return
 }
 if(where==='map'&&dir&&Math.abs(dir)===1){e.preventDefault();chooseRegion(chosen+dir);return}
 if(where==='playing'&&studio?.ready){
  if(dir){e.preventDefault();if(neighbor(keyboard,keyboard+dir))keyboard+=dir;
   studio.focus(keyboard,sticky);$('.w-playfield')?.focus({preventScroll:true})
  }else if((k==='Enter'||k===' ')&&!e.target.closest('button')){
   e.preventDefault();if(k===' '&&status.board[keyboard].special)act(['activate',keyboard]);else selectTile(keyboard)
  }else if(k==='h'||k==='H')suggest(true)
 }
},true);
d.addEventListener('visibilitychange',()=>{
 if(d.hidden&&studio){liftSound();if(studio.art.summer?.hand){studio.stopWheel();studio.resetPointer(false)}gesture=null;releaseView();if(busy)remember('pause');else if(where==='playing'&&shade.hidden)pause()}
});
function open(route,entry){
 if(!root.hidden||!window.__windHost?.available())return;
 formal=C.create({storage:storage(),typeNames:W.tokenNames});rememberGifts(formal);trial??=C.create({trial:true,typeNames:W.tokenNames});
 const wanted=routeIds.findIndex(id=>id===route);
 game=entry?.trial||wanted>=0&&!formal.list().some(v=>v.unlocked)?trial:formal;
 // A save can contain a later route while the first coast remains
 // locked. Return to the last accessible postcard when the open
 // routes are complete. An explicit trial always keeps its own entry.
 const stops=game.list();
 const onward=stops.find(v=>v.canResume)||stops.find(v=>v.unlocked&&!v.cleared);
 let preferred=onward;
 if(!preferred&&!game.trial){
  const opened=game.progress().openedChests;
  const byId=new Map(stops.filter(v=>v.unlocked&&v.cleared).map(v=>[v.id,v]));
  for(let i=(opened?.length??0)-1;i>=0&&!preferred;i--)preferred=byId.get(opened[i]);
  if(!preferred)preferred=stops.slice().reverse().find(v=>v.unlocked)
 }
 chosen=wanted>=0&&game.trial?wanted:Math.max(0,routeIds.indexOf(preferred?.region));
 // Keep unreadable progress separate. Never strand a family in a silent
 // in-memory session when the regular save could not be read.
 const readError=formal.progress().error;
 if(readError)game=trial;
 if(entry?.fromLake&&game.trial)chosen=0;
 previousFocus=d.activeElement;inset=outerFrame()?.use(root,true)||0;root.hidden=false;setCurtain(region().name);play('ui_book');
 const postcard=game.trial&&entry?.trial&&wanted>=0?rows()[entry.sample-1]:null;
 const landing=postcard?.id||(!game.trial&&preferred?.region===region().id?preferred.id:'');
 return tour(landing,true).then(()=>{if(readError&&!root.hidden)flash('未能读取进度，当前为试玩。原存档已保留。',4200)})
}
// A native win still owns its board until the sail has screened it.
// Only the handle issued here can enter without host.available(): that
// flag remains false for the entire duration of the ending command.
let captain=null;
async function prepareLake(info){
 const host=window.__windHost;
 if(!root.hidden||busy||captain||!info?.fromLake||!info.attemptId||
   !host?.lakeTicket?.()||!W.launchLake)return null;
 const owner=captain={};let ride=null,issued=false,ended=false;
 // Prepare plain shore data one group per visible boat frame. No camera,
 // music or saved state belongs to the next chapter until the transfer.
 let passage=W.coastPass?.({ordinal:1})??null,shore=null,buffers=null;
 const prime=cc=>{
  if(!passage){
   if(shore&&cc&&!buffers)buffers=W.ChapterSpace.tideMeshes(cc,shore);
   if(buffers&&!buffers.complete)buffers.advance();
   return
  }
  const task=passage.next();
  if(task.done){shore=task.value;passage=null}
 };
 const retire=()=>{buffers?.close();buffers=null;passage?.return?.();passage=shore=null};
 const alive=()=>captain===owner&&!ended&&host.lakeTicket();
 const visible=()=>!d.hidden&&host.onstage();
 const present=async()=>{
  while(alive()&&!visible())await new Promise(r=>requestAnimationFrame(r));
  return alive()&&visible()
 };
 // Release is idempotent, even if the native board is destroyed during
 // the swap. A pre-existing progress file is never cleared by this path.
 const withdraw=()=>{
  if(ended||captain!==owner)return;
  ended=true;captain=null;retire();
  host.liftResult(info.attemptId,0);
  crossing=null;ride?.dispose();release();sceneId='';status=null;
  setContent('','');cut.hidden=true;root.hidden=true;outerFrame()?.use(root,false);
  soundPlace('');busy=false;
  if(previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});
  window.WindCrossing?.refresh()
 };
 busy=true;previousFocus=d.activeElement;
 try{
  inset=outerFrame()?.use(root,true)||0;
  cancel();clearTimeout(cueTimer);cut.hidden=true;
  root.hidden=false;setContent('crossing','');
  ride=await W.launchLake(info,boat=>{crossing=boat},prime);
  if(!ride||!await present()){withdraw();return null}
 }catch(e){
  console.warn('Waiting for the lake boat',e);withdraw();return null
 }
 async function receive(){
  if(issued||!alive())return false;
  issued=true;
  if(!await present())return false;
  // Go to the real first shore, even when the previous trial stopped
  // elsewhere. Existing saved work is left available on the map.
  if(info.trial){
   trial??=C.create({trial:true,typeNames:W.tokenNames});game=trial
  }else{
   formal=C.create({storage:storage(),typeNames:W.tokenNames});
   if(formal.progress().error)return false;
   game=formal;rememberGifts(formal)
  }
  chosen=routeIds.indexOf('coast');
  if(chosen<0)return false;
  const first=rows()[0];
  if(!first?.unlocked)return false;
  sel=first.id;status=null;
  const live=game.list().find(v=>v.canResume);
  const wait=!!(live&&live.id!==sel)||!!first.cleared;
  // The outgoing passage covers even the short phone here. Let the
  // engine finish drawing while it retires the previous board. Only
  // then transfer camera ownership, in one synchronous task.
  if(first.ordinal===1)while(passage)prime();
  if(!ride.fast&&!ride.view?.reduced){
   await new Promise(resolve=>requestAnimationFrame(resolve));
   if(!await present())return false
  }
  ride.surface?.pause();ride.cam.enabled=false;
  const next=await W.ChapterSpace.load('coast',first,inset,ride.cc,first.ordinal===1?shore:null,buffers);
  retire();
  if(!alive()){next.dispose();return false}
  studio=next;studio.captain=host;sceneId=sel;
  if(!await present())return false;
  soundPlace(studio.key);
  await ride.arrive(studio);
  if(!await present())return false;
  crossing=null;
  ride.dispose(); // The mooring now owns the boat and its passenger.
  if(wait){
   studio.captain=null;ribbon();busy=false
  }else{
   const opened=game.enter(sel);
   if(!opened.ok)return false;
   studio.entering=!ride.fast&&!studio.reduced&&!live;
   busy=false;
   await enter(opened.after,ride.fast||!!live);
   if(!await present()||where!=='playing'||!studio?.ready||sceneId!==sel)return false;
   studio.captain=null
  }
  captain=null;ended=true;return true
 }
 return {commit:receive,cancel:withdraw}
}
const api={open,prepareLake,get sill(){return sillGifts??rememberGifts()},get visible(){return !root.hidden}};
if(new URLSearchParams(location.search).get('qfHooks')==='1'){
 api.inspect=()=>({where,busy,crossing:crossing?.note()??null,settling:!!settling,afterRoll:settling?.request??'',chosen,sel,stage:status?.stageId,trial:game?.trial,at:status?.turn,score:status?.score,
  modal:shade.hidden?'':shade.className,ready:studio?.ready,points:studio?.points,hit:studio?.hitSize,shelf:studio?.shelf,remaining:status?.moves,
  state:status?.status,rebounds,angle:studio?.yaw,lens:studio?.eye?.position?.y,hint:game?.hint(),parts:studio?.art?.parts.length,world:studio?.cells});
}
window.WindAtlas=api
})();
