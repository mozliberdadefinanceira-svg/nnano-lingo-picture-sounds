import { afterEach, describe, expect, it } from "vitest";
import { newLesson } from "@/lib/lessons";
import { setVoiceScope, voiceClip } from "@/lib/voice-audio";

const example = (topic: string, en: string) => newLesson(topic)?.spec.items.find((item) => item.en === en)?.ex;
const talk = (topic: string) => newLesson(topic)?.spec.talk ?? [];
afterEach(() => setVoiceScope(null));

describe("correções das Classes 4–7 pedidas pelo dono (17/12/2026)", () => {
  it("usa frases inglesas reais nos exemplos que tinham erro", () => {
    expect(example("4.5", "She watches")).toEqual(["She watches television", "Ela assiste televisão"]);
    expect(example("4.5", "He does")?.[0]).toBe("He does the work");
    expect(example("4.5", "He goes")?.[0]).toBe("He goes to school");
    expect(example("4.5", "She has")?.[0]).toBe("She has a car");
    expect(example("5.7", "Studying")?.[0]).toBe("I am studying English");
    for (const n of [4, 5, 6, 7]) for (let i = 1; i < 40; i++) for (const item of newLesson(`${n}.${i}`)?.spec.items ?? []) {
      expect(item.ex?.[0] ?? "", `${n}.${i} ${item.en}`).not.toMatch(/^These are (she|he) |^This is an? (usually|often|before|studying|running|taking|me|her|them|stop|come here|don't go|let's go|straight ahead|we were|you were|three |seven |twenty |in |on )/i);
    }
  });
  it("faz as perguntas de diálogo em inglês correto, com a tradução dirigida a quem responde", () => {
    expect(talk("4.1")[0]).toEqual(["Do you go to school?", "E tu? Vais à escola?"]);
    expect(talk("4.2")[0]?.[0]).toBe("Do you write in your notebook?");
    expect(talk("4.5")[0]?.[0]).toBe("Does he work and cook?");
    expect(talk("4.6")[2]).toEqual(["Does she study today?", "Ela estuda hoje?"]);
    expect(talk("6.10")[0]).toEqual(["Are you tired?", "E tu? Estás cansado?"]);
    expect(talk("6.11")[0]?.[0]).toBe("Do you study because you like English?");
    expect(talk("6.19")[0]).toEqual(["Were you here?", "E tu? Estavas aqui?"]);
    expect(talk("6.27")[2]?.[0]).toBe("Will she be here?");
    expect(talk("6.28")[2]?.[0]).toBe("Were you sick yesterday?");
    const questions = [4, 5, 6, 7].flatMap((n) => Array.from({ length: 40 }, (_, i) => talk(`${n}.${i + 1}`)).flat());
    expect(questions.length).toBeGreaterThan(400);
    for (const [en, pt] of questions) {
      expect(en).not.toMatch(/^Does (he|she) (doesn't|will)|^Do you wasn't|^(Do|Are|Were) you .*\b(I|my)\b/);
      expect(pt).not.toMatch(/^E tu\? (vou|como|tenho|quero|estou|sou|trabalho|Eu) /);
    }
  });
  it("as falas corrigidas estão gravadas com a voz Sulafat", () => {
    setVoiceScope("foundation");
    for (const [text, lang] of [["She watches television", "en-US"], ["E tu? Vais à escola?", "pt-PT"], ["E tu? Vais à escola?", "pt-BR"], ["Does she study today?", "en-US"], ["Were you here?", "en-US"]] as const) {
      expect(voiceClip([{ text, lang }])?.voice, text).toBe("Sulafat");
    }
  });
  it("traduz os exemplos gerados para português natural, com artigo e género certos", () => {
    expect(example("6.21", "Head")).toEqual(["This is my head", "Esta é a minha cabeça"]);
    expect(example("5.12", "Man")).toEqual(["This is a man", "Este é um homem"]);
    expect(example("7.23", "School")).toEqual(["The school is near my house", "A escola fica perto da minha casa"]);
    expect(example("7.26", "Teacher")).toEqual(["She is a teacher", "Ela é professora"]);
    expect(example("4.16", "One million")?.[1]).toBe("Eu tenho um milhão de livros");
    expect(example("7.31", "Uncle")?.[1]).toBe("Este é o meu tio");
    expect(example("7.37", "Brazil")?.[1]).toBe("Eu sou do Brasil");
    expect(example("5.4", "Black")?.[1]).toBe("O meu carro é preto");
    expect(talk("4.16")[0]?.[1]).toBe("E tu? Tens um milhão de livros?");
    for (const n of [4, 5, 6, 7]) for (let i = 1; i < 40; i++) for (const item of newLesson(`${n}.${i}`)?.spec.items ?? []) {
      expect(item.ex?.[1] ?? "", `${n}.${i} ${item.en}`).not.toMatch(/O local |A profissão dela|da minha família|Este é o meu (cabeça|orelha|boca|mão|perna)|milh(ão|ões) livros|^Isto é (homem|mulher|pessoa|bebé)$|Eu sou de (Brasil|Canadá)|na dia/);
    }
  });
  it("as traduções corrigidas estão gravadas com a voz Sulafat", () => {
    setVoiceScope("foundation");
    for (const [text, lang] of [["Esta é a minha cabeça", "pt-PT"], ["Ela é professora", "pt-BR"], ["A escola fica perto da minha casa", "pt-PT"], ["Isto é a Europa", "pt-PT"], ["This is my back", "en-US"]] as const) {
      expect(voiceClip([{ text, lang }])?.voice, text).toBe("Sulafat");
    }
  });
});
