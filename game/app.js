// LANTERNFALL: The Last Tidekeeper — original story deck-duel card game.
// 84 unique cards · 6 factions · 12 named rivals · 5 modes · 24 achievements · 18 relics · 8 puzzles.
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
let seed=(Date.now()%2147483647)||1;
function setSeed(n){seed=n>>>0||1;}
function rand(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(a){return a[Math.floor(rand()*a.length)];}
const factionOf=id=>FACTIONS.find(f=>f.id===id);

/* ---------------- save ---------------- */
const SAVE_KEY='lanternfall_v1';
let save={campaign:0,relics:[],wins:0,losses:0,cardsPlayed:0,burnDmg:0,shieldGained:0,healed:0,
  achievements:[],puzzlesSolved:[],endlessBest:0,difficulty:'normal',sound:true};
try{const raw=localStorage.getItem(SAVE_KEY);if(raw)save=Object.assign(save,JSON.parse(raw));}catch(e){}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),3200);}
function unlock(id){
  if(save.achievements.includes(id))return;
  const a=ACHIEVEMENTS.find(x=>x[0]===id);if(!a)return;
  save.achievements.push(id);persist();toast('🏆 Achievement: '+a[1]+' — '+a[2]);sfx('achieve');
}
function checkStatAchievements(){
  if(save.wins>=1)unlock('first_win');
  if(save.wins>=10)unlock('quick_10');
  if(save.campaign>=3)unlock('campaign_3');
  if(save.campaign>=6)unlock('campaign_6');
  if(save.campaign>=12)unlock('campaign_12');
  if(save.burnDmg>=100)unlock('burn_master');
  if(save.shieldGained>=200)unlock('shield_wall');
  if(save.healed>=150)unlock('healer');
  if(save.cardsPlayed>=100)unlock('cards_100');
  if(save.cardsPlayed>=500)unlock('cards_500');
  if(save.relics.length>=5)unlock('relics_5');
  if(save.endlessBest>=5)unlock('endless_5');
  if(save.endlessBest>=10)unlock('endless_10');
  if(save.puzzlesSolved.length>=1)unlock('puzzle_1');
  if(save.puzzlesSolved.length>=8)unlock('puzzle_all');
}

/* ---------------- audio (synthesised, no files) ---------------- */
let audioCtx=null;
function sfx(kind){
  if(!save.sound)return;
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const notes={play:[523,784],hit:[160,90],shield:[330,440],heal:[659,880],draw:[440,587],
      win:[523,659,784,1046],lose:[392,330,262,196],achieve:[784,988,1175],click:[600],burn:[220,180]}[kind]||[440];
    notes.forEach((f,i)=>{
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.type=kind==='hit'?'sawtooth':'sine';o.frequency.value=f;
      g.gain.setValueAtTime(.12,audioCtx.currentTime+i*.09);
      g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+i*.09+.22);
      o.connect(g);g.connect(audioCtx.destination);
      o.start(audioCtx.currentTime+i*.09);o.stop(audioCtx.currentTime+i*.09+.24);
    });
  }catch(e){}
}

/* ---------------- card rendering ---------------- */
function cardText(c){
  const f=c.fx,parts=[];
  if(f.d)parts.push('Deal <b>'+f.d+'</b> damage'+(f.hits?' <b>×'+f.hits+'</b> hits':'')+'.');
  if(f.drain)parts.push('Drain <b>'+f.drain+'</b> HP.');
  if(f.p)parts.push('Apply <b>'+f.p+' Burn/Poison</b>.');
  if(f.s)parts.push('Gain <b>'+f.s+' Shield</b>.');
  if(f.h)parts.push('Heal <b>'+f.h+' HP</b>.');
  if(f.dr)parts.push('Draw <b>'+f.dr+'</b> card'+(f.dr>1?'s':'')+'.');
  if(f.e)parts.push('Gain <b>'+f.e+' Energy</b>.');
  if(f.weak)parts.push('Enemy <b>Weakened '+f.weak+'</b>.');
  if(f.self)parts.push('Take <b>'+f.self+'</b> damage.');
  return parts.join(' ');
}
function cardHTML(c,opts){
  opts=opts||{};const f=factionOf(c.faction);
  const cls=['card','r'+c.rarity];if(opts.small)cls.push('small');if(opts.mini)cls.push('mini');
  if(opts.playable)cls.push('playable');if(opts.unaffordable)cls.push('unaffordable');
  const click=opts.onclick?' onclick="'+opts.onclick+'"':'';
  const key=opts.keyHint?'<div style="position:absolute;top:4px;right:6px;font-size:11px;color:#8a6a2f;font-weight:bold">['+opts.keyHint+']</div>':'';
  return '<div class="'+cls.join(' ')+'"'+click+' title="'+esc(c.name)+' — '+esc(c.flavour)+'">'
    +'<div class="cost">'+(opts.costShown!==undefined?opts.costShown:c.cost)+'</div>'
    +'<div class="cname">'+esc(c.name)+'</div>'
    +'<div class="art" style="background:radial-gradient(circle at 50% 35%,'+f.color+','+f.dark+' 78%)">'+f.glyph+'</div>'
    +'<div class="ctype">'+f.name+' · '+RARITY[c.rarity]+'</div>'
    +'<div class="ctext">'+cardText(c)+'</div>'
    +'<div class="cflav">'+esc(c.flavour)+'</div>'+key+'</div>';
}

/* ---------------- navigation / chrome ---------------- */
let screen='cover';
const NAV=[['cover','🏮 Home'],['campaign','Campaign'],['quick','Quick Duel'],['draft','Draft'],
  ['endless','Endless'],['puzzle','Puzzles'],['codex','Codex · 84'],['achievements','Achievements'],['help','How to Play']];
function renderNav(){
  $('#nav').innerHTML=NAV.map(n=>'<button class="navbtn'+(screen===n[0]?' on':'')+'" onclick="go(\''+n[0]+'\')">'+n[1]+'</button>').join('');
  $('#topstat').innerHTML='Campaign <b>'+Math.min(save.campaign,12)+'/12</b> · Wins <b>'+save.wins+'</b> · 🏆 <b>'
    +save.achievements.length+'/24</b> · <button class="navbtn" onclick="toggleSound()">'+(save.sound?'🔊':'🔇')+'</button>';
}
function toggleSound(){save.sound=!save.sound;persist();renderNav();}
function go(s){screen=s;B=null;renderNav();({cover:renderCover,campaign:renderCampaign,quick:renderQuick,
  draft:renderDraftStart,endless:renderEndless,puzzle:renderPuzzles,codex:()=>renderCodex('all'),
  achievements:renderAchievements,help:renderHelp}[s]||renderCover)();$('#main').scrollTop=0;}
$('#logo').onclick=()=>go('cover');

