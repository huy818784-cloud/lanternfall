// LANTERNFALL — The Last Tidekeeper. All names, cards, rivals and story are original.
// Card tuple: [name, cost, rarity(0 common,1 rare,2 epic,3 legendary), effects, flavour]
// effects: d=damage s=shield h=heal dr=draw e=energy p=burn/poison stacks drain=lifesteal
//          hits=number of hits for d, self=damage to self, weak=enemy Weakened stacks
const FACTIONS = [
  { id:'ember', name:'Ember',  title:'Lantern-Fire', glyph:'✺', color:'#ff7a3c', dark:'#5a1e08', mechanic:'Burn: damage now, fire again every turn.' },
  { id:'tide',  name:'Tide',   title:'Moonwater',    glyph:'≋', color:'#38c6d9', dark:'#073a4a', mechanic:'Heal, shield and draw — outlast the storm.' },
  { id:'thorn', name:'Thorn',  title:'Saltbriar',    glyph:'♆', color:'#7ed957', dark:'#173d10', mechanic:'Poison stacks and drain life from rivals.' },
  { id:'storm', name:'Storm',  title:'Gale-Choir',   glyph:'ϟ', color:'#ffd23c', dark:'#4a3603', mechanic:'Cheap multi-hits and bursts of energy.' },
  { id:'stone', name:'Stone',  title:'Harbourwall',  glyph:'⬢', color:'#c9a876', dark:'#3d2c14', mechanic:'Huge shields that turn into crushing blows.' },
  { id:'void',  name:'Void',   title:'Starless Deep',glyph:'✦', color:'#b388ff', dark:'#2a1450', mechanic:'Draw deep, weaken foes, pay in blood.' },
];
const CARD_DEFS = {
ember:[
 ['Cinder Spark',0,0,{d:2},'A coal that remembers being a star.'],
 ['Lantern Jab',1,0,{d:4},'Mind the glass. Mind the flame.'],
 ['Kindled Oath',1,0,{d:3,p:1},'Sworn over open fire, kept in ash.'],
 ['Oil-Slick Hex',1,1,{p:3},'It does not burn yet. That is the threat.'],
 ['Flare Lash',2,0,{d:7},'The harbour bell rang itself.'],
 ['Ember Psalm',2,1,{d:5,p:2},'Every verse ends in smoke.'],
 ['Coalheart Guard',2,0,{s:6,d:3},'Warm hands, warmer shield.'],
 ['Pyre Offering',2,1,{d:9,self:2},'The lantern always collects.'],
 ['Wildfire Waltz',3,1,{d:4,hits:3},'One, two, three — the pier is dancing.'],
 ['Searing Confession',3,2,{d:8,p:3},'Truth, at eight hundred degrees.'],
 ['Phoenix Ledger',3,2,{d:6,h:5},'Debts burned. Balance restored.'],
 ['Inferno Bell',4,2,{d:13,p:2},'When it tolls, ships turn away.'],
 ['Heart of the Last Lantern',4,3,{d:10,p:4,dr:1},'It has never once gone out.'],
 ['Sunken Sun',4,3,{d:16},'They fished it up. They should not have.'],
],
tide:[
 ['Moonwater Sip',0,0,{h:3},'Tastes of silver and low tide.'],
 ['Foam Veil',1,0,{s:5},'Soft as breath, stubborn as the sea.'],
 ['Undertow Pull',1,0,{d:3,dr:1},'The current decides for you.'],
 ['Tidepool Mirror',1,1,{dr:2},'Look long enough and it looks back.'],
 ['Breaker Slam',2,0,{d:6,s:3},'The wave arrives all at once.'],
 ['Mending Current',2,0,{h:7},'Knit by moonlight, stitch by stitch.'],
 ['Pearl Aegis',2,1,{s:9},'A thousand oysters gave their best.'],
 ['Drowned Choir',2,1,{d:5,weak:2},'Their hymn pulls strength under.'],
 ['Spring Tide',3,1,{e:2,dr:1},'The harbour rises to help you.'],
 ['Leviathan Wake',3,2,{d:10},'Something vast just passed beneath.'],
 ['Second Moon',3,2,{h:6,s:6,dr:1},'For one night, the sky doubles.'],
 ['Abyssal Embrace',4,2,{d:8,h:8},'Cold arms, warm heart.'],
 ['Heart of the Drowned Queen',4,3,{h:10,s:8,dr:2},'She still rules the quiet places.'],
 ['The Ninth Wave',4,3,{d:15,s:5},'Eight waves warn you. The ninth does not.'],
],
thorn:[
 ['Saltbriar Prick',0,0,{d:1,p:1},'A small wound with a long memory.'],
 ['Venom Kiss',1,0,{p:3},'Sweet, then very much not.'],
 ['Thorn Lash',1,0,{d:4},'The garden defends itself.'],
 ['Leech Bloom',1,1,{drain:4},'It flowers in red.'],
 ['Briar Cage',2,0,{s:5,p:2},'Walls that bite back.'],
 ['Widow\'s Tea',2,1,{p:5},'One lump or two? Neither helps.'],
 ['Rootbound Fury',2,0,{d:7},'Old roots, older grudges.'],
 ['Spore Shroud',2,1,{s:4,weak:2},'Breathe shallow. Fight weaker.'],
 ['Carnivore Garden',3,1,{drain:8},'Mind where you step. Mind everything.'],
 ['Nightshade Requiem',3,2,{d:6,p:4},'A lullaby you do not wake from.'],
 ['Thornmother\'s Gift',3,2,{h:5,p:3,dr:1},'She gives with both hands. Both are thorns.'],
 ['Strangler Fig',4,2,{d:11,p:2},'It hugs the lighthouse. Slowly.'],
 ['Heart of the Saltbriar',4,3,{drain:10,p:3},'It beats in somebody else\'s chest.'],
 ['The Verdant Verdict',4,3,{d:12,p:5},'Nature has reached a decision.'],
],
storm:[
 ['Static Tick',0,0,{d:2},'The air before lightning speaks first.'],
 ['Gale Slap',1,0,{d:3,dr:1},'Rude, fast, gone.'],
 ['Charged Nerves',1,0,{e:2},'Your hair stands. So do you.'],
 ['Twin Gusts',1,1,{d:2,hits:2},'The second one is the surprise.'],
 ['Kite of Knives',2,0,{d:3,hits:3},'Do not fly it near friends.'],
 ['Thunderclap',2,1,{d:7,weak:1},'The sky clearing its throat.'],
 ['Tailwind Blessing',2,0,{e:2,dr:1},'Every sail full, every road downhill.'],
 ['Storm Petrel Dive',2,1,{d:6,dr:1},'Small bird. Enormous confidence.'],
 ['Cyclone Waltz',3,1,{d:3,hits:4},'The dance floor is the whole harbour.'],
 ['Lightning Ledger',3,2,{d:9,e:1},'Struck once. Billed twice.'],
 ['Eye of the Gale',3,2,{s:7,e:2},'Calm, borrowed at interest.'],
 ['Skybreaker',4,2,{d:14},'The clouds filed a complaint.'],
 ['Heart of the Gale-Choir',4,3,{d:5,hits:3,e:1},'A thousand voices, one note.'],
 ['The Last Thunderhead',4,3,{d:18,self:3},'It saved its worst for the finale.'],
],
stone:[
 ['Pebble Toss',0,0,{d:2},'Every avalanche starts somewhere.'],
 ['Harbourwall Stance',1,0,{s:6},'Stand like the pier stands.'],
 ['Ballast Blow',1,0,{d:5},'Heavy things fall with opinions.'],
 ['Granite Skin',1,1,{s:4,h:3},'Weatherproof, worry-proof.'],
 ['Anchor Drop',2,0,{d:8},'It holds ships. It stops arguments.'],
 ['Bastion Oath',2,1,{s:11},'Sworn in mortar, kept in stone.'],
 ['Quarry Hammer',2,0,{d:6,s:4},'Swing, shield, repeat.'],
 ['Tidewall Rebuke',2,1,{s:7,d:4},'The wall pushes back.'],
 ['Mountain\'s Patience',3,1,{s:14},'It can wait. Can you?'],
 ['Siege Engine Heart',3,2,{d:11,s:4},'It beats in catapult time.'],
 ['Cathedral of Salt',3,2,{s:9,h:6},'Prayers echo off wet stone.'],
 ['Living Breakwater',4,2,{s:16,d:6},'The harbour\'s oldest employee.'],
 ['Heart of the Harbourwall',4,3,{s:12,d:10},'Every stone remembers a storm survived.'],
 ['The Mountain Decides',4,3,{d:17,s:6},'Geology, but faster and angrier.'],
],
void:[
 ['Starless Glimpse',0,0,{dr:1},'You saw nothing. It saw you.'],
 ['Umbral Needle',1,0,{d:4},'Threaded with midnight.'],
 ['Whispered Price',1,0,{dr:2,self:2},'Knowledge, discounted in blood.'],
 ['Gravity Snare',1,1,{weak:3,d:2},'Down is a suggestion here.'],
 ['Eventide Blade',2,0,{d:7},'Forged at the exact moment of dusk.'],
 ['Hollow Star',2,1,{d:5,dr:1},'It shines by taking light away.'],
 ['Veil of Nothing',2,1,{s:8,weak:1},'Armour made of absence.'],
 ['Blood Astrolabe',2,1,{e:2,self:2},'It charts veins, not stars.'],
 ['Nightmare Cartography',3,1,{d:8,weak:2},'Every map here ends in teeth.'],
 ['Devouring Dark',3,2,{drain:7,dr:1},'The dark is hungry and literate.'],
 ['Eclipse Covenant',3,2,{d:9,s:5},'Signed when the sun blinked.'],
 ['Black Lantern',4,2,{d:12,dr:2},'It lights the way by hiding it.'],
 ['Heart of the Starless Deep',4,3,{d:11,weak:3,dr:1},'It beats between the stars. Slowly.'],
 ['The Unlit God',4,3,{d:20,self:4},'Do not pray to it. It answers.'],
],
};
const RARITY = ['Common','Rare','Epic','Legendary'];
const CARDS = [];
for (const f of FACTIONS) CARD_DEFS[f.id].forEach((c,i)=>{
  CARDS.push({ id:f.id+i, faction:f.id, name:c[0], cost:c[1], rarity:c[2], fx:c[3], flavour:c[4] });
});
const CARD_BY_ID = {}; CARDS.forEach(c=>CARD_BY_ID[c.id]=c);

