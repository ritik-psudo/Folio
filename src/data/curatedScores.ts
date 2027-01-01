export interface EmotionalBeat {
  stage: 'Opening' | 'Turning Point' | 'Ending' | string;
  description: string;
  mood: string;
  energy: string;
  tension: string;
  setting: string;
  timeOfDay: string;
}

export interface CuratedTrackSpec {
  order: number;
  beat: string;
  title: string;
  composer: string;
  album: string;
  reason: string;
  instrumental: boolean;
  isOfficialOst: boolean;
}

export interface ChapterScorePlan {
  beats: EmotionalBeat[];
  tracks: CuratedTrackSpec[];
}

/**
 * Spoiler-free, music-supervisor chapter scores for starter chapters.
 * Used out of the box (no API key needed) and as a benchmark for Gemini AI scoring.
 */
export const CURATED_CHAPTER_SCORES: Record<string, ChapterScorePlan> = {
  'hp-1-ch1': {
    beats: [
      {
        stage: 'Opening',
        description:
          'Ordinary Mr. Dursley notices owls, cloaked strangers, and a tabby cat reading a map on a quiet suburban street.',
        mood: 'Curious & subtly uncanny',
        energy: 'Low',
        tension: 'Mild',
        setting: 'Privet Drive, Little Whinging',
        timeOfDay: 'Overcast morning to dusk',
      },
      {
        stage: 'Turning Point',
        description:
          'Dumbledore arrives after dark, extinguishes the streetlamps with his Put-Outer, and reveals to McGonagall what happened at Godric’s Hollow.',
        mood: 'Hushed, nocturnal & mysterious',
        energy: 'Low',
        tension: 'Quietly solemn',
        setting: 'Empty moonlit street outside No. 4',
        timeOfDay: 'Deep night',
      },
      {
        stage: 'Ending',
        description:
          'Hagrid descends on a flying motorcycle and places baby Harry softly on the doorstep with a letter pinned to his blankets.',
        mood: 'Gentle, magical & bittersweet',
        energy: 'Soft & tender',
        tension: 'Warm release',
        setting: 'Doorstep of Number Four, Privet Drive',
        timeOfDay: 'Late night / near midnight',
      },
    ],
    tracks: [
      {
        order: 1,
        beat: 'Opening',
        title: 'The Arrival of Baby Harry',
        composer: 'John Williams',
        album: "Harry Potter and the Philosopher's Stone (OST)",
        reason:
          'Gentle, magical and hushed — written directly for this chapter’s moonlit arrival on Privet Drive.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 2,
        beat: 'Opening',
        title: 'Prologue: Book I and the Escape from the Dursleys',
        composer: 'John Williams',
        album: "Harry Potter and the Philosopher's Stone (OST)",
        reason:
          'Soft celesta hints at something extraordinary hiding just beneath ordinary suburban daylight.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 3,
        beat: 'Opening',
        title: 'The Sorcerer’s Stone',
        composer: 'John Williams',
        album: "Harry Potter and the Philosopher's Stone (OST)",
        reason:
          'Unsettling yet restrained woodwinds underscore the strange owls and whispered rumors without spoiling later danger.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 4,
        beat: 'Turning Point',
        title: 'Dumbledore’s Army',
        composer: 'Nicholas Hooper',
        album: 'Harry Potter and the Order of the Phoenix (OST)',
        reason:
          'Quietly whimsical plucked strings capture Dumbledore slipping onto the dark street unnoticed.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 5,
        beat: 'Turning Point',
        title: 'A Window to the Past',
        composer: 'John Williams',
        album: 'Harry Potter and the Prisoner of Azkaban (OST)',
        reason:
          'Delicate recorder and harp carry the bittersweet weight of McGonagall and Dumbledore’s midnight conversation.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 6,
        beat: 'Turning Point',
        title: 'Dawn',
        composer: 'Dario Marianelli',
        album: 'Pride & Prejudice (OST)',
        reason:
          'Spare, contemplative piano lets the stillness of an empty English street breathe between lines of dialogue.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 7,
        beat: 'Ending',
        title: 'Hagrid the Professor',
        composer: 'John Williams',
        album: 'Harry Potter and the Prisoner of Azkaban (OST)',
        reason:
          'Warm low woodwinds reflect Hagrid’s oversized gentleness as he cradles the sleeping baby.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 8,
        beat: 'Ending',
        title: 'Leaving Hogwarts',
        composer: 'John Williams',
        album: "Harry Potter and the Philosopher's Stone (OST)",
        reason:
          'Tender, lullaby-like strings close the chapter with quiet hope as Dumbledore whispers good luck to Harry.',
        instrumental: true,
        isOfficialOst: true,
      },
    ],
  },
  'hob-ch1': {
    beats: [
      {
        stage: 'Opening',
        description:
          'Bilbo Baggins enjoys a calm morning smoking pipe-weed outside his cozy round green door at Bag End.',
        mood: 'Warm, idyllic & unhurried',
        energy: 'Low',
        tension: 'None',
        setting: 'Bag End, The Shire',
        timeOfDay: 'Bright morning',
      },
      {
        stage: 'Turning Point',
        description:
          'Gandalf arrives and thirteen dwarves steadily knock on the door, filling the pantry and parlour with boisterous energy.',
        mood: 'Lively, bustling & folkloric',
        energy: 'Medium',
        tension: 'Playful',
        setting: 'Parlour & dining hall of Bag End',
        timeOfDay: 'Evening',
      },
      {
        stage: 'Ending',
        description:
          'By dying firelight the dwarves hum their deep, ancient song of the Misty Mountains, stirring an unexpected longing in Bilbo.',
        mood: 'Wistful, ancient & mysterious',
        energy: 'Low-to-building',
        tension: 'Quiet awe',
        setting: 'Firelit parlour',
        timeOfDay: 'Late night',
      },
    ],
    tracks: [
      {
        order: 1,
        beat: 'Opening',
        title: 'Concerning Hobbits',
        composer: 'Howard Shore',
        album: 'The Lord of the Rings: The Fellowship of the Ring (OST)',
        reason:
          'Sunlit tin whistle and fiddle paint the exact warmth and comfort of Bilbo’s Shire morning.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 2,
        beat: 'Opening',
        title: 'My Dear Frodo',
        composer: 'Howard Shore',
        album: 'The Hobbit: An Unexpected Journey (OST)',
        reason:
          'Nostalgic hearthside strings fit the opening description of hobbit-holes and quiet respectability.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 3,
        beat: 'Opening',
        title: 'Bag End',
        composer: 'Howard Shore',
        album: 'The Lord of the Rings: The Fellowship of the Ring (OST)',
        reason:
          'Relaxed acoustic textures mirror Bilbo’s contented pipe-smoke conversation on the porch.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 4,
        beat: 'Turning Point',
        title: 'An Unexpected Party',
        composer: 'Howard Shore',
        album: 'The Hobbit: An Unexpected Journey (OST)',
        reason:
          'Scored directly for the dwarves crowding into Bilbo’s hallway and rattling his best china.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 5,
        beat: 'Turning Point',
        title: 'Axe or Sword?',
        composer: 'Howard Shore',
        album: 'The Hobbit: An Unexpected Journey (OST)',
        reason:
          'Brisk, earnest folk motifs underscore the map-spreading and talk of adventure over supper.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 6,
        beat: 'Ending',
        title: 'Misty Mountains (Instrumental)',
        composer: 'Howard Shore',
        album: 'The Hobbit: An Unexpected Journey (OST)',
        reason:
          'Low, resonant horns capture the dwarves’ ancient longing for their lost home without distracting vocals.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 7,
        beat: 'Ending',
        title: 'The World Is Ahead',
        composer: 'Howard Shore',
        album: 'The Hobbit: An Unexpected Journey (OST)',
        reason:
          'Gentle rising strings mirror the first spark of wonder taking root in Bilbo’s Tookish side.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 8,
        beat: 'Ending',
        title: 'The Road Goes Ever On (Pt. 1)',
        composer: 'Howard Shore',
        album: 'The Lord of the Rings: The Fellowship of the Ring (OST)',
        reason:
          'Soft nocturnal stillness settles over Bag End before the journey begins the next dawn.',
        instrumental: true,
        isOfficialOst: true,
      },
    ],
  },
  'dune-ch1': {
    beats: [
      {
        stage: 'Opening',
        description:
          'Before departure from ocean-swept Caladan, Paul lies awake in stone halls shaped by rain and ancient lineage.',
        mood: 'Solemn, cool & anticipatory',
        energy: 'Low',
        tension: 'Subtle',
        setting: 'Castle Caladan',
        timeOfDay: 'Rainy night before dawn',
      },
      {
        stage: 'Turning Point',
        description:
          'Reverend Mother Gaius Helen Mohiam summons Paul and commands him to place his hand inside the dark box of pain.',
        mood: 'Hypnotic, severe & sacred',
        energy: 'Medium',
        tension: 'High',
        setting: 'Warm lamplit library chamber',
        timeOfDay: 'Night',
      },
      {
        stage: 'Ending',
        description:
          'Reciting the Litany Against Fear, Paul endures the Gom Jabbar and withdraws his hand alive, stepping toward Arrakis.',
        mood: 'Expansive, awe-struck & resolute',
        energy: 'Low-to-steady',
        tension: 'Controlled release',
        setting: 'Library, fading into desert visions',
        timeOfDay: 'Late night',
      },
    ],
    tracks: [
      {
        order: 1,
        beat: 'Opening',
        title: 'Dream of Arrakis',
        composer: 'Hans Zimmer',
        album: 'Dune (OST)',
        reason:
          'Sparse, atmospheric swells evoke Paul’s half-remembered desert dreams in the quiet of Caladan.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 2,
        beat: 'Opening',
        title: 'Herald of the Change',
        composer: 'Hans Zimmer',
        album: 'Dune (OST)',
        reason:
          'Ceremonial bass tones mirror the formal gravity of the coming royal move to Arrakis.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 3,
        beat: 'Opening',
        title: 'Rain',
        composer: 'Ryuichi Sakamoto',
        album: 'The Last Emperor (OST)',
        reason:
          'Measured, austere textures underscore ancient stone rooms and quiet aristocratic tension.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 4,
        beat: 'Turning Point',
        title: 'Gom Jabbar',
        composer: 'Hans Zimmer',
        album: 'Dune (OST)',
        reason:
          'Composed directly for the Reverend Mother’s test — tense pulses steady the Litany Against Fear.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 5,
        beat: 'Turning Point',
        title: 'Bene Gesserit',
        composer: 'Hans Zimmer',
        album: 'Dune (OST)',
        reason:
          'Otherworldly drones heighten the ancient mystery of the Sisterhood’s presence.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 6,
        beat: 'Turning Point',
        title: 'Time (Instrumental)',
        composer: 'Max Richter',
        album: 'On the Nature of Daylight (Single)',
        reason:
          'Slow, hypnotic strings mirror sheer willpower holding steady against mounting pain.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 7,
        beat: 'Ending',
        title: "Paul's Dream",
        composer: 'Hans Zimmer',
        album: 'Dune (OST)',
        reason:
          'Opens the horizon toward Arrakis with mythic scale while staying free of distracting lyrics.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 8,
        beat: 'Ending',
        title: 'Leaving Caladan',
        composer: 'Hans Zimmer',
        album: 'Dune (OST)',
        reason:
          'Bittersweet, resonant farewell closes the chapter on the edge of the unknown.',
        instrumental: true,
        isOfficialOst: true,
      },
    ],
  },
  'gat-ch1': {
    beats: [
      {
        stage: 'Opening',
        description:
          'Nick reflects on his father’s advice and settles into his modest cottage beside West Egg’s shimmering lawns.',
        mood: 'Reflective, warm & nostalgic',
        energy: 'Low',
        tension: 'None',
        setting: 'West Egg, Long Island',
        timeOfDay: 'Warm summer afternoon',
      },
      {
        stage: 'Turning Point',
        description:
          'A gilded dinner at Tom and Daisy Buchanan’s white-curtained mansion simmers with elegance and unspoken restlessness.',
        mood: 'Elegant, airy & subtly uneasy',
        energy: 'Medium-low',
        tension: 'Simmering',
        setting: 'Buchanan estate, East Egg',
        timeOfDay: 'Golden dusk',
      },
      {
        stage: 'Ending',
        description:
          'Returning home at night, Nick sees a lone man trembling with arms stretched toward a distant green light across the water.',
        mood: 'Dreamy, yearning & nocturnal',
        energy: 'Low',
        tension: 'Poignant mystery',
        setting: 'Dark lawn overlooking the bay',
        timeOfDay: 'Midnight',
      },
    ],
    tracks: [
      {
        order: 1,
        beat: 'Opening',
        title: 'Gymnopédie No. 1',
        composer: 'Erik Satie',
        album: 'Piano Works',
        reason:
          'Wistful, unhurried piano frames Nick’s reflective opening narration in warm summer stillness.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 2,
        beat: 'Opening',
        title: 'Green Light (Instrumental Piano)',
        composer: 'Craig Armstrong',
        album: 'The Great Gatsby (Original Score)',
        reason:
          'Lush, shimmering strings match the sunlit illusion of Long Island’s gilded coast.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 3,
        beat: 'Turning Point',
        title: 'Waltz in C-sharp Minor Op. 64 No. 2',
        composer: 'Frédéric Chopin',
        album: 'Nocturnes & Waltzes',
        reason:
          'Graceful yet slightly brittle elegance echoes champagne glasses and polite tension at Daisy’s table.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 4,
        beat: 'Turning Point',
        title: 'Blue in Green',
        composer: 'Miles Davis',
        album: 'Kind of Blue',
        reason:
          'Muted trumpet and cool chords drift like a summer breeze through white linen curtains at dusk.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 5,
        beat: 'Turning Point',
        title: 'Hotel De Paris',
        composer: 'Craig Armstrong',
        album: 'The Great Gatsby (Original Score)',
        reason:
          'Restrained modern-classical harmony hints at unease beneath the Buchanan mansion’s beauty.',
        instrumental: true,
        isOfficialOst: true,
      },
      {
        order: 6,
        beat: 'Ending',
        title: 'Nocturne in E-flat Major Op. 9 No. 2',
        composer: 'Frédéric Chopin',
        album: 'Nocturnes',
        reason:
          'Romantic, silvery phrasing evokes dark water reflecting mansion lights across the bay.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 7,
        beat: 'Ending',
        title: 'Clair de Lune',
        composer: 'Claude Debussy',
        album: 'Suite bergamasque',
        reason:
          'Moonlit impressionism suspends time as Gatsby stretches out toward the trembling green beacon.',
        instrumental: true,
        isOfficialOst: false,
      },
      {
        order: 8,
        beat: 'Ending',
        title: 'Gatsby Believed in the Green Light',
        composer: 'Craig Armstrong',
        album: 'The Great Gatsby (Original Score)',
        reason:
          'Hushed, yearning orchestral resolution lingers cleanly at the close of the chapter.',
        instrumental: true,
        isOfficialOst: true,
      },
    ],
  },
};
