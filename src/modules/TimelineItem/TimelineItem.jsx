import { forwardRef, useEffect, useRef } from 'react';
import { STAGE_META } from '../../data/journeyStages';
import styles from './TimelineItem.module.css';

const TimelineItem = forwardRef(function TimelineItem(
  { stage, isActive, onVisible },
  forwardedRef,
) {
  const localRef = useRef(null);
  const meta = STAGE_META[stage.id];

  useEffect(() => {
    const node = localRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          onVisible(stage.id);
        }
      },
      { threshold: [0.5], rootMargin: '-20% 0px -20% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [stage.id, onVisible]);

  const setRef = (node) => {
    localRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  return (
    <article
      ref={setRef}
      id={`stage-${stage.id}`}
      className={`${styles.item} ${isActive ? styles.active : ''}`}
      style={{
        '--stage-color': meta.color,
        '--stage-glow': meta.glow,
      }}
    >
      <div className={styles.marker}>
        <span className={styles.icon}>{meta.icon}</span>
      </div>
      <div className={styles.content}>
        <time className={styles.year}>{stage.year}</time>
        <h3 className={styles.title}>{stage.title}</h3>
        <p className={styles.intro}>{stage.intro}</p>
        <p className={`${styles.detail} ${isActive ? styles.detailVisible : ''}`}>
          {stage.detail}
        </p>
      </div>
    </article>
  );
});

export default TimelineItem;
