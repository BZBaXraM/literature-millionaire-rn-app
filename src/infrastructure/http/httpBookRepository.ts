import type { AxiosInstance } from 'axios';
import type { BookRepository } from '@domain/ports/bookRepository';
import { LibraryBookListSchema } from './schemas';

export function createHttpBookRepository(client: AxiosInstance): BookRepository {
  return {
    async getActiveBooks(signal) {
      const { data } = await client.get('/api/books/active', { signal });
      return LibraryBookListSchema.parse(data);
    },
  };
}
