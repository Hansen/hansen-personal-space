import { createRoot } from 'react-dom/client';
import ParticleText from './components/ParticleText';

createRoot(document.getElementById('particle-text-root')).render(
  <div style={{ width: '100%', height: 360 }}>
    <ParticleText
      text="Future Interfaces"
      particleSize={2.2}
      density={4}
      color="currentColor"
      highlightColor="#ff5a36"
      highlightMode="motion"
      shape="circle"
      intro="gather"
      scatter={190}
      gatherDuration={1600}
      stagger={420}
      clickBurst
      burstStrength={1}
      pointerRepel={42}
      repelRadius={120}
      idleDrift={0.8}
      trigger="mount"
      fontSize="clamp(3.5rem, 13vw, 9rem)"
      fontWeight={800}
      fontFamily="inherit"
      glow
    />
  </div>
);