/* ---------------- cover ---------------- */
function renderCover(){
  const next=OPPONENTS[Math.min(save.campaign,11)];
  $('#main').innerHTML='<div class="screen cover">'
  +'<div class="lantern-row">🏮 ✦ 🏮 ✦ 🏮</div>'
  +'<div class="kicker">A story deck-duel in one long night</div>'
  +'<h1>LANTERNFALL</h1><h2>— THE LAST TIDEKEEPER —</h2>'
  +'<div class="scalebar">'
  +[['84','Unique Cards'],['6','Factions'],['12','Named Rivals'],['5','Game Modes'],['24','Achievements'],['18','Relics'],['8','Lethal Puzzles']]
    .map(x=>'<div class="sc"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')
  +'</div>'
  +'<p class="story">The harbour\'s <b>Last Lantern</b> has burned for three hundred years, and tonight '
  +'<b>twelve rivals</b> are coming up the lighthouse path to put it out — a wick-thief, a drowned queen\'s herald, '
  + 'a living harbourwall, and something vast between the stars. You are the <b>Tidekeeper</b>. '
  + 'Your deck is your argument: <b>Ember</b> burn, <b>Tide</b> healing, <b>Thorn</b> poison, <b>Storm</b> energy, '
  + '<b>Stone</b> shield and <b>Void</b> darkness. Keep the light alive until dawn.</p>'
  +'<div class="modegrid">'
  +MODES.map(m=>'<div class="modecard" onclick="go(\''+m[0]+'\')"><h3>'+m[1]+'</h3><p>'+m[2]+'</p></div>').join('')
  +'</div>'
  +'<div class="coverfoot">'
  +(save.campaign>=12
    ?'<button class="bigbtn" onclick="go(\'campaign\')">🏮 Campaign Complete — Replay the Night</button>'
    :'<button class="bigbtn" onclick="startCampaignBattle('+save.campaign+')">▶ Continue Campaign — Rival '+(save.campaign+1)+': '+esc(next[0])+'</button>')
  +'<button class="ghostbtn" onclick="go(\'codex\')">📖 Card Codex (84)</button>'
  +'<button class="ghostbtn" onclick="go(\'achievements\')">🏆 Achievements ('+save.achievements.length+'/24)</button>'
  +'<button class="ghostbtn" onclick="go(\'help\')">❓ How to Play</button></div>'
  +'<div class="factionrow" style="margin-top:14px;text-align:left">'
  +FACTIONS.map(f=>'<div class="factionbox"><h4 style="color:'+f.color+'">'+f.glyph+' '+f.name+' · 14 cards</h4><p>'+f.mechanic+'</p></div>').join('')
  +'</div>'
  +'<div class="keys">Keyboard: <b>1–9</b> play a card · <b>E</b> end turn · <b>Esc</b> home · <b>M</b> mute &nbsp;|&nbsp; Mouse: click any glowing card</div>'
  +'</div>';
}

/* ---------------- decks ---------------- */
const STARTER_DECK=['ember1','ember4','ember5','tide1','tide4','tide8','thorn2','thorn6','thorn8',
 'storm1','storm4','storm9','stone1','stone4','stone9','void1','void4','void8','ember2','tide6'];
function opponentDeck(factionId,skill){
  const own=CARDS.filter(c=>c.faction===factionId&&c.rarity<=1);
  const deck=own.map(c=>c.id);
  if(skill>=2)deck.push(factionId+'9');            // one Epic for masters
  if(skill>=3)deck.push(factionId+'10');           // a second Epic for legends
  const neutrals=CARDS.filter(c=>c.faction!==factionId&&c.rarity===0);
  while(deck.length<20)deck.push(pick(neutrals).id);
  return shuffle(deck);
}
function difficultyMult(){return save.difficulty==='easy'?.8:save.difficulty==='hard'?1.25:1;}
function difficultyChips(){
  return '<div class="chiprow">'+DIFFICULTIES.map(d=>'<button class="chip'+(save.difficulty===d[0]?' on':'')
    +'" title="'+d[2]+'" onclick="setDifficulty(\''+d[0]+'\')">'+d[1]+'</button>').join('')
    +'<span style="align-self:center;color:var(--dim);font-size:13px">'
    +DIFFICULTIES.find(d=>d[0]===save.difficulty)[2]+'</span></div>';
}
function setDifficulty(d){save.difficulty=d;persist();go(screen);}

/* ---------------- campaign / quick / modes screens ---------------- */
function rivalCard(i,mode){
  const o=OPPONENTS[i],f=factionOf(o[2]);
  const locked=mode==='campaign'&&i>save.campaign;
  const done=mode==='campaign'&&i<save.campaign;
  const hp=Math.round(o[3]*difficultyMult());
  return '<div class="rival'+(locked?' locked':'')+(done?' done':'')+'"><div class="num">'+(i+1)+'</div>'
   +'<div class="rp">'+o[5]+'</div><h3>'+esc(o[0])+(done?' ✓':'')+'</h3>'
   +'<div class="rt">'+esc(o[1])+'</div>'
   +'<div class="rq">'+esc(o[6])+'</div>'
   +'<div class="rmeta"><span style="color:'+f.color+'">'+f.glyph+' '+f.name+'</span> · ❤ <b>'+hp+'</b> HP · Skill <b>'
   +['Novice','Adept','Master','Legend'][o[4]]+'</b></div>'
   +(locked?'<button class="ghostbtn" disabled>🔒 Defeat Rival '+i+' first</button>'
     :'<button class="'+(mode==='campaign'&&i===save.campaign?'bigbtn':'ghostbtn')+'" onclick="'
       +(mode==='campaign'?'startCampaignBattle':'startQuickBattle')+'('+i+')">'
       +(done?'↻ Replay Duel':'⚔ Duel '+esc(o[0].split(' ')[0]))+'</button>')
   +'</div>';
}
function relicStripHTML(){
  if(!save.relics.length)return '<span style="color:var(--dim)">No relics yet — win campaign duels to earn them.</span>';
  return save.relics.map(k=>{const r=RELICS.find(x=>x[3]===k);
    return '<span class="rl" title="'+esc(r[0])+': '+esc(r[2])+'">'+r[1]+' '+esc(r[0])+'</span>';}).join(' ');
}
function renderCampaign(){
  const idx=Math.min(save.campaign,11),o=OPPONENTS[idx];
  $('#main').innerHTML='<div class="screen"><h2 class="page">🏮 Campaign — The Long Night</h2>'
  +'<p class="sub">Twelve rivals climb the lighthouse path before dawn. Defeat each to earn a relic and face the next. '
  +'Progress: <b style="color:var(--gold)">'+Math.min(save.campaign,12)+' / 12</b> rivals defeated.</p>'
  +difficultyChips()
  +(save.campaign<12?'<div class="panel"><h3 style="color:#ffe3ae;font-size:20px">Next: Rival '+(idx+1)+' — '+o[5]+' '+esc(o[0])
     +', <span style="color:var(--dim);font-size:15px">'+esc(o[1])+'</span></h3><p style="margin-top:7px;line-height:1.55">'+esc(o[7])+'</p>'
     +'<p style="margin-top:9px"><button class="bigbtn" onclick="startCampaignBattle('+idx+')">⚔ Begin the Duel</button></p></div>'
    :'<div class="panel"><h3 style="color:#ffe3ae">🌅 Dawn. The Lantern still burns.</h3>'
     +'<p style="margin-top:6px">You defeated all 12 rivals. Replay any duel, chase Endless waves, or reset the night.</p></div>')
  +'<div class="panel"><b style="color:#ffe3ae">Your Relics ('+save.relics.length+'/18):</b> <span class="relicstrip" style="display:inline-flex;max-width:none;vertical-align:middle">'
  +relicStripHTML()+'</span></div>'
  +'<div class="ladder">'+OPPONENTS.map((_,i)=>rivalCard(i,'campaign')).join('')+'</div>'
  +'<p style="margin-top:16px"><button class="ghostbtn" onclick="resetCampaign()">↺ Reset Campaign &amp; Relics</button></p></div>';
}
function resetCampaign(){save.campaign=0;save.relics=[];persist();renderNav();renderCampaign();toast('A new night begins. The Lantern is lit.');}
function renderQuick(){
  $('#main').innerHTML='<div class="screen"><h2 class="page">⚔ Quick Duel</h2>'
  +'<p class="sub">Any of the 12 rivals, any difficulty, no story strings attached. Your campaign relics come with you.</p>'
  +difficultyChips()
  +'<div class="ladder">'+OPPONENTS.map((_,i)=>rivalCard(i,'quick')).join('')+'</div></div>';
}
function renderEndless(){
  $('#main').innerHTML='<div class="screen"><h2 class="page">🌊 Endless Ascension</h2>'
  +'<p class="sub">The tide keeps sending rivals. Each wave is stronger than the last; you heal 30% between waves '
  +'and keep your relics. Best run so far: <b style="color:var(--gold)">'+save.endlessBest+' waves</b>.</p>'
  +difficultyChips()
  +'<div class="panel"><h3 style="color:#ffe3ae">How far can the light reach?</h3>'
  +'<p style="margin:8px 0;line-height:1.55">Wave 1 starts gentle. By wave 5 the rivals out-stat the campaign\'s '
  +'mid-game; by wave 10 you are duelling legends with inflated HP. Achievements wait at waves 5 and 10.</p>'
  +'<button class="bigbtn" onclick="startEndless(1,0)">🌊 Begin Wave 1</button></div>'
  +'<div class="ladder">'+OPPONENTS.slice(0,8).map((o,i)=>'<div class="rival"><div class="rp">'+o[5]+'</div><h3>'
    +esc(o[0])+'</h3><div class="rt">'+esc(o[1])+'</div><div class="rmeta">Returns every 12 waves, stronger.</div></div>').join('')+'</div></div>';
}
function renderPuzzles(){
  $('#main').innerHTML='<div class="screen"><h2 class="page">🧩 Lethal Puzzles</h2>'
  +'<p class="sub">8 hand-crafted boards. You have one hand, one pool of Energy, one turn — find the exact lethal line. '
  +'Solved: <b style="color:var(--gold)">'+save.puzzlesSolved.length+' / 8</b>.</p>'
  +'<div class="ladder">'+PUZZLES.map((p,i)=>{
      const solved=save.puzzlesSolved.includes(i);
      return '<div class="rival'+(solved?' done':'')+'"><div class="num">'+(i+1)+'</div><div class="rp">🧩</div>'
      +'<h3>'+esc(p[0])+(solved?' ✓':'')+'</h3><div class="rt">vs '+esc(p[1])+'</div>'
      +'<div class="rq">“'+esc(p[7])+'”</div>'
      +'<div class="rmeta">Enemy ❤ <b>'+p[2]+'</b>'+(p[3]?' + 🛡 <b>'+p[3]+'</b>':'')+' · Your ⚡ <b>'+p[5]+'</b> · Hand <b>'+p[6].length+'</b> cards</div>'
      +'<button class="'+(solved?'ghostbtn':'bigbtn')+'" onclick="startPuzzle('+i+')">'+(solved?'↻ Solve Again':'🧩 Attempt Puzzle')+'</button></div>';
    }).join('')+'</div></div>';
}

