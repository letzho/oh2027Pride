import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import TimelineItem from '../TimelineItem';
import styles from './Timeline.module.css';

const Timeline = forwardRef(function Timeline({ profile, activeStage, onStageChange }, ref) {
  const itemRefs = useRef({});

  useImperativeHandle(ref, () => ({
    scrollToStage: (stageId) => {
      itemRefs.current[stageId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
  }));

  const handleVisible = useCallback(
    (stageId) => onStageChange(stageId),
    [onStageChange],
  );

  return (
    <aside className={styles.panel}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Meet</p>
        <h2 className={styles.name}>{profile.name}</h2>
        <p className={styles.role}>{profile.title}</p>
        <blockquote className={styles.quote}>&ldquo;{profile.quote}&rdquo;</blockquote>
      </header>

      <div className={styles.timeline}>
        <div className={styles.line} aria-hidden="true" />
        {profile.stages.map((stage) => (
          <TimelineItem
            key={stage.id}
            ref={(node) => { itemRefs.current[stage.id] = node; }}
            stage={stage}
            isActive={activeStage === stage.id}
            onVisible={handleVisible}
          />
        ))}
      </div>

      <footer className={styles.lesson}>
        <span className={styles.lessonIcon}>★</span>
        <div>
          <strong>My Lesson</strong>
          <p>{profile.lesson}</p>
        </div>
      </footer>
    </aside>
  );
});

export default Timeline;
