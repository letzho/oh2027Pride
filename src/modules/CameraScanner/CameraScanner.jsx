import { useCallback, useEffect, useRef, useState } from 'react';
import { Vector3 } from 'three';
import { HOTSPOTS, ZONE_MARKERS, posterPoint } from '../../data/hotspots';
import ARProfilePopup from '../ARProfilePopup';
import styles from './CameraScanner.module.css';

const HOLD_FRAMES = 10;
const AIM_RADIUS = 56;
const TARGET_SRC = '/targets/mountain.mind';

const cameraErrorMessage = (err) => {
  if (!window.isSecureContext) {
    return 'The camera is blocked on http://. On your phone, open the https:// address from the dev server and continue past the certificate warning.';
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    return 'This browser cannot open the camera. Use Safari or Chrome, and open the https:// address.';
  }
  if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
    return 'Camera access denied. Allow the camera for this site in the browser settings, then try again.';
  }
  if (err?.name === 'NotFoundError' || err?.name === 'OverconstrainedError') {
    return 'No camera was found on this phone.';
  }
  if (err?.name === 'NotReadableError') {
    return 'The camera is already in use by another app. Close it, then try again.';
  }
  return 'Could not start the scanner. Allow the camera, then point it at the mountain poster.';
};

const openCameraPreview = async () => {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    const error = new Error(cameraErrorMessage());
    error.name = 'SecurityError';
    throw error;
  }

  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' } },
    });
  } catch (err) {
    if (err?.name === 'OverconstrainedError' || err?.name === 'NotFoundError') {
      return navigator.mediaDevices.getUserMedia({ audio: false, video: true });
    }
    throw err;
  }
};

const projectHotspot = (target, anchor, camera, width, height) => {
  if (!anchor?.visible || !width || !height) return null;

  const local = posterPoint(target);
  const point = new Vector3(local.x, local.y, local.z);
  point.applyMatrix4(anchor.group.matrix);
  point.project(camera);

  if (point.z < -1 || point.z > 1) return null;

  return {
    x: (point.x * 0.5 + 0.5) * width,
    y: (-point.y * 0.5 + 0.5) * height,
  };
};