// 12 named rivals: name, title, faction, hp, skill(0-3), glyph, quote, story intro
const OPPONENTS = [
 ['Pell the Wick-Thief','Keeper of Stolen Flames','ember',26,0,'🕯','“Just borrowing your light, keeper.”','Pell has snipped a hundred wicks for the black-market candle guilds. Tonight he came for the Last Lantern itself — and you are standing in its glow.'],
 ['Sister Brine','Abbess of the Low Tide','tide',28,0,'🌊','“The sea forgives. I do not.”','Sister Brine baptised smugglers and drowned tax collectors with the same gentle hands. She believes the Lantern belongs to the deep.'],
 ['Old Man Briar','The Saltbriar Hermit','thorn',30,1,'🌿','“My garden eats keepers, boy.”','Forty years alone in the saltbriar taught Old Man Briar every poison the coast grows. His hedge now rings the lighthouse path.'],
 ['Captain Volta','Admiral of the Gale-Choir','storm',33,1,'⚡','“Strike your colours or be struck.”','Volta\'s sky-sloop rides storms no sane sailor survives. She wants the Lantern to light her way through the reef of teeth.'],
 ['The Mason','Builder of the Harbourwall','stone',38,1,'🧱','“I built this wall. I can unbuild you.”','The Mason laid every stone of the harbourwall and carved his name inside each one. The Lantern\'s light, he says, is trespassing on his work.'],
 ['Mother Umbra','Oracle of the Starless Deep','void',36,2,'🌑','“I have seen your ending. It is dark.”','Mother Umbra reads futures in lightless water. She foresaw the Lantern going out — and has come to make sure prophecy keeps its appointment.'],
 ['The Candle Twins','Pell\'s Revenge, in Duplicate','ember',40,2,'🔥','“Two flames. One keeper. Poor odds.”','Pell returned with his twin, and a grudge polished to a shine. They fight in mirror image, finishing each other\'s hexes.'],
 ['Queen Sargasso','The Drowned Queen\'s Herald','tide',43,2,'👑','“Kneel, and the tide may spare you.”','Crowned in kelp and shipwreck gold, Sargasso speaks for the court beneath the waves. Her verdict: the Lantern burns on borrowed time.'],
 ['Thornmother Vex','Matriarch of the Verdant Verdict','thorn',44,2,'🥀','“My children are hungry, keeper.”','Every briar on the coast answers to Vex. She has decided the lighthouse is a weed in her garden — and she has brought shears.'],
 ['Stormking Harrow','Voice of the Last Thunderhead','storm',47,3,'🌩','“I AM THE WEATHER NOW.”','Harrow dueled a thunderhead and won, or lost — witnesses disagree. Either way, lightning now takes his orders personally.'],
 ['The Breakwater','The Living Wall, Awake','stone',52,3,'🗿','“...”','A century of storms soaked into the harbourwall until it stood up. It walks toward the Lantern with the patience of geology.'],
 ['The Unlit God','What Waits Between the Stars','void',58,3,'✦','“Little keeper. Put it out.”','Beyond the reef, where no chart survives, something vast has noticed the Last Lantern\'s light. Tonight it comes to switch it off — forever.'],
];

