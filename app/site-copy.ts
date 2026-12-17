export const contentGroups = {
  "School and navigation": {
    schoolName: "Anita Methodist School",
    motto: "Lead Kindly Light",
    skipContent: "Skip to main content",
    navigation: "Christmas microsite",
    explore: "Explore",
    navHome: "Christmas",
    navGoodNews: "Good News",
    navGreetings: "Greetings",
    navMoments: "Moments of Joy",
    navFinale: "Pass the Light",
    backHome: "Back to the beginning",
    pauseEffects: "Pause effects",
    musicPending: "Music coming soon",
    musicPlay: "Play music",
    musicMute: "Mute music",
    musicUnmute: "Unmute music",
  },
  "Intro and hero": {
    introLabel: "Christmas introduction",
    introOpening: "A world waiting for hope.",
    introReveal: "Heaven came near.",
    skipIntro: "Skip intro",
    title: "The Light Has Come",
    tagline: "Heaven came near. Hope was born.",
    heroScripture: "John 1:5",
    heroLink: "Read the Good News",
    description: "A Christmas greeting from Anita Methodist School. Heaven came near. Hope was born.",
  },
  "Scripture ribbon": {
    ribbonLabel: "Christmas messages",
    ribbon1: "Glory to God in the highest!",
    ribbon2: "Joy to the World!",
    ribbon3: "Peace on Earth!",
    ribbon4: "Come, Let Us Adore Him!",
    ribbon5: "Unto Us a Saviour Is Born!",
    ribbon6: "For unto you is born this day a Saviour · Luke 2:11",
  },
  "Good News": {
    gospelTitle: "Good News",
    mangerTitle: "The Manger",
    mangerCopy: "Jesus was born. He came for us.",
    mangerDetail: "God sent His Son to save us from our sins. The Word became flesh and lived among us.",
    mangerScripture: "Matthew 1:21 · John 1:14",
    crossTitle: "The Cross",
    crossCopy: "He died for us.",
    crossDetail: "Jesus bore our sins on the cross to bring us back to God.",
    crossScripture: "Romans 5:8–10 · 1 Peter 2:24",
    tombTitle: "The Empty Tomb",
    tombCopy: "He rose for us.",
    tombDetail: "Jesus rose on the third day, conquering death and giving us a living hope.",
    tombScripture: "1 Corinthians 15:3–4 · 1 Peter 1:3",
    gospelClosing: "Because He lives, we have hope.",
    gospelScripture: "John 3:16 · 1 Corinthians 15:3–4",
  },
  "Greetings and gallery": {
    greetingTitle: "Because He came, we celebrate.",
    greetingCopy: "Merry Christmas from our school family to yours.",
    cardTitle: "Merry Christmas",
    cardCopy: `Dear AMSters and Families,

Let this Christmas bring more love into our homes, more kindness into our lives and more hope into our hearts.

"For unto you is born this day… a Saviour, who is Christ the Lord." – Luke 2:11

May the joy of Christ fill your homes, His peace guard your hearts and His blessings lead you throughout the coming year.

Wishing you all a Christ-filled Christmas!`,
    cardOpen: "Open card",
    cardClose: "Close card",
    galleryTitle: "Moments of Joy",
    galleryCopy: "Celebrating His goodness together.",
  },
  "Candle and sharing": {
    finaleTitle: "Pass the Light",
    candleUnlit: "The light was never meant to stop with you.",
    candleLit: "Let His light shine through you.",
    candleUnlitCaption: "Tap to light the candle.",
    candleLitCaption: "One light can illuminate another.",
    candleLight: "Light the Candle",
    candleShare: "Pass the Light",
    shareGreeting: "Share the greeting",
    shareWhatsApp: "Share on WhatsApp",
    shareCopy: "Copy link",
    candleReset: "Experience again",
    copiedStatus: "Greeting link copied.",
    manualStatus: "Select and copy the greeting link below.",
    manualLink: "Greeting link",
    sharedMessage: "Merry Christmas from Anita Methodist School. Heaven came near. Hope was born.",
  },
};

type UnionKeys<T> = T extends unknown ? keyof T : never;
export type CopyKey = UnionKeys<(typeof contentGroups)[keyof typeof contentGroups]>;
export type SiteCopy = Record<CopyKey, string>;
export const defaultCopy = Object.assign({}, ...Object.values(contentGroups)) as SiteCopy;

export const imageFields = {
  logo: { label: "School logo", src: "/anita-methodist-logo-v2.webp", alt: "Anita Methodist School · Lead Kindly Light" },
  nativity: { label: "Nativity", src: "/christmas-hero-isaiah-9-6.webp", alt: "A radiant Star of Bethlehem shines above a manger, with the words ‘For unto us a child is born,’ Isaiah 9:6." },
  gallery1: { label: "Gallery photo 1", src: "/gallery/gallery-01.webp", alt: "Students in costume perform a nativity scene beneath a Christmas celebration backdrop." },
  gallery2: { label: "Gallery photo 2", src: "/gallery/gallery-02.webp", alt: "A wide view of the school Christmas pageant, with students in costume and a nativity stable." },
  gallery3: { label: "Gallery photo 3", src: "/gallery/gallery-03.webp", alt: "Students in Santa hats gather together in their school hallway." },
  gallery4: { label: "Gallery photo 4", src: "/gallery/gallery-04.webp", alt: "Santa visits a classroom as students play music and celebrate Christmas." },
  gallery5: { label: "Gallery photo 5", src: "/gallery/gallery-05.webp", alt: "Students and teachers sing Christmas carols together." },
  gallery6: { label: "Gallery photo 6", src: "/gallery/gallery-06.webp", alt: "Santa greets students during a classroom Christmas celebration." },
};

export type ImageKey = keyof typeof imageFields;
export type ContentImage = { src: string; alt: string };
export const imageKeys = Object.keys(imageFields) as ImageKey[];
export const copyKeys = Object.keys(defaultCopy) as CopyKey[];
export const mediaBucket = "christmas-media";
