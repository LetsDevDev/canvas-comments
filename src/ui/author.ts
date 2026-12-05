// Until users exist in step 2.1, an author's name is their id with a capital letter.

export function authorName(authorId: string): string {
  return authorId.charAt(0).toUpperCase() + authorId.slice(1);
}

export function authorInitial(authorId: string): string {
  return authorId.charAt(0).toUpperCase();
}
