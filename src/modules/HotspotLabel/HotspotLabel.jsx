import { STAGE_META } from '../../data/journeyStages';
import styles from './HotspotLabel.module.css';

export default function HotspotLabel({ stageId, isActive, side, onHover }) {
  const meta = STAGE_META[stageId];

  return (
    <span
      className={`${styles.label} ${styles[side]} ${isActive ? styles.active : ''}`}
      style={{
        '--stage-color': meta.color,
        '--stage-glow': meta.glow,
      }}
      onMouseEnter={() => onHover?.(stageId)}
      role="presentation"
    >
      <span className={styles.icon}>{meta.icon}</span>
      <strong>{meta.label}</strong>
    </span>
  );
}
