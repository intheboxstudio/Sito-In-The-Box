import { Fragment } from "react";

/**
 * A headline that arrives a word at a time, each one rising out from under its
 * own edge. The clip sits on the word and not on the line, so the head still
 * wraps wherever the measure asks it to.
 *
 * The motion is pure CSS, driven by the .is-in class the reveal observer adds,
 * so the words are simply there with scripting off.
 */
export default function Words({ text, step = 55 }: { text: string; step?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="w" style={{ ["--d" as string]: `${i * step}ms` }}>
            <span>{word}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
