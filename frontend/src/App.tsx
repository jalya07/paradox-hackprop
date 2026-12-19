import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Account, Card, Msg, Proof } from "./lib/data";
import { ask, loadAccounts, nowTime, operatorText, uid } from "./lib/data";
import HomeScreen from "./components/HomeScreen";
import ChatScreen from "./components/ChatScreen";
import TopUpScreen from "./components/TopUpScreen";
import ResultScreen from "./components/ResultScreens";
import { PawPrint } from "./components/PixelArt";

/** Faint pixel plus-signs and a paw drifting behind the screens */
function AmbientPixels() {
  const Plus = ({
    className,
    delay,
  }: {
    className: string;
    delay: string;
  }) => (
    <svg
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`anim-drift absolute text-accent opacity-[0.08] ${className}`}
      style={{ animationDelay: delay }}
    >
      <g fill="currentColor">
        <rect x="2" y="0" width="1" height="5" />
        <rect x="0" y="2" width="5" height="1" />
      </g>
    </svg>
  );
  return (
    <>
      <Plus className="left-[5%] top-[14%] h-9 w-9" delay="0s" />
      <Plus className="right-[7%] top-[38%] h-14 w-14" delay="2.5s" />
      <PawPrint
        size={34}
        fill="currentColor"
        className="anim-drift absolute bottom-[18%] left-[9%] text-accent opacity-[0.08]"
      />
    </>
  );
}

const hello = (): Msg => ({
  id: uid(), role: "assistant", time: nowTime(),
  text: "Salam! Mən Doxie. İnternet paketi seçməyə, hesabınızı yoxlamağa və balansdan niyə pul tutulduğunu tapmağa kömək edirəm.",
});

export default function App() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === "dark" ? "dark" as const : "light" as const);
  const [view, setView] = useState<"home" | "chat" | "topup">("home");
  const [backTo, setBackTo] = useState<"home" | "chat">("home");
  const [accounts, setAccounts] = useState<Record<string, Account> | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [proof, setProof] = useState<Proof | null>(null);
  const [fixture, setFixture] = useState("split");
  const [messages, setMessages] = useState<Msg[]>(() => [hello()]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{ card: Card; closing: boolean } | null>(null);
  const session = useRef<string | null>(null);
  const busy = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    loadAccounts().then((a) => { setAccounts(a); setAccount(a.split); });
  }, []);

  useEffect(() => {                       // показываем новый ответ с его начала
    const last = messages[messages.length - 1];
    if (typing) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    else if (messages.length > 1) document.getElementById(last.id)?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [messages, typing, view]);

  const closeResult = () => {
    setResult((r) => r && { ...r, closing: true });
    setTimeout(() => setResult(null), 200);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeResult(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("doxie-theme", next); } catch { /* private mode */ }
    setTheme(next);
  };

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy.current) return;
    busy.current = true;
    setInput("");
    setTyping(true);
    const user: Msg = { id: uid(), role: "user", text, time: nowTime() };
    setMessages((prev) => [...prev, user]);
    try {
      const d = await ask(text, session.current, fixture);
      session.current = d.session_id;
      // карточка уже показывает список, в тексте его не повторяем
      const shown = d.card?.type === "charges" ? d.reply.split("\n").filter((l) => !l.startsWith("•")).join("\n") : d.reply;
      const type = d.card?.type;
      const old = type === "success" ? "accepted" : type === "denied" ? "declined" : "expired";
      const stillOpen = !d.card && d.offer_open;      // вопрос о предложении его не отменяет
      setMessages((prev) => [
        ...prev.map((m) => m.offerState === "pending" && !stillOpen ? { ...m, offerState: old as Msg["offerState"] } : m),
        { id: uid(), role: "assistant", text: shown, time: nowTime(), sources: d.sources, card: d.card,
          offerState: type === "offer" ? "pending" : undefined },
      ]);
      if (d.account) setAccount(d.account);
      setProof(d.proof);
      if (d.card && (type === "success" || (d.card.type === "denied" && d.card.need_q)))
        setTimeout(() => setResult({ card: d.card!, closing: false }), 900);
    } catch (e) {
      const limit = e instanceof Error && e.message === "limit";
      setMessages((prev) => [
        ...prev.map((m) => m.offerState === "pending" ? { ...m, offerState: "expired" as const } : m),
        { id: uid(), role: "assistant", time: nowTime(),
          text: limit ? "Çox sayda mesaj göndərildi. Bir dəqiqə sonra yenidən yazın." : "Bağlantı kəsildi. Alış təsdiqləmisinizsə, əvvəlcə balansınızı soruşun, sonra yenidən cəhd edin." },
      ]);
    }
    setTyping(false);
    busy.current = false;
  };

  const reset = (name = fixture) => {
    if (busy.current || !accounts) return;
    session.current = null;
    setProof(null);
    setFixture(name);
    setAccount(accounts[name]);
    setMessages([hello()]);
    setResult(null);
  };

  const prepareOperator = () => {
    if (!account) return;
    setMessages((prev) => [...prev, { id: uid(), role: "assistant", time: nowTime(),
      text: "Mesaj hazırdır. Onlayn dəstəyin söhbət pəncərəsində “Operator” yazın və bu mətni göndərin.",
      card: { type: "charges", items: [], operator: operatorText(prev, account) } }]);
  };
  const openTopUp = () => {
    if (view !== "topup") setBackTo(view);
    setView("topup");
  };

  if (!account) return null;
  const common = { account, theme, fixture, onFixture: (v: string) => reset(v), onToggleTheme: toggleTheme, onTopUp: openTopUp };
  return (
    <div className="relative h-dvh overflow-hidden bg-page text-ink">
      <AmbientPixels />
      <div key={view} className="screen-in absolute inset-0 z-10"
        style={{ "--from-x": view === "home" ? "-36px" : "36px" } as CSSProperties}>
        {view === "topup" ? (
          <TopUpScreen theme={theme} onToggleTheme={toggleTheme} onBack={() => setView(backTo)} />
        ) : view === "home" ? (
          <HomeScreen {...common} onOpenChat={() => setView("chat")} onQuickAction={(t) => { setView("chat"); send(t); }} />
        ) : (
          <ChatScreen {...common} proof={proof} messages={messages} typing={typing} input={input} onInputChange={setInput}
            onSend={send} onReset={() => reset()} onOperator={prepareOperator} onBack={() => setView("home")} scrollRef={scrollRef} />
        )}
      </div>
      {result && <ResultScreen card={result.card} account={account} closing={result.closing} onClose={closeResult}
        onHome={() => { closeResult(); setView("home"); }} onTopUp={() => { closeResult(); openTopUp(); }} />}
    </div>
  );
}
