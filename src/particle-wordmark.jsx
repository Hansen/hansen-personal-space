import { createRoot } from 'react-dom/client';
import ParticleText from './components/ParticleText';
import './particle-wordmark.css';

function mountParticleControl(link) {
  const text = link.textContent.toUpperCase();
  const label = document.createElement('span');
  label.className = 'wordmark-label';
  label.textContent = text;
  const host = document.createElement('span');
  host.className = 'wordmark-particles';
  host.setAttribute('aria-hidden', 'true');
  link.replaceChildren(label, host);
  if (!link.hasAttribute('aria-label')) {
    link.setAttribute('aria-label', link.id === 'wordmark' ? `${text} — 返回首页` : text);
  }
  link.classList.add('particle-wordmark');
  const root = createRoot(host);
  const motion = document.getElementById('motion');
  const render = () => {
    const disabled = motion?.getAttribute('aria-pressed') === 'true';
    link.classList.toggle('wordmark-static', disabled);
    root.render(disabled ? null : <ParticleText
      text={text} particleSize={1.8} density={1}
      color="currentColor" highlightColor="#ff5a36" highlightMode="motion"
      shape="circle" intro="gather" scatter={42} gatherDuration={1600}
      stagger={420} clickBurst burstStrength={0.8} pointerRepel={42}
      repelRadius={80} idleDrift={0.3} trigger="mount"
      fontSize="inherit" fontWeight={400} fontFamily="inherit" glow
      style={{ minHeight: 0 }}
    />);
  };
  render();
  if (motion) new MutationObserver(render).observe(motion, { attributes: true, attributeFilter: ['aria-pressed'] });
}

async function mountWordmark() {
  await document.fonts.ready;
  document.querySelectorAll('#wordmark, header nav > a, #menu-toggle').forEach(mountParticleControl);
}

function start() {
  const loader = document.getElementById('load');
  if (!loader || loader.classList.contains('done')) return void mountWordmark();
  const observer = new MutationObserver(() => {
    if (loader.classList.contains('done')) {
      observer.disconnect();
      mountWordmark();
    }
  });
  observer.observe(loader, { attributes: true, attributeFilter: ['class'] });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
