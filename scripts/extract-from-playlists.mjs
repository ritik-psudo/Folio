import fs from 'node:fs/promises';
import path from 'node:path';

const PLAYLISTS = [
  {
    book: "Harry Potter and the Philosopher's Stone",
    listId: 'PLsYgm6hOXgDToCj9jZ80rUUXVH93EDyHM',
    label: 'Philosopher Stone',
  },
  {
    book: 'Harry Potter and the Chamber of Secrets',
    listId: 'OLAK5uy_kIl8exOfCoEAB_nldUCH2KfZqNe5N1xAM',
    label: 'Chamber of Secrets',
  },
  {
    book: 'Harry Potter and the Prisoner of Azkaban',
    listId: 'PLxA687tYuMWi41cZ_c-gn-9RI6J_olVom',
    label: 'Prisoner of Azkaban',
  },
  {
    book: 'Harry Potter and the Goblet of Fire',
    listId: 'PLxA687tYuMWjEXgGbIYHLRKfDQripaHGV',
    label: 'Goblet of Fire',
  },
  {
    book: 'Harry Potter and the Order of the Phoenix',
    listId: 'PLxA687tYuMWj9yMl7Vm_Rq8snxf9pXAfR',
    label: 'Order of the Phoenix',
  },
  {
    book: 'Harry Potter and the Half-Blood Prince',
    listId: 'OLAK5uy_k3s2X43eQPwHNA0CkWJql-yydAPimfgPA',
    label: 'Half-Blood Prince',
  },
  {
    book: 'Harry Potter and the Deathly Hallows',
    listId: 'PLBKadB95sF44yIzlbYYNvdl9j1YoYmtCE',
    label: 'Deathly Hallows Pt 1',
  },
  {
    book: 'Harry Potter and the Deathly Hallows',
    listId: 'OLAK5uy_lCGd-G0eoKzGxtbk8PgV9xlMIP2pwHvmU',
    label: 'Deathly Hallows Pt 2',
  },
];

