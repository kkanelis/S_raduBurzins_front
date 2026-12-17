import { useEffect, useRef } from 'react';

function getDaysRemaining(targetDate) {
  if (!targetDate || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;

  const [targetYear, targetMonth, targetDay] = targetDate.split('-').map(Number);
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const targetUtc = Date.UTC(targetYear, targetMonth - 1, targetDay);
  const difference = Math.round((targetUtc - todayUtc) / 86_400_000);
  return difference >= 0 ? difference : null;
}

function getDaysLabel(days) {
  const lastTwoDigits = days % 100;
  const lastDigit = days % 10;
  return lastDigit === 1 && lastTwoDigits !== 11 ? 'diena' : 'dienas';
}

export function createSeasonBanner(themeKey, eyebrow = 'Svētku noskaņa') {
  function SeasonBanner({ theme }) {
    if (!theme?.banner_title && !theme?.banner_text && !theme?.countdown?.target_date) return null;

    const daysRemaining = getDaysRemaining(theme.countdown?.target_date);

    return (
      <section
        data-season-banner={themeKey}
        className={`${themeKey}-home-banner rounded-2xl border px-5 py-5 text-white shadow-soft sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-7`}
      >
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-white/75">{eyebrow}</p>
          {theme.banner_title && <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">{theme.banner_title}</h2>}
          {theme.banner_text && <p className="mt-2 text-sm leading-6 text-white/90">{theme.banner_text}</p>}
        </div>
        {daysRemaining !== null && (
          <p className="mt-4 shrink-0 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-extrabold text-white sm:mt-0">
            {daysRemaining === 0
              ? 'Šodien!'
              : `${theme.countdown?.label || 'Līdz svētkiem'} ${daysRemaining} ${getDaysLabel(daysRemaining)}`}
          </p>
        )}
      </section>
    );
  }

  SeasonBanner.displayName = `${themeKey}-HomeBanner`;
  return SeasonBanner;
}

/**
 * Lightweight drifting-particles layer shared by the seasonal designs.
 * `shapes` picks what falls: 'dots' (snow-like), 'petals', 'leaves', 'embers'.
 */
export function createParticleLayer({ shapes = 'dots', count = { desktop: 40, mobile: 20 } } = {}) {
  function ParticleLayer() {
    const canvasRef = useRef(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      const prefersReducedMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!canvas || !context || prefersReducedMotion) {
        return undefined;
      }

      let particles = [];
      let animationFrame = null;
      let width = 0;
      let height = 0;
      let color = '#ffffff';

      const createParticles = () => Array.from(
        { length: window.innerWidth <= 768 ? count.mobile : count.desktop },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 3.4 + 2,
          speed: Math.random() * 0.5 + 0.25,
          drift: Math.random() * 0.5 + 0.15,
          spin: Math.random() * Math.PI,
          phase: Math.random() * Math.PI * 2,
        }),
      );

      const resize = () => {
        const ratio = window.devicePixelRatio || 1;
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        particles = createParticles();
      };

      const drawParticle = (particle) => {
        context.save();
        context.translate(particle.x, particle.y);
        context.globalAlpha = 0.6;

        if (shapes === 'dots') {
          context.fillStyle = color;
          context.beginPath();
          context.arc(0, 0, particle.size * 0.45, 0, Math.PI * 2);
          context.fill();
        } else if (shapes === 'embers') {
          context.fillStyle = color;
          context.shadowBlur = 8;
          context.shadowColor = color;
          context.beginPath();
          context.arc(0, 0, particle.size * 0.35, 0, Math.PI * 2);
          context.fill();
        } else if (shapes === 'petals') {
          context.rotate(particle.spin);
          context.fillStyle = color;
          context.beginPath();
          context.ellipse(0, 0, particle.size, particle.size * 0.55, 0, 0, Math.PI * 2);
          context.fill();
        } else {
          context.rotate(particle.spin);
          context.fillStyle = color;
          context.beginPath();
          context.moveTo(0, -particle.size);
          context.quadraticCurveTo(particle.size, 0, 0, particle.size);
          context.quadraticCurveTo(-particle.size, 0, 0, -particle.size);
          context.fill();
        }

        context.restore();
      };

      const draw = () => {
        if (document.hidden) {
          animationFrame = null;
          return;
        }

        context.clearRect(0, 0, width, height);
        color = getComputedStyle(document.documentElement)
          .getPropertyValue('--season-particle')
          .trim() || '#ffffff';

        particles.forEach((particle) => {
          particle.y += particle.speed;
          particle.x += Math.sin(particle.phase += 0.01) * particle.drift;
          particle.spin += 0.004;
          if (particle.y > height + particle.size) {
            particle.y = -particle.size;
            particle.x = Math.random() * width;
          }
          if (particle.x > width + 20) particle.x = -20;
          if (particle.x < -20) particle.x = width + 20;

          drawParticle(particle);
        });

        context.globalAlpha = 1;
        animationFrame = window.requestAnimationFrame(draw);
      };

      const start = () => {
        if (!document.hidden && animationFrame === null) {
          animationFrame = window.requestAnimationFrame(draw);
        }
      };
      const stop = () => {
        if (animationFrame !== null) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
      };
      const onVisibilityChange = () => (document.hidden ? stop() : start());

      resize();
      start();
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', onVisibilityChange);

      return () => {
        stop();
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibilityChange);
      };
    }, []);

    return <canvas ref={canvasRef} className="season-snow-layer season-particle-layer" aria-hidden="true" />;
  }

  ParticleLayer.displayName = `season-${shapes}-layer`;
  return ParticleLayer;
}
