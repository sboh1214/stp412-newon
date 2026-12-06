import type { ComponentType } from "react";
import Reelection from "./reelection/Article";
import GhostCitizens from "./ghost-citizens/Article";
import PensionRun from "./pension-run/Article";
import KimJuae from "./kim-juae/Article";
import BaekduEruption from "./baekdu-eruption/Article";
import Fusion from "./fusion/Article";
import MoonBase from "./moon-base/Article";
import MemoryEvidence from "./memory-evidence/Article";
import Admissions2040 from "./admissions-2040/Article";
import TtechangUnesco from "./ttechang-unesco/Article";
import SolarStorm from "./solar-storm/Article";
import SamsungBio from "./samsung-bio/Article";
import BaekduInquiry from "./baekdu-inquiry/Article";
import AdmissionsAnalysis from "./admissions-analysis/Article";
import ChildhoodShortsInsurance from "./childhood-shorts-insurance/Article";
import ScienceUnderstanding from "./science-understanding/Article";
import SpecialHighSchools from "./special-high-schools/Article";
import DigitalDeath from "./digital-death/Article";
import EndangeredSpecies from "./endangered-species/Article";

/** slug → 기사 본문 컴포넌트 */
export const ARTICLE_COMPONENTS: Record<string, ComponentType> = {
  "reelection": Reelection,
  "ghost-citizens": GhostCitizens,
  "pension-run": PensionRun,
  "kim-juae": KimJuae,
  "baekdu-eruption": BaekduEruption,
  "fusion": Fusion,
  "moon-base": MoonBase,
  "memory-evidence": MemoryEvidence,
  "admissions-2040": Admissions2040,
  "ttechang-unesco": TtechangUnesco,
  "solar-storm": SolarStorm,
  "samsung-bio": SamsungBio,
  "baekdu-inquiry": BaekduInquiry,
  "admissions-analysis": AdmissionsAnalysis,
  "childhood-shorts-insurance": ChildhoodShortsInsurance,
  "science-understanding": ScienceUnderstanding,
  "special-high-schools": SpecialHighSchools,
  "digital-death": DigitalDeath,
  "endangered-species": EndangeredSpecies,
};
