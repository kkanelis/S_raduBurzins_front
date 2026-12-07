import { useEffect, useRef } from 'react';

function SnowLayer() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    const prefersReducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canvas || !context || prefersReducedMotion) {
      return undefined;
    }

    let flakes = [];
    let animationFrame = null;
    let width = 0;
    let height = 0;

    const createFlakes = () => Array.from(
      { length: window.innerWidth <= 768 ? 20 : 40 },
      () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.7,
        speed: Math.random() * 0.45 + 0.2,
        drift: Math.random() * 0.4 + 0.1,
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
      flakes = createFlakes();
    };

    const draw = () => {
      if (document.hidden) {
        animationFrame = null;
        return;
      }

      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--season-snow')
        .trim();

      flakes.forEach((flake) => {
        flake.y += flake.speed;
        flake.x += Math.sin(flake.phase += 0.01) * flake.drift;
        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius;
          flake.x = Math.random() * width;
        }

        context.globalAlpha = 0.58;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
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

  return <canvas ref={canvasRef} className="season-snow-layer" aria-hidden="true" />;
}

export default SnowLayer;
