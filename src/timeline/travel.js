// Years are supplied biography dates; destinations within a year have no assumed month.
const journeys = [
  {
    id: "first-travels",
    year: 2013,
    date: "2013",
    title: "Greece",
    summary: "First trip outside of Hungary.",
  },
  {
    id: "travel-spain",
    year: 2014,
    date: "2014",
    title: "Spain",
    summary: "A place to answer the question: ¿Habla español?",
  },
  {
    id: "travel-andorra",
    year: 2014,
    date: "2014",
    title: "Andorra",
    summary:
      "A place where on some random streets you can find rusting WWII motorbikes.",
  },
  {
    id: "travel-monaco",
    year: 2014,
    date: "2014",
    title: "Monaco",
    summary: "Where even the pigeons look rich.",
  },
  {
    id: "travel-austria",
    year: 2015,
    date: "2015",
    title: "Austria",
    summary: "Winter. Wine. What else do you need?",
  },
  {
    id: "travel-germany",
    year: 2016,
    date: "2016",
    title: "Germany",
    summary: "A short family visit.",
  },
  {
    id: "travel-italy",
    year: 2017,
    date: "2017",
    title: "Italy",
    summary:
      "I have checked out the origin of the pizza branch. I can safely say, it tastes better than a 3 am merge conflict.",
  },
  {
    id: "travel-croatia",
    year: 2018,
    date: "2018",
    title: "Croatia",
    summary:
      "My couchsurfing host lent me his girlfriend’s bike for a Saturday trip to the next city. Naturally, I got a puncture in the middle of nowhere.\n\nPriceless. For everything else, there’s Mastercard.",
  },
  {
    id: "travel-slovenia",
    year: 2018,
    date: "2018",
    title: "Slovenia",
    summary:
      "Apparently, your first mountain climb is slightly sketchy when someone says 'we will take the easy route' and then you find yourself on a 45° slope with no path and no safety equipment.\n\nBut the view was worth it.",
  },
  {
    id: "travel-norway",
    year: 2018,
    date: "2018",
    title: "Norway",
    summary:
      "NOrWAY a solo backpacking trip! This had to be cut short to a few weeks due to bad weather.",
  },
  {
    id: "travel-morocco-2019",
    year: 2019,
    date: "2019",
    title: "Morocco",
    summary:
      "First time outside of Europe, spending the first days of the new year in the Sahara under the stars.",
  },
  {
    id: "travel-slovakia",
    year: 2019,
    date: "2019",
    title: "Slovakia",
    summary: "Found my favorite winery supporting my type of humor: Wine not?",
  },
  {
    id: "travel-jordan",
    year: 2019,
    date: "2019",
    title: "Jordan",
    summary:
      "Backpacking through Jordan, visiting Amman, Petra, Wadi Rum, Aqaba and the Dead Sea.",
  },
  {
    id: "travel-israel",
    year: 2019,
    date: "2019",
    title: "Israel",
    summary: "Backpacking through Israel, visiting Eilat.",
  },
  {
    id: "travel-egypt",
    year: 2019,
    date: "2019",
    title: "Egypt",
    summary:
      "Backpacking through Egypt, visiting Cairo, Luxor, Abu Simbel, Nuweiba, Dahab, Hurghada and Aswan.",
  },
  {
    id: "travel-japan",
    year: 2020,
    date: "2020–2021",
    title: "Japan",
    summary:
      "Life and travel in Japan during 2020–2021, alongside photography and work.",
  },
  {
    id: "travel-morocco-2024",
    year: 2024,
    date: "2024",
    title: "Morocco",
    summary: "A quick culture shock in Morocco once again after a few years.",
  },
  {
    id: "travel-portugal",
    year: 2024,
    date: "2024",
    title: "Portugal",
    summary: "Visited Lisbon, Nazare and Porto.",
  },
  {
    id: "travel-france",
    year: 2024,
    date: "2024",
    title: "France",
    summary:
      "Paris is the city of love. That's true, I fell in love with my camera again.",
  },
  {
    id: "travel-hungary-2025",
    year: 2025,
    date: "October 2025",
    title: "Hungary",
    summary: "Exploring the docks along the Danube.",
  },
  {
    id: "travel-vatican",
    year: 2026,
    date: "2026",
    title: "Vatican City",
    summary:
      "No new Pope this time, but still a great place to visit. I prefer Popeye anyway.",
  },
  {
    id: "travel-switzerland",
    year: 2026,
    date: "2026",
    title: "Switzerland",
    summary:
      "I travel to beautiful places, then enter races to narrow my vision.",
  },
  {
    id: "travel-france-2026",
    year: 2026,
    date: "2026",
    title: "France",
    summary: "Biking over to Strasbourg, and back to Germany.",
  },
];

export const travelCommits = journeys.map((journey) => ({
  ...journey,
  branch: "travel",
  subject: `checkout: ${journey.title}`,
  tag: "travel",
  showLabel: false,
}));
