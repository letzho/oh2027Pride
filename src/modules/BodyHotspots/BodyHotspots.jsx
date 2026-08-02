import { useMemo } from 'react';
import { STAGE_ORDER, STAGE_META, HOTSPOT_LAYOUT, BODY_ZONES } from '../../data/journeyStages';
import HotspotLabel from '../HotspotLabel';
import StagePopover from '../StagePopover';
import styles from './BodyHotspots.module.css';

export default function BodyHotspots({
  image,
  stages,
  activeStage,
  onStageHover,
}) {
  const stageMap = useMemo(
    () => Object.fromEntries(stages.map((s) => [s.id, s])),
    [stages],
  );

  const hoveredStageData = activeStage ? stageMap[activeStage] : null;

  return (
    <div className={styles.viewport}>
      <div className={styles.phoneFrame}>
        <div className={styles.phoneHeader}>
          <span className={styles.arBadge}>AR VIEW</span>
          <span className={styles.liveDot} />
        </div>

        <div
          className={`${styles.scene} ${hoveredStageData ? styles.sceneWithInfo : ''}`}
          onMouseLeave={() => onStageHover(null)}
        >
          <div className={styles.imageArea}>
            <img src={image} alt="Entrepreneur profile" className={styles.profileImage} />

            <svg className={styles.connectorSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
              {STAGE_ORDER.map((id) => {
                const spot = HOTSPOT_LAYOUT[id];
                const isActive = activeStage === id;
                const color = STAGE_META[id].color;

                return (
                  <g key={id}>
                    <line
                      x1={spot.x}
                      y1={spot.y}
                      x2={spot.labelX}
                      y2={spot.labelY}
                      stroke={isActive ? color : 'rgba(255,255,255,0.25)'}
                      strokeWidth={isActive ? 0.35 : 0.2}
                    />
                    <circle
                      cx={spot.x}
                      cy={spot.y}
                      r={isActive ? 1.6 : 1.1}
                      fill={isActive ? color : 'rgba(255,255,255,0.5)'}
                      style={{ '--dot-color': color }}
                    />
                  </g>
                );
              })}
            </svg>

            {STAGE_ORDER.map((id) => {
              const spot = HOTSPOT_LAYOUT[id];
              const zone = BODY_ZONES[id];
              const meta = STAGE_META[id];
              const isActive = activeStage === id;

              return (
                <div key={id}>
                  <div
                    className={`${styles.bodyZone} ${isActive ? styles.bodyZoneActive : ''}`}
                    style={{
                      left: `${zone.x - zone.w / 2}%`,
                      top: `${zone.y - zone.h / 2}%`,
                      width: `${zone.w}%`,
                      height: `${zone.h}%`,
                      '--stage-color': meta.color,
                      '--stage-glow': meta.glow,
                    }}
                    onMouseEnter={() => onStageHover(id)}
                  />

                  <div
                    className={styles.labelAnchor}
                    style={{ left: `${spot.labelX}%`, top: `${spot.labelY}%` }}
                  >
                    <HotspotLabel
                      stageId={id}
                      isActive={isActive}
                      side={spot.labelSide}
                      onHover={onStageHover}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {hoveredStageData && (
            <div className={styles.infoDock}>
              <StagePopover stage={hoveredStageData} />
            </div>
          )}

          <div className={styles.phoneFooter}>
            <span className={styles.footerIcon}>◉</span>
            <span className={styles.footerIcon}>▣</span>
          </div>
        </div>
      </div>
    </div>
  );
}
