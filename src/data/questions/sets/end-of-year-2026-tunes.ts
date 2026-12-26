import { SoundQuestion } from "../../../types";

const shared = {
  categoryId: "music-2026",
  type: "sound",
  questionText: "Name this tune, played backwards",
  points: 10
} as const;

// Melodies are written as note:beats and transcribed from each sourceUrl. The chords are our own. The Can-Can's source writes the theme under a D major key signature, and its Cs are natural here because the theme is in G.
export const backwardsTunes2026: SoundQuestion[] = [
  {
    ...shared,
    id: "music-2026-1",
    questionNumber: 1,
    answer: "Twinkle, Twinkle, Little Star",
    acceptableAnswers: [
      "Twinkle Twinkle",
      "Baa, Baa, Black Sheep",
      "The Alphabet Song",
      "ABC",
      "Ah! vous dirai-je, maman"
    ],
    sourceUrl: "https://en.wikipedia.org/wiki/Twinkle,_Twinkle,_Little_Star",
    tune: {
      bpm: 96,
      melody: "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2",
      chords: "C:4 F:2 C:2 F:2 C:2 G:2 C:2"
    }
  },
  {
    ...shared,
    id: "music-2026-4",
    questionNumber: 3,
    answer: "Happy Birthday to You",
    acceptableAnswers: [
      "Happy Birthday",
      "Good Morning to All"
    ],
    sourceUrl: "https://en.wikipedia.org/wiki/Happy_Birthday_to_You",
    tune: {
      bpm: 104,
      melody: "D4:0.75 D4:0.25 E4 D4 G4 F#4:2 D4:0.75 D4:0.25 E4 D4 A4 G4:2 D4:0.75 D4:0.25 D5 B4 G4 F#4 E4 C5:0.75 C5:0.25 B4 G4 A4 G4:2",
      chords: "G:1 G:3 D:3 D:3 G:3 G:3 C:3 G:2 D:1 G:2"
    }
  },
  {
    ...shared,
    id: "music-2026-6",
    questionNumber: 4,
    answer: "Jingle Bells",
    acceptableAnswers: [
      "One Horse Open Sleigh",
      "The One Horse Open Sleigh"
    ],
    sourceUrl: "https://en.wikipedia.org/wiki/Jingle_Bells",
    tune: {
      bpm: 160,
      melody: "B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:0.5 B4:4 C5 C5 C5:1.5 C5:0.5 C5 B4 B4 B4:0.5 B4:0.5 B4 A4 A4 B4 A4:2 D5:2",
      chords: "G:4 G:4 G:4 G:4 C:4 G:4 A7:4 D7:4"
    }
  },
  {
    ...shared,
    id: "music-2026-8",
    questionNumber: 6,
    answer: "The Can-Can",
    acceptableAnswers: [
      "Can Can",
      "Cancan",
      "Can-Can",
      "Galop Infernal",
      "Infernal Galop",
      "Orpheus in the Underworld",
      "Offenbach"
    ],
    sourceUrl: "https://abcnotation.com/tunePage?a=terrytraub.org/abc/CanCan/0000",
    tune: {
      bpm: 160,
      melody: "G4:2 A4:0.5 C5:0.5 B4:0.5 A4:0.5 D5 D5 D5:0.5 E5:0.5 B4:0.5 C5:0.5 A4 A4 A4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 G5:0.5 F#5:0.5 E5:0.5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 G4:2 A4:0.5 C5:0.5 B4:0.5 A4:0.5 D5 D5 D5:0.5 E5:0.5 B4:0.5 C5:0.5 A4 A4 A4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 D5:0.5 A4:0.5 B4:0.5 G4:2",
      chords: "G:2 D7:2 G:4 D7:4 G:2 D7:2 G:2 D7:2 G:4 D7:4 G:1 D7:1 G:2",
      isOomPah: true
    }
  }
];
