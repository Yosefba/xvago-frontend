export function unwrapApiData<T>(payload: unknown): T {
  if (!payload || typeof payload !== "object") {
    throw new Error("Expected JSON object response");
  }

  if (!("data" in payload)) {
    throw new Error("Expected API response envelope with data field");
  }

  return (payload as { data: T }).data;
}
