/* ===== GAME DATA: goods, buildings, ranks, upgrades, characters, quests ===== */
const GOODS = {
  wood:{n:'Wood',p:2}, stone:{n:'Stone',p:3}, berries:{n:'Berries',p:2}, veg:{n:'Vegetables',p:3},
  fish:{n:'Fish',p:5}, wheat:{n:'Wheat',p:3}, flour:{n:'Flour',p:7}, barley:{n:'Barley',p:4},
  apples:{n:'Apples',p:6}, wool:{n:'Wool',p:7}, meat:{n:'Meat',p:10}, honey:{n:'Honey',p:14},
  herbs:{n:'Herbs',p:8}, timber:{n:'Timber',p:9}, ashlar:{n:'Cut stone',p:14}, iron:{n:'Iron',p:16},
  cloth:{n:'Cloth',p:24}, silver:{n:'Silver',p:70}, cheese:{n:'Cheese',p:8}, wine:{n:'Wine',p:30}
};
const LV = [1,1.8,3.1,5.2,8.5];          // output multiplier per building level
const WLV = [1,1.35,1.8,2.4,3.1];         // worker multiplier per level

/* cat: home, farm, craft, shop, def, civic, decor. s = footprint in cells (3 m each) */
const BLD = {
  hut:{n:'Dwelling',cat:'home',s:[2,2],rank:1,c:{wood:12},time:5,cap:[3,6,12,22,38],
    d:'Begins as a lean-to of sticks and rises, level by level, to a stone townhouse.',
    lvNames:['Stick shelter','Wattle hut','Thatched cottage','Timber-framed house','Stone townhouse'],lvRank:[1,2,3,5,6]},
  forager:{n:"Forager's camp",cat:'farm',s:[2,2],rank:1,c:{wood:8},time:4,w:1,out:{berries:9},d:'Baskets of berries from the hedgerow. The first thing you will sell.'},
  wood:{n:"Woodcutter",cat:'farm',s:[2,2],rank:1,c:{wood:10,coin:10},time:5,w:1,out:{wood:11},d:'Fells and splits. Everything begins with wood.'},
  veg:{n:'Kitchen garden',cat:'farm',s:[3,2],rank:1,c:{wood:14,coin:20},time:6,w:1,out:{veg:9},d:'Cabbages, leeks and onions in tidy rows.'},
  stall:{n:'Roadside stall',cat:'shop',s:[2,2],rank:1,c:{wood:16},time:5,w:1,sells:['cheese','fish','apples','honey','veg','berries'],dem:.62,sc:9,d:'Sells raw food to whoever passes. Travellers on the King\'s road will stop.'},
  fire:{n:'Campfire',cat:'civic',s:[1,1],rank:1,c:{wood:6},time:2,beauty:3,d:'Warmth, light and gossip. Villagers gather here after dark.'},
  well:{n:'Well',cat:'civic',s:[1,1],rank:1,c:{wood:10,stone:6,coin:25},time:6,water:35,beauty:1,d:'Clean water. Neighbours fetch buckets here when a fire breaks out.'},
  store:{n:'Storehouse',cat:'civic',s:[3,2],rank:1,c:{wood:40,coin:30},time:8,store:180,w:1,d:'Raises how much of every good you can hold.'},

  quarry:{n:'Quarry',cat:'farm',s:[3,3],rank:2,c:{wood:40,coin:60},time:10,w:2,out:{stone:9},d:'Rough stone from a shallow pit.'},
  fisher:{n:"Fisher's jetty",cat:'farm',s:[2,2],rank:2,c:{wood:35,coin:70},time:9,w:2,out:{fish:8},near:'river',d:'Must stand close to the river.'},
  wheat:{n:'Wheat field',cat:'farm',s:[4,3],rank:2,c:{wood:30,coin:80},time:9,w:2,out:{wheat:12},d:'Golden strips of wheat. Feeds the mill.'},
  mill:{n:'Windmill',cat:'craft',s:[3,3],rank:2,c:{wood:70,stone:40,coin:160},time:16,w:2,in:{wheat:12},out:{flour:12},d:'Post mill with turning sails. Grinds wheat to flour.'},
  bakery:{n:'Bakery',cat:'shop',s:[2,2],rank:2,c:{wood:50,stone:30,coin:180},time:14,w:2,use:{flour:1},price:17,dem:.5,sc:11,food:1,d:'Fresh loaves. The smell alone brings a queue.'},
  barley:{n:'Barley field',cat:'farm',s:[4,3],rank:2,c:{wood:30,coin:90},time:9,w:2,out:{barley:11},d:'Barley for the brewing vat.'},
  ale:{n:'Alehouse',cat:'shop',s:[3,2],rank:2,c:{wood:70,stone:25,coin:260},time:15,w:2,use:{barley:1},price:14,dem:.42,sc:12,ale:1,d:'A bush on a pole outside means the ale is ready.'},
  shrine:{n:'Wayside shrine',cat:'civic',s:[1,1],rank:2,c:{stone:30,coin:120},time:8,faith:40,beauty:3,d:'A quiet cross with candles. Tends to the soul.'},

  sheep:{n:'Sheep pasture',cat:'farm',s:[4,4],rank:3,c:{wood:90,coin:500},time:14,w:2,out:{wool:6},d:'English wool, the envy of Flanders.'},
  pigs:{n:'Pig farm',cat:'farm',s:[3,3],rank:3,c:{wood:100,stone:40,coin:650},time:16,w:2,out:{meat:6},d:'Mud, acorns and very contented pigs.'},
  orchard:{n:'Orchard',cat:'farm',s:[4,3],rank:3,c:{wood:60,coin:420},time:14,w:2,out:{apples:9},d:'Apples for the stall. Blossoms are free.'},
  sawpit:{n:'Sawpit',cat:'craft',s:[3,2],rank:3,c:{wood:120,stone:40,coin:600},time:18,w:2,in:{wood:12},out:{timber:6},d:'Turns rough wood into squared timber for bigger buildings.'},
  butcher:{n:'Butcher',cat:'shop',s:[2,2],rank:3,c:{wood:110,stone:60,coin:900},time:20,w:2,use:{meat:1},price:27,dem:.36,sc:9,food:1,d:'Hams, puddings and a very interested dog.'},
  market:{n:'Market cross',cat:'civic',s:[3,3],rank:3,c:{stone:140,timber:20,coin:1200},time:24,beauty:6,max:1,d:'Opens trade with travelling merchants and brings more of them down the road.'},
  church:{n:'Parish church',cat:'civic',s:[4,3],rank:3,c:{stone:220,timber:50,coin:2000},time:45,w:1,faith:220,beauty:8,d:'Stone walls, stained glass and a bell you can hear at the river.'},

  apiary:{n:'Apiary',cat:'farm',s:[2,2],rank:4,c:{timber:25,coin:2400},time:18,w:1,out:{honey:4.5},d:'Straw skeps full of industrious bees.'},
  herb:{n:'Herb garden',cat:'farm',s:[3,2],rank:4,c:{timber:20,coin:2200},time:18,w:1,out:{herbs:6},d:'Sage, yarrow, rue and one or two best not named.'},
  weaver:{n:"Weaver's workshop",cat:'craft',s:[3,2],rank:4,c:{timber:45,stone:80,coin:3600},time:26,w:3,in:{wool:8},out:{cloth:4},d:'Looms clacking from dawn. Turns wool into cloth.'},
  tailor:{n:'Tailor',cat:'shop',s:[2,2],rank:4,c:{timber:50,stone:80,coin:4600},time:26,w:2,use:{cloth:1},price:66,dem:.2,sc:6,clothes:1,d:'Hoods, hose and the latest from London, only two years late.'},
  apoth:{n:'Apothecary',cat:'shop',s:[2,2],rank:4,c:{timber:45,stone:70,coin:5200},time:26,w:2,use:{herbs:1,honey:1},price:62,dem:.2,sc:6,d:'Salves, syrups and firm advice.'},
  watch:{n:'Watchtower',cat:'def',s:[1,1],rank:4,c:{timber:40,stone:90,coin:2600},time:24,w:2,safe:140,def:12,d:'Guards patrol from here and shoot at raiders. The higher the tower, the more of them.'},
  tourney:{n:'Tourney ground',cat:'civic',s:[6,3],rank:4,c:{timber:120,wood:300,coin:9000},time:50,beauty:14,max:1,d:'Lists, pavilions and pride. Enter the joust yourself.'},

  mine:{n:'Iron mine',cat:'farm',s:[3,3],rank:5,c:{timber:120,stone:200,coin:14000},time:40,w:4,out:{iron:6},d:'Bloom iron dug and smelted on the spot.'},
  mason:{n:"Mason's yard",cat:'craft',s:[3,3],rank:5,c:{timber:90,stone:250,coin:12000},time:36,w:3,in:{stone:12},out:{ashlar:6},d:'Squares rough stone into blocks fit for walls and castles.'},
  smithy:{n:'Blacksmith',cat:'shop',s:[3,2],rank:5,c:{timber:100,stone:220,coin:20000},time:40,w:3,use:{iron:1,wood:1},price:128,dem:.17,sc:7,d:'Horseshoes, hinges and hammering at all hours.'},
  inn:{n:'Coaching inn',cat:'shop',s:[3,3],rank:5,c:{timber:160,stone:200,coin:26000},time:48,w:4,use:{meat:1,barley:1,veg:1},price:112,dem:.22,sc:9,food:1,ale:1,d:'Stew, beds and rumours. Travellers love it.'},
  wall:{n:'Town wall',cat:'def',s:[1,1],rank:5,c:{stone:12,coin:180},time:3,safe:6,def:1,flat:1,line:1,d:'Drag to raise a run of wall. Nobody gets through until they blow a hole in it. Joins to its neighbours.'},
  gate:{n:'Gatehouse',cat:'def',s:[1,1],rank:5,c:{stone:120,timber:30,coin:4000},time:20,safe:40,def:8,pass:1,d:'Set it across a road between walls. Your own folk pass beneath. Attackers need a ram to get through.'},

  armour:{n:'Armourer',cat:'shop',s:[3,2],rank:6,c:{ashlar:160,timber:180,iron:60,coin:95000},time:60,w:4,use:{iron:2,cloth:1},price:470,dem:.075,sc:4,d:'Plate, mail and the occasional commission for a horse.'},
  script:{n:'Scriptorium',cat:'shop',s:[3,2],rank:6,c:{ashlar:180,timber:160,coin:110000},time:60,w:3,use:{herbs:2,wool:1},price:390,dem:.08,sc:4,d:'Illuminated books. The snails fighting knights are free.'},
  guild:{n:'Guildhall',cat:'civic',s:[4,3],rank:6,c:{ashlar:320,timber:300,iron:80,coin:180000},time:110,w:4,beauty:16,max:1,shopMul:.15,d:'Every shop in town charges 15% more, and gets it.'},
  fountain:{n:'Conduit fountain',cat:'civic',s:[2,2],rank:6,c:{ashlar:90,coin:60000},time:40,water:700,beauty:14,d:'Piped spring water for a proper town.'},

  silver:{n:'Silver mine',cat:'farm',s:[3,3],rank:7,c:{ashlar:260,timber:350,iron:160,coin:420000},time:90,w:6,out:{silver:3.4},d:'Deep, wet and extremely profitable.'},
  goldsm:{n:'Silversmith',cat:'shop',s:[2,2],rank:7,c:{ashlar:260,timber:220,iron:90,coin:560000},time:80,w:4,use:{silver:1},price:1350,dem:.045,sc:3.4,d:'Chalices, rings and brooches for bishops and barons.'},
  cath:{n:'Cathedral',cat:'civic',s:[7,4],rank:7,c:{ashlar:1100,timber:800,iron:260,coin:1500000},time:300,w:6,faith:4000,beauty:60,max:1,shopMul:.2,d:'Twin towers, a rose window and pilgrims from every shire.'},

  /* defence */
  muster:{n:'Muster green',cat:'def',s:[3,3],rank:2,c:{wood:70,coin:140},time:12,bunk:8,def:2,d:'Farmhands with pitchforks learn which end is which. Trains militia.'},
  butts:{n:'Archery butts',cat:'def',s:[4,2],rank:3,c:{wood:110,stone:20,coin:700},time:16,bunk:8,def:3,d:'Straw targets and sore fingers. Trains archers, and crossbowmen at level 3.'},
  pal:{n:'Palisade',cat:'def',s:[1,1],rank:3,c:{wood:12,coin:15},time:2,safe:3,def:.5,flat:1,line:1,d:'Sharpened logs, set close. Drag to raise a run. Joins to its neighbours.'},
office:{n:'Recruitment office',cat:'def',s:[3,2],rank:3,c:{wood:140,stone:90,coin:1100},time:20,w:1,max:1,pool:'rec',rate:1.6,hold:6,def:1,d:'A table, a ledger and a serjeant who says the food is good. Sends recruits to be trained as proper soldiers.'},
  barracks:{n:'Barracks',cat:'def',s:[4,3],rank:4,c:{timber:90,stone:160,coin:4200},time:32,bunk:24,def:6,d:'Bunks, racks and terrible soup. Trains spearmen, then billmen at level 2 and men-at-arms at level 3.'},
  stud:{n:'Horse farm',cat:'def',s:[4,4],rank:5,c:{timber:180,stone:140,coin:26000},time:45,w:3,max:2,in:{barley:6},pool:'horse',rate:.4,hold:3,bunk:6,d:'Mares, foals and a great deal of barley. Breeds a horse every few minutes and trains light horse.'},
  gaol:{n:'Gaol',cat:'def',s:[2,2],rank:4,c:{timber:40,stone:150,coin:3200},time:26,w:1,safe:90,gaol:1,d:'Robbers you catch stay caught. Bounties double and thieves think twice.'},
  bell:{n:'Alarm bell',cat:'def',s:[1,1],rank:4,c:{timber:45,stone:40,coin:2400},time:18,safe:40,def:4,warn:35,max:1,d:'Rings early, so you get longer to make ready before an attack.'},
  bolt:{n:'Ballista tower',cat:'def',s:[2,2],rank:5,c:{timber:120,stone:240,iron:30,coin:15000},time:40,w:2,def:26,safe:60,d:'Throws a spear the size of a sapling a very long way.'},
  stable:{n:'Knights\' stables',cat:'def',s:[4,3],rank:6,c:{timber:260,ashlar:120,iron:40,coin:85000},time:60,bunk:12,def:10,d:'Warm straw, warhorses and riders who expect dinner. Arms mounted serjeants, knights at level 2 and bannerets at level 3.'},
  treb:{n:'Trebuchet yard',cat:'def',s:[3,3],rank:7,c:{timber:420,ashlar:200,iron:120,coin:380000},time:90,w:4,def:95,max:3,d:'Flings boulders at anyone who queues up to attack you.'},

  /* more trades and town works */
  pond:{n:'Duck pond',cat:'decor',s:[2,2],rank:2,c:{stone:12,coin:90},time:4,beauty:5,d:'Reeds, lilies and ducks with strong opinions.'},
  maypole:{n:'Maypole',cat:'decor',s:[2,2],rank:2,c:{wood:25,coin:120},time:3,beauty:5.5,d:'Ribbons for May Day, and an excuse for the rest of the year.'},
  dove:{n:'Dovecote',cat:'farm',s:[1,1],rank:3,c:{stone:50,wood:30,coin:320},time:10,w:1,out:{meat:1.6},beauty:1,d:'Six hundred nest holes. Pigeon pie takes very little room.'},
  dairy:{n:'Dairy',cat:'farm',s:[4,3],rank:3,c:{wood:100,stone:30,coin:560},time:15,w:2,out:{cheese:6},d:'Two cows, one churn, good cheese for the stall.'},
  potter:{n:'Potter',cat:'shop',s:[3,2],rank:3,c:{wood:90,stone:70,coin:820},time:18,w:2,use:{wood:2,stone:1},price:25,dem:.3,sc:8,d:'Jugs with faces on. The kiln eats wood and never says thank you.'},
  chandler:{n:'Chandler',cat:'shop',s:[2,2],rank:4,c:{timber:40,stone:70,coin:4000},time:24,w:2,use:{honey:1},price:52,dem:.2,sc:6,d:'Beeswax candles for people who can afford the evening.'},
  fletch:{n:'Bowyer and fletcher',cat:'shop',s:[2,2],rank:4,c:{timber:60,stone:60,coin:4400},time:24,w:2,use:{timber:1},price:56,dem:.17,sc:6,boost:{archer:.15},max:1,d:'Sells yew bows. Your own archers shoot 15% harder while one is open.'},
  vine:{n:'Vineyard',cat:'farm',s:[4,3],rank:5,c:{timber:70,stone:80,coin:9000},time:30,w:3,out:{wine:4},d:'English wine. Brave, sharp and improving.'},
  vintner:{n:'Vintner',cat:'shop',s:[3,2],rank:5,c:{timber:110,stone:180,coin:17000},time:38,w:3,use:{wine:1},price:122,dem:.17,sc:7,d:'Barrels below, gentry above.'},
  bath:{n:'Bathhouse',cat:'civic',s:[3,2],rank:5,c:{timber:80,stone:260,coin:15000},time:36,w:2,water:240,beauty:7,d:'Hot water, once a week, whether they need it or not.'},
  infirm:{n:'Infirmary',cat:'civic',s:[4,2],rank:5,c:{timber:120,stone:240,cloth:20,coin:19000},time:40,w:2,heal:.5,faith:120,max:1,d:'Half the soldiers who would have been lost come home instead.'},
  school:{n:'Grammar school',cat:'civic',s:[4,3],rank:5,c:{timber:160,stone:300,coin:28000},time:48,w:2,boost:{craft:.12,farm:.05},beauty:5,max:1,d:'Clerks who can count. Workshops run 12% faster and farms 5%.'},
  knot:{n:'Knot garden',cat:'decor',s:[3,3],rank:6,c:{ashlar:50,coin:38000},time:24,beauty:26,d:'Box hedges clipped into a pattern only birds can read.'},

  road:{n:'Dirt road',cat:'decor',s:[1,1],rank:1,c:{coin:1},paint:1,d:'Drag to lay. Folk walk faster on a road.'},
  cobble:{n:'Cobbled street',cat:'decor',s:[1,1],rank:3,c:{coin:6,stone:1},paint:2,beautyRoad:1,d:'Drag to pave. Prettier and quicker than mud.'},
  fence:{n:'Hurdle fence',cat:'decor',s:[1,1],rank:1,c:{wood:2},time:1,beauty:.3,line:1,d:'Woven hazel. Joins to its neighbours.'},
  flowers:{n:'Flower bed',cat:'decor',s:[1,1],rank:1,c:{coin:15},time:1,beauty:1.6,d:'Foxglove, poppy and oxeye daisy.'},
  tree:{n:'Oak sapling',cat:'decor',s:[1,1],rank:1,c:{coin:12},time:1,beauty:1.6,d:'Plant one for every ten you fell.'},
  hay:{n:'Hay cart',cat:'decor',s:[1,1],rank:2,c:{wood:12,coin:20},time:1,beauty:1.4,d:'Useful, and very good for sitting on.'},
  torch:{n:'Standing torch',cat:'decor',s:[1,1],rank:2,c:{wood:5,coin:20},time:1,beauty:1.3,d:'Lights the way after dusk.'},
  banner:{n:'Heraldic banner',cat:'decor',s:[1,1],rank:3,c:{wood:10,coin:140},time:1,beauty:3,d:'Your arms, catching the wind.'},
  stocks:{n:'Stocks',cat:'decor',s:[1,1],rank:3,c:{wood:30,coin:180},time:2,beauty:1,safe:15,d:'For watering the beer. Bring turnips.'},
  statue:{n:'Statue of the founder',cat:'decor',s:[1,1],rank:6,c:{ashlar:40,coin:25000},time:20,beauty:18,d:'A fair likeness. They made you taller.'}
};
for (const k in BLD) BLD[k].id = k;

