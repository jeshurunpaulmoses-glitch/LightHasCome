import "server-only";

import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from "obscenity";
import tamil from "../filters/tamil-profanity.json";
import tanglish from "../filters/tanglish-profanity.json";
import spam from "../filters/spam-patterns.json";

export type ModerationDecision = "approved" | "rejected" | "uncertain";

const englishMatcher = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
const punctuation = /[^\p{L}\p{M}\p{N}]+/gu;
const substitutions: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s" };

export function comparisonText(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(punctuation, " ").trim();
}

function deobfuscate(text: string) {
  return text.normalize("NFKC").toLowerCase()
    .replace(/\p{Default_Ignorable_Code_Point}/gu, "")
    .replace(/(?<=[a-z0-9@$])[0134578@$]|[0134578@$](?=[a-z])/g, letter => substitutions[letter])
    .replace(/([a-z])\1{2,}/g, "$1")
    .replace(/(?:\b[a-z](?:[ ._*!-]+|$)){3,}/g, spaced => spaced.trim().replace(/[^a-z]/g, "") + " ")
    .replace(/(?<![\p{L}\p{M}])(?:(?=\p{Script_Extensions=Tamil})\p{L}\p{M}*[ ._*!-]+){2,}(?=\p{Script_Extensions=Tamil})\p{L}\p{M}*(?![\p{L}\p{M}])/gu,
      spaced => spaced.replace(punctuation, ""))
    .replace(punctuation, " ").trim();
}

function containsPhrase(text: string, phrases: string[]) {
  const padded = ` ${text} `;
  return phrases.some(phrase => padded.includes(` ${comparisonText(phrase)} `));
}

const profanity = [...tamil.words, ...tamil.variations, ...tanglish.words, ...tanglish.variations];
const identities = /(?:^| )(?:admin|administrator|moderator|system|staff account|school account|school admin|official school account|official school|anita methodist school|நிர்வாகி|அதிகாரப்பூர்வ கணக்கு)(?: |$)/u;
const link = /(?:\b(?:https?|ftp|www)(?:[\s.:/]|$)|\b[\p{L}\d-]+\.(?:com|org|net|edu|in|io|co|me|ly|link|info|app|dev)\b|[\p{L}\d._%+-]+@[\p{L}\d.-]+\.[\p{L}]{2,})/iu;
const markup = /[<>]|&(?:#x?[\da-f]+|lt|gt|quot|apos|amp);|\b(?:javascript|vbscript|data)\s*:|\bon(?:error|load|click)\s*=|\b(?:document\s*\.\s*cookie|eval\s*\()/i;
const phone = /(?:^|[^\p{N}])\+?\p{N}(?:[ ()\-./]*\p{N}){6,}(?!\p{N})/u;
const keyboard = /\b(?:qwerty\w*|asdf\w*|zxcv\w*|test test|lorem ipsum|abcabc|spamspam)\b/i;
const scripture = /(?:^|\b)(?:[1-3]\s+)?(?:genesis|exodus|psalms?|proverbs|isaiah|matthew|mark|luke|john|acts|romans|corinthians|galatians|ephesians|philippians|colossians|thessalonians|timothy|titus|hebrews|james|peter|revelation)\s+\d{1,3}\s*:\s*\d{1,3}\b|(?:மத்தேயு|மாற்கு|லூக்கா|யோவான்|சங்கீதம்|ஏசாயா|ரோமர்|கொரிந்தியர்)\s+\d{1,3}\s*:\s*\d{1,3}/iu;

// Match whole words, including spaced, repeated and numeric substitutions in either field.
const graphicOrAbusive = /(?:^| )(?:w+ *t+ *f+|s+ *t+ *f+ *u+|b+ *l+ *o+(?: +o+)? *d+(?: *y+| *i+ *e+ *r+| *i+ *e+ *s+ *t+|shed|lust|bath|stained)?|g+ *o+ *r+ *(?:e+|y+)|இரத்தம்|ரத்தம்|ரத்தக்களரி|raththam|ratham)(?: |$)/u;

function prohibited(text: string, normalized: string, normalizedVariants: string) {
  const canonical = text.normalize("NFKC");
  const emoji = canonical.match(/\p{Extended_Pictographic}/gu) ?? [];
  return graphicOrAbusive.test(normalized) || graphicOrAbusive.test(normalizedVariants)
    || markup.test(canonical) || link.test(canonical) || phone.test(canonical) || keyboard.test(canonical)
    || /\b(?:dot|at)\s+(?:com|org|net|gmail|yahoo|outlook)\b/i.test(normalized)
    || /[\p{P}\p{S}]{6,}/u.test(canonical) || /([\p{L}\p{N}])\1{5,}/iu.test(canonical)
    || emoji.length > 8 || /[🖕🍆]/u.test(canonical) || /🍑.*(?:💦|😈)|(?:💦|😈).*🍑/u.test(canonical)
    || [profanity, spam.promotion, spam.abuse, spam.sexual, spam.privateInformation].some(phrases =>
      containsPhrase(normalized, phrases) || containsPhrase(normalizedVariants, phrases)
    );
}

function hasEnglishProfanity(text: string, referencedVerse: boolean) {
  const canonical = text.normalize("NFKC");
  // Permit these specific traditional biblical usages. Everything else still goes through the same matcher.
  const checked = referencedVerse ? canonical.replace(/\b(?:colt the foal of an ass|sitting upon an ass|the ass spoke|the ass saw the angel|gates of hell|hell shall not prevail)\b/gi, " ") : canonical;
  return englishMatcher.hasMatch(checked) || englishMatcher.hasMatch(deobfuscate(checked));
}

export function moderateGreeting(name: string, message: string): ModerationDecision {
  const normalizedName = comparisonText(name);
  const variantsName = deobfuscate(name);
  const normalized = comparisonText(message);
  const variants = deobfuscate(message);
  const verse = scripture.test(message.normalize("NFKC"));

  if (identities.test(normalizedName) || identities.test(variantsName)
    || prohibited(name, normalizedName, variantsName) || hasEnglishProfanity(name, false)
    || prohibited(message, normalized, variants) || hasEnglishProfanity(message, verse)) return "rejected";

  if ((normalized.match(/\p{L}/gu)?.length ?? 0) < 3 || /^(?:(\p{L}{1,3})\s*)\1{2,}$/u.test(normalized)) return "rejected";
  if (containsPhrase(normalizedName, spam.ambiguous) || containsPhrase(variantsName, spam.ambiguous)
    || containsPhrase(normalized, spam.ambiguous) || containsPhrase(variants, spam.ambiguous)) return "uncertain";

  // An allow signal is required, even when no banned phrase was found.
  const positiveWord = normalized.split(" ").some(word => spam.positive.some(term => {
    const stem = comparisonText(term);
    return stem.includes(" ") ? false : word === stem ||
      (/^[a-z]+$/.test(stem) && [`${stem}s`, `${stem}ful`].includes(word));
  }));
  if (verse || containsPhrase(normalized, spam.festive) || positiveWord || containsPhrase(normalized, spam.positive)) {
    return "approved";
  }
  return "uncertain";
}