// 18 relics: name, glyph, description, effect key
const RELICS = [
 ['Brass Wick-Trimmer','✂','+1 max Energy every battle.','energy'],
 ['Salt-Stained Coat','🧥','Start each battle with 6 Shield.','shield6'],
 ['Keeper\'s Flask','🍶','Heal 4 HP at the start of your turn.','regen'],
 ['Stormglass Compass','🧭','Draw +1 card each turn.','draw'],
 ['Emberheart Locket','♥','Your Burn/Poison stacks deal +1.','burnplus'],
 ['Tide Pearl','●','Healing you receive is +50%.','healplus'],
 ['Thornwood Dice','⚄','Every 3rd card you play costs 0.','freethird'],
 ['Gale Feather','🪶','First card each turn costs 1 less.','cheapfirst'],
 ['Harbourwall Brick','▦','Shield you gain is +2.','shieldplus'],
 ['Voidglass Lens','◎','Damage you deal is +1.','dmgplus'],
 ['Lantern Oil, Reserve','🛢','Start battles with 2 extra Energy.','energy2'],
 ['Drowned Bell','🔔','When you take damage, gain 2 Shield.','thorns'],
 ['Cartographer\'s Chart','🗺','Start each battle with 2 extra cards.','handplus'],
 ['Phoenix Down','♨','Once per battle, survive death at 10 HP.','revive'],
 ['Leeching Sigil','♆','Heal 1 whenever you deal damage.','lifesteal'],
 ['Moonwater Vial','☾','+10 max HP.','maxhp'],
 ['Thunderhead Jar','ϟ','Start each battle: enemy takes 6 damage.','opening'],
 ['Starless Key','⚷','Weakened on enemies is +1 stack.','weakplus'],
];

