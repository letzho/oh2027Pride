import { HOTSPOTS } from '../../data/hotspots';
import { POSTER_SRC, SLOTS, ZONE_MARKERS } from '../../data/poster';
import { studentProblems } from '../../data/students';
import styles from './DotPicker.module.css';

/** Helper page at /?dots — shows every white-dot ID and who is on it. */
export default function DotPicker() {
  const bySlot = Object.fromEntries(
    HOTSPOTS.filter((h) => h.slot).map((h) => [h.slot, h]),
  );
  const freeCount = SLOTS.filter((s) => !bySlot[s.id]).length;

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Student dots</h1>
      <p className={styles.hint}>
        Each small white dot has an ID. Put it in a student&apos;s profile.txt as, for example,{' '}
        <code>dot: F3</code>. Filled dots show the student&apos;s name; hollow ones are free.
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

      <p className={styles.muted}>
        {SLOTS.length - freeCount} of {SLOTS.length} dots taken, {freeCount} free.
      </p>

      <div className={styles.poster}>
        <img src={POSTER_SRC} alt="Mountain poster" className={styles.image} draggable="false" />

        {ZONE_MARKERS.map((zone) => (
          <span
            key={zone.id}
            className={styles.zoneLabel}
            style={{ left: `${zone.x * 100}%`, top: `${zone.y * 100}%`, '--neon': zone.color }}
          >
            {zone.text}
          </span>
        ))}

        {SLOTS.map((slot) => {
          const hotspot = bySlot[slot.id];
          return (
            <span
              key={slot.id}
              className={`${styles.dot} ${hotspot ? styles.taken : styles.free}`}
              style={{ left: `${slot.x * 100}%`, top: `${slot.y * 100}%`, '--dot': hotspot?.color ?? '#fff' }}
            >
              <span className={styles.dotLabel}>
                <strong>{slot.id}</strong>
                {hotspot ? ` ${hotspot.profile.name}` : ''}
              </span>
            </span>
          );
        })}
      </div>
    </section>
  );
}
