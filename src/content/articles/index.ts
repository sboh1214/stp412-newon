import type { ArticleBody, ArticleKind, ArticleMeta } from "@/lib/types";
import { meta as reelectionMeta } from "./reelection/meta";
import { meta as ghostCitizensMeta } from "./ghost-citizens/meta";
import { meta as pensionRunMeta } from "./pension-run/meta";
import { meta as kimJuaeMeta } from "./kim-juae/meta";
import { meta as baekduEruptionMeta } from "./baekdu-eruption/meta";
import { meta as fusionMeta } from "./fusion/meta";
import { meta as moonBaseMeta } from "./moon-base/meta";
import { meta as memoryEvidenceMeta } from "./memory-evidence/meta";
import { meta as admissions2040Meta } from "./admissions-2040/meta";
import { meta as ttechangUnescoMeta } from "./ttechang-unesco/meta";
import { meta as solarStormMeta } from "./solar-storm/meta";
import { meta as samsungBioMeta } from "./samsung-bio/meta";
import { meta as baekduInquiryMeta } from "./baekdu-inquiry/meta";
import { meta as admissionsAnalysisMeta } from "./admissions-analysis/meta";
import { meta as childhoodShortsInsuranceMeta } from "./childhood-shorts-insurance/meta";
import { meta as scienceUnderstandingMeta } from "./science-understanding/meta";
import { meta as specialHighSchoolsMeta } from "./special-high-schools/meta";
import { meta as digitalDeathMeta } from "./digital-death/meta";
import { meta as endangeredSpeciesMeta } from "./endangered-species/meta";
import { body as reelectionBody } from "./reelection/body";
import { body as ghostCitizensBody } from "./ghost-citizens/body";
import { body as pensionRunBody } from "./pension-run/body";
import { body as kimJuaeBody } from "./kim-juae/body";
import { body as baekduEruptionBody } from "./baekdu-eruption/body";
import { body as fusionBody } from "./fusion/body";
import { body as moonBaseBody } from "./moon-base/body";
import { body as memoryEvidenceBody } from "./memory-evidence/body";
import { body as admissions2040Body } from "./admissions-2040/body";
import { body as ttechangUnescoBody } from "./ttechang-unesco/body";
import { body as solarStormBody } from "./solar-storm/body";
import { body as samsungBioBody } from "./samsung-bio/body";
import { body as baekduInquiryBody } from "./baekdu-inquiry/body";
import { body as admissionsAnalysisBody } from "./admissions-analysis/body";
import { body as childhoodShortsInsuranceBody } from "./childhood-shorts-insurance/body";
import { body as scienceUnderstandingBody } from "./science-understanding/body";
import { body as specialHighSchoolsBody } from "./special-high-schools/body";
import { body as digitalDeathBody } from "./digital-death/body";
import { body as endangeredSpeciesBody } from "./endangered-species/body";

/**
 * 기사 등록부 (순수 데이터). 개별 기사 페이지 19쪽 = 10대 뉴스 10 + 1면 메인 5 + 오피니언 4.
 * 순서는 지면 배치 순서다. 10대 뉴스는 순위순, 메인은 1면 배치순(첫 번째가 톱기사).
 */
export const ARTICLES: ArticleMeta[] = [
  reelectionMeta,
  ghostCitizensMeta,
  pensionRunMeta,
  kimJuaeMeta,
  baekduEruptionMeta,
  fusionMeta,
  moonBaseMeta,
  memoryEvidenceMeta,
  admissions2040Meta,
  ttechangUnescoMeta,
  solarStormMeta,
  samsungBioMeta,
  baekduInquiryMeta,
  admissionsAnalysisMeta,
  childhoodShortsInsuranceMeta,
  scienceUnderstandingMeta,
  specialHighSchoolsMeta,
  digitalDeathMeta,
  endangeredSpeciesMeta,
];

export const BODIES: Record<string, ArticleBody> = {
  "reelection": reelectionBody,
  "ghost-citizens": ghostCitizensBody,
  "pension-run": pensionRunBody,
  "kim-juae": kimJuaeBody,
  "baekdu-eruption": baekduEruptionBody,
  "fusion": fusionBody,
  "moon-base": moonBaseBody,
  "memory-evidence": memoryEvidenceBody,
  "admissions-2040": admissions2040Body,
  "ttechang-unesco": ttechangUnescoBody,
  "solar-storm": solarStormBody,
  "samsung-bio": samsungBioBody,
  "baekdu-inquiry": baekduInquiryBody,
  "admissions-analysis": admissionsAnalysisBody,
  "childhood-shorts-insurance": childhoodShortsInsuranceBody,
  "science-understanding": scienceUnderstandingBody,
  "special-high-schools": specialHighSchoolsBody,
  "digital-death": digitalDeathBody,
  "endangered-species": endangeredSpeciesBody,
};

export function getArticle(slug: string): ArticleMeta | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export function articlesOf(kind: ArticleKind): ArticleMeta[] {
  return ARTICLES.filter((a) => a.kind === kind);
}

/** 10대 뉴스 (순위순) */
export const TOP10 = articlesOf("top10").sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
/** 1면 메인 기사 5건. 첫 번째가 톱기사(태양폭풍) */
export const MAIN = articlesOf("main");
export const OPINIONS = articlesOf("opinion");
