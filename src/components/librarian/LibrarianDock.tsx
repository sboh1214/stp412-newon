"use client";

/**
 * AI 뉴스 사서. 모든 페이지 오른쪽 아래에 떠 있는 버튼과 대화 창(편집회의록 I-4).
 *
 * - 정적 사이트이므로 LLM·외부 API 없이 브라우저 안에서 도는 검색형 사서다. 근거는 이 지면의 기사뿐이다.
 * - 두뇌(engine.ts)와 기사 본문 데이터는 창을 처음 열 때 동적 import 로 불러온다(초기 번들에 넣지 않는다).
 * - 입력 수단: 음성(Web Speech API) · 추천 질문 칩 · 글자. 답변 읽어 주기(speechSynthesis)는 기본 꺼짐.
 * - 데스크톱에서는 오른쪽 아래 창, 모바일에서는 화면 아래에서 올라오는 시트로 열린다.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Answer, Card, Chip, FactAnswer, Mode, SearchAnswer } from "./engine";
import styles from "./librarian.module.css";

type Engine = typeof import("./engine");

/* ───────────────────────── 음성 인식(Web Speech API) ───────────────────────── */

interface RecognitionResult {
  isFinal: boolean;
  0: { transcript: string };
}

interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<RecognitionResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}

function speak(text: string) {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ko-KR";
  window.speechSynthesis.speak(utterance);
}

function voiceErrorText(code: string): string {
  switch (code) {
    case "aborted":
      return "";
    case "not-allowed":
    case "service-not-allowed":
      return "마이크를 쓸 수 없어요. 브라우저에서 마이크를 허용하시거나 글자로 물어봐 주세요.";
    case "no-speech":
      return "말씀이 들리지 않았어요. 마이크 버튼을 다시 누르고 말씀해 주세요.";
    case "audio-capture":
      return "마이크를 찾지 못했어요. 글자로 물어봐 주세요.";
    case "network":
      return "음성 인식 서비스에 연결하지 못했어요. 글자로 물어봐 주세요.";
    default:
      return "말씀을 알아듣지 못했어요. 다시 말씀하시거나 글자로 물어봐 주세요.";
  }
}

/* ───────────────────────── 화면 폭(모바일 시트 여부) ───────────────────────── */

const SHEET_QUERY = "(max-width: 640px)";

