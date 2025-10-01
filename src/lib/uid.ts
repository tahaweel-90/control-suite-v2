// src/lib/uid.ts
// يولّد معرّفًا قصيرًا مع بادئة اختيارية: uid("sb") => "sb_maa1x2k9-3f7"
export function uid(prefix = ""): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  const ts = Math.floor(performance?.now?.() ?? Date.now()).toString(36);
  const id = `${ts}${rnd}`.slice(0, 10);
  return prefix ? `${prefix}_${id}` : id;
}
