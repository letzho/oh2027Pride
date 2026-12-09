import { useState } from 'react';
import NeonGrid from './modules/NeonGrid';
import CameraScanner from './modules/CameraScanner';
import JourneyExperience from './modules/JourneyExperience';
import DotPicker from './modules/DotPicker';
import styles from './App.module.css';

const showDotPicker = new URLSearchParams(window.location.search).has('dots');

export default function App() {
  const [selectedProfile, setSelectedProfile] = useState(null);

  if (showDotPicker) {
    return (
      <div className={styles.app}>
        <DotPicker />
      </div>
    );
  }

  return (
    <div className={styles.app}>
      <NeonGrid />
      {!selectedProfile ? (
        <CameraScanner onProfileSelect={setSelectedProfile} />
      ) : (
        <JourneyExperience
          profile={selectedProfile}
          onBack={() => setSelectedProfile(null)}
        />
      )}
    </div>
  );
}
