// Compatibility entry point: node scripts/prepare-race-photos.mjs /path/to/originals
// Refreshes the originals while retaining gallery certificates.
import { prepareMedia } from "./prepare-media.mjs";

if (!process.argv[2]) throw new Error("Provide the original photo directory.");
const photos = [
  {
    id: "ironman-leipzig",
    file: "763740853.JPG",
    folder: "races",
    name: "leipzig",
    alt: "Zsolt running through the illuminated Ironman 70.3 Leipzig finish area.",
    caption: "Ironman 70.3 Leipzig · August 2026",
  },
  {
    id: "ironman-thun",
    file: "profpic.jpg",
    folder: "races",
    name: "thun",
    alt: "Zsolt beside the water in Thun, holding his Ironman Switzerland finisher medal.",
    caption: "Ironman Thun · July 2026",
  },
  {
    id: "heartbeat-ultra",
    file: "hbf.jpeg",
    folder: "races",
    name: "heartbeat",
    alt: "Zsolt smiling after Heartbeat Ultra, wearing his medal and a headlamp.",
    caption: "Heartbeat Ultra · November 2026",
  },
];
await prepareMedia(photos, process.argv[2]);