// 24 achievements: id, name, description, glyph
const ACHIEVEMENTS = [
 ['first_win','First Light','Win any duel.','🕯'],
 ['campaign_3','Harbour Defender','Defeat 3 campaign rivals.','⚓'],
 ['campaign_6','Halfway to Dawn','Defeat 6 campaign rivals.','🌅'],
 ['campaign_12','The Lantern Endures','Defeat all 12 campaign rivals.','🏮'],
 ['flawless','Untouched Flame','Win a duel at full HP.','✨'],
 ['burn_master','Pyromancer','Deal 100 total Burn/Poison damage.','🔥'],
 ['shield_wall','Living Breakwater','Gain 200 total Shield.','🛡'],
 ['healer','Moonwater Saint','Heal 150 total HP.','💧'],
 ['cards_100','Well-Thumbed Deck','Play 100 cards.','🂡'],
 ['cards_500','Cardsharp Keeper','Play 500 cards.','🃏'],
 ['draft_win','Drafted Destiny','Win a Draft duel.','🎴'],
 ['endless_5','Against the Tide','Survive 5 Endless waves.','🌊'],
 ['endless_10','Storm-Proof','Survive 10 Endless waves.','⛈'],
 ['puzzle_1','Sharp Eye','Solve a Lethal Puzzle.','🧩'],
 ['puzzle_all','Puzzle Cartographer','Solve all 8 Lethal Puzzles.','🗺'],
 ['legendary','Legend in Hand','Play a Legendary card.','👑'],
 ['big_hit','Harbour-Shaker','Deal 15+ damage with one card.','💥'],
 ['comeback','Last Ember','Win a duel with 5 or less HP.','🕯'],
 ['relics_5','Relic Hunter','Hold 5 relics at once.','🏺'],
 ['quick_10','Ten Duels Down','Win 10 duels in any mode.','⚔'],
 ['hard_win','Against the Dark','Win a duel on Hard difficulty.','🌑'],
 ['codex','Scholar of Six Suits','Open the Codex.','📖'],
 ['energy_spree','Overcharged','Spend 8+ Energy in one turn.','⚡'],
 ['poison_10','Verdant Verdict','Have 10+ Burn/Poison on an enemy.','☠'],
];

