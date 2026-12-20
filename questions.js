// Capy's Word Quest - question database.
// Every biome has a vocabulary list (word | Hebrew | emoji) and a grammar list.
// The game builds the four question types from this data:
//   visual    - emoji -> choose the English word
//   translate - English -> Hebrew, or Hebrew -> English
//   spelling  - unscramble the letters of a single word
//   grammar   - fill the blank (present simple, -s/-es/-ies, do/does, don't/doesn't)
// Grammar rows: 'sentence with ___|correct|wrong1|wrong2'

const VOCAB = {
  ice: [
    'snow|שלג|❄️', 'ice|קרח|🧊', 'penguin|פינגווין|🐧', 'polar bear|דוב קוטב|🐻‍❄️',
    'snowman|איש שלג|☃️', 'cold|קר|🥶', 'scarf|צעיף|🧣', 'gloves|כפפות|🧤',
    'ski|סקי|🎿', 'mountain|הר|🏔️', 'seal|כלב ים|🦭', 'fish|דג|🐟',
    'coat|מעיל|🧥', 'sled|מזחלת|🛷', 'wind|רוח|🌬️'
  ],
  jungle: [
    'tree|עץ|🌳', 'monkey|קוף|🐒', 'parrot|תוכי|🦜', 'snake|נחש|🐍',
    'banana|בננה|🍌', 'leaf|עלה|🍃', 'flower|פרח|🌺', 'frog|צפרדע|🐸',
    'elephant|פיל|🐘', 'tiger|טיגריס|🐅', 'butterfly|פרפר|🦋', 'mushroom|פטרייה|🍄',
    'gorilla|גורילה|🦍', 'lizard|לטאה|🦎', 'pineapple|אננס|🍍'
  ],
  river: [
    'water|מים|💧', 'boat|סירה|⛵', 'duck|ברווז|🦆', 'crocodile|תנין|🐊',
    'rain|גשם|🌧️', 'bridge|גשר|🌉', 'turtle|צב|🐢', 'shell|צדף|🐚',
    'swan|ברבור|🦢', 'otter|לוטרה|🦦', 'rock|סלע|🪨', 'fishing rod|חכה|🎣',
    'beaver|בונה|🦫', 'umbrella|מטרייה|☂️', 'cloud|ענן|☁️'
  ],
  city: [
    'bus|אוטובוס|🚌', 'car|מכונית|🚗', 'taxi|מונית|🚕', 'house|בית|🏠',
    'school|בית ספר|🏫', 'hospital|בית חולים|🏥', 'bicycle|אופניים|🚲', 'traffic light|רמזור|🚦',
    'train|רכבת|🚆', 'shop|חנות|🏪', 'pizza|פיצה|🍕', 'phone|טלפון|📱',
    'ambulance|אמבולנס|🚑', 'building|בניין|🏢', 'dog|כלב|🐕'
  ],
  space: [
    'moon|ירח|🌙', 'star|כוכב|⭐', 'sun|שמש|☀️', 'rocket|חללית|🚀',
    'planet|כוכב לכת|🪐', 'astronaut|אסטרונאוט|🧑‍🚀', 'alien|חייזר|👽', 'earth|כדור הארץ|🌍',
    'comet|שביט|☄️', 'telescope|טלסקופ|🔭', 'satellite|לוויין|🛰️', 'robot|רובוט|🤖',
    'flying saucer|צלחת מעופפת|🛸', 'galaxy|גלקסיה|🌌', 'light|אור|💡'
  ],
  surf: [
    'wave|גל|🌊', 'beach|חוף|🏖️', 'surfer|גולש|🏄', 'shark|כריש|🦈',
    'dolphin|דולפין|🐬', 'whale|לווייתן|🐋', 'crab|סרטן|🦀', 'octopus|תמנון|🐙',
    'sunglasses|משקפי שמש|🕶️', 'island|אי|🏝️', 'palm tree|עץ דקל|🌴', 'ice cream|גלידה|🍦',
    'coconut|קוקוס|🥥', 'anchor|עוגן|⚓', 'swimsuit|בגד ים|🩱'
  ],
  escape: [
    'key|מפתח|🔑', 'door|דלת|🚪', 'lock|מנעול|🔒', 'clock|שעון|⏰',
    'map|מפה|🗺️', 'box|קופסה|📦', 'candle|נר|🕯️', 'puzzle|פאזל|🧩',
    'magnifying glass|זכוכית מגדלת|🔍', 'book|ספר|📖', 'ladder|סולם|🪜', 'window|חלון|🪟',
    'chair|כיסא|🪑', 'envelope|מעטפה|✉️', 'mirror|מראה|🪞'
  ],
  sports: [
    'ball|כדור|⚽', 'basketball|כדורסל|🏀', 'tennis|טניס|🎾', 'medal|מדליה|🏅',
    'trophy|גביע|🏆', 'runner|רץ|🏃', 'swimmer|שחיין|🏊', 'goal|שער|🥅',
    'skates|מחליקיים|⛸️', 'bowling|באולינג|🎳', 'volleyball|כדורעף|🏐', 'boxing glove|כפפת אגרוף|🥊',
    'racket|מחבט|🏸', 'cap|כובע מצחייה|🧢', 'sneakers|נעלי ספורט|👟'
  ],
  golf: [
    'ball|כדור|⚪', 'flag|דגל|🚩', 'hole|חור|🕳️', 'grass|דשא|🌱', 'sand|חול|🏖️',
    'lake|אגם|🏞️', 'club|מקל|🏌️', 'bag|תיק|👜', 'tree|עץ|🌳', 'cart|עגלה|🛺',
    'cap|כובע|🧢', 'sun|שמש|☀️', 'win|ניצחון|🏆', 'hit|מכה|💥', 'golf|גולף|⛳'
  ]
};

