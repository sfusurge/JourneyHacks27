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

export function floatSprites(
	section: Element,
	sprites: Iterable<Element>,
	compact: boolean,
	startDelay = 0
) {
	const float = compact ? 2 : 4;
	const between = [...sprites].map((sprite) =>
		gsap.fromTo(
			sprite,
			{ translate: `0px ${-float}px` },
			{
				translate: `0px ${float}px`,
				duration: gsap.utils.random(2, 3),
				delay: startDelay + gsap.utils.random(0, 0.4),
				ease: 'sine.inOut',
				yoyo: true,
				repeat: -1
			}
		)
	);
	pauseOffscreen(section, between);
}
