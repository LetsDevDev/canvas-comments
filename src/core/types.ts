// A point. Whether it is in canvas units or screen pixels depends on where it is used.
export type Point = { x: number; y: number };

// The size of the visible canvas area in screen pixels.
export type View = { width: number; height: number };

// x, y: the canvas point at the centre of the view. zoom 1 means one canvas unit is one pixel.
export type Camera = { x: number; y: number; zoom: number };

export type Item = {
  id: string;
  kind: "card" | "image" | "model";
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
};

// The first comment is the original, the rest are replies.
export type Thread = {
  id: string;
  x: number;
  y: number;
  itemId?: string;
  resolved: boolean;
  comments: Comment[];
};

export type Comment = {
  id: string;
  authorId: string;
  text: string;
  createdAt: number;
  editedAt?: number;
};
