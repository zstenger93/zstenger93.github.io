// Descriptions migrated from the previous portfolio; its original source remains in Git history.
// Later biography corrections in data.js remain authoritative for dates and roles.
const cabinetmakerWork = [
  {
    title: "Furniture and client work",
    tools: "Customer service · Cabinetmaking",
    points: [
      "Working with furniture panels and building different kinds of furniture, especially kitchens.",
    ],
  },
];

export const stories = {
  "deadbeats-eternal-disappointment": [
    {
      title: "It started with a skeleton and a cocktail",
      tools: "Disenginerate · C++ · Vulkan · Blender · Python",
      prose: true,
      points: [
        "All I wanted was to animate a skeleton holding a cocktail. Then he needed somewhere to walk, so he got a beach. A beach with nothing to do is just a holiday, so along came enemies, pickups and a boss called The Mortgage.",
        "From there, scope did what scope does: eight more playable characters, six more maps, and enemies made of the things that follow you around. Mondays, deadlines, the inbox, back pain.",
        "The models are built in Blender, and the voices and music by local AI models.",
        "It was also the engine’s first real exam. Making a game finds the problems demos politely ignore: controls, exporting, a screen full of enemies, and everything you swore you would fix later.",
      ],
    },
  ],
  "heartbeat-ultra": [
    {
      title: "How 60 became 117",
      collapsed: true,
      prose: true,
      points: [
        "A 4 am alarm, a 6 am start, and a frozen track. Several runners fell badly enough to take the scenic route out in an ambulance. Before 30 km, my legs already felt wrong, which was encouraging given how much day remained.",
        "My original target was at least 60 km. Reaching it mostly started an argument about whether I was actually allowed to stop. At 70 km, I changed shoes to play mind games with the mind games. Somehow, it worked. At 75 km, “only a marathon left” briefly sounded reassuring.",
        "Darkness returned. The field thinned out. For the final laps, I ran on Coke, hopes, dreams, and increasingly unreliable feet. Then came Russian roulette, blister edition. With every step, the question was: will one pop or won’t it? Well, they sure did.",
        "Before lap 19, my headlamp battery died. I continued anyway. After well over half a day, the negotiations finally ended at 117 km.",
      ],
    },
  ],
  "burjan-butor": cabinetmakerWork,
  "pal-csaba": cabinetmakerWork,
  "nagy-es-tarsai": [
    {
      title: "Working with wood",
      tools: "Customer service · Building carpentry",
      points: ["Working with wood to craft unique stairs, doors and windows."],
    },
  ],
  "vulkan-engine": [
    {
      title: "Game engine development",
      tools:
        "Vulkan · C++ · SDL · ImGui · Assimp · vcpkg · CMake · entt · jolt · miniaudio · glm · imguifiledialog",
      points: [
        "The project's current state: A few small demos are already running. Next: building a complete small game with the engine.",
      ],
    },
  ],
  "schwarz-it": [
    {
      title: "Internship at Schwarz IT",
      date: "June–November 2024",
      tools: "Cognigy · MongoDB · Next.js · Grafana · Monitoring · Logging",
      points: [
        "Getting familiar with conversational AI.",
        "Visualizing MongoDB data from chat and voice agents in Grafana to understand their performance.",
        "Sorting and visualizing logs, and setting up error alerts to track down problems more quickly.",
        "Writing monitoring scripts.",
      ],
    },
    {
      title: "Developer at Schwarz IT",
      date: "December 2024 – June 2025",
      tools: "Cognigy · MongoDB · Next.js · Grafana",
      points: [
        "Developing an API between MongoDB and Grafana to provide preformatted data for the dashboards.",
        "Developing dashboards for internal international teams and the business departments of Lidl and Kaufland, covering chat and voice agents.",
        "Maintaining the dashboards and endpoints.",
      ],
    },
  ],
  "porsche-hackathon": [
    {
      title: "Porsche Hackathon",
      date: "September 2023",
      tools: "Python · SQL · PostgreSQL",
      points: [
        "Working with a real dataset of over one billion rows collected from Taycan models during different campaigns.",
        "None of our team had previous data science experience. We prepared in the two weeks before the challenge after receiving the topics.",
        "Learning to manage an unfamiliar dataset and understand the relationships between its different parts.",
        "Finding correlations, visualizing them with graphs, and presenting our findings to the topic owners.",
      ],
    },
  ],
  "audi-kreathon": [
    {
      title: "Audi RealLabor Kreathon",
      date: "October 2023",
      tools: "C++ · C#",
      points: [
        "Working with my team to simplify manual tasks for logistics workers and shorten the process of moving parts between storage locations.",
        "Building an interface in C# connected to a C++ backend, showing workers the information they need.",
        "Checking whether a requested shelf has a suitable space, or finding the next closest available location.",
        "Letting workers confirm the move and update the item’s position in the database.",
        "Presenting a working prototype that the logistics department liked, and receiving third place in the theoretical topic.",
      ],
    },
  ],
  "leanspace-hackathon": [
    {
      title: "Leanspace Space Hackathon",
      date: "November 2023",
      tools: "TypeScript · JavaScript · React",
      points: [
        "Building a satellite-control application on top of the Leanspace API to capture images of Earth at requested locations.",
        "Propagating satellite and ground-station data for the calculations needed to capture images.",
        "Creating an interface to request an image at a given location and display important satellite data.",
        "Checking available ground stations and satellite status, then placing capture commands into a sequence for the next pass.",
        "Using metrics to confirm that an image was captured, retrieving its image ID, and downloading it through telemetry data.",
      ],
    },
  ],
  "42-heilbronn": [
    {
      title: "Core curriculum: C projects",
      date: "October 2022 – May 2023",
      tools: "C · Git · VM · VS Code",
      points: [
        "libft: creating my first C library by recreating standard functions.",
        "get_next_line: reading and returning file contents.",
        "ft_printf: recreating printf.",
        "so_long: creating my first 2D minigame with MLX42.",
        "push_swap: writing a sorting algorithm using two stacks.",
        "pipex: learning how fork creates parent and child processes, and how shell execution works.",
        "philosophers: solving the dining philosophers problem with threads and mutexes.",
        "minishell: our first group project, building a working shell.",
        "netpractice: learning about IP addresses, switches, routers, netmasks and subnetting.",
        "cub3D: creating a first-person 3D game inspired by Wolfenstein.",
      ],
    },
    {
      title: "Core curriculum: C++ projects",
      date: "June–August 2023",
      tools: "C++ · Docker · Docker Compose",
      points: [
        "C++ modules: overloads, polymorphism, classes, inheritance, exceptions, templates and containers.",
        "ft_irc: writing a server for an existing IRC client, with a bot, file transfers, channels and commands.",
        "inception: learning how Docker containers and Docker Compose work.",
      ],
    },
    {
      title: "Python for Data Science",
      date: "August 2023",
      tools: "Python · SQL · PostgreSQL",
      points: [
        "Learning Python’s basic structure, image manipulation and transformation, data tables and statistics.",
      ],
    },
    {
      title: "Scop",
      date: "October 2023",
      tools: "C++ · OpenGL · ImGui · GLFW",
      points: [
        "Building a 3D renderer for .obj and .mtl files.",
        "Supporting wireframe, point and filled polygon modes, with object rotation in any direction.",
        "Using vertex and fragment shaders, basic lighting calculations, and ImGui text rendering.",
      ],
    },
    {
      title: "Transcendence",
      date: "December 2023 – March 2024",
      tools:
        "Django · JavaScript · React · Nginx · Docker · PostgreSQL · Tailwind CSS",
      points: [
        "The final project of the 42 core curriculum: a full-stack web application.",
        "Building a Django backend and API with PostgreSQL, and a React frontend with Tailwind CSS.",
        "Connecting the application through an Nginx proxy and deploying it with Docker.",
        "Handling authentication and two-factor authentication with JWT tokens.",
        "Offering AI, single-player, multiplayer and tournament variations of Pong.",
        "Adding chat, user profiles and friend lists.",
      ],
    },
    {
      title: "ls",
      date: "April 2024",
      tools: "C",
      points: [
        "Recoding the familiar shell command ls with a wide range of options to understand how it interacts with the file system.",
      ],
    },
    {
      title: "HumanGL",
      date: "June 2024",
      tools: "C++ · OpenGL · ImGui · GLFW",
      points: [
        "Implementing our own matrix stack and matrix transformations for a 3D model to create skeletal animations.",
      ],
    },
    {
      title: "Red Tetris",
      date: "August 2024",
      tools: "JavaScript",
      points: [
        "Building a multiplayer Tetris game, with unit tests covering both the server and client.",
      ],
    },
    {
      title: "Hypertube",
      date: "August 2025",
      tools: "JavaScript · Nginx",
      points: [
        "Creating an educational torrent site with authentication, video search and streaming, subtitles and profiles.",
        "Of course, only for educational purposes. 🏴‍☠️",
      ],
    },
  ],
  photography: [
    {
      title: "A camera in my backpack",
      tools: "Photography · Photoshop · Lightroom",
      points: [
        "I have always loved taking photographs. It became my favourite hobby, and wherever I go, the camera is the first thing I put in my backpack.",
        "Photography has taught me composition, patience, creativity, and that everything cannot be perfect.",
        "I enjoy almost every style, especially street, cityscape, abstract and nature photography.",
      ],
    },
  ],
  japan: [
    {
      title: "Living in Japan",
      tools: "Photography · English · Japanese",
      points: [
        "Applying for a working holiday visa and moving to Japan for more than a year and a half.",
        "Exploring cities and mountains around the country.",
        "Taking photographs almost every day. Street photography in Tokyo became a new favourite.",
      ],
    },
    {
      title: "Hospitality and teaching",
      points: [
        "Working as a receptionist in resorts and hostels in Hiroshima, Kyoto, Osaka and Kumakogen, and learning about hospitality.",
        "Teaching English in a small countryside cafe, with customers ranging from young children to people over eighty.",
      ],
    },
  ],
  "japan-photography": [
    {
      title: "Street photography in Japan",
      points: [
        "Exploring cities and mountains across Japan, taking photographs almost every day.",
        "Street photography in Tokyo became one of my favourite ways to use the camera.",
      ],
    },
  ],
  "english-club": [
    {
      title: "English in a countryside cafe",
      tools: "English · Japanese · Teaching",
      points: [
        "Teaching English in a small local cafe in the countryside, with customers ranging from young children to people over eighty.",
      ],
    },
  ],
  "own-workshop": [
    {
      title: "Self-employed cabinetmaker",
      tools: "Woodworking · Project management · Customer service · Design",
      points: [
        "Working in my own workshop for clients on a variety of projects.",
      ],
    },
  ],
  "national-competition": [
    {
      title: "National Cabinetmaker Competition",
      tools: "Teamwork · Precision",
      points: [
        "Building a small custom window and a two-step chair with a backrest during the competition. We took home third place.",
      ],
    },
  ],
  cabinetmaking: [
    {
      title: "Learning the craft",
      tools: "Cabinetmaking · Fine woodworking · Marquetry",
      points: [
        "Learning woodworking techniques from marquetry and traditional pieces to modern furniture.",
        "Learning the importance of precise, quality work.",
      ],
    },
  ],
  buildingcarpentry: [
    {
      title: "Building carpentry",
      tools: "Building carpentry · Precision",
      points: [
        "Learning to craft doors, windows and structural elements, with an emphasis on precise, quality work.",
      ],
    },
  ],
  "high-school": [
    {
      title: "High School",
      points: [
        "Learning English to a conversational level at high school. The school was high, but I definitely wasn’t.",
      ],
    },
  ],
  "hello-world": [
    {
      title: "Hello, world",
      points: [
        "Probably I should have skipped this information. Now the T-800 will know where to go.",
      ],
    },
  ],
};
