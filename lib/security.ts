import { QUESTIONS } from "@/lib/questions";

const UNIT_SEPARATOR_CODE = 31;
const DELETE_CODE = 127;

// 制御文字 (U+0000〜U+001F と U+007F) を取り除く。
// 正規表現に生の制御文字を書くとエディタや差分で読めなくなるため、コードポイントで判定する
function stripControlCharacters(value: string) {
  let result = "";

  for (const character of value) {
    const code = character.codePointAt(0) ?? 0;

    if (code > UNIT_SEPARATOR_CODE && code !== DELETE_CODE) {
      result += character;
    }
  }

  return result;
}

export function sanitizeName(value: string) {
  return stripControlCharacters(value).trim().slice(0, 24);
}

export function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return true;
  }

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function validateAnswers(answers: unknown) {
  if (!Array.isArray(answers) || answers.length !== QUESTIONS.length) {
    return false;
  }

  return answers.every((answer, questionIndex) => {
    return (
      Number.isInteger(answer) &&
      Number(answer) >= 0 &&
      Number(answer) < QUESTIONS[questionIndex].options.length
    );
  });
}