const RANKS = [
  {n:'Camp',t:'Squatter',r:36,trav:7},
  {n:'Hamlet',t:'Freeholder',r:44,trav:11,pop:12,ren:8,c:{coin:150,wood:80},need:{stall:1,well:1},txt:'Smoke rises from more than one hearth. Folk have begun to call this place home.'},
  {n:'Village',t:'Reeve',r:51,trav:18,pop:40,ren:45,c:{coin:1600,wood:220,stone:160},need:{mill:1,bakery:1,shrine:1},txt:'You have a mill, a shrine and a village idiot. The Shire takes notice.'},
  {n:'Market village',t:'Bailiff',r:57,trav:32,pop:95,ren:130,c:{coin:11000,timber:150,stone:320},need:{market:1,church:1,butcher:1},txt:'A royal charter grants you a weekly market. Merchants turn their carts toward you.'},
  {n:'Town',t:'Lord of the Manor',r:158,trav:55,pop:200,ren:300,c:{coin:62000,timber:380,cloth:120},need:{tailor:1,watch:2},castle:1,txt:'Timber towers, tradesmen and taxes. You are a town, and you are its lord.'},
  {n:'Walled town',t:'Baron',r:163,trav:90,pop:380,ren:560,c:{coin:330000,ashlar:450,iron:200},need:{smithy:1,inn:1,gate:1},castle:2,txt:'Stone walls stand where a stick fence once leaned. The Barons send gifts, and spies.'},
  {n:'City',t:'Earl',r:168,trav:150,pop:700,ren:900,c:{coin:1500000,ashlar:900,iron:500,cloth:500},need:{guild:1,armour:1,script:1},castle:3,txt:'The guilds march behind their banners. London asks after your health.'},
  {n:'Royal seat',t:'Duke',r:173,trav:240,pop:1050,ren:1350,c:{coin:3400000,ashlar:1500,silver:220,cloth:700},need:{cath:1,goldsm:1},castle:4,txt:'The King has chosen where his court will winter. He has chosen you.'}
];

