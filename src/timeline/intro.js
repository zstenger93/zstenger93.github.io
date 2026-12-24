// A cinematic, local introduction. No Git commands are actually executed.
import { commits } from "./data.js";

// Playback rate of the terminal and graph reveal; their timings below are at 1x.
// 1.76 makes the whole intro, closing layout assembly included, last 8 seconds.
export const INTRO_SPEED = 1.76;
export const TERMINAL_DURATION = 5900;
export const GRAPH_OVERLAP_DURATION = 1200;
export const LAYOUT_DURATION = 1700;
export const INTRO_STORAGE_KEY = "zsolt-life-intro-v3";
export const TERMINAL_COMMAND = "git push origin life";
export const TERMINAL_OUTPUT = [
  { at: 1850, text: `Enumerating objects: ${commits.length}, done.` },
  {
    at: 2030,
    text: `Counting objects: 100% (${commits.length}/${commits.length}), done.`,
  },
  { at: 2210, text: "Delta compression using up to 8 threads" },
  { at: 2390, text: "Compressing objects: 100% (12/12), done." },
  {
    at: 2570,
    text: `Writing objects: 100% (${commits.length}/${commits.length}), 2.93 KiB | 2.93 MiB/s, done.`,
  },
  {
    at: 2750,
    text: `Total ${commits.length} (delta 4), reused 0 (delta 0), pack-reused 0`,
  },
  { at: 2930, text: "remote: Resolving deltas: 100% (4/4), done." },
  { at: 3110, text: "To github.com:zstenger93/life.git" },
  { at: 3290, text: " * [new branch]      life -> life", success: true },
];

export function typedCommand(elapsed) {
  const characters = Math.max(0, Math.floor((elapsed - 450) / 55));
  return TERMINAL_COMMAND.slice(0, characters);
}