export default function CameraScanner({ onProfileSelect }) {
  const stageRef = useRef(null);
  const sessionRef = useRef(null);
  const rafRef = useRef(null);
  const holdRef = useRef({ id: null, count: 0 });
  const popupOpenRef = useRef(false);
  const pinsKeyRef = useRef('');
  const trackedRef = useRef(false);
  const aimIdRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tracked, setTracked] = useState(false);
  const [pins, setPins] = useState([]);
  const [zones, setZones] = useState([]);
  const [aiming, setAiming] = useState(null);
  const [activePopup, setActivePopup] = useState(null);
  const [foundIds, setFoundIds] = useState([]);

  const stopLoop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const stopCamera = useCallback(() => {
    stopLoop();
    const session = sessionRef.current;
    sessionRef.current = null;
    if (session) {
      try {
        session.mindar.stop();
      } catch {
        /* camera already released */
      }
      session.mindar.renderer?.dispose?.();
    }
    if (stageRef.current) stageRef.current.replaceChildren();
    setCameraOn(false);
    pinsKeyRef.current = '';
    trackedRef.current = false;
    aimIdRef.current = null;
    setTracked(false);
    setPins([]);
    setZones([]);
    setAiming(null);
  }, []);

  const runLoop = useCallback(() => {
    const session = sessionRef.current;
    const stage = stageRef.current;

    if (session && stage) {
      const { mindar, anchor } = session;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const visible = Boolean(anchor.visible);

      const nextPins = HOTSPOTS.map((hotspot) => {
        const pos = projectHotspot(hotspot, anchor, mindar.camera, width, height);
        const label = hotspot.profile?.name ?? hotspot.info?.title ?? hotspot.label;
        return pos ? { id: hotspot.id, color: hotspot.color, label, ...pos } : null;
      }).filter(Boolean);

      let best = null;
      let bestDist = AIM_RADIUS;
      const cx = width / 2;
      const cy = height / 2;
      for (const pin of nextPins) {
        const dist = Math.hypot(pin.x - cx, pin.y - cy);
        if (dist < bestDist) {
          bestDist = dist;
          best = HOTSPOTS.find((hotspot) => hotspot.id === pin.id) ?? null;
        }
      }

      const aimedId = best?.id ?? null;
      const decorated = nextPins.map((pin) => ({ ...pin, aimed: pin.id === aimedId }));
      const nextZones = ZONE_MARKERS.map((zone) => {
        const pos = projectHotspot(zone, anchor, mindar.camera, width, height);
        return pos ? { ...zone, ...pos } : null;
      }).filter(Boolean);

      const pinKey = [
        ...decorated.map((pin) => `${pin.id}:${Math.round(pin.x)}:${Math.round(pin.y)}:${pin.aimed ? 1 : 0}`),
        ...nextZones.map((zone) => `${zone.id}:${Math.round(zone.x)}:${Math.round(zone.y)}`),
      ].join('|');
      if (pinKey !== pinsKeyRef.current) {
        pinsKeyRef.current = pinKey;
        setPins(decorated);
        setZones(nextZones);
      }
      if (visible !== trackedRef.current) {
        trackedRef.current = visible;
        setTracked(visible);
      }

      if (!popupOpenRef.current) {
        if (aimedId !== aimIdRef.current) {
          aimIdRef.current = aimedId;
          setAiming(best);
        }
        if (best) {
          if (holdRef.current.id === best.id) holdRef.current.count += 1;
          else holdRef.current = { id: best.id, count: 1 };

          if (holdRef.current.count >= HOLD_FRAMES) {
            setFoundIds((prev) => (prev.includes(best.id) ? prev : [...prev, best.id]));
            setActivePopup(best);
            popupOpenRef.current = true;
            holdRef.current = { id: null, count: 0 };
          }
        } else {
          holdRef.current = { id: null, count: 0 };
        }
      }
    }

    rafRef.current = requestAnimationFrame(runLoop);
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const preview = await openCameraPreview();
      preview.getTracks().forEach((track) => track.stop());
      await new Promise((resolve) => setTimeout(resolve, 300));

      const { MindARThree } = await import('mind-ar/dist/mindar-image-three.prod.js');
      const mindar = new MindARThree({
        container: stageRef.current,
        imageTargetSrc: TARGET_SRC,
        uiLoading: 'no',
        uiScanning: 'no',
        uiError: 'no',
      });
      const anchor = mindar.addAnchor(0);
      sessionRef.current = { mindar, anchor };
      await mindar.start();
      setCameraOn(true);
      holdRef.current = { id: null, count: 0 };
      rafRef.current = requestAnimationFrame(runLoop);
    } catch (err) {
      stopCamera();
      setError(cameraErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [runLoop, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const handleEnterJourney = (profile) => {
    stopCamera();
    onProfileSelect(profile);
  };

  const dismissPopup = () => {
    setActivePopup(null);
    aimIdRef.current = null;
    setAiming(null);
    popupOpenRef.current = false;
    holdRef.current = { id: null, count: 0 };
  };

  const statusText = activePopup
    ? null
    : aiming
      ? `${aiming.profile?.name ?? aiming.info?.title} — hold steady`
      : tracked
        ? 'Mountain locked — aim the circle at a white dot'
        : cameraOn
          ? 'Point at the PRIDE mountain'
          : null;

  return (
    <section className={styles.scanner}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>WebAR Mountain</p>
        <h1 className={styles.title}>
          Aim at a light, <span className={styles.highlight}>meet a founder</span>
        </h1>
        <p className={styles.subtitle}>
          Turn the camera on the PRIDE mountain. Rest the circle on a small white dot to meet a student, or on the lion, and hold steady.
        </p>
      </header>

      <div className={styles.shapeGuide}>
        {HOTSPOTS.map((hotspot) => {
          const found = foundIds.includes(hotspot.id) || aiming?.id === hotspot.id;
          return (
            <div
              key={hotspot.id}
              className={`${styles.shapeCard} ${found ? styles.shapeFound : ''}`}
              style={{ '--shape-color': hotspot.color }}
            >
              <span className={styles.shapeIcon}>{hotspot.icon}</span>
              <strong>{hotspot.label}</strong>
              <span className={styles.shapeName}>{hotspot.profile?.name ?? hotspot.info?.title}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.viewfinder}>
        <div ref={stageRef} className={styles.stage} />

        {!cameraOn && (
          <div className={styles.placeholder}>
            <p className={styles.caption}>Camera off. Turn it on, then aim at the mountain poster.</p>
          </div>
        )}

        {cameraOn && (
          <div className={styles.hud}>
            <div className={`${styles.reticle} ${aiming ? styles.reticleLocked : ''}`} />
            {zones.map((zone) => (
              <div
                key={zone.id}
                className={styles.zone}
                style={{ left: zone.x, top: zone.y, '--neon': zone.color }}
              >
                <span className={styles.zoneRing} />
                <span className={styles.neonText}>{zone.text}</span>
              </div>
            ))}
            {pins.map((pin) => (
              <div
                key={pin.id}
                className={`${styles.pin} ${pin.aimed ? styles.pinAimed : ''}`}
                style={{ left: pin.x, top: pin.y, '--pin': pin.color }}
              >
                {pin.aimed && (
                  <>
                    <span className={styles.flow} />
                    <span className={`${styles.flow} ${styles.flowDelay}`} />
                    <span className={`${styles.flow} ${styles.flowDelay2}`} />
                    <span className={styles.pinLabel}>{pin.label}</span>
                  </>
                )}
              </div>
            ))}
            {statusText && (
              <div className={styles.scanStatus}>
                <span className={`${styles.pulse} ${tracked ? styles.detected : ''}`}>
                  {statusText}
                </span>
              </div>
            )}
          </div>
        )}

        {activePopup && (
          <ARProfilePopup
            target={activePopup}
            onEnter={activePopup.profile ? () => handleEnterJourney(activePopup.profile) : undefined}
            onClose={dismissPopup}
          />
        )}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.controls}>
        {!cameraOn ? (
          <button type="button" className={styles.camBtn} onClick={startCamera} disabled={loading}>
            {loading ? 'Starting camera…' : 'Turn on camera'}
          </button>
        ) : (
          <button type="button" className={styles.stopBtn} onClick={stopCamera}>
            Stop camera
          </button>
        )}
      </div>
    </section>
  );
}
