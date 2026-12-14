/**
 * A page per genre (P9): what makes it this genre, what to listen for, and what people often get
 * wrong. Short versions of the overviews in docs/09, for reading next to the music.
 */

export interface GenrePage {
  id: string;
  name: string;
  /** The lenses this page belongs to. */
  lensIds: string[];
  intro: string;
  points: { title: string; text: string }[];
  /** Records, and what to listen for. */
  listen: { record: string; what: string }[];
  /** Things often said that aren't true. */
  myths?: string[];
  /** Build it up in this order, and hear each step before the next. */
  steps?: string[];
  /** How far to trust this page. */
  trust: string;
}

export const GENRES: GenrePage[] = [
  {
    id: 'house',
    name: 'House',
    lensIds: ['house'],
    intro: 'Dance music from Chicago, early 1980s, made from disco with drum machines. A kick on every beat, and chords that go round.',
    points: [
      { title: 'Three things hardly ever change', text: 'The kick on every beat, the clap or snare on 2 and 4, and an open hat between the beats. All three come from disco.' },
      { title: 'The groove is in the quiet hits', text: 'Swing only moves the small steps in between. So the life of a beat is in its ghost notes: soft hats, a rim, a shaker.' },
      { title: 'The chords don’t have to go anywhere', text: 'Two to four chords in two or four bars, very often minor. Back and forth between two minor chords is the safest start there is.' },
      { title: 'Threes against the kick', text: 'Many stabs and bass lines count in threes. A bar doesn’t fit them, so they slide against the beat and catch up at the end.' },
      { title: 'One shape, moved around', text: 'Often, not always. Producers sampled one chord and played it at other heights. Every chord is then the same kind, also when that leaves the key.' },
    ],
    listen: [
      { record: 'Marshall Jefferson, “Move Your Body”', what: 'Three plain minor chords in one bar, on a piano. Nothing richer is needed.' },
      { record: 'Mr. Fingers, “Can You Feel It”', what: 'Long chords, held and not played as stabs. Listen to what moves under them.' },
      { record: 'Frankie Knuckles, “The Whistle Song” (EK 12" mix)', what: 'Two major chords, two bars each, with a light bass that falls around the beats.' },
    ],
    myths: ['“House chords sit between the beats.” The open hat does. Of the stabs that were written out from records, about half hit beat 1, and none of them plays only between the beats.', '“House needs rich chords.” Some of the best-known records use plain ones.', '“The bass must never hit with the kick.” Many of them do.'],
    steps: ['The kick alone', 'A clap on 2 and 4', 'The open hat between the beats', 'One or two quiet hats, with some swing', 'Two minor chords, held', 'The same chords as stabs, in threes', 'A bass on the roots'],
    trust: 'The beat, the order of how much each style swings, and the common chords are well supported. Most patterns come from written transcriptions, many of one producer, Kerri Chandler.',
  },
  {
    id: 'deep-house',
    name: 'Deep house',
    lensIds: ['deep-house'],
    intro: 'House with less in it, and richer chords.',
    points: [
      { title: 'Chords from jazz-funk and soul', text: '7ths and 9ths, held as a pad or played as stabs. Often one shape, moved around.' },
      { title: 'Small changes', text: 'One kick less, an extra hat. Big fills and build-ups belong to other music.' },
      { title: 'Much of it is sound', text: 'Muffled, warm and dusty. The app gives you the notes, and the sound is for your OP-XY.' },
    ],
    listen: [
      { record: 'Mr. Fingers, “Can You Feel It”', what: 'One of the first deep house records: a minor key, and long chords instead of stabs.' },
      { record: 'Motor City Drum Ensemble, “Raw Cuts #3”', what: 'Three bars on one chord. In bar four it goes through two others of the same kind.' },
      { record: 'Kerri Chandler, “Where Is Love?”', what: 'One sampled minor 9th chord at three heights.' },
    ],
    myths: ['“Everything called deep house is the same music.” In the 2010s the name was also used for something else, built around a big bass. This page is about the older kind.'],
    trust: 'Good for the chords. The drum patterns are teachers’ examples of the style, mostly from one magazine.',
  },
  {
    id: 'garage-house',
    name: 'Garage house (New York, New Jersey)',
    lensIds: ['garage-house'],
    intro: 'Soulful house with a shuffle. Named after a New York club, the Paradise Garage. In New Jersey they simply called it “club”.',
    points: [
      { title: 'The shuffle is its own', text: 'It swings more than any other house here, and that came from how producers there programmed their drum machines.' },
      { title: 'Chords that come early', text: 'Syncopated stabs, and often a push: the next chord just before its bar.' },
      { title: 'Voices from church and R&B', text: 'A big part of what you’d recognise, and nothing notes can give.' },
    ],
    listen: [
      { record: 'Kerri Chandler, “Track 1 (The Way It Goes)”', what: 'Stabs in threes over two chords in one bar.' },
      { record: 'Kerri Chandler, “Checkmate”', what: 'A bass that never plays together with a kick, and chords that come in early.' },
    ],
    myths: ['“Garage is garage.” UK garage came later. It’s faster, takes its bass from jungle, and often drops kicks. This app only has the American kind.'],
    trust: 'That it swings clearly is well supported, how much exactly less so. “Quick and upbeat” is a setting of ours, and no established style.',
  },
  {
    id: 'soulful-house',
    name: 'Soulful house',
    lensIds: ['soulful-house'],
    intro: 'House with singers, live players, and songs from soul and gospel.',
    points: [
      { title: 'On paper it’s nearly garage', text: 'The notes hardly differ. What makes it soulful is the voice, and people playing.' },
      { title: 'More percussion', text: 'A shaker that keeps rolling, a tambourine, congas.' },
      { title: 'Chords that lift', text: 'For instance two rising chords that arrive on the minor one, as in “Finally”.' },
    ],
    listen: [
      { record: 'Masters At Work, “To Be In Love” (MAW dub)', what: 'Three warm chords in two bars.' },
      { record: 'CeCe Peniston, “Finally”', what: 'Two chords that rise, and then home.' },
    ],
    trust: 'The least certain house page. We found nobody who wrote down how gospel chords are used in house.',
  },
  {
    id: 'jazzy-house',
    name: 'Jazzy house',
    lensIds: ['jazzy-house'],
    intro: 'House drums with jazz on top.',
    points: [
      { title: 'The kick stays', text: 'That’s the border. When two house producers let jazz drumming replace it, they said themselves that it was no longer house.' },
      { title: 'Jazz brings the chords', text: '9ths and 13ths, and chords that lead somewhere, such as a chain of two–fives. Sometimes also a solo.' },
      { title: 'It swings like house', text: 'Jazz swings its 8ths and house its 16ths. Put jazz rhythms straight onto house and they land just after the open hat. So this app plays them at double speed.' },
      { title: 'A ride is fine', text: 'As colour. In jazz it keeps the time, and here the kick does.' },
    ],
    listen: [
      { record: 'Kerri Chandler, “Rain”', what: 'Long chains of jazz chords over a house beat.' },
      { record: 'St Germain, “Rose Rouge”', what: 'A house beat with a jazz ride on top.' },
    ],
    trust: 'That the drums stay house and the chords come from jazz is well supported. The drum patterns rest on one example. That jazz rhythms fit at double speed is our own reasoning: we found no producer who says it.',
  },
  {
    id: 'breaks',
    name: 'Breaks',
    lensIds: ['house-breaks', 'breakbeat'],
    intro: 'A way of drumming more than one genre. It’s under slow trip-hop and under fast drum and bass. What they share is the beat, and everything else differs.',
    points: [
      { title: 'It comes from a few seconds of old records', text: 'A break is the moment where the band stops and the drummer plays on. DJs repeated it, and producers cut it up.' },
      { title: 'The kick to know', text: 'Take a plain beat, and move the kick on beat 3 half a beat later. Nearly all the famous breaks have that kick.' },
      { title: 'Ghost notes make it live', text: 'About half of the famous breaks have them: soft snares just before and after beat 3, and one into the next bar.' },
      { title: 'One snare that moves', text: 'In the last bars of the Amen break, the snare you expect on beat 4 comes late, and the beat seems to fall forward.' },
      { title: 'At house speed', text: 'Keep house’s chords and bass, and change only the beat. Long, soft chords are a good start, because the drums are busy.' },
    ],
    listen: [
      { record: 'The Honey Drippers, “Impeach the President”', what: 'The first seconds: kick, snare and one open hat, and nothing else.' },
      { record: 'The Winstons, “Amen, Brother”', what: 'At 1:26: two ordinary bars, and then two where the snare comes late.' },
      { record: 'James Brown, “Sex Machine”', what: 'On beat 3 the bass and the kick are silent, and the guitar plays its longest chord there.' },
    ],
    myths: ['“Breaks swing.” Some do. Amen and Funky Drummer are nearly straight.', '“Broken beat is a kind of breakbeat.” Its beats are programmed, and not cut from old records.'],
    steps: ['A plain beat: kick on 1 and 3, snare on 2 and 4', 'The kick on 3, half a beat later', 'A second kick right after the first', 'Quiet snares around beat 3', 'In the second bar, one loud snare late'],
    trust: 'The famous breaks are the best documented thing in this app: several people wrote them out separately. The modern beats are single lessons.',
  },
  {
    id: 'techno',
    name: 'Techno',
    lensIds: ['techno'],
    intro: 'From Detroit, mid 1980s. It starts with the same beat as house, and goes somewhere else with it.',
    points: [
      { title: 'The clap is optional', text: 'On 2 and 4, on one of them, on every kick, or nowhere. Without it the bar stops swaying and starts to roll.' },
      { title: 'Something runs on every 16th', text: 'A hat, a shaker, toms or a low rumble, evenly. House puts a few uneven, quiet hits there.' },
      { title: 'The chords stay put', text: 'One note, one minor chord or one riff can last the whole track. What changes is when it plays, and how it sounds.' },
      { title: 'Change by switching parts on and off', text: 'Often every eight bars or so. “The Bells”, one of the best-known tracks, has no drum fills at all.' },
      { title: 'Usually faster', text: 'Around 133 beats a minute in the middle, against 125 for house. And mostly straighter.' },
      { title: 'A lot is sound', text: 'Distortion, echo, a filter that slowly opens. Notes can’t do that.' },
    ],
    listen: [
      { record: 'Jeff Mills, “The Bells”', what: 'Parts come in and drop out, and no drum fill anywhere.' },
      { record: 'Aril Brikha, “Groove La Chord”', what: 'One chord, three hits a bar.' },
      { record: 'Plastikman, “Spastik”', what: 'A whole track of nothing but drums.' },
      { record: 'Inner City, “Good Life”', what: 'Techno with real chords: one minor shape at four heights.' },
    ],
    myths: ['“Techno has no clap on 2 and 4.” Nearly half of the lessons we read have one.', '“Techno is never swung.” Detroit swings about as much as deep house.'],
    steps: ['The kick', 'A hat between the beats', 'A clap on 2 and 4, then only on 2, then none: hear the difference', 'A quiet hat on every 16th', 'A rim that stays off the kick', 'One small change in bar 4', 'One minor stab'],
    trust: 'Nearly everything written about techno patterns is a lesson, most of it from one magazine. The techno genre in this app doesn’t use this research yet.',
  },
  {
    id: 'jazz',
    name: 'Jazz',
    lensIds: ['jazz-old', 'jazz-modern'],
    intro: 'A hundred years of music under one name. This page is about what most people mean by it, and a little about the rest.',
    points: [
      { title: 'A cymbal keeps the time', text: 'The ride, with the hi-hat closing on 2 and 4 and a walking bass. The kick and snare add short hits in between.' },
      { title: 'Away, tension, home', text: 'The chords make the same move again and again: a two–five–one. In about three of four tunes in a large collection you’ll find it somewhere.' },
      { title: 'Two notes carry a chord', text: 'The 3rd and the 7th. In a two–five–one, at each change one of them stays and the other goes down one small step. That’s why those chords connect so smoothly.' },
      { title: 'Swing depends on the speed', text: 'A lot at a medium tempo, and only a little when it’s fast.' },
      { title: 'It answers', text: 'In the recordings that were counted, pianists hardly ever play the same rhythm twice in a row. So the cymbal can loop, but the chords shouldn’t.' },
      { title: 'But not all jazz is like this', text: 'Bossa and jazz-funk don’t swing their 8ths. Modal jazz can stay on one chord for 8 or 16 bars.' },
    ],
    listen: [
      { record: 'Charlie Parker, “Ko-Ko”', what: 'Very fast, and the chords keep moving on.' },
      { record: 'Miles Davis, “So What”', what: 'One chord for 16 bars, then the same a semitone higher for 8, then back for 8.' },
      { record: 'Herbie Hancock, “Chameleon”', what: 'Jazz-funk: a bass line you remember, and two chords, a bar each, in the main groove.' },
    ],
    myths: ['“Modern jazz is recent jazz.” In books, modern jazz starts in the 1940s.', '“Chord notes belong on the beat.” It’s only a tendency: in bebop, a little over half of the notes on a beat belong to the chord.', '“More added notes is more jazz.” Most chords are written plainly, and players add the colour.'],
    steps: ['One chord that’s home', 'A two–five–one', 'Only the 3rd, the 7th and a bass', 'One long note per chord for a melody', 'Take away beat 1, and let the melody start later', 'Repeat the rhythm with other notes: now it’s a tune'],
    trust: 'The most solid of the research, with numbers from large collections. The jazz genres in this app don’t use it yet.',
  },
  {
    id: 'drum-and-bass',
    name: 'Drum and bass',
    lensIds: ['drum-and-bass'],
    intro: 'Fast breakbeat music from the UK, from the early 1990s: drums at about 174 beats a minute, and a bass that moves half as fast.',
    points: [
      { title: 'The two-step', text: 'A kick on 1, a loud snare on 2 and 4, and a second kick half a beat after beat 3, just before the second snare. It’s the skeleton of the old funk breaks, played much faster and cleaner.' },
      { title: 'One snare moves', text: 'The second snare can come half a beat early or late, often only in every second bar. The early one, with soft snares behind it, is what makes it sound like jungle.' },
      { title: 'Slow over fast', text: 'The bass changes once or twice a bar, so the music feels half as fast as the drums. Much of a drum and bass bass is its sound: a deep sub, or a reese that moves by itself while the note is held.' },
      { title: 'Liquid has the chords', text: 'Minor 9ths and major 7ths, each held about a bar, on a soft electric piano or a pad. A minor 9th and the major 7th a minor 3rd up share four notes, so only the bass has to move.' },
      { title: 'Rollers are a groove', text: 'Not a style, say the producers: a beat that isn’t too broken and a bass of long single notes that keeps rolling for sixteen bars and more.' },
      { title: 'Halftime is the same tempo', text: 'One snare a bar, on beat 3, and it feels like 87. The “Half as fast” move makes it from any two-step.' },
    ],
    listen: [
      { record: 'Alex Reece, “Pulp Fiction”', what: 'Named as the record that made the two-step the standard beat.' },
      { record: 'Marcus Intalex & ST Files, “Universe”', what: 'Liquid: soft keys over a calm, rolling beat.' },
      { record: 'Dr S Gachet, “Remember the Roller”', what: 'How little changes over sixteen bars.' },
      { record: 'Dub Phizix & Skeptical ft. Strategy, “Marka”', what: 'Halftime: the speed stays, the snare comes once a bar.' },
      { record: 'Renegade, “Terrorist”', what: 'Jungle, with the reese bass.' },
    ],
    myths: [
      '“Drum and bass needs the Amen.” Jungle does. Modern drum and bass builds its beat from single hits, and lays a break on top only for texture.',
      '“Halftime is slower music.” The tempo stays at about 174; only the snare moves.',
      '“Two-step means UK garage.” In drum and bass it’s the standard beat. They share the kick and snare, at 174 and at 130.',
      '“Liquid is happy drum and bass.” It’s mostly minor.',
    ],
    steps: ['A kick on 1 and a snare on 2 and 4, at 174', 'The second kick half a beat after beat 3', 'A ride or hats on every 8th', 'In the second bar, the last snare half a beat early', 'A few quiet snares', 'One long sub note per bar on the root', 'Two chords, a minor 9th and a major 7th, a bar each'],
    trust: 'The two-step is in every lesson we found and is safe. Everything else comes from lessons and the famous breaks: no drum and bass record has been written out note by note in any source we could read. The bass lines and the chord loops are the thinnest part. Nothing has been checked by ear.',
  },
  {
    id: 'hardgroove',
    name: 'Hardgroove',
    lensIds: ['hardgroove'],
    intro: 'Techno from mid-1990s London, named by Ben Sims. It’s built like a DJ’s loop: a hard kick, a loose open hat, and layers of swung percussion that make it bounce. Tribal techno, with its toms, is folded in.',
    points: [
      { title: 'It starts as techno', text: 'A kick on every beat, an open hat between, a ride. Jeff Mills’s “The Bells”, which hardgroove points back to, is just that.' },
      { title: 'The groove is in the layers', text: 'A shaker on every 16th, loud and soft in turn, and percussion that answers itself every two beats: congas, bongos, woodblocks.' },
      { title: 'It swings, the kick doesn’t', text: 'Swing moves only the shaker and percussion; kick and hat stay put. No source gives a number, so 55 to 60% is a guess.' },
      { title: 'It hardly changes', text: 'Loops of one or two bars. A tom every other bar, an extra kick every eight, parts switched on and off. No big fills.' },
      { title: 'Little harmony', text: 'A bass that sits with the kick, a stab, sometimes one jazzy chord on electric piano. Often nothing.' },
      { title: 'Tribal: toms forward', text: 'Toms in every gap between the kicks, or a soft tom on every 16th. Less swing.' },
    ],
    listen: [
      { record: 'Jeff Mills, “The Bells”', what: 'A straight, overdriven kick, an open hat, a ride in 8ths. Parts come in every 8 or 16 bars, and there’s no fill.' },
      { record: 'Jeff Mills, Kat Moda EP', what: 'One-bar loops, a high, saturated kick, and shuffling shakers and clave on top.' },
      { record: 'Truncate, “The Bell”', what: 'Two woodblocks talking to each other between the kicks.' },
      { record: 'Black Girl/White Girl, “Delusion”', what: 'The revival: swung drums, an acid line and the odd cowbell.' },
    ],
    myths: ['“Add a bongo and it’s hardgroove.” Mark Broom: that “totally misses the point”.', '“Hardgroove is hard techno.” It’s 130 to 140 and about the hips; today’s hard techno is faster and about kicks.', '“Hard means straight.” Hardgroove swings.'],
    steps: ['Kick on every beat, open hat between', 'A ride on every 8th', 'A shaker on every 16th, then swing until it limps', 'A clap on 2 and 4', 'A conga figure of two beats, and one that answers it', 'One tom in bar 2'],
    trust: 'No hardgroove record has been written out note by note. The patterns are from lessons, or worked out from what they say, and a few (the congas) are a stand-in. Resident Advisor’s history of it in ten tracks couldn’t be read yet.',
  },
  {
    id: 'schranz',
    name: 'Schranz',
    lensIds: ['schranz'],
    intro: 'German hard techno from Frankfurt, late 1990s, named by Chris Liebing. A distorted kick and a distorted percussion loop were the whole track.',
    points: [
      { title: 'Nearly all of it is sound', text: 'Overdrive on everything, heavy compression, a low rumbling tail after each kick. Liebing meant tracks that sounded raw, overdriven and dirty.' },
      { title: 'The notes are a plain frame', text: 'A kick on every beat, an open hat and a ride between, often a clap on 2 and 4, and a percussion loop. Nobody has written one down exactly.' },
      { title: 'Straight and fast', text: 'About 140 to 145 bpm at first, 150 and up from the 2000s. No source mentions swing.' },
      { title: 'Usually nothing on top', text: 'No chords, no melody. The bass is often just the kick’s tail. The revival since 2023 adds vocals and big breakdowns.' },
      { title: 'Groove, still', text: 'Attack: tribal influences kept crowds dancing. Toms between the kicks are the nearest notes can get.' },
    ],
    listen: [
      { record: 'Chris Liebing, “The Real Schranz”', what: 'Named as the style’s prime example. No source takes it apart, so listen for kick, loop and distortion.' },
      { record: 'Stigmata, Chapter One', what: 'Liebing and André Walter: “tough driving grooves and dark edged funk”.' },
      { record: 'INSTIGATOR, “Blue Foot”', what: 'Picked by a revival DJ as a classic old-school schranz track.' },
    ],
    myths: ['“Schranz is just speed.” Liebing didn’t mean a tempo, he meant raw and dirty.', '“Schranz is the same as hard techno.” Liebing says the hard techno scene hijacked the word.', '“Schranz has no groove.” It kept its groove; that’s what set it apart.'],
    steps: ['Kick on every beat, open hat between', 'A ride between the beats and a clap on 2 and 4', 'Swing off, tempo to 145 or 150', 'Turn the kit’s drive and grit up', 'A short low note between the kicks, for the kick’s tail', 'Toms in the gaps, for the tribal side'],
    trust: 'The sound is described well in words, and its details only by producers’ forums. No schranz record has been written out, so the patterns are a frame, not the patterns of the style.',
  },
];

export const genreForLens = (lensId: string | null): GenrePage | undefined => GENRES.find((g) => lensId !== null && g.lensIds.includes(lensId));
