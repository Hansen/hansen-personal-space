import { createRoot } from 'react-dom/client';
import FoldText from './components/FoldText';
import './hero-fold.css';

async function mountHero() {
  await document.fonts.ready;
  const title = document.querySelector('.home-name h1');
  const name = document.createElement('span');
  name.className = 'hero-fold-title';
  name.textContent = title.firstChild.textContent;
  title.firstChild.replaceWith(name);
  const targets = document.querySelectorAll('.home-name .kicker, .hero-fold-title, .home-name h1 > span:not(.hero-fold-title), .home-name .micro, .home-statement > p, .home-statement > span');
  const motion = document.getElementById('motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const entries = Array.from(targets, element => {
    const text = Array.from(element.childNodes, node => node.nodeName === 'BR' ? '\n' : node.textContent).join('');
    return { element, text, root:createRoot(element) };
  });
  const render = () => {
    const disabled = preference.matches || motion?.getAttribute('aria-pressed') === 'true';
    for (const {element, text, root} of entries) {
      root.render(disabled ? <span className="hero-fold-static">{text}</span> : <FoldText
        text={text} splitBy="char" hinge="top" foldStyle="paper"
        duration={0.85} stagger={0.025} foldAngle={92}
        trigger="mount" hoverRefold refoldRadius={140} refoldAngle={45}
        fontSize="inherit" fontWeight="inherit"
        style={{lineHeight:'inherit',letterSpacing:'inherit'}}
      />);
    }
  };
  render();
  if (motion) new MutationObserver(render).observe(motion,{attributes:true,attributeFilter:['aria-pressed']});
  preference.addEventListener('change',render);
}

function start() {
  const loader = document.getElementById('load');
  if (!loader || loader.classList.contains('done')) return void mountHero();
  const observer = new MutationObserver(() => {
    if (loader.classList.contains('done')) { observer.disconnect(); mountHero(); }
  });
  observer.observe(loader,{attributes:true,attributeFilter:['class']});
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start,{once:true});
else start();