/* ---------------- draft ---------------- */
let draft=null;
function draftChoices(){
  const pool=CARDS.filter(c=>{const r=rand();return c.rarity===0||(c.rarity===1&&r<.55)||(c.rarity===2&&r<.3)||(c.rarity===3&&r<.16);});
  return shuffle(pool.slice()).slice(0,3).map(c=>c.id);
}
function renderDraftStart(){
  draft={picks:[],choices:draftChoices()};
  renderDraft();
}
function renderDraft(){
  const n=draft.picks.length;
  if(n>=15){
    $('#main').innerHTML='<div class="screen" style="text-align:center"><h2 class="page">🎴 Your Drafted Deck (15)</h2>'
    +'<p class="sub">Fifteen cards, chosen by you, one hard decision at a time. A rival is already climbing the path…</p>'
    +'<div class="codexgrid">'+draft.picks.map(id=>cardHTML(CARD_BY_ID[id],{mini:true})).join('')+'</div>'
    +'<p style="margin-top:20px"><button class="bigbtn" onclick="startDraftBattle()">⚔ Duel With This Deck</button> '
    +'<button class="ghostbtn" onclick="renderDraftStart()">↺ Redraft</button></p></div>';
    return;
  }
  $('#main').innerHTML='<div class="screen" style="text-align:center"><h2 class="page">🎴 Draft — Pick '+(n+1)+' of 15</h2>'
  +'<p class="sub">Choose 1 of 3 cards. Build a curve: cheap early plays, a few finishers, some shield and draw. '
  +'Rare, Epic and Legendary cards appear less often.</p>'
  +'<div class="draftrow">'+draft.choices.map((id,i)=>cardHTML(CARD_BY_ID[id],{onclick:'draftPick('+i+')'})).join('')+'</div>'
  +'<div class="panel"><b style="color:#ffe3ae">Deck so far ('+n+'/15):</b><div class="decklist" style="margin-top:8px">'
  +(n?draft.picks.map(id=>{const c=CARD_BY_ID[id];const f=factionOf(c.faction);
      return '<span class="dl" style="border-color:'+f.color+'">'+f.glyph+' '+esc(c.name)+' · '+c.cost+'⚡</span>';}).join('')
    :'<span style="color:var(--dim)">Empty — your first pick awaits above.</span>')
  +'</div></div></div>';
}
function draftPick(i){
  draft.picks.push(draft.choices[i]);sfx('draw');
  draft.choices=draftChoices();renderDraft();
}

