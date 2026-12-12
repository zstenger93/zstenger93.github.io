import { travelCommits } from "./travel.js";

// Biography dates come from Zsolt's corrections and the original portfolio.
// This is a chapter-spaced chronology: the busy months in Japan have more room.
export const GRAPH_WIDTH = 7250;
export const GRAPH_END = 6750;
export const GRAPH_HEIGHT = 1360;
export const INTRO_DURATION = 6400;
export const NATURAL_GRAPH_WIDTH = 4200;

export const branches = [
  { id: "life", name: "life", color: "#e5e9f0", y: 675, start: 100 },
  {
    id: "buildingcarpenter",
    name: "building-carpenter",
    color: "#e68e70",
    y: 140,
    start: 260,
    segments: [{ start: 260, join: 380, end: 2100, parent: "life" }],
  },
  {
    id: "cabinetmaker",
    name: "cabinetmaker",
    color: "#e6b564",
    y: 215,
    start: 450,
    segments: [
      { start: 450, join: 570, end: 2300, parent: "buildingcarpenter" },
      { start: 2300, join: 2300, end: 3440, parent: null, paused: true },
    ],
  },
  {
    id: "workshop",
    name: "own-workshop",
    color: "#c4ce79",
    y: 330,
    start: 580,
    segments: [
      { start: 580, join: 690, end: 2300, parent: "cabinetmaker" },
      { start: 3470, join: 3560, end: 3700, parent: "life" },
    ],
  },
  {
    id: "education",
    name: "high-school",
    color: "#dd9eba",
    y: 445,
    start: 1010,
    segments: [{ start: 1010, join: 1110, end: 1270, parent: "life" }],
  },
  {
    id: "athlete",
    name: "amateur-athlete",
    color: "#85d6b3",
    y: 445,
    start: 4650,
    segments: [{ start: 4650, join: 4760, end: 6340, parent: "life" }],
  },
  {
    id: "photography",
    name: "photography",
    color: "#be9bf3",
    y: 560,
    start: 1730,
    segments: [
      { start: 1730, join: 1840, end: 2220, parent: "life" },
      { start: 2360, join: 2480, end: 6340, parent: "life" },
    ],
  },

  {
    id: "travel",
    name: "travel",
    color: "#d8bd8c",
    y: 790,
    start: 1010,
    segments: [
      { start: 1010, join: 1110, end: 1730, parent: "life" },
      { start: 1840, join: 1960, end: 6340, parent: "photography" },
    ],
  },
  {
    id: "hospitality",
    name: "hospitality",
    color: "#7fc7d4",
    y: 905,
    start: 2360,
    segments: [{ start: 2360, join: 2460, end: 3390, parent: "life" }],
  },
  {
    id: "teaching",
    name: "english-teacher",
    color: "#d5a4ec",
    y: 1020,
    start: 2890,
    segments: [{ start: 2890, join: 3000, end: 3100, parent: "hospitality" }],
  },
  {
    id: "software",
    name: "software-developer",
    color: "#7faafa",
    y: 1135,
    start: 3800,
    segments: [{ start: 3800, join: 3900, end: 6340, parent: "life" }],
  },
  {
    id: "disenginerate",
    name: "disenginerate",
    color: "#70c3f5",
    y: 1020,
    start: 4490,
    segments: [
      {
        start: 4490,
        join: 4620,
        end: 6340,
        parent: "software",
      },
    ],
  },
];

export const years = [
  { year: 1993, x: 100 },
  { year: 2008, x: 350 },
  { year: 2010, x: 550 },
  { year: 2012, x: 770 },
  { year: 2013, x: 1010 },
  { year: 2015, x: 1300 },
  { year: 2017, x: 1650 },
  { year: 2018, x: 1880 },
  { year: 2019, x: 2150 },
  { year: 2020, x: 2300 },
  { year: 2021, x: 3340 },
  { year: 2022, x: 3670 },
  { year: 2023, x: 4010 },
  { year: 2024, x: 4310 },
  { year: 2025, x: 4660 },
  { year: 2026, x: 5420 },
];

