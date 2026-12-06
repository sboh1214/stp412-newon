import { Prose } from "@/components/article/Prose";
import { body } from "./body";

export default function Article() {
  return <Prose blocks={body.blocks} footnotes />;
}
