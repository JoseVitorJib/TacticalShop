/**
 * TACTICAL SHOP — Particles.js Config
 */
export function initParticles() {
  if (typeof particlesJS === 'undefined') return;

  particlesJS('particles-js', {
    particles: {
      number: { value: 60, density: { enable: true, value_area: 800 } },
      color: { value: '#39FF14' },
      shape: { type: 'circle' },
      opacity: { value: 0.15, random: true },
      size: { value: 2, random: true },
      line_linked: {
        enable: true,
        distance: 150,
        color: '#39FF14',
        opacity: 0.08,
        width: 1
      },
      move: {
        enable: true,
        speed: 0.8,
        direction: 'none',
        random: true,
        straight: false,
        out_mode: 'out'
      }
    },
    interactivity: {
      detect_on: 'window',
      events: {
        onhover: { enable: false, mode: 'grab' },
        resize: true
      },
      modes: {
        grab: { distance: 140, line_linked: { opacity: 0.2 } }
      }
    },
    retina_detect: true
  });
}
