import { useState } from 'react';
import { HOTSPOTS } from '../../data/hotspots';
import { studentProblems } from '../../data/students';
import styles from './DotPicker.module.css';

const POSTER_SRC = '/targets/mountain.jpeg';

/** Helper page at /?dots — click the poster to get a "dot:" line for profile.txt. */
export default function DotPicker() {
  const [picked, setPicked] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setPicked({ x: x.toFixed(1), y: y.toFixed(1) });
    setCopied(false);
  };

  const line = picked ? `dot: ${picked.x}, ${picked.y}` : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(line);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Dot picker</h1>
      <p className={styles.hint}>
        Click where a student&apos;s dot should go, then copy the line into their profile.txt.
        Existing dots are shown with their names.
      </p>

      {studentProblems.length > 0 && (
        <div className={styles.problems}>
          <strong>These student folders were skipped:</strong>
          <ul>
            {studentProblems.map(({ folder, problems }) => (
              <li key={folder}>
                <code>students/{folder}</code>: {problems.join('; ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.result}>
        {line ? (
          <>
            <code className={styles.line}>{line}</code>
            <button type="button" className={styles.copyBtn} onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </>
        ) : (
          <span className={styles.muted}>No spot picked yet</span>
        )}
      </div>

      <div className={styles.poster} onClick={handleClick}>
        <img src={POSTER_SRC} alt="Mountain poster" className={styles.image} draggable="false" />
        {HOTSPOTS.map((hotspot) => (
          <span
            key={hotspot.id}
            className={styles.dot}
            style={{ left: `${hotspot.x * 100}%`, top: `${hotspot.y * 100}%`, '--dot': hotspot.color }}
          >
            <span className={styles.dotLabel}>{hotspot.profile?.name ?? hotspot.label}</span>
          </span>
        ))}
        {picked && (
          <span className={styles.picked} style={{ left: `${picked.x}%`, top: `${picked.y}%` }} />
        )}
      </div>

      <p className={styles.muted}>{HOTSPOTS.length - 1} students loaded.</p>
    </section>
  );
}
