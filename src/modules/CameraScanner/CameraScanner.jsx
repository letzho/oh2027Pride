import { useCallback, useEffect, useRef, useState } from 'react';
import { SHAPE_ORDER, SHAPE_TARGETS } from '../../data/shapeProfiles';
import { detectShapeFromFrame } from './shapeDetector';
import ARProfilePopup from '../ARProfilePopup';
import styles from './CameraScanner.module.css';

const HOLD_FRAMES = 8;
const DETECT_EVERY = 3;

export default function CameraScanner({ onProfileSelect }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const holdRef = useRef({ shape: null, count: 0 });
  const pausedRef = useRef(false);
  const frameRef = useRef(0);

  const [cameraOn, setCameraOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [detectedShape, setDetectedShape] = useState(null);
  const [activePopup, setActivePopup] = useState(null);
  const [foundShapes, setFoundShapes] = useState([]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
    setScanning(false);
  }, []);

  const runDetection = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState < 2 || pausedRef.current) {
      rafRef.current = requestAnimationFrame(runDetection);
      return;
    }

    frameRef.current += 1;

    if (frameRef.current % DETECT_EVERY === 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(video, 0, 0);

      const shape = detectShapeFromFrame(canvas);

      if (shape && shape === holdRef.current.shape) {
        holdRef.current.count += 1;
      } else {
        holdRef.current = { shape, count: shape ? 1 : 0 };
      }

      if (holdRef.current.count >= HOLD_FRAMES && shape) {
        setDetectedShape(shape);
        setFoundShapes((prev) => (prev.includes(shape) ? prev : [...prev, shape]));
        setActivePopup(SHAPE_TARGETS[shape]);
        pausedRef.current = true;
        holdRef.current = { shape: null, count: 0 };
      }
    }

    rafRef.current = requestAnimationFrame(runDetection);
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();

      setCameraOn(true);
      setScanning(true);
      holdRef.current = { shape: null, count: 0 };
      frameRef.current = 0;
      rafRef.current = requestAnimationFrame(runDetection);
    } catch (err) {
      setError(
        err.name === 'NotAllowedError'
          ? 'Camera access denied. Please allow camera permission in your browser settings.'
          : err.message || 'Could not start camera.',
      );
    } finally {
      setLoading(false);
    }
  }, [runDetection]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const handleEnterJourney = (profile) => {
    stopCamera();
    onProfileSelect(profile);
  };

  const dismissPopup = () => {
    setActivePopup(null);
    setDetectedShape(null);
    pausedRef.current = false;
  };

  return (
    <section className={styles.scanner}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>WebAR Shape Scanner</p>
        <h1 className={styles.title}>
          Scan a Shape, <span className={styles.highlight}>Meet a Founder</span>
        </h1>
        <p className={styles.subtitle}>
          Point your camera at a triangle, rectangle, or circle to unlock an AR entrepreneurship journey
        </p>
      </header>

      <div className={styles.shapeGuide}>
        {SHAPE_ORDER.map((id) => {
          const target = SHAPE_TARGETS[id];
          const found = foundShapes.includes(id);
          return (
            <div
              key={id}
              className={`${styles.shapeCard} ${found ? styles.shapeFound : ''}`}
              style={{ '--shape-color': target.color }}
            >
              <span className={styles.shapeIcon}>{target.icon}</span>
              <strong>{target.label}</strong>
              <span className={styles.shapeName}>{target.profile.name}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.viewfinder}>
        {!cameraOn && (
          <div className={styles.placeholder}>
            <span className={styles.camIcon}>📷</span>
            <p>Camera off — tap the button below to start scanning</p>
          </div>
        )}

        <video
          ref={videoRef}
          className={`${styles.video} ${cameraOn ? styles.videoLive : ''}`}
          playsInline
          muted
        />
        <canvas ref={canvasRef} className={styles.hiddenCanvas} />

        {cameraOn && (
          <>
            <div className={styles.scanOverlay}>
              <span className={`${styles.corner} ${styles.tl}`} />
              <span className={`${styles.corner} ${styles.tr}`} />
              <span className={`${styles.corner} ${styles.bl}`} />
              <span className={`${styles.corner} ${styles.br}`} />
            </div>
            <div className={styles.scanStatus}>
              {scanning && !activePopup && (
                <span className={styles.pulse}>
                  {detectedShape ? `Detected: ${detectedShape}…` : 'Scanning for shapes…'}
                </span>
              )}
            </div>
          </>
        )}

        {activePopup && (
          <ARProfilePopup
            target={activePopup}
            onEnter={() => handleEnterJourney(activePopup.profile)}
            onClose={dismissPopup}
          />
        )}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.controls}>
        {!cameraOn ? (
          <button type="button" className={styles.camBtn} onClick={startCamera} disabled={loading}>
            {loading ? 'Starting camera…' : '▶ Turn On Camera'}
          </button>
        ) : (
          <button type="button" className={styles.stopBtn} onClick={stopCamera}>
            ■ Stop Camera
          </button>
        )}
      </div>
    </section>
  );
}
