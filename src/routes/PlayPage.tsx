import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Icon } from "../components/Icon";
import { hijaiyahLetters } from "../features/hijaiyah/letters";
import { words } from "../features/play/words";
import { useCue } from "../lib/audio";

const letters = hijaiyahLetters.filter((letter) => letter.kind === "letter");

function shuffle(items: number[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const pick = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[pick]] = [copy[pick], copy[i]];
  }
  return copy;
}

function newSet(arabic: boolean) {
  const pool = [...(arabic ? letters : words).keys()];
  return shuffle(pool).slice(0, 3).map((target) => {
    const others = shuffle(pool.filter((index) => index !== target));
    return { target, choices: shuffle([target, ...others.slice(0, 2)]) };
  });
}

function Sample({ arabic, index }: { arabic: boolean; index: number }) {
  if (arabic) return <span className="glyph" lang="ar" dir="rtl">{letters[index].glyph}</span>;
  const position = (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%";
  return <span className="picture" aria-hidden="true" style={{ backgroundPosition: position }} />;
}

function Round({ arabic }: { arabic: boolean }) {
  const [questions, setQuestions] = useState(() => newSet(arabic));
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number>();
  const [hint, setHint] = useState(false);
  const cue = useCue();
  const listen = useRef<HTMLButtonElement>(null);
  const closing = useRef<HTMLHeadingElement>(null);
  const done = step === questions.length;

  function advance() {
    cue.stop();
    setHint(false);
    setAnswer(undefined);
    if (done) {
      setQuestions(newSet(arabic));
      setStep(0);
    } else {
      setStep(step + 1);
      if (step + 1 === questions.length) cue.play("id/selesai");
    }
    requestAnimationFrame(() => (closing.current ?? listen.current)?.focus());
  }

  if (done) return (
    <section className="finish">
      <div className="collected">{questions.map(({ target }) => <Sample key={target} arabic={arabic} index={target} />)}</div>
      <h1 tabIndex={-1} ref={closing}>Tiga tebakan selesai!</h1>
      <p>Yuk, istirahat dulu.</p>
      <div className="actions">
        <Link className="primary" to="/"><Icon name="home" />Ke beranda</Link>
        <button type="button" className="secondary" onClick={advance}><Icon name="again" />Main lagi</button>
      </div>
    </section>
  );

  const { target, choices } = questions[step];
  const name = (index: number) => arabic ? letters[index].name : words[index].name;
  const clip = arabic ? "huruf/" + letters[target].id : "id/" + words[target].name;
  const correct = answer === target;
  const show = hint || cue.error || answer !== undefined;
  const syllables = arabic ? [] : words[target].parts;

  function choose(index: number) {
    if (correct) return;
    setAnswer(index);
    cue.play(index === target ? "id/cocok" : "id/coba");
  }

  return (
    <section className="round-panel" aria-labelledby="game-title">
      <div className="steps" aria-label={"Tebakan " + (step + 1) + " dari 3"}>
        {questions.map(({ target }, i) => (
          <span key={target} aria-current={i === step ? "step" : undefined} className={i < step || (i === step && correct) ? "passed" : ""}>
            {i < step || (i === step && correct) ? <Icon name="check" /> : i + 1}
          </span>
        ))}
      </div>
      <h1 id="game-title">{arabic ? "Huruf yang mana?" : "Gambar yang mana?"}</h1>
      <div className="prompt">
        <button className="primary" type="button" ref={listen} onClick={() => cue.play(clip)}>
          <Icon name="sound" />Dengarkan
        </button>
        {show ? (
          <span className="hint" role="img" aria-label={"Contoh " + name(target)}><Sample arabic={arabic} index={target} /></span>
        ) : (
          <button className="text-link" type="button" onClick={() => setHint(true)}><Icon name="search" />Lihat contoh</button>
        )}
      </div>
      <div className="answers">
        {choices.map((index) => (
          <button key={index} type="button" aria-label={"Pilih " + name(index)} aria-disabled={correct}
            className={answer === index ? correct ? "matched" : "retry" : ""} onClick={() => choose(index)}>
            <Sample arabic={arabic} index={index} />
            {answer === index && <Icon name={correct ? "check" : "again"} />}
          </button>
        ))}
      </div>
      <p role="status" className="feedback">{correct ? "Betul! Ini " + name(target) + "." : answer !== undefined ? "Coba lagi, yuk. Cari yang sama." : show ? "Cari yang sama, yuk!" : "Dengarkan, lalu pilih satu."}</p>
      {cue.error && <p role="alert">Suara belum terdengar. Cocokkan dengan contoh di atas.</p>}
      {correct && (
        <div className="answer-tools">
          {!arabic && (
            <div className="syllables" role="group" aria-label="Dengar suku kata">
              {syllables.map((part, i) => (
                <button type="button" className="secondary" key={i} aria-label={"Suku kata " + (i + 1) + ", " + part}
                  onClick={() => cue.play("id/" + part)}><Icon name="sound" />{part}</button>
              ))}
            </div>
          )}
          <button type="button" className="primary" onClick={advance}>{step === 2 ? "Selesai" : "Lanjut"} <Icon name="next" /></button>
        </div>
      )}
    </section>
  );
}

export function PlayPage() {
  const [params, setParams] = useSearchParams();
  const arabic = params.get("jenis") === "huruf";
  return (
    <main className="wrap play-page" tabIndex={-1}>
      <div className="game-mode segments" role="group" aria-label="Pilih permainan">
        <button type="button" aria-pressed={!arabic} onClick={() => setParams({})}>
          <span className="picture" aria-hidden="true" />Gambar
        </button>
        <button type="button" aria-pressed={arabic} onClick={() => setParams({ jenis: "huruf" })}>
          <span className="choice-1 spot" aria-hidden="true" />Hijaiyah
        </button>
      </div>
      <Round arabic={arabic} key={arabic ? "huruf" : "gambar"} />
    </main>
  );
}
