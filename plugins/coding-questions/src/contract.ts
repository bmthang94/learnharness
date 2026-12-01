import type { PluginProblemTypeDefinition, PluginQuestionTypeDefinition } from "learnharness-plugin-api";
import type { CodingTests } from "./test-result.ts";

export const QUESTION_TYPE_ID = "code";
export const PROBLEM_TYPE_ID = "code";
export type CodingPayload = {
  language: string;
  starterCode?: string;
  tests?: CodingTests;
};
export type CodingQuestionPayload = CodingPayload & { modelSolution: string };

const reviewInstructions = "After submission, review the learner's exact code and separate thinking. Automatic tests are not executed. A not-run result is neither pass nor fail; do not claim tests ran.";

export const instructions = "When a teaching prediction or understanding check calls for writing or editing code, you may use coding_question. Specify the language, optionally supply starter code, and supply modelSolution. Omit the legacy tests field. Write modelSolution as Markdown with the model code in a fenced code block and an optional explanation; author it with the question, not after seeing the learner's answer. It is preserved with the question and revealed only in the answered transcript, not executed or automatically checked. " + reviewInstructions;

export const practiceInstructions = "When a practice problem calls for writing or editing code, use coding_problem. Supply the host's statement, mode, optional target, and committed modelSolution, plus payload:{language,starterCode?}. Omit the legacy tests field. Write modelSolution as Markdown with fenced solution code and an optional explanation; commit it when posing, not after seeing learner submissions. Never execute the model solution. " + reviewInstructions + " A practice problem accepts repeated submissions. Allow revisions. Only the existing conclude tool records your final assessment and closes the problem; the host then reveals the original committed modelSolution. Do not reveal it before conclusion.";

export const definition = {
  id: QUESTION_TYPE_ID,
  label: "Coding question",
  contractVersion: 1,
  showThinking: true,
  questionSchema: {
    type: "object",
    properties: {
      language: {
        type: "string",
        pattern: "\\S",
        description: "Language name or alias, such as python, javascript, typescript, c, cpp, or sql. Any language is permitted; unknown languages use a plain-text editor.",
      },
      starterCode: {
        type: "string",
        description: "Optional code for the learner to edit. Omit or leave empty for a code-writing answer from scratch.",
      },
      modelSolution: {
        type: "string",
        pattern: "\\S",
        description: "Required model solution, authored with the question. Markdown with fenced solution code and an optional explanation. Preserved and shown only after submission; not executed or automatically tested.",
      },
      tests: {
        type: "object",
        description: "Legacy test recipe kept for compatibility; it is never executed. Omit it for new questions.",
        properties: {
          program: { type: "string", pattern: "\\S", description: "Legacy executable name or path; not used." },
          args: { type: "array", items: { type: "string" }, description: "Legacy argument vector; not used." },
          code: { type: "string", pattern: "\\S", description: "Legacy driver source; not used." },
        },
        required: ["program", "args", "code"],
        additionalProperties: false,
      },
    },
    required: ["language", "modelSolution"],
    additionalProperties: false,
  },
  answerSchema: { type: "string", pattern: "\\S" },
  teach: {
    toolName: "coding_question",
    description: "Ask the learner to write or edit code. Supply a language, optional starter code, and a required Markdown modelSolution containing fenced solution code and an optional explanation. Automatic tests are not run; review the learner's exact code and reasoning.",
  },
} satisfies PluginQuestionTypeDefinition;

export const problemDefinition = {
  id: PROBLEM_TYPE_ID,
  label: "Coding problem",
  contractVersion: 1,
  tool: {
    toolName: "coding_problem",
    description: "Pose a coding practice problem with a language and optional starter code in payload. Commit the Markdown modelSolution in the host's common field. Automatic tests are not run; review each submission, allow revisions, and use the existing conclude tool to assess and close the problem.",
  },
  problemSchema: {
    type: "object",
    properties: {
      language: definition.questionSchema.properties.language,
      starterCode: definition.questionSchema.properties.starterCode,
      tests: definition.questionSchema.properties.tests,
    },
    required: ["language"],
    additionalProperties: false,
  },
  submissionSchema: definition.answerSchema,
} satisfies PluginProblemTypeDefinition;

/** Readiness is not correctness, and must never trim the actual answer. */
export function isReady(code: string): boolean {
  return /\S/.test(code);
}

export function normalizeLineEndings(code: string): string {
  return code.replace(/\r\n?/g, "\n");
}
