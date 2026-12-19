import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ThemeToggle } from "./Brand";
import { PixelCoinSingle, PixelPiggy } from "./PixelArt";
import { IconArrowLeft } from "./icons";

const PRESETS = [5, 10, 25, 50];

/** Срок активности линии по сумме: разделы PAY-01 и PAY-02 */
function activeDays(a: number): number | null {
  if (a < 2) return 1;
  if (a < 3) return 2;
  if (a < 5) return 3;
  if (a < 10) return 5;
  if (a < 20) return 10;
  if (a < 25) return null;                // в базе знаний срока нет
  return a < 50 ? 25 : 50;
}
const show = (a: number) => (Number.isInteger(a) ? String(a) : a.toFixed(2).replace(".", ","));

/* Piggy is rendered at a fixed width so the coin can aim at the slot:
   slot center x = W * 10.5/20, slot top y = H * 3/15 */
const PIGGY_W = 148;
const PIGGY_H = Math.round(PIGGY_W * (15 / 20));
const COIN_SIZE = 26;
const COIN_LEFT = Math.round(PIGGY_W * (10.5 / 20) - COIN_SIZE / 2);
const COIN_TOP = Math.round(PIGGY_H * (3 / 15) - COIN_SIZE / 2);

export default function TopUpScreen({
  theme,
  onToggleTheme,
  onBack,
}: {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onBack: () => void;
}) {
  const [custom, setCustom] = useState("");
  const [drop, setDrop] = useState<{ amount: number; key: number } | null>(null);
  const [landed, setLanded] = useState<{ amount: number; key: number } | null>(null);
  const landTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(landTimer.current), []);

  const startDrop = (amount: number) => {
    const rounded = Math.round(amount * 100) / 100;
    if (!isFinite(rounded) || rounded < 1 || rounded > 100) return;
    const key = Date.now();
    setDrop({ amount: rounded, key });
    setLanded(null);
    window.clearTimeout(landTimer.current);
    landTimer.current = window.setTimeout(() => {
      setLanded({ amount: rounded, key });
    }, 440);
  };

  const parsed = parseFloat(custom.replace(",", "."));
  const customValid = isFinite(parsed) && parsed >= 1 && parsed <= 100;

  const submitCustom = (e: FormEvent) => {
    e.preventDefault();
    if (!customValid) return;
    startDrop(parsed);
    setCustom("");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-line bg-surface px-3 py-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Geri qayıt"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-all hover:bg-page active:scale-95"
        >
          <IconArrowLeft size={15} />
        </button>
        <span className="text-[15.5px] font-bold">Yükləməni hesabla</span>
        <div className="ml-auto">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[480px] px-4 pb-10">
          {/* Piggy bank + coin drop stage */}
          <div className="flex justify-center pt-[84px]">
            <div className="relative inline-block" key={drop?.key ?? "idle"}>
              <div className={drop ? "piggy-bounce" : undefined}>
                <PixelPiggy width={PIGGY_W} />
              </div>
              {drop && (
                <div
                  className="anim-coin-drop absolute"
                  style={{ left: COIN_LEFT, top: COIN_TOP }}
                >
                  <PixelCoinSingle size={COIN_SIZE} />
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 text-center">
            <h1 className="text-[20px] font-extrabold tracking-tight">
              Nə qədər yükləyim?
            </h1>
            <p className="mx-auto mt-1.5 max-w-[320px] text-[14px] leading-relaxed text-ink-soft">
              Məbləği seçin, xəttin neçə gün aktiv qalacağını göstərim.
            </p>
          </div>

          <div className="mt-3 flex min-h-[64px] items-center justify-center" aria-live="polite">
            {landed && (
              <p key={landed.key} className="msg-in rounded-xl border border-ok-line bg-ok-bg px-4 py-2.5 text-center text-[14.5px] font-semibold leading-relaxed text-ok">
                {activeDays(landed.amount) === null
                  ? `${show(landed.amount)} ₼ üçün müddət bilik bazasında yoxdur. Dəstəkdən dəqiqləşdirin.`
                  : `${show(landed.amount)} ₼ yükləsəniz, kartın müddəti ${activeDays(landed.amount)} gündür.`}
              </p>
            )}
          </div>

          {/* Presets */}
          <div className="mt-1 grid grid-cols-4 gap-2">
            {PRESETS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => startDrop(v)}
                className="h-11 rounded-xl border border-line bg-surface text-[15px] font-bold tabular-nums transition-all hover:border-accent hover:bg-chip hover:text-accent active:scale-95"
              >
                {v} ₼
              </button>
            ))}
          </div>

          {/* Custom amount */}
          <form onSubmit={submitCustom} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              inputMode="decimal"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Məbləğ daxil edin (₼)"
              aria-label="Məbləğ"
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-field px-3.5 text-[16px] tabular-nums text-ink transition-colors placeholder:text-ink-soft/70 focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            <button
              type="submit"
              disabled={!customValid}
              className="h-11 shrink-0 rounded-xl bg-brand px-5 text-[14.5px] font-bold text-white transition-all hover:bg-brand-dark active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Hesabla
            </button>
          </form>
          <p className="mt-2 text-center text-[13px] text-ink-soft">
            1 ₼-dən 100 ₼-dək. Mənbə: PAY-01, PAY-02
          </p>

          <div className="mt-4 rounded-xl border border-line bg-surface px-4 py-3 text-[14.5px] leading-relaxed">
            <b>Balansı necə artırmaq olar?</b>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-ink-soft">
              <li>Kartla: 1001-ə zəng edin və ya *101* sonra 13 rəqəmli kod və # yığın (PAY-04)</li>
              <li>Onlayn və ya köşkdə: ən azı 1 ₼, 30 dəqiqəyə balansda görünür (PAY-03)</li>
            </ul>
            <p className="mt-2 text-[13.5px] text-ink-soft">Bu çatda ödəniş edilmir və kart məlumatı istənilmir.</p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="mt-5 h-11 w-full rounded-xl border border-line-strong bg-surface text-[14.5px] font-bold text-ink transition-colors hover:bg-page"
          >
            Geri qayıt
          </button>
        </div>
      </div>
    </div>
  );
}
