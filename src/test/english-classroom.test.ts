import { afterEach, describe, expect, it } from "vitest";
import { CLASS_ONE_GENERIC, classOneBlocks, classOneOpeningParts } from "@/lib/class-one-lessons";
import { CLASS_ONE_AUDIO_QUIZ_START, CLASS_ONE_AUTO_PRACTICE_PROMPT, CLASS_ONE_OPENING_BACK, CLASS_ONE_OPENING_FIRST } from "@/lib/class-one-experience";
import { LEVELS } from "@/lib/content";
import { classroomGuidanceLines, classroomLanguage, englishLesson, EXPLANATION_GUIDANCE, guide, PRACTICE_GUIDANCE } from "@/lib/english-classroom";
import { FOUNDATION_CONVERSATION_INTRO, FOUNDATION_CONVERSATION_REPLY, FOUNDATION_SENTENCE_INTRO, FOUNDATION_SENTENCE_SPEAK, foundationSpokenParts } from "@/lib/foundation-lessons";
import { GREETINGS_CONVERSATION_START, GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN, GREETINGS_REPEAT } from "@/lib/greetings-lesson";
import { setVoiceScope, voiceClip } from "@/lib/voice-audio";

const topics = (from: number, to: number) => LEVELS.filter((level) => level.n >= from && level.n <= to).flatMap((level) => level.topics);
afterEach(() => setVoiceScope(null));

