import { profiles } from '../../data/profiles';
import styles from './ProfileSelector.module.css';

export default function ProfileSelector({ onSelect }) {
  return (
    <section className={styles.selector}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Augmented Reality Experience</p>
        <h1 className={styles.title}>
          Entrepreneurship <span className={styles.highlight}>Journey</span>
        </h1>
        <p className={styles.subtitle}>
          Choose a founder profile to explore their path from vision to impact
        </p>
      </header>

      <div className={styles.cards}>
        {profiles.map((profile) => (
          <button
            key={profile.id}
            type="button"
            className={styles.card}
            onClick={() => onSelect(profile)}
          >
            <div className={styles.cardGlow} />
            <div className={styles.imageWrap}>
              <img src={profile.image} alt={profile.name} className={styles.avatar} />
              <div className={styles.scanRing} />
            </div>
            <div className={styles.cardBody}>
              <h2 className={styles.name}>{profile.name}</h2>
              <p className={styles.role}>{profile.title}</p>
              <p className={styles.quote}>&ldquo;{profile.quote}&rdquo;</p>
              <span className={styles.cta}>Enter AR Journey →</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