/* ---------------- codex / achievements / help ---------------- */
function renderCodex(filter){
  screen='codex';renderNav();unlock('codex');
  const list=filter==='all'?CARDS:CARDS.filter(c=>c.faction===filter);
  $('#main').innerHTML='<div class="screen"><h2 class="page">📖 Card Codex — All 84 Cards</h2>'
  +'<p class="sub">Six factions, fourteen cards each: Commons to Legendaries. Every card below is real, playable, and in someone\'s deck tonight.</p>'
  +'<div class="chiprow"><button class="chip'+(filter==='all'?' on':'')+'" onclick="renderCodex(\'all\')">All 84</button>'
  +FACTIONS.map(f=>'<button class="chip'+(filter===f.id?' on':'')+'" style="border-color:'+f.color+'" onclick="renderCodex(\''
    +f.id+'\')">'+f.glyph+' '+f.name+' · 14</button>').join('')+'</div>'
  +'<div class="factionrow" style="margin-bottom:14px">'
  +FACTIONS.map(f=>'<div class="factionbox"><h4 style="color:'+f.color+'">'+f.glyph+' '+f.name+' — '+f.title+'</h4><p>'+f.mechanic+'</p></div>').join('')
  +'</div><div class="codexgrid">'+list.map(c=>cardHTML(c,{mini:true})).join('')+'</div></div>';
}
function renderAchievements(){
  $('#main').innerHTML='<div class="screen"><h2 class="page">🏆 Achievements — '+save.achievements.length+' / 24</h2>'
  +'<p class="sub">Lifetime: <b style="color:var(--gold)">'+save.wins+'</b> wins · <b style="color:var(--gold)">'+save.losses
  +'</b> losses · <b style="color:var(--gold)">'+save.cardsPlayed+'</b> cards played · <b style="color:var(--gold)">'
  +save.burnDmg+'</b> burn/poison damage · <b style="color:var(--gold)">'+save.shieldGained+'</b> shield gained · best Endless run <b style="color:var(--gold)">'
  +save.endlessBest+' waves</b>.</p>'
  +'<div class="achgrid">'+ACHIEVEMENTS.map(a=>{
      const got=save.achievements.includes(a[0]);
      return '<div class="ach'+(got?' got':'')+'"><div class="ai">'+a[3]+'</div><div><h4>'+esc(a[1])+(got?' ✓':'')
      +'</h4><p>'+esc(a[2])+'</p></div></div>';}).join('')+'</div>'
  +'<h2 class="page" style="margin-top:26px;font-size:26px">🏺 Relics — '+save.relics.length+' / 18 held</h2>'
  +'<p class="sub">Win campaign duels to choose 1 of 3 relics after each victory.</p>'
  +'<div class="achgrid">'+RELICS.map(r=>{
      const got=save.relics.includes(r[3]);
      return '<div class="ach'+(got?' got':'')+'"><div class="ai">'+r[1]+'</div><div><h4>'+esc(r[0])+(got?' ✓':'')
      +'</h4><p>'+esc(r[2])+'</p></div></div>';}).join('')+'</div></div>';
}
function renderHelp(){
  $('#main').innerHTML='<div class="screen"><h2 class="page">❓ How to Play</h2>'
  +'<p class="sub">A duel is a race to zero: reduce your rival\'s HP to 0 before they do the same to you. '
  +'Your hand is at the bottom; your rival\'s hand is face-up at the top — plan around what they hold.</p>'
  +'<div class="helpcols"><div class="panel"><h3 style="color:#ffe3ae;margin-bottom:8px">⚔ The Duel</h3><ul>'
  +'<li><b>Energy ⚡</b> pays card costs (top-left orb). It refills and grows every turn: 3, 3, 4, 4, 5…</li>'
  +'<li>Click a card — or press <b>1–9</b> — to play it. Press <b>E</b> or End Turn when done.</li>'
  +'<li><b>Shield 🛡</b> absorbs damage, then resets at the start of its owner\'s next turn.</li>'
  +'<li><b>Burn/Poison 🔥</b> deals its stacks as damage at the start of the victim\'s turn, then fades by 1.</li>'
  +'<li><b>Weakened 🌑</b> reduces the damage that fighter\'s cards deal.</li>'
  +'<li>You draw 2 cards per turn. Empty deck? Your discard pile reshuffles in.</li></ul></div>'
  +'<div class="panel"><h3 style="color:#ffe3ae;margin-bottom:8px">🏮 The Night</h3><ul>'
  +'<li><b>Campaign:</b> 12 named rivals in story order; choose a relic after each win.</li>'
  +'<li><b>Quick Duel:</b> any rival, any of 3 difficulties.</li>'
  +'<li><b>Draft:</b> build a 15-card deck from 15 choices of 3, then duel.</li>'
  +'<li><b>Endless:</b> escalating waves, heal 30% between them.</li>'
  +'<li><b>Puzzles:</b> 8 one-turn lethal boards.</li>'
  +'<li>Progress, relics and 24 achievements save automatically in your browser.</li></ul></div></div>'
  +'<div class="factionrow">'
  +FACTIONS.map(f=>'<div class="factionbox"><h4 style="color:'+f.color+'">'+f.glyph+' '+f.name+' — '+f.title+'</h4><p>'+f.mechanic+'</p></div>').join('')
  +'</div></div>';
}

