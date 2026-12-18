/* The voice of Grow Mode: short, kind messages that are put together from pieces, so a tap
   almost never says the same thing twice. window.keVoice.say(kind, {land, water, night}).
   Messages are plain text and are only ever shown, never sent anywhere. */
(function () {
  var rand = function (n) { return Math.floor(Math.random() * n); };
  var band = function (t, low, mid, high) { return t < 0.25 ? low : t < 0.6 ? mid : high; };

  var TAIL = [
    'Keep going. Nature notices.', 'Every single one counts.', 'Small acts add up.', 'Thank you, volunteer.', 'Patience grows forests.',
    'Care once is good. Care always is better.', 'The Earth says thanks.', 'Well done!', 'More hands, more green.', 'This is how things come back.',
    'Kindness grows things.', 'Keep tending it.', 'One step at a time.', 'You are doing great.', 'It all starts like this.', 'Nature never forgets a helper.'
  ];

  var PLANT = {
    event: [
      'A volunteer pats a sapling into the soil.', 'Another seedling is in the ground.', 'A tiny tree takes its first breath.', 'A native sapling has just been planted.',
      'Fresh soil, fresh start: a new tree is in.', 'A young tree wriggles its roots in.', 'One more seed finds a home.', 'A sapling is tucked in with care.',
      'Hands in the dirt, and a new tree begins.', 'A volunteer waters a newly planted sapling.', 'A little green shoot leans toward the light.', 'The spade rings out, and a tree is planted.',
      'A seedling gets its very first drink.', 'A planter whispers good luck to a sapling.', 'Roots reach down into the earth.', 'Another tree joins the forest.',
      'A volunteer props up a sapling with a stick.', 'A new tree stands where a stump once was.'
    ],
    low: [
      'The land is bare, but hope is green.', 'It is a small start, and every forest has one.', 'The soil is thirsty, but it is listening.', 'Dust settles a little, and the air feels softer.',
      'Bare hills are slowly remembering trees.', 'The ground is hard, and the roots are patient.', 'Not much shade yet, but it is coming.', 'The wind carries less dust than before.',
      'The land has been hurt, and it is healing slowly.', 'Hope looks small here, and it is growing.', 'Ants are already exploring the new roots.', 'Even the dry earth seems to relax.'
    ],
    mid: [
      'Grass is knitting the soil together.', 'Shade is spreading under the young trees.', 'Bees are visiting the new blossoms.', 'The hillside is turning greener.',
      'Birds are checking out the new branches.', 'The soil smells rich and rainy.', 'Leaves rustle in a friendlier wind.', 'More green joins in every day.',
      'The roots are holding the hillside together.', 'Insects hum in the growing grass.', 'A cool patch of shade has appeared.', 'The air tastes a little fresher.'
    ],
    high: [
      'The forest hums with life.', 'Leaves whisper above as the canopy closes.', 'Moss and ferns spread underfoot.', 'Sunlight dapples a thriving forest.',
      'The woods feel like they were never gone.', 'Deep green, cool air and busy wings.', 'Every branch is somebody\'s home.', 'The forest is breathing easy.',
      'A proper forest is growing here.', 'Fallen leaves are making fresh soil.', 'Birdsong spills out of the canopy.', 'The oldest trees would be proud.'
    ]
  };

  var CLEAN = {
    event: [
      'A volunteer fishes a bottle out of the water.', 'One plastic bag fewer in the river.', 'A can is lifted from the shallows.', 'A net scoops up a tangle of litter.',
      'An old tyre is hauled out of the mud.', 'A volunteer wades in and clears the rubbish.', 'Litter is bagged and carried away.', 'Another piece of plastic is out of the water.',
      'The river loses one more piece of trash.', 'A cleaner stretch of water appears.', 'Gloves on, rubbish out.', 'A wrapper stops drifting downstream.',
      'A bottle is rescued before it reaches the sea.', 'The water ripples as a net comes up full.', 'A volunteer sorts the litter for recycling.', 'Muddy plastic is pulled from the reeds.',
      'Someone tidies the riverbank.', 'A drifting bag is caught at last.'
    ],
    low: [
      'The water is murky, but it is listening.', 'The river is still dark, but it can breathe again.', 'Slow and slick, it is starting to clear.', 'Not clean yet, but cleaner than before.',
      'A thin shine returns to the surface.', 'The current carries a little less dirt.', 'The river has not forgotten how to run clear.', 'Even a murky river can heal.',
      'Mud settles and light slips through.', 'It will take patience, and it is worth it.', 'The smell of the river is already softer.', 'The banks are starting to breathe.'
    ],
    mid: [
      'Little fish flicker in the clearer water.', 'Reeds are growing back along the bank.', 'Sunlight reaches the riverbed again.', 'The water sparkles in patches.',
      'Frogs are sizing up the clean shallows.', 'Dragonflies skim the brightening surface.', 'The current runs clearer now.', 'Pebbles shine on the riverbed.',
      'The ripples are clear enough to count.', 'The river is finding its voice.', 'Tadpoles wiggle through the shallows.', 'Bank grass leans in to drink.'
    ],
    high: [
      'The river runs clear and cold.', 'Fish glide through shining water.', 'The water mirrors the sky.', 'Life is thick along the riverbanks.',
      'Every pebble shows on the bed.', 'Otters would love this water.', 'It sparkles like it did long ago.', 'The river sings over the stones.',
      'Kingfishers flash above bright water.', 'The whole valley drinks clean water.', 'Water lilies float on a calm surface.', 'A river, alive again.'
    ]
  };

  // (event, reaction) pairs for everything else; each has its own ending too
  function pairs(event, react, tail) { return { event: event, react: react, tail: tail || TAIL }; }
  var SET = {
    stopLand: pairs(
      ['Volunteers form a line in front of the bulldozers.', 'Signs go up, and the engines fall quiet.', 'A peaceful wall of volunteers blocks the machines.', 'The drivers switch off their engines.',
       'Friends link arms in front of the diggers.', 'The machines cannot move: the volunteers are standing firm.', 'Placards rise in front of the bulldozer.', 'The blade stops as people stand in its path.',
       'A calm, brave line of volunteers holds the ground.', 'Bulldozers idle while the volunteers hold their signs.', 'The log truck waits, and nobody is loading it.'],
      ['The trees behind them are safe, for now.', 'Birds watch from the branches, hopeful.', 'No more digging today.', 'The hillside breathes out.', 'The soil is left in peace.',
       'The dust finally settles.', 'Even the squirrels look relieved.', 'It takes courage to stand still like this.', 'Peaceful, steady and strong.', 'Roots hold tight beneath their feet.'],
      ['Keep planting while they hold the line.', 'Together, we are louder than engines.', 'Standing up is also a way of caring.', 'Stay peaceful, stay kind.'].concat(TAIL)),
    stopSand: pairs(
      ['Volunteers stand on the bank in front of the dredger.', 'The sand pump falls silent.', 'A line of signs rises beside the river.', 'The sand trucks cannot get through.',
       'Volunteers block the bank road.', 'The dredger stops pumping sand.', 'Friends stand shoulder to shoulder on the riverbank.', 'The riverbed gets a moment of peace.'],
      ['The riverbed can rest.', 'Fish return to quieter water.', 'The banks hold firm again.', 'The river keeps its sand, and its shape.', 'Turtles can nest safely.',
       'The water starts to clear.', 'Sand is what holds a river together.', 'The current settles down.'],
      ['Keep cleaning while they hold the bank.', 'Rivers need their sand.', 'Stay calm, stay kind.', 'Report it, and never take risks.'].concat(TAIL)),
    patrol: pairs(
      ['Rangers and volunteers take up position at the forest edge.', 'Camera traps blink on among the trees.', 'A patrol sets out along the forest path.', 'Volunteers keep watch with binoculars.',
       'A neighbourhood watch for wildlife begins.', 'Signs go up along the trail: this forest is watched.', 'Quiet footsteps: the patrol is out.', 'Lanterns glow along the forest edge.'],
      ['Poachers think twice and turn away.', 'The animals move more freely.', 'The forest feels safer.', 'Every footprint is being watched over.', 'The wildlife can graze in peace.',
       'The birds sing a little louder.', 'Someone is looking out for them.', 'No hiding place tonight.'],
      ['Patrols need to keep going. Press again to keep watch.', 'Watching is a gift to wildlife.', 'Stay safe, and stay together.', 'Keep the watch going.'].concat(TAIL)),
    scare: pairs(
      ['A poacher is spotted and runs off!', 'The poacher is spotted and flees into the trees.', 'The poacher drops the net and bolts.', 'Caught in the act! The poacher flees.',
       'The poacher spots the volunteers and runs.', 'A sneaky poacher is chased away.'],
      ['The animals are safe.', 'Wildlife watches from a distance, unharmed.', 'The forest breathes again.', 'That was close.', 'No animal was taken today.', 'The wildlife is calm again.'],
      ['Spot them early, tap fast.', 'Real people should only ever report, never confront.', 'Eyes open, volunteers.'].concat(TAIL)),
    poached: pairs(
      ['A poacher snuck in and took an animal.', 'Nobody was watching, and an animal has been taken.', 'Poachers struck while the forest was unguarded.', 'A net, a sack, and an animal is gone.'],
      ['Without a patrol, wildlife is in danger.', 'The forest is poorer for it.', 'Watching has to be constant.', 'It takes everyone to keep the animals safe.', 'The forest feels quieter.'],
      ['Press the patrol button to protect them.', 'Next time, spot them first.', 'Keep a watch going.']),
    cheer: pairs(
      ['The machines are gone!', 'The bulldozers rumble away.', 'The trucks drive off empty.', 'The engines fade into the distance.', 'The machines leave, and the volunteers cheer.'],
      ['The land is safe, for now.', 'Birds circle overhead.', 'The volunteers are cheering.', 'The soil can heal at last.', 'The hillside is quiet again.', 'Standing together worked.'],
      ['Keep caring, or they could come back.', 'Peace is something we have to keep.', 'Stay watchful.']),
    cheerSand: pairs(
      ['The dredger drifts away.', 'The sand trucks leave the bank.', 'The sand mining stops.', 'The pump is gone from the river.'],
      ['The riverbed can heal.', 'The banks are quiet again.', 'Fish are returning to the calm.', 'The volunteers cheer.', 'The river keeps its sand.'],
      ['Keep watching the river.', 'Stay watchful.', 'Rivers need us always.']),
    decayLand: pairs(
      ['Without care, the land is slowly drying out.', 'Weeds and dust creep back.', 'The saplings are growing thirsty.', 'Some of the trees are fading.', 'The grass is thinning out.',
       'The soil is getting hard again.', 'Leaves are curling in the heat.', 'The green is slipping away.'],
      ['Nature needs constant care.', 'Planting once is never enough.', 'It takes all of us, always.', 'Keep helping, and the green will return.', 'The forest cannot look after itself alone.',
       'Little by little, it is slipping.'],
      ['Plant another tree.', 'Do not stop now.', 'Your care matters.', 'A forest is never finished.']),
    decayWater: pairs(
      ['Litter is drifting back into the river.', 'The water is getting muddy again.', 'A slick is spreading across the surface.', 'Plastic is piling up on the bank.',
       'The river is clouding over.', 'The current is carrying rubbish down again.', 'The shine is fading from the water.', 'The fish are finding it harder to breathe.'],
      ['A river needs constant care.', 'Clean once, and it needs cleaning again.', 'The river cannot clean itself alone.', 'Little by little, it is sliding back.', 'Keep going and it will clear.',
       'Everything upstream ends up downstream.'],
      ['Clean the river again.', 'Do not stop now.', 'Your care matters.', 'A river is never finished.']),
    walkoff: pairs(
      ['The workers put their tools down.', 'The crews switch off their machines and walk away.', 'The workers look at the signs, shrug, and pack up.', 'The crews leave, and the engines go quiet.',
       'The workers lower their axes and head home.', 'The crew boss waves everyone off the site.', 'The workers turn around and leave.', 'The loggers and diggers pack up for now.'],
      ['The peaceful protest worked, for now.', 'The land can rest.', 'The animals can breathe.', 'The river is quiet.', 'It only lasts as long as people keep standing.', 'The calm will not last unless we keep watch.'],
      ['Keep the protest going to keep them away.', 'Press the button again to keep them out.', 'Stay peaceful, stay together.'].concat(TAIL)),
    return: pairs(
      ['The protest is over, and the crews are coming back.', 'With nobody standing in the way, the workers return.', 'The machines rumble back to life.', 'The crews are back on site.', 'The workers return the moment the volunteers go home.',
       'The engines start up again.'],
      ['The land and the river are still hurt, so they come back.', 'They only stay away while people stand up.', 'Standing up has to be constant.', 'A place that is not healthy is not safe.', 'Until the land and water recover, they will keep coming back.'],
      ['Stand up again to send them away.', 'Plant, clean and protest, and they stay gone.', 'Healthy places are safe places.'].concat(TAIL)),
    lost: pairs(
      ['Some of the animals have moved on.', 'The forest is quieter than before.', 'A few of the neighbours have left.', 'Some of the wildlife have gone.', 'The fish are thinning out.',
       'The birds are not coming as often.', 'Some of the shy visitors are not coming back.'],
      ['Nature needs constant care.', 'They leave when the land and water are not cared for.', 'They only stay in a healthy place.', 'They will return when we do.', 'Wildlife reacts to our care.'],
      ['Keep planting and cleaning.', 'Bring them back.', 'It is never too late.'])
  };

  var recent = {};
  function fresh(key, list) {
    var seen = recent[key] || (recent[key] = []);
    var item = list[rand(list.length)], tries = 0;
    while (seen.indexOf(item) >= 0 && tries++ < 12) item = list[rand(list.length)];
    seen.push(item);
    if (seen.length > Math.min(8, Math.floor(list.length / 2))) seen.shift();
    return item;
  }

  function say(kind, st) {
    st = st || {};
    var d = kind === 'plant' ? PLANT : kind === 'clean' ? CLEAN : null;
    if (d) {
      var t = kind === 'plant' ? st.land : st.water, level = band(t || 0, 'low', 'mid', 'high');
      var out = fresh(kind + 'e', d.event) + ' ' + fresh(kind + level, d[level]);
      return Math.random() < 0.7 ? out + ' ' + fresh(kind + 't', TAIL) : out;
    }
    var s = SET[kind];
    if (!s) return '';
    return fresh(kind + 'e', s.event) + ' ' + fresh(kind + 'r', s.react) + (Math.random() < 0.6 ? ' ' + fresh(kind + 't', s.tail) : '');
  }

  // how many different messages a kind can make (the pieces multiply)
  function size(kind) {
    var d = kind === 'plant' ? PLANT : kind === 'clean' ? CLEAN : null;
    if (d) return d.event.length * (d.low.length + d.mid.length + d.high.length) / 3 * (TAIL.length + 1);
    var s = SET[kind];
    return s ? s.event.length * s.react.length * (s.tail.length + 1) : 0;
  }

  window.keVoice = { say: say, size: size, kinds: ['plant', 'clean'].concat(Object.keys(SET)) };
})();
