export type Greeting = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
};

export type GreetingPage = { greetings: Greeting[]; nextCursor: string | null };

export const greetingLimits = { name: 40, message: 1000, messageUnits: 5000, requestBytes: 16384, pageSize: 6 };
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export function characterCount(value: string) {
  return Array.from(segmenter.segment(value)).length;
}
