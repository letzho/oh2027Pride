import { STAGE_META } from '../../data/journeyStages';
import styles from './StagePopover.module.css';

export default function StagePopover({ stage }) {
  if (!stage) return null;

  const meta = STAGE_META[stage.id];

  return (
    <div
      className={styles.panel}
      style={{
        '--stage-color': meta.color,
        '--stage-glow': meta.glow,
      }}
      role="tooltip"
    >
      <div className={styles.header}>
        <span className={styles.icon}>{meta.icon}</span>
        <div>
          <time className={styles.year}>{stage.year}</time>
          <strong className={styles.label}>{meta.label}</strong>
        </div>
      </div>
      <h3 className={styles.title}>{stage.title}</h3>
      <p className={styles.intro}>{stage.intro}</p>
      <p className={styles.detail}>{stage.detail}</p>
    </div>
  );
}
