/* ===== GAME DATA: goods, buildings, ranks, upgrades, characters, quests ===== */
const GOODS = {
  wood:{n:'Wood',p:2}, stone:{n:'Stone',p:3}, berries:{n:'Berries',p:2}, veg:{n:'Vegetables',p:3},
  fish:{n:'Fish',p:5}, wheat:{n:'Wheat',p:3}, flour:{n:'Flour',p:7}, barley:{n:'Barley',p:4},
  apples:{n:'Apples',p:6}, wool:{n:'Wool',p:7}, meat:{n:'Meat',p:10}, honey:{n:'Honey',p:14},
  herbs:{n:'Herbs',p:8}, timber:{n:'Timber',p:9}, ashlar:{n:'Cut stone',p:14}, iron:{n:'Iron',p:16},
  cloth:{n:'Cloth',p:24}, silver:{n:'Silver',p:70}
};
const LV = [1,1.8,3.1,5.2,8.5];          // output multiplier per building level
const WLV = [1,1.35,1.8,2.4,3.1];         // worker multiplier per level

/* cat: home, farm, craft, shop, civic, decor. s = footprint in cells (3 m each) */
const BLD = {
  hut:{n:'Dwelling',cat:'home',s:[2,2],rank:1,c:{wood:12},time:5,cap:[3,6,12,22,38],
    d:'Begins as a lean-to of sticks and rises, level by level, to a stone townhouse.',
    lvNames:['Stick shelter','Wattle hut','Thatched cottage','Timber-framed house','Stone townhouse'],lvRank:[1,2,3,5,6]},
  forager:{n:"Forager's camp",cat:'farm',s:[2,2],rank:1,c:{wood:8},time:4,w:1,out:{berries:9},d:'Baskets of berries from the hedgerow. The first thing you will sell.'},
  wood:{n:"Woodcutter",cat:'farm',s:[2,2],rank:1,c:{wood:10,coin:10},time:5,w:1,out:{wood:11},d:'Fells and splits. Everything begins with wood.'},
  veg:{n:'Kitchen garden',cat:'farm',s:[3,2],rank:1,c:{wood:14,coin:20},time:6,w:1,out:{veg:9},d:'Cabbages, leeks and onions in tidy rows.'},
  stall:{n:'Roadside stall',cat:'shop',s:[2,2],rank:1,c:{wood:16},time:5,w:1,sells:['fish','apples','honey','veg','berries'],dem:.62,sc:9,d:'Sells raw food to whoever passes. Travellers on the King\'s road will stop.'},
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
  watch:{n:'Watchtower',cat:'civic',s:[1,1],rank:4,c:{timber:40,stone:90,coin:2600},time:24,w:2,safe:140,def:12,d:'Guards patrol from here. Keeps bandits honest.'},
  tourney:{n:'Tourney ground',cat:'civic',s:[6,3],rank:4,c:{timber:120,wood:300,coin:9000},time:50,beauty:14,max:1,d:'Lists, pavilions and pride. Enter the joust yourself.'},

  mine:{n:'Iron mine',cat:'farm',s:[3,3],rank:5,c:{timber:120,stone:200,coin:14000},time:40,w:4,out:{iron:6},d:'Bloom iron dug and smelted on the spot.'},
  mason:{n:"Mason's yard",cat:'craft',s:[3,3],rank:5,c:{timber:90,stone:250,coin:12000},time:36,w:3,in:{stone:12},out:{ashlar:6},d:'Squares rough stone into blocks fit for walls and castles.'},
  smithy:{n:'Blacksmith',cat:'shop',s:[3,2],rank:5,c:{timber:100,stone:220,coin:20000},time:40,w:3,use:{iron:1,wood:1},price:128,dem:.17,sc:7,d:'Horseshoes, hinges and hammering at all hours.'},
  inn:{n:'Coaching inn',cat:'shop',s:[3,3],rank:5,c:{timber:160,stone:200,coin:26000},time:48,w:4,use:{meat:1,barley:1,veg:1},price:112,dem:.22,sc:9,food:1,ale:1,d:'Stew, beds and rumours. Travellers love it.'},
  wall:{n:'Town wall',cat:'civic',s:[1,1],rank:5,c:{stone:12,coin:180},time:3,safe:6,def:1,flat:1,line:1,d:'Drag to raise a run of wall. Joins to its neighbours.'},
  gate:{n:'Gatehouse',cat:'civic',s:[1,1],rank:5,c:{stone:120,timber:30,coin:4000},time:20,safe:40,def:8,pass:1,d:'Set it across a road between walls. Folk pass beneath.'},

  armour:{n:'Armourer',cat:'shop',s:[3,2],rank:6,c:{ashlar:160,timber:180,iron:60,coin:95000},time:60,w:4,use:{iron:2,cloth:1},price:470,dem:.075,sc:4,d:'Plate, mail and the occasional commission for a horse.'},
  script:{n:'Scriptorium',cat:'shop',s:[3,2],rank:6,c:{ashlar:180,timber:160,coin:110000},time:60,w:3,use:{herbs:2,wool:1},price:390,dem:.08,sc:4,d:'Illuminated books. The snails fighting knights are free.'},
  guild:{n:'Guildhall',cat:'civic',s:[4,3],rank:6,c:{ashlar:320,timber:300,iron:80,coin:180000},time:110,w:4,beauty:16,max:1,shopMul:.15,d:'Every shop in town charges 15% more, and gets it.'},
  fountain:{n:'Conduit fountain',cat:'civic',s:[2,2],rank:6,c:{ashlar:90,coin:60000},time:40,water:700,beauty:14,d:'Piped spring water for a proper town.'},

  silver:{n:'Silver mine',cat:'farm',s:[3,3],rank:7,c:{ashlar:260,timber:350,iron:160,coin:420000},time:90,w:6,out:{silver:3.4},d:'Deep, wet and extremely profitable.'},
  goldsm:{n:'Silversmith',cat:'shop',s:[2,2],rank:7,c:{ashlar:260,timber:220,iron:90,coin:560000},time:80,w:4,use:{silver:1},price:1350,dem:.045,sc:3.4,d:'Chalices, rings and brooches for bishops and barons.'},
  cath:{n:'Cathedral',cat:'civic',s:[7,4],rank:7,c:{ashlar:1100,timber:800,iron:260,coin:1500000},time:300,w:6,faith:4000,beauty:60,max:1,shopMul:.2,d:'Twin towers, a rose window and pilgrims from every shire.'},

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
  {n:'Camp',t:'Squatter',r:20,trav:7},
  {n:'Hamlet',t:'Freeholder',r:29,trav:11,pop:12,ren:8,c:{coin:150,wood:80},need:{stall:1,well:1},txt:'Smoke rises from more than one hearth. Folk have begun to call this place home.'},
  {n:'Village',t:'Reeve',r:38,trav:18,pop:40,ren:45,c:{coin:1600,wood:220,stone:160},need:{mill:1,bakery:1,shrine:1},txt:'You have a mill, a shrine and a village idiot. The Shire takes notice.'},
  {n:'Market village',t:'Bailiff',r:46,trav:32,pop:95,ren:130,c:{coin:11000,timber:150,stone:320},need:{market:1,church:1,butcher:1},txt:'A royal charter grants you a weekly market. Merchants turn their carts toward you.'},
  {n:'Town',t:'Lord of the Manor',r:53,trav:55,pop:200,ren:300,c:{coin:62000,timber:380,cloth:120},need:{tailor:1,watch:2},castle:1,txt:'Timber towers, tradesmen and taxes. You are a town, and you are its lord.'},
  {n:'Walled town',t:'Baron',r:60,trav:90,pop:380,ren:560,c:{coin:330000,ashlar:450,iron:200},need:{smithy:1,inn:1,gate:1},castle:2,txt:'Stone walls stand where a stick fence once leaned. The Barons send gifts, and spies.'},
  {n:'City',t:'Earl',r:66,trav:150,pop:700,ren:900,c:{coin:1500000,ashlar:900,iron:500,cloth:500},need:{guild:1,armour:1,script:1},castle:3,txt:'The guilds march behind their banners. London asks after your health.'},
  {n:'Royal seat',t:'Duke',r:74,trav:240,pop:1050,ren:1350,c:{coin:3400000,ashlar:1500,silver:220,cloth:700},need:{cath:1,goldsm:1},castle:4,txt:'The King has chosen where his court will winter. He has chosen you.'}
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
  {id:'crown',n:'Royal warrant',ren:260,c:14000000,rank:8,d:'All shop prices up 25%.',f:{price:.25}}
];