const CHAPTER_MAP = {
  "Harry Potter and the Philosopher's Stone": {
    'The Boy Who Lived': 'The Arrival of Baby Harry - John Williams',
    'The Vanishing Glass': 'Visit to the Zoo and Letters from Hogwarts - John Williams',
    'The Letters from No One': 'Visit to the Zoo and Letters from Hogwarts - John Williams',
    'Keeper of the Keys': 'Prologue - John Williams',
    'Diagon Alley': 'Diagon Alley and The Gringotts Vault - John Williams',
    'The Journey from Platform Nine and Three-Quarters':
      'Platform Nine-and-Three-Quarters and The Journey to Hogwarts - John Williams',
    'The Sorting Hat': 'Entry into the Great Hall and The Banquet - John Williams',
    'The Potions Master': 'Hogwarts Forever! and The Moving Stairs - John Williams',
    'The Midnight Duel': 'Mr. Longbottom Flies - John Williams',
    "Hallowe'en":
      'The Moving Stairs - John Williams / Hogwarts Forever! and The Moving Stairs - John Williams',
    Quidditch: 'The Quidditch Match - John Williams',
    'The Mirror of Erised': 'Christmas at Hogwarts - John Williams',
    'Nicolas Flamel': 'The Invisibility Cloak and The Library Scene - John Williams',
    'Norbert the Norwegian Ridgeback':
      'The Norwegian Ridgeback and A Change of Season - John Williams',
    'The Forbidden Forest': "Fluffy's Harp - John Williams",
    'Through the Trapdoor':
      "In the Devil's Snare and The Flying Keys - John Williams / The Chess Game - John Williams",
    'The Man with Two Faces':
      'The Face of Voldemort - John Williams / Leaving Hogwarts - John Williams',
  },
  'Harry Potter and the Chamber of Secrets': {
    'The Worst Birthday': 'Prologue: Book II and the Escape from the Dursleys - John Williams',
    "Dobby's Warning": 'Dobby the House Elf - John Williams',
    'The Burrow': 'Prologue: Book II and the Escape from the Dursleys - John Williams',
    'At Flourish and Blotts': 'Knockturn Alley - John Williams',
    'The Whomping Willow': 'The Flying Car - John Williams',
    'Gilderoy Lockhart': 'Gilderoy Lockhart - John Williams / Cornish Pixies - John Williams',
    'Mudbloods and Murmurs': 'Introducing Colin - John Williams',
    'The Deathday Party': 'Moaning Myrtle - John Williams',
    'The Writing on the Wall': 'The Chamber of Secrets - John Williams',
    'The Rogue Bludger': "Harry's Wondrous World - John Williams",
    'The Duelling Club': 'The Dueling Club - John Williams',
    'The Polyjuice Potion':
      'Cakes for Crabbe and Goyle - John Williams / Polyjuice Potion - John Williams',
    'The Very Secret Diary': 'Fawkes the Phoenix - John Williams',
    'Cornelius Fudge': 'The Chamber of Secrets - John Williams',
    Aragog: 'The Spiders - John Williams / Meeting Aragog - John Williams',
    'The Chamber of Secrets': 'The Chamber of Secrets - John Williams',
    'The Heir of Slytherin':
      'Meeting Tom Riddle - John Williams / Dueling the Basilisk - John Williams',
    "Dobby's Reward": 'Fawkes Is Reborn - John Williams / Reunion of Friends - John Williams',
  },
  'Harry Potter and the Prisoner of Azkaban': {
    'Owl Post': "Lumos! (Hedwig's Theme) - John Williams",
    "Aunt Marge's Big Mistake": "Aunt Marge's Waltz - John Williams",
    'The Knight Bus': 'The Knight Bus - John Williams',
    'The Leaky Cauldron': 'Secrets of the Castle - John Williams',
    'The Dementor': 'Apparition on the Train - John Williams',
    'Talons and Tea Leaves': 'Double Trouble - John Williams',
    'The Boggart in the Wardrobe': 'Monster Books and Boggarts! - John Williams',
    'Flight of the Fat Lady': 'The Portrait Gallery - John Williams',
    'Grim Defeat': 'Quidditch, Third Year - John Williams',
    "The Marauder's Map": 'The Whomping Willow and the Snowball Fight - John Williams',
    'The Firebolt': 'Hagrid the Professor - John Williams',
    'The Patronus': 'The Patronus Light - John Williams',
    'Gryffindor versus Ravenclaw': 'Quidditch, Third Year - John Williams',
    "Snape's Grudge": 'A Window to the Past - John Williams',
    'The Quidditch Final': "Buckbeak's Flight - John Williams",
    "Professor Trelawney's Prediction": 'Secrets of the Castle - John Williams',
    'Cat, Rat, and Dog': "Lupin's Transformation and Chasing Scabbers - John Williams",
    'Moony, Wormtail, Padfoot, and Prongs': 'A Window to the Past - John Williams',
    'The Servant of Lord Voldemort':
      "Lupin's Transformation and Chasing Scabbers - John Williams",
    "The Dementor's Kiss":
      'The Werewolf Scene - John Williams / The Dementors Converge - John Williams',
    "Hermione's Secret":
      'Saving Buckbeak - John Williams / Forward to Time Past - John Williams',
    'Owl Post Again': 'Finale - John Williams',
  },
  'Harry Potter and the Goblet of Fire': {
    'The Riddle House': 'Frank Dies - Patrick Doyle',
    'The Scar': 'The Story Continues - Patrick Doyle',
    'The Invitation': 'The Story Continues - Patrick Doyle',
    'Back to the Burrow': 'The Story Continues - Patrick Doyle',
    "Weasleys' Wizard Wheezes": "Hogwarts' March - Patrick Doyle",
    'The Portkey': 'The Quidditch World Cup - Patrick Doyle',
    'Bagman and Crouch': 'The Quidditch World Cup - Patrick Doyle',
    'The Quidditch World Cup': 'The Quidditch World Cup - Patrick Doyle',
    'The Dark Mark': 'The Dark Mark - Patrick Doyle',
    'Mayhem at the Ministry': 'The Dark Mark - Patrick Doyle',
    'Aboard the Hogwarts Express': 'The Story Continues - Patrick Doyle',
    'The Triwizard Tournament': 'Foreign Visitors Arrive - Patrick Doyle',
    'Mad-Eye Moody': 'The Goblet of Fire - Patrick Doyle',
    'The Unforgivable Curses': 'The Dark Mark - Patrick Doyle',
    'Beauxbatons and Durmstrang': 'Foreign Visitors Arrive - Patrick Doyle',
    'The Goblet of Fire': 'The Goblet of Fire - Patrick Doyle',
    'The Four Champions': 'The Goblet of Fire - Patrick Doyle',
    'The Weighing of the Wands': 'Rita Skeeter - Patrick Doyle',
    'The Hungarian Horntail': 'Harry Sees Dragons - Patrick Doyle',
    'The First Task': 'Golden Egg - Patrick Doyle',
    'The House-Elf Liberation Front': "Neville's Waltz - Patrick Doyle",
    'The Unexpected Task': 'Potter Waltz - Patrick Doyle',
    'The Yule Ball':
      'Do the Hippogriff - The Weird Sisters / This Is the Night - The Weird Sisters / Magic Works - The Weird Sisters',
    "Rita Skeeter's Scoop": 'Rita Skeeter - Patrick Doyle',
    'The Egg and the Eye': 'Harry in Winter - Patrick Doyle',
    'The Second Task': 'Underwater Secrets - Patrick Doyle / The Black Lake - Patrick Doyle',
    'Padfoot Returns': 'Sirius Fire - Patrick Doyle',
    'The Madness of Mr. Crouch': 'The Maze - Patrick Doyle',
    'The Dream': 'The Maze - Patrick Doyle',
    'The Pensieve': 'The Story Continues - Patrick Doyle',
    'The Third Task': "Hogwarts' March - Patrick Doyle / The Maze - Patrick Doyle",
    'Flesh, Blood, and Bone': 'Voldemort - Patrick Doyle',
    'The Death Eaters': 'Voldemort - Patrick Doyle',
    'Priori Incantatem': 'Voldemort - Patrick Doyle',
    Veritaserum: 'Death of Cedric - Patrick Doyle',
    'The Parting of the Ways': 'Death of Cedric - Patrick Doyle',
    'The Beginning': "Another Year Ends - Patrick Doyle / Hogwarts' Hymn - Patrick Doyle",
  },
  'Harry Potter and the Order of the Phoenix': {
    'Dudley Demented': 'Dementors in the Underpass - Nicholas Hooper',
    'A Peck of Owls': 'Another Story - Nicholas Hooper',
    'The Advance Guard': 'Flight of the Order of the Phoenix - Nicholas Hooper',
    'Number Twelve, Grimmauld Place': 'Another Story - Nicholas Hooper',
    'The Order of the Phoenix': 'Flight of the Order of the Phoenix - Nicholas Hooper',
    'The Noble and Most Ancient House of Black': 'Another Story - Nicholas Hooper',
    'The Ministry of Magic': 'The Ministry of Magic - Nicholas Hooper',
    'The Hearing': 'The Ministry of Magic - Nicholas Hooper',
    'The Woes of Mrs. Weasley': 'Darkness Takes Over - Nicholas Hooper',
    'Luna Lovegood': 'A Journey to Hogwarts - Nicholas Hooper',
    "The Sorting Hat's New Song": 'A Journey to Hogwarts - Nicholas Hooper',
    'Professor Umbridge': 'Professor Umbridge - Nicholas Hooper',
    'Detention with Dolores': 'Professor Umbridge - Nicholas Hooper',
    'Percy and Padfoot': 'Darkness Takes Over - Nicholas Hooper',
    'The Hogwarts High Inquisitor': 'Umbridge Spoils a Beautiful Morning - Nicholas Hooper',
    "In the Hog's Head": "Dumbledore's Army - Nicholas Hooper",
    'Educational Decree Number Twenty-Four':
      'Umbridge Spoils a Beautiful Morning - Nicholas Hooper',
    "Dumbledore's Army":
      "The Room of Requirements - Nicholas Hooper / Dumbledore's Army - Nicholas Hooper",
    'The Lion and the Serpent': "Dumbledore's Army - Nicholas Hooper",
    "Hagrid's Tale": 'Another Story - Nicholas Hooper',
    'The Eye of the Snake': 'Possession - Nicholas Hooper',
    "St. Mungo's Hospital for Magical Maladies and Injuries":
      'Loved Ones and Leaving - Nicholas Hooper',
    'Christmas on the Closed Ward': 'Loved Ones and Leaving - Nicholas Hooper',
    Occlumency: 'Darkness Takes Over - Nicholas Hooper',
    'The Beetle at Bay': 'The Kiss - Nicholas Hooper',
    'Seen and Unforeseen': 'The Sacking of Trelawney - Nicholas Hooper',
    'The Centaur and the Sneak': 'The Sacking of Trelawney - Nicholas Hooper',
    "Snape's Worst Memory": 'Darkness Takes Over - Nicholas Hooper',
    'Career Advice': 'Fireworks - Nicholas Hooper',
    Grawp: 'Fireworks - Nicholas Hooper',
    'O.W.L.s': 'Fireworks - Nicholas Hooper',
    'Out of the Fire': 'The Sirius Deception - Nicholas Hooper',
    'Fight and Flight': 'The Sirius Deception - Nicholas Hooper',
    'The Department of Mysteries': 'The Hall of Prophecies - Nicholas Hooper',
    'Beyond the Veil': 'Death of Sirius - Nicholas Hooper',
    'The Only One He Ever Feared': 'Possession - Nicholas Hooper',
    'The Lost Prophecy': 'The Hall of Prophecies - Nicholas Hooper',
    'The Second War Begins': 'Loved Ones and Leaving - Nicholas Hooper',
  },
  'Harry Potter and the Half-Blood Prince': {
    'The Other Minister': 'Opening - Nicholas Hooper',
    "Spinner's End": 'Snape & The Unbreakable Vow - Nicholas Hooper',
    "Will and Won't": 'The Story Begins - Nicholas Hooper',
    'Horace Slughorn': 'The Story Begins - Nicholas Hooper',
    'An Excess of Phlegm': 'The Weasley Stomp - Nicholas Hooper',
    "Draco's Detour": "Malfoy's Mission - Nicholas Hooper",
    'The Slug Club': 'School! - Nicholas Hooper',
    'Snape Victorious': "Malfoy's Mission - Nicholas Hooper",
    'The Half-Blood Prince': 'The Book - Nicholas Hooper',
    'The House of Gaunt': 'Into the Pensieve - Nicholas Hooper',
    "Hermione's Helping Hand": 'Living Death - Nicholas Hooper',
    'Silver and Opals': "Dumbledore's Foreboding - Nicholas Hooper",
    'The Secret Riddle': 'Into the Pensieve - Nicholas Hooper',
    'Felix Felicis': "Ron's Victory - Nicholas Hooper",
    'The Unbreakable Vow': 'Snape & The Unbreakable Vow - Nicholas Hooper',
    'A Very Frosty Christmas':
      'The Weasley Stomp - Nicholas Hooper / Into the Rushes - Nicholas Hooper',
    'A Sluggish Memory': "Slughorn's Confession - Nicholas Hooper",
    'Birthday Surprises': 'Ginny - Nicholas Hooper',
    'Elf Tails': 'Harry & Hermione - Nicholas Hooper',
    "Lord Voldemort's Request": 'Into the Pensieve - Nicholas Hooper',
    'The Unknowable Room': "Malfoy's Mission - Nicholas Hooper",
    'After the Burial': 'Farewell Aragog - Nicholas Hooper',
    Horcruxes: "Slughorn's Confession - Nicholas Hooper",
    Sectumsempra:
      'When Ginny Kissed Harry - Nicholas Hooper / Of Love & War - Nicholas Hooper',
    'The Seer Overheard': "Dumbledore's Foreboding - Nicholas Hooper",
    'The Cave':
      'Journey to the Cave - Nicholas Hooper / The Drink of Despair - Nicholas Hooper / Inferi in the Firestorm - Nicholas Hooper',
    'The Lightning-Struck Tower': 'The Killing of Dumbledore - Nicholas Hooper',
    'Flight of the Prince': 'In Noctem - Nicholas Hooper',
    'The Phoenix Lament': "Dumbledore's Farewell - Nicholas Hooper",
    'The White Tomb': 'The Friends - Nicholas Hooper',
  },
  'Harry Potter and the Deathly Hallows': {
    'The Dark Lord Ascending': 'Snape to Malfoy Manor - Alexandre Desplat',
    'In Memoriam': 'Obliviate - Alexandre Desplat',
    'The Dursleys Departing': 'Obliviate - Alexandre Desplat',
    'The Seven Potters':
      'Polyjuice Potion - Alexandre Desplat / Sky Battle - Alexandre Desplat',
    'Fallen Warrior': 'At the Burrow - Alexandre Desplat',
    'The Ghoul in Pyjamas': 'Harry and Ginny - Alexandre Desplat',
    'The Will of Albus Dumbledore': 'The Will - Alexandre Desplat',
    'The Wedding': 'Death Eaters - Alexandre Desplat',
    'A Place to Hide': 'The Exodus - Alexandre Desplat',
    "Kreacher's Tale": 'Grimmauld Place - Alexandre Desplat',
    'The Bribe': 'Dobby - Alexandre Desplat',
    'Magic is Might': 'Ministry of Magic - Alexandre Desplat',
    'The Muggle-Born Registration Commission': 'Detonators - Alexandre Desplat',
    'The Thief': 'Fireplaces Escape - Alexandre Desplat',
    "The Goblin's Revenge": 'Ron Leaves - Alexandre Desplat',
    "Godric's Hollow": "Godric's Hollow Graveyard - Alexandre Desplat",
    "Bathilda's Secret": 'Bathilda Bagshot - Alexandre Desplat',
    'The Life and Lies of Albus Dumbledore': 'The Dumbledores - Alexandre Desplat',
    'The Silver Doe':
      "Destroying the Locket - Alexandre Desplat / Ron's Speech - Alexandre Desplat",
    'Xenophilius Lovegood': 'Lovegood - Alexandre Desplat',
    'The Tale of the Three Brothers': 'The Tale of the Three Brothers - Alexandre Desplat',
    'The Deathly Hallows': 'The Deathly Hallows - Alexandre Desplat',
    'Malfoy Manor':
      'Captured and Tortured - Alexandre Desplat / Rescuing Hermione - Alexandre Desplat',
    'The Wandmaker': 'The Elder Wand - Alexandre Desplat',
    'Shell Cottage': 'Farewell to Dobby - Alexandre Desplat',
    Gringotts:
      'The Tunnel - Alexandre Desplat / Underworld - Alexandre Desplat / Gringotts - Alexandre Desplat',
    'The Final Hiding Place': 'Dragon Flight - Alexandre Desplat',
    'The Missing Mirror': 'Neville - Alexandre Desplat',
    'The Lost Diadem': 'The Grey Lady - Alexandre Desplat',
    'The Sacking of Severus Snape':
      'A New Headmaster - Alexandre Desplat / Panic Inside Hogwarts - Alexandre Desplat',
    'The Battle of Hogwarts':
      'Statues - Alexandre Desplat / Battlefield - Alexandre Desplat / Courtyard Apocalypse - Alexandre Desplat',
    'The Elder Wand': "Snape's Demise - Alexandre Desplat",
    "The Prince's Tale": 'Severus and Lily - Alexandre Desplat',
    'The Forest Again':
      "Harry's Sacrifice - Alexandre Desplat / The Resurrection Stone - Alexandre Desplat / Harry Surrenders - Alexandre Desplat",
    "King's Cross": "Lily's Theme - Alexandre Desplat",
    'The Flaw in the Plan':
      "Procession - Alexandre Desplat / Neville the Hero - Alexandre Desplat / Showdown - Alexandre Desplat / Voldemort's End - Alexandre Desplat",
    'Epilogue: Nineteen Years Later': 'A New Beginning - Alexandre Desplat',
  },
};

