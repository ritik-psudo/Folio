export interface ChapterAtmosphere {
  summary: string;
  moods: string[];
  readingNote?: string;
}

/**
 * Atmospheric one-line summaries and mood tags for all 199 chapters
 * across the 7 Harry Potter books.
 */
export const HP_CHAPTER_SUMMARIES: Record<string, ChapterAtmosphere> = {
  // ---------------- Book 1: Philosopher's Stone (17 chapters) ----------------
  'hp-1-ch1': {
    summary:
      'A quiet, uncanny night on Privet Drive as cloaked wizards celebrate, Dumbledore extinguishes the streetlamps, and Hagrid arrives from the sky.',
    moods: ['Wonder', 'Nocturnal', 'Mysterious'],
    readingNote:
      'Dim the desk lamp. Let "The Arrival of Baby Harry" play as Dumbledore dims the streetlamps on Privet Drive.',
  },
  'hp-1-ch2': {
    summary:
      'Ten years later in the cupboard under the stairs, a birthday trip to the zoo ends with Harry speaking to a boa constrictor as the tank glass vanishes.',
    moods: ['Whimsical', 'Mysterious', 'Cozy'],
  },
  'hp-1-ch3': {
    summary:
      'Emerald-ink letters flood Number Four Privet Drive until Uncle Vernon flees with the family to a storm-lashed hut on a rock at sea.',
    moods: ['Rainy', 'Tense', 'Mysterious'],
  },
  'hp-1-ch4': {
    summary:
      'At midnight on Harry’s eleventh birthday, a giant knocks down the door, hands over a squashed cake, and reveals the truth: Harry is a wizard.',
    moods: ['Rainy', 'Wonder', 'Warm'],
  },
  'hp-1-ch5': {
    summary:
      'Bricks fold open behind the Leaky Cauldron into a bustling cobbled street of cauldrons, owls, Gringotts vaults, and Ollivanders wand shop.',
    moods: ['Whimsical', 'Wonder', 'Adventurous'],
  },
  'hp-1-ch6': {
    summary:
      'Harry dashes through the barrier onto Platform Nine and Three-Quarters, boards the scarlet Hogwarts Express, and meets Ron and Hermione.',
    moods: ['Adventurous', 'Warm', 'Nostalgic'],
  },
  'hp-1-ch7': {
    summary:
      'Boats glide across the black lake toward the lit castle before the Sorting Hat decides each first-year’s house beneath an enchanted ceiling.',
    moods: ['Wonder', 'Warm', 'Sacred'],
  },
  'hp-1-ch8': {
    summary:
      'Harry navigates moving staircases and a hostile first Potions lesson with Snape while news spreads of a break-in at Gringotts Vault 713.',
    moods: ['Mysterious', 'Dark', 'Nocturnal'],
  },
  'hp-1-ch9': {
    summary:
      'A natural talent for flying lands Harry on the Gryffindor team before a midnight trap leads the trio face to face with a three-headed dog.',
    moods: ['Tense', 'Nocturnal', 'Adventurous'],
  },
  'hp-1-ch10': {
    summary:
      'A mountain troll breaks loose during the Hallowe’en feast, sending Harry and Ron racing to rescue Hermione and forging a lasting friendship.',
    moods: ['Dark', 'Tense', 'Whimsical'],
  },
  'hp-1-ch11': {
    summary:
      'High above the pitch in Harry’s debut Quidditch match, his broom bucks wildly until he plunges down and catches the Golden Snitch.',
    moods: ['Epic', 'Adventurous', 'Tense'],
  },
  'hp-1-ch12': {
    summary:
      'During a snowy Christmas at Hogwarts, Harry unwraps an Invisibility Cloak and discovers a mirror that reveals the deepest desire of the heart.',
    moods: ['Cozy', 'Melancholic', 'Wonder'],
  },
  'hp-1-ch13': {
    summary:
      'A Chocolate Frog card finally unlocks the secret of alchemist Nicolas Flamel and the Philosopher’s Stone hidden inside the castle.',
    moods: ['Mysterious', 'Nocturnal', 'Warm'],
  },
  'hp-1-ch14': {
    summary:
      'Hagrid secretly hatches a baby dragon in his wooden hut, forcing the trio to smuggle Norbert up the tallest tower after dark.',
    moods: ['Nocturnal', 'Whimsical', 'Tense'],
  },
  'hp-1-ch15': {
    summary:
      'Detention beneath silver-lit trees leads Harry to a hooded figure drinking unicorn blood before a centaur carries him back to safety.',
    moods: ['Dark', 'Nocturnal', 'Mysterious'],
  },
  'hp-1-ch16': {
    summary:
      'Harry, Ron, and Hermione drop through the trapdoor and face Devil’s Snare, winged keys, a giant chessboard, and a ring of purple flames.',
    moods: ['Epic', 'Tense', 'Dark'],
  },
  'hp-1-ch17': {
    summary:
      'Beyond the fire awaits a startling confrontation over the Mirror of Erised, followed by a quiet, bittersweet farewell to Hogwarts.',
    moods: ['Epic', 'Nostalgic', 'Warm'],
  },

  // ---------------- Book 2: Chamber of Secrets (18 chapters) ----------------
  'hp-2-ch1': {
    summary:
      'Lonely and missing his friends on his twelfth birthday, Harry endures an elaborate Dursley dinner party until strange eyes appear in the hedge.',
    moods: ['Warm', 'Whimsical', 'Nostalgic'],
  },
  'hp-2-ch2': {
    summary:
      'A frantic house-elf named Dobby warns Harry not to return to Hogwarts and drops a hovering pudding onto the Dursleys’ guests.',
    moods: ['Whimsical', 'Tense', 'Mysterious'],
  },
  'hp-2-ch3': {
    summary:
      'Ron and the twins rescue Harry in a flying Ford Anglia and bring him to the crooked, warmly cluttered kitchen of the Burrow.',
    moods: ['Cozy', 'Adventurous', 'Warm'],
  },
  'hp-2-ch4': {
    summary:
      'A misfired handful of Floo powder lands Harry in shadowy Knockturn Alley before a crowded book-signing at Flourish and Blotts turns icy.',
    moods: ['Dark', 'Mysterious', 'Whimsical'],
  },
  'hp-2-ch5': {
    summary:
      'Locked out of Platform Nine and Three-Quarters, Harry and Ron fly the Anglia to Hogwarts and crash straight into the furious Whomping Willow.',
    moods: ['Adventurous', 'Tense', 'Whimsical'],
  },
  'hp-2-ch6': {
    summary:
      'Professor Lockhart opens Defense Against the Dark Arts with a self-centered quiz and unleashes a chaotic flock of Cornish pixies.',
    moods: ['Whimsical', 'Adventurous', 'Warm'],
  },
  'hp-2-ch7': {
    summary:
      'An eager photographer trails Harry through the halls while a cold, echoing whisper drifts through the stone walls on a rainy afternoon.',
    moods: ['Rainy', 'Mysterious', 'Tense'],
  },
  'hp-2-ch8': {
    summary:
      'Beneath icy candlelight in the dungeons, the trio attends Nearly Headless Nick’s ghostly Deathday Party before stumbling upon an ominous hallway.',
    moods: ['Nocturnal', 'Dark', 'Mysterious'],
  },
  'hp-2-ch9': {
    summary:
      'Crimson writing gleams across the flooded corridor, sparking whispers of Salazar Slytherin’s hidden Chamber and the ancient legend behind it.',
    moods: ['Dark', 'Mysterious', 'Tense'],
  },
  'hp-2-ch10': {
    summary:
      'A bewitched Bludger relentlessly hunts Harry across a storm-soaked Quidditch match, ending in a broken arm and a boneless hospital night.',
    moods: ['Epic', 'Tense', 'Adventurous'],
  },
  'hp-2-ch11': {
    summary:
      'Sparkling spells fly across a golden stage at the Duelling Club until Harry unknowingly speaks Parseltongue in front of the entire school.',
    moods: ['Tense', 'Dark', 'Mysterious'],
  },
  'hp-2-ch12': {
    summary:
      'A simmering cauldron in Moaning Myrtle’s bathroom fuels a bold, hair-raising infiltration of the Slytherin dungeon common room.',
    moods: ['Nocturnal', 'Mysterious', 'Whimsical'],
  },
  'hp-2-ch13': {
    summary:
      'Harry finds a blank leather diary in a flooded bathroom and is pulled fifty years back into a shadowy monochrome memory of Hogwarts.',
    moods: ['Mysterious', 'Melancholic', 'Nocturnal'],
  },
  'hp-2-ch14': {
    summary:
      'Tension tightens around the castle as a snowy Quidditch match is cancelled and Ministry officials arrive at Hagrid’s door after dark.',
    moods: ['Tense', 'Dark', 'Nocturnal'],
  },
  'hp-2-ch15': {
    summary:
      'Following a trail of spiders deep into the Forbidden Forest, Harry and Ron discover the towering ancient lair of Aragog.',
    moods: ['Dark', 'Tense', 'Mysterious'],
  },
  'hp-2-ch16': {
    summary:
      'A torn library page reveals the monster’s secret, sending Harry and Ron descending beneath the bathroom sinks into damp stone tunnels.',
    moods: ['Dark', 'Tense', 'Mysterious'],
  },
  'hp-2-ch17': {
    summary:
      'Inside the vast serpent-lined Chamber, a haunting memory takes shape and Harry faces the Basilisk with only a phoenix and a sword.',
    moods: ['Epic', 'Dark', 'Sacred'],
  },
  'hp-2-ch18': {
    summary:
      'Phoenix song heals old wounds, Dobby wins his freedom with a clever sock, and Hogwarts ends the year in roaring relief.',
    moods: ['Warm', 'Nostalgic', 'Wonder'],
  },

  // ---------------- Book 3: Prisoner of Azkaban (22 chapters) ----------------
  'hp-3-ch1': {
    summary:
      'Under the covers by flashlight on his thirteenth birthday, Harry reads owl-borne letters from his friends as summer midnight ticks by.',
    moods: ['Nocturnal', 'Cozy', 'Wonder'],
  },
  'hp-3-ch2': {
    summary:
      'Aunt Marge’s cruel words over tea push Harry’s temper past its limit, sending her floating swiftly toward the dining-room ceiling.',
    moods: ['Whimsical', 'Tense', 'Nocturnal'],
  },
  'hp-3-ch3': {
    summary:
      'A pair of pale eyes glows in the hedges before a triple-decker purple bus screeches out of the dark to whisk Harry across London.',
    moods: ['Nocturnal', 'Whimsical', 'Adventurous'],
  },
  'hp-3-ch4': {
    summary:
      'Quiet days above the Leaky Cauldron end with an overheard warning: the fugitive Sirius Black may be hunting Harry.',
    moods: ['Cozy', 'Mysterious', 'Tense'],
  },
  'hp-3-ch5': {
    summary:
      'Rain hammers the Hogwarts Express as the lights snap out, frost crawls across the glass, and a cloaked Dementor glides down the aisle.',
    moods: ['Rainy', 'Dark', 'Tense'],
  },
  'hp-3-ch6': {
    summary:
      'Steaming teacups in a perfumed attic reveal ominous signs in the leaves before Hagrid introduces proud, winged Hippogriffs outside.',
    moods: ['Whimsical', 'Wonder', 'Mysterious'],
  },
  'hp-3-ch7': {
    summary:
      'A rattling wardrobe in Professor Lupin’s classroom releases each student’s deepest fear to be defeated with laughter and a flick of the wand.',
    moods: ['Whimsical', 'Warm', 'Mysterious'],
  },
  'hp-3-ch8': {
    summary:
      'While the castle celebrates Hallowe’en by torchlight, the Fat Lady’s slashed portrait sends all of Hogwarts into hushed lockdown.',
    moods: ['Nocturnal', 'Tense', 'Dark'],
  },
  'hp-3-ch9': {
    summary:
      'Driving thunder and lightning batter the Quidditch pitch as icy shadows close in and Harry’s beloved Nimbus 2000 drifts to splinters.',
    moods: ['Rainy', 'Dark', 'Melancholic'],
  },
  'hp-3-ch10': {
    summary:
      'Fred and George hand over a blank parchment that blooms with ink into the Marauder’s Map, guiding Harry beneath the snow to Hogsmeade.',
    moods: ['Cozy', 'Mysterious', 'Whimsical'],
  },
  'hp-3-ch11': {
    summary:
      'Snow blankets the grounds on Christmas morning when a mysterious, gleaming Firebolt arrives wrapped in brown paper with no note attached.',
    moods: ['Cozy', 'Wonder', 'Mysterious'],
  },
  'hp-3-ch12': {
    summary:
      'In a quiet empty classroom after dark, Lupin teaches Harry how to summon a happiest memory to conjure a silver Patronus.',
    moods: ['Nocturnal', 'Sacred', 'Melancholic'],
  },
  'hp-3-ch13': {
    summary:
      'On his sleek new Firebolt, Harry races across crisp blue skies against Ravenclaw until a playful prank sparks a roaring Gryffindor night.',
    moods: ['Adventurous', 'Epic', 'Warm'],
  },
  'hp-3-ch14': {
    summary:
      'A snowy slip under the Invisibility Cloak brings Harry straight into Snape’s sharp confrontation over a folded, talking piece of parchment.',
    moods: ['Tense', 'Mysterious', 'Nocturnal'],
  },
  'hp-3-ch15': {
    summary:
      'With tensions sizzling against Slytherin, Harry dives through fierce crosswinds to seize the Quidditch Cup for Gryffindor at last.',
    moods: ['Epic', 'Adventurous', 'Warm'],
  },
  'hp-3-ch16': {
    summary:
      'After a long day of exams, a sudden harsh voice from Professor Trelawney echoes through the stifling Divination tower at dusk.',
    moods: ['Mysterious', 'Dark', 'Tense'],
  },
  'hp-3-ch17': {
    summary:
      'Beneath the gnarled roots of the Whomping Willow lies the dusty Shrieking Shack, where long-buried truths step out of the shadows.',
    moods: ['Dark', 'Tense', 'Nocturnal'],
  },
  'hp-3-ch18': {
    summary:
      'By dim candlelight, the secret story of four Hogwarts friends—Moony, Wormtail, Padfoot, and Prongs—unfolds across the quiet room.',
    moods: ['Melancholic', 'Nostalgic', 'Mysterious'],
  },
  'hp-3-ch19': {
    summary:
      'Old loyalties fracture and a trembling secret is forced into the open as the full moon hangs unseen above the castle grounds.',
    moods: ['Tense', 'Dark', 'Melancholic'],
  },
  'hp-3-ch20': {
    summary:
      'Cloudlight breaks on the full moon before freezing mist descends across the black lake, where hundreds of Dementors gather.',
    moods: ['Dark', 'Epic', 'Tense'],
  },
  'hp-3-ch21': {
    summary:
      'Three quiet turns of a golden Time-Turner sweep Harry and Hermione back through the evening to save two innocent lives on winged flight.',
    moods: ['Wonder', 'Epic', 'Nostalgic'],
  },
  'hp-3-ch22': {
    summary:
      'A bittersweet goodbye to Professor Lupin ends with a tiny, exuberant owl tapping at the Hogwarts Express window on the ride home.',
    moods: ['Nostalgic', 'Warm', 'Wonder'],
  },

  // ---------------- Book 4: Goblet of Fire (37 chapters) ----------------
  'hp-4-ch1': {
    summary:
      'An aging caretaker climbs the creaking stairs of an abandoned manor overlooking Little Hangleton toward a flickering fire in the drawing room.',
    moods: ['Dark', 'Nocturnal', 'Tense'],
  },
  'hp-4-ch2': {
    summary:
      'Harry wakes from a sharp, unsettling dream with his scar throbbing in the dark and resolves to write to his godfather.',
    moods: ['Nocturnal', 'Mysterious', 'Tense'],
  },
  'hp-4-ch3': {
    summary:
      'An unusually polite letter from Mrs. Weasley arrives buried in postage stamps, inviting Harry to the Quidditch World Cup.',
    moods: ['Warm', 'Whimsical', 'Cozy'],
  },
  'hp-4-ch4': {
    summary:
      'Blocked-up fireplace chaos heralds the Weasleys’ arrival as Harry leaves Privet Drive behind for a lively summer night at the Burrow.',
    moods: ['Whimsical', 'Warm', 'Adventurous'],
  },
  'hp-4-ch5': {
    summary:
      'A long twilight dinner beneath floating stars in the Burrow’s garden bursts with laughter, twins’ trick sweets, and soaring anticipation.',
    moods: ['Warm', 'Cozy', 'Whimsical'],
  },
  'hp-4-ch6': {
    summary:
      'Setting out across misty moorland before dawn, the group grabs an old boot and spirals through a whirlwind of color to the World Cup.',
    moods: ['Adventurous', 'Wonder', 'Nocturnal'],
  },
  'hp-4-ch7': {
    summary:
      'A sprawling, lantern-lit campsite buzzes with wizards from every corner of the globe pitching enchanted tents before the big match.',
    moods: ['Adventurous', 'Whimsical', 'Warm'],
  },
  'hp-4-ch8': {
    summary:
      'Roaring stadium crowds, dazzling mascots, and lightning-fast Seekers turn the golden stadium into an unforgettable spectacle.',
    moods: ['Epic', 'Adventurous', 'Warm'],
  },
  'hp-4-ch9': {
    summary:
      'Midnight revelry shatters into frantic cries across the tents as an emerald skull blazes silently high in the dark woods above.',
    moods: ['Dark', 'Tense', 'Nocturnal'],
  },
  'hp-4-ch10': {
    summary:
      'Rainy days settle over the Burrow while newspaper headlines buzz about the Chaos at the World Cup and quiet whispers at the Ministry.',
    moods: ['Rainy', 'Tense', 'Mysterious'],
  },
  'hp-4-ch11': {
    summary:
      'Trunks thump down the stairs and a soaked sprint onto the Hogwarts Express kicks off a rain-streaked journey back to Scotland.',
    moods: ['Rainy', 'Adventurous', 'Warm'],
  },
  'hp-4-ch12': {
    summary:
      'Stormy candlelight welcomes the students home as Dumbledore announces a thrilling, century-old event: the Triwizard Tournament.',
    moods: ['Rainy', 'Wonder', 'Epic'],
  },
  'hp-4-ch13': {
    summary:
      'A scarred retired Auror with a whirling magical eye takes the lectern for an unforgettable, razor-sharp start to the term.',
    moods: ['Mysterious', 'Tense', 'Dark'],
  },
  'hp-4-ch14': {
    summary:
      'Classroom silence turns heavy and cold as Moody demonstrates the three darkest curses in the wizarding world.',
    moods: ['Dark', 'Tense', 'Melancholic'],
  },
  'hp-4-ch15': {
    summary:
      'A powder-blue flying carriage and a rising ship from the black lake deliver Beauxbatons and Durmstrang to the castle steps.',
    moods: ['Wonder', 'Epic', 'Adventurous'],
  },
  'hp-4-ch16': {
    summary:
      'Blue-white flames leap from a carved wooden cup in the Entrance Hall before spitting out four unexpected names.',
    moods: ['Sacred', 'Mysterious', 'Tense'],
  },
  'hp-4-ch17': {
    summary:
      'Behind the Great Hall in a firelit trophy room, disbelief and simmering resentment surround Harry’s sudden selection as fourth champion.',
    moods: ['Tense', 'Mysterious', 'Melancholic'],
  },
  'hp-4-ch18': {
    summary:
      'A quick-quotes quill twists every word in a tiny broom cupboard before Ollivander delicately tests each champion’s wand.',
    moods: ['Whimsical', 'Mysterious', 'Tense'],
  },
  'hp-4-ch19': {
    summary:
      'Under the cover of the Invisibility Cloak at midnight, Harry watches four roaring dragons thrash inside fenced forest clearings.',
    moods: ['Dark', 'Nocturnal', 'Epic'],
  },
  'hp-4-ch20': {
    summary:
      'Before a roaring arena, Harry summons his broom and weaves through flame and claw to snatch the glittering golden egg.',
    moods: ['Epic', 'Tense', 'Adventurous'],
  },
  'hp-4-ch21': {
    summary:
      'A bustling warm visit to the hidden Hogwarts kitchens reunites the trio with Dobby amid cheerful house-elves and butterbeer.',
    moods: ['Cozy', 'Warm', 'Whimsical'],
  },
  'hp-4-ch22': {
    summary:
      'Snow dusts the castle courtyards as awkward hallway requests and dress-robe jitters herald the arrival of the Yule Ball.',
    moods: ['Cozy', 'Whimsical', 'Warm'],
  },
  'hp-4-ch23': {
    summary:
      'Frost-silvered ice sculptures, waltzing robes, and roaring rock music transform the Great Hall for a sparkling winter evening.',
    moods: ['Warm', 'Wonder', 'Nostalgic'],
  },
  'hp-4-ch24': {
    summary:
      'Hurtful newspaper gossip sends Hagrid into quiet seclusion before Harry, Ron, and Hermione knock firmly on his cabin door.',
    moods: ['Melancholic', 'Warm', 'Rainy'],
  },
  'hp-4-ch25': {
    summary:
      'Steam curls from the Prefects’ marble bath as the egg reveals a haunting underwater song, followed by a perilous midnight stair climb.',
    moods: ['Mysterious', 'Nocturnal', 'Tense'],
  },
  'hp-4-ch26': {
    summary:
      'In the dim, chilly depths of the black lake, Harry searches through swaying kelp and merpeople villages before the hour runs out.',
    moods: ['Mysterious', 'Tense', 'Epic'],
  },
  'hp-4-ch27': {
    summary:
      'A quiet hike above Hogsmeade leads to a shadowy mountain cave where Sirius waits beside a small flickering fire.',
    moods: ['Melancholic', 'Nocturnal', 'Warm'],
  },
  'hp-4-ch28': {
    summary:
      'A frantic, disheveled figure staggers out of the Forbidden Forest at twilight as dark undercurrents ripple through the school.',
    moods: ['Dark', 'Tense', 'Mysterious'],
  },
  'hp-4-ch29': {
    summary:
      'A brief doze in Divination spirals into a chilling cold vision of snakes, stone halls, and a faint green flash.',
    moods: ['Dark', 'Tense', 'Mysterious'],
  },
  'hp-4-ch30': {
    summary:
      'Silvery swirling memories inside Dumbledore’s stone basin pull Harry down into tense trials from the first wizarding war.',
    moods: ['Mysterious', 'Sacred', 'Melancholic'],
  },
  'hp-4-ch31': {
    summary:
      'Tall misty hedges swallow the champions beneath a fading evening sky, turning every quiet fork into a looming test.',
    moods: ['Dark', 'Tense', 'Epic'],
  },
  'hp-4-ch32': {
    summary:
      'Cold night grass and crooked headstones replace the maze as a terrifying ancient ritual unfolds beside a glowing cauldron.',
    moods: ['Dark', 'Nocturnal', 'Tense'],
  },
  'hp-4-ch33': {
    summary:
      'Masked figures apparate silently into a circle beneath the yew trees as Voldemort speaks coldly to his returning followers.',
    moods: ['Dark', 'Tense', 'Epic'],
  },
  'hp-4-ch34': {
    summary:
      'Twin wand cores lock together into a glowing golden dome as shimmering echoes rise out of the dark to shield Harry’s escape.',
    moods: ['Epic', 'Sacred', 'Melancholic'],
  },
  'hp-4-ch35': {
    summary:
      'Quiet horror unfolds inside Moody’s office until three drops of gleaming truth serum expose the hidden traitor.',
    moods: ['Tense', 'Dark', 'Mysterious'],
  },
  'hp-4-ch36': {
    summary:
      'In the hushed hospital wing, old fractures widen and Dumbledore begins quietly gathering allies before the coming storm.',
    moods: ['Melancholic', 'Sacred', 'Tense'],
  },
  'hp-4-ch37': {
    summary:
      'Candles burn low in a somber Great Hall as the school raises their glasses in remembrance and boards the train toward an uncertain summer.',
    moods: ['Melancholic', 'Nostalgic', 'Warm'],
  },

  // ---------------- Book 5: Order of the Phoenix (38 chapters) ----------------
  'hp-5-ch1': {
    summary:
      'Heat shimmers off quiet Privet Drive until unnatural darkness swallows a suburban alleyway and frost snaps over the night air.',
    moods: ['Dark', 'Tense', 'Nocturnal'],
  },
  'hp-5-ch2': {
    summary:
      'Owl after owl bursts through the kitchen window with urgent warnings as the Dursleys’ living room erupts in panic.',
    moods: ['Tense', 'Nocturnal', 'Mysterious'],
  },
  'hp-5-ch3': {
    summary:
      'Shadows part in Harry’s bedroom as an escort of broom-riding wizards whisks him high over London’s twinkling skyline.',
    moods: ['Nocturnal', 'Adventurous', 'Wonder'],
  },
  'hp-5-ch4': {
    summary:
      'Hidden between ordinary town houses lies dimly lit Number Twelve, Grimmauld Place, humming with hushed voices and secret meetings.',
    moods: ['Mysterious', 'Nocturnal', 'Warm'],
  },
  'hp-5-ch5': {
    summary:
      'Over a candlelit supper in the basement kitchen, Harry fights to learn what the Order has been guarding in the dark.',
    moods: ['Tense', 'Warm', 'Mysterious'],
  },
  'hp-5-ch6': {
    summary:
      'Dusty curtains, doxy infestations, and a scorched family tapestry reveal the shadowed history of the House of Black.',
    moods: ['Dark', 'Mysterious', 'Melancholic'],
  },
  'hp-5-ch7': {
    summary:
      'A red telephone box sinks beneath London into the towering, gleaming green-tiled atrium of the Ministry of Magic.',
    moods: ['Mysterious', 'Wonder', 'Tense'],
  },
  'hp-5-ch8': {
    summary:
      'In a cavernous dungeon courtroom, stern Ministry voices press against Harry until Dumbledore calmly steps into the shadows.',
    moods: ['Tense', 'Dark', 'Sacred'],
  },
  'hp-5-ch9': {
    summary:
      'A joyful celebratory evening around Grimmauld Place softens briefly before quiet worry creeps over Mrs. Weasley upstairs.',
    moods: ['Warm', 'Melancholic', 'Cozy'],
  },
  'hp-5-ch10': {
    summary:
      'Radish earrings and an upside-down magazine introduce dreamy Luna Lovegood aboard a tense train heading back to Hogwarts.',
    moods: ['Whimsical', 'Mysterious', 'Warm'],
  },
  'hp-5-ch11': {
    summary:
      'A solemn, cautionary warning echoes from the Sorting Hat before a sugary pink cardigan interrupts Dumbledore’s start-of-term feast.',
    moods: ['Mysterious', 'Tense', 'Whimsical'],
  },
  'hp-5-ch12': {
    summary:
      'Whispered hallway hostility shadows Harry’s return as Umbridge replaces practical spells with dry pink-covered textbooks.',
    moods: ['Tense', 'Whimsical', 'Melancholic'],
  },
  'hp-5-ch13': {
    summary:
      'A silent, lamp-lit office lined with kitten plates hides a cruel detention quill that leaves its mark in quiet defiance.',
    moods: ['Dark', 'Tense', 'Nocturnal'],
  },
  'hp-5-ch14': {
    summary:
      'Warm firelight in the Gryffindor common room flickers with a familiar voice from the embers—offering comfort and a stark warning.',
    moods: ['Cozy', 'Nocturnal', 'Melancholic'],
  },
  'hp-5-ch15': {
    summary:
      'Clipboards and whispered inspections interrupt every lesson as Umbridge tightens her pink-wrapped grip over Hogwarts.',
    moods: ['Tense', 'Whimsical', 'Mysterious'],
  },
  'hp-5-ch16': {
    summary:
      'Inside the dusty, candlelit Hog’s Head pub, a determined circle of students gathers quietly to learn real defense magic.',
    moods: ['Cozy', 'Mysterious', 'Warm'],
  },
  'hp-5-ch17': {
    summary:
      'Hammered decrees multiply across the Entrance Hall wall as the secret club searches for a safe hidden room.',
    moods: ['Tense', 'Mysterious', 'Nocturnal'],
  },
  'hp-5-ch18': {
    summary:
      'A gleaming door materializes on a blank corridor wall, opening into the Room of Requirement as Dumbledore’s Army begins training.',
    moods: ['Wonder', 'Warm', 'Adventurous'],
  },
  'hp-5-ch19': {
    summary:
      'Fierce Quidditch cheers turn bitter after a stinging brawl leaves Harry grounded under a harsh lifetime ban.',
    moods: ['Tense', 'Melancholic', 'Epic'],
  },
  'hp-5-ch20': {
    summary:
      'Behind drawn curtains in Hagrid’s hut, bruised and snow-dusted, the giant keeper recounts his long, perilous mission into the mountains.',
    moods: ['Cozy', 'Melancholic', 'Adventurous'],
  },
  'hp-5-ch21': {
    summary:
      'A terrifying, razor-sharp nightmare shatters Harry’s sleep at midnight, propelling him urgently to Dumbledore’s office.',
    moods: ['Dark', 'Nocturnal', 'Tense'],
  },
  'hp-5-ch22': {
    summary:
      'Through a dusty department-store dummy in London, the Weasleys and Harry enter the bustling white wards of St. Mungo’s.',
    moods: ['Warm', 'Melancholic', 'Mysterious'],
  },
  'hp-5-ch23': {
    summary:
      'A bittersweet Christmas morning unfolds in quiet hospital corridors where old memories and silent grief sit side by side.',
    moods: ['Melancholic', 'Cozy', 'Sacred'],
  },
  'hp-5-ch24': {
    summary:
      'Late at night in Snape’s cold dungeon office, Harry struggles to guard his mind against sharp, flickering intrusions.',
    moods: ['Dark', 'Nocturnal', 'Tense'],
  },
  'hp-5-ch25': {
    summary:
      'In a quiet sunlit tea shop in Hogsmeade, a blunt interview sets Harry’s truth racing through the wizarding world.',
    moods: ['Cozy', 'Tense', 'Warm'],
  },
  'hp-5-ch26': {
    summary:
      'Whispered excitement sweeps the halls over Harry’s magazine interview before a tearful dismissal echoes across the Entrance Hall.',
    moods: ['Melancholic', 'Warm', 'Tense'],
  },
  'hp-5-ch27': {
    summary:
      'Silver hooves shine beneath clear stars when Firenze teaches Divination before the hidden Army room is abruptly breached.',
    moods: ['Wonder', 'Tense', 'Nocturnal'],
  },
  'hp-5-ch28': {
    summary:
      'A stolen glimpse inside Snape’s Pensieve exposes a painful sunlit memory by the lake that changes how Harry sees his father.',
    moods: ['Melancholic', 'Nostalgic', 'Tense'],
  },
  'hp-5-ch29': {
    summary:
      'Sparks of defiance burst into blazing dragon fireworks down the corridors as Fred and George plan their unforgettable exit.',
    moods: ['Adventurous', 'Whimsical', 'Epic'],
  },
  'hp-5-ch30': {
    summary:
      'Beneath cheering roars during the Quidditch final, Hagrid leads Harry and Hermione deep into the trees to meet his giant secret.',
    moods: ['Adventurous', 'Mysterious', 'Warm'],
  },
  'hp-5-ch31': {
    summary:
      'Scratching quills fill a hushed Great Hall during grueling exams until a fiery midnight flash disrupts the Astronomy tower.',
    moods: ['Tense', 'Nocturnal', 'Dark'],
  },
  'hp-5-ch32': {
    summary:
      'A desperate glance through roaring green fireplace embers sends Harry hurtling toward the forbidden edge of the forest.',
    moods: ['Tense', 'Dark', 'Nocturnal'],
  },
  'hp-5-ch33': {
    summary:
      'Umbridge’s authority unravels among furious centaurs before invisible winged Thestrals carry six students skyward into the night.',
    moods: ['Epic', 'Nocturnal', 'Adventurous'],
  },
  'hp-5-ch34': {
    summary:
      'Endless shelves of faintly glowing glass orbs line the silent black cavern deep beneath the Ministry of Magic.',
    moods: ['Mysterious', 'Dark', 'Tense'],
  },
  'hp-5-ch35': {
    summary:
      'Sparks and shattering prophecy glass echo inside a stone amphitheater where a shimmering tattered veil swallows silence whole.',
    moods: ['Epic', 'Dark', 'Melancholic'],
  },
  'hp-5-ch36': {
    summary:
      'Marble statues spring to life inside the gleaming Atrium as Dumbledore calmly faces Voldemort beneath shattering fountain glass.',
    moods: ['Epic', 'Sacred', 'Dark'],
  },
  'hp-5-ch37': {
    summary:
      'Morning light creeps into Dumbledore’s office as quiet grief and the heavy truth of a long-hidden prophecy are finally spoken.',
    moods: ['Melancholic', 'Sacred', 'Quiet'],
  },
  'hp-5-ch38': {
    summary:
      'A hushed, sunlit walk along the castle grounds with Luna brings gentle peace before Harry boards the train into a changed world.',
    moods: ['Melancholic', 'Nostalgic', 'Warm'],
  },

  // ---------------- Book 6: Half-Blood Prince (30 chapters) ----------------
  'hp-6-ch1': {
    summary:
      'In a rain-drenched Westminster office, an anxious Muggle Prime Minister listens as paintings whisper of a dark visitor stepping from the flames.',
    moods: ['Rainy', 'Dark', 'Mysterious'],
  },
  'hp-6-ch2': {
    summary:
      'Along a winding brick mill town street at dusk, flickering firelight witnesses a binding, glowing golden Unbreakable Vow.',
    moods: ['Dark', 'Nocturnal', 'Tense'],
  },
  'hp-6-ch3': {
    summary:
      'Dumbledore arrives casually at Privet Drive with sharp polite charm and an unexpected legacy left in Grimmauld Place.',
    moods: ['Nocturnal', 'Whimsical', 'Warm'],
  },
  'hp-6-ch4': {
    summary:
      'An armchair disguising a clever old wizard unfolds in a cluttered sitting room before Harry receives his first hint of private lessons.',
    moods: ['Nocturnal', 'Whimsical', 'Mysterious'],
  },
  'hp-6-ch5': {
    summary:
      'Warm butterbeer and wedding gossip brighten the Burrow’s crowded kitchen even as dark headlines cast shadows over the table.',
    moods: ['Cozy', 'Warm', 'Whimsical'],
  },
  'hp-6-ch6': {
    summary:
      'Half the shops stand shuttered along Diagon Alley as the trio slips under the Cloak behind Malfoy into gloomy Borgin and Burkes.',
    moods: ['Dark', 'Mysterious', 'Tense'],
  },
  'hp-6-ch7': {
    summary:
      'Lantern-lit train compartments host Slughorn’s velvet-cushioned lunch before an unseen kick leaves Harry staring at a receding station.',
    moods: ['Mysterious', 'Tense', 'Nocturnal'],
  },
  'hp-6-ch8': {
    summary:
      'Bloodied and late to the Start-of-Term feast, Harry watches a long-awaited appointment finally land in Snape’s pale hands.',
    moods: ['Dark', 'Tense', 'Melancholic'],
  },
  'hp-6-ch9': {
    summary:
      'Golden Liquid Luck shimmers on the dungeon desk as a battered, scribbled-in Potions book whispers brilliant shortcuts in neat ink.',
    moods: ['Mysterious', 'Wonder', 'Cozy'],
  },
  'hp-6-ch10': {
    summary:
      'A swirling Pensieve plunges Harry into a tangled, shadowed cottage where the bleak roots of Tom Riddle’s ancestry linger.',
    moods: ['Dark', 'Mysterious', 'Melancholic'],
  },
  'hp-6-ch11': {
    summary:
      'Bright autumn practice skies lift spirits as Hermione quietly bends the rules to help Ron claim his place at the hoops.',
    moods: ['Warm', 'Adventurous', 'Whimsical'],
  },
  'hp-6-ch12': {
    summary:
      'A swirling snowstorm sweeps Hogsmeade when a shriek pierces the lane and a cursed opal necklace tumbles into the slush.',
    moods: ['Dark', 'Tense', 'Rainy'],
  },
  'hp-6-ch13': {
    summary:
      'In a stern gray London orphanage long ago, Dumbledore first meets a calm, fiercely proud boy with unsettling magic.',
    moods: ['Mysterious', 'Melancholic', 'Dark'],
  },
  'hp-6-ch14': {
    summary:
      'A sly drop of imaginary gold nerves fuels Ron’s soaring Quidditch triumph while unspoken feelings tangle across the common room.',
    moods: ['Warm', 'Epic', 'Whimsical'],
  },
  'hp-6-ch15': {
    summary:
      'Crimson velvet drapes and glittering chandeliers frame Slughorn’s Christmas party while hushed shadows linger down the hallway.',
    moods: ['Nocturnal', 'Mysterious', 'Tense'],
  },
  'hp-6-ch16': {
    summary:
      'A wintry morning around the Burrow’s hearth grows tense before flames erupt through the dark reeds surrounding the orchard.',
    moods: ['Cozy', 'Tense', 'Dark'],
  },
  'hp-6-ch17': {
    summary:
      'Swirling white fog obscures a crucial altered memory inside Dumbledore’s basin, pointing Harry toward Slughorn’s secret.',
    moods: ['Mysterious', 'Nocturnal', 'Melancholic'],
  },
  'hp-6-ch18': {
    summary:
      'A harmless box of birthday chocolates goes dangerously awry, turning a snowy Saturday into a frantic race to the hospital wing.',
    moods: ['Tense', 'Dark', 'Warm'],
  },
  'hp-6-ch19': {
    summary:
      'Two discreet house-elves trail Malfoy across the castle as Harry frets over a blank spot appearing and vanishing on the Map.',
    moods: ['Mysterious', 'Whimsical', 'Nocturnal'],
  },
  'hp-6-ch20': {
    summary:
      'In a dim shop and a later candlelit office, polite ambition masks an unsettling hunger for immortality and lost relics.',
    moods: ['Dark', 'Mysterious', 'Melancholic'],
  },
  'hp-6-ch21': {
    summary:
      'Hidden behind blank stone on the seventh floor, a shifting cathedral of cast-off clutter conceals Malfoy’s solitary secret.',
    moods: ['Mysterious', 'Nocturnal', 'Tense'],
  },
  'hp-6-ch22': {
    summary:
      'Sipping Liquid Luck under silver dusk light, Harry strolls serenely to Hagrid’s hut to bury Aragog and gently unlock a heavy truth.',
    moods: ['Melancholic', 'Warm', 'Sacred'],
  },
  'hp-6-ch23': {
    summary:
      'Candlelight flickers across Dumbledore’s quiet study as the devastating nature of the Horcruxes—and how to destroy them—is laid bare.',
    moods: ['Sacred', 'Dark', 'Mysterious'],
  },
  'hp-6-ch24': {
    summary:
      'Water splashes across a flooded bathroom during a fierce duel whose jagged cost echoes quietly against a roaring Gryffindor win.',
    moods: ['Dark', 'Tense', 'Warm'],
  },
  'hp-6-ch25': {
    summary:
      'Stumbling upon an old chilling truth on the stairs, Harry hurries into Dumbledore’s office as both set off beneath the night sky.',
    moods: ['Tense', 'Nocturnal', 'Epic'],
  },
  'hp-6-ch26': {
    summary:
      'Black waves thunder against a jagged cliff cave where a pale green basin and a silent dark lake demand a heartbreaking price.',
    moods: ['Dark', 'Tense', 'Sacred'],
  },
  'hp-6-ch27': {
    summary:
      'Beneath a glowing green skull high above the tallest rampart, silence and shock unfold atop the Astronomy Tower.',
    moods: ['Dark', 'Melancholic', 'Epic'],
  },
  'hp-6-ch28': {
    summary:
      'Flames roar around Hagrid’s hut as Harry races across the dark grounds to confront the fleeing Half-Blood Prince.',
    moods: ['Epic', 'Dark', 'Tense'],
  },
  'hp-6-ch29': {
    summary:
      'Grief hangs silently in the hospital wing before a piercing, soaring phoenix lament sweeps across the darkened lake and hills.',
    moods: ['Melancholic', 'Sacred', 'Nocturnal'],
  },
  'hp-6-ch30': {
    summary:
      'Under bright summer blue skies by the lake, Hogwarts bids farewell to its greatest headmaster as Harry vows to walk ahead.',
    moods: ['Sacred', 'Melancholic', 'Nostalgic'],
  },

  // ---------------- Book 7: Deathly Hallows (37 chapters) ----------------
  'hp-7-ch1': {
    summary:
      'Along a high hedged lane to Malfoy Manor, dark figures gather at a pale dining table while the shadow of war settles over Britain.',
    moods: ['Dark', 'Nocturnal', 'Tense'],
  },
  'hp-7-ch2': {
    summary:
      'Quietly packing his trunk at Privet Drive, Harry reads an old obituary and catches a brief unsettling gleam in a cracked mirror.',
    moods: ['Melancholic', 'Nostalgic', 'Mysterious'],
  },
  'hp-7-ch3': {
    summary:
      'An unexpected quiet goodbye echoes across the tidy hallway as Dudley and Harry shake hands before the Dursleys vanish into the dusk.',
    moods: ['Melancholic', 'Warm', 'Nostalgic'],
  },
  'hp-7-ch4': {
    summary:
      'Seven identical Harrys roar upward from Privet Drive into a blazing storm of green curses across the summer night sky.',
    moods: ['Epic', 'Nocturnal', 'Tense'],
  },
  'hp-7-ch5': {
    summary:
      'Bruised and breathless behind the Burrow’s wards, the survivors wait anxiously in the dark to count who made it home.',
    moods: ['Melancholic', 'Tense', 'Nocturnal'],
  },
  'hp-7-ch6': {
    summary:
      'Warm garden chores and hushed secret planning fill the final sunlit days inside the Burrow before the trio departs.',
    moods: ['Cozy', 'Warm', 'Mysterious'],
  },
  'hp-7-ch7': {
    summary:
      'Around the lamplit kitchen table, the Minister unseals three puzzling heirlooms from Dumbledore’s will—a Deluminator, a book, and a Snitch.',
    moods: ['Mysterious', 'Tense', 'Sacred'],
  },
  'hp-7-ch8': {
    summary:
      'Golden silk canopies and floating lanterns illuminate Bill and Fleur’s joyful wedding until a silver lynx shatters the night.',
    moods: ['Warm', 'Wonder', 'Tense'],
  },
  'hp-7-ch9': {
    summary:
      'Running through London’s neon night, Harry, Ron, and Hermione narrowly escape a tense café ambush and slip into Grimmauld Place.',
    moods: ['Nocturnal', 'Tense', 'Dark'],
  },
  'hp-7-ch10': {
    summary:
      'Up in Regulus Black’s quiet bedroom, the trio pieces together a heartbreaking tale of sacrifice through Kreacher’s trembling voice.',
    moods: ['Melancholic', 'Mysterious', 'Sacred'],
  },
  'hp-7-ch11': {
    summary:
      'A sleek silver-eyed visitor drops chilling news at the kitchen table as Harry faces the lonely weight of their mission.',
    moods: ['Tense', 'Mysterious', 'Dark'],
  },
  'hp-7-ch12': {
    summary:
      'Beneath cold stone statues, the disguised trio descends into an oppressive, fear-soaked Ministry of Magic.',
    moods: ['Dark', 'Tense', 'Mysterious'],
  },
  'hp-7-ch13': {
    summary:
      'Inside a freezing basement courtroom lined with hovering Dementors, Harry breaks cover to seize the golden locket.',
    moods: ['Dark', 'Tense', 'Epic'],
  },
  'hp-7-ch14': {
    summary:
      'Sparks erupt down swirling corridors as the trio flees straight into dark woods, cutting off their last safe London shelter.',
    moods: ['Tense', 'Adventurous', 'Rainy'],
  },
  'hp-7-ch15': {
    summary:
      'Cold autumn rain beats against the canvas tent as weariness and the locket’s whisper drive a painful rift between best friends.',
    moods: ['Rainy', 'Melancholic', 'Tense'],
  },
  'hp-7-ch16': {
    summary:
      'Soft church bells ring through falling Christmas snow in Godric’s Hollow, where Harry stands quietly beside his parents’ graves.',
    moods: ['Melancholic', 'Sacred', 'Cozy'],
  },
  'hp-7-ch17': {
    summary:
      'Dusty candlelight flickers inside Bathilda’s cottage before a terrifying trap forces a desperate leap through shattered winter glass.',
    moods: ['Dark', 'Tense', 'Nocturnal'],
  },
  'hp-7-ch18': {
    summary:
      'Waking beside snowy pines with a broken wand, Harry reads painful forgotten letters that shatter his image of Dumbledore.',
    moods: ['Melancholic', 'Nocturnal', 'Mysterious'],
  },
  'hp-7-ch19': {
    summary:
      'A luminous silver doe glides between frosty forest trees, leading Harry beneath an icy pool to the sword—and Ron’s return.',
    moods: ['Wonder', 'Nocturnal', 'Sacred'],
  },
  'hp-7-ch20': {
    summary:
      'Climbing a winding hill at dusk, Harry, Ron, and Hermione knock on a black rook-shaped cottage overlooking the valley.',
    moods: ['Mysterious', 'Cozy', 'Nocturnal'],
  },
  'hp-7-ch21': {
    summary:
      'In a quiet firelit parlor, Hermione reads aloud the ancient fable of three brothers who crossed a bridge and met Death.',
    moods: ['Sacred', 'Mysterious', 'Nocturnal'],
  },
  'hp-7-ch22': {
    summary:
      'Realization dawns fast around a smoking hearth as Harry pieces together the legend of the cloak, the stone, and the wand.',
    moods: ['Tense', 'Mysterious', 'Dark'],
  },
  'hp-7-ch23': {
    summary:
      'Captured inside Malfoy Manor’s shadowed cellar, desperate courage and a timely popping arrival spark a breathless escape.',
    moods: ['Dark', 'Tense', 'Epic'],
  },
  'hp-7-ch24': {
    summary:
      'Salt wind sweeps over lonely seaside dunes as Harry kneels beside a quiet grave and listens to Ollivander’s hushed lore.',
    moods: ['Melancholic', 'Sacred', 'Rainy'],
  },
  'hp-7-ch25': {
    summary:
      'Sunlight catches white seashells along Shell Cottage as secret heist plans form beside the rising tide and a new life begins.',
    moods: ['Warm', 'Melancholic', 'Mysterious'],
  },
  'hp-7-ch26': {
    summary:
      'Pale marble halls lead downward by rattling minecart into an echoing vault guarded by cascading flames and a blinded dragon.',
    moods: ['Epic', 'Tense', 'Dark'],
  },
  'hp-7-ch27': {
    summary:
      'A golden goblet clutched tight, Harry, Ron, and Hermione burst skyward into open air before setting course toward Hogwarts.',
    moods: ['Epic', 'Adventurous', 'Wonder'],
  },
  'hp-7-ch28': {
    summary:
      'Above the Hog’s Head hearth, a blue-eyed mirror finally reveals its guardian as a hidden tunnel swings open to the castle.',
    moods: ['Nocturnal', 'Warm', 'Mysterious'],
  },
  'hp-7-ch29': {
    summary:
      'Silent shadows move inside Ravenclaw Tower as long-missed faces gather in the dark and a spark of battle ignites.',
    moods: ['Mysterious', 'Tense', 'Warm'],
  },
  'hp-7-ch30': {
    summary:
      'Stone shields clash inside the Great Hall as professors defend the school and send Snape soaring out into the night.',
    moods: ['Epic', 'Tense', 'Nocturnal'],
  },
  'hp-7-ch31': {
    summary:
      'Ancient castle walls tremble beneath protective enchantments as Hogwarts braces for its final, unforgettable midnight stand.',
    moods: ['Epic', 'Dark', 'Sacred'],
  },
  'hp-7-ch32': {
    summary:
      'Flickering torchlight inside the Shrieking Shack reveals a cold betrayal and a fading voice offering silvery final memories.',
    moods: ['Dark', 'Melancholic', 'Sacred'],
  },
  'hp-7-ch33': {
    summary:
      'In the stillness of the Pensieve, decades of quiet devotion, sacrifice, and hidden truth finally unfold for Harry to see.',
    moods: ['Melancholic', 'Sacred', 'Nostalgic'],
  },
  'hp-7-ch34': {
    summary:
      'Under ancient starlit canopy in the Forbidden Forest, Harry closes his fingers around the Snitch and walks calmly beside loved ones.',
    moods: ['Sacred', 'Melancholic', 'Nocturnal'],
  },
  'hp-7-ch35': {
    summary:
      'Soft pearl mist parts into a serene sunlit railway station where Dumbledore waits quietly with answers and a gentle choice.',
    moods: ['Sacred', 'Wonder', 'Warm'],
  },
  'hp-7-ch36': {
    summary:
      'Dawn breaks through shattered Great Hall windows as final wands rise in silence, ending the long night with relief and tears.',
    moods: ['Epic', 'Sacred', 'Warm'],
  },
  'hp-7-ch37': {
    summary:
      'Autumn steam curls softly across Platform Nine and Three-Quarters nineteen years later as a new generation waves from the train.',
    moods: ['Nostalgic', 'Warm', 'Wonder'],
  },
};
