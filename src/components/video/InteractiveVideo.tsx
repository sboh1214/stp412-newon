"use client";

import Link from "next/link";
import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { MOMENTS, NARRATION, VIEWS, answerFor, qaOf, type ViewId } from "./data";
import { SceneStage, type StageHandle } from "./SceneStage";
import s from "./InteractiveVideo.module.css";

/**
 * 시청자 개입형 영상 플레이어.
 *
 * 편집회의에서 '숏폼'을 폐기하고 정한 형식이다. 영상의 길이가 아니라 구성 요소와 시청 방식이 달라진다고 보고,
 * ① 시청자가 직접 시점을 바꿔 원하는 장면을 살피고 ② AI 리포터와 질의응답한다.
 * 시점은 단추로도 바꾸지만, 장면 자체를 만져서도 바꾼다(SceneStage.tsx, camera.ts): 끌면 시점이 옮겨지고,
 * 확대하면 궤도 → 도심 도로 → 집 안으로 들어가며, 장면 속 대상을 누르면 설명이 뜬다.
 * 그래서 재생 막대(분량)가 없다. 대신 사건의 주요 시각을 고르는 눈금이 있고, 자동 진행은 끝없이 돈다.
 * 실사 영상이 없어 장면은 직접 그린 그래픽이다(Scenes.tsx). 글 자료는 data.ts 에 있다.
 */

/** 자동 진행 때 한 시각에 머무는 시간(밀리초) */
const STEP_MS = 7000;

const GREETING = "보고 계신 장면에 대해 물어보세요. 취재된 내용 안에서 답합니다.";

type Turn = { n: number; q: string; a: string; known: boolean };

