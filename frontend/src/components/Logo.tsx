/** Логотип Дениз: такса, а между ушами знак маната ₼ */
export default function Logo({ size = 24, stroke = 50 }: { size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="270 140 740 740" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"><path d="M528 310 510 292Q478 260 438 279L345 326Q312 345 325 382C341 425 352 450 355 475Q358 494 374 492C410 488 445 420 455 348"/><path d="M752 310 770 292Q802 260 842 279L935 326Q968 345 955 382C939 425 928 450 925 475Q922 494 906 492C870 488 835 420 825 348"/><path d="M445 649A97.5 97.5 0 0 0 640 660 97.5 97.5 0 0 0 835 649"/><path strokeLinecap="butt" d="M499 575V556A141 141 0 0 1 781 556V575M640 357V528"/></g><path fill="currentColor" d="M569 602C569 574 610 569 640 569S711 574 711 602C711 625 685 652 657 668H623C595 652 569 625 569 602Z"/>
    </svg>
  );
}