/* Look: g 0 man 1 woman; hat 0 none 1 hood 2 straw 3 coif 4 helm 5 crown 6 jester */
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
  {id:'k1',who:'king',rank:8,n:'From sticks to castles',t:'We are Edmund, by grace of God, and We are cold. Finish Our castle, and this valley shall be remembered for a thousand years.',g:{castle:5},r:{coin:9000000,ren:300,flag:'won'},e:'Kneel. No, quickly, the floor is also cold. Rise, Duke of this fair city. It began with a stick, and look at it now.'}
];

const ACH = [
  ['first','First penny','Sell something to a stranger',s=>s.stats.sold>=1],['c1k','A full purse','Earn 1,000 coin',s=>s.stats.earned>=1e3],
  ['c100k','Strongbox','Earn 100,000 coin',s=>s.stats.earned>=1e5],['c10m','Richer than the Abbot','Earn 10 million coin',s=>s.stats.earned>=1e7],
  ['p50','Neighbours','Reach 50 villagers',s=>s.pop>=50],['p250','Standing room only','Reach 250 villagers',s=>s.pop>=250],['p1000','A thousand souls','Reach 1,000 villagers',s=>s.pop>=1000],
  ['trees','Timber!','Fell 50 trees by hand',s=>s.stats.chop>=50],['happy','Merrie England','Reach 90 happiness',s=>s.happy>=90],
  ['decor','A pretty place','Reach 60 beauty',s=>s.beauty>=60],['fires','Bucket brigade','Put out 3 fires',s=>s.stats.fires>=3],
  ['raid','Not today','Drive off a raid',s=>s.stats.raids>=1],['joust','Unhorsed','Win 5 jousts',s=>s.stats.joust>=5],['dice','Haunted dice','Win 5 throws against Hob',s=>s.stats.dice>=5],
  ['fav','Good neighbour','Finish 10 villager favours',s=>s.stats.favours>=10],['trade','Man of the road','Trade with 5 caravans',s=>s.stats.trades>=5],
  ['walls','Belt of stone','Build 40 lengths of wall',s=>countB(s,'wall')>=40],['max','Master builder','Raise any building to level 5',s=>s.b.some(b=>b.l>=5)],
  ['keep','King of the hill','Raise a stone keep',s=>s.castle.stage>=2],['castle','Sticks and stones to castles and thrones','Complete the royal castle',s=>s.castle.stage>=5]
];
const NAMES_M='Alfred,Edwin,Godwin,Hugh,Walter,Ralph,Simon,Piers,Adam,Gilbert,Roger,Osbert,Wat,Robin,Thomas,Giles,Humphrey,Baldwin,Cuthbert,Ned'.split(',');
const NAMES_F='Matilda,Edith,Maud,Alys,Joan,Cecily,Beatrice,Rohese,Isabel,Emma,Godiva,Hild,Avice,Margery,Sibyl,Agatha,Constance,Mabel,Petronilla,Wynn'.split(',');
const NAMES_S='Cooper,Fletcher,Attwood,Reed,Hayward,Tanner,Fuller,Wainwright,Shepherd,Brook,Carter,Turner,Webb,Hill,Fisher,Marsh,Ashdown,Barrow,Tyler,Sawyer'.split(',');
