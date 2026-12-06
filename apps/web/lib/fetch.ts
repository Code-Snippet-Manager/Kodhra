export const baseUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/`;

type FetchDataOptions = {
  url: string;
  body?: BodyInit | object;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  setLoading?: (loading: boolean) => void;
  signal?: AbortSignal;
  cache?: RequestCache;
  headers?: HeadersInit;
  responseType?: "json" | "blob";
};

type FetchDataResult = {
  data: unknown;
  status: "success";
  message: string;
};

export const fetchData = async ({
  url,
  body,
  method,
  setLoading,
  signal,
  cache,
  headers: requestHeaders,
  responseType = "json",
}: FetchDataOptions): Promise<FetchDataResult> => {
  setLoading?.(true);
  try {
    const urlIsAbsolute = /^https?:\/\//i.test(url);
    const requestUrl = urlIsAbsolute
      ? url
      : url.startsWith("/")
        ? url
        : `${baseUrl}${url}`;
    const headers = new Headers(requestHeaders);
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const isBinaryBody =
      typeof body === "string" ||
      (typeof Blob !== "undefined" && body instanceof Blob) ||
      (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) ||
      (typeof ArrayBuffer !== "undefined" && body instanceof ArrayBuffer);
    const requestBody =
      body === undefined
        ? undefined
        : isFormData || isBinaryBody
          ? (body as BodyInit)
          : JSON.stringify(body);

    if (body !== undefined && !isFormData && !isBinaryBody && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(requestUrl, {
      headers,
      credentials: "include",
      method: method ?? (body === undefined ? "GET" : "POST"),
      body: requestBody,
      signal,
      cache,
    });

    if (!response.ok) {
      let message = "Failed to fetch data";
      if (responseType === "json") {
        const errorPayload = (await response.json().catch(() => null)) as
          | { message?: string }
          | null;
        message = errorPayload?.message || message;
      }
      throw new Error(message);
    }

    if (responseType === "blob") {
      return { data: await response.blob(), status: "success", message: "" };
    }

    const payload = (await response.json()) as {
      data?: unknown;
      status?: string;
      message?: string;
    };
    if (payload.status && payload.status !== "success") {
      throw new Error(payload.message || "Failed to fetch data");
    }

    return {
      data: payload.data ?? payload,
      status: "success",
      message: payload.message ?? "",
    };
  } finally {
    setLoading?.(false);
  }
};
