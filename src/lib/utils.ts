export function fmtVnd(n: number): string {
  return n.toLocaleString("vi-VN") + "đ";
}
export function todayStr(offsetDays = 0): string {
  const d = new Date(); d.setDate(d.getDate() + offsetDays);
  return toDateStr(d);
}
export function toDateStr(d: Date): string {
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function fmtDate(s: string): string {
  const [y, m, d] = s.split("-"); return `${d}/${m}/${y}`;
}
const WEEKDAY = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
export function weekdayLabel(s: string): string {
  return WEEKDAY[new Date(s + "T00:00:00").getDay()];
}
export function genCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let c = ""; for (let i = 0; i < 6; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return "PAW-" + c;
}
export function uid(prefix: string): string {
  return prefix + "-" + Math.random().toString(36).slice(2, 9);
}
export function maskPhone(phone: string): string {
  if (phone.length < 7) return "***";
  return phone.slice(0, 3) + "****" + phone.slice(-3);
}
/** Sinh các slot giờ theo giờ làm việc + nghỉ trưa. */
export function genSlots(open: string, close: string, lunchStart: string, lunchEnd: string, slotMin: number): string[] {
  const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const toStr = (x: number) => `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
  const out: string[] = [];
  for (let t = toMin(open); t + slotMin <= toMin(close); t += slotMin) {
    if (t >= toMin(lunchStart) && t < toMin(lunchEnd)) continue;
    if (t + slotMin > toMin(lunchStart) && t < toMin(lunchStart)) continue;
    out.push(toStr(t));
  }
  return out;
}
export function isPastSlot(date: string, time: string): boolean {
  return new Date(`${date}T${time}:00`).getTime() <= Date.now();
}
