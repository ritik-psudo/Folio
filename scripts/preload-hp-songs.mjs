import fs from 'node:fs/promises';
import path from 'node:path';
import ytSearch from 'yt-search';

/**
 * Full 7-book, 199-chapter mapping provided by the user.
 */
export const HP_BOOK_CHAPTER_MAP = {
  "Harry Potter and the Philosopher's Stone": {
    "The Boy Who Lived": "The Arrival of Baby Harry - John Williams",
    "The Vanishing Glass": "Visit to the Zoo and Letters from Hogwarts - John Williams",
    "The Letters from No One": "Visit to the Zoo and Letters from Hogwarts - John Williams",
    "Keeper of the Keys": "Prologue - John Williams",
    "Diagon Alley": "Diagon Alley and The Gringotts Vault - John Williams",
    "The Journey from Platform Nine and Three-Quarters": "Platform Nine-and-Three-Quarters and The Journey to Hogwarts - John Williams",
    "The Sorting Hat": "Entry into the Great Hall and The Banquet - John Williams",
    "The Potions Master": "Hogwarts Forever! and The Moving Stairs - John Williams",
    "The Midnight Duel": "Mr. Longbottom Flies - John Williams",
    "Hallowe'en": "The Moving Stairs - John Williams / Hogwarts Forever! and The Moving Stairs - John Williams",
    "Quidditch": "The Quidditch Match - John Williams",
    "The Mirror of Erised": "Christmas at Hogwarts - John Williams",
    "Nicolas Flamel": "The Invisibility Cloak and The Library Scene - John Williams",
    "Norbert the Norwegian Ridgeback": "The Norwegian Ridgeback and A Change of Season - John Williams",
    "The Forbidden Forest": "Fluffy's Harp - John Williams",
    "Through the Trapdoor": "In the Devil's Snare and The Flying Keys - John Williams / The Chess Game - John Williams",
    "The Man with Two Faces": "The Face of Voldemort - John Williams / Leaving Hogwarts - John Williams"
  },
  "Harry Potter and the Chamber of Secrets": {
    "The Worst Birthday": "Prologue: Book II and the Escape from the Dursleys - John Williams",
    "Dobby's Warning": "Dobby the House Elf - John Williams",
    "The Burrow": "Prologue: Book II and the Escape from the Dursleys - John Williams",
    "At Flourish and Blotts": "Knockturn Alley - John Williams",
    "The Whomping Willow": "The Flying Car - John Williams",
    "Gilderoy Lockhart": "Gilderoy Lockhart - John Williams / Cornish Pixies - John Williams",
    "Mudbloods and Murmurs": "Introducing Colin - John Williams",
    "The Deathday Party": "Moaning Myrtle - John Williams",
    "The Writing on the Wall": "The Chamber of Secrets - John Williams",
    "The Rogue Bludger": "Harry's Wondrous World - John Williams",
    "The Duelling Club": "The Dueling Club - John Williams",
    "The Polyjuice Potion": "Cakes for Crabbe and Goyle - John Williams / Polyjuice Potion - John Williams",
    "The Very Secret Diary": "Fawkes the Phoenix - John Williams",
    "Cornelius Fudge": "The Chamber of Secrets - John Williams",
    "Aragog": "The Spiders - John Williams / Meeting Aragog - John Williams",
    "The Chamber of Secrets": "The Chamber of Secrets - John Williams",
    "The Heir of Slytherin": "Meeting Tom Riddle - John Williams / Dueling the Basilisk - John Williams",
    "Dobby's Reward": "Fawkes Is Reborn - John Williams / Reunion of Friends - John Williams"
  },
  "Harry Potter and the Prisoner of Azkaban": {
    "Owl Post": "Lumos! (Hedwig's Theme) - John Williams",
    "Aunt Marge's Big Mistake": "Aunt Marge's Waltz - John Williams",
    "The Knight Bus": "The Knight Bus - John Williams",
    "The Leaky Cauldron": "Secrets of the Castle - John Williams",
    "The Dementor": "Apparition on the Train - John Williams",
    "Talons and Tea Leaves": "Double Trouble - John Williams",
    "The Boggart in the Wardrobe": "Monster Books and Boggarts! - John Williams",
    "Flight of the Fat Lady": "The Portrait Gallery - John Williams",
    "Grim Defeat": "Quidditch, Third Year - John Williams",
    "The Marauder's Map": "The Whomping Willow and the Snowball Fight - John Williams",
    "The Firebolt": "Hagrid the Professor - John Williams",
    "The Patronus": "The Patronus Light - John Williams",
    "Gryffindor versus Ravenclaw": "Quidditch, Third Year - John Williams",
    "Snape's Grudge": "A Window to the Past - John Williams",
    "The Quidditch Final": "Buckbeak's Flight - John Williams",
    "Professor Trelawney's Prediction": "Secrets of the Castle - John Williams",
    "Cat, Rat, and Dog": "Lupin's Transformation and Chasing Scabbers - John Williams",
    "Moony, Wormtail, Padfoot, and Prongs": "A Window to the Past - John Williams",
    "The Servant of Lord Voldemort": "Lupin's Transformation and Chasing Scabbers - John Williams",
    "The Dementor's Kiss": "The Werewolf Scene - John Williams / The Dementors Converge - John Williams",
    "Hermione's Secret": "Saving Buckbeak - John Williams / Forward to Time Past - John Williams",
    "Owl Post Again": "Finale - John Williams"
  },
  "Harry Potter and the Goblet of Fire": {
    "The Riddle House": "Frank Dies - Patrick Doyle",
    "The Scar": "The Story Continues - Patrick Doyle",
    "The Invitation": "The Story Continues - Patrick Doyle",
    "Back to the Burrow": "The Story Continues - Patrick Doyle",
    "Weasleys' Wizard Wheezes": "Hogwarts' March - Patrick Doyle",
    "The Portkey": "The Quidditch World Cup - Patrick Doyle",
    "Bagman and Crouch": "The Quidditch World Cup - Patrick Doyle",
    "The Quidditch World Cup": "The Quidditch World Cup - Patrick Doyle",
    "The Dark Mark": "The Dark Mark - Patrick Doyle",
    "Mayhem at the Ministry": "The Dark Mark - Patrick Doyle",
    "Aboard the Hogwarts Express": "The Story Continues - Patrick Doyle",
    "The Triwizard Tournament": "Foreign Visitors Arrive - Patrick Doyle",
    "Mad-Eye Moody": "The Goblet of Fire - Patrick Doyle",
    "The Unforgivable Curses": "The Dark Mark - Patrick Doyle",
    "Beauxbatons and Durmstrang": "Foreign Visitors Arrive - Patrick Doyle",
    "The Goblet of Fire": "The Goblet of Fire - Patrick Doyle",
    "The Four Champions": "The Goblet of Fire - Patrick Doyle",
    "The Weighing of the Wands": "Rita Skeeter - Patrick Doyle",
    "The Hungarian Horntail": "Harry Sees Dragons - Patrick Doyle",
    "The First Task": "Golden Egg - Patrick Doyle",
    "The House-Elf Liberation Front": "Neville's Waltz - Patrick Doyle",
    "The Unexpected Task": "Potter Waltz - Patrick Doyle",
    "The Yule Ball": "Do the Hippogriff - The Weird Sisters / This Is the Night - The Weird Sisters / Magic Works - The Weird Sisters",
    "Rita Skeeter's Scoop": "Rita Skeeter - Patrick Doyle",
    "The Egg and the Eye": "Harry in Winter - Patrick Doyle",
    "The Second Task": "Underwater Secrets - Patrick Doyle / The Black Lake - Patrick Doyle",
    "Padfoot Returns": "Sirius Fire - Patrick Doyle",
    "The Madness of Mr. Crouch": "The Maze - Patrick Doyle",
    "The Dream": "The Maze - Patrick Doyle",
    "The Pensieve": "The Story Continues - Patrick Doyle",
    "The Third Task": "Hogwarts' March - Patrick Doyle / The Maze - Patrick Doyle",
    "Flesh, Blood, and Bone": "Voldemort - Patrick Doyle",
    "The Death Eaters": "Voldemort - Patrick Doyle",
    "Priori Incantatem": "Voldemort - Patrick Doyle",
    "Veritaserum": "Death of Cedric - Patrick Doyle",
    "The Parting of the Ways": "Death of Cedric - Patrick Doyle",
    "The Beginning": "Another Year Ends - Patrick Doyle / Hogwarts' Hymn - Patrick Doyle"
  },
  "Harry Potter and the Order of the Phoenix": {
    "Dudley Demented": "Dementors in the Underpass - Nicholas Hooper",
    "A Peck of Owls": "Another Story - Nicholas Hooper",
    "The Advance Guard": "Flight of the Order of the Phoenix - Nicholas Hooper",
    "Number Twelve, Grimmauld Place": "Another Story - Nicholas Hooper",
    "The Order of the Phoenix": "Flight of the Order of the Phoenix - Nicholas Hooper",
    "The Noble and Most Ancient House of Black": "Another Story - Nicholas Hooper",
    "The Ministry of Magic": "The Ministry of Magic - Nicholas Hooper",
    "The Hearing": "The Ministry of Magic - Nicholas Hooper",
    "The Woes of Mrs. Weasley": "Darkness Takes Over - Nicholas Hooper",
    "Luna Lovegood": "A Journey to Hogwarts - Nicholas Hooper",
    "The Sorting Hat's New Song": "A Journey to Hogwarts - Nicholas Hooper",
    "Professor Umbridge": "Professor Umbridge - Nicholas Hooper",
    "Detention with Dolores": "Professor Umbridge - Nicholas Hooper",
    "Percy and Padfoot": "Darkness Takes Over - Nicholas Hooper",
    "The Hogwarts High Inquisitor": "Umbridge Spoils a Beautiful Morning - Nicholas Hooper",
    "In the Hog's Head": "Dumbledore's Army - Nicholas Hooper",
    "Educational Decree Number Twenty-Four": "Umbridge Spoils a Beautiful Morning - Nicholas Hooper",
    "Dumbledore's Army": "The Room of Requirements - Nicholas Hooper / Dumbledore's Army - Nicholas Hooper",
    "The Lion and the Serpent": "Dumbledore's Army - Nicholas Hooper",
    "Hagrid's Tale": "Another Story - Nicholas Hooper",
    "The Eye of the Snake": "Possession - Nicholas Hooper",
    "St. Mungo's Hospital for Magical Maladies and Injuries": "Loved Ones and Leaving - Nicholas Hooper",
    "Christmas on the Closed Ward": "Loved Ones and Leaving - Nicholas Hooper",
    "Occlumency": "Darkness Takes Over - Nicholas Hooper",
    "The Beetle at Bay": "The Kiss - Nicholas Hooper",
    "Seen and Unforeseen": "The Sacking of Trelawney - Nicholas Hooper",
    "The Centaur and the Sneak": "The Sacking of Trelawney - Nicholas Hooper",
    "Snape's Worst Memory": "Darkness Takes Over - Nicholas Hooper",
    "Career Advice": "Fireworks - Nicholas Hooper",
    "Grawp": "Fireworks - Nicholas Hooper",
    "O.W.L.s": "Fireworks - Nicholas Hooper",
    "Out of the Fire": "The Sirius Deception - Nicholas Hooper",
    "Fight and Flight": "The Sirius Deception - Nicholas Hooper",
    "The Department of Mysteries": "The Hall of Prophecies - Nicholas Hooper",
    "Beyond the Veil": "Death of Sirius - Nicholas Hooper",
    "The Only One He Ever Feared": "Possession - Nicholas Hooper",
    "The Lost Prophecy": "The Hall of Prophecies - Nicholas Hooper",
    "The Second War Begins": "Loved Ones and Leaving - Nicholas Hooper"
  },
  "Harry Potter and the Half-Blood Prince": {
    "The Other Minister": "Opening - Nicholas Hooper",
    "Spinner's End": "Snape & The Unbreakable Vow - Nicholas Hooper",
    "Will and Won't": "The Story Begins - Nicholas Hooper",
    "Horace Slughorn": "The Story Begins - Nicholas Hooper",
    "An Excess of Phlegm": "The Weasley Stomp - Nicholas Hooper",
    "Draco's Detour": "Malfoy's Mission - Nicholas Hooper",
    "The Slug Club": "School! - Nicholas Hooper",
    "Snape Victorious": "Malfoy's Mission - Nicholas Hooper",
    "The Half-Blood Prince": "The Book - Nicholas Hooper",
    "The House of Gaunt": "Into the Pensieve - Nicholas Hooper",
    "Hermione's Helping Hand": "Living Death - Nicholas Hooper",
    "Silver and Opals": "Dumbledore's Foreboding - Nicholas Hooper",
    "The Secret Riddle": "Into the Pensieve - Nicholas Hooper",
    "Felix Felicis": "Ron's Victory - Nicholas Hooper",
    "The Unbreakable Vow": "Snape & The Unbreakable Vow - Nicholas Hooper",
    "A Very Frosty Christmas": "The Weasley Stomp - Nicholas Hooper / Into the Rushes - Nicholas Hooper",
    "A Sluggish Memory": "Slughorn's Confession - Nicholas Hooper",
    "Birthday Surprises": "Ginny - Nicholas Hooper",
    "Elf Tails": "Harry & Hermione - Nicholas Hooper",
    "Lord Voldemort's Request": "Into the Pensieve - Nicholas Hooper",
    "The Unknowable Room": "Malfoy's Mission - Nicholas Hooper",
    "After the Burial": "Farewell Aragog - Nicholas Hooper",
    "Horcruxes": "Slughorn's Confession - Nicholas Hooper",
    "Sectumsempra": "When Ginny Kissed Harry - Nicholas Hooper / Of Love & War - Nicholas Hooper",
    "The Seer Overheard": "Dumbledore's Foreboding - Nicholas Hooper",
    "The Cave": "Journey to the Cave - Nicholas Hooper / The Drink of Despair - Nicholas Hooper / Inferi in the Firestorm - Nicholas Hooper",
    "The Lightning-Struck Tower": "The Killing of Dumbledore - Nicholas Hooper",
    "Flight of the Prince": "In Noctem - Nicholas Hooper",
    "The Phoenix Lament": "Dumbledore's Farewell - Nicholas Hooper",
    "The White Tomb": "The Friends - Nicholas Hooper"
  },
  "Harry Potter and the Deathly Hallows": {
    "The Dark Lord Ascending": "Snape to Malfoy Manor - Alexandre Desplat",
    "In Memoriam": "Obliviate - Alexandre Desplat",
    "The Dursleys Departing": "Obliviate - Alexandre Desplat",
    "The Seven Potters": "Polyjuice Potion - Alexandre Desplat / Sky Battle - Alexandre Desplat",
    "Fallen Warrior": "At the Burrow - Alexandre Desplat",
    "The Ghoul in Pyjamas": "Harry and Ginny - Alexandre Desplat",
    "The Will of Albus Dumbledore": "The Will - Alexandre Desplat",
    "The Wedding": "Death Eaters - Alexandre Desplat",
    "A Place to Hide": "The Exodus - Alexandre Desplat",
    "Kreacher's Tale": "Grimmauld Place - Alexandre Desplat",
    "The Bribe": "Dobby - Alexandre Desplat",
    "Magic is Might": "Ministry of Magic - Alexandre Desplat",
    "The Muggle-Born Registration Commission": "Detonators - Alexandre Desplat",
    "The Thief": "Fireplaces Escape - Alexandre Desplat",
    "The Goblin's Revenge": "Ron Leaves - Alexandre Desplat",
    "Godric's Hollow": "Godric's Hollow Graveyard - Alexandre Desplat",
    "Bathilda's Secret": "Bathilda Bagshot - Alexandre Desplat",
    "The Life and Lies of Albus Dumbledore": "The Dumbledores - Alexandre Desplat",
    "The Silver Doe": "Destroying the Locket - Alexandre Desplat / Ron's Speech - Alexandre Desplat",
    "Xenophilius Lovegood": "Lovegood - Alexandre Desplat",
    "The Tale of the Three Brothers": "The Tale of the Three Brothers - Alexandre Desplat",
    "The Deathly Hallows": "The Deathly Hallows - Alexandre Desplat",
    "Malfoy Manor": "Captured and Tortured - Alexandre Desplat / Rescuing Hermione - Alexandre Desplat",
    "The Wandmaker": "The Elder Wand - Alexandre Desplat",
    "Shell Cottage": "Farewell to Dobby - Alexandre Desplat",
    "Gringotts": "The Tunnel - Alexandre Desplat / Underworld - Alexandre Desplat / Gringotts - Alexandre Desplat",
    "The Final Hiding Place": "Dragon Flight - Alexandre Desplat",
    "The Missing Mirror": "Neville - Alexandre Desplat",
    "The Lost Diadem": "The Grey Lady - Alexandre Desplat",
    "The Sacking of Severus Snape": "A New Headmaster - Alexandre Desplat / Panic Inside Hogwarts - Alexandre Desplat",
    "The Battle of Hogwarts": "Statues - Alexandre Desplat / Battlefield - Alexandre Desplat / Courtyard Apocalypse - Alexandre Desplat",
    "The Elder Wand": "Snape's Demise - Alexandre Desplat",
    "The Prince's Tale": "Severus and Lily - Alexandre Desplat",
    "The Forest Again": "Harry's Sacrifice - Alexandre Desplat / The Resurrection Stone - Alexandre Desplat / Harry Surrenders - Alexandre Desplat",
    "King's Cross": "Lily's Theme - Alexandre Desplat",
    "The Flaw in the Plan": "Procession - Alexandre Desplat / Neville the Hero - Alexandre Desplat / Showdown - Alexandre Desplat / Voldemort's End - Alexandre Desplat",
    "Epilogue: Nineteen Years Later": "A New Beginning - Alexandre Desplat"
  }
};