const STAGES = [
  {n:'Ruined earthwork',d:'An old mound above the valley. Someone important once stood here.'},
  {n:'Motte and bailey',rank:4,time:240,def:25,c:{coin:14000,timber:320,stone:300},d:'A timber tower on the mound, ringed by a palisade.'},
  {n:'Stone keep',rank:5,time:480,def:55,c:{coin:120000,stone:900,timber:500,ashlar:250},d:'Four storeys of honest stone. Nobody burns this one down.'},
  {n:'Curtain wall',rank:6,time:900,def:110,c:{coin:650000,ashlar:1400,iron:350,timber:800},d:'Round towers and a high wall enclose the ward.'},
  {n:'Great hall and barbican',rank:7,time:1500,def:190,c:{coin:2600000,ashlar:2400,iron:900,timber:1500,cloth:600},d:'A gate fit for armies and a hall fit for feasts.'},
  {n:'Royal castle',rank:8,time:2400,def:320,c:{coin:7000000,ashlar:2700,iron:1400,silver:600,cloth:1100},d:'Spires, banners and a royal chapel. The summit of your ambition.'}
];

const UPG = [
  {id:'axe',n:'Iron axes',ren:4,c:300,rank:1,d:'Woodcutters produce 30% more.',f:{out_wood:.3}},
  {id:'baskets',n:'Withy baskets',ren:4,c:250,rank:1,d:'Foragers and gardens produce 30% more.',f:{out_berries:.3,out_veg:.3}},
  {id:'smile',n:'Honest scales',ren:8,c:900,rank:2,d:'All shop prices up 8%.',f:{price:.08}},
  {id:'plough',n:'Heavy plough',ren:12,c:2200,rank:2,d:'Wheat and barley up 35%.',f:{out_wheat:.35,out_barley:.35}},
  {id:'shelves',n:'Deep cellars',ren:12,c:2600,rank:2,d:'Storage up 40%.',f:{store:.4}},
  {id:'threefield',n:'Three-field rotation',ren:22,c:9000,rank:3,d:'Every farm produces 20% more.',f:{farm:.2}},
  {id:'gears',n:'Millwright\'s gearing',ren:20,c:8000,rank:3,d:'Workshops run 35% faster.',f:{craft:.35}},
  {id:'signs',n:'Painted signs',ren:25,c:14000,rank:3,d:'Shops draw 15% more customers.',f:{dem:.15}},
  {id:'crews',n:'Building crews',ren:20,c:12000,rank:3,d:'Construction is 40% faster.',f:{build:.4}},
  {id:'charter',n:'Fair-day charter',ren:45,c:52000,rank:4,d:'Travellers up 50%.',f:{trav:.5}},
  {id:'merino',n:'Prize rams',ren:40,c:46000,rank:4,d:'Wool and meat up 40%.',f:{out_wool:.4,out_meat:.4}},
  {id:'warehouse',n:'Vaulted undercrofts',ren:50,c:70000,rank:4,d:'Storage up 60%.',f:{store:.6}},
  {id:'steel',n:'Water-driven bellows',ren:80,c:260000,rank:5,d:'Iron up 40%, stone up 40%.',f:{out_iron:.4,out_stone:.4}},
  {id:'apprent',n:'Apprenticeships',ren:85,c:300000,rank:5,d:'Every building needs 15% fewer workers.',f:{work:.15}},
  {id:'marks',n:'Guild hallmarks',ren:95,c:380000,rank:5,d:'All shop prices up 15%.',f:{price:.15}},
  {id:'cranes',n:'Treadwheel cranes',ren:120,c:1100000,rank:6,d:'Castle and city works 40% faster.',f:{build:.4}},
  {id:'bank',n:'Lombard bankers',ren:140,c:1600000,rank:6,d:'All shop prices up 15%.',f:{price:.15}},
  {id:'pilgrims',n:'Pilgrim roads',ren:170,c:3800000,rank:7,d:'Travellers up 80%.',f:{trav:.8}},
  {id:'masters',n:'Master craftsmen',ren:200,c:5200000,rank:7,d:'All farms and workshops up 25%.',f:{farm:.25,craft:.25}},
  {id:'sunday',n:'Sunday archery law',ren:16,c:6000,rank:3,d:'Archers shoot 25% harder.',f:{archer:.25}},
  {id:'mail',n:'Ringmail for all',ren:70,c:220000,rank:5,d:'Every soldier is 20% stronger.',f:{army:.2}},
  {id:'steward',n:'Quartermaster',ren:110,c:900000,rank:6,d:'Army wages down 30%.',f:{wage:.3}},
  {id:'crown',n:'Royal warrant',ren:260,c:14000000,rank:8,d:'All shop prices up 25%.',f:{price:.25}}
];

