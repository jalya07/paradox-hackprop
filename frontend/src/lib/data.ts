/** Типы и запросы к нашему серверу. Здесь нет выдуманных данных: всё приходит с backend. */
export interface Source { id: string; title: string; text: string }
export interface Pack { pack_id: string; used_pct: number; auto_renew: boolean }
export interface Account {
  tariff: string; line_status: string; roaming_active: boolean;
  mobile_q: number; wallet_q: number; packs: Pack[];
}
export interface ChargeItem {
  name: string; price_q: number; period: string; how: string; yours: boolean;
  stop: string | { to: string; text: string } | null;
}
export type Card =
  | { type: "offer"; gb: number; days: number; price_q: number; mobile_q: number; wallet_q: number }
  | { type: "success"; gb: number; days: number; mobile_q: number; wallet_q: number }
  | { type: "denied"; need_q?: number; pack?: string }
  | { type: "packs"; items: { pack_id: string; gb: number; days: number; price_q: number; reason: string | null; missing_q: number }[] }
  | { type: "charges"; items: ChargeItem[]; operator: string };
export type OfferState = "pending" | "accepted" | "declined" | "expired";
export interface Msg {
  id: string; role: "user" | "assistant"; text: string; time: string;
  sources?: Source[]; card?: Card | null; offerState?: OfferState;
}
export interface Reply { session_id: string; reply: string; card: Card | null; sources: Source[]; account: Account | null; offer_open: boolean }

export const QUICK_REPLIES = [
  "Balansım nə qədərdir?",
  "28 günlük 3 GB paketi al",
  "İnternet paketlərini müqayisə et",
  "Hər gün 35 qəpik silinir, niyə?",
  "Xaricdə şəbəkə yoxdur",
];
export const FIXTURES: Record<string, string> = {
  split: "6 ₼ balans, 5 ₼ pulqabı", standard: "15 ₼ balans", exact: "4 ₼ balans", wallet: "Yalnız pulqabı",
  low: "Vəsait azdır", blocked: "Bağlı xətt", weekly: "Həftəlik paket var", offline: "Rominq söndürülüb",
  used94: "6 GB, 94% istifadə", used95: "6 GB, 95% istifadə", reject_once: "Alış rədd edilir", lost_once: "Cavab itir",
};
export const TARIFFS: Record<string, string> = {
  "DM-02": "DigiMax Həftəlik", "DM-03": "DigiMax 3 GB", "DM-04": "DigiMax 5 GB", "DM-05": "DigiMax 10 GB",
};
export const PACKS: Record<string, string> = { "NET-09": "2 GB, 7 gün", "NET-01": "3 GB, 28 gün", "NET-02": "6 GB, 28 gün" };

let seq = 0;
export const uid = () => `m${++seq}`;
export const nowTime = () => new Date().toTimeString().slice(0, 5);
export const money = (q: number) => (q / 100).toFixed(2).replace(".", ",").replace(",00", "") + " ₼";

export const loadAccounts = (): Promise<Record<string, Account>> => fetch("/ui/accounts").then((r) => r.json());

export async function ask(message: string, session_id: string | null, fixture: string): Promise<Reply> {
  const r = await fetch("/ui/message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, session_id, fixture }),
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
