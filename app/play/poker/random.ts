export function randomInt(max: number) {
  const buf = new Uint32Array(1);
  const bound = Math.floor(2 ** 32 / max) * max;
  do globalThis.crypto.getRandomValues(buf);
  while (buf[0] >= bound);
  return buf[0] % max;
}