export const commits = [
  {
    id: "hello-world",
    branch: "life",
    x: 100,
    year: 1993,
    date: "14 Aug 1993",
    title: "git pushed to the life branch",
    label: "git pushed to\nthe life branch",
    subject: "git pushed to the life branch",
    summary:
      "My very first 'Hello, world'. Born in Hungary on a beautiful Saturday. Thankfully missed the Friday afternoon push by a few hours. Since then, every year I become a little harder to explain on a single-page CV.",
    tag: "origin",
    below: true,
  },
  {
    id: "learn-the-craft",
    branch: "buildingcarpenter",
    x: 400,
    year: 2008,
    date: "Sept 2008",
    title: "Learn the craft",
    labelPlacement: "above",
    subject: "learn: begin my first profession",
    summary:
      "Beginning my training as a building carpenter, learning to craft doors, windows and structural elements. Precise, quality work becomes a foundation of how I approach making things.",
  },
  {
    id: "workshop-open",
    branch: "workshop",
    x: 690,
    year: 2010,
    date: "2010",
    title: "A workshop\nof my own",
    subject: "git status: working tree contains sawdust",
    summary:
      "Working as a cabinetmaker in my own workshop, learning new techniques, methods, and skills.",
  },
  {
    id: "buildingcarpentry",
    branch: "buildingcarpenter",
    x: 770,
    year: 2012,
    date: "2012",
    title: "First profession",
    subject: "learn: qualify as a building carpenter",
    summary:
      "Graduating as a building carpenter in 2012. The training develops both practical woodworking skills and an appreciation for precise, quality work.",
    tag: "qualification",
  },
  {
    id: "national-competition",
    branch: "cabinetmaker",
    x: 890,
    year: 2012,
    date: "Spring 2012",
    title: "National competition",
    subject: "craft: a national podium",
    summary:
      "Building a small custom window and a two-step chair with a backrest as a team. The competition brings together precise woodworking, teamwork, and the pressure of time, and we take home third place.",
    tag: "milestone",
    below: true,
  },
  {
    id: "cabinetmaking",
    branch: "cabinetmaker",
    x: 1160,
    year: 2013,
    date: "2013",
    title: "Second profession",
    subject: "learn: qualify as a cabinetmaker",
    summary:
      "Finishing my second profession as a cabinetmaker. getting into more and more specialized woodworking techniques and methods.",
    tag: "qualification",
  },
  {
    id: "high-school",
    branch: "education",
    x: 1110,
    year: 2013,
    date: "2013–2015",
    title: "High School",
    subject: "learn: begin high school",
    summary:
      "Continuing my education at high school from 2013 to 2015, after completing my two professions.",
  },
  {
    id: "high-school-graduation",
    branch: "education",
    x: 1270,
    year: 2015,
    date: "2015",
    title: "Graduate",
    subject: "learn: finish high school",
    summary:
      "Finishing high school in 2015, before beginning the next chapter of professional woodworking.",
    tag: "milestone",
    below: true,
  },
  {
    id: "school-life",
    branch: "life",
    x: 1350,
    year: 2015,
    date: "2015",
    title: "A new chapter",
    subject: "life: from school to professional work",
    summary:
      "High school completed. The next chapter brings professional work in furniture making.",
    tag: "merge",
    merges: ["education"],
    below: true,
  },
  {
    id: "burjan-butor",
    branch: "cabinetmaker",
    x: 1420,
    year: 2015,
    date: "2015–2016",
    title: "Burján Bútor",
    subject: "work: Burján Bútor",
    summary:
      "Working as a cabinetmaker at Burján Bútor, building customfurniture, especially kitchens. Alongside the practical woodworking, I gain experience working with customers.",
    below: true,
  },
  {
    id: "nagy-es-tarsai",
    branch: "buildingcarpenter",
    x: 1650,
    year: 2017,
    date: "2017–2018",
    title: "Nagy és Társai",
    subject: "work: Nagy és Társai",
    summary:
      "Working as a building carpenter, mainly crafting unique and personalized windows, doors at Nagy és Társai Faipari Kereskedelmi és Szolgáltató Kft. from 2017 to 2018.",
  },
  {
    id: "photography",
    branch: "photography",
    x: 1840,
    year: 2018,
    date: "Feb 2018",
    title: "Finally found my focus",
    subject: "fix: exposure. introduce: perspective",
    tag: "merge",
    merges: ["travel"],
    summary:
      "Bought my first digital camera. Photography become a favorite hobby. Street, cityscape, abstract, and nature photography teach me composition, patience, and creativity.",
  },
  {
    id: "pal-csaba",
    branch: "cabinetmaker",
    x: 1970,
    year: 2018,
    date: "2018–2019",
    title: "Pál Csaba Asztalos",
    subject: "work: Pál Csaba Asztalos",
    summary:
      "Working as a cabinetmaker, focusing on custom kitchen cabinets at Pál Csaba Asztalos from 2018 to 2019.",
    below: true,
  },
  {
    id: "buildingcarpentry-end",
    branch: "buildingcarpenter",
    x: 2100,
    year: 2018,
    date: "2018",
    title: "Break",
    subject: "work: finish building carpentry",
    summary:
      "My last building-carpentry role, at Nagy és Társai, ends in 2018.",
    tag: "chapter complete",
    below: true,
  },
  {
    id: "workshop-pause",
    branch: "workshop",
    x: 2300,
    year: 2020,
    date: "Feb 2020",
    title: "Break",
    subject: "craft: close this workshop chapter",
    summary: "Taking a break from woodworking, for the period I live in Japan.",
    below: true,
  },
  {
    id: "japan",
    branch: "life",
    x: 2360,
    year: 2020,
    date: "Feb 2020",
    title: "Move to Japan",
    subject: "life: move to Japan",
    summary:
      "Moving to Japan in February 2020. Living in different places across the country, from the biggest city on earth, Tokyo, to the remote Shimohatanokawa village in the mountains. One of my favorite country to photograph.",
    tag: "merge",
    merges: ["photography", "workshop"],
  },
  {
    id: "peace-house",
    branch: "hospitality",
    x: 2460,
    year: 2020,
    date: "Feb–Apr 2020",
    title: "Peace House\nSuzunami",
    subject: "work: Peace House Suzunami",
    summary:
      "Working as a receptionist at Peace House Suzunami during my first months in Japan.",
  },
  {
    id: "downtown-kyoto",
    branch: "hospitality",
    x: 2640,
    year: 2020,
    date: "Mar–May 2020",
    title: "Downtown\nInn\nKyoto",
    subject: "work: Downtown Inn Kyoto",
    summary:
      "Working as a receptionist at Downtown Inn Kyoto, while exploring the city rich in history every day.",
    below: true,
  },
  {
    id: "japan-photography",
    branch: "photography",
    x: 2790,
    year: 2020,
    date: "2020–2021",
    title: "Japan through a lens",
    subject: "photo: streets, cities & mountains",
    summary:
      "Exploring Japan with my camera. Street photography, especially in Tokyo, becomes a favorite way to experience a place while walking the streets over 14-16 hours a day for weeks.",
  },
  {
    id: "nature-resort",
    branch: "hospitality",
    x: 2840,
    year: 2020,
    date: "May–June 2020",
    title: "Nature Resort\nGroup",
    subject: "work: Nature Resort Group",
    summary:
      "Working as a receptionist at Nature Resort Group from May to June 2020.",
  },
  {
    id: "english-club",
    branch: "teaching",
    x: 3000,
    year: 2020,
    date: "June–July 2020",
    title: "English teacher",
    subject: "work: The English Club",
    summary:
      "Teaching English at The English Club ザ　イングリッシュクラブ which gave a very unique way to experience the local culture.",
  },
  {
    id: "evergreen-hostel",
    branch: "hospitality",
    x: 3220,
    year: 2020,
    date: "Aug 2020 – Aug 2021",
    title: "The Evergreen\nHostel",
    subject: "work: The Evergreen Hostel",
    summary:
      "Returning to receptionist work at The Evergreen Hostel in the city of Hiroshima, which have changed my view of the world, in many ways.",
    tag: "merge",
    merges: ["teaching"],
    below: true,
  },
  {
    id: "japan-work-complete",
    branch: "hospitality",
    x: 3390,
    year: 2021,
    date: "Aug 2021",
    title: "A chapter complete",
    showLabel: false,
    subject: "work: finish my hospitality chapter in Japan",
    summary:
      "Moved to Tokyo for a few weeks, to explore the city by foot for a few weeks.",
  },
  {
    id: "living-in-tokyo",
    branch: "life",
    x: 3420,
    year: 2021,
    date: "Aug 2021",
    title: "Living in Tokyo",
    label: "Living in\nTokyo",
    subject: "life: one more chapter in Tokyo",
    summary:
      "Living in Tokyo after finishing at The Evergreen Hostel, before returning from Japan in September 2021.",
  },
  {
    id: "return-from-japan",
    branch: "life",
    x: 3470,
    year: 2021,
    date: "Sept 2021",
    title: "Return from Japan",
    subject: "life: return from Japan",
    summary:
      "The Japan chapter ends. In September 2021 I return to my own workshop.",
    tag: "merge",
    merges: ["hospitality"],
  },
  {
    id: "own-workshop",
    branch: "workshop",
    x: 3560,
    year: 2021,
    date: "Sept 2021",
    title: "/reload workshop",
    tag: "merge",
    merges: ["cabinetmaker"],
    subject: "git status: working tree contains sawdust",
    summary:
      "Working as a cabinetmaker once more in my own workshop for my clients.",
    below: true,
  },
  {
    id: "cabinetmaking-end",
    branch: "workshop",
    x: 3700,
    year: 2022,
    date: "October 2022",
    title: "Pause the workshop",
    label: "Break.\nCode next.",
    subject: "craft: finish my cabinetmaking chapter",
    summary:
      "Taking a break from woodworking in October 2022, before moving to Germany.",
    tag: "chapter complete",
  },
  {
    id: "germany",
    branch: "life",
    x: 3800,
    year: 2022,
    date: "Oct 2022",
    title: "Move to Germany",
    subject: "git rebase --onto Germany",
    summary: "Moving to Germany to pursue a new path, something different.",
    tag: "merge",
    merges: ["workshop"],
  },
  {
    id: "42-heilbronn",
    branch: "software",
    x: 3900,
    year: 2022,
    date: "Oct 2022",
    title: "42 Heilbronn",
    subject: "feat: turn coffee into merge requests",
    summary:
      "Beginning my programming journey at 42 Heilbronn. A different learning environment, with peer learning, hands-on projects and new challenges every single day.",
    below: true,
  },
  {
    id: "porsche-hackathon",
    branch: "software",
    x: 4190,
    year: 2023,
    date: "Sept 2023",
    title: "Porsche Hackathon",
    label: "Porsche",
    subject: "feat: find signals in a billion rows",
    summary:
      "Porsche data analysis. Working with over one billion rows of Taycan data to find correlations and present our findings.",
    introduction:
      "Build. Collaborate. Repeat. Learning new domains through team projects.",
  },
  {
    id: "audi-kreathon",
    branch: "software",
    x: 4240,
    year: 2023,
    date: "Oct 2023",
    title: "Audi RealLabor Kreathon",
    label: "Audi",
    subject: "fix: logistics still running on manual",
    summary:
      "A logistics software prototype built at Audi to simplify the workflow of the logistics workers whom did most of the work by hand.",
    below: true,
    introduction:
      "Build. Collaborate. Repeat. Learning new domains through team projects.",
  },
  {
    id: "leanspace-hackathon",
    branch: "software",
    x: 4290,
    year: 2023,
    date: "Nov 2023",
    title: "Leanspace Space Hackathon",
    label: "Leanspace",
    subject: "feat: deploy beyond production",
    summary:
      "Built for & with Leanspace a working satellite-control application for capturing real-time images of specific targets from space by controlling a satellite constellation.",
    introduction:
      "Build. Collaborate. Repeat. Learning new domains through team projects.",
  },
  {
    id: "schwarz-it",
    branch: "software",
    x: 4430,
    year: 2024,
    date: "June 2024 – June 2025",
    title: "Schwarz IT",
    subject: "work: join Schwarz IT",
    summary:
      "Starting with conversational AI, monitoring and logging during my internship, then developing dashboards and API endpoints around MongoDB data from chat and voice agents. The work supports internal & international teams and the business departments of Lidl and Kaufland, using Grafana and Next.js and maintaining the tools we create.",
    below: true,
  },
  {
    id: "disenginerate-start",
    branch: "software",
    x: 4490,
    year: 2024,
    date: "Dec 2024",
    title: "Disenginerate branches out",
    subject: "git switch -c disenginerate",
    summary:
      "Beginning Disenginerate in December 2024: a custom 3D game engine in C++ and Vulkan.",
    tag: "branch point",
    forks: ["disenginerate"],
    showLabel: false,
  },
  {
    id: "vulkan-engine",
    branch: "disenginerate",
    x: 4640,
    year: 2024,
    date: "Dec 2024",
    title: "Disenginerate",
    subject: "build: Disenginerate, a Vulkan engine",
    summary:
      "Continuously developing Disenginerate since December 2024: a custom 3D game engine in C++ and Vulkan, with support for Windows, macOS and Linux.",
  },
  {
    id: "athlete-start",
    branch: "life",
    x: 4650,
    year: 2025,
    date: "May 2025",
    title: "An athletic chapter begins",
    subject: "git switch -c amateur-athlete",
    summary:
      "The most unexpected happened, which I realized only by chance. My asthma symptoms have disappeared over the last winter, and I could run without any issues. So what any reasonable person would do, I signed up for a marathon. \\_0_/",
    tag: "branch point",
    forks: ["athlete"],
    showLabel: false,
  },
  {
    id: "trollinger-marathon",
    branch: "athlete",
    x: 4780,
    year: 2025,
    date: "May 2025",
    title: "Trollinger\nMarathon",
    subject: "npm run marathon",
    summary:
      "Trollinger was my first Marathon that I have completed in 4:28:34 after a mostly unsuccessfull and nonexistent training period. :I",
    tag: "marathon",
  },
  {
    id: "metzinger-half",
    branch: "athlete",
    x: 4890,
    year: 2025,
    date: "July 2025",
    title: "Metzinger Half Marathon",
    subject: "npm run half-marathon",
    summary: "First half in 1:48:29 on day that was as hot as my PC while running programs written by me.",
    tag: "half marathon",
    showLabel: false,
  },
  {
    id: "ironman-erkner",
    branch: "athlete",
    x: 5040,
    year: 2025,
    date: "Sept 2025",
    title: "Ironman 70.3\nErkner",
    subject: "race: Ironman 70.3 Erkner",
    summary:
      "First triathlon",
    tag: "triathlon",
    below: true,
  },
  {
    id: "budapest-marathon",
    branch: "athlete",
    x: 5260,
    year: 2025,
    date: "Oct 2025",
    title: "Budapest\nMarathon",
    subject: "npm run marathon",
    summary: "Second marathon in 3:48:16. Good improvement, but the amount of up & downs alongside the Danube drove me nuts.",
    tag: "marathon",
  },
  {
    id: "hockenheim-secret",
    branch: "athlete",
    x: 5450,
    year: 2026,
    date: "Feb 2026",
    title: "Hockenheimring HOKA Secret Event",
    subject: "race: a secret at Hockenheimring",
    summary: "A fun race organized by HOKA and Absolute Run",
    tag: "race",
    showLabel: false,
  },
  {
    id: "rome-marathon",
    branch: "athlete",
    x: 5540,
    year: 2026,
    date: "Mar 2026",
    title: "Rome Marathon",
    subject: "npm run marathon",
    summary: "Third marathon in 3:21:00. Nutrition and race plan was perfectly on point. What a way for sightseeing the city of Rome!",
    tag: "marathon",
    below: true,
  },
  {
    id: "trollinger-half",
    branch: "athlete",
    x: 5630,
    year: 2026,
    date: "May 2026",
    title: "Trollinger Half Marathon",
    subject: "npm run half-marathon",
    summary: "Changed some gears, first sub 1:30 in 1:29:27. Those hills are ain't a joke even in the half distance.",
    tag: "half marathon",
    showLabel: false,
  },
  {
    id: "kraichgau-5150",
    branch: "athlete",
    x: 5685,
    year: 2026,
    date: "May 2026",
    title: "Ironman 5150 Kraichgau",
    subject: "race: Ironman 5150 Kraichgau",
    summary: "2:42:34. First Olympic distance triathlon. Training was perfect, but the unfortunate circumstances of delayed start by over an hour and my really not clever decisions afterwards made me to drift away from the ~2:20:00 target time. Still a great experience and a lot of fun though.",
    tag: "triathlon",
    showLabel: false,
  },
  {
    id: "ironman-thun",
    branch: "athlete",
    x: 5780,
    year: 2026,
    date: "July 2026",
    title: "Ironman\nThun",
    subject: "feat: A lifetime of bragging rights",
    summary: "Standing that day at the start line was a special moment. Weather and my nutrition decision wasn't in my favor, but I persisted and crossed that damn finish line! A beautiful environment to race in, or shall I say, painfully beautiful?",
    tag: "triathlon",
  },
  {
    id: "ironman-leipzig",
    branch: "athlete",
    x: 6020,
    year: 2026,
    date: "Aug 2026",
    title: "Ironman 70.3\nLeipzig",
    subject: "race: Ironman 70.3 Leipzig",
    summary: "5:17:06. At this point I start to think wind hates me. Despite that, I managed to pull off a 34 min PB compared to last years 70.3 at erkner. Sub 5 is loading! :D",
    tag: "triathlon",
    below: true,
  },
  {
    id: "ebm-papst-half",
    branch: "athlete",
    x: 6130,
    year: 2026,
    date: "Sept 2026",
    title: "ebm-papst Half Marathon",
    subject: "error: git push --force",
    summary: "Actual elevation here is double fo what's on the site, but I went with my pace plan anyway, which turned out to be a bad idea. My shins were badly overloaded and the unsufficient recovery period after Leipzig didn't help much either. That said, it resulted in 4 weeks of almost completely off of running.",
    tag: "half marathon",
    showLabel: false,
  },
  {
    id: "gaffenberglauf",
    branch: "athlete",
    x: 6230,
    year: 2026,
    date: "Nov 2026",
    title: "Gaffenberglauf",
    subject: "race: Gaffenberglauf",
    summary: "First trail run. This was way more fun than I expected!",
    tag: "race",
    showLabel: false,
  },
  {
    id: "heartbeat-ultra",
    branch: "athlete",
    x: 6280,
    year: 2026,
    date: "Nov 2026",
    title: "Heartbeat Ultra",
    subject: "feat: keep-alive, keep-running",
    summary:
      "117 km is a long enough distance to question your sanity and your life choices a few times and my comfort zone also filed a missing-person report.",
    tag: "ultra",
  },
  {
    id: "wanderlustontheroad",
    branch: "software",
    x: 5100,
    year: 2025,
    date: "2025",
    title: "wanderlustontheroad",
    subject: "build: a home for photography",
    summary: "My photography portfolio, wanderlustontheroad.",
    tag: "personal project",
  },
  {
    id: "paincave",
    branch: "software",
    x: 5520,
    year: 2026,
    date: "2026",
    title: "PainCave",
    subject: "build: PainCave",
    summary:
      "PainCave, a more broad and detailed display of my training progress & data in general and for swimming, cycling and running using the personal Garmin API.",
    tag: "personal project",
    below: true,
  },
  {
    id: "mapit",
    branch: "software",
    x: 5810,
    year: 2026,
    date: "2026",
    title: "MapIT",
    subject: "build: MapIT",
    summary:
      "MapIT, an overlay of my gps data from training activites on open street maps to visualize the percentage of roads I have covered in a city by running, cycling, hiking, walking or combined.",
    tag: "personal project",
  },
  {
    id: "vulkan-from-scratch",
    branch: "software",
    x: 6100,
    year: 2026,
    date: "2026",
    title: "vulkan-from-scratch",
    subject: "learn: Vulkan from scratch",
    summary:
      "A C++ & Vulkan project showing and explaining the setup of a basics of a rendering engine with loading a textured object at the end that can be rotated around. The project was inspired by the lack of material I could find the time I have started the project, to help fellow adventureous souls to explore how Vulkan works and makes your hardware to draw something seeable onto the screen.",
    tag: "tutorial",
  },
  {
    id: "still-becoming",
    branch: "life",
    x: GRAPH_END,
    year: 2026,
    date: "2026",
    title: "age++; wisdom still compiling…",
    label: "age++;\nwisdom still compiling…",
    subject: "chore: increment age, compile wisdom",
    summary:
      "Some people leave a legacy. I’m building furniture, writing code, and giving the funeral slideshow editor reasons to charge overtime.",
    tag: "HEAD",
    merges: ["athlete", "photography", "travel", "software", "disenginerate"],
  },
]
  .concat(travelCommits)
  .sort((a, b) => a.x - b.x);

