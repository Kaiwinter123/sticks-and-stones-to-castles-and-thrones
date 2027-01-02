/* ===== UPDATES AND ODD FACTS =====
   Add new patch notes at the top. The Updates tab is marked new until a player has opened the latest one. */
const NEWS=[
  {v:'1.19',n:'Hold the line',l:['Every figure in a battle is now one real soldier, on both sides. The counts at the top show how many are still standing. In the largest battles the rest wait in reserve and come up as others fall.','Both armies draw up in ranks, with bows behind, horse on the wings and a standard at the front. When somebody falls, the soldier behind steps up.','Battles last longer. The enemy halts to trade arrows, charges, falls back to re-form and comes again.','Arrows do far less harm. Many miss, shields stop more, and volleys and towers are weaker too.','More of your wounded recover after a battle.']},
  {v:'1.18',n:'In the shadow of the castle',l:['You can now build right up to the foot of the castle mound, on every side of it. Only the steep slopes, the top and the ramp are kept clear.','Your stores hold five times as much of everything, at every title.','The building menu marks every kind of building you have not built yet, and a gold square on a tab means there is at least one inside.']},
  {v:'1.17',n:'Put your backs into it',l:['Attackers who bring a ram now use it. Before, they left it outside if there was another way in anywhere along your walls.','Attackers no longer stand about when the way round your walls is a long one.','If a ram gets stuck, they fall back on powder.']},
  {v:'1.16',n:'Hold the walls',l:['Nobody walks through walls or buildings any more: not attackers, not your own people, not the animals.','Gates have doors now, and they are shut to attackers. To get in they bring a battering ram, pushed by six.','Where there is no gate close by, a sapper carries powder to the wall and blows a hole in it. Click the sapper to stop them.','While your walls hold, archers and towers keep shooting and your soldiers wait behind the spot they mean to break. Order a Charge to send soldiers out to them.','If you leave a gap in the wall, attackers will use it.','Masons mend broken gates and walls by themselves once the fight is over.']},
  {v:'1.15',n:'From every side',l:['Attackers no longer use the same road each time. They pick a new side, gather at the edge of your town and fight their way in.','From Town onwards they may split up and come from two or three sides at once.','Sir Josh tells you which sides to expect, and a red marker shows where they will come in.','Your army splits up to meet them, and whoever finishes first goes to help the rest.','The stronger your army, the more attackers come for you.','One attack in seven is a great host, slightly stronger than your whole town. If it wins, it ransacks the town and takes half of everything in your stores. Beat it for two and a half times the spoils.']},
  {v:'1.14',n:'New faces, wider fields',l:['Everyone in the valley has been remade: real faces, hair, hands and clothes with stitching, patches, mud and wear, dressed for the work they do.','People walk, turn, lean, chat, drink, carry and work like people. Stop near two neighbours and watch them talk.','Horses, cows, sheep, pigs, hens, deer and the dog have been remade too, and riders now have proper saddles.','Winning the title of Town now opens nearly eight times as much land as before, on both sides of the river.','Portraits are sharper and show the same face you meet in the street.']},
  {v:'1.13',n:'Honest coin',l:['Saves are sealed now. A save code that has been edited will not open.','Closed several ways to conjure coin by tampering with the page.','A spare copy of your town is kept in case the main save is damaged.']},
  {v:'1.12',n:'A new general',l:['Sir Josh Wilby now leads your army. Look for the red coat and the sharp fade by the muster green.']},
  {v:'1.11',n:'Room in the ranks',l:['The Army page opens with a bar: how many soldiers you have, how many are training and the most you can hold.','It lists what sets your max and the best ways to raise it.','Every kind of soldier shows how many you can train right now and what is holding you back.']},
  {v:'1.10',n:'Ask away',l:['The Ai Helper, at the bottom right, answers questions about the game: buildings, goods, soldiers, battles, titles and controls.','It looks at your town too, so you can ask why coin is short or what to do next.','Walk the town now has its own gold button at the top right.','If a browser has 3D graphics turned off, the start screen now says how to turn them on.']},
  {v:'1.9',n:'Hold the line',l:['Your soldiers fall in as soon as the alarm goes: long weapons in front, bows behind, horse on the wings.','In quiet times soldiers patrol the streets in pairs, and drill and stand guard round the army buildings.','Every soldier of the town now wears a red coat, white cross belts and a black hat. Knights keep their own arms, and villagers dress in any colour they like.','A building on fire now burns to the ground if nobody saves it. The countdown is on the building. Clear the ruin and the plot is yours again.','A short card explains the aim of the game when you start a town. You can find it again in Settings.','Attackers draw up outside the town, sound a horn and advance together.','Nobody crowds round one enemy any more. Everyone picks their own fight and keeps their distance.','Outlaws bring archers from the start, riders once you are a market village, lancers and then knights later on.','Enemy horse rides round your flanks to reach your archers. Spears and bills stop a charge dead.','Night fights are brighter, and some of the fighters carry torches.']},
  {v:'1.8',n:'Drums on the east road',l:['A recruitment office finds recruits, and a horse farm breeds horses. Both take their time.','Ten kinds of soldier, up from five: billmen, crossbowmen, light horse, mounted serjeants and knights banneret are new.','Knights are no longer hired. They are promoted from men-at-arms, once you have driven off three attacks.','Barracks hold half as many again, and their level decides who they can train.','War horns, drums, hooves, steel and shouting, with a volume slider of their own in Settings.','Three new errands from Serjeant Maud Holt.']},
  {v:'1.7',n:'The road to a crown',l:['A card at the top left always shows your next title, how close you are and what to do next.','The Charter page explains how to finish every step, with a button that takes you there.','Winning a title shows everything it unlocks, and new buildings are marked in the building tabs.','Every building in the game is now on the shelf, with the title that unlocks it.']},
  {v:'1.6',n:'News from the valley',l:['This page, with a tab for it at the bottom left.','A fact or a tip at the bottom right every ten minutes.']},
  {v:'1.5',n:'Everything to hand',l:['Coin, people, mood, stores, errands and building tabs now stay on screen.','A bar shows how close you are to the next charter.']},
  {v:'1.4',n:'The people of the valley',l:['Ten new folk to meet, each with a story, three wishes and a favourite gift.','Trust grows slowly and lifts the mood of the whole town.','Much more land to build on in the early titles.']},
  {v:'1.3',n:'To arms',l:['Train an army and choose where it stands.','Attacks are fought in the streets. Order a volley or a charge.','Robbers slip in to steal. Click them to stop them.','22 new buildings, with a Defence tab of their own.','A new opening screen, and new menus throughout.']},
  {v:'1.2',n:'Bolts on the door',l:['Save codes are checked before they are loaded.','The game can no longer run or send anything it should not.']},
  {v:'1.0',n:'The first fire',l:['Eight titles, from a camp to a royal seat, and a castle in five stages.','Shops, farms, quests, caravans, dice and jousting.']}
];
const FACTS=[
  ['Tip','A well or fountain near a burning building gives you 45 more seconds to throw water on it.'],
  ['Tip','Riders hit three times as hard on first contact. Order a charge just before they meet the enemy.'],
  ['Tip','Enemy riders go for your archers. A few spearmen or riders of your own will spoil their day.'],
  ['Tip','Spearmen and billmen are at their best against enemies on horseback.'],
  ['Tip','A happy town sends more recruits to the recruitment office.'],
  ['Tip','Hold Shift while placing a building to put down several in a row.'],
  ['Tip','Press H to hide everything on the screen and just look at your town. Press it again to bring it back.'],
  ['Tip','Press F to walk your own streets. Hold Shift to run.'],
  ['Tip','If shops keep selling what you need to build with, set a reserve in the Ledger.'],
  ['Tip','A gaol doubles the bounty on every robber caught.'],
  ['Tip','Soldiers posted on the walls make your walls and towers count for a third more.'],
  ['Tip','With a watchtower or an alarm bell, the Army page tells you when the next attack is due.'],
  ['Tip','Feeling brave? Goad the enemy from the Army page. Win and the spoils are half as much again.'],
  ['Tip','A market cross brings a quarter more travellers down the road.'],
  ['Tip','Your town keeps working at half pace while you are away.'],
  ['Tip','Demolishing a building gives back about half of the goods that went into it.'],
  ['Tip','Everyone in the valley has a favourite gift. Share it now and then and they will warm to you.'],
  ['Tip','Copy a save code from Settings to carry your town to another computer.'],
  ['Tip','You can change the hour of the day in Settings. Try your town at golden hour.'],
  ['Long ago','A furlong is a furrow long: how far an ox team ploughed before it needed a rest.'],
  ['Long ago','Wattle and daub walls were woven sticks plastered with mud, straw and dung.'],
  ['Long ago','The word curfew comes from the French for cover fire. A bell told everyone to bank their hearths for the night.'],
  ['Long ago','England kept its accounts on notched sticks. Burning the old ones in 1834 set fire to Parliament.'],
  ['Long ago','In 1363 King Edward III ordered able men to practise archery on feast days.'],
  ['Long ago','Dinner was often served on a trencher, a thick slice of stale bread used as a plate.'],
  ['Long ago','Pigs were driven into the woods each autumn to fatten on acorns. The right to do it was called pannage.'],
  ['Long ago','From the 1200s, English law tied the size of a loaf to the price of wheat.'],
  ['Long ago','Beekeepers in England had a custom of telling the bees about births, weddings and deaths in the family.']
];
const NKEY='sticks-news-1',FACT_EVERY=600000;let factAt=0,factGone=0,factBag=[];
const newsSeen=()=>{try{return localStorage.getItem(NKEY)===NEWS[0].v}catch(e){return true}};
function markNews(){try{localStorage.setItem(NKEY,NEWS[0].v)}catch(e){}$('#news').classList.remove('new')}
function hideFact(){$('#fact').hidden=true;factGone=0}
function showFact(){if(!factBag.length)factBag=FACTS.map((x,i)=>i).sort(()=>Math.random()-.5);const[k,t]=FACTS[factBag.pop()],e=$('#fact');e.innerHTML=`<small>${k}</small>${t}`;e.hidden=false}
/* every ten minutes, but never over a fight, a conversation, or something you are in the middle of */
function factTick(now){if(!factAt){factAt=now+FACT_EVERY;return}const busy=UI.busy()||!!build||!!WAR.st||!$('#panel').hidden||!$('#cards').hidden||walkMode;
  if(!$('#fact').hidden){if(now>factGone||busy)hideFact();return}
  if(now>=factAt&&!busy){showFact();factGone=now+20000;factAt=now+FACT_EVERY}}
