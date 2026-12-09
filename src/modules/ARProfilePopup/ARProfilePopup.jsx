import styles from './ARProfilePopup.module.css';

export default function ARProfilePopup({ target, onEnter, onClose }) {
  const { label, icon, color } = target;

  if (target.kind === 'info') {
    const { title, subtitle, text } = target.info;
    return (
      <div className={styles.overlay} role="dialog" aria-modal="true">
        <div
          className={styles.card}
          style={{ '--accent': color, '--glow': `${color}66` }}
        >
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
            ✕
          </button>

          <div className={styles.badge}>
            <span>{icon}</span>
            {label}
          </div>

          <div className={styles.stage3d}>
            <div className={styles.rig}>
              <div className={`${styles.portrait} ${styles.crest}`}>
                <span className={styles.crestMark} aria-hidden="true">🦁</span>
                <span className={styles.slab} aria-hidden="true" />
              </div>
              <div className={styles.floorShadow} aria-hidden="true" />
            </div>
          </div>

          <h2 className={styles.name}>{title}</h2>
          <p className={styles.role}>{subtitle}</p>
          <p className={styles.infoText}>{text}</p>
        </div>
      </div>
    );
  }

  const { profile } = target;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div
        className={styles.card}
        style={{ '--accent': color, '--glow': `${color}66` }}
      >
        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div className={styles.badge}>
          <span>{icon}</span>
          {label}
        </div>

        <div className={styles.stage3d}>
          <div className={styles.rig}>
            <div className={styles.portrait}>
              <img src={profile.image} alt={profile.name} className={styles.avatar} />
              <span className={styles.slab} aria-hidden="true" />
            </div>
            <div className={styles.floorShadow} aria-hidden="true" />
          </div>
        </div>

        <h2 className={styles.name}>{profile.name}</h2>
        <p className={styles.role}>{profile.title}</p>
        <blockquote className={styles.quote}>&ldquo;{profile.quote}&rdquo;</blockquote>

        {onEnter && (
          <button type="button" className={styles.enterBtn} onClick={onEnter}>
            Enter AR Journey →
          </button>
        )}
      </div>
    </div>
  );
}