const GRAMMAR = {
  ice: [
    'The penguin ___ on the ice every morning.|walks|walk|walking',
    'It ___ a lot in the winter here.|snows|snow|snowing',
    '___ you like cold weather?|Do|Does|Is',
    'My brother ___ his scarf every day.|wears|wear|wearing',
    'The polar bear ___ fish.|catches|catchs|catch',
    'We ___ build a snowman in summer.|don\'t|doesn\'t|isn\'t',
    '___ the seal swim fast?|Does|Do|Is',
    'She ___ hot cocoa when she is cold.|drinks|drink|drinking',
    'The wind ___ very hard at night.|blows|blow|blowes'
  ],
  jungle: [
    'The monkey ___ bananas.|eats|eat|eating',
    'The parrot ___ very loudly.|talks|talk|talkes',
    '___ elephants live in the jungle?|Do|Does|Is',
    'The frog ___ into the water.|jumps|jump|jumpes',
    'A butterfly ___ from flower to flower.|flies|flys|fly',
    'The snake ___ have legs.|doesn\'t|don\'t|isn\'t',
    '___ the tiger sleep in the day?|Does|Do|Are',
    'The gorilla ___ the tree.|climbs|climb|climbes',
    'My sister ___ jungle animals.|loves|love|lovs'
  ],
  river: [
    'The duck ___ on the river.|swims|swim|swimes',
    'The river ___ to the sea.|goes|gos|go',
    '___ you see the turtle?|Do|Does|Are',
    'Dad ___ in the river on Saturdays.|fishes|fishs|fish',
    'The beaver ___ a home from wood.|builds|build|buildes',
    'Crocodiles ___ eat flowers.|don\'t|doesn\'t|isn\'t',
    '___ it rain a lot here?|Does|Do|Is',
    'The otter ___ with a rock.|plays|plaies|play',
    'The boat ___ under the bridge.|passes|passs|pass'
  ],
  city: [
    'The bus ___ at eight o\'clock.|leaves|leave|leavs',
    'My mom ___ in a big building.|works|work|workes',
    '___ your dad drive a taxi?|Does|Do|Is',
    'The baby ___ when the ambulance is loud.|cries|crys|cry',
    'He ___ his bike to school.|rides|ride|ridees',
    'We ___ have a car.|don\'t|doesn\'t|aren\'t',
    'The train ___ very fast.|goes|gos|go',
    '___ they walk to school?|Do|Does|Are',
    'She ___ her phone after school.|checks|check|checkes'
  ],
  space: [
    'The moon ___ around the earth.|moves|move|movs',
    'The astronaut ___ in a rocket.|flies|flys|fly',
    '___ aliens live on Mars?|Do|Does|Are',
    'The sun ___ every day.|shines|shine|shinees',
    'My teacher ___ about the planets.|teaches|teachs|teach',
    'The robot ___ need food.|doesn\'t|don\'t|isn\'t',
    '___ the comet have a tail?|Does|Do|Is',
    'She ___ the stars with a telescope.|watches|watchs|watch',
    'Astronauts ___ walk on the sun.|don\'t|doesn\'t|aren\'t'
  ],
  surf: [
    'The surfer ___ the big wave.|rides|ride|ridees',
    'The dolphin ___ out of the water.|jumps|jump|jumpes',
    '___ you swim in the sea?|Do|Does|Are',
    'The crab ___ on the sand.|walks|walk|walkes',
    'My uncle ___ to the beach every summer.|goes|gos|go',
    'The whale ___ live in a river.|doesn\'t|don\'t|isn\'t',
    '___ the octopus have eight arms?|Does|Do|Is',
    'The ice cream ___ in the hot sun.|melts|melt|meltes',
    'He ___ his surfboard after school.|washes|washs|wash'
  ],
  escape: [
    'The key ___ the door.|opens|open|openes',
    'She ___ the map carefully.|studies|studys|study',
    '___ you know the code?|Do|Does|Are',
    'The clock ___ every second.|ticks|tick|tickes',
    'He ___ for the hidden key.|searches|searchs|search',
    'The door ___ open from inside.|doesn\'t|don\'t|isn\'t',
    '___ the box have a lock?|Does|Do|Is',
    'My friend ___ every puzzle.|solves|solve|solvs',
    'We ___ have much time.|don\'t|doesn\'t|aren\'t'
  ],
  sports: [
    'The goalkeeper ___ the ball.|catches|catchs|catch',
    'She ___ tennis on Mondays.|plays|plaies|play',
    '___ you like basketball?|Do|Does|Are',
    'The runner ___ very fast.|runs|run|runes',
    'My coach ___ us every day.|helps|help|helpes',
    'He ___ like losing.|doesn\'t|don\'t|isn\'t',
    '___ your team win a lot?|Does|Do|Is',
    'The swimmer ___ every morning.|trains|train|traines',
    'The fans ___ when the team scores.|cheer|cheers|cheering'
  ],
  golf: [
    'Capy ___ the ball very far.|hits|hit|hites',
    'The ball ___ into the hole.|rolls|roll|rolles',
    '___ you play golf on Sunday?|Do|Does|Are',
    'My grandpa ___ golf every week.|plays|play|plaies',
    'The bird ___ over the green.|flies|flys|fly',
    'She ___ like the sand trap.|doesn\'t|don\'t|isn\'t',
    '___ the flag stand in the hole?|Does|Do|Is',
    'He ___ his club in a bag.|carries|carrys|carry',
    'We ___ lose the ball in the lake.|don\'t|doesn\'t|aren\'t'
  ]
};

// Parse once into objects.
const BANK = {};
for (const biome of Object.keys(VOCAB)) {
  BANK[biome] = {
    words: VOCAB[biome].map(r => { const [en, he, emoji] = r.split('|'); return { en, he, emoji }; }),
    grammar: GRAMMAR[biome].map(r => { const [s, ok, ...bad] = r.split('|'); return { s, ok, bad }; })
  };
}
