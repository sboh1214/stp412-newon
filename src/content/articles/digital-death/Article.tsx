import { Prose } from "@/components/article/Prose";
import { body } from "./body";

/** 오피니언은 명조 본문. 참고 자료 표는 고딕으로 따로 그린다. */
export default function Article() {
  return (
    <>
      <Prose blocks={body.blocks} serif />
      <div style={{ marginTop: 48 }}>
        <Prose blocks={body.tail ?? []} />
      </div>
    </>
  );
}
