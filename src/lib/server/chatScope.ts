import "server-only";

/**
 * Keeps the assistant on topic: it answers about the portfolio only. Clearly
 * unrelated requests get a short, polite refusal instead of a guess.
 */

// Words that show the visitor is asking about the portfolio, even when the
// subject sounds unrelated ("did he build a weather app?").
const PORTFOLIO_HINT =
  /\b(projects?|portfolio|blogs?|articles?|posts?|built|build|skills?|experience|resume|résumé|cv|contact|hire|education|certifications?|testimonials?|work(ed|s)?)\b/i;

const OFF_TOPIC: [topic: string, pattern: RegExp][] = [
  ["the weather", /\b(weather|temperature|forecast|raining|rainfall|humidity)\b/i],
  ["the time or date", /\bwhat(?:'s| is)? (?:the )?(?:time|date)\b|\bwhat time is\b|\bwhat day is\b|\btoday'?s date\b/i],
  ["maths", /^\s*(?:(?:what(?:'s| is)|calculate|solve|compute)\s+)?[\d.\s()]+(?:[+\-*/x×÷^]|plus|minus|times|divided by)[\d.\s()+\-*/x×÷^]*\d[\s)=?]*$/i],
  ["news or sports", /\b(news|headlines|who won|cricket|football|ipl|world cup|election|president|prime minister|stock price|bitcoin)\b/i],
  ["that", /\b(recipe|cook(ing)?|joke|lyrics|horoscope|movie|translate|capital of)\b/i],
];

// "Write me a poem / fix my code": a request for work, not a question about him.
const DO_MY_TASK =
  /\b(write|generate|create|make|give|fix|debug|solve|do)\b.{0,40}\b(code|program|script|function|essay|poem|story|letter|song|homework|assignment)\b/i;

const ABOUT_HIM = /\b(he|him|his|nilay|you|your)\b/i;

/** Whether the question is phrased about the portfolio owner or the assistant. */
export const isAboutHim = (text: string) => ABOUT_HIM.test(text) || PORTFOLIO_HINT.test(text);

/** The unrelated subject being asked about, "code" for a task request, else null. */
export function offTopicSubject(text: string): string | null {
  // "Do you have code samples?" asks what exists; it is not a request for work.
  if (DO_MY_TASK.test(text) && !/\b(he|him|his|nilay|(do|does) you have)\b/i.test(text)) return "code";
  if (PORTFOLIO_HINT.test(text)) return null;
  return OFF_TOPIC.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}
