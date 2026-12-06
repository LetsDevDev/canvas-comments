import type { User } from "./types";

// The three people who can comment. The first one is who you are when the app opens.
export const USERS: User[] = [
  { id: "anna", name: "Anna" },
  { id: "ben", name: "Ben" },
  { id: "chloe", name: "Chloe" },
];

// A user's name, or the bare id for an author who is not in the list.
export function userName(userId: string): string {
  return USERS.find((user) => user.id === userId)?.name ?? userId;
}

// The letter shown on a pin.
export function userInitial(userId: string): string {
  return userName(userId).charAt(0).toUpperCase();
}
