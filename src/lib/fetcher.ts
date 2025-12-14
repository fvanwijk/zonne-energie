export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public statusText: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function customFetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const apiKey = import.meta.env.VITE_API_KEY;

  const headers = new Headers(options?.headers);
  if (apiKey) {
    headers.set('X-AUTH-TOKEN', apiKey);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorBody: unknown;
    const contentType = response.headers.get('content-type');

    if (contentType?.includes('application/json')) {
      errorBody = await response.json();
    } else {
      errorBody = await response.text();
    }

    throw new ApiError(
      `HTTP Error ${response.status}: ${response.statusText}`,
      response.status,
      response.statusText,
      errorBody,
    );
  }

  const contentType = response.headers.get('content-type');

  if (contentType?.includes('application/json')) {
    return response.json();
  }

  // For non-JSON responses, return text as T
  return response.text() as T;
}
