import { useState } from 'react';
import NeonGrid from './modules/NeonGrid';
import CameraScanner from './modules/CameraScanner';
import JourneyExperience from './modules/JourneyExperience';
import styles from './App.module.css';

export default function App() {
  const [selectedProfile, setSelectedProfile] = useState(null);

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