const BAD_WORDS_RE =
  /(tutorial|synthesia|reaction|review|karaoke|guitar tab|piano cover|violin cover|cello cover|accordion|8d audio|slowed|reverb|nightcore|loop|1 hour|2 hours|3 hours|10 hours|roblox|minecraft|mashup|remix|lego)/i;

function normalize(s) {
  return (s ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseTrackSpec(raw) {
  const idx = raw.lastIndexOf(' - ');
  if (idx === -1) return { title: raw.trim(), artist: '' };
  return { title: raw.slice(0, idx).trim(), artist: raw.slice(idx + 3).trim() };
}

/**
 * Channel Priority strictly per user specification:
 *   Tier 1: Artist's Official Channel (e.g. "John Williams", "John WilliamsVEVO")
 *   Tier 2: Artist's Name - Topic (e.g. "John Williams - Topic")
 *   Tier 3: WaterTower Music Channel (e.g. "WaterTower Music")
 *   Tier 4: Fallback clean soundtrack upload
 */
function getChannelTier(channelName, artist) {
  const ch = normalize(channelName);
  const art = normalize(artist);

  if (ch.includes('watertower')) return 3;

  if (art) {
    if (ch === `${art} topic` || (channelName.toLowerCase().includes('- topic') && ch.includes(art))) {
      return 2;
    }
    if (
      ch === art ||
      ch === `${art}vevo` ||
      ch === `${art} official` ||
      ch === `${art} music`
    ) {
      return 1;
    }
  }

  return 4;
}

function computeRelevance(video, title, artist) {
  const vTitle = normalize(video.title);
  const vChan = normalize(video.author?.name);
  const targetTokens = normalize(title).split(' ').filter((w) => w.length >= 2);
  const matched = targetTokens.filter((w) => vTitle.includes(w));
  const titleRatio = targetTokens.length > 0 ? matched.length / targetTokens.length : 0;

  let score = titleRatio * 100;
  if (artist && (vTitle.includes(normalize(artist)) || vChan.includes(normalize(artist)))) {
    score += 20;
  }
  if (vTitle.includes('soundtrack') || vTitle.includes('official')) score += 12;
  if (BAD_WORDS_RE.test(video.title ?? '')) score -= 60;
  if (typeof video.seconds === 'number' && video.seconds > 900) score -= 40; // avoid >15min compilations
  if (typeof video.seconds === 'number' && video.seconds < 20) score -= 30;
  return { score, titleRatio };
}

async function resolveTrack(specStr, bookContext) {
  const { title, artist } = parseTrackSpec(specStr);
  const query = `${title} ${artist} Harry Potter soundtrack`.trim();

  let videos = [];
  try {
    const res = await ytSearch(query);
    videos = (res?.videos ?? []).filter((v) => Boolean(v.videoId));
  } catch (err) {
    console.warn(`Search error for "${specStr}":`, err?.message ?? err);
    return { primary: null, alternates: [] };
  }

  const scored = videos
    .map((v) => {
      const tier = getChannelTier(v.author?.name ?? '', artist);
      const { score, titleRatio } = computeRelevance(v, title, artist);
      return {
        videoId: v.videoId,
        url: `https://www.youtube.com/watch?v=${v.videoId}`,
        videoTitle: v.title ?? title,
        channelTitle: v.author?.name ?? 'YouTube',
        duration: v.timestamp ?? undefined,
        tier,
        score,
        titleRatio,
      };
    })
    // Require decent title overlap so unrelated videos from an official channel never win
    .filter((item) => item.titleRatio >= 0.4 && item.score > 20);

  const pool = scored.length > 0 ? scored : videos.slice(0, 3).map((v) => ({
    videoId: v.videoId,
    url: `https://www.youtube.com/watch?v=${v.videoId}`,
    videoTitle: v.title ?? title,
    channelTitle: v.author?.name ?? 'YouTube',
    duration: v.timestamp ?? undefined,
    tier: getChannelTier(v.author?.name ?? '', artist),
    score: computeRelevance(v, title, artist).score,
    titleRatio: computeRelevance(v, title, artist).titleRatio,
  }));

  // Sort strictly by channel priority Tier 1 > Tier 2 > Tier 3 > Tier 4, then relevance score
  pool.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    return b.score - a.score;
  });

  // Deduplicate by videoId
  const unique = [];
  const seenIds = new Set();
  for (const item of pool) {
    if (!seenIds.has(item.videoId)) {
      seenIds.add(item.videoId);
      unique.push(item);
    }
  }

  const primary = unique[0] ?? null;

  // Pick alternate priority-channel matches (Tier 1/2/3 or clean runner-up channels) to surface at TOP of Recommendation
  const alternates = unique
    .slice(1)
    .filter((item) => item.tier <= 3 || (primary && item.channelTitle !== primary.channelTitle))
    .slice(0, 3);

  return {
    title,
    artist,
    bookContext,
    primary: primary
      ? {
          videoId: primary.videoId,
          url: primary.url,
          videoTitle: primary.videoTitle,
          channelTitle: primary.channelTitle,
          duration: primary.duration,
          tier: primary.tier,
        }
      : null,
    alternates: alternates.map((a) => ({
      videoId: a.videoId,
      url: a.url,
      videoTitle: a.videoTitle,
      channelTitle: a.channelTitle,
      duration: a.duration,
      tier: a.tier,
    })),
  };
}

