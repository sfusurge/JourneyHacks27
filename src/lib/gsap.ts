import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export function pauseOffscreen(section: Element, animations: gsap.core.Animation[]) {
	animations.forEach((animation) => animation.pause());
	ScrollTrigger.create({
		trigger: section,
		start: 'top bottom',
		end: 'bottom top',
		onToggle: ({ isActive }) => animations.forEach((animation) => animation.paused(!isActive))
	});
}

/**
 * Bobs each sprite up and down forever. It is a CSS animation rather than a tween, so the browser's
 * compositor moves the sprites: no style recalculation, layout or paint on the main thread each
 * frame. gsap.set records the styles, so reverting the surrounding context removes them.
 */
export function floatSprites(
	section: Element,
	sprites: Iterable<Element>,
	compact: boolean,
	startDelay = 0
) {
	const between = [...sprites] as HTMLElement[];
	if (!between.length) return;
	gsap.set(between, {
		'--float': `${compact ? 2 : 4}px`,
		// sine.inOut, as a CSS curve. Paused until the section is on screen.
		animation: () =>
			`float-sprite ${gsap.utils.random(2, 3).toFixed(2)}s ${(startDelay + gsap.utils.random(0, 0.4)).toFixed(2)}s cubic-bezier(0.37, 0, 0.63, 1) infinite alternate both paused`
	});
	ScrollTrigger.create({
		trigger: section,
		start: 'top bottom',
		end: 'bottom top',
		onToggle: ({ isActive }) =>
			between.forEach(
				(sprite) => (sprite.style.animationPlayState = isActive ? 'running' : 'paused')
			)
	});
}

/**
 * A CSS-style cubic-bezier ease, for matching Figma's prototype curves exactly. Figma's "Ease in"
 * is (0.42, 0, 1, 1) and its "Ease out" is (0, 0, 0.58, 1).
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
	const curve = (a: number, b: number, t: number) =>
		3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
	const slope = (a: number, b: number, t: number) =>
		3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t ** 2;
	return (progress: number) => {
		if (progress <= 0 || progress >= 1) return progress <= 0 ? 0 : 1;
		// Find the curve's t for this progress along x, then read its y.
		let t = progress;
		for (let step = 0; step < 8; step++) {
			const gradient = slope(x1, x2, t);
			if (Math.abs(gradient) < 1e-6) break;
			t -= (curve(x1, x2, t) - progress) / gradient;
		}
		let low = 0;
		let high = 1;
		for (let step = 0; step < 30 && Math.abs(curve(x1, x2, t) - progress) > 1e-6; step++) {
			if (curve(x1, x2, t) < progress) low = t;
			else high = t;
			t = (low + high) / 2;
		}
		return curve(y1, y2, t);
	};
}