/* Look: g 0 man 1 woman; hat 0 none 1 hood 2 straw 3 coif 4 helm 5 crown 6 jester */
/* TROOPS: str is fighting strength each, pay is coin a minute each, at is the building that trains them and lv the level it must be.
   rec takes a recruit, horse a horse, from promotes an existing soldier. wins is attacks driven off, also a second building, pike multiplies against riders */
const TROOPS = {
  militia:{n:'Militia',one:'militia hand',arm:'foot',rank:2,at:'muster',c:{coin:35,wood:6},pay:1,str:2,time:8,d:'Neighbours with pitchforks. Cheap, cheerful, first to run.'},
  spear:{n:'Spearmen',one:'spearman',arm:'foot',rank:4,at:'barracks',rec:1,c:{coin:420,timber:4},pay:11,str:7,time:14,pike:1.4,d:'Hold a line and hold it well. Horses dislike them.'},
  bill:{n:'Billmen',one:'billman',arm:'foot',rank:5,at:'barracks',lv:2,rec:1,c:{coin:1300,timber:4,iron:2},pay:24,str:11,time:16,pike:1.8,d:'A hedge knife on a long pole. Very good at getting riders down.'},
  arms:{n:'Men-at-arms',one:'man-at-arms',arm:'foot',rank:5,at:'barracks',lv:3,rec:1,c:{coin:2800,iron:5,cloth:1},pay:42,str:17,time:22,d:'Mail, shield and long practice. The best of them may be knighted.'},
  archer:{n:'Archers',one:'archer',arm:'bow',rank:3,at:'butts',c:{coin:140,wood:14},pay:5,str:4,time:12,far:1,d:'Shoot from a distance. Best with a wall in front of them.'},
  xbow:{n:'Crossbowmen',one:'crossbowman',arm:'bow',rank:5,at:'butts',lv:3,rec:1,c:{coin:1900,timber:5,iron:4},pay:28,str:11,time:18,far:1,d:'Slow to load and quick to make a point.'},
  hobelar:{n:'Light horse',one:'light horseman',arm:'horse',rank:5,at:'stud',rec:1,horse:1,c:{coin:5200,iron:3,cloth:2},pay:60,str:20,time:26,d:'Farm lads on quick ponies. They ride down robbers before supper.'},
  lancer:{n:'Mounted serjeants',one:'mounted serjeant',arm:'horse',rank:6,at:'stable',from:'hobelar',horse:1,c:{coin:14000,iron:10,cloth:3},pay:120,str:32,time:36,d:'Light horsemen who lived long enough to be given mail and a lance.'},
  knight:{n:'Knights',one:'knight',arm:'horse',rank:6,at:'stable',lv:2,also:'tourney',wins:3,from:'arms',horse:1,oath:1,c:{coin:32000,iron:16,cloth:6},pay:210,str:48,time:55,d:'A ton of horse with an oath on top. Won, never hired.'},
  banner:{n:'Knights banneret',one:'knight banneret',arm:'horse',rank:7,at:'stable',lv:3,wins:8,from:'knight',horse:1,oath:1,max:8,c:{coin:140000,silver:6,cloth:14,iron:20},pay:520,str:95,time:110,d:'They carry their own banner. Each one makes the whole army fight 2% harder.'}
};
const ARMS = {
  foot:{n:'On foot',d:'The line that everybody else stands behind.'},
  bow:{n:'With bows',d:'They fight from a distance and shoot in every volley. Arrows wear an enemy down. They do not win on their own.'},
  horse:{n:'Horse and knights',d:'Three times as deadly on first contact, and dear to raise. The best are promoted, not hired.'}
};
/* POSTS: where the garrison stands. str multiplies soldiers, wall multiplies towers and walls, watch is how well they catch robbers */
const POSTS = {
  town:{n:'Walk the streets',str:.9,wall:1,watch:2.2,d:'Catches robbers. Raiders are met among the houses.'},
  road:{n:'Meet them at the edge',str:1.15,wall:.75,watch:.7,d:'Fights raiders before they reach a door. Robbers find it easier.'},
  walls:{n:'Man the walls',str:1,wall:1.35,watch:1,d:'Towers and walls count a third more, and archers shoot harder.'}
};
/* FOES by rank reached: name, strength range, who comes (see FT in 10-battle.js) and which riders join as you keep winning */
const FOES = {
  3:{n:'Outlaws from the wood',s:[14,24],look:'out',mix:{foot:8,bow:3},up:'rider'}, 4:{n:'A bandit company',s:[55,95],look:'out',mix:{foot:10,bow:5,rider:3},up:'rider'},
  5:{n:'Masterless mercenaries',s:[150,250],look:'merc',mix:{foot:7,spear:7,bow:6,rider:6},up:'lancer'}, 6:{n:'Rebel levies',s:[330,520],look:'merc',mix:{foot:8,spear:9,xbow:8,rider:5,lancer:4},up:'knight'},
  7:{n:'Baron Malger\'s host',s:[620,950],look:'host',mix:{spear:11,arms:9,xbow:10,lancer:7,knight:4},up:'knight'}, 8:{n:'The Pretender\'s army',s:[980,1500],look:'host',mix:{spear:12,arms:11,xbow:11,lancer:7,knight:7},up:'knight'}
};

