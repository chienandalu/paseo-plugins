/** Holds no comma: some providers split a multiple-choice answer on commas. */
export const DELEGATE_ANSWER = "You decide: go with your recommendation and continue.";

export interface PendingRequest {
  id: string;
  kind: string;
  input?: Record<string, unknown>;
}

export interface Delegation {
  requestId: string;
  response: { behavior: "allow"; updatedInput: Record<string, unknown> };
}

interface Question {
  id?: unknown;
  header?: unknown;
  question?: unknown;
  options?: unknown;
  allowOther?: unknown;
  isOther?: unknown;
  isSecret?: unknown;
}

function acceptsText(question: Question): boolean {
  if (question.isSecret === true || typeof question.header !== "string") return false;
  const options = Array.isArray(question.options) ? question.options : [];
  return options.length === 0 || question.allowOther === true || question.isOther === true;
}

/**
 * The answer that hands a question back to the agent, in the shape Paseo's own question card
 * sends. Null for anything else: permissions, plans, and questions that only take their listed
 * options or a secret.
 */
export function delegation(request: PendingRequest): Delegation | null {
  if (request.kind !== "question") return null;
  const questions = request.input?.questions as Question[] | undefined;
  if (!Array.isArray(questions) || questions.length === 0 || !questions.every(acceptsText)) {
    return null;
  }
  const answers: Record<string, string> = {};
  for (const question of questions) {
    for (const key of [question.header, question.question, question.id]) {
      if (typeof key === "string") answers[key] = DELEGATE_ANSWER;
    }
  }
  return {
    requestId: request.id,
    response: { behavior: "allow", updatedInput: { ...request.input, answers } },
  };
}
