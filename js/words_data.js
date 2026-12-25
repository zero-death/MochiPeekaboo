/**
 * Peekaboo Mochi: Open Island! (V3 Handcrafted Landmarks & Situational Story Events)
 *  - 6 Handcrafted Landmark Zones (zero copy-paste tree spam!)
 *  - 25 Core Treasures (including Umbrella ☂️!) + 12 Cooking Recipes
 *  - Rich Situational Random Events (Rainstorm -> Find Umbrella/Shelter, Rainbow Gift,
 *    Hot Sun -> Find Ice Cream/Shade, Windy Hat Chase, Lost Puppy Rescue, Picnic Cook, Bedtime!)
 */
window.MOCHI_DATA = {
  biomes: [
    { id: "village", title: "Cozy Village",    icon: "🏡", color: "#FB7185", cx: 1900, cy: 1550, voiceId: "ow_zone_village", voiceText: "Cozy Village!" },
    { id: "orchard", title: "Berry Café Farm", icon: "🍎", color: "#FF8A5B", cx: 880,  cy: 1650, voiceId: "ow_zone_orchard", voiceText: "Yummy Orchard!" },
    { id: "forest",  title: "Treehouse Woods", icon: "🌲", color: "#22C55E", cx: 1850, cy: 760,  voiceId: "ow_zone_forest",  voiceText: "Peekaboo Woods!" },
    { id: "snow",    title: "Igloo Snow Hill", icon: "❄️", color: "#38BDF8", cx: 2920, cy: 780,  voiceId: "ow_zone_snow",    voiceText: "Brrr! Snowy Peak!" },
    { id: "music",   title: "Music Stage",     icon: "🎵", color: "#A78BFA", cx: 2960, cy: 1660, voiceId: "ow_zone_music",   voiceText: "Music Canyon!" },
    { id: "beach",   title: "Lighthouse Pier", icon: "🏖️", color: "#F59E0B", cx: 1900, cy: 2420, voiceId: "ow_zone_beach",   voiceText: "Sunny Beach!" }
  ],

  mysteryThemes: [
    { id: "tropical", title: "Banana Atoll",     icon: "🏝️", ground: "#8CE676", sand: "#FFE599", water: "#2EC4E6", trees: ["banana", "apple", "lemon"] },
    { id: "frosty",   title: "Ice Cream Isle",   icon: "🍨", ground: "#E6F6FF", sand: "#CBEAFE", water: "#3B9EE8", trees: ["icecream", "milk", "cookie"] },
    { id: "candy",    title: "Sweet Cake Isle",  icon: "🍰", ground: "#FFD9EC", sand: "#FFF0C8", water: "#58CCED", trees: ["cake", "cookie", "icecream"] },
    { id: "mushroom", title: "Boing Woods Isle", icon: "🍄", ground: "#6FD672", sand: "#F7DDA4", water: "#31B2D6", trees: ["apple", "lemon", "banana"] },
    { id: "royal",    title: "Golden Star Isle", icon: "👑", ground: "#FDE68A", sand: "#FFF4C2", water: "#38BDF8", trees: ["lemon", "apple", "cake"] }
  ],

  rooms: [
    { id: "kitchen", title: "Yummy Food",   icon: "🍎", themeColor: "#FF8A5B", bgAccent: "#FFF1E6", category: "food",   introVoice: { id: "room_kitchen", text: "Yummy Kitchen! Let's play peekaboo!" } },
    { id: "bedroom", title: "Cute Outfits", icon: "🎩", themeColor: "#8B7EFF", bgAccent: "#F2EFFF", category: "outfit", introVoice: { id: "room_bedroom", text: "Cozy Bedroom! Let's play peekaboo!" } },
    { id: "garden",  title: "Toys & Pals",  icon: "🦆", themeColor: "#38B000", bgAccent: "#ECFDF5", category: "toy",    introVoice: { id: "room_garden",  text: "Sunny Garden! Let's play peekaboo!" } }
  ],

  items: [
    // ==================== 1. FOODS (8) ====================
    { id: "apple",    room: "kitchen", type: "food", emoji: "🍎", word: "Apple",     color: "#FF4D6D", askText: "Where is... Apple?",     wordText: "Apple!",     reactText: "Yummy apple!",          reaction: "yummy_crunch" },
    { id: "banana",   room: "kitchen", type: "food", emoji: "🍌", word: "Banana",    color: "#FFD166", askText: "Where is... Banana?",    wordText: "Banana!",    reactText: "Yummy banana!",         reaction: "yummy_munch" },
    { id: "milk",     room: "kitchen", type: "food", emoji: "🥛", word: "Milk",      color: "#60A5FA", askText: "Where is... Milk?",      wordText: "Milk!",      reactText: "Good milk!",            reaction: "milk_mustache" },
    { id: "fish",     room: "kitchen", type: "food", emoji: "🐟", word: "Fish",      color: "#38BDF8", askText: "Where is... Fish?",      wordText: "Fish!",      reactText: "Wow! Yummy fish!",      reaction: "star_love" },
    { id: "cake",     room: "kitchen", type: "food", emoji: "🍰", word: "Cake",      color: "#F472B6", askText: "Where is... Cake?",      wordText: "Cake!",      reactText: "Sweet cake!",           reaction: "cake_cream" },
    { id: "lemon",    room: "kitchen", type: "food", emoji: "🍋", word: "Lemon",     color: "#FACC15", askText: "Where is... Lemon?",     wordText: "Lemon!",     reactText: "Ooh! Sour lemon!",      reaction: "sour_pucker" },
    { id: "cookie",   room: "kitchen", type: "food", emoji: "🍪", word: "Cookie",    color: "#D97706", askText: "Where is... Cookie?",    wordText: "Cookie!",    reactText: "Crunchy cookie!",       reaction: "yummy_crunch" },
    { id: "icecream", room: "kitchen", type: "food", emoji: "🍦", word: "Ice cream", color: "#A78BFA", askText: "Where is... Ice cream?", wordText: "Ice cream!", reactText: "Brrr! Cold ice cream!", reaction: "cold_freeze" },

    // ==================== 2. SKILL OUTFITS & GEAR (9 incl. Umbrella!) ====================
    { id: "umbrella", room: "bedroom", type: "outfit", slot: "hand", emoji: "☂️", word: "Umbrella", color: "#FB7185", skill: "Blocks rain!",    askText: "Where is... Umbrella?", wordText: "Umbrella!", reactText: "Cozy umbrella!", reaction: "pose_happy" },
    { id: "hat",      room: "bedroom", type: "outfit", slot: "head", emoji: "👒", word: "Hat",      color: "#FBBF24", skill: "Blocks hot sun!", askText: "Where is... Hat?",      wordText: "Hat!",      reactText: "Cute hat!",      reaction: "pose_happy" },
    { id: "crown",    room: "bedroom", type: "outfit", slot: "head", emoji: "👑", word: "Crown",    color: "#F59E0B", skill: "Bonus stars!",    askText: "Where is... Crown?",    wordText: "Crown!",    reactText: "Shiny crown!",   reaction: "pose_royal" },
    { id: "flower",   room: "bedroom", type: "outfit", slot: "ear",  emoji: "🌸", word: "Flower",   color: "#FB7185", skill: "Pretty bloom!",   askText: "Where is... Flower?",   wordText: "Flower!",   reactText: "Pretty flower!", reaction: "pose_happy" },
    { id: "glasses",  room: "bedroom", type: "outfit", slot: "eyes", emoji: "🕶️", word: "Glasses",  color: "#3B82F6", skill: "Night glow!",     askText: "Where is... Glasses?",  wordText: "Glasses!",  reactText: "Cool glasses!",  reaction: "pose_cool" },
    { id: "scarf",    room: "bedroom", type: "outfit", slot: "neck", emoji: "🧣", word: "Scarf",    color: "#EF4444", skill: "Snow warm!",      askText: "Where is... Scarf?",    wordText: "Scarf!",    reactText: "Warm scarf!",    reaction: "pose_happy" },
    { id: "bowtie",   room: "bedroom", type: "outfit", slot: "neck", emoji: "🎀", word: "Bowtie",   color: "#EC4899", skill: "Party style!",    askText: "Where is... Bowtie?",   wordText: "Bowtie!",   reactText: "Nice bowtie!",   reaction: "pose_royal" },
    { id: "cape",     room: "bedroom", type: "outfit", slot: "back", emoji: "🦸", word: "Cape",     color: "#E11D48", skill: "Super speed!",    askText: "Where is... Cape?",     wordText: "Cape!",     reactText: "Super cape!",    reaction: "pose_super" },
    { id: "boots",    room: "bedroom", type: "outfit", slot: "feet", emoji: "🥾", word: "Boots",    color: "#EAB308", skill: "Puddle splash!",  askText: "Where is... Boots?",    wordText: "Boots!",    reactText: "Cute boots!",    reaction: "pose_jump" },

    // ==================== 3. TOYS & ANIMAL PALS (8) ====================
    { id: "duck",   room: "garden", type: "toy", isPal: true,  emoji: "🦆", word: "Duck",   color: "#FACC15", askText: "Where is... Duck?",   wordText: "Duck!",   reactText: "Quack quack! Duck!",  reaction: "play_waddle", sfxType: "quack" },
    { id: "frog",   room: "garden", type: "toy", isPal: true,  emoji: "🐸", word: "Frog",   color: "#22C55E", askText: "Where is... Frog?",   wordText: "Frog!",   reactText: "Ribbit! Frog!",       reaction: "play_hop",    sfxType: "boing" },
    { id: "dog",    room: "garden", type: "toy", isPal: true,  emoji: "🐶", word: "Dog",    color: "#F97316", askText: "Where is... Dog?",    wordText: "Dog!",    reactText: "Woof! Cute dog!",     reaction: "play_nuzzle", sfxType: "bark" },
    { id: "bird",   room: "garden", type: "toy", isPal: true,  emoji: "🐦", word: "Bird",   color: "#38BDF8", askText: "Where is... Bird?",   wordText: "Bird!",   reactText: "Tweet tweet! Bird!",  reaction: "play_perch",  sfxType: "tweet" },
    { id: "ball",   room: "garden", type: "toy", isPal: false, emoji: "⚽", word: "Ball",   color: "#FB7185", askText: "Where is... Ball?",   wordText: "Ball!",   reactText: "Bounce! Ball!",       reaction: "play_bounce", sfxType: "boing" },
    { id: "car",    room: "garden", type: "toy", isPal: false, emoji: "🚗", word: "Car",    color: "#EF4444", askText: "Where is... Car?",    wordText: "Car!",    reactText: "Vroom! Red car!",     reaction: "play_zoom",   sfxType: "beep" },
    { id: "guitar", room: "garden", type: "toy", isPal: false, emoji: "🎸", word: "Guitar", color: "#F59E0B", askText: "Where is... Guitar?", wordText: "Guitar!", reactText: "Music! Guitar!",      reaction: "play_guitar", sfxType: "guitar" },
    { id: "drum",   room: "garden", type: "toy", isPal: false, emoji: "🥁", word: "Drum",   color: "#6366F1", askText: "Where is... Drum?",   wordText: "Drum!",   reactText: "Boom boom! Drum!",    reaction: "play_drum",   sfxType: "drum" }
  ],

  recipes: [
    { id: "apple_smoothie", pair: ["apple", "milk"],      name: "Apple Smoothie",  emoji: "🥤",   voiceId: "ow_cook_smoothie", reaction: "milk_mustache" },
    { id: "banana_milk",    pair: ["banana", "milk"],     name: "Banana Shake",    emoji: "🍌🥛", voiceId: "ow_cook_smoothie", reaction: "milk_mustache" },
    { id: "sour_freeze",    pair: ["lemon", "icecream"],  name: "Sour Ice Pop",    emoji: "🍋🧊", voiceId: "ow_cook_sourpop",  reaction: "sour_pucker" },
    { id: "mega_sour",      pair: ["lemon", "lemon"],     name: "Mega Sour Bomb",  emoji: "😖🍋", voiceId: "ow_cook_sourpop",  reaction: "sour_pucker" },
    { id: "apple_pie",      pair: ["apple", "cookie"],    name: "Apple Pie",       emoji: "🥧",   voiceId: "ow_cook_pie",      reaction: "yummy_crunch" },
    { id: "berry_cake",     pair: ["apple", "cake"],      name: "Fruit Cake",      emoji: "🎂",   voiceId: "ow_cook_cake",     reaction: "cake_cream" },
    { id: "banana_split",   pair: ["banana", "icecream"], name: "Banana Split",    emoji: "🍨",   voiceId: "ow_cook_sundae",   reaction: "cold_freeze" },
    { id: "cookie_sundae",  pair: ["cookie", "icecream"], name: "Cookie Sundae",   emoji: "🍪🍦", voiceId: "ow_cook_sundae",   reaction: "cold_freeze" },
    { id: "fish_feast",     pair: ["fish", "lemon"],      name: "Lemon Fish",      emoji: "🐟🍋", voiceId: "ow_cook_fish",     reaction: "star_love" },
    { id: "cat_cookie",     pair: ["fish", "cookie"],     name: "Kitty Crunch",    emoji: "🐟🍪", voiceId: "ow_cook_fish",     reaction: "star_love" },
    { id: "ice_milk",       pair: ["milk", "icecream"],   name: "Frosty Shake",    emoji: "❄️🥤", voiceId: "ow_cook_sundae",   reaction: "cold_freeze" },
    { id: "lemon_cake",     pair: ["lemon", "cake"],      name: "Lemon Cake",      emoji: "🍋🍰", voiceId: "ow_cook_cake",     reaction: "cake_cream" }
  ],

  distractors: [
    { id: "sock",    word: "Sock",    emoji: "🧦", voiceId: "dist_sock",    text: "Ew! Stinky sock!",    mochiFace: "ew" },
    { id: "mouse",   word: "Mouse",   emoji: "🐭", voiceId: "dist_mouse",   text: "Shhh! Sleepy mouse!", mochiFace: "surprised" },
    { id: "bubbles", word: "Bubbles", emoji: "🫧", voiceId: "dist_bubbles", text: "Pop! Silly bubbles!", mochiFace: "giggle" }
  ],

  commonVoices: [
    { id: "hello",            text: "Hi! I'm Mochi! Let's play peekaboo!" },
    { id: "peekaboo",         text: "Peekaboo!" },
    { id: "try_again",        text: "Haha, no!" },
    { id: "round_win",        text: "Yay! Awesome job!" },
    { id: "tickle",           text: "Hehe! That tickles!" },
    { id: "toyhouse_welcome", text: "Welcome to my toyhouse!" },
    { id: "all_clean",        text: "All fresh!" },

    // Zone & Exploration Voices
    { id: "ow_zone_village",  text: "Cozy Village!" },
    { id: "ow_zone_orchard",  text: "Yummy Orchard!" },
    { id: "ow_zone_forest",   text: "Peekaboo Woods!" },
    { id: "ow_zone_snow",     text: "Brrr! Snowy Peak!" },
    { id: "ow_zone_music",    text: "Music Canyon!" },
    { id: "ow_zone_ruins",    text: "Starlight Ruins!" },
    { id: "ow_zone_beach",    text: "Sunny Beach!" },
    { id: "ow_lets_explore",  text: "Let's go explore!" },
    { id: "ow_sail_away",     text: "Let's sail! Mystery Island!" },
    { id: "ow_sail_home",     text: "Going home!" },
    { id: "ow_shake_tree",    text: "Shake, shake!" },
    { id: "ow_splash",        text: "Splash! Puddle fun!" },
    { id: "ow_need_boots",    text: "Wet puddle! Put on Boots!" },
    { id: "ow_rain_start",    text: "Rainy day! Look, puddles!" },
    { id: "ow_sun_start",     text: "Sunny day!" },
    { id: "ow_night_start",   text: "Starry night! Fireflies!" },
    { id: "ow_shooting_star", text: "Wow! Shooting star!" },
    { id: "ow_bubble_drop",   text: "Look! Floating bubbles!" },
    { id: "ow_paw_trail",     text: "Look! Secret footprints!" },
    { id: "ow_dig_treasure",  text: "Dig, dig! Treasure!" },
    { id: "ow_follow_me",     text: "Yay! Follow me!" },
    { id: "ow_hungry_pal",    text: "I'm hungry! Help please!" },
    { id: "ow_goal",          text: "Goal! Super kick!" },
    { id: "ow_boing",         text: "Boing! Big jump!" },
    { id: "ow_cook_smoothie", text: "Yummy smoothie!" },
    { id: "ow_cook_sourpop",  text: "Ooh! Super sour pop!" },
    { id: "ow_cook_pie",      text: "Crunchy yummy pie!" },
    { id: "ow_cook_cake",     text: "Sweet party cake!" },
    { id: "ow_cook_sundae",   text: "Brrr! Yummy sundae!" },
    { id: "ow_cook_fish",     text: "Purr! Kitty fish feast!" },
    { id: "ow_cook_surprise", text: "Wow! Yummy surprise!" },

    // NEW Situational Story & Weather Event Voices!
    { id: "ev_rain_alert",    text: "Uh-oh! Rain! Find an umbrella, or hide inside!" },
    { id: "ev_umbrella_safe", text: "Yay! My umbrella! Dry and cozy!" },
    { id: "ev_shelter_safe",  text: "Phew! Safe and dry under the roof!" },
    { id: "ev_rainbow_spawn", text: "Wow! A rainbow! Follow the rainbow!" },
    { id: "ev_rainbow_win",   text: "Yay! Rainbow treasure!" },
    { id: "ev_hot_alert",     text: "Phew! Hot sun! Find ice cream or shade!" },
    { id: "ev_hot_cool",      text: "Mmm! Cool and yummy!" },
    { id: "ev_wind_alert",    text: "Oh no! Windy! Catch the flying hat!" },
    { id: "ev_wind_catch",    text: "Got it! Cute hat!" },
    { id: "ev_lost_puppy",    text: "Listen! Puppy is lost! Let's find Dog!" },
    { id: "ev_puppy_home",    text: "Woof! Puppy is happy!" },
    { id: "ev_sleepy_night",  text: "Yawn! Sleepy night! Go to bed!" },
    { id: "ev_good_morning",  text: "Good morning! Sunny day!" },
    { id: "ev_cook_quest",    text: "Tummy hungry! Let's cook apple milk!" },
    { id: "ev_first_apple",   text: "Hi! Tap the apple tree to shake an apple!" },
    { id: "ev_feed_duck",     text: "Look! Hungry Duck wants apple!" },

    // V5 Sea Voyage Creature & Ocean Interactions
    { id: "sea_shark_boo",         text: "Whoa! Peekaboo shark! Haha, you scared me!" },
    { id: "sea_whale_under",       text: "Ooh! Big whale under my boat! Hold on!" },
    { id: "sea_whale_launch",      text: "Wheee! So high! Thank you, big whale!" },
    { id: "sea_dolphin_hi",        text: "Yay! Look at the jumping dolphin! Splash!" },
    { id: "sea_turtle_hi",         text: "Hi, little sea turtle! Swim, swim, swim!" },
    { id: "sea_pickup_bottle",     text: "Ooh! A message bottle! Lucky surprise!" },
    { id: "sea_pickup_starfish",   text: "Pretty starfish! Twinkle, twinkle!" },
    { id: "sea_pickup_shell",      text: "Shiny seashell! Listen to the ocean!" },
    { id: "sea_pickup_barrel",     text: "Surprise sea barrel! Treasure inside!" },
    { id: "sea_reef_boing",        text: "Boing! Bouncy bubble reef! Hehe!" },
    { id: "sea_whirlpool_spin",    text: "Wheee! Spinny bubbly whirlpool!" },

    // V5 Hot Spring & Mainland Landmark Interactions
    { id: "ig_hotspring_soak",     text: "Ahhh! Warm hot spring! So cozy and relaxing!" },
    { id: "ig_hotspring_splash",   text: "Splish! Warm bubbly water! Hehe!" },
    { id: "ow_duck_pond",          text: "Splish splash! Swimming in the duck pond! Quack quack!" },
    { id: "ow_treehouse",          text: "Peekaboo from the treehouse! I can see the whole island!" },
    { id: "ow_lighthouse",         text: "Whoa! Bright lighthouse beam! Hello, little boats!" },
    { id: "ow_doghouse_knock",     text: "Knock knock! Hi, puppy! Woof woof!" },
    { id: "ow_stream_splash",      text: "Splish splash! Cool stream water!" },
    { id: "ow_ice_skate",          text: "Wheee! Slippery ice! Look at me skate!" },
    { id: "ow_igloo_cozy",         text: "Brrr! So warm and cozy inside the igloo!" },
    { id: "ow_piano_melody",       text: "La la la! What a pretty piano song!" },

    // V5 Feature Island Interactions (Volcano, Candy, Glacier, Pirate)
    { id: "ig_crystal_mine",       text: "Sparkly crystal! So shiny!" },
    { id: "ig_totem_place",        text: "Click! One glowing crystal in the totem!" },
    { id: "ig_totem_win",          text: "Whoa! The volcano totem is glowing! Fireworks!" },
    { id: "ig_geyser_jump",        text: "Wheee! Hot geyser boost! Up, up, up!" },
    { id: "ig_boulder_boing",      text: "Boing! Silly bouncy volcano rock!" },
    { id: "ig_volcano_gold",       text: "Yay! Shiny golden ore!" },
    { id: "ig_strawberry_river",   text: "Mmmm! Yummy strawberry milkshake river! Slurp!" },
    { id: "ig_marshmallow_bounce", text: "Boing boing! Soft marshmallow trampoline!" },
    { id: "ig_pick_strawberry",    text: "Sweet red strawberry!" },
    { id: "ig_pick_chocolate",     text: "Yummy chocolate!" },
    { id: "ig_pick_candycane",     text: "Stripy candy cane!" },
    { id: "ig_bakery_done",        text: "Yummy treat ready! Thank you, Chef Mochi!" },
    { id: "ig_candy_wheel_spin",   text: "Round and round goes the candy wheel!" },
    { id: "ig_candy_wheel_win",    text: "Yay! Candy rain! So sweet!" },
    { id: "ig_penguin_dance",      text: "Waddle waddle! Dance with the cute penguins!" },
    { id: "ig_snowball_roll",      text: "Roll, roll, roll! Bigger snowball!" },
    { id: "ig_snowman_hi",         text: "Hehe! Hello, big frosty snowman!" },
    { id: "ig_curling_win",        text: "Slide! Bullseye! Super curling!" },
    { id: "ig_pirate_wheel",       text: "Ahoy matey! I'm Captain Mochi! Full speed ahead!" },
    { id: "ig_cannon_fire",        text: "Pop! Boom! Silly bubble cannon!" },
    { id: "ig_cannon_win",         text: "Hooray! Bubble Captain Mochi!" },
    { id: "ig_mushroom_melody",    text: "Magical glowing mushroom song! Amazing!" },
    { id: "ig_pirate_treasure",    text: "Dig, dig! We found pirate treasure!" },

    // V5 Dedicated Dynamic Event Intros
    { id: "ev_crab_thief",         text: "Stop! Cheeky crab took the golden fruit!" },
    { id: "ev_meteor_shower",      text: "Look up! Shooting stars! Catch the wishing stars!" },
    { id: "ev_balloon_drop",       text: "Wow! A rainbow balloon dropped gift boxes!" },
    { id: "ev_picnic_rescue",      text: "Oh no! Help find the picnic food!" },
    { id: "ev_music_simon",        text: "Music time! Tap the glowing notes in order!" },
    { id: "ev_bottle_map",         text: "A mystery bottle! Follow the sparkles to dig!" },
    { id: "ev_firefly_owl",        text: "Glowy mist! Follow the fireflies to find the owl!" },
    { id: "ev_dolphin_rings",      text: "Dolphins! Sail through the sparkling water rings!" },
    { id: "ev_whale_crates",       text: "Splash! Friendly whale tossed star crates!" },
    { id: "ev_bubble_whirlpool",   text: "Whoa! Bubble whirlpool! Scoop up the starfish!" },

    // V6 Starlight Funfair Isle Voices
    { id: "ig_funfair_intro",      text: "Welcome to Starlight Funfair! Let's ride!" },
    { id: "ig_slide_climb",        text: "Up, up, up the rainbow slide!" },
    { id: "ig_slide_whee",         text: "Wheee! Rainbow slide! So fast and fun!" },
    { id: "ig_carousel_ride",      text: "Yay! Merry-go-round! Round and round on my pony!" },
    { id: "ig_carousel_fast",      text: "Faster, pony! Hehe, round and round!" },
    { id: "ig_ferris_ride",        text: "Up into the sky on the big Ferris wheel!" },
    { id: "ig_ferris_top",         text: "Wow! Top of the Ferris wheel! I can see the whole island!" },
    { id: "ig_teacup_ride",        text: "Wheee! Spinny rainbow teacups! Dizzy giggles!" },
    { id: "ig_swing_ride",         text: "Swing high into the clouds! Wheee!" },
    { id: "ig_cotton_candy",       text: "Mmmm! Fluffy pink cotton candy! So sweet!" },
    { id: "ig_ride_hop_off",       text: "That was so fun! Let's play more!" }
  ],

  // ==================== V4 PHASE 1: ARCHIPELAGO, BOATS, TREASURES & EVENTS ====================
  islands: [
    {
      id: "mainland",
      title: "Mochi's Paw Island",
      shortTitle: "Paw Island",
      icon: "🏡",
      seaX: 2100,
      seaY: 1700,
      seaR: 260,
      dockAngle: Math.PI * 0.5,
      palette: { ground: "#84D96C", groundAlt: "#72CC5D", sand: "#FFE59E", water: "#2EC4E6", accent: "#FB7185" },
      stamps: [],
      introText: "Home sweet Paw Island!",
      voiceId: "ow_sail_home"
    },
    {
      id: "volcano",
      title: "Crystal Volcano Isle",
      shortTitle: "Volcano Isle",
      icon: "🌋",
      seaX: 980,
      seaY: 880,
      seaR: 215,
      dockAngle: Math.PI * 0.35,
      palette: { ground: "#645869", groundAlt: "#7B6B80", sand: "#FDBA74", water: "#25A9D0", accent: "#F97316", lava: "#FB923C" },
      stamps: [
        { id: "volcano_crystals", icon: "💎", title: "Crystal Miner", desc: "Mine 3 glowing crystals" },
        { id: "volcano_totem", icon: "🗿", title: "Totem Spark", desc: "Light the Volcano Totem" },
        { id: "volcano_gold", icon: "🏆", title: "Boulder Runner", desc: "Grab the Golden Ore" }
      ],
      introText: "Whoa! Crystal Volcano Isle! Tap glowing rocks!",
      voiceId: "ow_sail_away"
    },
    {
      id: "candy",
      title: "Candy Bakery Isle",
      shortTitle: "Candy Isle",
      icon: "🍭",
      seaX: 1020,
      seaY: 2560,
      seaR: 215,
      dockAngle: -Math.PI * 0.25,
      palette: { ground: "#FFD6E8", groundAlt: "#C7F9E5", sand: "#FFF2C2", water: "#4FD1F0", accent: "#EC4899", river: "#FDA4AF" },
      stamps: [
        { id: "candy_orders", icon: "🧁", title: "Sweet Chef", desc: "Serve 3 bakery orders" },
        { id: "candy_jump", icon: "☁️", title: "Sky Hopper", desc: "Bounce & catch sky stars" },
        { id: "candy_wheel", icon: "🎡", title: "Candy Spinner", desc: "Win the Candy Wheel" }
      ],
      introText: "Yummy! Candy Bakery Isle! Let's bake treats!",
      voiceId: "ow_sail_away"
    },
    {
      id: "glacier",
      title: "Aurora Glacier Isle",
      shortTitle: "Glacier Isle",
      icon: "❄️",
      seaX: 3220,
      seaY: 880,
      seaR: 215,
      dockAngle: Math.PI * 0.65,
      palette: { ground: "#E6F7FF", groundAlt: "#CFEFFF", sand: "#BAE6FD", water: "#389AE8", accent: "#38BDF8", aurora: "#34D399" },
      stamps: [
        { id: "glacier_curling", icon: "🥌", title: "Ice Curling Star", desc: "Slide stone into target" },
        { id: "glacier_snowman", icon: "⛄", title: "Giant Snowman", desc: "Roll a giant snowman" },
        { id: "glacier_penguins", icon: "🐧", title: "Penguin Parade", desc: "Dance with penguins" }
      ],
      introText: "Brrr! Aurora Glacier Isle! Look at the snow!",
      voiceId: "ow_zone_snow"
    },
    {
      id: "pirate",
      title: "Sunken Ship Cove",
      shortTitle: "Pirate Cove",
      icon: "🏴‍☠️",
      seaX: 3180,
      seaY: 2560,
      seaR: 215,
      dockAngle: -Math.PI * 0.75,
      palette: { ground: "#5CC889", groundAlt: "#45B37C", sand: "#F6D99C", water: "#1F9BC4", accent: "#F59E0B", deck: "#A16207" },
      stamps: [
        { id: "pirate_cannon", icon: "🫧", title: "Bubble Captain", desc: "Pop 3 sea balloons" },
        { id: "pirate_sonar", icon: "🧭", title: "Sonar Seeker", desc: "Find buried pirate chest" },
        { id: "pirate_mushrooms", icon: "🍄", title: "Glow Melody", desc: "Play mushroom notes" }
      ],
      introText: "Ahoy! Sunken Ship Cove! Ready for treasure?",
      voiceId: "ow_dig_treasure"
    },
    {
      id: "funfair",
      title: "Starlight Funfair Isle",
      shortTitle: "Funfair Isle",
      icon: "🎡",
      seaX: 2100,
      seaY: 560,
      seaR: 215,
      dockAngle: Math.PI * 0.5,
      palette: { ground: "#96E689", groundAlt: "#FFF5DC", sand: "#FFE3A3", water: "#2ABCE8", accent: "#F43F5E", plaza: "#FFF8E7" },
      stamps: [
        { id: "funfair_slide", icon: "🛝", title: "Slide Whoosher", desc: "Zoom down the Rainbow Slide" },
        { id: "funfair_carousel", icon: "🎠", title: "Carousel Star", desc: "Ride the Merry-Go-Round" },
        { id: "funfair_ferris", icon: "🎡", title: "Sky Gazer", desc: "Reach the top of the Ferris Wheel" }
      ],
      introText: "Welcome to Starlight Funfair! Let's ride!",
      voiceId: "ig_funfair_intro"
    }
  ],

  boats: [
    { id: "raft", name: "Cozy Raft", icon: "🪵", speedMult: 1.0, unlockStars: 0, unlockStamps: 0, color: "#D97706", accent: "#FDE047", desc: "Mochi's first wooden raft!" },
    { id: "rowboat", name: "Sunny Rowboat", icon: "🚣", speedMult: 1.25, unlockStars: 10, unlockStamps: 2, color: "#FB7185", accent: "#FFF7ED", desc: "Fast twin oars for smooth sailing!" },
    { id: "sailboat", name: "Rainbow Sailboat", icon: "⛵", speedMult: 1.5, unlockStars: 25, unlockStamps: 5, color: "#38BDF8", accent: "#F472B6", desc: "Catches ocean breezes with rainbow sails!" },
    { id: "speedboat", name: "Bubble Speedboat", icon: "🚤", speedMult: 1.8, unlockStars: 45, unlockStamps: 9, color: "#8B5CF6", accent: "#34D399", desc: "Zooms across waves with sparkly bubbles!" }
  ],

  islandTreasures: {
    crystal_red:    { id: "crystal_red",    word: "Ruby Crystal",     emoji: "♦️", color: "#EF4444" },
    crystal_blue:   { id: "crystal_blue",   word: "Sapphire Crystal", emoji: "💎", color: "#38BDF8" },
    crystal_yellow: { id: "crystal_yellow", word: "Amber Crystal",    emoji: "🔶", color: "#F59E0B" },
    golden_ore:     { id: "golden_ore",     word: "Golden Ore",       emoji: "🏆", color: "#FACC15" },
    strawberry:     { id: "strawberry",     word: "Strawberry",       emoji: "🍓", color: "#FB7185" },
    candy_cane:     { id: "candy_cane",     word: "Candy Cane",       emoji: "🍬", color: "#F472B6" },
    chocolate:      { id: "chocolate",      word: "Chocolate",        emoji: "🍫", color: "#92400E" },
    cupcake:        { id: "cupcake",        word: "Cupcake",          emoji: "🧁", color: "#EC4899" },
    ice_star:       { id: "ice_star",       word: "Ice Star",         emoji: "❄️", color: "#7DD3FC" },
    snowball:       { id: "snowball",       word: "Snowball",         emoji: "⛄", color: "#E0F2FE" },
    pirate_gem:     { id: "pirate_gem",     word: "Pirate Gem",       emoji: "💍", color: "#A78BFA" },
    compass:        { id: "compass",        word: "Compass",          emoji: "🧭", color: "#F59E0B" },
    message_bottle: { id: "message_bottle", word: "Message Bottle",   emoji: "🍾", color: "#34D399" },
    starfish:       { id: "starfish",       word: "Starfish",         emoji: "⭐", color: "#FB923C" },
    curling_stone:  { id: "curling_stone",  word: "Curling Stone",    emoji: "🥌", color: "#64748B" },
    cotton_candy:   { id: "cotton_candy",   word: "Cotton Candy",     emoji: "🍥", color: "#F472B6" },
    popcorn:        { id: "popcorn",        word: "Popcorn",          emoji: "🍿", color: "#FACC15" }
  },

  eventCatalog: [
    { id: "rainstorm",        mode: "land", islands: "all",        icon: "🌧️", title: "Rainstorm Shelter",   formula: "weather_protect", weight: 10, voiceId: "ev_rain_alert",    fallbackText: "Uh-oh! Rain! Find an umbrella, or hide inside!" },
    { id: "windy_hat",        mode: "land", islands: "all",        icon: "💨", title: "Windy Hat Chase",     formula: "chase_catch",     weight: 9,  voiceId: "ev_wind_alert",    fallbackText: "Oh no! Windy! Catch the flying hat!" },
    { id: "hot_sun",          mode: "land", islands: "all",        icon: "☀️", title: "Hot Sun Cool Down",   formula: "weather_cool",    weight: 9,  voiceId: "ev_hot_alert",     fallbackText: "Phew! Hot sun! Find ice cream or shade!" },
    { id: "lost_puppy",       mode: "land", islands: ["mainland"], icon: "🐶", title: "Lost Puppy Rescue",   formula: "find_and_escort", weight: 8,  voiceId: "ev_lost_puppy",    fallbackText: "Listen! Puppy is lost! Let's find Dog!" },
    { id: "cook_smoothie",    mode: "land", islands: ["mainland"], icon: "🥤", title: "Smoothie Picnic",     formula: "craft_recipe",    weight: 8,  voiceId: "ev_cook_quest",    fallbackText: "Tummy hungry! Let's cook apple milk!" },
    { id: "sleepy_night",     mode: "land", islands: ["mainland"], icon: "🌙", title: "Sleepy Bedtime",      formula: "go_shelter",      weight: 6,  voiceId: "ev_sleepy_night",  fallbackText: "Yawn! Sleepy night! Go to bed!" },
    { id: "crab_thief",       mode: "land", islands: "all",        icon: "🦀", title: "Crab Golden Fruit",   formula: "chase_catch",     weight: 9,  voiceId: "ev_crab_thief",       fallbackText: "Stop! Cheeky crab took the golden fruit!" },
    { id: "meteor_shower",    mode: "land", islands: "all",        icon: "🌠", title: "Meteor Shower",       formula: "collect_burst",   weight: 10, voiceId: "ev_meteor_shower",    fallbackText: "Look up! Shooting stars! Catch the wishing stars!" },
    { id: "balloon_airdrop",  mode: "land", islands: "all",        icon: "🎈", title: "Rainbow Balloon Drop",formula: "collect_burst",   weight: 9,  voiceId: "ev_balloon_drop",     fallbackText: "Wow! A rainbow balloon dropped gift boxes!" },
    { id: "picnic_scatter",   mode: "land", islands: "all",        icon: "🧺", title: "Picnic Rescue",       formula: "find_and_return", weight: 8,  voiceId: "ev_picnic_rescue",    fallbackText: "Oh no! Help find the picnic food!" },
    { id: "music_simon",      mode: "land", islands: "all",        icon: "🎵", title: "Mini Music Concert",  formula: "repeat_melody",   weight: 7,  voiceId: "ev_music_simon",      fallbackText: "Music time! Tap the glowing notes in order!" },
    { id: "bottle_treasure",  mode: "land", islands: "all",        icon: "🍾", title: "Bottle Treasure Map", formula: "sonar_dig",       weight: 8,  voiceId: "ev_bottle_map",       fallbackText: "A mystery bottle! Follow the sparkles to dig!" },
    { id: "firefly_mist",     mode: "land", islands: "all",        icon: "🌫️", title: "Firefly Mist Owl",    formula: "lantern_search",  weight: 7,  voiceId: "ev_firefly_owl",      fallbackText: "Glowy mist! Follow the fireflies to find the owl!" },
    { id: "dolphin_rings",    mode: "sea",  islands: "all",        icon: "🐬", title: "Dolphin Ring Race",   formula: "sea_rings",       weight: 10, voiceId: "ev_dolphin_rings",    fallbackText: "Dolphins! Sail through the sparkling water rings!" },
    { id: "whale_fountain",   mode: "sea",  islands: "all",        icon: "🐋", title: "Whale Star Fountain", formula: "sea_collect",     weight: 9,  voiceId: "ev_whale_crates",     fallbackText: "Splash! Friendly whale tossed star crates!" },
    { id: "bubble_whirlpool", mode: "sea",  islands: "all",        icon: "🌀", title: "Bubble Whirlpool",    formula: "sea_collect",     weight: 8,  voiceId: "ev_bubble_whirlpool", fallbackText: "Whoa! Bubble whirlpool! Scoop up the starfish!" }
  ]
};
