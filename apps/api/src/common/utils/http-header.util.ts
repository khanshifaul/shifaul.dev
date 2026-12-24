import type { NodeRequest } from '@nestjs/platform-node';

/** Returns a single request header value, or undefined when absent. */
export function requestHeader(
  req: NodeRequest,
  name: string,
): string | undefined {
  const value = req.get(name);
  return Array.isArray(value) ? value[0] : value;
}
