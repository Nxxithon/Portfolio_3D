import { useState } from 'react';

const WORDS = ['THREE', 'WEBGL', 'PIXEL', 'VOXEL', 'REACT', 'FRAME', 'SCENE'];
const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export function NxxordleApp() {
  const [wordIdx, setWordIdx] = useState(0);
  const target = WORDS[wordIdx % WORDS.length];
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');

  const won = guesses.includes(target);
  const lost = !won && guesses.length >= 6;

  const pressLetter = (ch: string) => {
    if (won || lost) return;
    if (ch === 'BACK') {
      setCurrent((prev) => prev.slice(0, -1));
      return;
    }
    if (ch === 'ENTER') {
      if (current.length !== 5) return;
      setGuesses((prev) => [...prev, current]);
      setCurrent('');
      return;
    }
    if (current.length < 5) {
      setCurrent((prev) => prev + ch);
    }
  };

  const resetGame = () => {
    setWordIdx((i) => i + 1);
    setGuesses([]);
    setCurrent('');
  };

  const tileClass = (letter: string, pos: number) => {
    if (target[pos] === letter) return 'correct';
    if (target.includes(letter)) return 'present';
    return 'absent';
  };

  return (
    <div className="h1-wordle">
      <div className="h1-wordle-head">
        <div>
          <strong>NXXORDLE</strong>
          <span>5-letter creative dev puzzle</span>
        </div>
        <button type="button" className="h1-btn-ghost" onClick={resetGame}>
          New Word ↻
        </button>
      </div>

      <div className="h1-wordle-board">
        {[0, 1, 2, 3, 4, 5].map((rowIdx) => {
          const submitted = guesses[rowIdx];
          const isCurrent = rowIdx === guesses.length && !won && !lost;
          const text = submitted ?? (isCurrent ? current : '');
          return (
            <div key={rowIdx} className="h1-wordle-row">
              {[0, 1, 2, 3, 4].map((colIdx) => {
                const ch = text[colIdx] ?? '';
                const stateClass = submitted ? tileClass(ch, colIdx) : '';
                return (
                  <div
                    key={colIdx}
                    className={`h1-wordle-tile ${stateClass}`}
                  >
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {(won || lost) && (
        <div className="h1-wordle-status">
          {won
            ? `Solved in ${guesses.length}/6! 🎉`
            : `Answer was ${target} — try another!`}
        </div>
      )}

      <div className="h1-wordle-kb">
        {KEY_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="h1-kb-row">
            {rIdx === 2 && (
              <button
                type="button"
                className="wide"
                onClick={() => pressLetter('ENTER')}
              >
                ENTER
              </button>
            )}
            {row.split('').map((ch) => (
              <button key={ch} type="button" onClick={() => pressLetter(ch)}>
                {ch}
              </button>
            ))}
            {rIdx === 2 && (
              <button
                type="button"
                className="wide"
                onClick={() => pressLetter('BACK')}
              >
                ⌫
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
