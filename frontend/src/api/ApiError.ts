export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const body: unknown = await response.json().catch(() => null);

    if (body !== null && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
      return new ApiError(response.status, body.error);
    }

    return new ApiError(response.status, `The server replied with an error (${response.status}).`);
  }
}
