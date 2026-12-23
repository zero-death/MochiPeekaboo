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
    { id: "ev_feed_duck",     text: "Look! Hungry Duck wants apple!" }
  ]
};
