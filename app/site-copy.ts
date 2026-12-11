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
    crossTitle: "The Cross",
    crossCopy: "He died for us.",
    tombTitle: "The Empty Tomb",
    tombCopy: "He rose for us.",
    gospelClosing: "Because He lives, we have hope.",
    gospelScripture: "John 3:16 · 1 Corinthians 15:3–4",
  },
  "Greetings and gallery": {
    greetingTitle: "Because He came, we celebrate.",
    greetingCopy: "Merry Christmas from our school family to yours.",
    cardTitle: "Merry Christmas",
    cardCopy: "From our school family to yours.",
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
  logo: { label: "School logo", src: "/anita-methodist-logo.png", alt: "Anita Methodist School · Lead Kindly Light" },
  nativity: { label: "Nativity", src: "/nativity.webp", alt: "Mary and Joseph beside the infant Jesus in a manger, with sheep outside the lantern-lit stable and the Star of Bethlehem overhead." },
  gallery1: { label: "Gallery photo 1", src: "", alt: "" },
  gallery2: { label: "Gallery photo 2", src: "", alt: "" },
  gallery3: { label: "Gallery photo 3", src: "", alt: "" },
};

export type ImageKey = keyof typeof imageFields;
export type ContentImage = { src: string; alt: string };
export const imageKeys = Object.keys(imageFields) as ImageKey[];
export const copyKeys = Object.keys(defaultCopy) as CopyKey[];
export const mediaBucket = "christmas-media";
