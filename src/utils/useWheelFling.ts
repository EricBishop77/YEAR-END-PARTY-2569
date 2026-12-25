import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import { celestialAudio } from './audio';

/** A flick keeps going a bit faster than the hand, so it feels lively */
const FLING_BOOST = 1.6;
const MAX_SPEED = 2.2; // deg per ms, about 6 turns per second
const MIN_SPEED = 0.012;
const FRICTION_MS = 1500;
const SAMPLE_WINDOW_MS = 90;
const TICK_EVERY_DEG = 30;
const TICK_MIN_GAP_MS = 50;

/**
 * Lets people grab the wheel and fling it around for fun. It never picks a winner.
 * The angle goes to the `--wheel-drag` CSS variable, bypassing React renders.
 */
export function useWheelFling(disabled: boolean) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const state = useRef({
    angle: 0,
    pointerId: null as number | null,
    pointerAngle: 0,
    samples: [] as { time: number; angle: number }[],
    frame: 0,
    tickAngle: 0,
    tickTime: 0,
    tickCount: 0,
  });

  const rotateBy = useCallback((delta: number) => {
    const s = state.current;
    s.angle += delta;
    wheelRef.current?.style.setProperty('--wheel-drag', `${s.angle.toFixed(2)}deg`);

    const now = performance.now();
    if (Math.abs(s.angle - s.tickAngle) >= TICK_EVERY_DEG && now - s.tickTime >= TICK_MIN_GAP_MS) {
      s.tickAngle = s.angle;
      s.tickTime = now;
      celestialAudio.playTick(s.tickCount++);
    }
  }, []);

  const stop = useCallback(() => {
    const s = state.current;
    cancelAnimationFrame(s.frame);
    s.pointerId = null;
    wheelRef.current?.removeAttribute('data-dragging');
  }, []);

  useEffect(() => {
    if (disabled) stop();
    return stop;
  }, [disabled, stop]);

  /** Pointer position relative to the wheel centre */
  const locate = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    return {
      angle: (Math.atan2(y, x) * 180) / Math.PI,
      inside: Math.hypot(x, y) <= rect.width / 2,
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (disabled || s.pointerId !== null || e.button !== 0) return;
    if ((e.target as Element).closest('button')) return;
    const { angle, inside } = locate(e);
    if (!inside) return;

    cancelAnimationFrame(s.frame);
    s.pointerId = e.pointerId;
    s.pointerAngle = angle;
    s.samples = [{ time: performance.now(), angle: s.angle }];
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.setAttribute('data-dragging', '');
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (s.pointerId !== e.pointerId) return;
    const { angle } = locate(e);
    // Shortest way round, so crossing the ±180° seam doesn't jump
    const delta = ((angle - s.pointerAngle + 540) % 360) - 180;
    s.pointerAngle = angle;
    rotateBy(delta);
    s.samples.push({ time: performance.now(), angle: s.angle });
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (s.pointerId !== e.pointerId) return;
    stop();
    if (e.type === 'pointercancel') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Only the last moments count: holding still before letting go means no fling
    const now = performance.now();
    const first = s.samples.find((sample) => now - sample.time <= SAMPLE_WINDOW_MS);
    if (!first) return;
    const speed = ((s.angle - first.angle) / Math.max(now - first.time, 16)) * FLING_BOOST;
    let velocity = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));

    let last = now;
    const glide = (time: number) => {
      const dt = Math.min(Math.max(time - last, 0), 50);
      last = time;
      rotateBy(velocity * dt);
      velocity *= Math.exp(-dt / FRICTION_MS);
      if (Math.abs(velocity) > MIN_SPEED) s.frame = requestAnimationFrame(glide);
    };
    s.frame = requestAnimationFrame(glide);
  };

  return {
    wheelRef,
    wheelHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