describe("língua da sala por nível (pedido do dono, 17/12/2026)", () => {
  it("ensina em português até à Classe 8, em inglês simples no B1 e em inglês do dia a dia no B2", () => {
    for (const id of ["1.1", "2.1", "7.39", "8.1", "8.15", "17.1"]) expect(classroomLanguage(id), id).toBe("pt");
    for (const topic of topics(9, 12)) expect(classroomLanguage(topic.id), topic.id).toBe("b1");
    for (const topic of topics(13, 16)) expect(classroomLanguage(topic.id), topic.id).toBe("b2");
  });

  it("tem título, explicação e uma nota em inglês para cada item das Classes 9–16", () => {
    for (const topic of topics(9, 16)) {
      const [title, intro, notes] = englishLesson(topic.id) ?? ["", "", []];
      expect(title, topic.id).toBeTruthy();
      expect(intro, topic.id).toBeTruthy();
      expect(notes, topic.id).toHaveLength(topic.words.length);
      for (const note of notes) expect(note, topic.id).not.toMatch(/[ãõç]/i);
    }
  });

  it("mantém a Classe 8 em português, com pronúncia para todos os itens como nas Classes 2–7", () => {
    const blocks = classOneBlocks("8.1", "mz");
    expect(blocks[0]?.parts.map((part) => part.lang)).toEqual(expect.arrayContaining(["pt-PT", "en-US"]));
    expect(blocks[0]?.parts[0]).toEqual({ text: "Vamos ouvir a próxima expressão...", lang: "pt-PT" });
    expect(blocks.filter((block) => block.id.startsWith("pronounce-"))).toHaveLength(5);
  });

  it("no B1 explica primeiro em inglês simples e conserva a explicação portuguesa gravada", () => {
    expect(classOneOpeningParts("9.1", "mz", false).map((part) => part.lang)).toEqual(["en-US", "en-US", "pt-PT"]);
    expect(classOneOpeningParts("9.1", "mz", false)[1]?.text).toMatch(/^Theme 1\. Going to: plans\. /);
    const parts = classOneBlocks("9.1", "mz")[0]?.parts ?? [];
    expect(parts.slice(0, 4)).toEqual([
      { text: "Let's listen to the next expression...", lang: "en-US" },
      { text: "I am going to travel", lang: "en-US", translation: "Eu vou viajar" },
      { text: "The plan is already decided. In fast speech you hear gonna, but we write going to.", lang: "en-US" },
      { text: "I am going to travel significa Eu vou viajar. O plano já está decidido. Na fala rápida ouve-se gonna, mas escreve-se going to.", lang: "pt-PT" },
    ]);
    // The practice, exercises and quiz of B1 keep their Portuguese instructions.
    expect(guide(CLASS_ONE_AUDIO_QUIZ_START, "pt-PT", "b1").lang).toBe("pt-PT");
  });

  it("no B2 a explicação é em inglês e do português fica só o significado", () => {
    expect(classOneOpeningParts("13.1", "mz", true).map((part) => part.lang)).toEqual(["en-US", "en-US"]);
    for (const block of classOneBlocks("13.1", "mz")) for (const part of block.parts) {
      if (part.lang.startsWith("pt")) expect(part.text, block.id).not.toMatch(/significa|Vamos ouvir|Por exemplo|Agora/);
    }
    expect(guide(CLASS_ONE_AUDIO_QUIZ_START, "pt-PT", "b2")).toEqual({ text: PRACTICE_GUIDANCE[CLASS_ONE_AUDIO_QUIZ_START], lang: "en-US" });
    expect(guide(CLASS_ONE_GENERIC.correct, "pt-PT", "b2").text).toBe("Well done. That's correct.");
    expect(guide(CLASS_ONE_GENERIC.correct, "pt-PT", "pt").text).toBe(CLASS_ONE_GENERIC.correct);
  });

  it("as chaves das falas gerais são exatamente as falas portuguesas usadas na aula", () => {
    expect(Object.keys(EXPLANATION_GUIDANCE).sort()).toEqual([CLASS_ONE_OPENING_FIRST, CLASS_ONE_OPENING_BACK, CLASS_ONE_GENERIC.teachingStart, "Vamos ouvir a próxima expressão...", "Por exemplo...", GREETINGS_REPEAT, GREETINGS_CONVERSATION_START].sort());
    expect(Object.keys(PRACTICE_GUIDANCE).sort()).toEqual([CLASS_ONE_AUTO_PRACTICE_PROMPT, CLASS_ONE_AUDIO_QUIZ_START, GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN, FOUNDATION_SENTENCE_INTRO, FOUNDATION_SENTENCE_SPEAK, FOUNDATION_CONVERSATION_INTRO, FOUNDATION_CONVERSATION_REPLY, CLASS_ONE_GENERIC.correct, CLASS_ONE_GENERIC.wrongPractice, CLASS_ONE_GENERIC.wrongQuiz, CLASS_ONE_GENERIC.failed, CLASS_ONE_GENERIC.passed].sort());
  });

  it("todas as falas das Classes 8–16 estão gravadas com a voz Sulafat", () => {
    setVoiceScope("foundation");
    for (const topic of topics(8, 16)) for (const locale of ["mz", "br"] as const) {
      const parts = [
        ...classOneOpeningParts(topic.id, locale, false), ...classOneOpeningParts(topic.id, locale, true),
        ...classOneBlocks(topic.id, locale).flatMap((block) => block.parts),
        ...foundationSpokenParts(topic.id, locale), ...classroomGuidanceLines(topic.id),
      ];
      for (const part of parts) expect(voiceClip([part])?.voice, `${topic.id} ${part.lang} ${part.text}`).toBe("Sulafat");
    }
  });
});

describe("fixed classroom texts", () => {
  it("stay in Portuguese up to Class 8 and turn into English in B1 and B2", async () => {
    const { ui, CLASSROOM_UI } = await import("@/lib/classroom-ui");
    expect(ui("Usar teclado", "pt")).toBe("Usar teclado");
    expect(ui("Usar teclado", "b1")).toBe("Use the keyboard");
    expect(ui("Expressão 1 de 5", "b1")).toBe("Expression 1 of 5");
    expect(ui("Provinha sem ajuda", "b1")).toBe("Quiz with no help");
    expect(ui("Provinha sem ajuda", "b2")).toBe("Unaided quiz");
    expect(ui("3 de 12", "b2")).toBe("3 of 12");
    for (const [portuguese, english] of Object.entries(CLASSROOM_UI)) {
      for (const text of typeof english === "string" ? [english] : english) expect(text, portuguese).not.toMatch(/[ãõçáéíóúâêô]/i);
    }
  });
});
