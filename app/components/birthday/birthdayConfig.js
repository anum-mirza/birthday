export const BIRTHDAY_CONFIG = {
  // Personalization
  name: "ANUM ", // <-- Replace with her actual name
  headline: "Happy Birthday!",
  romanticTitle: "Every wish I have is for you.",
  romanticMessage:
    "Thank you for bringing so much warmth, laughter, and magic into my life. Here is to another unforgettable year together.",
  giftMessage: "Your real gift is one more year of making beautiful memories together. I love you! ♥",

  // Color theme (Blush pink, cream, warm gold)
  colors: {
    backgroundPlayful: "#FFF5F7",
    backgroundRomantic: "#1E1320",
    blushPink: "#F7C6D0",
    cream: "#FFF8F0",
    warmGold: "#E6B86A",
    confetti: ["#F7C6D0", "#E6B86A", "#FFF8F0", "#FF9EB5", "#FFD166"],
  },

  // Paths to your 3D models inside public/models/
  models: {
    cat: "/models/famous_standing_cat_xd.obj",
    cake: "/models/Cake.obj",
  },

  // Fine-tune where the cake sits relative to the cat
  cakeAttachment: {
    scale: 0.36,
    offset: { x: 0.06, y: 0.6, z: 1.02 },
  },

  // Animation & interaction timing (seconds)
  timing: {
    entranceDuration: 2.4,
    stumbleStart: 1.45,
    stumbleDuration: 0.5,
    celebrateDuration: 2.4,
  },

  // Optional audio paths (place your own MP3s in public/audio/)
  audio: {
    entrance: "/music/oiia-oiia-sound.mp3",
    wiggle: "/music/happy-happy-happy-cat-meme.mp3",
    wish: "/music/wiwiwi-wawawa-cat-meme-full.mp3",
    gift: "/music/happy-happy-happy-cat-meme.mp3",
  },
};