/* ---------------- battle engine ---------------- */
let B=null;
function hasRelic(k){return B&&B.relics.includes(k);}
function newFighter(name,title,glyph,faction,hp,deck){
  return {name,title,glyph,faction,hp,maxhp:hp,shield:0,burn:0,weak:0,
    hand:[],deck:shuffle(deck.slice()),discard:[],energy:0,maxEnergy:3};
}
function drawCards(who,n){
  for(let i=0;i<n;i++){
    if(!who.deck.length){who.deck=shuffle(who.discard);who.discard=[];}
    if(!who.deck.length||who.hand.length>=10)return;
    who.hand.push(who.deck.pop());
  }
}
function log(msg,cls){B.log.push('<span class="'+(cls||'sys')+'">'+msg+'</span>');if(B.log.length>60)B.log.shift();}
function floater(text,color,enemySide){
  const el=document.createElement('div');el.className='floater';el.textContent=text;el.style.color=color;
  el.style.left=(enemySide?62:30)+'%';el.style.top=(enemySide?26:58)+'%';
  document.body.appendChild(el);setTimeout(()=>el.remove(),1150);
}
function startBattle(cfg){
  screen='battle';renderNav();
  const o=cfg.opp;
  const player=newFighter('You — The Tidekeeper','Keeper of the Last Lantern','🏮','ember',
    cfg.playerHp||(36+(save.relics.includes('maxhp')&&cfg.useRelics?10:0)),cfg.playerDeck);
  const enemy=newFighter(o[0],o[1],o[5],o[2],cfg.enemyHp,opponentDeck(o[2],o[4]));
  B={mode:cfg.mode,oppIdx:cfg.oppIdx,puzzleIdx:cfg.puzzleIdx,wave:cfg.wave||0,
     player,enemy,turn:1,over:false,busy:false,instant:!!cfg.instant,
     relics:cfg.useRelics?save.relics.slice():[],log:[],played:0,energySpentTurn:0,
     cardsThisTurn:0,revived:false,playerDeckSize:cfg.playerDeck.length};
  if(cfg.puzzle){
    const p=PUZZLES[cfg.puzzleIdx];
    player.hp=player.maxhp=p[4];player.hand=p[6].slice();player.deck=[];player.energy=player.maxEnergy=p[5];
    enemy.hp=enemy.maxhp=p[2];enemy.shield=p[3];enemy.hand=[];enemy.deck=[];
    log('🧩 Puzzle: deal '+p[2]+' damage'+(p[3]?' through '+p[3]+' Shield':'')+' this turn. Hint: '+esc(p[7]),'sys');
  }else{
    drawCards(player,5+(hasRelic('handplus')?2:0));
    drawCards(enemy,5);
    if(hasRelic('shield6'))player.shield+=6;
    if(hasRelic('opening')){enemy.hp-=6;log('ϟ Thunderhead Jar strikes '+esc(enemy.name)+' for 6.','you');}
    player.energy=player.maxEnergy=maxEnergyFor(1)+(hasRelic('energy2')?2:0);
    log('🏮 '+esc(enemy.name)+' climbs the lighthouse path. “'+esc(o[6].replace(/[“”]/g,''))+'”','foe');
    log('Your turn. Play cards with mouse or keys 1–9, then End Turn (E).','sys');
  }
  renderBattle();
}
function maxEnergyFor(turn){return Math.min(3+Math.floor((turn-1)/2),7)+(hasRelic('energy')?1:0);}
function startCampaignBattle(i){
  const o=OPPONENTS[i];
  startBattle({mode:'campaign',oppIdx:i,opp:o,enemyHp:Math.round(o[3]*difficultyMult()),
    playerDeck:STARTER_DECK,useRelics:true});
  log('📖 '+esc(o[7]),'sys');renderBattle();
}
function startQuickBattle(i){
  const o=OPPONENTS[i];
  startBattle({mode:'quick',oppIdx:i,opp:o,enemyHp:Math.round(o[3]*difficultyMult()),
    playerDeck:STARTER_DECK,useRelics:true});
}
function startDraftBattle(){
  const i=Math.floor(rand()*8)+2,o=OPPONENTS[i];
  startBattle({mode:'draft',oppIdx:i,opp:o,enemyHp:Math.round(o[3]*difficultyMult()),
    playerDeck:draft.picks,useRelics:false});
  log('🎴 You duel with your 15-card drafted deck against '+esc(o[0])+'.','sys');renderBattle();
}
function startEndless(wave,carryHp){
  const i=(wave-1)%12,o=OPPONENTS[i];
  const hp=Math.round((o[3]+(wave-1)*6)*difficultyMult());
  startBattle({mode:'endless',oppIdx:i,wave,opp:o,enemyHp:hp,playerDeck:STARTER_DECK,useRelics:true,
    playerHp:carryHp>0?carryHp:undefined});
  log('🌊 Endless Wave '+wave+': '+esc(o[0])+' returns with '+hp+' HP.','sys');renderBattle();
}
function startPuzzle(i){
  const p=PUZZLES[i];
  const opp=OPPONENTS.find(o=>o[0]===p[1])||OPPONENTS[0];
  startBattle({mode:'puzzle',oppIdx:OPPONENTS.indexOf(opp),puzzleIdx:i,opp,puzzle:true,
    enemyHp:p[2],playerDeck:[],useRelics:false});
}
function effectiveCost(card,isPlayer){
  let cost=card.cost;
  if(isPlayer){
    if(hasRelic('cheapfirst')&&B.cardsThisTurn===0)cost=Math.max(0,cost-1);
    if(hasRelic('freethird')&&(B.played+1)%3===0)cost=0;
  }
  return cost;
}
function dealDamage(target,amount,sourceName,isPlayerSource){
  if(amount<=0||B.over)return 0;
  const blocked=Math.min(target.shield,amount);
  target.shield-=blocked;
  const dealt=amount-blocked;
  target.hp-=dealt;
  if(isPlayerSource&&dealt>0){
    if(hasRelic('lifesteal'))healFighter(B.player,1,true);
  }
  if(!isPlayerSource&&dealt>0&&hasRelic('thorns'))B.player.shield+=2;
  return dealt;
}
function healFighter(who,amount,silent){
  const before=who.hp;
  who.hp=Math.min(who.maxhp,who.hp+amount);
  const gained=who.hp-before;
  if(who===B.player&&gained>0){save.healed+=gained;}
  return gained;
}
function applyCard(card,actor,target,isPlayer){
  const f=card.fx;
  let totalDmg=0;
  if(f.d){
    let per=f.d+(isPlayer&&hasRelic('dmgplus')?1:0);
    per=Math.max(0,per-actor.weak);
    const hits=f.hits||1;
    for(let h=0;h<hits;h++)totalDmg+=dealDamage(target,per,card.name,isPlayer);
    if(isPlayer&&per*hits>=15)unlock('big_hit');
    sfx('hit');floater('-'+totalDmg+(target.shield>=0&&totalDmg===0?' 🛡':''),'#ff8a6b',isPlayer);
  }
  if(f.drain){
    const dealt=dealDamage(target,Math.max(0,f.drain-actor.weak),card.name,isPlayer);
    totalDmg+=dealt;healFighter(actor,dealt);sfx('heal');
    floater('🩸 -'+dealt,'#9fe8a9',isPlayer);
  }
  if(f.p){
    target.burn+=f.p+(isPlayer&&hasRelic('weakplus')?0:0);
    log((isPlayer?'🔥 ':'☠ ')+esc(target.name)+' gains '+f.p+' Burn/Poison (now '+target.burn+').',isPlayer?'you':'foe');
    if(isPlayer&&target.burn>=10)unlock('poison_10');
    sfx('burn');
  }
  if(f.s){
    const gain=f.s+(isPlayer&&hasRelic('shieldplus')?2:0);
    actor.shield+=gain;
    if(isPlayer)save.shieldGained+=gain;
    sfx('shield');floater('🛡 +'+gain,'#bfe0f5',!isPlayer);
  }
  if(f.h){
    const amt=Math.round(f.h*(isPlayer&&hasRelic('healplus')?1.5:1));
    const gained=healFighter(actor,amt);sfx('heal');floater('💚 +'+gained,'#9fe8a9',!isPlayer);
  }
  if(f.dr){drawCards(actor,f.dr);sfx('draw');}
  if(f.e){actor.energy+=f.e;}
  if(f.weak){
    target.weak+=f.weak+(isPlayer&&hasRelic('weakplus')?1:0);
    log('🌑 '+esc(target.name)+' is Weakened '+target.weak+'.',isPlayer?'you':'foe');
  }
  if(f.self){actor.hp-=f.self;floater('-'+f.self,'#ff8a6b',!isPlayer);}
  return totalDmg;
}
function playCard(handIdx){
  if(!B||B.over||B.busy)return;
  const id=B.player.hand[handIdx];if(!id)return;
  const card=CARD_BY_ID[id],cost=effectiveCost(card,true);
  if(cost>B.player.energy){toast('Not enough Energy ⚡ — that card costs '+cost+'.');return;}
  B.player.hand.splice(handIdx,1);B.player.discard.push(id);
  B.player.energy-=cost;B.energySpentTurn+=cost;B.cardsThisTurn++;B.played++;
  save.cardsPlayed++;
  if(card.rarity===3)unlock('legendary');
  if(B.energySpentTurn>=8)unlock('energy_spree');
  log('🂡 You play <b>'+esc(card.name)+'</b> ('+cost+'⚡).','you');
  sfx('play');
  applyCard(card,B.player,B.enemy,true);
  checkStatAchievements();persist();
  if(!checkBattleEnd())renderBattle();
}
function aiChooseCard(){
  const e=B.enemy,skill=OPPONENTS[B.oppIdx][4];
  const playable=e.hand.map((id,i)=>({id,i,c:CARD_BY_ID[id]})).filter(x=>x.c.cost<=e.energy);
  if(!playable.length)return -1;
  const score=x=>{
    const f=x.c.fx;let s=rand()*(skill===0?9:skill===1?4:1.5);
    if(f.d)s+=f.d*(f.hits||1)*1.4;
    if(f.drain)s+=f.drain*1.7;
    if(f.p)s+=f.p*2.2;
    if(f.s)s+=f.s*(e.hp<e.maxhp*.45?1.1:.55);
    if(f.h)s+=f.h*(e.hp<e.maxhp*.55?1.5:.15);
    if(f.dr)s+=f.dr*2.4;
    if(f.e)s+=f.e*2.6;
    if(f.weak)s+=f.weak*1.8;
    if(f.self)s-=f.self*1.2;
    if(f.d&&f.d*(f.hits||1)>=B.player.hp+B.player.shield)s+=60; // lethal
    return s;
  };
  playable.sort((a,b)=>score(b)-score(a));
  return playable[0].i;
}
function enemyPlayOne(){
  const idx=aiChooseCard();
  if(idx<0)return false;
  const id=B.enemy.hand[idx],card=CARD_BY_ID[id];
  B.enemy.hand.splice(idx,1);B.enemy.discard.push(id);
  B.enemy.energy-=card.cost;
  log('🂠 '+esc(B.enemy.name)+' plays <b>'+esc(card.name)+'</b> ('+card.cost+'⚡).','foe');
  applyCard(card,B.enemy,B.player,false);
  return true;
}
function startOfTurn(who,isPlayer){
  who.shield=0;
  if(who.burn>0){
    let dmg=who.burn+(!isPlayer&&hasRelic('burnplus')?1:0);
    who.hp-=dmg;
    if(!isPlayer)save.burnDmg+=dmg;
    log('🔥 '+esc(who.name)+' takes '+dmg+' Burn/Poison damage ('+who.burn+' stacks).',isPlayer?'foe':'you');
    floater('🔥 -'+dmg,'#ffb347',!isPlayer);sfx('burn');
    who.burn=Math.max(0,who.burn-1);
  }
  if(who.weak>0)who.weak=Math.max(0,who.weak-1);
}
function endTurn(){
  if(!B||B.over||B.busy)return;
  if(B.mode==='puzzle'){
    if(B.enemy.hp>0){log('🧩 The rival still stands. The line was not lethal.','foe');finishBattle(false);}
    return;
  }
  B.busy=true;renderBattle();
  const step=()=>{
    if(B.over)return;
    startOfTurn(B.enemy,false);
    if(checkBattleEnd())return;
    B.enemy.maxEnergy=Math.min(3+Math.floor((B.turn-1)/2)+(OPPONENTS[B.oppIdx][4]>=3?1:0),7);
    B.enemy.energy=B.enemy.maxEnergy;
    drawCards(B.enemy,2);
    log('— '+esc(B.enemy.name)+'\'s turn ('+B.enemy.energy+'⚡) —','foe');
    renderBattle();
    const playLoop=()=>{
      if(B.over)return;
      if(enemyPlayOne()){
        renderBattle();
        if(checkBattleEnd())return;
        if(B.instant)playLoop();else setTimeout(playLoop,680);
      }else{
        B.turn++;
        startOfTurn(B.player,true);
        if(checkBattleEnd())return;
        if(hasRelic('regen'))healFighter(B.player,4);
        B.player.maxEnergy=maxEnergyFor(B.turn);
        B.player.energy=B.player.maxEnergy;
        B.energySpentTurn=0;B.cardsThisTurn=0;
        drawCards(B.player,2+(hasRelic('draw')?1:0));
        log('— Your turn '+B.turn+' ('+B.player.energy+'⚡) —','sys');
        B.busy=false;persist();renderBattle();
      }
    };
    if(B.instant)playLoop();else setTimeout(playLoop,650);
  };
  if(B.instant)step();else setTimeout(step,420);
}
function checkBattleEnd(){
  if(!B||B.over)return true;
  if(B.enemy.hp<=0){finishBattle(true);return true;}
  if(B.player.hp<=0){
    if(hasRelic('revive')&&!B.revived){
      B.revived=true;B.player.hp=10;
      log('♨ Phoenix Down! You rise from the ashes at 10 HP.','you');toast('♨ Phoenix Down saved you!');
      renderBattle();return false;
    }
    finishBattle(false);return true;
  }
  return false;
}

