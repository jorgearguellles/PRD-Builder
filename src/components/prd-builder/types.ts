export interface Question {
  id: string; // `${categoryIndex}-${questionIndex}`
  text: string;
  help: string;
  example: string;
}

export interface Category {
  title: string;
  sub: string;
  questions: Question[];
}

export interface ActiveQuestion {
  categoryIndex: number;
  questionIndex: number;
}
