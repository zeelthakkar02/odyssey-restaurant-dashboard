// Custom fetch client mutator used by Orval-generated hooks

declare const process: any;

export const customInstance = async <T>(
  url: string,
  options: RequestInit
): Promise<T> => {
  // Resolve host: read Expo public variable, fallback to localhost:8787
  const baseUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8787";
  
  const targetUrl = `${baseUrl}${url}`;
  
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(targetUrl, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errorMessage = `HTTP Error ${res.status}: ${res.statusText}`;
    try {
      const errorData = await res.json();
      if (errorData && (errorData as any).error) {
        errorMessage = (errorData as any).error;
      }
    } catch (e) {
      try {
        const text = await res.text();
        if (text) errorMessage = text;
      } catch (err) {
        // Ignore parsing errors for empty text
      }
    }
    throw new Error(errorMessage);
  }

  // Handle empty or text responses
  const bodyText = [204, 205, 304].includes(res.status) ? "" : await res.text();
  if (!bodyText) {
    return {} as T;
  }

  try {
    return JSON.parse(bodyText) as T;
  } catch (e) {
    return bodyText as unknown as T;
  }
};