/* 음성 인식은 브라우저마다 이름이 달라 필요한 만큼만 형을 적는다. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const subscribeNever = () => () => {};
const canListenNow = () => recognitionCtor() !== null;
const canSpeakNow = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const never = () => false;

function ReporterAvatar() {
  return (
    <svg viewBox="0 0 48 48" className={s.avatar} aria-hidden="true" focusable="false">
      <rect width="48" height="48" className={s.avBg} />
      <line x1="24" y1="6" x2="24" y2="13" className={s.avLine} />
      <circle cx="24" cy="6.5" r="2.6" className={s.avDot} />
      <rect x="10.5" y="12.5" width="27" height="20" rx="8" className={s.avHead} />
      <circle cx="19" cy="22.5" r="2.7" className={s.avEye} />
      <circle cx="29" cy="22.5" r="2.7" className={s.avEye} />
      <path d="M11,48 Q11,37 24,37 Q37,37 37,48 Z" className={s.avHead} />
    </svg>
  );
}

export function InteractiveVideo({ variant }: { variant: "home" | "article" }) {
  const uid = useId();
  const [view, setView] = useState<ViewId>("orbit");
  const [at, setAt] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [log, setLog] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [readAloud, setReadAloud] = useState(false);
  const [listening, setListening] = useState(false);

  const canListen = useSyncExternalStore(subscribeNever, canListenNow, never);
  const canSpeak = useSyncExternalStore(subscribeNever, canSpeakNow, never);

  const logRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<StageHandle>(null);
  const recRef = useRef<Recognition | null>(null);

  const viewDef = VIEWS.find((v) => v.id === view) ?? VIEWS[0];
  const moment = MOMENTS[at];
  const narration = NARRATION[view][moment.id];

  /* 자동 진행: 복구 뒤에는 다시 장애 전으로 돌아가 계속 돈다(정해진 끝이 없다). */
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setAt((i) => (i + 1) % MOMENTS.length), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, at]);

  /* 새 답이 달리면 대화 칸을 맨 아래로 내린다. */
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  /* 자리를 떠날 때 읽어 주기와 음성 인식을 멈춘다. */
  useEffect(() => {
    return () => {
      recRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function speak(text: string) {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ko-KR";
    synth.speak(utter);
  }

  function ask(raw: string, aloud: boolean) {
    const q = raw.trim().slice(0, 80);
    if (!q) return;
    const res = answerFor(q);
    setLog((prev) => [...prev, { n: (prev.at(-1)?.n ?? 0) + 1, q, a: res.text, known: res.known }].slice(-20));
    if (aloud) speak(res.text);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft, readAloud);
    setDraft("");
  }

  function toggleReadAloud(on: boolean) {
    setReadAloud(on);
    if (!on && canSpeak) window.speechSynthesis.cancel();
  }

  function toggleListening() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    const aloud = readAloud;
    rec.lang = "ko-KR";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const heard = event.results[0]?.[0]?.transcript ?? "";
      ask(heard, aloud);
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
    }
  }

  const isHome = variant === "home";

  return (
    <section className={`${s.root} ${isHome ? s.home : s.article}`} aria-labelledby={`${uid}-h`}>
      {isHome ? (
        <div className={s.head}>
          <h2 id={`${uid}-h`}>
            NEW:ON 영상 <span>태양폭풍, 멈춰 선 9시간</span>
          </h2>
          <Link href="/article/solar-storm/">톱기사 읽기 →</Link>
        </div>
      ) : (
        <>
          <div className={s.kicker}>영상</div>
          <h2 id={`${uid}-h`} className={s.title}>
            세 자리에서 다시 보는 12월 17일
          </h2>
        </>
      )}
      <p className={s.desc}>
        {isHome
          ? "보는 영상에서, 들어가 보는 영상으로. 장면을 끌어 시점을 옮기고, 확대해 들어가고, AI 리포터에게 물어보세요."
          : "장면을 끌어 시점을 옮기고 확대해 들어가 보세요. 사건의 시각을 옮길 수 있고, AI 리포터가 질문에 답합니다."}
      </p>

      <div className={s.layout}>
        <div className={s.player}>
          <div className={s.frame}>
            <div className={s.info}>
              <span className={s.when}>
                12월 17일(월) <b>{moment.time}</b>
              </span>
              <span className={s.place}>{viewDef.place}</span>
              <span className={moment.down ? s.statusDown : s.statusOk}>
                <i aria-hidden="true" />
                {moment.status}
              </span>
            </div>

            <SceneStage
              ref={stageRef}
              view={view}
              moment={moment.id}
              label={`${viewDef.place}에서 본 ${moment.time}(${moment.label})의 장면. 그래픽으로 재현했다.`}
              describedBy={`${uid}-guide`}
              onView={setView}
            />

            {/* 지금 어디를 보고 있는지와 조작법 */}
            <div className={s.guide}>
              <ol className={s.crumbs} aria-label="확대 단계">
                {VIEWS.map((v) => (
                  <li key={v.id} aria-current={v.id === view ? "step" : undefined}>
                    {v.name}
                  </li>
                ))}
              </ol>
              <p id={`${uid}-guide`} className={s.hint}>
                끌어서 시점 이동 · 확대해서 들어가기
                <span className="sr-only">
                  . 키보드: 왼쪽·오른쪽 화살표로 시점 이동, 더하기·빼기로 확대·축소, 엔터로 장면 속 대상 설명, Esc로 휠
                  확대 끄기.
                </span>
              </p>
            </div>

            <div className={s.caption}>
              <ReporterAvatar />
              <div className={s.capText}>
                <div className={s.capName}>AI 리포터</div>
                <p aria-live="polite">{narration}</p>
              </div>
            </div>
          </div>

          <p className={s.note}>그래픽으로 재현한 장면입니다(가상). 이 영상에는 정해진 길이가 없습니다.</p>

          <div className={s.controls}>
            <div className={s.ctrl} role="group" aria-labelledby={`${uid}-view`}>
              <div className={s.ctrlHead}>
                <span id={`${uid}-view`} className={s.ctrlLabel}>
                  시점
                </span>
                <span className={s.ctrlHint}>장면을 확대·축소해도 바뀝니다</span>
              </div>
              <div className={s.views}>
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={s.viewBtn}
                    aria-pressed={v.id === view}
                    data-view={v.id}
                    onClick={() => stageRef.current?.goTo(v.id)}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.ctrl} role="group" aria-labelledby={`${uid}-time`}>
              <div className={s.ctrlHead}>
                <span id={`${uid}-time`} className={s.ctrlLabel}>
                  사건 시각
                </span>
                <button
                  type="button"
                  className={s.play}
                  aria-pressed={playing}
                  data-play=""
                  onClick={() => setPlaying((p) => !p)}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    {playing ? <path d="M3.5,2.5 H6.5 V13.5 H3.5 Z M9.5,2.5 H12.5 V13.5 H9.5 Z" /> : <path d="M4,2 L13,8 L4,14 Z" />}
                  </svg>
                  {playing ? "자동 진행 멈춤" : "자동 진행"}
                </button>
              </div>
              <ol className={s.ticks}>
                {MOMENTS.map((m, i) => (
                  <li key={m.id} className={m.down ? s.tickDown : undefined}>
                    <button
                      type="button"
                      className={s.tick}
                      aria-pressed={i === at}
                      data-moment={m.id}
                      onClick={() => setAt(i)}
                    >
                      <span className={s.dot} aria-hidden="true" />
                      <span className={s.tTime}>{m.time}</span>
                      <span className={s.tLabel}>{m.label}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className={s.panel}>
          <div className={s.panelHead}>
            <ReporterAvatar />
            <div>
              <h3>AI 리포터에게 묻기</h3>
              <p>취재된 내용 안에서만 답합니다.</p>
            </div>
          </div>

          <div className={s.log} ref={logRef} role="log" aria-live="polite" aria-label="AI 리포터와의 질의응답" tabIndex={0}>
            <p className={s.msgA}>{GREETING}</p>
            {log.map((t) => (
              <Fragment key={t.n}>
                <p className={s.msgQ}>
                  <span className="sr-only">질문: </span>
                  {t.q}
                </p>
                <p className={t.known ? s.msgA : s.msgNone}>
                  <span className="sr-only">AI 리포터: </span>
                  {t.a}
                </p>
              </Fragment>
            ))}
          </div>

          <div className={s.chips} role="group" aria-label="추천 질문">
            {viewDef.chips.map((id) => (
              <button key={id} type="button" data-chip={id} onClick={() => ask(qaOf(id).q, readAloud)}>
                {qaOf(id).q}
              </button>
            ))}
          </div>

          <form className={s.ask} onSubmit={onSubmit}>
            <label htmlFor={`${uid}-q`} className="sr-only">
              AI 리포터에게 물을 내용
            </label>
            <input
              id={`${uid}-q`}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="궁금한 점을 입력하세요"
              maxLength={80}
              autoComplete="off"
              enterKeyHint="send"
            />
            {canListen ? (
              <button
                type="button"
                className={s.mic}
                aria-pressed={listening}
                aria-label={listening ? "음성으로 묻기 멈춤" : "음성으로 묻기"}
                title={listening ? "듣는 중" : "음성으로 묻기"}
                onClick={toggleListening}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                  <rect x="7" y="2" width="6" height="10" rx="3" />
                  <path d="M4.5,9.5 a5.5,5.5 0 0 0 11,0 M10,15 V18 M7,18 H13" />
                </svg>
              </button>
            ) : null}
            <button type="submit" className={s.send}>
              묻기
            </button>
          </form>

          {canSpeak ? (
            <label className={s.read}>
              <input type="checkbox" checked={readAloud} onChange={(e) => toggleReadAloud(e.target.checked)} />
              답을 소리로 읽어 주기
            </label>
          ) : null}
        </div>
      </div>
    </section>
  );
}
