import { STAGE_META, STAGE_ORDER } from '../../data/journeyStages';
import styles from './StageFullPage.module.css';

export default function StageFullPage({ profile, stageId, onClose, onNavigate }) {
  const stage = profile.stages.find((s) => s.id === stageId);
  if (!stage) return null;

  const meta = STAGE_META[stage.id];
  const currentIndex = STAGE_ORDER.indexOf(stageId);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < STAGE_ORDER.length - 1;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div
        className={styles.page}
        style={{
          '--stage-color': meta.color,
          '--stage-glow': meta.glow,
        }}
      >
        <header className={styles.header}>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
            ✕
          </button>
          <span className={styles.profileName}>{profile.name}</span>
        </header>

        <div className={styles.body}>
          <span className={styles.icon}>{meta.icon}</span>
          <time className={styles.year}>{stage.year}</time>
          <h2 className={styles.stageLabel}>{meta.label}</h2>
          <h3 className={styles.title}>{stage.title}</h3>
          <p className={styles.intro}>{stage.intro}</p>
          <p className={styles.detail}>{stage.detail}</p>
        </div>

        <nav className={styles.nav}>
          <button
            type="button"
            className={styles.navBtn}
            disabled={!hasPrev}
            onClick={() => onNavigate(STAGE_ORDER[currentIndex - 1])}
          >
            ← Prev
          </button>
          <span className={styles.dots}>
            {STAGE_ORDER.map((id) => (
              <span
                key={id}
                className={`${styles.dot} ${id === stageId ? styles.dotActive : ''}`}
                style={id === stageId ? { background: meta.color } : undefined}
              />
            ))}
          </span>
          <button
            type="button"
            className={styles.navBtn}
            disabled={!hasNext}
            onClick={() => onNavigate(STAGE_ORDER[currentIndex + 1])}
          >
            Next →
          </button>
        </nav>
      </div>
    </div>
  );
}
