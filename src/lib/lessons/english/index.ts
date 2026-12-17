import type { EnglishLesson } from "./types";
import { ENGLISH_9 } from "./class-09";
import { ENGLISH_10 } from "./class-10";
import { ENGLISH_11 } from "./class-11";
import { ENGLISH_12 } from "./class-12";
import { ENGLISH_13 } from "./class-13";
import { ENGLISH_14 } from "./class-14";
import { ENGLISH_15 } from "./class-15";
import { ENGLISH_16 } from "./class-16";

/** English classroom text for B1 (Classes 9–12, very simple English) and B2 (Classes 13–16, everyday English). */
export const ENGLISH_LESSONS: Record<string, EnglishLesson> = { ...ENGLISH_9, ...ENGLISH_10, ...ENGLISH_11, ...ENGLISH_12, ...ENGLISH_13, ...ENGLISH_14, ...ENGLISH_15, ...ENGLISH_16 };
export type { EnglishLesson };
