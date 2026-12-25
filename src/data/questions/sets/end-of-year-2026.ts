import { QuestionSet } from "../../../types";

export const endOfYear2026: QuestionSet = {
  id: "end-of-year-2026",
  name: "End of Year 2026",
  description: "A family quiz about 2026, favourite memories and Christmas traditions",
  icon: "🎉",
  categories: [
    {
      id: "news-2026",
      name: "2026 in the News",
      description: "Headlines from Britain and around the world",
      icon: "📰",
      color: "#dc2626",
      questionCount: 8,
      questions: [
        {
          id: "news-2026-1",
          categoryId: "news-2026",
          questionNumber: 1,
          type: "multiple-choice",
          questionText: "Which flightless birds were counted alongside lions at London Zoo’s January stocktake?",
          options: [
            "Ostriches",
            "Penguins",
            "Emus",
            "Kiwis"
          ],
          correctOptionIndex: 1,
          answer: "Penguins",
          points: 10,
          sourceUrl: "https://www.londonzoo.org/zoo-stories/news/london-zoos-annual-stocktake-2026"
        },
        {
          id: "news-2026-2",
          categoryId: "news-2026",
          questionNumber: 2,
          type: "text",
          questionText: "What did the four astronauts on Artemis II fly around in April?",
          answer: "The Moon",
          acceptableAnswers: [
            "Moon"
          ],
          points: 10,
          sourceUrl: "https://www.nasa.gov/mission/artemis-ii/"
        },
        {
          id: "news-2026-3",
          categoryId: "news-2026",
          questionNumber: 3,
          type: "text",
          questionText: "Which British queen would have turned 100 in April 2026?",
          answer: "Elizabeth II",
          acceptableAnswers: [
            "Queen Elizabeth II",
            "Elizabeth the Second",
            "Queen Elizabeth the Second"
          ],
          points: 10,
          sourceUrl: "https://www.royal.uk/news-and-activity/2026-04-21/the-100th-anniversary-of-the-birth-of-queen-elizabeth-ii"
        },
        {
          id: "news-2026-4",
          categoryId: "news-2026",
          questionNumber: 4,
          type: "catchphrase",
          questionText: "Which animal’s year began at Chinese New Year in 2026?",
          imageUrl: "/images/quiz/2026/year-animal.webp",
          zoom: {
            focusX: 70,
            focusY: 60,
            startScale: 6
          },
          answer: "Horse",
          funFact: "The Year of the Horse began in February 2026.",
          points: 10,
          sourceUrl: "https://www.london.gov.uk/events/lunar-new-year-festival-spring-2026"
        },
        {
          id: "news-2026-5",
          categoryId: "news-2026",
          questionNumber: 5,
          type: "text",
          questionText: "In which city did the Sagrada Família reach its full height in February?",
          answer: "Barcelona",
          points: 10,
          sourceUrl: "https://www.archdaily.com/1038993/the-final-piece-of-gaudis-sagrada-familia-central-tower-installed-in-barcelona?ad_medium=gallery"
        },
        {
          id: "news-2026-6",
          categoryId: "news-2026",
          questionNumber: 6,
          type: "multiple-choice",
          questionText: "Which country joined the euro area on 1 January 2026?",
          options: [
            "Romania",
            "Bulgaria",
            "Hungary",
            "Poland"
          ],
          correctOptionIndex: 1,
          answer: "Bulgaria",
          points: 10,
          sourceUrl: "https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr260101~c830245e42.en.html"
        },
        {
          id: "news-2026-7",
          categoryId: "news-2026",
          questionNumber: 7,
          type: "text",
          questionText: "Who won the London Marathon in April in a time of 1:59:30?",
          answer: "Sabastian Sawe",
          acceptableAnswers: [
            "Sawe",
            "Sebastian Sawe",
            "Sabastian Kimaru Sawe"
          ],
          points: 10,
          sourceUrl: "https://www.worldathletics.org/en/news/sawe-two-hour-assefa-world-record-london-marathon"
        },
        {
          id: "news-2026-8",
          categoryId: "news-2026",
          questionNumber: 8,
          type: "text",
          questionText: "Which Milan football stadium hosted the main opening ceremony of the 2026 Winter Olympics?",
          answer: "San Siro",
          acceptableAnswers: [
            "The San Siro",
            "Stadio Giuseppe Meazza",
            "Giuseppe Meazza",
            "San Siro Olympic Stadium"
          ],
          points: 10,
          sourceUrl: "https://newsroom.olympics.com/r/3163"
        }
      ]
    },
    {
      id: "sport-2026",
      name: "Sport",
      description: "From Wembley to Melbourne",
      icon: "🏆",
      color: "#15803d",
      questionCount: 8,
      questions: [
        {
          id: "sport-2026-1",
          categoryId: "sport-2026",
          questionNumber: 1,
          type: "catchphrase",
          questionText: "Which sport is this masked villain playing?",
          imageUrl: "/images/quiz/2026/masked-sport.webp",
          zoom: {
            focusX: 64,
            focusY: 22,
            startScale: 6
          },
          answer: "Badminton",
          funFact: "Badminton uses a shuttlecock instead of a ball.",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Badminton"
        },
        {
          id: "sport-2026-2",
          categoryId: "sport-2026",
          questionNumber: 2,
          type: "text",
          questionText: "What surface do the players compete on at Wimbledon?",
          answer: "Grass",
          acceptableAnswers: [
            "Grass courts"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Wimbledon_Championships"
        },
        {
          id: "sport-2026-3",
          categoryId: "sport-2026",
          questionNumber: 3,
          type: "text",
          questionText: "Which country plays England for the Ashes in cricket?",
          answer: "Australia",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/The_Ashes"
        },
        {
          id: "sport-2026-4",
          categoryId: "sport-2026",
          questionNumber: 4,
          type: "text",
          questionText: "Which country did sprinter Usain Bolt represent?",
          answer: "Jamaica",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Usain_Bolt"
        },
        {
          id: "sport-2026-5",
          categoryId: "sport-2026",
          questionNumber: 5,
          type: "text",
          questionText: "Who captained England to victory in the 1966 men’s football World Cup?",
          answer: "Bobby Moore",
          acceptableAnswers: [
            "Moore",
            "Robert Moore"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Bobby_Moore"
        },
        {
          id: "sport-2026-6",
          categoryId: "sport-2026",
          questionNumber: 6,
          type: "text",
          questionText: "Which tennis player completed his career Grand Slam by winning the 2026 Australian Open?",
          answer: "Carlos Alcaraz",
          acceptableAnswers: [
            "Alcaraz",
            "Carlos Alcaraz Garfia"
          ],
          points: 10,
          sourceUrl: "https://ausopen.com/articles/news/major-milestone-alcaraz-completes-slam-set-ao-2026-title"
        },
        {
          id: "sport-2026-7",
          categoryId: "sport-2026",
          questionNumber: 7,
          type: "multiple-choice",
          questionText: "How many red balls are on the table at the start of a standard frame of snooker?",
          options: [
            "12",
            "15",
            "18",
            "21"
          ],
          correctOptionIndex: 1,
          answer: "15",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Snooker"
        },
        {
          id: "sport-2026-8",
          categoryId: "sport-2026",
          questionNumber: 8,
          type: "text",
          questionText: "In 1970, which jockey became the first woman to ride in the Kentucky Derby?",
          answer: "Diane Crump",
          acceptableAnswers: [
            "Crump"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Diane_Crump"
        }
      ]
    },
    {
      id: "music-2026",
      name: "Music",
      description: "From the Beatles to the 2026 Grammys",
      icon: "🎵",
      color: "#9333ea",
      questionCount: 8,
      questions: [
        {
          id: "music-2026-1",
          categoryId: "music-2026",
          questionNumber: 1,
          type: "text",
          questionText: "Which Frozen character sings Let It Go?",
          answer: "Elsa",
          acceptableAnswers: [
            "Queen Elsa"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Let_It_Go"
        },
        {
          id: "music-2026-2",
          categoryId: "music-2026",
          questionNumber: 2,
          type: "text",
          questionText: "What colour is the submarine in the title of the Beatles’ song from Revolver?",
          answer: "Yellow",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Yellow_Submarine_(song)"
        },
        {
          id: "music-2026-3",
          categoryId: "music-2026",
          questionNumber: 3,
          type: "catchphrase",
          questionText: "Which Spice Girl is this?",
          imageUrl: "/images/quiz/2026/spice-girl.webp",
          answer: "Posh Spice",
          acceptableAnswers: [
            "Posh"
          ],
          funFact: "Posh Spice was Victoria Beckham’s nickname in the group.",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Spice_Girls"
        },
        {
          id: "music-2026-4",
          categoryId: "music-2026",
          questionNumber: 4,
          type: "multiple-choice",
          questionText: "Who won Album of the Year at the 2026 Grammys?",
          options: [
            "Kendrick Lamar",
            "Lady Gaga",
            "Bad Bunny",
            "Sabrina Carpenter"
          ],
          correctOptionIndex: 2,
          answer: "Bad Bunny",
          points: 10,
          sourceUrl: "https://pitchfork.com/news/bad-bunny-wins-album-of-the-year-at-2026-grammys/"
        },
        {
          id: "music-2026-5",
          categoryId: "music-2026",
          questionNumber: 5,
          type: "text",
          questionText: "Which member of Queen wrote Bohemian Rhapsody?",
          answer: "Freddie Mercury",
          acceptableAnswers: [
            "Mercury",
            "Freddy Mercury"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Bohemian_Rhapsody"
        },
        {
          id: "music-2026-6",
          categoryId: "music-2026",
          questionNumber: 6,
          type: "text",
          questionText: "Whose 1985 single Running Up That Hill found a new audience through Stranger Things?",
          answer: "Kate Bush",
          acceptableAnswers: [
            "Bush"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Running_Up_That_Hill"
        },
        {
          id: "music-2026-7",
          categoryId: "music-2026",
          questionNumber: 7,
          type: "multiple-choice",
          questionText: "Which instrument takes the solo part in Vivaldi’s Four Seasons?",
          options: [
            "Flute",
            "Cello",
            "Piano",
            "Violin"
          ],
          correctOptionIndex: 3,
          answer: "Violin",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/The_Four_Seasons_(Vivaldi)"
        },
        {
          id: "music-2026-8",
          categoryId: "music-2026",
          questionNumber: 8,
          type: "text",
          questionText: "Who wrote the keyboard collection The Well-Tempered Clavier?",
          answer: "Johann Sebastian Bach",
          acceptableAnswers: [
            "Bach",
            "J S Bach",
            "J.S. Bach",
            "JS Bach"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/The_Well-Tempered_Clavier"
        }
      ]
    },
    {
      id: "screen-2026",
      name: "TV & Film",
      description: "Familiar faces on screens big and small",
      icon: "🎬",
      color: "#2563eb",
      questionCount: 8,
      questions: [
        {
          id: "screen-2026-1",
          categoryId: "screen-2026",
          questionNumber: 1,
          type: "catchphrase",
          questionText: "Which sandwich filling does Paddington Bear love?",
          imageUrl: "/images/quiz/2026/sandwich-filling.webp",
          answer: "Marmalade",
          acceptableAnswers: [
            "Orange marmalade"
          ],
          funFact: "Paddington keeps a marmalade sandwich under his hat.",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Paddington_Bear"
        },
        {
          id: "screen-2026-2",
          categoryId: "screen-2026",
          questionNumber: 2,
          type: "multiple-choice",
          questionText: "What kind of animal is Bluey in the Australian cartoon?",
          options: [
            "Cat",
            "Dog",
            "Rabbit",
            "Koala"
          ],
          correctOptionIndex: 1,
          answer: "Dog",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Bluey_(2018_TV_series)"
        },
        {
          id: "screen-2026-3",
          categoryId: "screen-2026",
          questionNumber: 3,
          type: "text",
          questionText: "Which film about demon-fighting pop stars won Best Animated Feature at the 2026 Oscars?",
          answer: "KPop Demon Hunters",
          acceptableAnswers: [
            "K-Pop Demon Hunters",
            "K Pop Demon Hunters"
          ],
          points: 10,
          sourceUrl: "https://www.oscars.org/oscars/ceremonies/2026/A--E"
        },
        {
          id: "screen-2026-4",
          categoryId: "screen-2026",
          questionNumber: 4,
          type: "text",
          questionText: "What is the Doctor’s time machine called in Doctor Who?",
          answer: "TARDIS",
          acceptableAnswers: [
            "The TARDIS",
            "Tardis"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Doctor_Who"
        },
        {
          id: "screen-2026-5",
          categoryId: "screen-2026",
          questionNumber: 5,
          type: "text",
          questionText: "Which frog hosts The Muppet Show?",
          answer: "Kermit",
          acceptableAnswers: [
            "Kermit the Frog"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/The_Muppet_Show"
        },
        {
          id: "screen-2026-6",
          categoryId: "screen-2026",
          questionNumber: 6,
          type: "text",
          questionText: "In Wallace and Gromit, which of the pair is the dog?",
          answer: "Gromit",
          acceptableAnswers: [
            "Grommit"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Wallace_and_Gromit"
        },
        {
          id: "screen-2026-7",
          categoryId: "screen-2026",
          questionNumber: 7,
          type: "text",
          questionText: "Who played “The Cooler King” in The Great Escape?",
          answer: "Steve McQueen",
          acceptableAnswers: [
            "McQueen",
            "Steve Mc Queen"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/The_Great_Escape_(film)"
        },
        {
          id: "screen-2026-8",
          categoryId: "screen-2026",
          questionNumber: 8,
          type: "multiple-choice",
          questionText: "Who directed the animated film Spirited Away?",
          options: [
            "Isao Takahata",
            "Hayao Miyazaki",
            "Makoto Shinkai",
            "Mamoru Hosoda"
          ],
          correctOptionIndex: 1,
          answer: "Hayao Miyazaki",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Spirited_Away"
        }
      ]
    },
    {
      id: "nature-2026",
      name: "Science & Nature",
      description: "Space, wildlife and the elements",
      icon: "🔬",
      color: "#0f766e",
      questionCount: 8,
      questions: [
        {
          id: "nature-2026-1",
          categoryId: "nature-2026",
          questionNumber: 1,
          type: "text",
          questionText: "Which planet is nicknamed the Red Planet?",
          answer: "Mars",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Mars"
        },
        {
          id: "nature-2026-2",
          categoryId: "nature-2026",
          questionNumber: 2,
          type: "text",
          questionText: "How many arms does an octopus have?",
          answer: "Eight",
          acceptableAnswers: [
            "8"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Octopus"
        },
        {
          id: "nature-2026-3",
          categoryId: "nature-2026",
          questionNumber: 3,
          type: "catchphrase",
          questionText: "Which animal is feeling rather gloomy?",
          imageUrl: "/images/quiz/2026/gloomy-animal.webp",
          zoom: {
            focusX: 85,
            focusY: 20,
            startScale: 6
          },
          answer: "Blue whale",
          acceptableAnswers: [
            "The blue whale"
          ],
          funFact: "It is feeling blue! It is also the largest animal known to have lived on Earth.",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Blue_whale"
        },
        {
          id: "nature-2026-4",
          categoryId: "nature-2026",
          questionNumber: 4,
          type: "multiple-choice",
          questionText: "Which gas do green plants take in to make sugars during photosynthesis?",
          options: [
            "Oxygen",
            "Nitrogen",
            "Carbon dioxide",
            "Helium"
          ],
          correctOptionIndex: 2,
          answer: "Carbon dioxide",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Photosynthesis"
        },
        {
          id: "nature-2026-5",
          categoryId: "nature-2026",
          questionNumber: 5,
          type: "multiple-choice",
          questionText: "Which planet has the hottest surface in our solar system?",
          options: [
            "Mercury",
            "Venus",
            "Mars",
            "Jupiter"
          ],
          correctOptionIndex: 1,
          answer: "Venus",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Venus"
        },
        {
          id: "nature-2026-6",
          categoryId: "nature-2026",
          questionNumber: 6,
          type: "multiple-choice",
          questionText: "What sort of animal is an axolotl?",
          options: [
            "Salamander",
            "Lizard",
            "Fish",
            "Crab"
          ],
          correctOptionIndex: 0,
          answer: "Salamander",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Axolotl"
        },
        {
          id: "nature-2026-7",
          categoryId: "nature-2026",
          questionNumber: 7,
          type: "text",
          questionText: "Which falcon hunts with a high-speed dive called a stoop and is famous for its record speed?",
          answer: "Peregrine falcon",
          acceptableAnswers: [
            "Peregrine"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Peregrine_falcon"
        },
        {
          id: "nature-2026-8",
          categoryId: "nature-2026",
          questionNumber: 8,
          type: "text",
          questionText: "Which chemical element has the symbol W?",
          answer: "Tungsten",
          acceptableAnswers: [
            "Wolfram"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Tungsten"
        }
      ]
    },
    {
      id: "history-2026",
      name: "History & Geography",
      description: "Places and people through the centuries",
      icon: "🌍",
      color: "#b45309",
      questionCount: 8,
      questions: [
        {
          id: "history-2026-1",
          categoryId: "history-2026",
          questionNumber: 1,
          type: "text",
          questionText: "Which river flows through London beneath Tower Bridge?",
          answer: "Thames",
          acceptableAnswers: [
            "The Thames",
            "River Thames",
            "The River Thames"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/River_Thames"
        },
        {
          id: "history-2026-2",
          categoryId: "history-2026",
          questionNumber: 2,
          type: "catchphrase",
          questionText: "Which peak wears the crown for height above sea level?",
          imageUrl: "/images/quiz/2026/crowned-peak.webp",
          zoom: {
            focusX: 50,
            focusY: 45,
            startScale: 6
          },
          answer: "Mount Everest",
          acceptableAnswers: [
            "Everest",
            "Mt Everest",
            "Sagarmatha",
            "Chomolungma"
          ],
          funFact: "It has the highest summit above sea level on Earth.",
          points: 10,
          sourceUrl: "https://oceanservice.noaa.gov/facts/highestpoint.html"
        },
        {
          id: "history-2026-3",
          categoryId: "history-2026",
          questionNumber: 3,
          type: "multiple-choice",
          questionText: "In which year did the Great Fire of London break out?",
          options: [
            "1066",
            "1566",
            "1666",
            "1766"
          ],
          correctOptionIndex: 2,
          answer: "1666",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Great_Fire_of_London"
        },
        {
          id: "history-2026-4",
          categoryId: "history-2026",
          questionNumber: 4,
          type: "text",
          questionText: "Which Roman emperor gave his name to the wall begun in AD 122 across northern England?",
          answer: "Hadrian",
          acceptableAnswers: [
            "Emperor Hadrian"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Hadrian%27s_Wall"
        },
        {
          id: "history-2026-5",
          categoryId: "history-2026",
          questionNumber: 5,
          type: "text",
          questionText: "What is the capital of Australia?",
          answer: "Canberra",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Canberra"
        },
        {
          id: "history-2026-6",
          categoryId: "history-2026",
          questionNumber: 6,
          type: "text",
          questionText: "Which English king put his seal to Magna Carta at Runnymede in 1215?",
          answer: "King John",
          acceptableAnswers: [
            "John",
            "John I",
            "John Lackland"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Magna_Carta"
        },
        {
          id: "history-2026-7",
          categoryId: "history-2026",
          questionNumber: 7,
          type: "text",
          questionText: "Which independent kingdom is completely surrounded by South Africa?",
          answer: "Lesotho",
          acceptableAnswers: [
            "Kingdom of Lesotho"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Lesotho"
        },
        {
          id: "history-2026-8",
          categoryId: "history-2026",
          questionNumber: 8,
          type: "multiple-choice",
          questionText: "Which two countries signed the Treaty of Tordesillas in 1494?",
          options: [
            "England and France",
            "France and Portugal",
            "Spain and England",
            "Portugal and Spain"
          ],
          correctOptionIndex: 3,
          answer: "Portugal and Spain",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Treaty_of_Tordesillas"
        }
      ]
    },
    {
      id: "flags-2026",
      name: "Flags",
      description: "Name the country from its national flag",
      icon: "🏳️",
      color: "#4f46e5",
      questionCount: 8,
      questions: [
        {
          id: "flags-2026-1",
          categoryId: "flags-2026",
          questionNumber: 1,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-japan.png",
          imageAlt: "A red disc on white",
          answer: "Japan",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_Japan"
        },
        {
          id: "flags-2026-2",
          categoryId: "flags-2026",
          questionNumber: 2,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-canada.png",
          imageAlt: "A red maple leaf between two red bars",
          answer: "Canada",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_Canada"
        },
        {
          id: "flags-2026-3",
          categoryId: "flags-2026",
          questionNumber: 3,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-brazil.png",
          imageAlt: "A yellow diamond and a blue starry globe on green",
          answer: "Brazil",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_Brazil"
        },
        {
          id: "flags-2026-4",
          categoryId: "flags-2026",
          questionNumber: 4,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-south-africa.png",
          imageAlt: "A green Y between black, red and blue sections with gold and white borders",
          answer: "South Africa",
          acceptableAnswers: [
            "Republic of South Africa",
            "RSA"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_South_Africa"
        },
        {
          id: "flags-2026-5",
          categoryId: "flags-2026",
          questionNumber: 5,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-south-korea.png",
          imageAlt: "A red and blue circle on white with four black trigrams",
          answer: "South Korea",
          acceptableAnswers: [
            "Republic of Korea",
            "ROK"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_South_Korea"
        },
        {
          id: "flags-2026-6",
          categoryId: "flags-2026",
          questionNumber: 6,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-nepal.png",
          imageAlt: "Two stacked crimson pennants edged in blue with a white moon and sun",
          answer: "Nepal",
          acceptableAnswers: [
            "Federal Democratic Republic of Nepal"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_Nepal"
        },
        {
          id: "flags-2026-7",
          categoryId: "flags-2026",
          questionNumber: 7,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-moldova.png",
          imageAlt: "Blue, yellow and red vertical bands with an eagle holding a shield in the centre",
          answer: "Moldova",
          acceptableAnswers: [
            "Republic of Moldova"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_Moldova"
        },
        {
          id: "flags-2026-8",
          categoryId: "flags-2026",
          questionNumber: 8,
          type: "picture",
          questionText: "Which country does this flag belong to?",
          imageUrl: "/images/quiz/2026/flag-luxembourg.png",
          imageAlt: "Three horizontal bands of red, white and light sky blue",
          answer: "Luxembourg",
          acceptableAnswers: [
            "Grand Duchy of Luxembourg",
            "Luxemburg"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Flag_of_Luxembourg"
        }
      ]
    },
    {
      id: "christmas-2026",
      name: "Christmas",
      description: "Festive stories, music and traditions",
      icon: "🎄",
      color: "#be123c",
      questionCount: 8,
      questions: [
        {
          id: "christmas-2026-1",
          categoryId: "christmas-2026",
          questionNumber: 1,
          type: "text",
          questionText: "Which of Santa’s reindeer has a glowing red nose?",
          answer: "Rudolph",
          acceptableAnswers: [
            "Rudolf",
            "Rudolph the Red-Nosed Reindeer"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Rudolph_the_Red-Nosed_Reindeer"
        },
        {
          id: "christmas-2026-2",
          categoryId: "christmas-2026",
          questionNumber: 2,
          type: "text",
          questionText: "What sort of calendar has little doors you open each day in the run-up to Christmas?",
          answer: "Advent calendar",
          acceptableAnswers: [
            "Advent",
            "An Advent calendar"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Advent_calendar"
        },
        {
          id: "christmas-2026-3",
          categoryId: "christmas-2026",
          questionNumber: 3,
          type: "text",
          questionText: "On what date does the UK celebrate Boxing Day?",
          answer: "26 December",
          acceptableAnswers: [
            "December 26",
            "26th December",
            "December 26th",
            "26",
            "12"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Boxing_Day"
        },
        {
          id: "christmas-2026-4",
          categoryId: "christmas-2026",
          questionNumber: 4,
          type: "text",
          questionText: "What is the surname of Scrooge’s late business partner in A Christmas Carol?",
          answer: "Marley",
          acceptableAnswers: [
            "Jacob Marley"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/A_Christmas_Carol"
        },
        {
          id: "christmas-2026-5",
          categoryId: "christmas-2026",
          questionNumber: 5,
          type: "catchphrase",
          questionText: "Which song from The Snowman is this?",
          imageUrl: "/images/quiz/2026/snowman-song.webp",
          answer: "Walking in the Air",
          funFact: "It accompanies the flight in the 1982 animated film.",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/The_Snowman_(1982_film)"
        },
        {
          id: "christmas-2026-6",
          categoryId: "christmas-2026",
          questionNumber: 6,
          type: "text",
          questionText: "Who composed the music for the Christmas ballet The Nutcracker?",
          answer: "Tchaikovsky",
          acceptableAnswers: [
            "Pyotr Ilyich Tchaikovsky",
            "Chaikovsky",
            "Tchaikowsky",
            "Peter Tchaikovsky"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/The_Nutcracker"
        },
        {
          id: "christmas-2026-7",
          categoryId: "christmas-2026",
          questionNumber: 7,
          type: "text",
          questionText: "On whose feast day did Good King Wenceslas look out in the carol?",
          answer: "St Stephen",
          acceptableAnswers: [
            "Stephen",
            "Saint Stephen",
            "Steven",
            "St Steven"
          ],
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Good_King_Wenceslas"
        },
        {
          id: "christmas-2026-8",
          categoryId: "christmas-2026",
          questionNumber: 8,
          type: "multiple-choice",
          questionText: "Which London confectioner is traditionally credited with inventing Christmas crackers?",
          options: [
            "John Cadbury",
            "Joseph Rowntree",
            "Tom Smith",
            "George Bassett"
          ],
          correctOptionIndex: 2,
          answer: "Tom Smith",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Christmas_cracker"
        }
      ]
    },
    {
      id: "catchphrase-2026",
      name: "Catchphrase",
      description: "Say what you see before the whole picture is unwrapped",
      rules: [
        "Teams take turns to choose a tile from 1 to 9",
        "The first tile is worth 10 points and every extra tile costs a point",
        "Any team can shout “Stop!” to guess, even when it is not their turn",
        "Guess wrong and you must wait for the next tile to try again"
      ],
      icon: "🎁",
      color: "#b91c1c",
      questionCount: 8,
      questions: [
        {
          id: "catchphrase-2026-1",
          categoryId: "catchphrase-2026",
          questionNumber: 1,
          type: "catchphrase",
          questionText: "What’s on the Christmas dinner plate?",
          imageUrl: "/images/quiz/2026/catchphrase-1.webp",
          answer: "Pigs in blankets",
          funFact: "Three little pigs, all tucked in.",
          points: 10
        },
        {
          id: "catchphrase-2026-2",
          categoryId: "catchphrase-2026",
          questionNumber: 2,
          type: "catchphrase",
          questionText: "Which 2026 tournament is this?",
          imageUrl: "/images/quiz/2026/catchphrase-2.webp",
          answer: "The FIFA World Cup",
          funFact: "The world in a cup, on a football pitch.",
          points: 10,
          sourceUrl: "https://www.fifa.com/en/articles/match-schedule-fixtures-results-teams-stadiums"
        },
        {
          id: "catchphrase-2026-3",
          categoryId: "catchphrase-2026",
          questionNumber: 3,
          type: "catchphrase",
          questionText: "Which Christmas decoration is this?",
          imageUrl: "/images/quiz/2026/catchphrase-3.webp",
          answer: "Fairy lights",
          funFact: "Each fairy is a tiny light bulb.",
          points: 10
        },
        {
          id: "catchphrase-2026-4",
          categoryId: "catchphrase-2026",
          questionNumber: 4,
          type: "catchphrase",
          questionText: "What might you wear on Christmas Day?",
          imageUrl: "/images/quiz/2026/catchphrase-4.webp",
          answer: "Christmas jumper",
          funFact: "A Christmas tree clearing a hurdle.",
          points: 10
        },
        {
          id: "catchphrase-2026-5",
          categoryId: "catchphrase-2026",
          questionNumber: 5,
          type: "catchphrase",
          questionText: "What happened in the sky on 12 August 2026?",
          imageUrl: "/images/quiz/2026/catchphrase-5.webp",
          answer: "A total solar eclipse",
          funFact: "The Moon hid the Sun completely along the path of totality.",
          points: 10,
          sourceUrl: "https://science.nasa.gov/eclipses/future-eclipses/total-solar-eclipse-on-august-12-2026/"
        },
        {
          id: "catchphrase-2026-6",
          categoryId: "catchphrase-2026",
          questionNumber: 6,
          type: "catchphrase",
          questionText: "Which Christmas carol is this?",
          imageUrl: "/images/quiz/2026/catchphrase-6.webp",
          answer: "Silent Night",
          funFact: "Say “silent knight” out loud.",
          points: 10
        },
        {
          id: "catchphrase-2026-7",
          categoryId: "catchphrase-2026",
          questionNumber: 7,
          type: "catchphrase",
          questionText: "Which children’s book turned 100 in 2026?",
          imageUrl: "/images/quiz/2026/catchphrase-7.webp",
          answer: "Winnie-the-Pooh",
          funFact: "The honey is a clue to A. A. Milne’s 1926 book.",
          points: 10,
          sourceUrl: "https://www.royalmint.com/shop/limited-editions/winnie-the-pooh/kindness/"
        },
        {
          id: "catchphrase-2026-8",
          categoryId: "catchphrase-2026",
          questionNumber: 8,
          type: "catchphrase",
          questionText: "Which Christmas wish is this?",
          imageUrl: "/images/quiz/2026/catchphrase-8.webp",
          answer: "Peace on Earth",
          funFact: "Say “peas on Earth” out loud.",
          points: 10
        }
      ]
    }
  ]
};