async function run() {
  // Collect unique track specs -> first book context
  const uniqueSpecs = new Map();
  for (const [bookName, chapters] of Object.entries(HP_BOOK_CHAPTER_MAP)) {
    for (const rawList of Object.values(chapters)) {
      const parts = rawList.split(' / ').map((s) => s.trim()).filter(Boolean);
      for (const spec of parts) {
        if (!uniqueSpecs.has(spec)) uniqueSpecs.set(spec, bookName);
      }
    }
  }

  const entries = Array.from(uniqueSpecs.entries());
  console.log(`Resolving ${entries.length} unique Harry Potter OST tracks across 7 books (199 chapters)...`);

  const resolvedMap = {};
  const concurrency = 6;
  let completed = 0;

  for (let i = 0; i < entries.length; i += concurrency) {
    const batch = entries.slice(i, i + concurrency);
    const results = await Promise.all(
      batch.map(async ([spec, bookName]) => {
        const res = await resolveTrack(spec, bookName);
        completed += 1;
        const tierLabel = res.primary ? `T${res.primary.tier} (${res.primary.channelTitle})` : 'MISS';
        console.log(`[${completed}/${entries.length}] ${spec} -> ${tierLabel} | ${res.primary?.url ?? 'none'} (+${res.alternates.length} alts)`);
        return [spec, res];
      })
    );
    for (const [spec, res] of results) {
      resolvedMap[spec] = res;
    }
  }

  // Build strict JSON template output requested by user:
  // { "book_name": "...", "song_properties": { "chapter_name": "...", "primary_track_name": "...", "official_song_yt__url": "..." } }
  const strictJson = [];
  for (const [bookName, chapters] of Object.entries(HP_BOOK_CHAPTER_MAP)) {
    for (const [chapterName, rawList] of Object.entries(chapters)) {
      const parts = rawList.split(' / ').map((s) => s.trim()).filter(Boolean);
      const primaryTrackName = parts[0] ?? rawList;
      const resolved = resolvedMap[primaryTrackName];
      strictJson.push({
        book_name: bookName,
        song_properties: {
          chapter_name: chapterName,
          primary_track_name: primaryTrackName,
          official_song_yt__url: resolved?.primary?.url ?? '',
        },
      });
    }
  }

  await fs.mkdir(path.resolve('src/data'), { recursive: true });
  await fs.writeFile(
    path.resolve('src/data/harryPotterSongs.json'),
    JSON.stringify(strictJson, null, 2),
    'utf8'
  );
  await fs.writeFile(
    path.resolve('src/data/harryPotterResolved.json'),
    JSON.stringify(resolvedMap, null, 2),
    'utf8'
  );

  const missing = strictJson.filter((e) => !e.song_properties.official_song_yt__url).length;
  console.log(`\nDone! Wrote src/data/harryPotterSongs.json (${strictJson.length} chapters, ${missing} missing URLs) and src/data/harryPotterResolved.json.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
