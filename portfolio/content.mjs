// Public project copy and supporting material for dev0l.com.
// Paths are relative to the built site root so the site works both locally and on GitHub Pages.
export const reportPath = "reports/Creative-Space-Examination-Report-Marcus-Mobark.pdf";

export const hubFrames = [
  {
    label: "At rest",
    file: "creative-hub-rest.webp",
    width: 800,
    height: 1000,
    alt: "One turquoise point of light sits in the middle of a dark grid.",
    caption: "At rest, the hub gives you one place to begin. Hold the light to discover the menu."
  },
  {
    label: "Open hub",
    file: "creative-hub-spaces.webp",
    width: 800,
    height: 1000,
    alt: "Four lit paths connect a central point to Image, Audio, Video and Re-Ember.",
    caption: "A long press reveals four paths. The light shows where each one leads."
  },
  {
    label: "Re-Ember",
    file: "creative-hub-reember.webp",
    width: 800,
    height: 1000,
    alt: "The selected Re-Ember branch glows amber and reveals the µEmbers option.",
    caption: "Inside Re-Ember, the paths turn amber and a second tier reveals µEmbers."
  }
];

export const projects = [
  {
    slug: "creative-space",
    index: "01",
    name: "Creative Space",
    shortLabel: "Creative Space",
    accent: "cyan",
    hubPos: "tl",
    category: "Gesture design",
    platform: "Android",
    year: "2026",
    line: "A drawing canvas hidden inside a gesture-driven hub.",
    dek: "A phone can be a pen. Getting from a quiet screen to the first stroke became a design problem of its own.",
    stack: ["Kotlin", "Jetpack Compose", "Android sensors"],
    outcome: "Working prototype & degree report",
    cover: "creative-hub-spaces.webp",
    coverAlt: "The open Creative Space hub",
    visual: "hub",
    plateHighlights: [
      "Four gesture verbs: Discover, Unwind, Commit, Navigate",
      "Decoupled hubState, currentSpace & selectedOption",
      "Rotation-vector tilt drawing with pause & Keep return loop"
    ],
    sections: [
      {
        id: "origin",
        title: "From noticing motion to drawing with it",
        text: "In Denim Detector, motion was something to measure. I wanted to find out what it could let someone do. In the drawing prototype, one reading establishes the starting position. Changes in the phone’s roll then move the drawing point sideways, and changes in pitch move it vertically."
      },
      {
        id: "decision",
        title: "A place and a choice are different states",
        text: "The gesture map exposed a state the menu code allowed but the screen never showed. Being inside Image and having a tool selected had been tangled together. I gave the current space and the selected option separate fields. Back could then clear the tool selection before closing the space. The same menu depth could serve Audio and Video."
      },
      {
        id: "outcome",
        title: "Four gestures with distinct jobs",
        text: "Hold the light to discover the spaces. Tap a node to choose a path. Pinch out to enter an armed destination. Tap the centre or use Android Back to unwind a level. The gesture map records each transition, including the return from Gallery to Canvas."
      }
    ],
    galleryTitle: "An earlier menu",
    galleryNote: "I kept screenshots of the dot, the menu tiers and the canvas alongside the Figma studies. They gave me specific transitions to discuss in Antigravity. These two screens come from the course hand-in.",
    gallery: [
      {
        label: "Open Drawing",
        file: "cs-hub-open.webp",
        width: 880,
        height: 880,
        alt: "Early hub with Drawing, Sound marked Locked, and Settings.",
        caption: "The first tier offered Drawing, Sound and Settings. The screen explicitly marked Sound as locked."
      },
      {
        label: "Find Free Canvas",
        file: "cs-canvas-choices.webp",
        width: 880,
        height: 880,
        alt: "The Drawing submenu shows Free Canvas and Import Canvas marked Soon.",
        caption: "Opening Drawing revealed Free Canvas. Import Canvas was marked as a future option in this build."
      }
    ],
    sources: [
      ["Read the gesture map", "https://github.com/dev0l/creative-space/blob/main/GESTURE_MAP.md"],
      ["Inspect the motion mapping", "https://github.com/dev0l/creative-space/blob/main/app/src/main/java/com/devol/creativespace/sensors/MotionMapper.kt"],
      ["Read the development log", "https://github.com/dev0l/creative-space/blob/main/MYTHOLOGY.md"]
    ],
    related: [
      { slug: "denim-detector", line: "Where the sensor experiments began" },
      { slug: "ember", line: "Another approach to finding your way back" }
    ]
  },
  {
    slug: "ember",
    index: "02",
    name: "Ember",
    shortLabel: "Ember",
    accent: "amber",
    hubPos: "br",
    category: "Navigation & inquiry",
    platform: "React Native",
    year: "2026",
    line: "A place to catch a thought and return to the question inside it.",
    dek: "Sometimes a thought is worth saving before I know what to do with it. Ember lets me capture a Spark, carry it into an Ember and develop an inquiry.",
    stack: ["React Native", "Expo", "Reanimated", "SQLite"],
    outcome: "Android release & plate tested",
    cover: "ember-split.webp",
    coverAlt: "The Sparks and Embers plates in Ember",
    visual: "ember",
    plateHighlights: [
      "Quick Capture catches a Spark without leaving the horizon seam",
      "Mechanical sliding plates preserve stack order across territories",
      "100% on-device SQLite storage with deterministic Inquiry engine"
    ],
    sections: [
      {
        id: "origin",
        title: "Save a thought before asking for structure",
        text: "Quick Capture grew out of a first-use question. How much should someone have to understand about Ember before they can save something? A Spark gives a new thought a place to linger. Carrying it into an Ember is a separate choice."
      },
      {
        id: "decision",
        title: "Keep the place you came from",
        text: "Creative Space explored how to enter and unwind a branch. In Ember I tried sliding plates. Opening a collection and then an individual Ember builds a stack. Changing focus changes which plate is open while keeping the order of the stack visible."
      },
      {
        id: "outcome",
        title: "Check the return journey on Android",
        text: "In a recorded Android emulator run on 14 October 2026, an individual Ember was open when the tester switched to Sparks. Returning reopened that same Ember with its collection above it. That round trip gave the navigation rule a concrete test."
      }
    ],
    galleryTitle: "Two views from Ember",
    galleryNote: "Original Android captures from the November build.",
    gallery: [
      {
        label: "Split view",
        file: "ember-split.webp",
        width: 540,
        height: 1080,
        alt: "Ember’s main view with the Embers plate above the Sparks plate.",
        caption: "The split view keeps both places within reach. A Spark can be caught from the lower plate."
      },
      {
        label: "Open Ember",
        file: "ember-item.webp",
        width: 540,
        height: 1080,
        alt: "An individual Ember called Idea, its collection above, with Sparks held at the lower edge.",
        caption: "An individual Ember is open. Its collection remains above it and the Sparks plate sits at the lower edge."
      }
    ],
    sources: [
      ["Inspect the plate navigation", "https://github.com/dev0l/ember/blob/main/src/components/plates/TerritoryStage.tsx"],
      ["Explore the repository", "https://github.com/dev0l/ember"],
      ["Read the Ember privacy policy", "../ember/privacy/index.html"]
    ],
    related: [
      { slug: "creative-space", line: "Compare a different navigation language" },
      { slug: "trapp", line: "Another way to give raw material structure" }
    ]
  },
  {
    slug: "denim-detector",
    index: "03",
    name: "Denim Detector",
    shortLabel: "Denim Detector",
    accent: "crimson",
    hubPos: "bl",
    category: "Sensor experiment",
    platform: "Android",
    year: "2026",
    line: "An accidental call prompted a pocket-sized sensor experiment.",
    dek: "When a phone rang from someone’s pocket, I was never quite sure whether to answer. Could darkness and movement offer a clue?",
    stack: ["Kotlin", "Accelerometer", "Light sensor"],
    outcome: "Sensor prototype",
    cover: "denim-sensor-alert.webp",
    coverAlt: "Denim Detector’s red pocket-activity alert",
    visual: "denim",
    plateHighlights: [
      "Dual-signal rule: movement variance > 20 & ambient light < 3 lx",
      "Transparent on-device readout showing live variance & lux",
      "Sparked the question that led directly to Motion Canvas & Creative Space"
    ],
    sections: [
      {
        id: "origin",
        title: "Two signals for an ambiguous event",
        text: "A dark room can be perfectly still. A phone can move in bright sunlight. The detector looked for both conditions at once. It kept ten accelerometer magnitude readings, calculated their variance and compared it with a threshold while monitoring the light level."
      },
      {
        id: "decision",
        title: "Make the decision visible",
        text: "The prototype showed the readings alongside its alert and logged events locally. One hand-in screen records a movement variance of 100.64 and a light level of 2.9 lx. I could see why the rule fired. Whether a real caller intended to dial remained an open question."
      },
      {
        id: "outcome",
        title: "The more interesting use was active",
        text: "I enjoyed testing the sensors, but much of the experience happened with the phone in a pocket. The design work I wanted to do involved someone holding the phone and making choices. That change of interest led to a motion-drawn canvas and, eventually, Creative Space."
      }
    ],
    galleryTitle: "Inside the prototype",
    galleryNote: "The original Android alert shows the two readings together.",
    gallery: [
      {
        label: "Recorded alert",
        file: "denim-sensor-alert.webp",
        width: 880,
        height: 880,
        alt: "Pocket activity detected. Movement variance 100.64 and light level 2.9 lx.",
        caption: "Course hand-in capture. The prototype identified suspected pocket activity and logged the event on the device."
      }
    ],
    sources: [],
    related: [
      { slug: "creative-space", line: "Follow the move from detector to canvas" }
    ]
  },
  {
    slug: "trapp",
    index: "04",
    name: "Trapp for iOS",
    shortLabel: "Trapp iOS",
    accent: "ice",
    hubPos: "tr",
    category: "Study tool",
    platform: "iPhone & iPad",
    year: "2026",
    line: "Pasted transcripts become editable study programs on the device.",
    dek: "A lecture transcript preserves the words. Trapp gives someone a way to work with them by turning the text into key points, study tasks and questions.",
    stack: ["SwiftUI", "Natural Language", "iOS"],
    outcome: "Published on the App Store",
    cover: "trapp-program.webp",
    coverAlt: "Trapp’s study program on iOS",
    visual: "trapp",
    plateHighlights: [
      "Apple Natural Language framework extracts sentences & keywords locally",
      "Ranks up to 7 key points then restores the speaker’s original order",
      "Shipped on the App Store with zero account requirement"
    ],
    sections: [
      {
        id: "origin",
        title: "Start with the transcript you already have",
        text: "The input is text from a lecture, meeting or set of notes. The app accepts a pasted transcript and produces a program that can be edited, regenerated or shared. The familiar iOS screens keep the emphasis on reading and studying."
      },
      {
        id: "decision",
        title: "Rank the sentences, then restore their order",
        text: "The generator uses Apple’s Natural Language framework to find sentences and keywords. It ranks candidate sentences and selects up to seven. Then it walks the transcript in its original order, so important points appear in the sequence the speaker used."
      },
      {
        id: "outcome",
        title: "A study program that stays on the device",
        text: "Keywords feed templates for tasks and quiz questions. Someone can keep a useful suggestion, edit it or add a point of their own. Trapp shipped for iPhone and iPad with on-device processing and no account requirement."
      }
    ],
    galleryTitle: "From text to a program",
    galleryNote: "Screens from the iOS release material.",
    gallery: [
      {
        label: "Transcript entry",
        file: "trapp-entry.webp",
        width: 230,
        height: 498,
        alt: "The Trapp form has a title field and a transcript text field.",
        caption: "The entry form asks for a title and the transcript text."
      },
      {
        label: "Study program",
        file: "trapp-program.webp",
        width: 230,
        height: 498,
        alt: "The program screen includes editable Key Points, Study Tasks and Quiz Questions sections.",
        caption: "This example contains two fallback study tasks and one quiz question. The empty Key Points section offers an Add action."
      }
    ],
    sources: [
      ["Open the App Store listing", "https://apps.apple.com/se/app/trapp-transcrtipt-program/id6759248619"],
      ["Read the program generator", "https://github.com/dev0l/trapp/blob/main/Trapp/app/Services/ProgramGenerator.swift"]
    ],
    related: [
      { slug: "ember", line: "Another way to give raw material a structure" }
    ]
  },
  {
    slug: "original-portfolio",
    index: "05",
    name: "The original portfolio",
    shortLabel: "2019 Archive",
    accent: "lime",
    hubPos: "bc",
    category: "Web design",
    platform: "Web",
    year: "2019",
    line: "The 2019 site explored how far Sass and a small script could go.",
    dek: "The first dev0l.com introduced me through a typewritten heading, a split menu and six project links. A single lime line ran across the home page.",
    stack: ["HTML", "Sass", "JavaScript"],
    outcome: "2019 portfolio",
    cover: "portfolio-2019-background.webp",
    coverAlt: "The original lime line on a charcoal background",
    visual: "archive",
    plateHighlights: [
      "CSS-driven sliding panels & typewritten heading with minimal JS",
      "Signature lime fold line on deep charcoal heritage palette",
      "Evolved into this interactive decision-led showcase"
    ],
    sections: [
      {
        id: "origin",
        title: "Make a small site feel interactive",
        text: "The original home page led to Me, Work and Contact. The Work page brought six earlier projects together, including a booth-rental project and a website update for Resursforum. Each entry gave readers a quick route to its repository."
      },
      {
        id: "decision",
        title: "Let the styles do the movement",
        text: "A short JavaScript function toggled classes on the menu, the brand panel and the navigation items. CSS handled the sliding panels and the typewriter heading. It was an early exercise in how much interaction a few state changes could express."
      },
      {
        id: "outcome",
        title: "Give each project room for a decision",
        text: "A list of repositories made the code easy to reach. It left little room to explain why a prototype changed direction. In this edition each project has its own address, a decision to inspect, and an outcome grounded in a screen, a test or a release."
      }
    ],
    galleryTitle: "The 2019 home page artwork",
    galleryNote: "The original background image used behind the typewritten introduction.",
    gallery: [
      {
        label: "Original artwork",
        file: "portfolio-2019-background.webp",
        width: 960,
        height: 768,
        alt: "A lime line runs across the original charcoal backdrop and folds into a sharp zigzag.",
        caption: "The line and charcoal ground come directly from the 2019 portfolio artwork."
      }
    ],
    sources: [
      ["Explore the original site source", "https://github.com/dev0l/me/tree/7d5576294b7b4a7c54133cd23e134f4366eeb57a"],
      ["Read the original menu script", "https://github.com/dev0l/me/blob/7d5576294b7b4a7c54133cd23e134f4366eeb57a/dist/js/main.js"]
    ],
    related: [
      { slug: "creative-space", line: "See how the menu experiments evolved" }
    ]
  }
];