const CHARS = {
  wilf:{n:'Old Wilf',role:'Reeve',rank:1,at:'fire',look:{g:0,hat:2,beard:1,tunic:'#7a6a3c',leg:'#4b3a28',hair:'#d8d4c8'},
    chat:['My knees say rain. My knees said rain last week, mind.','I have seen three kings and one honest tax collector.','Put a stall by the road and the road will feed you.','Sticks today. You watch. Stone tomorrow.']},
  marion:{n:'Marion Thatcher',role:'Builder',rank:1,at:'hut',look:{g:1,hat:3,tunic:'#8a4a2c',leg:'#5b4630',hair:'#8a4b20'},
    chat:['A roof is just a hat for people who own chairs.','Give me straw and a dry week and I will give you a village.','Never trust a level floor. It is hiding something.']},
  agnes:{n:'Agnes Millward',role:'Miller',rank:2,at:'mill',look:{g:1,hat:3,tunic:'#c9b98c',leg:'#8b7a58',hair:'#4a2f1c'},
    chat:['Flour gets everywhere. Everywhere.','The wind works for free, which is more than I can say for my brother.','Bread is just patience with a crust on it.']},
  osric:{n:'Friar Osric',role:'Friar',rank:2,at:'shrine',look:{g:0,hat:0,tonsure:1,robe:1,tunic:'#5a4430',leg:'#5a4430',hair:'#6d4a2a'},
    chat:['Bless you. And bless whoever is baking.','I have taken a vow of poverty. The ale was a gift.','Every stone laid with care is a small prayer.']},
  elspeth:{n:'Elspeth Rook',role:'Herbalist',rank:3,at:'herb',look:{g:1,hat:1,tunic:'#3d5a48',leg:'#2d4035',hair:'#b8b0a4'},
    chat:['Not a witch. I have a certificate. I wrote it myself.','That mushroom is food. That one is a very short holiday.','The crows told me you were coming. Well, one crow.']},
  barty:{n:'Bartholomew Pell',role:'Merchant',rank:3,at:'market',look:{g:0,hat:1,beard:1,tunic:'#6b2440',leg:'#33304a',hair:'#2a1c14'},
    chat:['Buy low, sell dear, leave before supper.','I once sold sand to a beach.','In Bruges they weep when they touch English wool.']},
  josh:{n:'Sir Josh Wilby',role:'General of the army',rank:2,at:'muster',look:{g:0,hat:0,f:['redcoat','fade'],tunic:'#c4161c',leg:'#ece4cf',hair:'#17130f'},
    chat:['Sleep with one eye open. I sleep with neither.','A wall is a very slow soldier who never asks for wages.','Robbers like a dark night and a full till. Post a watch.','See the Army page. I keep it tidy. Mostly.']},
  hob:{n:'Hob the Fool',role:'Jester',rank:3,at:'ale',look:{g:0,hat:6,tunic:'#b83222',leg:'#d6a529',hair:'#7a4a22'},game:'dice',
    chat:['What has four legs, a crown and no manners? The King\'s chair!','I am the only honest man here. I admit I am a fool.','Fancy a wager? My dice are only slightly haunted.']},
  tom:{n:'Black Tom',role:'Outlaw',rank:4,at:'edge',look:{g:0,hat:1,beard:1,tunic:'#2b3326',leg:'#26221c',hair:'#120d0a'},
    chat:['I was never here. Neither was your purse.','The forest feeds more folk than your bailiff knows.','I only rob the rich. It is simply more efficient.']},
  garrick:{n:'Garrick Ironhand',role:'Smith',rank:5,at:'smithy',look:{g:0,hat:0,beard:1,tunic:'#4a4038',leg:'#2f2a26',hair:'#a3401c'},
    chat:['Hot iron, quick hands, short conversations.','A good nail outlives the man who bent it.','Ask me about hinges. Nobody ever asks about hinges.']},
  isolde:{n:'Lady Isolde de Warrenne',role:'Noblewoman',rank:5,at:'castle',look:{g:1,hat:3,tunic:'#274a8a',leg:'#1c3566',hair:'#c79a4a'},
    chat:['My father owned this valley. He lost it at dice. We do not speak of it.','You have mud on your ambition. I rather like that.','A castle is an argument made in stone.']},
  roland:{n:'Sir Roland Ashby',role:'Knight',rank:4,at:'tourney',look:{g:0,hat:4,tunic:'#a8261c',leg:'#5b5f66',hair:'#5b3a1c'},game:'joust',
    chat:['A lance is merely a very firm opinion.','My horse is called Gerald. He outranks you.','Honour first. Breakfast a close second.']},
  king:{n:'King Edmund',role:'The King',rank:8,at:'castle',look:{g:0,hat:5,beard:1,tunic:'#6a1730',leg:'#2b1a3a',hair:'#8a6a3a'},
    chat:['We are told this was a field. We are told there was a stick.','Do sit. No, not there. That is the throne.','You have built well. We are only a little jealous.']}
};

