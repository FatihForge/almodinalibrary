import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

export interface BookLookupSuggestion {
  source: 'google_books' | 'open_library';
  googleBookId?: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedDate?: string;
  description?: string;
  pageCount?: number;
  isbn10?: string;
  isbn13?: string;
  language?: string;
  categories: string[];
  coverImageUrl?: string;
}

interface GoogleBooksVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    pageCount?: number;
    industryIdentifiers?: Array<{ type: string; identifier: string }>;
    language?: string;
    categories?: string[];
    imageLinks?: {
      smallThumbnail?: string;
      thumbnail?: string;
      medium?: string;
      large?: string;
    };
  };
}

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  subtitle?: string;
  author_name?: string[];
  publisher?: string[];
  first_publish_year?: number;
  number_of_pages_median?: number;
  isbn?: string[];
  language?: string[];
  subject?: string[];
  cover_i?: number;
}

const fetchWithTimeout = async (url: string, timeoutMs = 8000): Promise<Response> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
};

const normalizeGoogleThumbnail = (links?: {
  smallThumbnail?: string;
  thumbnail?: string;
  medium?: string;
  large?: string;
}): string | undefined => {
  const raw = links?.large || links?.medium || links?.thumbnail || links?.smallThumbnail;
  if (!raw) return undefined;
  return raw.replace(/^http:\/\//i, 'https://').replace('&edge=curl', '');
};

const queryGoogleBooks = async (
  query: string,
  maxResults: number
): Promise<BookLookupSuggestion[] | null> => {
  const params = new URLSearchParams({
    q: query,
    maxResults: String(maxResults),
    printType: 'books',
  });

  if (env.GOOGLE_BOOKS_API_KEY) {
    params.set('key', env.GOOGLE_BOOKS_API_KEY);
  }

  try {
    const response = await fetchWithTimeout(
      `https://www.googleapis.com/books/v1/volumes?${params.toString()}`
    );

    if (!response.ok) {
      // Unauthenticated Google Books quota often hits 429; trigger fallback
      return null;
    }

    const json = (await response.json()) as { items?: GoogleBooksVolume[] };
    const items = json.items || [];

    return items
      .filter((item) => Boolean(item.volumeInfo?.title))
      .map((item) => {
        const info = item.volumeInfo!;
        const isbn13 = info.industryIdentifiers?.find((i) => i.type === 'ISBN_13')?.identifier;
        const isbn10 = info.industryIdentifiers?.find((i) => i.type === 'ISBN_10')?.identifier;

        return {
          source: 'google_books' as const,
          googleBookId: item.id,
          title: info.title!,
          subtitle: info.subtitle,
          authors: info.authors || [],
          publisher: info.publisher,
          publishedDate: info.publishedDate,
          description: info.description,
          pageCount: info.pageCount,
          isbn10,
          isbn13,
          language: info.language,
          categories: info.categories || [],
          coverImageUrl: normalizeGoogleThumbnail(info.imageLinks),
        };
      });
  } catch {
    return null;
  }
};

const queryOpenLibrary = async (
  query: string,
  maxResults: number
): Promise<BookLookupSuggestion[] | null> => {
  const params = new URLSearchParams({
    q: query,
    limit: String(maxResults),
    fields:
      'key,title,subtitle,author_name,publisher,first_publish_year,number_of_pages_median,isbn,language,subject,cover_i',
  });

  try {
    const response = await fetchWithTimeout(
      `https://openlibrary.org/search.json?${params.toString()}`
    );
    if (!response.ok) {
      return null;
    }

    const json = (await response.json()) as { docs?: OpenLibraryDoc[] };
    const docs = json.docs || [];

    return docs
      .filter((doc) => Boolean(doc.title))
      .map((doc) => {
        const isbn13 = doc.isbn?.find((id) => id.length === 13);
        const isbn10 = doc.isbn?.find((id) => id.length === 10);

        return {
          source: 'open_library' as const,
          title: doc.title!,
          subtitle: doc.subtitle,
          authors: doc.author_name || [],
          publisher: doc.publisher?.[0],
          publishedDate: doc.first_publish_year ? String(doc.first_publish_year) : undefined,
          pageCount: doc.number_of_pages_median,
          isbn10,
          isbn13,
          language: doc.language?.[0],
          categories: doc.subject ? doc.subject.slice(0, 5) : [],
          coverImageUrl: doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
            : undefined,
        };
      });
  } catch {
    return null;
  }
};

export const searchGoogleBooks = async (
  query: string,
  maxResults = 10
): Promise<BookLookupSuggestion[]> => {
  const clamped = Math.min(Math.max(maxResults, 1), 20);

  const googleResults = await queryGoogleBooks(query, clamped);
  if (googleResults && googleResults.length > 0) {
    return googleResults;
  }

  const openLibraryResults = await queryOpenLibrary(query, clamped);
  if (openLibraryResults !== null) {
    return openLibraryResults;
  }

  if (googleResults !== null) {
    return googleResults;
  }

  throw new ApiError(502, 'Unable to reach external book lookup services right now');
};
