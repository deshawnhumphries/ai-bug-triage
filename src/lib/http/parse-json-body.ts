import { AppError } from "@/lib/errors/app-error";

export async function parseJsonBody(
  request: Request,
  maxBytes = 64 * 1024,
): Promise<unknown> {
  const contentLength = request.headers.get("content-length");

  if (contentLength && Number(contentLength) > maxBytes) {
    throw new AppError(
      "Request body exceeds the maximum allowed size.",
      413,
      "PAYLOAD_TOO_LARGE",
    );
  }

  if (!request.body) {
    throw new AppError(
      "Request body must contain valid JSON.",
      400,
      "INVALID_JSON",
    );
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel();

        throw new AppError(
          "Request body exceeds the maximum allowed size.",
          413,
          "PAYLOAD_TOO_LARGE",
        );
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(body));
  } catch {
    throw new AppError(
      "Request body must contain valid JSON.",
      400,
      "INVALID_JSON",
    );
  }
}
