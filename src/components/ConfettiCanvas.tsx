import React, { useEffect, useRef } from 'react';

interface ConfettiCanvasProps {
  burstTrigger: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  rotation: number;
  rotSpeed: number;
  shape: 'paper' | 'bolt' | 'pow';
}

const BOLT = [
  [0.2, -1],
  [-0.6, 0.15],
  [-0.05, 0.15],
  [-0.25, 1],
  [0.6, -0.25],
  [0.05, -0.25],
];

/** Fills a comic lightning bolt or a spiky "pow" burst centred on the origin. */
function fillComicShape(ctx: CanvasRenderingContext2D, shape: 'bolt' | 'pow', size: number) {
  ctx.beginPath();
  if (shape === 'bolt') {
    BOLT.forEach(([x, y]) => ctx.lineTo(x * size, y * size));
  } else {
    for (let i = 0; i < 16; i++) {
      const radius = i % 2 ? size * 0.55 : size;
      const angle = (i / 16) * Math.PI * 2;
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
  }
  ctx.closePath();
  ctx.fill();
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ burstTrigger }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);

  // Tri-Unity Confetti: G Village Festival + Indigo Wolf + Liberty Kraft
  useEffect(() => {
    if (burstTrigger === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const colors = ['#FFC83D', '#FF4D5A', '#2BC4F3', '#A8E038', '#6E7BFF', '#D4B08C', '#FFFFFF'];

    for (let i = 0; i < 100; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8.5;
      const shape = i % 3 === 0 ? 'bolt' : i % 3 === 1 ? 'pow' : 'paper';
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        life: 0,
        maxLife: 60 + Math.random() * 45,
        size: shape === 'paper' ? 3.5 + Math.random() * 4.5 : 8 + Math.random() * 8,
        shape,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
      });
    }
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const active: ConfettiParticle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life < p.maxLife) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08;
          p.vx *= 0.985;
          p.rotation += p.rotSpeed;
          const progress = p.life / p.maxLife;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 1 - progress;
          if (p.shape === 'paper') {
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          } else {
            fillComicShape(ctx, p.shape, p.size);
          }
          ctx.restore();

          active.push(p);
        }
      }
      particlesRef.current = active;
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60]"
      aria-hidden="true"
    />
  );
};
