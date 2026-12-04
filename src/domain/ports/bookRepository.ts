import type { LibraryBook } from '../models/book';

export interface BookRepository {
  getActiveBooks(signal?: AbortSignal): Promise<LibraryBook[]>;
}
