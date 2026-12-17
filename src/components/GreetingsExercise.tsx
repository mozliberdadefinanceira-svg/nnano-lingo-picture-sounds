import { cancelSpeech } from "@/lib/speech";
import { ui } from "@/lib/classroom-ui";
import { guide } from "@/lib/english-classroom";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Check, Eye, Mic, Volume2, X } from "lucide-react";
import { useGreetingsAutoMic } from "@/lib/greetings-auto-mic";
import { MicButton } from "@/components/Session";
import { Button } from "@/components/ui/button";
import { enAnswers, ptAnswers, ptOf, type Locale, type Word } from "@/lib/content";
import { classOnePracticeMatches } from "@/components/ClassOneQuiz";
import { CLASS_ONE_GENERIC } from "@/lib/class-one-lessons";
import {
  GREETINGS_EXERCISE_EN_PT,
  GREETINGS_EXERCISE_PT_EN,
  greetingsRetryQueue,
} from "@/lib/greetings-lesson";
import { pronunciationGuide } from "@/lib/pronunciation";
import { matchKind, speakSequence, speechLang, type SpokenPart } from "@/lib/speech";

type Direction = "en-pt" | "pt-en";

/** Class 1: two compulsory translation rounds between guided practice and the quiz. */
export function GreetingsExercise({
  words,
  locale,
  onFinish,
}: {
  words: Word[];
  locale: Locale;
  onFinish: () => void;
}) {
  const [direction, setDirection] = useState<Direction>("en-pt");
  const [queue, setQueue] = useState(words);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [replay, setReplay] = useState(0);
  const [audioProblem, setAudioProblem] = useState(false);
  const [automatic, setAutomatic] = useGreetingsAutoMic();
  const [autoRequest, setAutoRequest] = useState(0);
  const requestNumber = useRef(0);
  const [readyTurn, setReadyTurn] = useState<string | null>(null);
  const automaticRef = useRef(automatic);
  automaticRef.current = automatic;
  const openMic = () => { if (automaticRef.current) setAutoRequest(++requestNumber.current); };
  const stopAudio = useRef<(() => void) | undefined>(undefined);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const introduced = useRef(new Set<Direction>());
  const word = queue[index];
  const turn = `${direction}-${index}-${word?.id}-${replay}`;
  const lang = speechLang("pt", locale);

  useEffect(() => {
    if (!word || feedback !== null) return;
    setReadyTurn(null);
    setAutoRequest(0);
    setAudioProblem(false);
    const needsIntroduction = !introduced.current.has(direction);
    const parts: SpokenPart[] = [
      ...(needsIntroduction
        ? [guide(direction === "en-pt" ? GREETINGS_EXERCISE_EN_PT : GREETINGS_EXERCISE_PT_EN, lang)]
        : []),
      ...(direction === "en-pt"
        ? [{ text: word.en, lang: "en-US", natural: true, brisk: true }]
        : [{ text: ptOf(word, locale), lang }]),
    ];
    // Mark the instructions as heard only once they actually finish (a remount/StrictMode rerun must not skip them).
    const stop = speakSequence(parts, {
      onEnd: () => { introduced.current.add(direction); setReadyTurn(turn); openMic(); },
      onError: () => { setAudioProblem(true); setReadyTurn(null); setAutoRequest(0); },
    });
    stopAudio.current = stop;
    return () => stop();
  }, [direction, index, word?.id, feedback, replay, lang]);

  useEffect(
    () => () => {
      stopAudio.current?.();
      clearTimeout(feedbackTimer.current);
    },
    [],
  );

  if (!word) return null;

  const resetTurn = () => {
    setAutoRequest(0);
    setFeedback(null);
    setHeard(null);
    setRevealed(false);
  };

  const advance = (ok: boolean) => {
    if (ok) {
      if (index + 1 < queue.length) {
        setIndex((value) => value + 1);
        resetTurn();
        return;
      }
      if (direction === "en-pt") {
        setDirection("pt-en");
        setQueue(words);
        setIndex(0);
        resetTurn();
        return;
      }
      onFinish();
      return;
    }
    // Keep the same visible position: the next item comes now and the miss returns just after it.
    setQueue((current) => greetingsRetryQueue(current, index));
    setReplay((value) => value + 1);
    resetTurn();
  };

  const answer = (alternatives: string[]) => {
    if (!alternatives.length || feedback !== null) return;
    introduced.current.add(direction);
    setAutoRequest(0);
    const ok = direction === "en-pt"
      ? matchKind(alternatives, ptAnswers(word)) !== "wrong"
      : classOnePracticeMatches(alternatives, word.en, enAnswers(word).slice(1));
    setHeard(alternatives[0] ?? null);
    setFeedback(ok);
    feedbackTimer.current = setTimeout(() => {
      const stop = speakSequence(
        [guide(ok ? CLASS_ONE_GENERIC.correct : CLASS_ONE_GENERIC.wrongPractice, lang)],
        { onEnd: () => advance(ok), onError: () => advance(ok) },
      );
      stopAudio.current = stop;
    }, 0);
  };

  const help = () => {
    setRevealed(true);
    setReadyTurn(null);
    setAutoRequest(0);
    stopAudio.current?.();
    stopAudio.current = speakSequence([{ text: word.en, lang: "en-US", natural: true, brisk: true }], {
      onEnd: () => { setReadyTurn(turn); openMic(); },
      onError: () => setAudioProblem(true),
    });
  };

  return (
    <section
      className="greetings-exercise flex min-h-0 flex-1 flex-col"
      data-greetings-exercise={direction}
      data-testid="greetings-exercise"
      data-exercise-word={word.id}
    >
      <div className="greetings-exercise-heading">
        <span><ArrowLeftRight aria-hidden="true" /> {ui(`Exercício ${direction === "en-pt" ? "1" : "2"} de 2`)}</span>
        <strong>{direction === "en-pt" ? ui("Inglês → Português") : ui("Português → Inglês")}</strong>
      </div>
      <div className="greetings-exercise-progress" aria-label={ui(`Expressão ${Math.min(index + 1, queue.length)} de ${queue.length}`)}>
        <span style={{ transform: `scaleX(${index / Math.max(queue.length, 1)})` }} />
      </div>
      <p className="greetings-exercise-count">{ui(`Expressão ${Math.min(index + 1, queue.length)} de ${queue.length}`)}</p>

      <div className="greetings-exercise-card">
        <p>{direction === "en-pt" ? ui("Ouve e diz o significado em português") : ui("Ouve e diz esta expressão em inglês")}</p>
        <h2>{direction === "en-pt" ? word.en : ptOf(word, locale)}</h2>
        {direction === "en-pt" ? (
          <>
            <small aria-label={ui("Como se lê")}>🗣️ {pronunciationGuide(word.en)}</small>
            <Button type="button" variant="secondary" size="sm" onClick={() => setReplay((value) => value + 1)}>
              <Volume2 /> {ui("Ouvir em inglês")}
            </Button>
          </>
        ) : (
          <>
          <Button type="button" variant="secondary" size="sm" onClick={() => setReplay((value) => value + 1)}>
            <Volume2 /> {ui("Ouvir em português")}
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={help} aria-expanded={revealed}>
            <Eye /> {ui("Ver e ouvir a resposta")}
          </Button>
          </>
        )}
        {direction === "pt-en" && revealed && (
          <div className="greetings-exercise-answer" data-testid="greetings-answer-help">
            <strong>{word.en}</strong>
            <small aria-label={ui("Como se lê")}>🗣️ {pronunciationGuide(word.en)}</small>
          </div>
        )}
      </div>

      <div className="greetings-exercise-feedback" aria-live="polite">
        {feedback !== null && (
          <p role="status" data-correct={feedback}>
            {feedback ? <Check /> : <X />}
            {feedback ? ui("Muito bem!") : ui("Esta expressão volta já a seguir.")}
          </p>
        )}
        {heard && <small>{ui("Ouvi:")} “{heard}”</small>}
        {audioProblem && <Button variant="secondary" size="sm" onClick={() => setReplay(value => value + 1)}><Volume2 />{ui("Tentar ouvir de novo")}</Button>}
      </div>

      <div className="greetings-exercise-mic-zone">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={automatic}
          onClick={() => { setAutomatic((value) => !value); setAutoRequest(0); }}
        >
          <Mic className="h-4 w-4" />
          {automatic ? ui("Microfone automático ligado") : ui("Ativar microfone automático")}
        </Button>
        {feedback === null && (
          <MicButton
            disabled={readyTurn !== turn}
            autoStart={automatic && readyTurn === turn ? autoRequest : 0}
            key={turn}
            lang={direction === "en-pt" ? lang : "en-US"}
            onResult={answer}
            compact
            className="greetings-exercise-mic"
          />
        )}
        {feedback === null && (
          <button
            type="button"
            onClick={() => { cancelSpeech(); advance(true); }}
            className="text-xs text-muted-foreground underline-offset-2 hover:underline"
          >
            {ui("Agora não posso falar · continuar")}
          </button>
        )}
      </div>
    </section>
  );
}
