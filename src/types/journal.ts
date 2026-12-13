export type RatingValue = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  photoUri: string;
  date: string;
  rating: RatingValue;
  comment: string;
}