// 8 lethal puzzles: title, enemy name, enemy hp, enemy shield, your hp, energy, hand card ids, hint
const PUZZLES = [
 ['One Spark Short','Pell the Wick-Thief',6,0,12,3,['ember1','ember0','tide0'],'Count the flame twice: jab, then spark.'],
 ['Through the Foam','Sister Brine',10,4,14,4,['tide4','ember4','storm0'],'Her shield eats the first wave. Bring a second.'],
 ['The Garden Gate','Old Man Briar',13,0,10,4,['thorn6','thorn2','ember0'],'Roots, thorns, and one small coal.'],
 ['Thunder Arithmetic','Captain Volta',15,0,16,5,['storm4','storm3','storm0'],'Multi-hits multiply. Do the maths.'],
 ['Crack the Wall','The Mason',14,6,20,6,['stone4','ember7','storm1'],'Anchor, offering, gust — in any order that fits.'],
 ['Darkness, Itemised','Mother Umbra',19,0,9,6,['void4','void5','ember4'],'Blade, hollow star, flare. Mind your HP.'],
 ['The Queen\'s Toll','Queen Sargasso',15,5,22,7,['tide9','ember9','storm0'],'A leviathan and a confession pay the toll.'],
 ['Put Out the God','The Unlit God',30,8,15,8,['void13','ember13','storm0'],'Turn its own darkness against it.'],
];

const MODES = [
 ['campaign','🏮 Campaign','12 named rivals, one long night. Story duels, relic rewards, the Unlit God at the end.'],
 ['quick','⚔ Quick Duel','Pick any rival and difficulty. A straight fight under the lantern-light.'],
 ['draft','🎴 Draft','Draft 15 cards, choosing 1 of 3 fifteen times, then duel with the deck you built.'],
 ['endless','🌊 Endless Ascension','Wave after wave of rivals, each stronger. How long can the Lantern burn?'],
 ['puzzle','🧩 Lethal Puzzles','8 hand-crafted boards. Find the exact lethal line in a single turn.'],
];
const DIFFICULTIES = [
 ['easy','Easy','Rivals at 80% HP, gentler hands.'],
 ['normal','Normal','The intended long night.'],
 ['hard','Hard','Rivals at 125% HP with sharper decks.'],
];
