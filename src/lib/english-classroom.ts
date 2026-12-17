import { newLesson } from "./lessons";
import { ENGLISH_LESSONS, type EnglishLesson } from "./lessons/english";
import type { SpokenPart } from "./speech";

/**
 * Classroom language by level, at the owner's request: Classes 1–8 are taught in Portuguese; B1 (Classes 9–12)
 * hears the explanation in very simple English with the Portuguese explanation as support; B2 (Classes 13–16)
 * is taught almost entirely in everyday English. A lesson without complete English text stays in Portuguese.
 */
export type ClassroomLanguage = "pt" | "b1" | "b2";

export const englishLesson = (topicId: string): EnglishLesson | undefined => {
  const found = newLesson(topicId);
  const entry = ENGLISH_LESSONS[topicId];
  return found && entry && entry[2].length === found.spec.items.length ? entry : undefined;
};

export function classroomLanguage(topicId: string): ClassroomLanguage {
  const classNumber = newLesson(topicId)?.classN ?? 0;
  if (classNumber < 9 || classNumber > 16 || !englishLesson(topicId)) return "pt";
  return classNumber <= 12 ? "b1" : "b2";
}

/** The lesson screen sets the language of the open classroom, so shared exercise screens speak the same language. */
let current: ClassroomLanguage = "pt";
export const setClassroomLanguage = (next: ClassroomLanguage) => { current = next; };
export const currentClassroomLanguage = () => current;

/** Teacher guidance heard during the explanation: English in B1 and B2. Keys are the exact Portuguese lines. */
export const EXPLANATION_GUIDANCE: Record<string, string> = {
  "Bem-vindo a mais uma aula. Eu sou a tua professora e vou explicar tudo com calma. Primeiro ouves e prestas atenção. Depois praticas comigo e, no fim, fazes uma pequena provinha sem ajuda.":
    "Welcome to a new lesson. I am your teacher, and I will explain everything slowly. First you listen and pay attention. Then you practice with me. At the end, you take a short quiz with no help.",
  "Bem-vindo de volta. Vou ser a tua professora nesta aula. Primeiro ouves a explicação completa. Depois praticas cada expressão comigo e, no fim, fazes uma pequena provinha sem ajuda.":
    "Welcome back. I am your teacher in this lesson. First you listen to the full explanation. Then you practice each expression with me. At the end, you take a short quiz with no help.",
  "Agora presta apenas atenção. Não precisas de falar ainda. Vou explicar cada expressão, mostrar quando usar, comparar e dar exemplos de conversa.":
    "Now just pay attention. You do not need to speak yet. I will explain each expression, show when to use it, compare, and give examples.",
  "Vamos ouvir a próxima expressão...": "Let's listen to the next expression...",
  "Por exemplo...": "For example...",
  "Agora repete... com calma.": "Now repeat... take your time.",
  "Agora... uma pequena conversa.": "Now... a short conversation.",
};

/** Guidance of the practice, exercises, quiz and conversation: English only in B2. */
export const PRACTICE_GUIDANCE: Record<string, string> = {
  "Escuta e repete depois de mim. O microfone abre automaticamente.": "Listen and repeat after me. The microphone opens automatically.",
  "Chegou a provinha. Precisas de acertar pelo menos oitenta e cinco por cento para abrir o próximo tema. Se houver erros de temas anteriores, também aparecem aqui e têm de ficar todos certos. Agora é só áudio: não vou mostrar a expressão, a tradução nem opções. Quando ouvires inglês, diz o significado em português. Quando ouvires português, responde em inglês.":
    "It's quiz time. You need at least eighty-five percent to open the next theme. If you have mistakes from earlier themes, they show up here too, and you have to get them all right. Now it's audio only: I won't show the expression, the translation or any options. When you hear English, say the meaning in Portuguese. When you hear Portuguese, answer in English.",
  "Agora vamos treinar sem a tradução. Ouve a expressão em inglês e diz em português o que significa. As que errares voltam até acertares.":
    "Now let's practice without the translation. Listen to the expression in English and say what it means in Portuguese. The ones you miss come back until you get them right.",
  "Agora vamos fazer o contrário. Lê a expressão em português e diz em inglês. Se te esqueceres, podes ver e ouvir a resposta. As que errares voltam até acertares.":
    "Now let's do the opposite. Read the expression in Portuguese and say it in English. If you forget, you can see and hear the answer. The ones you miss come back until you get them right.",
  "Agora vamos completar e formar frases. Eu mostro o significado e as palavras fora de ordem. Toca nas palavras pela ordem certa. Depois ouve a frase completa e repete em voz alta no microfone.":
    "Now let's complete and build sentences. I show the meaning and the words out of order. Tap the words in the right order. Then listen to the full sentence and repeat it out loud into the microphone.",
  "Muito bem. Agora ouve e diz a frase completa em inglês.": "Well done. Now listen and say the full sentence in English.",
  "Agora vamos conversar usando o que aprendeste neste tema e nos temas anteriores. Primeiro ouve a outra pessoa e diz em português o que ela disse. Depois forma a tua resposta e fala em inglês.":
    "Now let's have a conversation using what you learned in this theme and in earlier ones. First listen to the other person and say in Portuguese what they said. Then build your answer and say it in English.",
  "Agora é a tua vez. Forma a resposta e diz em inglês.": "Now it's your turn. Build your answer and say it in English.",
  "Muito bem. Resposta correta.": "Well done. That's correct.",
  "Vamos tentar outra vez com calma. Ouve a explicação e repete só esta expressão.": "Let's try again, nice and slow. Listen to the explanation and repeat just this expression.",
  "Ainda não. Não vou mostrar a resposta agora. No fim, revemos apenas o que precisas.": "Not yet. I won't show the answer now. At the end, we'll review only what you need.",
  "Ainda não abriste o próximo tema. Vamos voltar só àquilo que errou. Eu explico de outra forma, tu praticas e depois tentas a provinha outra vez.":
    "You haven't opened the next theme yet. Let's go back only to what you missed. I'll explain it another way, you practice, and then you try the quiz again.",
  "Passaste a provinha. O próximo tema está aberto. Noutro dia terás uma revisão rápida para confirmar que ainda te lembras.":
    "You passed the quiz. The next theme is open. On another day, you'll get a quick review to check that you still remember.",
};

/** A teacher guidance line in the language of the classroom; lines without an English form stay as they are. */
export function guide(text: string, lang: string, language: ClassroomLanguage = current): SpokenPart {
  const english = language === "pt" ? undefined : EXPLANATION_GUIDANCE[text] ?? (language === "b2" ? PRACTICE_GUIDANCE[text] : undefined);
  return english ? { text: english, lang: "en-US" } : { text, lang };
}

/** Every English guidance line a lesson can speak, for the recording plan and the offline level map. */
export function classroomGuidanceLines(topicId: string): SpokenPart[] {
  const language = classroomLanguage(topicId);
  if (language === "pt") return [];
  return [...Object.values(EXPLANATION_GUIDANCE), ...(language === "b2" ? Object.values(PRACTICE_GUIDANCE) : [])].map((text) => ({ text, lang: "en-US" }));
}
