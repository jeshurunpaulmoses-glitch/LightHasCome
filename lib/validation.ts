import "server-only";

import { z } from "zod";
import { characterCount, greetingLimits } from "./greeting-types";

const englishOrTamil = /^(?:[A-Za-z\p{Script_Extensions=Tamil}.'’ -])+$/u;
const namePart = /(?:[A-Za-z]|(?=\p{L})\p{Script_Extensions=Tamil})/gu;
// Tamil combining marks are preserved. ZWJ is allowed only inside recognized emoji sequences.
const emojiSequence = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*)*/gu;
const invisible = /[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/u;

function safeVisibleText(value: string) {
  return !invisible.test(value.replace(/\r?\n/g, "").replace(emojiSequence, " "));
}

function safeNameCharacters(value: string) {
  return englishOrTamil.test(value) && (value.match(namePart)?.length ?? 0) >= 2
    && !/[\p{N}\p{S}]/u.test(value) && !/[.'’\-]{2,}/.test(value);
}

const name = z.string().max(180).transform(value => value.normalize("NFC").trim().replace(/ +/g, " "))
  .refine(value => characterCount(value) >= 2 && characterCount(value) <= greetingLimits.name)
  .refine(value => safeVisibleText(value) && safeNameCharacters(value));

const message = z.string().max(greetingLimits.messageUnits).transform(value => value.normalize("NFC").trim().replace(/\r\n/g, "\n"))
  .refine(value => characterCount(value) >= 5 && characterCount(value) <= greetingLimits.message)
  .refine(value => safeVisibleText(value) && value.split("\n").length <= 6);

export const greetingSubmission = z.strictObject({
  name,
  message,
  website: z.string().max(0).optional(),
});

export const greetingRecord = z.strictObject({
  id: z.uuid(),
  name,
  message,
  createdAt: z.iso.datetime(),
});
