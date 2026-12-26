export async function requestApi<T = unknown>(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  const data = (await response.json()) as T;
  return { response, data };
}

export async function apiRequest<T = unknown>(
  url: string,
  options: RequestInit | undefined,
  fallbackMessage: string,
): Promise<T> {
  const { response, data } = await requestApi<T>(url, options);
  if (!response.ok) {
    const error = (data as { error?: unknown } | null)?.error;
    throw new Error(typeof error === "string" && error ? error : fallbackMessage);
  }
  return data;
}

export async function uploadAdminFile(file: File, category: string, fallbackMessage: string) {
  const body = new FormData();
  body.append("image", file);
  body.append("category", category);

  const result = await apiRequest<{ url?: string; error?: string }>(
    "/api/admin/uploads",
    { method: "POST", body },
    fallbackMessage,
  );
  if (!result?.url) throw new Error(result?.error || fallbackMessage);
  return result.url;
}