/* goal types: b(count buildings) lv(level of type) have(deliver goods) pop happy earn castle sold decor chop */
const QUESTS = [
  {id:'w1',who:'wilf',rank:1,n:'Gather sticks',t:'Good morrow! Cold ground, clear sky and not a roof between us. Click a tree or two and fetch us some wood.',g:{chop:3},r:{wood:14,ren:1},e:'That will do nicely. Sticks are where every town begins.'},
  {id:'w2',who:'wilf',rank:1,n:'Something to sell',t:'The hedgerow is heavy with berries. Raise a forager\'s camp, then a stall near the road.',g:{b:{forager:1,stall:1}},r:{coin:30,wood:20,ren:1},e:'There! A traveller is already slowing down. Look hungry. No, wait, look friendly.'},
  {id:'m1',who:'marion',rank:1,n:'Four walls, more or less',t:'I will build you a village, but my workers want somewhere to sleep. Three shelters, please. Sticks will do for now.',g:{b:{hut:3}},r:{coin:30,wood:15,ren:1},e:'Draughty, crooked and entirely ours.'},
  {id:'w3',who:'wilf',rank:1,n:'Water and wood',t:'A woodcutter will save your back, and a well will save the rest of you. There is loose stone about. Click the rocks to gather it.',g:{b:{wood:1,well:1}},r:{coin:40,ren:2},e:'Sweet water! I may even wash. Let us not promise anything.'},
  {id:'m2',who:'marion',rank:1,n:'Room for more',t:'Folk hear there is food here. House a dozen souls and we may call ourselves a hamlet.',g:{pop:12},r:{coin:60,wood:40,ren:2},e:'Twelve! I counted twice, though one was a goat.'},
  {id:'a1',who:'agnes',rank:2,n:'The first loaf',t:'I am Agnes. I know wind, stone and grain. Give me a field, a mill and an oven, and I will give you a queue.',g:{b:{wheat:1,mill:1,bakery:1}},r:{coin:220,ren:5},e:'Listen to that. Sails turning, crust cracking. Music.'},
  {id:'o1',who:'osric',rank:2,n:'A light by the road',t:'Peace upon you. These people have bread, but nowhere to be thankful for it. A shrine would do.',g:{b:{shrine:1}},r:{ren:5,happy:6},e:'Simple, sturdy and it does not ask for money. Unlike me.',},
  {id:'a2',who:'agnes',rank:2,n:'Harvest supper',t:'I want to feed the whole hamlet at one table. Spare me flour and vegetables?',g:{have:{flour:40,veg:40}},r:{coin:350,ren:5,happy:10},e:'Not one crumb left. Old Wilf wept. He says it was the onions.'},
  {id:'m3',who:'marion',rank:2,n:'Proper huts',t:'Sticks fall over when people sneeze. Improve three dwellings to wattle.',g:{lv:{hut:[2,3]}},r:{coin:160,ren:4},e:'Mud, dung and craftsmanship. Mostly dung.'},
  {id:'e1',who:'elspeth',rank:3,n:'The sick child',t:'A child at the river burns with fever. I need berries and vegetables for broth, and I need nobody to ask what else goes in it.',choice:[
      {l:'Give freely (40 berries, 40 vegetables)',cost:{berries:40,veg:40},r:{ren:9,happy:8},e:'The fever broke at dawn. They named a goose after you.'},
      {l:'Sell it to her for 200 coin',cost:{berries:40,veg:40},r:{coin:200,ren:1,happy:-3},e:'She paid without a word. The crows were watching.'}]},
  {id:'b1',who:'barty',rank:3,n:'A place to haggle',t:'Bartholomew Pell, dealer in fine things. Raise a market cross and I shall bring carts from four counties.',g:{b:{market:1}},r:{coin:900,ren:8},e:'Splendid! Open the Trade book whenever a caravan is in town.'},
  {id:'o2',who:'osric',rank:3,n:'Raise the steeple',t:'We have outgrown the shrine. I preached to a hedge on Sunday. A church, I beg you.',g:{b:{church:1}},r:{ren:12,happy:8},e:'Hear the bell! That was me. I may have pulled it eleven times.'},
  {id:'h1',who:'hob',rank:3,n:'The best medicine',t:'Your folk are glum as wet socks! Lift the mood above 70 and I shall do my trick with the ferret.',g:{happy:70},r:{coin:700,ren:7},e:'Behold! The ferret did not survive rehearsal, so this is a hat.'},
  {id:'m4',who:'marion',rank:3,n:'Thatch and beam',t:'Four cottages with real thatch, and I will finally admit I enjoy this.',g:{lv:{hut:[3,4]}},r:{coin:1200,timber:30,ren:9},e:'Look at that ridge line. I could kiss it. I did kiss it.'},
  {id:'t1',who:'tom',rank:4,n:'A man in the trees',t:'Easy now. My people are hungry and winter is coming. Your barns are full. What is it to be?',choice:[
      {l:'Feed them (120 meat)',cost:{meat:120},r:{ren:16,happy:4,flag:'tomfriend'},e:'Well. That is a first. No one from my camp will trouble you again.'},
      {l:'Pay him to leave (3,000 coin)',cost:{coin:3000},r:{ren:6},e:'Pleasure doing business. We may do it again.'},
      {l:'Call the guard',cost:{},r:{ren:3,flag:'tomfoe'},e:'He laughs and steps back into the leaves. You have not heard the last of him.'}]},
  {id:'r1',who:'roland',rank:4,n:'The lists',t:'Sir Roland Ashby! I seek glory, or failing that a flat field. Build a tourney ground and I will teach you to joust.',g:{b:{tourney:1}},r:{coin:6000,ren:16},e:'Magnificent. Gerald approves. Speak to me whenever you wish to tilt.'},
  {id:'b2',who:'barty',rank:4,n:'The Flanders order',t:'A buyer in Bruges will pay foolish money for cloth. Eighty bolts, and quickly.',g:{have:{cloth:80}},r:{coin:9000,ren:14},e:'He wept when he touched it. Then he paid. Then he wept again.'},
  {id:'r2',who:'roland',rank:4,n:'The old mound',t:'That hill to the north. My grandfather swore a fort stood there. Raise one again.',g:{castle:1},r:{coin:12000,ren:20},e:'Your own banner over the valley. How does it feel? Drafty, I expect.'},
  {id:'e2',who:'elspeth',rank:4,n:'Rook\'s remedies',t:'I am tired of selling salve from a stump. An apothecary, with a door that shuts.',g:{b:{herb:1,apiary:1,apoth:1}},r:{coin:7000,ren:14},e:'Shelves! Do you know what I can do with shelves?'},
  {id:'g1',who:'garrick',rank:5,n:'Fire and iron',t:'Garrick. Smith. Need ore, need a forge.',g:{b:{mine:1,smithy:1}},r:{coin:30000,ren:22},e:'Good forge. (He is weeping. Pretend not to notice.)'},
  {id:'i1',who:'isolde',rank:5,n:'My lady\'s terms',t:'I am Isolde de Warrenne. This valley was ours. I could contest your claim, or I could be persuaded to admire it.',choice:[
      {l:'Invite her to share the rule',cost:{},r:{ren:26,happy:5,flag:'isolde'},e:'Unexpected. I accept. I shall require the good chair.'},
      {l:'Buy the claim (40,000 coin)',cost:{coin:40000},r:{ren:18,flag:'paid'},e:'Signed and sealed. My father would be furious. Wonderful.'},
      {l:'Refuse her outright',cost:{},r:{ren:6,happy:-6,flag:'refused'},e:'Then build well, for I shall be watching from a much nicer horse.'}]},
  {id:'g2',who:'garrick',rank:5,n:'A wall worth the name',t:'Bandits walk in the front door because there is no door. Twenty lengths of wall. One gate. Done.',g:{b:{wall:20,gate:1}},r:{coin:45000,ren:22},e:'Hm. (He pats the wall twice. This is high praise.)'},
  {id:'i2',who:'isolde',rank:5,n:'Stone, not splinters',t:'A timber tower is a bonfire with ambitions. Build a keep.',g:{castle:2},r:{coin:80000,ren:30},e:'Now it looks like it means it.'},
  {id:'o3',who:'osric',rank:6,n:'Words that last',t:'I have been teaching children their letters in the ash of the hearth. Build a scriptorium, and let them use ink.',g:{b:{script:1}},r:{ren:34,happy:6,coin:80000},e:'The first book is finished. It is mostly snails.'},
  {id:'b3',who:'barty',rank:6,n:'The guilds unite',t:'Every trade in the shire wants a hall to argue in. Give them one and they will pay dearly for the privilege.',g:{b:{guild:1}},r:{coin:220000,ren:36},e:'They argued for nine hours. Marvellous. Prices are up.'},
  {id:'r3',who:'roland',rank:6,n:'The curtain wall',t:'I dreamt of round towers on that hill, and Gerald in a surcoat. Make at least one of these come true.',g:{castle:3},r:{coin:400000,ren:44},e:'Look how the morning takes the stone. Gerald is being measured on Tuesday.'},
  {id:'t2',who:'tom',rank:6,n:'An honest trade',t:'My lads are getting old for trees. You have work here. Real work. Would you have us?',choice:[
      {l:'Make them your foresters',cost:{},r:{ren:40,happy:5,flag:'foresters'},e:'Forty years in the woods, and now I am paid to be there.'},
      {l:'Hire them as guards (150,000 coin)',cost:{coin:150000},r:{ren:34,flag:'tomguard'},e:'Who better to catch a thief? Your walls just got sharper.'}]},
  {id:'o4',who:'osric',rank:7,n:'The great work',t:'I am old, and I would like to see it before I go. A cathedral. Two towers. Let the bells be heard in the next county.',g:{b:{cath:1}},r:{ren:80,happy:10,coin:900000},e:'(He says nothing for a long time.) Thank you.'},
  {id:'g3',who:'garrick',rank:7,n:'The silver crown',t:'King needs a crown. I need silver. Don\'t tell him it was the blacksmith.',g:{have:{silver:120}},r:{coin:1200000,ren:60},e:'Best thing I ever made. After the hinges.'},
  {id:'i3',who:'isolde',rank:7,n:'A hall for the court',t:'If the King is to winter here he will want a hall, a gate and somewhere to hang his cloak.',g:{castle:4},r:{coin:1500000,ren:80},e:'I have already chosen where I shall stand to look unimpressed.'},
  {id:'w9',who:'wilf',rank:8,n:'Where the fire was',t:'You remember the first fire? I still sit by it. Do an old man a kindness: make this place a joy. Mood above 85, just once.',g:{happy:85},r:{ren:80,coin:2000000},e:'Listen to them laugh. We had one stick, you know. One.'},
  {id:'s1',who:'josh',rank:2,n:'Pitchforks to the fore',t:'Sir Josh Wilby, general of your army. The army is me, so far. There are robbers in that wood and nobody here can hold a line. Build me a muster green and train five militia. You will find it all under Army.',g:{b:{muster:1},army:5},r:{coin:180,ren:4},e:'Five of them, and four know left from right. I have led worse.'},
  {id:'s2',who:'josh',rank:3,n:'Light fingers',t:'Hooded folk have been at the shutters. When you see a robber, click them, twice if they bolt. Catch two for me.',g:{thief:2},r:{coin:700,ren:7},e:'Ha! One of them had my own spoon.'},
  {id:'s5',who:'josh',rank:3,n:'A table and a ledger',t:'Pitchforks will only take us so far. Proper soldiers have to be signed up. Give me a recruitment office and I will find them.',g:{b:{office:1}},r:{coin:900,wood:40,ren:6},e:'Told the first lad the food was good. The Lord forgive me.'},
  {id:'s3',who:'josh',rank:4,n:'Hold the line',t:'A bandit company is coming, today or tomorrow. Twenty soldiers, a watchtower, and see one attack driven off.',g:{b:{watch:1},army:20,raid:1},r:{coin:5000,ren:16,happy:6},e:'They ran. Did you see them run? Write that down somewhere.'},
  {id:'s6',who:'josh',rank:5,n:'Horse sense',t:'You cannot chase a man on a horse with a man on a stool. Build a horse farm and get me five riders. It is slow work. Foals do not hurry.',g:{b:{stud:1},riders:5},r:{coin:30000,ren:26},e:'One bit me. Good sign. You want them to have opinions.'},
  {id:'s4',who:'josh',rank:6,n:'A proper garrison',t:'Barons count spears before they count manners. Give me sixty soldiers and a ballista to frighten the crows.',g:{b:{bolt:1},army:60},r:{coin:160000,ren:38},e:'Sixty. I counted them asleep, so none could hide.'},
  {id:'s7',who:'josh',rank:6,n:'Spurs',t:'Nobody hires a knight worth having. You make them, out of men-at-arms who have stood in the line and won. Three, my lord, and I will hold my tongue about the soup.',g:{b:{tourney:1},knights:3},r:{coin:220000,ren:60,happy:6},e:'I knew that one when he could not find his own boots. Look at him.'},
  {id:'k1',who:'king',rank:8,n:'From sticks to castles',t:'We are Edmund, by grace of God, and We are cold. Finish Our castle, and this valley shall be remembered for a thousand years.',g:{castle:5},r:{coin:9000000,ren:300,flag:'won'},e:'Kneel. No, quickly, the floor is also cold. Rise, Duke of this fair city. It began with a stick, and look at it now.'}
];