export function branchById(id) {
  return branches.find((branch) => branch.id === id);
}
export function branchSegments(branch) {
  return (
    branch.segments ?? [
      {
        start: branch.start,
        join: branch.join ?? branch.start + 120,
        end: GRAPH_END,
        parent: branch.parent ?? "life",
      },
    ]
  );
}
export function segmentPath(branch, segment) {
  if (branch.id === "life") return `M 100 ${branch.y} H ${GRAPH_END}`;
  if (!segment.parent) return `M ${segment.join} ${branch.y} H ${segment.end}`;
  const parent = branchById(segment.parent);
  const middle = (segment.start + segment.join) / 2;
  return `M ${segment.start} ${parent.y} C ${middle} ${parent.y}, ${middle} ${branch.y}, ${segment.join} ${branch.y} H ${segment.end}`;
}

export const branchQuips = {
  life: "Still in development. No release date.",
  buildingcarpenter: "Structurally typed. Literally.",
  cabinetmaker: "Measure twice. Commit once.",
  workshop: "Local builds. Real sawdust.",
  education: "Dependencies installed. Updates ongoing.",
  photography: "Developed before I was a developer.",
  travel: "Taking the scenic code path.",
  hospitality: "Handling requests before I handled HTTP.",
  teaching: "My first language server supported English.",
  software: "Turning coffee into merge requests.",
  disenginerate: "Teaching pixels to behave.",
  athlete: "Long-running process. Still responding.",
};

