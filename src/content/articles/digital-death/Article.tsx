import type { ReactNode } from "react";
import { Band } from "@/components/article/Band";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import type { Block } from "@/lib/types";
import { body } from "./body";
import { figureBefore, pullQuotes } from "./column";
import { ReturnFlow, WhereItLives } from "./Figures";
import { returnPoll } from "./polls";
import styles from "./column.module.css";

/** 블록에 글이 있으면 돌려준다(문단·소제목). */
function textOf(b: Block): string {
  return "text" in b && typeof b.text === "string" ? b.text : "";
}

/**
 * 오피니언은 명조 본문. 본문 블록은 순서도 내용도 그대로 두고, 그 사이에
 * 큰 인용 두 개(본문 문장 그대로)와 고딕 삽화 구획 두 개를 끼운다. 칼럼 뒤에 참고 자료 표(고딕), 맨 끝에 독자 투표.
 *   리드 · 데이터베이스 안에서 태어난 아이들 · '지웠다'는 말의 진짜 의미 → [사진 한 장이 사는 곳]
 *   → 돌려받을 절차가 없다 · '유년 기록 반환제'를 제안한다 → [반환제 절차] → 맡아 둔 데이터에는 돌려줄 날이 있다 → 참고 자료 → 투표
 */
export default function Article() {
  const blocks = body.blocks;
  // 블록 번호 → 그 블록 앞에 놓을 것
  const inserts = new Map<number, ReactNode>();

  pullQuotes.forEach((quote) => {
    const at = blocks.findIndex((b) => b.type === "p" && textOf(b).includes(quote));
    if (at > 0) {
      inserts.set(
        at,
        <aside className={styles.pull} aria-hidden="true">
          <p>{quote}</p>
        </aside>,
      );
    }
  });

  const headingAt = (text: string) => blocks.findIndex((b) => b.type === "h2" && textOf(b) === text);

  const whereAt = headingAt(figureBefore.where);
  if (whereAt > 0) {
    inserts.set(
      whereAt,
      <div className={styles.figure}>
        <Band
          id="where"
          kicker="칼럼 삽화 1"
          title="원본을 내린 뒤, 사진 한 장은 어디에 남나"
          description="항목을 눌러 켜고 끄면 사진이 어디에 아직 남아 있는지 볼 수 있습니다. 처음 화면은 원본 게시물만 내린 상태입니다."
          tone="card"
        >
          <WhereItLives />
        </Band>
      </div>,
    );
  }

  const flowAt = headingAt(figureBefore.flow);
  if (flowAt > 0) {
    inserts.set(
      flowAt,
      <div className={styles.figure}>
        <Band
          id="return"
          kicker="칼럼 삽화 2"
          title="‘유년 기록 반환제’는 이렇게 움직인다"
          description="칼럼이 제안한 절차를 순서대로 옮겼습니다. 아래 예시 기록마다 하나씩 골라 보면 삭제 영수증에 무엇이 적히는지 볼 수 있습니다."
          tone="card"
        >
          <ReturnFlow />
        </Band>
      </div>,
    );
  }

  const cuts = [0, ...[...inserts.keys()].sort((a, b) => a - b), blocks.length];

  return (
    <>
      {cuts.slice(0, -1).map((start, i) => (
        <div key={start}>
          {inserts.get(start) ?? null}
          <Prose blocks={blocks.slice(start, cuts[i + 1])} serif />
        </div>
      ))}
      <div className={styles.tail}>
        <Prose blocks={body.tail ?? []} />
      </div>
      <div className={styles.poll}>
        <Poll poll={returnPoll} />
      </div>
    </>
  );
}
