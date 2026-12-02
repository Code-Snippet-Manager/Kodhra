export const baseUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/`;
export const fetchData = async ({
  url,
  body,
  method,
}: {
  url: string;
  body?: object;
  method?: "GET" | "POST" | "PUT" | "DELETE";
}): Promise<{ data: unknown; status: "success" | "error"; message: string }> => {
  const response = await fetch(`${baseUrl}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    ...(method && { method }),
    ...((body as object) && { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    throw new Error("Failed to fetch data");
  }
  const { data, status, message } = await response.json();
  if (status !== "success") {
    console.error(data);
    throw new Error(message);
  }
  return { data, status, message };
};
