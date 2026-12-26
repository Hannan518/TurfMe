export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
      credentials: "same-origin",
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("We couldn’t connect. Please try again shortly.", 0);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new ApiError(
      data.message || "Something went wrong. Please try again.",
      response.status,
    );
  return data;
}

export const sendEnquiry = (data) =>
  request("/enquiries", { method: "POST", body: JSON.stringify(data) });
export const sendApplication = (data) =>
  request("/owner-applications", {
    method: "POST",
    body: JSON.stringify(data),
  });
