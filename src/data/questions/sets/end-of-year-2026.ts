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
          hideQuestion: true,
          questionText: "Which animal’s year began at Chinese New Year in 2026?",
          imageUrl: "/images/quiz/2026/year-animal.webp",
          zoom: {
            focusX: 45,
            focusY: 14,
            startScale: 6
          },
          answer: "Horse",
          acceptableAnswers: [
            "Year of the Horse",
            "The horse",
            "A horse"
          ],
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
          hideQuestion: true,
          questionText: "Which sport is this masked villain playing?",
          imageUrl: "/images/quiz/2026/masked-sport.webp",
          zoom: {
            focusX: 13,
            focusY: 30,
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
          questionText: "Which country won the men’s football World Cup in July 2026?",
          answer: "Spain",
          points: 10,
          sourceUrl: "https://inside.fifa.com/organisation/news/spain-crowned-world-cup-2026-champions-new-york-new-jersey"
        },
        {
          id: "sport-2026-3",
          categoryId: "sport-2026",
          questionNumber: 3,
          type: "text",
          questionText: "Which Scottish city hosted the Commonwealth Games in the summer of 2026?",
          answer: "Glasgow",
          points: 10,
          sourceUrl: "https://www.glasgow2026.com/"
        },
        {
          id: "sport-2026-4",
          categoryId: "sport-2026",
          questionNumber: 4,
          type: "text",
          questionText: "In which sport did Matt Weston win two gold medals for Team GB at the 2026 Winter Olympics?",
          answer: "Skeleton",
          acceptableAnswers: [
            "The skeleton",
            "Skeleton racing",
            "Skeleton bob",
            "Bob skeleton",
            "Skeleton bobsleigh"
          ],
          points: 10,
          sourceUrl: "https://www.teamgb.com/article/matt-weston-and-tabitha-stoecker-soar-to-mixed-team-skeleton-gold/5bspGQLz7GP8k8G47Zs3sv"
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
          questionText: "Who scored the only goal of the 2026 men’s World Cup final?",
          options: [
            "Lamine Yamal",
            "Ferran Torres",
            "Mikel Oyarzabal",
            "Nico Williams"
          ],
          correctOptionIndex: 1,
          answer: "Ferran Torres",
          points: 10,
          sourceUrl: "https://inside.fifa.com/organisation/news/spain-crowned-world-cup-2026-champions-new-york-new-jersey"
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
      description: "From Eurovision to the 2026 Grammys",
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
          type: "multiple-choice",
          questionText: "Which city hosted the Eurovision Song Contest in May 2026?",
          options: [
            "Liverpool",
            "Malmö",
            "Vienna",
            "Basel"
          ],
          correctOptionIndex: 2,
          answer: "Vienna",
          points: 10,
          sourceUrl: "https://www.rte.ie/entertainment/2026/0516/1573733-bulgaria-wins-eurovision-song-contest-in-vienna/"
        },
        {
          id: "music-2026-3",
          categoryId: "music-2026",
          questionNumber: 3,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which Spice Girl is this?",
          imageUrl: "/images/quiz/2026/spice-girl.webp",
          answer: "Posh Spice",
          acceptableAnswers: [
            "Posh",
            "Victoria Beckham"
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
          questionText: "In which city were the BRIT Awards held in February 2026, the first time they had left London?",
          answer: "Manchester",
          points: 10,
          sourceUrl: "https://officialcharts.com/chart-news/brit-awards-2026-winners-list/"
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
          type: "text",
          questionText: "Fifty years ago, in 1976, which group won Eurovision for the United Kingdom with Save Your Kisses for Me?",
          answer: "Brotherhood of Man",
          acceptableAnswers: [
            "The Brotherhood of Man"
          ],
          points: 10,
          sourceUrl: "https://eurovision.com/eurovision-song-contest/the-hague-1976/"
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
          hideQuestion: true,
          questionText: "Which sandwich filling does Paddington Bear love?",
          imageUrl: "/images/quiz/2026/sandwich-filling.webp",
          answer: "Marmalade",
          acceptableAnswers: [
            "Orange marmalade",
            "Marmalade sandwich",
            "Marmalade sandwiches",
            "Paddington",
            "Paddington Bear"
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
          questionText: "Which Pixar sequel brought Woody and Buzz Lightyear back to cinemas in June 2026?",
          answer: "Toy Story 5",
          acceptableAnswers: [
            "Toy Story Five",
            "Toy Story V"
          ],
          points: 10,
          sourceUrl: "https://abc7.com/post/toy-story-5-rakes-biggest-box-office-debut-year-franchise-best-160-million/19355547/"
        },
        {
          id: "screen-2026-5",
          categoryId: "screen-2026",
          questionNumber: 5,
          type: "text",
          questionText: "Who directed The Odyssey, the film of Homer’s epic poem released in July 2026?",
          answer: "Christopher Nolan",
          acceptableAnswers: [
            "Nolan",
            "Chris Nolan",
            "Sir Christopher Nolan"
          ],
          points: 10,
          sourceUrl: "https://editorial.rottentomatoes.com/article/weekend-box-office-the-odyssey-holds-strong-to-dominate-with-87-million/"
        },
        {
          id: "screen-2026-6",
          categoryId: "screen-2026",
          questionNumber: 6,
          type: "multiple-choice",
          questionText: "Which film won Best Picture at the Oscars in March 2026?",
          options: [
            "Sinners",
            "Hamnet",
            "One Battle After Another",
            "Marty Supreme"
          ],
          correctOptionIndex: 2,
          answer: "One Battle After Another",
          points: 10,
          sourceUrl: "https://abc7.com/post/oscars-2026-battle-another-wins-best-picture-98th-academy-awards/18719481/"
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
          questionText: "Which wildlife broadcaster celebrated his 100th birthday in May 2026?",
          answer: "David Attenborough",
          acceptableAnswers: [
            "Attenborough",
            "Sir David Attenborough",
            "Sir David"
          ],
          points: 10,
          sourceUrl: "https://rspb.org.uk/whats-happening/news/happy-birthday-sir-david-attenborough"
        },
        {
          id: "nature-2026-2",
          categoryId: "nature-2026",
          questionNumber: 2,
          type: "multiple-choice",
          questionText: "How many hearts does an octopus have?",
          options: [
            "One",
            "Two",
            "Three",
            "Four"
          ],
          correctOptionIndex: 2,
          answer: "Three",
          points: 10,
          sourceUrl: "https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html"
        },
        {
          id: "nature-2026-3",
          categoryId: "nature-2026",
          questionNumber: 3,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which animal is feeling rather gloomy?",
          imageUrl: "/images/quiz/2026/gloomy-animal.webp",
          zoom: {
            focusX: 59,
            focusY: 16,
            startScale: 5
          },
          answer: "Blue whale",
          acceptableAnswers: [
            "The blue whale",
            "A blue whale"
          ],
          funFact: "It is feeling blue! It is also the largest animal known to have lived on Earth.",
          points: 10,
          sourceUrl: "https://en.wikipedia.org/wiki/Blue_whale"
        },
        {
          id: "nature-2026-4",
          categoryId: "nature-2026",
          questionNumber: 4,
          type: "text",
          questionText: "What colour is a polar bear’s skin underneath its fur?",
          answer: "Black",
          acceptableAnswers: [
            "Jet black"
          ],
          points: 10,
          sourceUrl: "https://www.wwf.org.uk/learn/fascinating-facts/polar-bears"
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
          questionText: "A hundred years ago, in March 1926, which American launched the world’s first liquid-fuelled rocket?",
          answer: "Robert Goddard",
          acceptableAnswers: [
            "Goddard",
            "Robert H. Goddard",
            "Robert H Goddard",
            "Robert Hutchings Goddard",
            "Dr Robert Goddard"
          ],
          points: 10,
          sourceUrl: "https://www.nasa.gov/dr-robert-h-goddard-american-rocketry-pioneer/"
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
          questionText: "Which country celebrated its 250th birthday on 4 July 2026?",
          answer: "United States",
          acceptableAnswers: [
            "The United States",
            "United States of America",
            "The United States of America",
            "USA",
            "The USA",
            "US",
            "America",
            "The US",
            "U.S.",
            "U.S.A.",
            "The States"
          ],
          points: 10,
          sourceUrl: "https://www.nbcnewyork.com/250-america-anniversary/america250-everything-you-need-to-know-about-our-nations-big-birthday-celebration/6409161/"
        },
        {
          id: "history-2026-2",
          categoryId: "history-2026",
          questionNumber: 2,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which famous landmark is this?",
          imageUrl: "/images/quiz/2026/tea-set.webp",
          zoom: {
            focusX: 16,
            focusY: 72,
            startScale: 8
          },
          answer: "The Great Wall of China",
          acceptableAnswers: [
            "Great Wall of China",
            "Great Wall",
            "Wall of China"
          ],
          funFact: "This great wall is made of china, the crockery, while the real one was built from the 3rd century BC to the 17th century AD and runs for more than 20,000 kilometres in total.",
          points: 10,
          sourceUrl: "https://whc.unesco.org/en/list/438"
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
          questionText: "Which American highway, nicknamed the Mother Road, turned 100 in 2026?",
          answer: "Route 66",
          acceptableAnswers: [
            "US Route 66",
            "U.S. Route 66",
            "Highway 66",
            "US 66",
            "Route sixty-six",
            "US Highway 66"
          ],
          points: 10,
          sourceUrl: "https://www.ksat.com/news/2026/04/08/eight-states-three-time-zones-and-a-ton-of-history-take-a-trip-down-route-66-as-it-turns-100/"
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
          type: "multiple-choice",
          questionText: "In which country is a KFC meal a popular Christmas tradition?",
          options: [
            "Mexico",
            "Japan",
            "Norway",
            "Australia"
          ],
          correctOptionIndex: 1,
          answer: "Japan",
          points: 10,
          sourceUrl: "https://www.bbc.com/worklife/article/20161216-why-japan-celebrates-christmas-with-kfc"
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
          hideQuestion: true,
          questionText: "Which song from The Snowman is this?",
          imageUrl: "/images/quiz/2026/snowman-song.webp",
          answer: "Walking in the Air",
          acceptableAnswers: [
            "We’re Walking in the Air"
          ],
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
      id: "bonus-2026",
      name: "Bonus Round",
      description: "Five very hard questions, each worth 20 points",
      icon: "⭐",
      color: "#a16207",
      questionCount: 5,
      questions: [
        {
          id: "bonus-2026-1",
          categoryId: "bonus-2026",
          questionNumber: 1,
          type: "text",
          questionText: "Which sport made its Olympic debut at the 2026 Winter Olympics?",
          answer: "Ski mountaineering",
          acceptableAnswers: [
            "Skimo",
            "Ski-mountaineering",
            "Ski mo"
          ],
          points: 20,
          sourceUrl: "https://www.nbcolympics.com/news/ski-mountaineering-2026-milan-cortina-winter-olympics"
        },
        {
          id: "bonus-2026-2",
          categoryId: "bonus-2026",
          questionNumber: 2,
          type: "text",
          questionText: "Trenčín was one of the two European Capitals of Culture for 2026. Which country is it in?",
          answer: "Slovakia",
          acceptableAnswers: [
            "Slovak Republic",
            "The Slovak Republic"
          ],
          points: 20,
          sourceUrl: "https://culture.ec.europa.eu/news/two-european-capitals-of-culture-in-2026"
        },
        {
          id: "bonus-2026-3",
          categoryId: "bonus-2026",
          questionNumber: 3,
          type: "text",
          questionText: "In which Yorkshire spa town was the missing Agatha Christie found in December 1926?",
          answer: "Harrogate",
          points: 20,
          sourceUrl: "https://www.agathachristie.com/about-christie"
        },
        {
          id: "bonus-2026-4",
          categoryId: "bonus-2026",
          questionNumber: 4,
          type: "text",
          questionText: "Which noble gas takes its name from the Greek word for “stranger”?",
          answer: "Xenon",
          points: 20,
          sourceUrl: "https://www.webelements.com/xenon/history.html"
        },
        {
          id: "bonus-2026-5",
          categoryId: "bonus-2026",
          questionNumber: 5,
          type: "text",
          questionText: "Fidelio is the only opera written by which composer?",
          answer: "Beethoven",
          acceptableAnswers: [
            "Ludwig van Beethoven",
            "Van Beethoven",
            "Ludwig Beethoven"
          ],
          points: 20,
          sourceUrl: "https://www.eno.org/operas/fidelio/"
        }
      ]
    },
    {
      id: "logic-2026",
      name: "The 1% Round",
      description: "Six logic puzzles that get harder. No general knowledge needed, and the points rise as the odds fall",
      icon: "🧠",
      color: "#a21caf",
      questionCount: 6,
      questions: [
        {
          id: "logic-2026-1",
          categoryId: "logic-2026",
          questionNumber: 1,
          type: "text",
          questionText: "90% question: Tom is taller than Sam. Sam is taller than Mia. Who is the shortest of the three?",
          answer: "Mia",
          funFact: "Tallest to shortest they go Tom, Sam, Mia.",
          points: 5
        },
        {
          id: "logic-2026-2",
          categoryId: "logic-2026",
          questionNumber: 2,
          type: "picture",
          questionText: "80% question: This clock is seen in a mirror. What time is it really?",
          imageUrl: "/images/quiz/2026/logic-a.svg",
          imageAlt: "A clock face with no numbers",
          answer: "4 o'clock",
          acceptableAnswers: [
            "Four o'clock",
            "4:00",
            "4",
            "Four",
            "4pm",
            "4am"
          ],
          funFact: "The mirror shows 8 o'clock. A mirror swaps left and right, so the hour hand really points at 4.",
          points: 10
        },
        {
          id: "logic-2026-3",
          categoryId: "logic-2026",
          questionNumber: 3,
          type: "text",
          questionText: "50% question: A number from one to ten is hidden in this sentence, spelled out across two words that sit side by side: We sat on the roof our uncle built. Which number is it?",
          answer: "Four",
          acceptableAnswers: [
            "4"
          ],
          funFact: "The F at the end of ROOF followed by OUR spells FOUR.",
          points: 15
        },
        {
          id: "logic-2026-4",
          categoryId: "logic-2026",
          questionNumber: 4,
          type: "picture",
          questionText: "20% question: A square of paper is folded in half three times, then one hole is punched through every layer. How many holes are there when it is opened out?",
          imageUrl: "/images/quiz/2026/logic-b.svg",
          imageAlt: "A square of paper being folded, in four steps",
          answer: "8",
          acceptableAnswers: [
            "Eight"
          ],
          funFact: "Each fold doubles the layers: 2, then 4, then 8. One punch goes through all 8.",
          points: 20
        },
        {
          id: "logic-2026-5",
          categoryId: "logic-2026",
          questionNumber: 5,
          type: "picture",
          questionText: "10% question: How many triangles of any size are in this picture?",
          imageUrl: "/images/quiz/2026/logic-c.svg",
          imageAlt: "A large triangle divided by straight lines",
          answer: "12",
          acceptableAnswers: [
            "Twelve"
          ],
          funFact: "Every triangle uses two of the four lines from the top corner, which gives 6 pairs, closed off by either the middle line or the base: 6 times 2 is 12.",
          points: 25
        },
        {
          id: "logic-2026-6",
          categoryId: "logic-2026",
          questionNumber: 6,
          type: "text",
          questionText: "1% question: What number completes this list, which describes this very question: 4, 6, 9, 4, 4, 5, 9, 4, 4, ?",
          answer: "8",
          acceptableAnswers: [
            "Eight"
          ],
          funFact: "Leave the label aside: the list counts the letters in each word of the question. What has 4, number has 6, and the tenth word, question, has 8.",
          points: 30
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
          hideQuestion: true,
          questionText: "What’s on the Christmas dinner plate?",
          imageUrl: "/images/quiz/2026/catchphrase-1.webp",
          answer: "Pigs in blankets",
          acceptableAnswers: [
            "Pigs in a blanket",
            "Pigs in blanket"
          ],
          funFact: "Three little pigs, all tucked in.",
          points: 10
        },
        {
          id: "catchphrase-2026-2",
          categoryId: "catchphrase-2026",
          questionNumber: 2,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which 2026 tournament is this?",
          imageUrl: "/images/quiz/2026/catchphrase-2.webp",
          answer: "The FIFA World Cup",
          acceptableAnswers: [
            "World Cup",
            "The World Cup",
            "FIFA World Cup",
            "2026 World Cup"
          ],
          funFact: "The world in a cup, on a football pitch.",
          points: 10,
          sourceUrl: "https://www.fifa.com/en/articles/match-schedule-fixtures-results-teams-stadiums"
        },
        {
          id: "catchphrase-2026-3",
          categoryId: "catchphrase-2026",
          questionNumber: 3,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which Christmas decoration is this?",
          imageUrl: "/images/quiz/2026/catchphrase-3.webp",
          answer: "Fairy lights",
          acceptableAnswers: [
            "Fairy light",
            "Christmas fairy lights"
          ],
          funFact: "Each fairy is a tiny light bulb.",
          points: 10
        },
        {
          id: "catchphrase-2026-4",
          categoryId: "catchphrase-2026",
          questionNumber: 4,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "What might you wear on Christmas Day?",
          imageUrl: "/images/quiz/2026/catchphrase-4.webp",
          answer: "Christmas jumper",
          acceptableAnswers: [
            "Xmas jumper",
            "Christmas tree jumper"
          ],
          funFact: "A Christmas tree clearing a hurdle.",
          points: 10
        },
        {
          id: "catchphrase-2026-5",
          categoryId: "catchphrase-2026",
          questionNumber: 5,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "What happened in the sky on 12 August 2026?",
          imageUrl: "/images/quiz/2026/catchphrase-5.webp",
          answer: "A total solar eclipse",
          acceptableAnswers: [
            "Solar eclipse",
            "Total solar eclipse",
            "Total eclipse",
            "Eclipse"
          ],
          funFact: "The Moon hid the Sun completely along the path of totality.",
          points: 10,
          sourceUrl: "https://science.nasa.gov/eclipses/future-eclipses/total-solar-eclipse-on-august-12-2026/"
        },
        {
          id: "catchphrase-2026-6",
          categoryId: "catchphrase-2026",
          questionNumber: 6,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which Christmas carol is this?",
          imageUrl: "/images/quiz/2026/catchphrase-6.webp",
          answer: "Silent Night",
          acceptableAnswers: [
            "Silent Knight"
          ],
          funFact: "Say “silent knight” out loud.",
          points: 10
        },
        {
          id: "catchphrase-2026-7",
          categoryId: "catchphrase-2026",
          questionNumber: 7,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which children’s book turned 100 in 2026?",
          imageUrl: "/images/quiz/2026/catchphrase-7.webp",
          answer: "Winnie-the-Pooh",
          acceptableAnswers: [
            "Winnie the Pooh",
            "Pooh",
            "Pooh Bear",
            "Hundred Acre Wood"
          ],
          funFact: "The honey is a clue to A. A. Milne’s 1926 book.",
          points: 10,
          sourceUrl: "https://www.royalmint.com/shop/limited-editions/winnie-the-pooh/kindness/"
        },
        {
          id: "catchphrase-2026-8",
          categoryId: "catchphrase-2026",
          questionNumber: 8,
          type: "catchphrase",
          hideQuestion: true,
          questionText: "Which Christmas wish is this?",
          imageUrl: "/images/quiz/2026/catchphrase-8.webp",
          answer: "Peace on Earth",
          acceptableAnswers: [
            "Peas on Earth",
            "World peace"
          ],
          funFact: "Say “peas on Earth” out loud.",
          points: 10
        }
      ]
    }
  ]
};
