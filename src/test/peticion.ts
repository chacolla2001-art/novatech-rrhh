export function peticion(url: string, method = "GET", body?: unknown) {
  return new Request(new URL(url, "http://localhost:3000"), {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
