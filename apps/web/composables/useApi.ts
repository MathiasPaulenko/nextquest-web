export interface ApiError {
  code: string;
  params?: Record<string, unknown>;
  httpStatus: number;
  path: string;
  timestamp: string;
}

export function useApi() {
  const config = useRuntimeConfig();
  const baseUrl = config.public.apiBaseUrl as string;

  async function fetchApi<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${baseUrl}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = data as ApiError;
      throw new Error(error.code || `HTTP ${response.status}`);
    }

    return data as T;
  }

  return { fetchApi };
}