/* ---------------- battle rendering ---------------- */
function fighterHTML(who,isEnemy){
  const f=factionOf(who.faction);
  const pct=Math.max(0,Math.min(100,who.hp/who.maxhp*100));
  return '<div class="fighter'+(isEnemy?' enemy':'')+'" id="'+(isEnemy?'enemyBox':'playerBox')+'">'
   +'<div class="portrait" style="background:radial-gradient(circle at 50% 35%,'+f.color+','+f.dark+' 80%)">'+who.glyph+'</div>'
   +'<div style="flex:1"><h3>'+esc(who.name)+'</h3><div class="ftitle">'+esc(who.title)+' · '+f.glyph+' '+f.name+'</div>'
   +'<div class="hpbar"><div class="fill" style="width:'+pct+'%"></div>'
   +'<div class="hptext">❤ '+Math.max(0,who.hp)+' / '+who.maxhp+' HP</div></div>'
   +'<div class="badges">'
   +'<span class="badge energy">⚡ Energy '+who.energy+' / '+who.maxEnergy+'</span>'
   +(who.shield?'<span class="badge shield">🛡 Shield '+who.shield+'</span>':'')
   +(who.burn?'<span class="badge burn">🔥 Burn/Poison '+who.burn+'</span>':'')
   +(who.weak?'<span class="badge weak">🌑 Weakened '+who.weak+'</span>':'')
   +'<span class="badge">🂠 Deck '+who.deck.length+'</span><span class="badge">♻ Discard '+who.discard.length+'</span>'
   +'</div></div></div>';
}
function renderBattle(){
  if(!B)return;
  const modeLabel={campaign:'🏮 Campaign · Rival '+(B.oppIdx+1)+' of 12',quick:'⚔ Quick Duel',
    draft:'🎴 Draft Duel',endless:'🌊 Endless · Wave '+B.wave,puzzle:'🧩 Lethal Puzzle '+(B.puzzleIdx+1)+' of 8'}[B.mode];
  const oppHand=B.enemy.hand.length
    ?B.enemy.hand.map(id=>cardHTML(CARD_BY_ID[id],{small:true})).join('')
    :'<div style="color:var(--dim);align-self:center;font-style:italic">— rival\'s hand is empty —</div>';
  const hand=B.player.hand.map((id,i)=>{
    const c=CARD_BY_ID[id],cost=effectiveCost(c,true);
    return cardHTML(c,{playable:cost<=B.player.energy&&!B.busy,unaffordable:cost>B.player.energy,
      costShown:cost,keyHint:i+1,onclick:'playCard('+i+')'});
  }).join('')||'<div style="color:var(--dim);align-self:center;font-style:italic">— your hand is empty; End Turn to draw —</div>';
  $('#main').innerHTML='<div id="battle">'
   +'<div style="display:flex;justify-content:space-between;align-items:center">'
   +'<b style="color:var(--gold);letter-spacing:1px">'+modeLabel+'</b>'
   +'<span style="color:var(--dim);font-size:13px">Rival\'s hand (face-up — plan around it) ↓</span>'
   +'<button class="navbtn" onclick="go(\'cover\')">✕ Leave Duel (Esc)</button></div>'
   +'<div class="opp-hand">'+oppHand+'</div>'
   +'<div class="fighter-row">'+fighterHTML(B.enemy,true)+'<div class="vs">vs</div>'+fighterHTML(B.player,false)+'</div>'
   +'<div id="log">'+B.log.slice(-4).join('<br>')+'</div>'
   +'<div class="hand-row">'
   +'<div class="piles"><div class="pile">🏮<span>DECK '+B.player.deck.length+'</span></div>'
   +'<div class="pile" style="height:64px;font-size:16px">♻<span>DISCARD '+B.player.discard.length+'</span></div></div>'
   +'<div id="hand">'+hand+'</div>'
   +'<div class="turnbox"><div class="turninfo">Turn <b>'+B.turn+'</b><br>⚡ <b>'+B.player.energy+'</b> / '+B.player.maxEnergy+' Energy</div>'
   +'<button id="endturn" '+(B.busy?'disabled':'')+' onclick="endTurn()">'
   +(B.busy?'Rival acts…':B.mode==='puzzle'?'🧩 Check Lethal (E)':'End Turn ▶ (E)')+'</button>'
   +(B.relics.length?'<div class="relicstrip">'+B.relics.map(k=>{const r=RELICS.find(x=>x[3]===k);
       return '<span class="rl" title="'+esc(r[0])+': '+esc(r[2])+'">'+r[1]+'</span>';}).join('')+'</div>':'')
   +'</div></div></div>';
  const logEl=$('#log');if(logEl)logEl.scrollTop=logEl.scrollHeight;
}

