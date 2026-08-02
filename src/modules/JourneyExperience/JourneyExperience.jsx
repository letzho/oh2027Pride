import { useCallback, useState } from 'react';
import BodyHotspots from '../BodyHotspots';
import styles from './JourneyExperience.module.css';

export default function JourneyExperience({ profile, onBack }) {
  const [hoveredStage, setHoveredStage] = useState(null);

  const handleStageHover = useCallback((stageId) => {
    setHoveredStage(stageId);
  }, []);

  return (
    <div className={styles.experience}>
      <nav className={styles.topBar}>
        <button type="button" className={styles.backBtn} onClick={onBack}>
          ← Profiles
        </button>
        <div className={styles.profileMeta}>
          <strong>{profile.name}</strong>
          <span>{profile.title}</span>
        </div>
      </nav>

      <section className={styles.arSection} aria-label="AR body map">
        <BodyHotspots
          image={profile.image}
          stages={profile.stages}
          activeStage={hoveredStage}
          onStageHover={handleStageHover}
        />
        <p className={styles.hint}>Hover a label or body area to see details</p>
      </section>
    </div>
  );
}
