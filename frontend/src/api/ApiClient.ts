import { ApiError } from './ApiError';
import type { CatalogueGame } from './CatalogueGame';
import type { Game } from './Game';
import type { Playthrough } from './Playthrough';
import type { PlaythroughInput } from './PlaythroughInput';
import type { Profile } from './Profile';

export class ApiClient {
  private readonly getAccessToken: () => Promise<string>;

  constructor(getAccessToken: () => Promise<string>) {
    this.getAccessToken = getAccessToken;
  }

  async listPlaythroughs(): Promise<Playthrough[]> {
    const reply = await this.read<{ playthroughs: Playthrough[] }>('GET', '/playthroughs');
    return reply.playthroughs;
  }

  createPlaythrough(input: PlaythroughInput): Promise<Playthrough> {
    return this.read('POST', '/playthroughs', input);
  }

  updatePlaythrough(id: string, input: PlaythroughInput): Promise<Playthrough> {
    return this.read('PUT', `/playthroughs/${encodeURIComponent(id)}`, input);
  }

  async deletePlaythrough(id: string): Promise<void> {
    await this.send('DELETE', `/playthroughs/${encodeURIComponent(id)}`);
  }

  async searchGames(text: string): Promise<Game[]> {
    const reply = await this.read<{ games: Game[] }>('GET', `/games?${new URLSearchParams({ search: text })}`);
    return reply.games;
  }

  async searchCatalogue(text: string): Promise<CatalogueGame[]> {
    const reply = await this.read<{ games: CatalogueGame[] }>(
      'GET',
      `/catalogue?${new URLSearchParams({ search: text })}`,
    );
    return reply.games;
  }

  addFromCatalogue(igdbId: number): Promise<Game> {
    return this.read('POST', `/catalogue/${igdbId}`);
  }

  getProfile(): Promise<Profile> {
    return this.read('GET', '/profile');
  }

  updateProfile(profile: Profile): Promise<Profile> {
    return this.read('PUT', '/profile', profile);
  }

  private async read<Reply>(method: string, path: string, body?: unknown): Promise<Reply> {
    const response = await this.send(method, path, body);
    return (await response.json()) as Reply;
  }

  private async send(method: string, path: string, body?: unknown): Promise<Response> {
    const headers = new Headers({ Authorization: `Bearer ${await this.getAccessToken()}` });

    if (body !== undefined) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (!response.ok) {
      throw await ApiError.fromResponse(response);
    }

    return response;
  }
}
