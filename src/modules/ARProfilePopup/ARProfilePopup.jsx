import styles from './ARProfilePopup.module.css';

export default function ARProfilePopup({ target, onEnter, onClose }) {
  const { profile, label, icon, color } = target;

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
          {label} Detected
        </div>

        <div className={styles.avatarWrap}>
          <img src={profile.image} alt={profile.name} className={styles.avatar} />
          <div className={styles.scanRing} />
        </div>

        <h2 className={styles.name}>{profile.name}</h2>
        <p className={styles.role}>{profile.title}</p>
        <blockquote className={styles.quote}>&ldquo;{profile.quote}&rdquo;</blockquote>

        <button type="button" className={styles.enterBtn} onClick={onEnter}>
          Enter AR Journey →
        </button>
      </div>
    </div>
  );
}