function subscribeSheet(onChange: () => void) {
  const mq = window.matchMedia(SHEET_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function useIsSheet(): boolean {
  return useSyncExternalStore(
    subscribeSheet,
    () => window.matchMedia(SHEET_QUERY).matches,
    () => false,
  );
}

/* ───────────────────────── 아이콘 ───────────────────────── */

const ICON = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

/** 펼친 책 위에 말풍선 꼬리: 기사를 찾아 주는 사서 */
function BookIcon() {
  return (
    <svg {...ICON}>
      <path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.8v13c3.6-.2 6.2.4 8 1.7 1.8-1.3 4.4-1.9 8-1.7v-13c-3.6-.2-6.2.4-8 1.7Z" />
      <path d="M12 6.5v13" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg {...ICON}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg {...ICON}>
      <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" />
    </svg>
  );
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg {...ICON} width={18} height={18}>
      <path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4H4Z" />
      {on ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg {...ICON}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg {...ICON}>
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

/* ───────────────────────── 답변 그리기 ───────────────────────── */

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 지면 문장 안에서 질문의 낱말·수치를 강조한다. 문장 자체는 한 글자도 바꾸지 않는다. */
function Marked({ text, terms }: { text: string; terms: string[] }) {
  const list = [...new Set(terms.filter((t) => t.trim().length >= 2))].sort((a, b) => b.length - a.length);
  if (list.length === 0) return <>{text}</>;
  // 수치는 더 긴 수의 일부로 잘못 칠하지 않게 한다("14명" 안의 "4명").
  const pattern = list.map((t) => (/^\d/.test(t) ? `(?<![\\d,.])${escapeRegExp(t)}` : escapeRegExp(t))).join("|");
  const parts = text.split(new RegExp(`(${pattern})`, "gi"));
  return <>{parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part))}</>;
}

function CardView({ card, terms, onNavigate }: { card: Card; terms: string[]; onNavigate: () => void }) {
  return (
    <li className={styles.card}>
      <span className={styles.cardLabel}>{card.label}</span>
      <Link href={card.href} className={styles.cardTitle} onClick={onNavigate}>
        {card.title}
      </Link>
      {card.pending ? (
        <p className={styles.pending}>원고 준비 중인 기사예요. 실리기 전의 내용은 말씀드리지 않아요.</p>
      ) : (
        card.excerpts.map((excerpt) => (
          <blockquote key={excerpt} className={styles.excerpt}>
            <Marked text={excerpt} terms={terms} />
          </blockquote>
        ))
      )}
    </li>
  );
}

function SearchView({ answer, onNavigate }: { answer: SearchAnswer; onNavigate: () => void }) {
  return (
    <>
      <p className={styles.lead}>{answer.lead}</p>
      {answer.cards.length > 0 && (
        <>
          <p className={styles.groupTitle}>{answer.cardsTitle}</p>
          <ul className={styles.cards}>
            {answer.cards.map((card) => (
              <CardView key={card.id} card={card} terms={answer.terms} onNavigate={onNavigate} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function FactView({
  answer,
  engine,
  onNavigate,
}: {
  answer: FactAnswer;
  engine: Engine;
  onNavigate: () => void;
}) {
  return (
    <>
      {answer.auto && <p className={styles.autoNote}>주장으로 알아듣고 팩트체크해 드렸어요.</p>}
      <p className={styles.verdictRow}>
        <span className={styles.verdict} data-verdict={answer.verdict}>
          {engine.VERDICT_LABEL[answer.verdict]}
        </span>
        <span className={styles.basisTag}>이 지면 기준</span>
      </p>
      <p className={styles.lead}>{answer.lead}</p>
      {answer.details.length > 0 && (
        <ul className={styles.details}>
          {answer.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
      {answer.evidence.length > 0 && (
        <>
          <p className={styles.groupTitle}>{answer.evidenceTitle}</p>
          <ul className={styles.cards}>
            {answer.evidence.map((ev) => (
              <li key={`${ev.href}|${ev.text}`} className={styles.card}>
                <blockquote className={styles.excerpt}>
                  <Marked text={ev.text} terms={answer.terms} />
                </blockquote>
                <span className={styles.source}>
                  <span className={styles.cardLabel}>출처 · {ev.label}</span>
                  <Link href={ev.href} className={styles.cardTitle} onClick={onNavigate}>
                    {ev.title}
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className={styles.basis}>{engine.BASIS}</p>
    </>
  );
}

/* ───────────────────────── 대화 창 ───────────────────────── */

interface Turn {
  id: number;
  question: string;
  mode: Mode;
  answer: Answer;
}

const MODE_LABEL: Record<Mode, string> = { search: "기사 찾기", fact: "팩트체크" };

function Panel({ open, onClose }: { open: boolean; onClose: (restoreFocus: boolean) => void }) {
  const pathname = usePathname();
  const sheet = useIsSheet();
  const titleId = useId();
  const inputId = useId();

  const [engine, setEngine] = useState<Engine | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [mode, setMode] = useState<Mode>("search");
  const [input, setInput] = useState("");
  const [reading, setReading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  // 이 컴포넌트는 버튼을 누른 뒤에만(브라우저에서만) 생기므로 여기서 지원 여부를 확인해도 된다.
  const [voiceOk] = useState(() => recognitionCtor() !== null);
  const [speechOk] = useState(canSpeak);

  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const lastTurnRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const recognition = useRef<Recognition | null>(null);

  // 두뇌와 기사 본문은 창을 처음 열 때 불러온다.
  useEffect(() => {
    let alive = true;
    import("./engine").then(
      (mod) => {
        if (alive) setEngine(mod);
      },
      () => {
        if (alive) setFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [attempt]);

  const chips: Chip[] = useMemo(() => (engine ? engine.suggest(pathname) : []), [engine, pathname]);

  const stopListening = () => {
    const rec = recognition.current;
    if (!rec) return;
    recognition.current = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    rec.abort();
    setListening(false);
  };

  const close = (restoreFocus: boolean) => {
    stopListening();
    stopSpeaking();
    setVoiceNote("");
    onClose(restoreFocus);
  };

  const submit = (raw: string, askMode: Mode, strict = false) => {
    const question = raw.replace(/\s+/g, " ").trim();
    if (!question || !engine) return;
    const answer = engine.ask(question, askMode, strict);
    const id = nextId.current;
    nextId.current += 1;
    setTurns((prev) => [...prev, { id, question, mode: askMode, answer }]);
    setInput("");
    if (reading) speak(answer.say);
  };

  // 음성 인식 콜백은 나중에 불리므로 그때의 최신 submit·mode 를 쓰게 한다.
  const latest = useRef({ submit, mode });
  useEffect(() => {
    latest.current = { submit, mode };
  });

  const toggleListening = () => {
    if (listening) {
      // 멈추면 그때까지 알아들은 말로 묻는다(onend 에서 처리).
      recognition.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    stopSpeaking();
    const rec = new Ctor();
    rec.lang = "ko-KR";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let heard = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        const result = e.results[i];
        if (result.isFinal) heard += result[0].transcript;
        else interim += result[0].transcript;
      }
      setInput(`${heard}${interim}`.trim());
    };
    rec.onerror = (e) => setVoiceNote(voiceErrorText(e.error));
    rec.onend = () => {
      recognition.current = null;
      setListening(false);
      if (heard.trim()) {
        setVoiceNote("");
        latest.current.submit(heard, latest.current.mode);
      } else {
        setVoiceNote((note) => (note === LISTENING_NOTE ? "" : note));
      }
    };
    try {
      rec.start();
      recognition.current = rec;
      setListening(true);
      setVoiceNote(LISTENING_NOTE);
    } catch {
      setVoiceNote("음성 입력을 시작하지 못했어요. 글자로 물어봐 주세요.");
    }
  };

  const toggleReading = () => {
    if (reading) {
      stopSpeaking();
      setReading(false);
      return;
    }
    setReading(true);
    // 켜는 즉시 가장 최근 답변부터 읽어 준다.
    const last = turns[turns.length - 1];
    if (last) speak(last.answer.say);
  };

  // 열릴 때 입력 칸으로 포커스를 옮긴다.
  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Esc 로 닫는다.
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // 모바일 시트가 열려 있는 동안에는 뒤쪽 지면이 스크롤되지 않게 한다.
  useEffect(() => {
    if (!open || !sheet) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [open, sheet]);

  // 새 답변이 오면 그 질문이 대화 칸 맨 위에 오게 한다(답을 처음부터 읽도록).
  useEffect(() => {
    const log = logRef.current;
    const last = lastTurnRef.current;
    if (log && last) log.scrollTop = last.offsetTop - 12;
  }, [turns.length]);

  // 떠날 때 마이크와 읽어 주기를 멈춘다.
  useEffect(
    () => () => {
      recognition.current?.abort();
      stopSpeaking();
    },
    [],
  );

  // 시트(모달)일 때는 Tab 포커스가 창 밖으로 나가지 않게 한다.
  const trapFocus = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !sheet) return;
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!nodes || nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const navigate = () => close(false);

  return (
    <>
      <div className={styles.backdrop} hidden={!open} onClick={() => close(true)} aria-hidden="true" />
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal={sheet}
        aria-labelledby={titleId}
        hidden={!open}
        onKeyDown={trapFocus}
      >
        <header className={styles.head}>
          <span className={styles.headIcon}>
            <BookIcon />
          </span>
          <div className={styles.headText}>
            <h2 id={titleId} className={styles.title}>
              AI 뉴스 사서
            </h2>
            <p className={styles.sub}>오늘 지면에서 찾아 드릴게요</p>
          </div>
          {speechOk && (
            <button
              type="button"
              className={styles.readBtn}
              aria-pressed={reading}
              onClick={toggleReading}
              title="답변을 소리 내어 읽어 드려요"
            >
              <SpeakerIcon on={reading} />
              <span>읽어 주기 {reading ? "켜짐" : "꺼짐"}</span>
            </button>
          )}
          <button type="button" className={styles.iconBtn} onClick={() => close(true)} aria-label="사서 창 닫기">
            <CloseIcon />
          </button>
        </header>

        <div ref={logRef} className={styles.log} role="log" aria-live="polite" aria-label="사서와 나눈 대화">
          <div className={styles.answer}>
            <p className={styles.lead}>
              안녕하세요, NEW:ON의 뉴스 사서예요. 궁금한 것을 물어보시면 오늘 지면에서 맞는 기사를 찾아 드릴게요. 들은
              이야기가 지면과 맞는지 알고 싶으시면 ‘팩트체크’를 고르고 주장을 말씀해 주세요.
            </p>
            {voiceOk ? (
              <p className={styles.hint}>마이크 버튼을 누르면 말로 물어보실 수 있어요.</p>
            ) : (
              <p className={styles.hint}>이 브라우저는 음성 입력을 지원하지 않아요. 추천 질문을 누르거나 글자로 물어봐 주세요.</p>
            )}
          </div>

          {turns.map((turn, i) => (
            <div key={turn.id} ref={i === turns.length - 1 ? lastTurnRef : undefined} className={styles.turn}>
              <div className={styles.question}>
                <span className={styles.questionMode}>{MODE_LABEL[turn.mode]}</span>
                <p>{turn.question}</p>
              </div>
              <div className={styles.answer}>
                {engine &&
                  (turn.answer.kind === "search" ? (
                    <SearchView answer={turn.answer} onNavigate={navigate} />
                  ) : (
                    <FactView answer={turn.answer} engine={engine} onNavigate={navigate} />
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.foot}>
          {failed ? (
            <p className={styles.status} role="alert">
              지면을 불러오지 못했어요.{" "}
              <button
                type="button"
                className={styles.retry}
                onClick={() => {
                  setFailed(false);
                  setAttempt((n) => n + 1);
                }}
              >
                다시 불러오기
              </button>
            </p>
          ) : !engine ? (
            <p className={styles.status} role="status">
              지면을 펼치고 있어요…
            </p>
          ) : (
            <div className={styles.chipsWrap}>
              <p className={styles.chipsTitle} id={`${titleId}-chips`}>
                이렇게 물어보세요
              </p>
              <ul className={styles.chips} data-compact={turns.length > 0} aria-labelledby={`${titleId}-chips`}>
                {chips.map((chip) => (
                  <li key={`${chip.mode}|${chip.query}`}>
                    <button
                      type="button"
                      className={styles.chip}
                      onClick={() => {
                        setMode(chip.mode);
                        submit(chip.query, chip.mode, true);
                      }}
                    >
                      {chip.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.modes} role="group" aria-label="무엇을 도와드릴까요">
            {(["search", "fact"] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={styles.mode}
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m);
                  inputRef.current?.focus({ preventScroll: true });
                }}
              >
                {MODE_LABEL[m]}
              </button>
            ))}
          </div>

          <form
            className={styles.composer}
            onSubmit={(e) => {
              e.preventDefault();
              submit(input, mode);
            }}
          >
            {voiceOk && (
              <button
                type="button"
                className={styles.micBtn}
                aria-pressed={listening}
                aria-label={listening ? "듣는 중이에요. 누르면 멈춰요" : "음성으로 묻기"}
                title={listening ? "누르면 멈춰요" : "음성으로 묻기"}
                onClick={toggleListening}
                disabled={!engine}
              >
                {listening ? <StopIcon /> : <MicIcon />}
              </button>
            )}
            <label htmlFor={inputId} className="sr-only">
              {mode === "search" ? "사서에게 물어볼 말" : "지면과 견주어 볼 주장"}
            </label>
            <input
              id={inputId}
              ref={inputRef}
              className={styles.input}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === "search" ? "궁금한 것을 물어보세요" : "예: 유령 국민은 14만 명이다"}
              autoComplete="off"
              enterKeyHint="send"
              maxLength={200}
            />
            <button
              type="submit"
              className={styles.sendBtn}
              aria-label={mode === "search" ? "찾아 달라고 하기" : "팩트체크 맡기기"}
              disabled={!engine || input.trim() === ""}
            >
              <SendIcon />
            </button>
          </form>
          <p className={styles.voiceNote} role="status">
            {voiceNote}
          </p>
          <p className={styles.disclaimer}>NEW:ON 지면에 실린 기사만을 근거로 답합니다. 수업용 시연입니다.</p>
        </div>
      </div>
    </>
  );
}

const LISTENING_NOTE = "듣고 있어요. 말씀해 주세요.";

/* ───────────────────────── 떠 있는 버튼 ───────────────────────── */

/** 버튼이 차지하는 띠: 아래 여백 + 버튼 높이 */
const LAUNCHER_BOTTOM = 20;
const LAUNCHER_HEIGHT = 48;
const GAP = 12;

export function LibrarianDock() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  // 푸터의 '가상 신문 안내'가 버튼 자리를 지나갈 때는 버튼을 안내문 위로 올려 가리지 않게 한다.
  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const note = document.querySelector<HTMLElement>("[data-disclaimer]");
      let lift = 0;
      if (note) {
        const rect = note.getBoundingClientRect();
        const vh = window.innerHeight;
        const bandTop = vh - LAUNCHER_BOTTOM - LAUNCHER_HEIGHT - GAP;
        const bandBottom = vh - LAUNCHER_BOTTOM + GAP;
        if (rect.top < bandBottom && rect.bottom > bandTop) {
          lift = Math.min(vh - rect.top + GAP - LAUNCHER_BOTTOM, vh - LAUNCHER_BOTTOM - LAUNCHER_HEIGHT - 80);
        }
      }
      dock.style.setProperty("--lift", `${Math.max(0, Math.round(lift))}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(document.body);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [pathname]);

  // 닫은 뒤에는 포커스를 버튼으로 돌려준다(링크를 눌러 이동할 때는 돌려주지 않는다).
  useEffect(() => {
    if (!open && restoreFocus.current) {
      restoreFocus.current = false;
      launcherRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  return (
    <div ref={dockRef} className={styles.dock}>
      <button
        ref={launcherRef}
        type="button"
        className={styles.launcher}
        hidden={open}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setEverOpened(true);
          setOpen(true);
        }}
      >
        <BookIcon />
        <span>AI 뉴스 사서</span>
      </button>
      {everOpened && (
        <Panel
          open={open}
          onClose={(restore) => {
            restoreFocus.current = restore;
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}