export function branchPath(branch) {
  if (branch.id === "life") return `M 100 ${branch.y} H ${GRAPH_END}`;
  return branchSegments(branch)
    .map((segment) => segmentPath(branch, segment))
    .join(" ");
}

// A merged rail ends at x1 and its merge curve joins the target at x2.
// Continuing pursuits rebranch from a later merge, as photography does in Japan.
export const merges = [
  {
    id: "travel-photography",
    from: "travel",
    to: "photography",
    x1: 1730,
    x2: 1840,
  },
  { id: "school-life", from: "education", to: "life", x1: 1270, x2: 1350 },
  { id: "photo-life", from: "photography", to: "life", x1: 2220, x2: 2360 },
  { id: "workshop-japan", from: "workshop", to: "life", x1: 2300, x2: 2360 },
  {
    id: "teaching-hospitality",
    from: "teaching",
    to: "hospitality",
    x1: 3100,
    x2: 3220,
  },
  {
    id: "hospitality-life",
    from: "hospitality",
    to: "life",
    x1: 3390,
    x2: 3470,
  },
  {
    id: "cabinetmaker-workshop",
    from: "cabinetmaker",
    to: "workshop",
    x1: 3440,
    x2: 3560,
  },
  { id: "workshop-germany", from: "workshop", to: "life", x1: 3700, x2: 3800 },
  { id: "athlete-life", from: "athlete", to: "life", x1: 6340, x2: GRAPH_END },
  {
    id: "photography-head",
    from: "photography",
    to: "life",
    x1: 6340,
    x2: GRAPH_END,
  },
  { id: "travel-head", from: "travel", to: "life", x1: 6340, x2: GRAPH_END },
  {
    id: "disenginerate-head",
    from: "disenginerate",
    to: "life",
    x1: 6340,
    x2: GRAPH_END,
  },
  {
    id: "software-head",
    from: "software",
    to: "life",
    x1: 6340,
    x2: GRAPH_END,
  },
];
export function mergePath(merge) {
  const from = branchById(merge.from).y;
  const to = branchById(merge.to).y;
  const middle = (merge.x1 + merge.x2) / 2;
  return `M ${merge.x1} ${from} C ${middle} ${from}, ${middle} ${to}, ${merge.x2} ${to}`;
}
export function revealAt(x) {
  return 200 + ((x - 100) / (GRAPH_END - 100)) * (INTRO_DURATION - 650);
}