function normalize(s) {
  return (s ?? '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/['’"`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(from|harry potter|and the|sorcerers stone|philosophers stone|chamber of secrets|prisoner of azkaban|goblet of fire|order of the phoenix|half blood prince|deathly hallows|part 1|part 2|pt 1|pt 2|pt i|pt ii|original motion picture soundtrack|official soundtrack|soundtrack|ost|john williams|patrick doyle|nicholas hooper|alexandre desplat|the weird sisters|watertower|music|extended version|official audio)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function rawClean(s) {
  return (s ?? '').toLowerCase().replace(/&/g, 'and').replace(/['’"`]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

async function fetchPlaylist(listId) {
  const url = `https://www.youtube.com/playlist?list=${listId}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });
  const html = await res.text();
  const m = html.match(/var ytInitialData = (\{.+?\});<\/script>/s);
  if (!m) return { playlistTitle: '', videos: [] };
  const data = JSON.parse(m[1]);
  const playlistTitle = data?.metadata?.playlistMetadataRenderer?.title ?? '';

  const found = [];
  const seen = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.lockupViewModel?.contentId && node.lockupViewModel?.metadata?.lockupMetadataViewModel?.title?.content) {
      const id = node.lockupViewModel.contentId;
      const title = node.lockupViewModel.metadata.lockupMetadataViewModel.title.content;
      if (/^[a-zA-Z0-9_-]{11}$/.test(id) && !seen.has(id)) {
        seen.add(id);
        found.push({ title, videoId: id, url: `https://www.youtube.com/watch?v=${id}` });
      }
      return;
    }
    if (node.playlistVideoRenderer?.videoId) {
      const vr = node.playlistVideoRenderer;
      const title = vr.title?.runs?.map((r) => r.text).join('') ?? vr.title?.simpleText ?? '';
      if (title && !seen.has(vr.videoId)) {
        seen.add(vr.videoId);
        found.push({ title, videoId: vr.videoId, url: `https://www.youtube.com/watch?v=${vr.videoId}` });
      }
      return;
    }
    if (Array.isArray(node)) node.forEach(walk);
    else Object.values(node).forEach(walk);
  };
  walk(data);
  return { playlistTitle, videos: found };
}

function matchTrackInVideos(specStr, videos) {
  const dashIdx = specStr.lastIndexOf(' - ');
  const trackName = dashIdx === -1 ? specStr.trim() : specStr.slice(0, dashIdx).trim();
  const targetNorm = normalize(trackName);
  const targetRaw = rawClean(trackName);
  const targetTokens = targetNorm.split(' ').filter((w) => w.length >= 2);

  let best = null;
  let bestScore = -1;

  for (const v of videos) {
    const vNorm = normalize(v.title);
    const vRaw = rawClean(v.title);

    let score = 0;
    if (vNorm === targetNorm && targetNorm.length > 0) score += 200;
    else if (vRaw === targetRaw) score += 200;
    else if (vRaw.includes(targetRaw) && targetRaw.length > 3) score += 140;
    else if (vNorm.includes(targetNorm) && targetNorm.length > 3) score += 120;

    if (targetTokens.length > 0) {
      const hits = targetTokens.filter((t) => vNorm.includes(t) || vRaw.includes(t));
      const ratio = hits.length / targetTokens.length;
      const extraPenalty = Math.max(0, vNorm.split(' ').length - targetTokens.length) * 3;
      score += ratio * 90 - extraPenalty;
    }

    // Handle singular/plural minor differences (e.g. "Requirements" vs "Requirement", "Fireplaces" vs "Fireplace")
    if (targetNorm.replace(/s\b/g, '') === vNorm.replace(/s\b/g, '') && targetNorm.length > 0) {
      score += 180;
    }

    // Avoid matching "Prologue: Book II" when searching plain "Prologue"
    if (targetNorm === 'prologue' && vRaw.includes('book ii')) score -= 120;
    // Prefer exact track over "suite" / "reprise" unless requested
    if (!targetNorm.includes('suite') && vRaw.includes('suite')) score -= 40;
    if (!targetNorm.includes('extended') && vRaw.includes('extended')) score -= 5;

    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }

  return bestScore >= 45 ? { match: best, score: Math.round(bestScore) } : { match: null, score: Math.round(bestScore) };
}

async function main() {
  const byBook = {};
  const summary = [];

  for (const pl of PLAYLISTS) {
    const data = await fetchPlaylist(pl.listId);
    console.log(`[${pl.label}] "${data.playlistTitle}" -> ${data.videos.length} tracks`);
    if (!byBook[pl.book]) byBook[pl.book] = [];
    for (const v of data.videos) {
      byBook[pl.book].push({ ...v, playlistLabel: pl.label });
    }
    summary.push({ label: pl.label, book: pl.book, title: data.playlistTitle, count: data.videos.length });
  }

  const strictPreview = [];
  const misses = [];
  let totalSpecs = 0;
  let totalMatched = 0;

  for (const [bookName, chapters] of Object.entries(CHAPTER_MAP)) {
    const pool = byBook[bookName] ?? [];
    for (const [chapterName, rawList] of Object.entries(chapters)) {
      const specs = rawList.split(' / ').map((s) => s.trim()).filter(Boolean);
      const primarySpec = specs[0];
      const secondarySpecs = specs.slice(1);

      const primaryRes = matchTrackInVideos(primarySpec, pool);
      totalSpecs += 1;
      if (primaryRes.match) totalMatched += 1;
      else misses.push({ book: bookName, chapter: chapterName, role: 'primary', track: primarySpec, bestScore: primaryRes.score });

      const secondaryTracks = secondarySpecs.map((sec) => {
        const res = matchTrackInVideos(sec, pool);
        totalSpecs += 1;
        if (res.match) totalMatched += 1;
        else misses.push({ book: bookName, chapter: chapterName, role: 'secondary', track: sec, bestScore: res.score });
        return {
          track_name: sec,
          matched_title: res.match?.title ?? null,
          playlist: res.match?.playlistLabel ?? null,
          official_song_yt__url: res.match?.url ?? '',
        };
      });

      strictPreview.push({
        book_name: bookName,
        song_properties: {
          chapter_name: chapterName,
          primary_track_name: primarySpec,
          official_song_yt__url: primaryRes.match?.url ?? '',
          ...(secondaryTracks.length > 0 ? { secondary_tracks: secondaryTracks } : {}),
        },
        _matched_video_title: primaryRes.match?.title ?? null,
        _playlist: primaryRes.match?.playlistLabel ?? null,
      });
    }
  }

  await fs.mkdir(path.resolve('scripts'), { recursive: true });
  await fs.writeFile(
    path.resolve('scripts/preview-playlist-mapping.json'),
    JSON.stringify(strictPreview, null, 2),
    'utf8'
  );
  await fs.writeFile(
    path.resolve('scripts/preview-raw-playlists.json'),
    JSON.stringify(byBook, null, 2),
    'utf8'
  );

  console.log(`\nMatched ${totalMatched}/${totalSpecs} track slots across ${strictPreview.length} chapters!`);
  console.log(`Misses (${misses.length}):`);
  for (const miss of misses) {
    console.log(`  - [${miss.book}] ${miss.chapter} (${miss.role}): "${miss.track}" (bestScore=${miss.bestScore})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
