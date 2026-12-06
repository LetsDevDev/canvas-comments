import type { Thread } from "./types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

// The three threads the app opens with. Their times count back from `now`, the
// moment the page loads, so the demo always opens reading "2 h ago", "3 h ago"
// and "5 h ago". Each thread sits on one of the items in items.ts.
export function seedThreads(now: number): Thread[] {
  return [
    {
      id: "seed-drawing",
      x: 117,
      y: 58,
      itemId: "drawing",
      resolved: false,
      comments: [
        {
          id: "seed-drawing-1",
          authorId: "ben",
          text: "Section arrows say B and A. Should this be B-B?",
          createdAt: now - 2 * HOUR,
        },
        {
          id: "seed-drawing-2",
          authorId: "anna",
          text: "Good catch, fixing in rev C.",
          createdAt: now - HOUR,
          editedAt: now - 2 * MINUTE,
        },
      ],
    },
    {
      id: "seed-plate",
      x: -28,
      y: -86,
      itemId: "mounting-plate",
      resolved: false,
      comments: [
        {
          id: "seed-plate-1",
          authorId: "chloe",
          text: "Are these holes sized for M8?",
          createdAt: now - 3 * HOUR,
        },
      ],
    },
    {
      id: "seed-nut",
      x: 367,
      y: -179,
      itemId: "hex-nut",
      resolved: true,
      comments: [
        {
          id: "seed-nut-1",
          authorId: "ben",
          text: "Chamfer on both sides?",
          createdAt: now - 5 * HOUR,
        },
        {
          id: "seed-nut-2",
          authorId: "anna",
          text: "Yes, 0.6 mm on both.",
          createdAt: now - 4 * HOUR,
        },
      ],
    },
  ];
}
