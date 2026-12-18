import { env } from '../config/env.js';

const API_BASE = 'https://api.poiskkino.dev/v1.4';

export class PoiskKinoService {
  private static getHeaders() {
    return {
      'X-API-KEY': env.POISKKINO_API_KEY,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }


  static async searchMovies(query: string, limit = 10) {
    try {
      const url = new URL(`${API_BASE}/movie/search`);
      url.searchParams.set('query', query);
      url.searchParams.set('limit', String(limit));

      const res = await fetch(url.toString(), {
        headers: this.getHeaders(),
      });

      if (!res.ok) {
        console.warn(`[PoiskKino API] Search returned status ${res.status}`);
        return null;
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      console.error('[PoiskKino API] Search error:', err.message);
      return null;
    }
  }


  static async getMovieById(kpId: number) {
    try {
      const res = await fetch(`${API_BASE}/movie/${kpId}`, {
        headers: this.getHeaders(),
      });

      if (!res.ok) {
        console.warn(`[PoiskKino API] GetMovie returned status ${res.status}`);
        return null;
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      console.error('[PoiskKino API] GetMovie error:', err.message);
      return null;
    }
  }
}
