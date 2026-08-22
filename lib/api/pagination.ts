// The backend's Swagger decorators for `page`/`limit` don't declare a type,
// so openapi-typescript generates them as an empty `Object` (Record<string,
// never>) instead of `number`. This cast is required to actually pass real
// numbers - it doesn't change what's sent over HTTP. `extra` is for any
// other, correctly-typed query params (e.g. stock-movements' `type` filter).
export function paginationQuery<T extends Record<string, unknown>>(
  page: number,
  limit: number,
  extra?: T,
) {
  return { page, limit, ...extra } as never;
}