const ACH = [
  ['first','First penny','Sell something to a stranger',s=>s.stats.sold>=1],['c1k','A full purse','Earn 1,000 coin',s=>s.stats.earned>=1e3],
  ['c100k','Strongbox','Earn 100,000 coin',s=>s.stats.earned>=1e5],['c10m','Richer than the Abbot','Earn 10 million coin',s=>s.stats.earned>=1e7],
  ['p50','Neighbours','Reach 50 villagers',s=>s.pop>=50],['p250','Standing room only','Reach 250 villagers',s=>s.pop>=250],['p1000','A thousand souls','Reach 1,000 villagers',s=>s.pop>=1000],
  ['trees','Timber!','Fell 50 trees by hand',s=>s.stats.chop>=50],['happy','Merrie England','Reach 90 happiness',s=>s.happy>=90],
  ['decor','A pretty place','Reach 60 beauty',s=>s.beauty>=60],['fires','Bucket brigade','Put out 3 fires',s=>s.stats.fires>=3],
  ['raid','Not today','Drive off a raid',s=>s.stats.raids>=1],['joust','Unhorsed','Win 5 jousts',s=>s.stats.joust>=5],['dice','Haunted dice','Win 5 throws against Hob',s=>s.stats.dice>=5],
  ['thief','Sticky fingers','Catch 10 robbers',s=>s.stats.thieves>=10],['sold','Standing army','Keep 50 soldiers',s=>armySize(s)>=50],['riders','Thunder on the road','Keep 10 riders',s=>ridersN(s)>=10],['banner','A banner of their own','Raise a knight banneret',s=>s.army.n.banner>=1],['siege','Unbroken','Drive off 10 attacks',s=>s.stats.raids>=10],
  ['fav','Good neighbour','Finish 10 villager favours',s=>s.stats.favours>=10],['trade','Man of the road','Trade with 5 caravans',s=>s.stats.trades>=5],
  ['walls','Belt of stone','Build 40 lengths of wall',s=>countB(s,'wall')>=40],['max','Master builder','Raise any building to level 5',s=>s.b.some(b=>b.l>=5)],
  ['keep','King of the hill','Raise a stone keep',s=>s.castle.stage>=2],['castle','Sticks and stones to castles and thrones','Complete the royal castle',s=>s.castle.stage>=5]
];
const NAMES_M='Alfred,Edwin,Godwin,Hugh,Walter,Ralph,Simon,Piers,Adam,Gilbert,Roger,Osbert,Wat,Robin,Thomas,Giles,Humphrey,Baldwin,Cuthbert,Ned'.split(',');
const NAMES_F='Matilda,Edith,Maud,Alys,Joan,Cecily,Beatrice,Rohese,Isabel,Emma,Godiva,Hild,Avice,Margery,Sibyl,Agatha,Constance,Mabel,Petronilla,Wynn'.split(',');
const NAMES_S='Cooper,Fletcher,Attwood,Reed,Hayward,Tanner,Fuller,Wainwright,Shepherd,Brook,Carter,Turner,Webb,Hill,Fisher,Marsh,Ashdown,Barrow,Tyler,Sawyer'.split(',');