/* ---------------- finish / rewards ---------------- */
function finishBattle(won){
  B.over=true;B.busy=false;
  const p=B.player,e=B.enemy;
  if(won){
    save.wins++;sfx('win');
    if(p.hp>=p.maxhp)unlock('flawless');
    if(p.hp<=5&&p.hp>0)unlock('comeback');
    if(save.difficulty==='hard'&&B.mode!=='puzzle')unlock('hard_win');
    if(B.mode==='campaign'&&B.oppIdx===save.campaign)save.campaign=Math.min(12,save.campaign+1);
    if(B.mode==='draft')unlock('draft_win');
    if(B.mode==='endless'){save.endlessBest=Math.max(save.endlessBest,B.wave);}
    if(B.mode==='puzzle'&&!save.puzzlesSolved.includes(B.puzzleIdx))save.puzzlesSolved.push(B.puzzleIdx);
  }else{
    save.losses++;sfx('lose');
    if(B.mode==='endless')save.endlessBest=Math.max(save.endlessBest,B.wave-1);
  }
  checkStatAchievements();persist();renderNav();
  const isFinale=won&&B.mode==='campaign'&&B.oppIdx===11;
  const title=won?(isFinale?'🌅 DAWN BREAKS':'🏮 VICTORY'):'🌑 THE LIGHT GUTTERS';
  const story=won
    ?(isFinale?'The Unlit God recoils from a light it cannot name. Twelve rivals lie defeated along the path, '
        +'and over the harbour, for the three-hundred-and-first year, the Last Lantern greets the dawn. '
        +'You are the Tidekeeper. The night is yours.'
      :esc(e.name)+' yields, and the Lantern burns a little brighter. '
        +(B.mode==='campaign'?'Dawn is '+(12-save.campaign)+' rival'+(12-save.campaign===1?'':'s')+' away.'
          :B.mode==='endless'?'Wave '+B.wave+' cleared. The tide is already sending the next.'
          :B.mode==='puzzle'?'Exact. Elegant. Lethal. The puzzle cartographers would approve.'
          :'The harbour bells ring your name across the water.'))
    :(B.mode==='puzzle'?'The rival still stands as your Energy runs dry. Study the hint, count again, and strike in the right order.'
      :esc(e.name)+' dims the Lantern — this time. But a keeper\'s job is not to never fall; it is to relight. '
       +'Shuffle, breathe, and climb the path again.');
  let buttons='';
  if(won&&B.mode==='campaign'&&!isFinale)buttons+='<button class="bigbtn" onclick="offerRelic()">🏺 Claim a Relic, Then Continue</button> ';
  if(won&&B.mode==='campaign'&&isFinale)buttons+='<button class="bigbtn" onclick="go(\'campaign\')">🌅 View the Completed Night</button> ';
  if(won&&B.mode==='endless'){
    const healTo=Math.min(p.maxhp,p.hp+Math.round(p.maxhp*.3));
    buttons+='<button class="bigbtn" onclick="startEndless('+(B.wave+1)+','+healTo+')">🌊 Wave '+(B.wave+1)+' (heal to '+healTo+' HP)</button> ';
  }
  if(won&&B.mode==='puzzle'&&B.puzzleIdx<7)buttons+='<button class="bigbtn" onclick="startPuzzle('+(B.puzzleIdx+1)+')">🧩 Next Puzzle</button> ';
  if(!won&&B.mode==='campaign')buttons+='<button class="bigbtn" onclick="startCampaignBattle('+B.oppIdx+')">↻ Retry This Rival</button> ';
  if(!won&&B.mode==='puzzle')buttons+='<button class="bigbtn" onclick="startPuzzle('+B.puzzleIdx+')">↻ Retry Puzzle</button> ';
  if(!won&&B.mode==='endless')buttons+='<button class="bigbtn" onclick="startEndless(1,0)">🌊 New Endless Run</button> ';
  if(B.mode==='quick')buttons+='<button class="bigbtn" onclick="startQuickBattle('+B.oppIdx+')">↻ Rematch</button> ';
  if(B.mode==='draft')buttons+='<button class="bigbtn" onclick="go(\'draft\')">🎴 Draft Again</button> ';
  buttons+='<button class="ghostbtn" onclick="go(\'cover\')">🏮 Home</button> '
    +'<button class="ghostbtn" onclick="go(\'achievements\')">🏆 Achievements '+save.achievements.length+'/24</button>';
  $('#main').innerHTML='<div class="screen result'+(won?'':' lost')+'">'
   +'<div class="ricon">'+(won?'🏮':'🌑')+'</div><h2>'+title+'</h2><p>'+story+'</p>'
   +'<div class="statgrid">'
   +'<div class="st"><b>'+Math.max(0,p.hp)+' / '+p.maxhp+'</b><span>Your HP</span></div>'
   +'<div class="st"><b>'+B.turn+'</b><span>Turns</span></div>'
   +'<div class="st"><b>'+B.played+'</b><span>Cards Played</span></div>'
   +'<div class="st"><b>'+save.wins+'</b><span>Lifetime Wins</span></div>'
   +'<div class="st"><b>'+save.achievements.length+' / 24</b><span>Achievements</span></div>'
   +'</div><div>'+buttons+'</div></div>';
}
function offerRelic(){
  const unowned=RELICS.filter(r=>!save.relics.includes(r[3]));
  if(!unowned.length){go('campaign');return;}
  const choices=shuffle(unowned.slice()).slice(0,3);
  const bg=document.createElement('div');bg.className='modal-bg';bg.id='relicModal';
  bg.innerHTML='<div class="modal"><h2>🏺 Choose a Relic</h2>'
   +'<p>The defeated rival leaves something behind. Take one — it serves you for the rest of the night '
   +'('+save.relics.length+' of 18 relics held).</p><div class="relicrow">'
   +choices.map(r=>'<div class="reliccard" onclick="claimRelic(\''+r[3]+'\')"><div class="ri">'+r[1]
     +'</div><h4>'+esc(r[0])+'</h4><p>'+esc(r[2])+'</p></div>').join('')
   +'</div><button class="ghostbtn" onclick="document.getElementById(\'relicModal\').remove();go(\'campaign\')">Skip — travel light</button></div>';
  document.body.appendChild(bg);
}
function claimRelic(key){
  if(!save.relics.includes(key))save.relics.push(key);
  const r=RELICS.find(x=>x[3]===key);
  checkStatAchievements();persist();renderNav();
  const m=$('#relicModal');if(m)m.remove();
  toast('🏺 Relic claimed: '+r[0]);
  go('campaign');
}

