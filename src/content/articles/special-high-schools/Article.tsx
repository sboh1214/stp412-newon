import { Fragment } from "react";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body, pullQuotes } from "./body";
import { highSchoolPoll } from "./polls";
import styles from "./column.module.css";

/**
 * 오피니언 칼럼. 편집회의는 사건 요약과 정보 전달을 AI가 대신하는 2040년에 독자가 신문에서 찾는 것은
 * 사람의 해석과 여론이라고 보고 오피니언을 맨 앞 섹션에 두었다(편집회의록 I-1).
 * 그래서 그래프 없이 명조 본문으로 읽히게 하고, 끝에 독자 투표로 여론을 묻는다.
 */
export default function Article() {
  // 큰 인용이 들어갈 자리에서 본문을 나눠 그린다. 본문 문장은 그대로 남는다.
  const cuts = [0, ...pullQuotes.map((q) => q.before), body.blocks.length];
  return (
    <>
      {cuts.slice(0, -1).map((start, i) => (
        <Fragment key={start}>
          {i > 0 ? (
            <aside className={styles.pull} aria-hidden="true">
              <p>{pullQuotes[i - 1].text}</p>
            </aside>
          ) : null}
          <Prose blocks={body.blocks.slice(start, cuts[i + 1])} serif />
        </Fragment>
      ))}
      <div className={styles.poll}>
        <Poll poll={highSchoolPoll} />
      </div>
    </>
  );
}
