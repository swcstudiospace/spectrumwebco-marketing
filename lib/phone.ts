export function auMobile(input: string): string | null {
  let n = input.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  if (/^04\d{8}$/.test(n)) n = `61${n.slice(1)}`;
  if (/^6104\d{8}$/.test(n)) n = `61${n.slice(3)}`;
  return /^614\d{8}$/.test(n) ? n : null;
}
