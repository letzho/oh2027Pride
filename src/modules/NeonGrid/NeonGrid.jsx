import styles from './NeonGrid.module.css';

export default function NeonGrid() {
  return (
    <div className={styles.grid} aria-hidden="true">
      <div className={styles.scanlines} />
      <div className={styles.glowOrb1} />
      <div className={styles.glowOrb2} />
    </div>
  );
}
