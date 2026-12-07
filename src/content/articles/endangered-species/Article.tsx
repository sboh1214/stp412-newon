import { Fragment } from "react";
import { Prose } from "@/components/article/Prose";
import { Poll } from "@/components/poll/Poll";
import { body, pullQuotes } from "./body";
import { restorePoll } from "./polls";
import styles from "./column.module.css";

/** 오피니언 칼럼. 명조 본문 사이에 큰 인용(본문 문장 그대로)을 두고, 끝에 독자 투표로 여론을 묻는다. */
export default function Article() {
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
        <Poll poll={restorePoll} />
      </div>
    </>
  );
}