/* ---------------- keyboard ---------------- */
document.addEventListener('keydown',ev=>{
  if(ev.key==='m'||ev.key==='M'){toggleSound();return;}
  if(ev.key==='Escape'){go('cover');return;}
  if(!B||screen!=='battle')return;
  if(ev.key>='1'&&ev.key<='9')playCard(parseInt(ev.key,10)-1);
  else if(ev.key==='e'||ev.key==='E'||ev.key===' '){ev.preventDefault();endTurn();}
});

/* ---------------- starfield ---------------- */
(function stars(){
  const cv=$('#stars'),ctx=cv.getContext('2d');
  function draw(){
    cv.width=innerWidth;cv.height=innerHeight;
    let s=42;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
    for(let i=0;i<190;i++){
      ctx.globalAlpha=.25+rnd()*.75;ctx.fillStyle=rnd()<.15?'#ffd9a0':'#cfe0ff';
      const r=rnd()*1.5+.4;ctx.beginPath();ctx.arc(rnd()*cv.width,rnd()*cv.height*.75,r,0,7);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  draw();addEventListener('resize',draw);
})();

/* ---------------- screenshot setups (deterministic) ---------------- */
function shotSetup(kind){
  setSeed(20261218);
  if(kind==='campaign'){save.campaign=5;save.relics=['energy','shield6','draw','dmgplus','regen'].filter(k=>RELICS.some(r=>r[3]===k));save.achievements=['first_win','campaign_3','cards_100','legendary','codex','big_hit','relics_5'];save.wins=9;go('campaign');}
  else if(kind==='codex'){go('codex');}
  else if(kind==='battle'){
    save.relics=['energy','shield6','dmgplus'];save.campaign=5;save.wins=9;save.achievements=['first_win','campaign_3','cards_100','legendary','codex','big_hit','relics_5'];
    startCampaignBattle(5);
    B.player.hp=27;B.player.shield=6;B.player.energy=6;B.player.maxEnergy=6;B.turn=5;
    B.player.hand=['ember12','tide13','storm12','thorn9','stone12','void4'];
    B.enemy.hp=31;B.enemy.shield=4;B.enemy.burn=3;B.enemy.weak=1;B.enemy.energy=4;B.enemy.maxEnergy=5;
    B.enemy.hand=['void9','void6','void2','storm5','tide7'];
    B.log=['📖 Mother Umbra reads futures in lightless water — she foresaw the Lantern going out.',
      '<span class="foe">🂠 Mother Umbra plays <b>Devouring Dark</b> (3⚡).</span>',
      '<span class="you">🂡 You play <b>Ember Psalm</b> (2⚡) — 5 damage, 2 Burn.</span>',
      '<span class="sys">— Your turn 5 (6⚡). Her hand is face-up: plan around Devouring Dark. —</span>'];
    renderBattle();
  }
  else go('cover');
}

/* ---------------- autotest (?autotest=1) ---------------- */
function runAutotest(){
  const lines=[];let pass=0,fail=0;
  const t=(name,cond)=>{lines.push((cond?'PASS':'FAIL')+' '+name);cond?pass++:fail++;};
  setSeed(12345);
  t('84 unique cards',CARDS.length===84&&new Set(CARDS.map(c=>c.id)).size===84);
  t('84 unique card names',new Set(CARDS.map(c=>c.name)).size===84);
  t('6 factions',FACTIONS.length===6);
  t('14 cards per faction',FACTIONS.every(f=>CARDS.filter(c=>c.faction===f.id).length===14));
  t('12 named rivals',OPPONENTS.length===12&&new Set(OPPONENTS.map(o=>o[0])).size===12);
  t('5 modes',MODES.length===5);
  t('24 achievements',ACHIEVEMENTS.length===24);
  t('18 relics',RELICS.length===18);
  t('8 puzzles',PUZZLES.length===8);
  t('3 difficulties',DIFFICULTIES.length===3);
  t('every card has cost 0-4, rarity, flavour, effects',CARDS.every(c=>c.cost>=0&&c.cost<=4&&c.rarity>=0&&c.rarity<=3&&c.flavour.length>3&&Object.keys(c.fx).length>=1));
  t('starter deck 20 real cards',STARTER_DECK.length===20&&STARTER_DECK.every(id=>CARD_BY_ID[id]));
  t('opponent decks build to 20',OPPONENTS.every(o=>opponentDeck(o[2],o[4]).length===20));
  // puzzle solvability: some subset of hand within energy deals lethal through shield
  PUZZLES.forEach((p,i)=>{
    let ok=false;const hand=p[6].map(id=>CARD_BY_ID[id]);
    for(let mask=1;mask<(1<<hand.length);mask++){
      let cost=0,dmg=0;
      hand.forEach((c,j)=>{if(mask>>j&1){cost+=c.cost;dmg+=(c.fx.d||0)*(c.fx.hits||1)+(c.fx.drain||0);}});
      if(cost<=p[5]&&dmg>=p[2]+p[3])ok=true;
    }
    t('puzzle '+(i+1)+' "'+p[0]+'" is solvable',ok);
  });
  // full simulated duel: player plays, AI answers, someone can win and lose
  save.sound=false;
  startQuickBattle(0);B.instant=true;
  t('battle starts: both hands dealt, HP/energy shown',B.player.hand.length>=5&&B.enemy.hand.length===5&&B.player.hp>0&&B.enemy.hp>0);
  const before=B.enemy.hp+B.enemy.shield;
  const dmgIdx=B.player.hand.findIndex(id=>CARD_BY_ID[id].fx.d&&CARD_BY_ID[id].cost<=B.player.energy);
  if(dmgIdx>=0)playCard(dmgIdx);
  t('playing a damage card hurts the rival',dmgIdx<0||B.enemy.hp+B.enemy.shield<before||B.over);
  endTurn();
  t('end turn: AI acts and turn advances',B.turn>=2||B.over);
  B.enemy.hp=1;B.enemy.shield=0;
  const killIdx=B.player.hand.findIndex(id=>(CARD_BY_ID[id].fx.d||CARD_BY_ID[id].fx.drain)&&CARD_BY_ID[id].cost<=B.player.energy);
  if(killIdx>=0&&!B.over)playCard(killIdx);else if(!B.over)finishBattle(true);
  t('win screen reachable',B.over&&document.body.textContent.includes('VICTORY'));
  startQuickBattle(11);B.instant=true;B.player.hp=1;B.player.shield=0;finishBattle(false);
  t('loss screen reachable',B.over&&document.body.textContent.includes('THE LIGHT GUTTERS'));
  startPuzzle(0);
  t('puzzle battle deals fixed hand',B.player.hand.length===3&&B.mode==='puzzle');
  draft={picks:[],choices:draftChoices()};
  t('draft offers 3 choices',draft.choices.length===3);
  window.__AUTOTEST={pass,fail,lines};
  document.title='AUTOTEST pass='+pass+' fail='+fail;
  $('#main').innerHTML='<div class="screen"><h2 class="page">🧪 Autotest: '+pass+' passed, '+fail+' failed</h2>'
    +'<pre id="autotest-results" style="font-size:15px;line-height:1.7;background:rgba(0,0,0,.4);padding:18px;border-radius:12px">'
    +lines.join('\n')+'</pre></div>';
}

/* ---------------- init ---------------- */
(function init(){
  const q=new URLSearchParams(location.search);
  renderNav();
  if(q.get('autotest'))runAutotest();
  else if(q.get('shot'))shotSetup(q.get('shot'));
  else renderCover();
})();
