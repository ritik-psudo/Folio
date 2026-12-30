import type { Book } from '../types';

export function createSeedBooks(): Book[] {
  const now = Date.now();

  return [
    {
      id: 'book-hp-1',
      title: "Harry Potter and the Philosopher's Stone",
      author: 'J.K. Rowling',
      year: '1997',
      genre: 'Fantasy',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780747532743-M.jpg',
      goodreadsUrl:
        'https://www.goodreads.com/search?q=Harry+Potter+and+the+Philosopher%27s+Stone+J.K.+Rowling',
      workKey: '/works/OL82563W',
      description:
        'Rescued from the outrageous neglect of his aunt and uncle, a young boy with a great destiny proves his worth while attending Hogwarts School of Witchcraft and Wizardry.',
      spineColor: '#4f2027',
      accentColor: '#d9b174',
      createdAt: now - 400000,
      chapters: [
        {
          id: 'hp1-ch1',
          number: 1,
          title: 'The Boy Who Lived',
          summary:
            'A quiet, uncanny night on Privet Drive as cloaked wizards celebrate, Dumbledore extinguishes the streetlamps, and Hagrid arrives from the sky.',
          moods: ['Wonder', 'Nocturnal', 'Mysterious'],
          status: 'reading',
          readingNote:
            'Dim the desk lamp. Start "The Arrival of Baby Harry" right as Dumbledore checks his Put-Outer and the tabby cat transforms.',
          tracks: [
            {
              id: 'hp1-t1',
              title: 'The Arrival of Baby Harry',
              artist: 'John Williams',
              youtubeId: '',
              searchQuery: 'The Arrival of Baby Harry John Williams Harry Potter soundtrack',
              fitNote:
                'The exact score written for this chapter — hushed celesta twinkling like Privet Drive streetlamps fading out, blooming into quiet awe. Paste its link in the player above to listen.',
              moods: ['Wonder', 'Nocturnal', 'Nostalgic'],
              isFavorite: true,
              cues: [
                { id: 'cue-1', seconds: 0, label: 'Privet Drive at midnight' },
                { id: 'cue-2', seconds: 84, label: 'McGonagall & Dumbledore speak' },
                { id: 'cue-3', seconds: 175, label: 'Hagrid descends with baby Harry' },
              ],
              addedAt: now - 390000,
            },
            {
              id: 'hp1-t2',
              title: "Harry's Wondrous World (Extended Version)",
              artist: 'John Williams',
              youtubeId: 'yB-c85V8Zsg',
              searchQuery: "Harry's Wondrous World John Williams extended",
              fitNote:
                'Warm brass and twinkling celesta make an enchanting overture before reading page one — ready to play right now.',
              moods: ['Wonder', 'Whimsical', 'Warm'],
              cues: [
                { id: 'cue-4', seconds: 0, label: 'Celesta & strings opening' },
                { id: 'cue-5', seconds: 140, label: 'Full orchestral swell' },
              ],
              addedAt: now - 380000,
            },
            {
              id: 'hp1-t2b',
              title: 'Winter at Hogwarts Ambience & Music (3 Hours)',
              artist: 'Ambient Reading Soundscape',
              youtubeId: 'oE-pXV-G9aY',
              searchQuery: 'Winter at Hogwarts Ambience and Music Harry Potter',
              fitNote:
                'Long-form cozy snow & orchestra soundscape when you want uninterrupted reading across multiple chapters.',
              moods: ['Cozy', 'Nocturnal', 'Warm'],
              cues: [],
              addedAt: now - 375000,
            },
          ],
        },
        {
          id: 'hp1-ch2',
          number: 2,
          title: 'The Vanishing Glass',
          summary:
            "Ten years after Harry arrives at Privet Drive, Dudley's birthday trip to the zoo ends with Harry speaking to a boa constrictor and the tank glass mysteriously disappearing.",
          moods: ['Whimsical', 'Mysterious', 'Cozy'],
          status: 'unread',
          readingNote: 'Play something playful and curious for the reptile house conversation.',
          tracks: [
            {
              id: 'hp1-t3',
              title: 'Visit to the Zoo and Letters from Hogwarts',
              artist: 'John Williams',
              youtubeId: '',
              searchQuery: 'Harry Potter Visit to the Zoo and Letters from Hogwarts John Williams',
              fitNote:
                'Mischievous woodwinds capture the sudden vanishing glass and Dudley tumbling into the enclosure.',
              moods: ['Whimsical', 'Mysterious'],
              cues: [],
              addedAt: now - 370000,
            },
          ],
        },
        {
          id: 'hp1-ch3',
          number: 3,
          title: 'The Letters from No One',
          summary:
            'Emerald-ink letters addressed to the cupboard under the stairs overwhelm Number Four, driving Uncle Vernon to flee to a storm-lashed hut on a rock out at sea.',
          moods: ['Rainy', 'Tense', 'Mysterious'],
          status: 'unread',
          readingNote: 'Pairs brilliantly with distant thunder and rain ambience.',
          tracks: [
            {
              id: 'hp1-t4',
              title: 'Letters from Hogwarts',
              artist: 'John Williams',
              youtubeId: '',
              searchQuery: 'Letters from Hogwarts John Williams Harry Potter soundtrack',
              fitNote:
                'Restless strings mirror dozens of letters erupting out of the chimney as the storm closes in.',
              moods: ['Rainy', 'Tense'],
              cues: [],
              addedAt: now - 360000,
            },
          ],
        },
        {
          id: 'hp1-ch4',
          number: 4,
          title: 'The Keeper of the Keys',
          summary:
            'At midnight on Harry’s eleventh birthday, a giant knocks down the hut door, hands over a slightly squashed birthday cake, and tells Harry the truth: he is a wizard.',
          moods: ['Rainy', 'Wonder', 'Warm'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch5',
          number: 5,
          title: 'Diagon Alley',
          summary:
            'Bricks fold back behind the Leaky Cauldron into a bustling cobbled street of cauldrons, owls, Gringotts carts, and Ollivanders wand shop.',
          moods: ['Whimsical', 'Wonder', 'Adventurous'],
          status: 'unread',
          readingNote: 'Swap to a quieter track when Harry steps inside Ollivanders.',
          tracks: [
            {
              id: 'hp1-t5',
              title: 'Diagon Alley and the Gringotts Vault',
              artist: 'John Williams',
              youtubeId: '',
              searchQuery: 'Diagon Alley and the Gringotts Vault John Williams',
              fitNote:
                'Bright folk-like recorders and swirling strings bring the crooked shopfronts and clattering gold coins alive.',
              moods: ['Whimsical', 'Adventurous'],
              cues: [],
              addedAt: now - 350000,
            },
          ],
        },
        {
          id: 'hp1-ch6',
          number: 6,
          title: 'The Journey from Platform Nine and Three-Quarters',
          summary:
            'Harry runs straight at the barrier between Platforms 9 and 10, boards the scarlet Hogwarts Express, meets Ron and Hermione, and shares a pile of wizarding sweets.',
          moods: ['Adventurous', 'Warm', 'Nostalgic'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch7',
          number: 7,
          title: 'The Sorting Hat',
          summary:
            'Boats glide across the black lake to the glowing castle before the first-years enter the candlelit Great Hall and the Sorting Hat decides their Hogwarts houses.',
          moods: ['Wonder', 'Warm', 'Sacred'],
          status: 'unread',
          readingNote: '',
          tracks: [
            {
              id: 'hp1-t7',
              title: 'Entry into the Great Hall and the Banquet',
              artist: 'John Williams',
              youtubeId: '',
              searchQuery: 'Entry into the Great Hall and the Banquet John Williams',
              fitNote:
                'Luminous harp and soaring strings feel like stepping through the oak doors for the very first time.',
              moods: ['Wonder', 'Warm', 'Sacred'],
              cues: [],
              addedAt: now - 330000,
            },
          ],
        },
        {
          id: 'hp1-ch8',
          number: 8,
          title: 'The Potions Master',
          summary:
            'Harry’s first week of classes brings shifting staircases, a hostile dungeon lesson with Professor Snape, and news of a mysterious break-in at Gringotts Vault 713.',
          moods: ['Mysterious', 'Dark', 'Nocturnal'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch9',
          number: 9,
          title: 'The Midnight Duel',
          summary:
            'Harry discovers a natural gift for flying during Madam Hooch’s lesson, earns a place as Gryffindor’s Seeker, and stumbles upon Fluffy behind a locked third-floor door.',
          moods: ['Tense', 'Nocturnal', 'Adventurous'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch10',
          number: 10,
          title: "Hallowe'en",
          summary:
            'A mountain troll breaks into the dungeons during the feast, sending Harry and Ron racing to rescue Hermione and cementing their lifelong friendship.',
          moods: ['Dark', 'Tense', 'Whimsical'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch11',
          number: 11,
          title: 'Quidditch',
          summary:
            'High above the pitch in Harry’s debut match, his Nimbus 2000 begins bucking wildly until Hermione sets Snape’s cloak alight and Harry catches the Snitch.',
          moods: ['Epic', 'Adventurous', 'Tense'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch12',
          number: 12,
          title: 'The Mirror of Erised',
          summary:
            'During a snowy Christmas at Hogwarts, Harry unwraps his father’s Invisibility Cloak and finds a magnificent mirror that shows the deepest desire of the heart.',
          moods: ['Cozy', 'Melancholic', 'Wonder'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch13',
          number: 13,
          title: 'Nicolas Flamel',
          summary:
            'A Chocolate Frog card finally reveals the truth about the alchemist Nicolas Flamel, the Elixir of Life, and the Philosopher’s Stone hidden inside the castle.',
          moods: ['Mysterious', 'Nocturnal', 'Warm'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch14',
          number: 14,
          title: 'Norbert the Norwegian Ridgeback',
          summary:
            'Hagrid secretly hatches a baby dragon in his wooden hut, forcing the trio to smuggle Norbert up the tallest tower at midnight under the Invisibility Cloak.',
          moods: ['Nocturnal', 'Whimsical', 'Tense'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch15',
          number: 15,
          title: 'The Forbidden Forest',
          summary:
            'Serving detention beneath ancient silver-lit trees, Harry comes face to face with a hooded figure drinking unicorn blood before Firenze carries him to safety.',
          moods: ['Dark', 'Nocturnal', 'Mysterious'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch16',
          number: 16,
          title: 'Through the Trapdoor',
          summary:
            'Suspecting the Stone is about to be stolen, Harry, Ron, and Hermione descend through Devil’s Snare, winged keys, a giant chessboard, and a ring of purple fire.',
          moods: ['Epic', 'Tense', 'Dark'],
          status: 'unread',
          readingNote: '',
          tracks: [],
        },
        {
          id: 'hp1-ch17',
          number: 17,
          title: 'The Man with Two Faces',
          summary:
            'In the final chamber stands Professor Quirrell—not Snape—bearing Lord Voldemort beneath his turban, leading to a fiery showdown and a bittersweet farewell to Hogwarts.',
          moods: ['Epic', 'Nostalgic', 'Warm'],
          status: 'unread',
          readingNote: '',
          tracks: [
            {
              id: 'hp1-t17',
              title: 'Leaving Hogwarts',
              artist: 'John Williams',
              youtubeId: '',
              searchQuery: 'Leaving Hogwarts John Williams Harry Potter soundtrack',
              fitNote:
                'Tender strings carry Harry back onto the Hogwarts Express as Hagrid waves goodbye.',
              moods: ['Nostalgic', 'Warm', 'Melancholic'],
              cues: [],
              addedAt: now - 320000,
            },
          ],
        },
      ],
    },
    {
      id: 'book-hobbit',
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      year: '1937',
      genre: 'Fantasy',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780547928227-M.jpg',
      goodreadsUrl: 'https://www.goodreads.com/search?q=The+Hobbit+J.R.R.+Tolkien',
      workKey: '/works/OL262758W',
      description:
        'Whisked away from his peaceful hobbit-hole by Gandalf and thirteen dwarves, Bilbo Baggins sets out to reclaim the Lonely Mountain from Smaug the dragon.',
      spineColor: '#1f3b32',
      accentColor: '#d5bd8a',
      createdAt: now - 300000,
      chapters: [
        {
          id: 'hob-ch1',
          number: 1,
          title: 'An Unexpected Party',
          summary:
            'Smoke rings drifting over Bag End, thirteen hungry dwarves knocking on a round green door, and a low, deep song echoing through the parlour.',
          moods: ['Cozy', 'Nocturnal', 'Nostalgic'],
          status: 'unread',
          readingNote:
            'Pour tea first. Let "Misty Mountains" play when the dwarves pick up their harps and begin singing.',
          tracks: [
            {
              id: 'hob-t1',
              title: 'Misty Mountains',
              artist: 'Richard Armitage & The Dwarf Cast',
              youtubeId: 'HwPOyqnqNEw',
              searchQuery: 'Misty Mountains Hobbit soundtrack WaterTower Music',
              fitNote:
                'The deep, gravelly hearthside hum captures the exact longing for lost gold and cold caverns that sweeps over Bilbo.',
              moods: ['Nocturnal', 'Melancholic', 'Epic'],
              isFavorite: true,
              cues: [
                { id: 'cue-hob-1', seconds: 0, label: 'Firelight humming begins' },
                { id: 'cue-hob-2', seconds: 60, label: 'Dwarf chorus enters' },
              ],
              addedAt: now - 290000,
            },
            {
              id: 'hob-t2',
              title: 'Concerning Hobbits',
              artist: 'Howard Shore',
              youtubeId: '',
              searchQuery: 'Concerning Hobbits Howard Shore official audio',
              fitNote:
                'For the sunlit opening pages of Bag End, seed-cakes, and Bilbo quietly wishing for peace.',
              moods: ['Cozy', 'Warm', 'Nostalgic'],
              cues: [],
              addedAt: now - 280000,
            },
          ],
        },
        {
          id: 'hob-ch5',
          number: 5,
          title: 'Riddles in the Dark',
          summary:
            'Pitch-black tunnels deep under the mountains, a cold gold ring on the stone floor, and glowing pale eyes beside a subterranean lake.',
          moods: ['Dark', 'Tense', 'Mysterious'],
          status: 'unread',
          readingNote: '',
          tracks: [
            {
              id: 'hob-t3',
              title: 'Gollum & Cave Ambience',
              artist: 'Howard Shore',
              youtubeId: '',
              searchQuery: 'Riddles in the Dark Howard Shore Hobbit soundtrack',
              fitNote:
                'Dripping caverns and whispered motifs keep the tension taut throughout the riddle game.',
              moods: ['Dark', 'Tense'],
              cues: [],
              addedAt: now - 270000,
            },
          ],
        },
      ],
    },
    {
      id: 'book-dune',
      title: 'Dune',
      author: 'Frank Herbert',
      year: '1965',
      genre: 'Sci-Fi',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780441172719-M.jpg',
      goodreadsUrl: 'https://www.goodreads.com/search?q=Dune+Frank+Herbert',
      workKey: '/works/OL893415W',
      description:
        'Set on the desert planet Arrakis, Dune tells the story of young Paul Atreides as his noble family navigates betrayal, prophecy, and the galaxy’s most valuable substance: spice.',
      spineColor: '#6a4021',
      accentColor: '#efd7ad',
      createdAt: now - 200000,
      chapters: [
        {
          id: 'dune-ch1',
          number: 1,
          title: 'A Beginning & The Gom Jabbar',
          summary:
            'Rain-swept stone halls of Caladan before dawn, prophetic desert visions, and the Reverend Mother’s terrifying box of pain.',
          moods: ['Desert', 'Sacred', 'Tense'],
          status: 'unread',
          readingNote:
            'Low volume feels hypnotic and cavernous while reading Jessica and Paul’s dialogue.',
          tracks: [
            {
              id: 'dune-t1',
              title: "Paul's Dream",
              artist: 'Hans Zimmer',
              youtubeId: 'BdtiYwSP9ko',
              searchQuery: "Paul's Dream Hans Zimmer Dune official soundtrack",
              fitNote:
                'Sweeping desert vocals and seismic brass evoke Paul’s half-remembered dreams of Arrakis and the destiny ahead.',
              moods: ['Desert', 'Sacred', 'Epic'],
              isFavorite: true,
              cues: [
                { id: 'cue-dune-1', seconds: 0, label: 'Quiet prophetic shimmer' },
                { id: 'cue-dune-2', seconds: 150, label: 'Solo voice cuts through the dunes' },
              ],
              addedAt: now - 190000,
            },
            {
              id: 'dune-t2',
              title: 'Gom Jabbar',
              artist: 'Hans Zimmer',
              youtubeId: '',
              searchQuery: 'Gom Jabbar Hans Zimmer Dune soundtrack WaterTower',
              fitNote: 'Subtle rhythmic pulses underscore the Litany Against Fear.',
              moods: ['Tense', 'Dark'],
              cues: [],
              addedAt: now - 180000,
            },
          ],
        },
        {
          id: 'dune-ch2',
          number: 2,
          title: 'Leaving Caladan',
          summary:
            'The Atreides fleet prepares to depart their green ocean world for the harsh spice dunes of Arrakis.',
          moods: ['Epic', 'Melancholic', 'Desert'],
          status: 'unread',
          readingNote: '',
          tracks: [
            {
              id: 'dune-t3',
              title: 'Leaving Caladan',
              artist: 'Hans Zimmer',
              youtubeId: '',
              searchQuery: 'Leaving Caladan Hans Zimmer Dune WaterTower',
              fitNote:
                'Solemn bagpipes and distant horns honor a farewell to an ancestral home.',
              moods: ['Epic', 'Melancholic'],
              cues: [],
              addedAt: now - 170000,
            },
          ],
        },
      ],
    },
    {
      id: 'book-gatsby',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      year: '1925',
      genre: 'Classic',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780743273565-M.jpg',
      goodreadsUrl: 'https://www.goodreads.com/search?q=The+Great+Gatsby+F.+Scott+Fitzgerald',
      workKey: '/works/OL468431W',
      description:
        'A shimmering, tragic portrait of the Jazz Age told through Nick Carraway’s eyes as he observes the mysterious millionaire Jay Gatsby on Long Island.',
      spineColor: '#1d2b44',
      accentColor: '#d8b46d',
      createdAt: now - 100000,
      chapters: [
        {
          id: 'gat-ch1',
          number: 1,
          title: 'West Egg & The Green Light',
          summary:
            'Humid Long Island summer air, clinking glasses across the bay, and a solitary figure reaching toward a trembling green beacon.',
          moods: ['Jazz', 'Nocturnal', 'Nostalgic'],
          status: 'unread',
          readingNote: '',
          tracks: [
            {
              id: 'gat-t1',
              title: '1920s Vintage Jazz & Rainy Night Ambience',
              artist: 'Jazz Lounge Ambience',
              youtubeId: '',
              searchQuery: '1920s jazz ambience rain night vintage gramophone',
              fitNote:
                'Soft muted horns and vinyl crackle drift like music carried over the water from Gatsby’s terrace.',
              moods: ['Jazz', 'Rainy', 'Nostalgic'],
              cues: [],
              addedAt: now - 90000,
            },
          ],
        },
      ],
    },
  ];
}
