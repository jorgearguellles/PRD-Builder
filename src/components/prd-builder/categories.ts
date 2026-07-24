import { Category } from "./types";

type TFn = (key: string) => string;

const QUESTION_COUNTS = [4, 3, 3, 4, 3, 3, 3, 2, 2, 3];

export function getCategories(t: TFn): Category[] {
  return QUESTION_COUNTS.map((qCount, ci) => ({
    title: t(`categories.${ci}.title`),
    sub: t(`categories.${ci}.sub`),
    questions: Array.from({ length: qCount }, (_, qi) => ({
      id: `${ci}-${qi}`,
      text: t(`categories.${ci}.q${qi}.text`),
      help: t(`categories.${ci}.q${qi}.help`),
      example: t(`categories.${ci}.q${qi}.example`),
    })),
  }));
}

export const TOTAL_QUESTIONS = QUESTION_COUNTS.reduce((a, b) => a + b, 0);
