<script lang="ts">
	import { onMount } from 'svelte';
	import { cubicBezier, floatSprites, gsap, pauseOffscreen } from '#lib/gsap.ts';
	import {
		bracketShapes,
		chevronCentre,
		createLiveBracket,
		figmaPose,
		type BracketShape
	} from '#lib/brackets3d.ts';
	import { event, figmaEventDraft } from '#lib/event.ts';
	import horizon from '#lib/assets/space/application-horizon.svg';
	import mobileHorizon from '#lib/assets/space/application-horizon-mobile.svg';
	import orangeChevron from '#lib/assets/brackets/left-bracket-orange-3d.webp';
	import blueChevron from '#lib/assets/brackets/right-bracket-blue-3d.webp';
	import largeOtter from '#lib/assets/otters/peeking-otter-large.svg';
	import smallOtter from '#lib/assets/otters/peeking-otter.svg';
	import whiteStar from '#lib/assets/space/stars/white-glowing-diamond.webp';
	import goldStar from '#lib/assets/space/stars/apply-gold-outline-star.webp';
	import blueStar from '#lib/assets/space/stars/apply-blue-outline-star.webp';
	import blueSprite from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import goldSprite from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import crescent from '#lib/assets/sprites/iridescent-crescent-sprite.webp';

	type Point = readonly [number, number];
	type Kind = 'hacker' | 'mentor';

	// Every desktop position below comes from Figma frame 34 (1512 wide) and is measured in its
	// units. The section starts where the hill's artwork does, 333.3 units down the frame.
	const sectionTop = 333.3;
	const below = (y: number) => y - sectionTop;

	// Phones have no Figma frame. They use a 402-wide frame, like the iPhone frames of the other
	// sections, and shrink each group of sprites around a new centre.
	const phoneGroup =
		(from: Point, to: Point, scale: number) => (x: number, y: number, width: number) =>
			[to[0] + (x - from[0]) * scale, to[1] + (below(y) - from[1]) * scale, width * scale] as const;
	const phoneSprites = phoneGroup([1290, 470], [350, 168], 0.3);
	const phoneStars = phoneGroup([185, 706], [78, 556], 0.38);

	/** Centre, clockwise rotation (degrees) and width of each sprite, back to front, as in Figma. */
	const decorations = [
		{ name: 'sprite-gold', src: goldSprite, at: [1336.1, 893.8, 0, 236.7], phone: phoneSprites },
		{ name: 'sprite-blue', src: blueSprite, at: [1240.1, 702.2, 334, 230.1], phone: phoneSprites },
		{ name: 'star-white', src: whiteStar, at: [233.2, 1044.2, -0.7, 136.8], phone: phoneStars },
		{ name: 'star-gold', src: goldStar, at: [139.8, 919.8, 56, 145.9], phone: phoneStars },
		{ name: 'star-blue', src: blueStar, at: [181.5, 1145.3, 49, 226.1], phone: phoneStars },
		{ name: 'crescent', src: crescent, at: [1317.1, 748, 53.3, 167.7], phone: phoneSprites }
	].map(({ name, src, at: [x, y, rotate, width], phone }) => {
		const [phoneX, phoneY, phoneWidth] = phone(x, y, width);
		return {
			name,
			src,
			style: `--x: ${x}; --y: ${below(y)}; --width: ${width}; --rotate: ${rotate}deg; --phone-x: ${phoneX}; --phone-y: ${phoneY}; --phone-width: ${phoneWidth}`
		};
	});

	function formatDeadline(value: string) {
		const date = new Date(`${value}T00:00:00Z`);
		const day = date.getUTCDate();
		const suffix = day >= 11 && day <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][day % 10] ?? 'th');
		const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date);
		return `By ${month}. ${day}${suffix} @ 11:59PM`;
	}

	// The hacker button is on top in Figma, so it comes first. Both are the same 704 × 174 pill;
	// the mentor one is drawn at 0.6299 of that size until it is hovered.
	const applications = [
		{ kind: 'hacker', title: 'Apply as Hacker', url: event.applicationLinks.hacker.trim() },
		{ kind: 'mentor', title: 'Apply as Mentor', url: event.applicationLinks.mentor.trim() }
	] as const;

	// Figma's "Gentle" spring (mass 1, stiffness 100, damping 15) over 1.02 s, sampled so it lands
	// exactly on 1. The mentor button grows with it.
	const springDuration = 1.02;
	const gentleSpring = (() => {
		const omega = Math.sqrt(100);
		const zeta = 15 / (2 * omega);
		const damped = omega * Math.sqrt(1 - zeta * zeta);
		const spring = (time: number) =>
			1 -
			Math.exp(-zeta * omega * time) *
				(Math.cos(damped * time) + ((zeta * omega) / damped) * Math.sin(damped * time));
		const end = spring(springDuration);
		return (progress: number) => spring(progress * springDuration) / end;
	})();

	// Figma's motion turns the chevrons with ease-in-out (0.5, 0, 0.5, 1) over about a second.
	const travelDuration = 1.05;
	const travelEase = cubicBezier(0.5, 0, 0.5, 1);
	const fadeDuration = 0.4;

	// At rest the chevrons tilt back and forth on X between -15° and 15°. They start from Figma's
	// 12°, the pose the static images show, so the live drawing takes over without a jump.
	const restingTilt = 15;
	const figmaTiltProgress =
		Math.acos(1 - (2 * (figmaPose.rotateX + restingTilt)) / (2 * restingTilt)) / Math.PI;

	/**
	 * Where a chevron's middle sits in the frame (`centre`), how far its container is turned
	 * (`turn`, degrees; the container is also mirrored), and the chevron's own Y turn (`rotateY`).
	 * Figma turns the orange chevron the other way over when the hacker button is hovered. Mirrored,
	 * that is the same as turning it to -150° on Y, so it can get there by turning smoothly in 3D.
	 */
	type Placement = { centre: Point; turn: number; rotateY: number };
	type Chevron = {
		kind: Kind;
		shape: BracketShape;
		/** Figma draws the orange chevron at 391 wide and shrinks its container to 225.71. */
		scale: number;
		image: string;
		rest: Placement;
		hover: Placement;
		/** The two middle points of the curve the chevron travels along, in frame units. */
		path: readonly [Point, Point];
		/** Phones turn it the same way but place it in the 402-wide frame, drawn at `size`. */
		phone: { rest: Point; hover: Point; path: readonly [Point, Point]; size: number };
	};
	const chevrons: Chevron[] = [
		{
			kind: 'mentor',
			shape: bracketShapes.blue,
			scale: 1,
			image: blueChevron,
			rest: { centre: [1160.6, 1266.9], turn: -139.91, rotateY: figmaPose.rotateY },
			// Figma frame 36 puts it here, 275 units under the grown mentor button. That button sits
			// 104 units higher than in Figma, so the chevron does too.
			hover: { centre: [827.6, 1175.2], turn: -97.83, rotateY: 30 },
			path: [
				[1150, 1250],
				[940, 1200]
			],
			// Its desktop place under the grown button, at the buttons' phone scale (338 / 704).
			phone: {
				rest: [318, 498],
				hover: [239, 429],
				path: [
					[317, 492],
					[267, 450]
				],
				size: 0.4
			}
		},
		{
			kind: 'hacker',
			shape: bracketShapes.orange,
			scale: 225.7063 / 391,
			image: orangeChevron,
			rest: { centre: [384.9, 661.5], turn: -115.02, rotateY: figmaPose.rotateY },
			hover: { centre: [722.9, 1123.1], turn: -64.98, rotateY: -150 },
			path: [
				[200, 830],
				[420, 1215]
			],
			// Over the faded mentor button, as on desktop. The curve swings less wide, as the chevron
			// starts near the edge of the screen.
			phone: {
				rest: [64, 150],
				hover: [182, 388],
				path: [
					[30, 230],
					[110, 420]
				],
				size: 0.42
			}
		}
	];

	/** The chevron's middle in its container, in the container's units. */
	const localCentre = (chevron: Chevron, rotateY: number) =>
		chevronCentre(chevron.shape, { rotateX: figmaPose.rotateX, rotateY }).map(
			(value) => value * chevron.scale
		) as unknown as Point;

	const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;
	const cos = (degrees: number) => Math.cos((degrees * Math.PI) / 180);

	/**
	 * The CSS variables that put a chevron `progress` of the way to its button. Its middle follows
	 * a cubic curve and its container turns around that middle, so the middle stays on the curve.
	 * The phone layout reads its own variables, so both can sit in one style attribute.
	 */
	function travel(chevron: Chevron, compact: boolean, progress: number, live = false) {
		const { rest, hover } = chevron;
		const [p0, p1, p2, p3] = compact
			? [chevron.phone.rest, ...chevron.phone.path, chevron.phone.hover]
			: [rest.centre, ...chevron.path, hover.centre];
		const [t, s] = [progress, 1 - progress];
		const curve = (axis: 0 | 1) =>
			s ** 3 * p0[axis] + 3 * s * s * t * p1[axis] + 3 * s * t * t * p2[axis] + t ** 3 * p3[axis];
		const rotateY = lerp(rest.rotateY, hover.rotateY, progress);
		// Drawn live, the chevron turns on Y around a point off its middle, so its middle moves in
		// the container. The static image is squeezed about its own middle instead: its width
		// follows the cosine of the turn, so at -150° it is the rest pose mirrored.
		const [localX, localY] = localCentre(chevron, live ? rotateY : rest.rotateY);
		const prefix = compact ? '--phone-' : '--';
		return {
			rotateY,
			vars: {
				[`${prefix}x`]: curve(0),
				[`${prefix}y`]: curve(1) - (compact ? 0 : sectionTop),
				[`${prefix}turn`]: `${lerp(rest.turn, hover.turn, progress)}deg`,
				[`${prefix}local-x`]: localX,
				[`${prefix}local-y`]: localY,
				'--face': cos(rotateY) / cos(rest.rotateY)
			}
		};
	}

	function chevronStyle(chevron: Chevron) {
		const [width, height] = chevron.shape.container.map((value) => value * chevron.scale);
		const [left, top, imageWidth, imageHeight] = chevron.shape.image;
		const [containerWidth, containerHeight] = chevron.shape.container;
		const vars = {
			...travel(chevron, false, 0).vars,
			...travel(chevron, true, 0).vars,
			'--width': width,
			'--height': height,
			'--size': 1,
			'--phone-size': chevron.phone.size,
			'--image-left': `${(left / containerWidth) * 100}%`,
			'--image-top': `${(top / containerHeight) * 100}%`,
			'--image-width': `${(imageWidth / containerWidth) * 100}%`,
			'--image-height': `${(imageHeight / containerHeight) * 100}%`
		};
		return Object.entries(vars)
			.map(([name, value]) => `${name}: ${value}`)
			.join('; ');
	}

	let section: HTMLElement;
	let stage: HTMLDivElement;
	// Set by mouse events rather than pointer events: phones send them for a tap too, and then keep
	// the "mouse" over the button until the next tap elsewhere, as they do for :hover.
	let hovered = $state<Kind | null>(null);
	let focused = $state<Kind | null>(null);
	let active = $derived(hovered ?? focused);
	let setActive: ((kind: Kind | null) => void) | undefined;
	$effect(() => {
		// Read the state first, so the effect reruns whenever it changes.
		const kind = active;
		setActive?.(kind);
	});

	onMount(() => {
		const motion = gsap.matchMedia();
		motion.add(
			{
				compact: '(width < 48rem)',
				allowMotion: '(prefers-reduced-motion: no-preference)'
			},
			(context) => {
				if (!context.conditions?.allowMotion) return;
				const compact = context.conditions.compact ?? false;

				gsap.to(section.querySelectorAll('.otter img'), {
					'--otter-peek-offset': '0%',
					stagger: 0.18,
					ease: 'none',
					scrollTrigger: {
						trigger: section,
						start: 'top 90%',
						end: 'clamp(top 40%)',
						scrub: true
					}
				});
				floatSprites(section, section.querySelectorAll('.decoration img'), compact);
				floatSprites(section, section.querySelectorAll('.chevron-float'), compact);

				// Each chevron is drawn live with WebGL, tilting on X, where the browser draws it on the
				// GPU; otherwise the static image stays. Either way it travels to its button.
				const tracks = chevrons.flatMap((chevron) => {
					const element = stage.querySelector<HTMLElement>(`.chevron.${chevron.kind}`);
					const canvas = element?.querySelector('canvas');
					if (!element || !canvas) return [];
					const turnsY = [chevron.rest.rotateY, chevron.hover.rotateY];
					const bracket = createLiveBracket(
						canvas,
						chevron.shape,
						{
							rotateX: [-restingTilt, restingTilt],
							rotateY: [Math.min(...turnsY), Math.max(...turnsY)] as const
						},
						() => void (track.dirty = true)
					);
					const track = {
						chevron,
						element,
						canvas,
						live: bracket,
						tilt: { x: figmaPose.rotateX },
						travel: { progress: 0 },
						rotateY: chevron.rest.rotateY,
						// Draw on the next frame: for the first frame, a resize or a step of the travel.
						dirty: true,
						// Draw when the next tilt frame is due: the slow tilt is drawn less often.
						tilted: false,
						drawnAt: -Infinity,
						onScreen: false
					};
					return [track];
				});
				const place = (track: (typeof tracks)[number]) => {
					const { rotateY, vars } = travel(
						track.chevron,
						compact,
						track.travel.progress,
						!!track.live
					);
					for (const [name, value] of Object.entries(vars)) {
						track.element.style.setProperty(name, `${value}`);
					}
					track.rotateY = rotateY;
					track.dirty = true;
				};

				const live = tracks.filter((track) => track.live);
				const tilting = live.map((track) => {
					track.element.classList.add('is-live');
					return gsap
						.fromTo(
							track.tilt,
							{ x: -restingTilt },
							{
								x: restingTilt,
								duration: gsap.utils.random(3.2, 3.8),
								ease: 'sine.inOut',
								yoyo: true,
								repeat: -1,
								onUpdate: () => void (track.tilted = true)
							}
						)
						.progress(figmaTiltProgress);
				});
				pauseOffscreen(section, tilting);

				// Every redraw runs the chevron shader for each pixel of its canvas. The idle tilt
				// turns at most a few degrees a second, so 30 frames a second look as smooth as 60.
				const tiltFrame = 1 / 30;
				const render = (time: number) => {
					for (const track of live) {
						if (!track.dirty && !(track.tilted && time - track.drawnAt >= tiltFrame)) continue;
						track.dirty = track.tilted = false;
						track.drawnAt = time;
						track.live?.draw({ rotateX: track.tilt.x, rotateY: track.rotateY });
					}
				};
				// Only run the render loop while a live canvas is on screen. A chevron that travels
				// on screen is drawn as soon as it gets there.
				const visibility = new IntersectionObserver((entries) => {
					for (const entry of entries) {
						const track = live.find(({ canvas }) => canvas === entry.target);
						if (track) track.onScreen = entry.isIntersecting;
					}
					if (live.some(({ onScreen }) => onScreen)) gsap.ticker.add(render);
					else gsap.ticker.remove(render);
				});
				live.forEach(({ canvas }) => visibility.observe(canvas));

				const mentor = stage.querySelector<HTMLElement>('.application.mentor');
				const hacker = stage.querySelector<HTMLElement>('.application.hacker');
				const fades = (kind: Kind | null) => ({
					hacker: kind === 'mentor',
					mentor: kind === 'hacker',
					decoration: kind !== null
				});
				const fading = {
					hacker: [hacker, stage.querySelector('.chevron.hacker')],
					mentor: [mentor, stage.querySelector('.chevron.mentor')],
					decoration: [section.querySelector('.decoration')]
				};
				const spring = (target: Element | null, vars: gsap.TweenVars) =>
					gsap.to(target, {
						...vars,
						duration: springDuration,
						ease: gentleSpring,
						overwrite: 'auto'
					});
				setActive = (kind) => {
					for (const track of tracks) {
						const target = track.chevron.kind === kind ? 1 : 0;
						gsap.to(track.travel, {
							progress: target,
							duration: Math.max(0.35, travelDuration * Math.abs(target - track.travel.progress)),
							ease: travelEase,
							overwrite: true,
							onUpdate: () => place(track)
						});
					}
					const faded = fades(kind);
					for (const [name, elements] of Object.entries(fading)) {
						gsap.to(elements.filter(Boolean), {
							opacity: faded[name as keyof typeof faded] ? 0 : 1,
							duration: fadeDuration,
							ease: 'power1.inOut',
							overwrite: 'auto'
						});
					}
					spring(mentor, { '--grow': kind === 'mentor' ? 1 : 0 });
					spring(hacker, { '--shift': kind === 'hacker' ? 1 : 0 });
					// The subtitle stays above whichever button is active, as in frame 35.
					spring(stage.querySelector('.subtitle'), { '--shift': kind ? 1 : 0 });
				};
				setActive(active);

				return () => {
					setActive = undefined;
					visibility.disconnect();
					gsap.ticker.remove(render);
					tracks.forEach((track) => {
						// Back to rest, in the variables this layout reads.
						gsap.killTweensOf(track.travel);
						track.travel.progress = 0;
						place(track);
						track.element.classList.remove('is-live');
						track.live?.destroy();
					});
				};
			},
			section
		);
		return () => motion.revert();
	});
</script>

<section id="apply" aria-labelledby="apply-heading" bind:this={section}>
	<div class="ground" aria-hidden="true">
		<picture>
			<source media="(width < 48rem)" srcset={mobileHorizon} />
			<img class="horizon" src={horizon} alt="" />
		</picture>
	</div>

	<div class="stage" bind:this={stage} data-active={active}>
		<div class="otters" aria-hidden="true">
			<div class="otter otter-large"><img src={largeOtter} alt="" /></div>
			<div class="otter otter-small"><img src={smallOtter} alt="" /></div>
		</div>

		<div class="cluster">
			<h2 id="apply-heading" class="visually-hidden">Apply Now</h2>
			<p class="subtitle">It's time to reach<br />for the stars...</p>

			<div class="decoration" aria-hidden="true">
				{#each decorations as decoration (decoration.name)}
					<img class={decoration.name} src={decoration.src} alt="" style={decoration.style} />
				{/each}
			</div>

			{#each applications as application (application.kind)}
				{@const date = figmaEventDraft.applicationLabelDates[application.kind]}
				{#snippet pill()}
					<span class="pill">
						<span class="pill-back"></span>
						<span class="pill-front">
							<span class="title">{application.title}</span>
							<time datetime={date}>{formatDeadline(date)}</time>
						</span>
					</span>
				{/snippet}
				{#if application.url}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- These configured URLs are external, not SvelteKit routes. -->
					<a
						class="application {application.kind}"
						href={application.url}
						target="_blank"
						rel="noopener noreferrer"
						onmouseenter={() => (hovered = application.kind)}
						onmouseleave={() => (hovered = null)}
						onfocus={() => (focused = application.kind)}
						onblur={() => (focused = null)}
					>
						{@render pill()}
						<span class="visually-hidden"> (opens in a new tab)</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{:else}
					<div
						class="application {application.kind}"
						role="group"
						aria-label={application.title}
						onmouseenter={() => (hovered = application.kind)}
						onmouseleave={() => (hovered = null)}
					>
						{@render pill()}
					</div>
				{/if}
			{/each}

			{#each chevrons as chevron (chevron.kind)}
				<div class="chevron {chevron.kind}" style={chevronStyle(chevron)} aria-hidden="true">
					<div class="chevron-float">
						<img src={chevron.image} alt="" loading="lazy" decoding="async" />
						<canvas></canvas>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	section {
		position: relative;
		isolation: isolate;
		container-type: inline-size;
		color: var(--color-white);
	}

	.ground {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
	}

	.ground::after {
		position: absolute;
		inset: var(--application-sky-depth, 28vw) 0 0;
		z-index: -1;
		background: var(--color-indigo);
		content: '';
	}

	.horizon {
		display: block;
		width: 102%;
		max-width: none;
		height: auto;
		margin-left: -1%;
	}

	/* Everything is placed in units of the 1512-wide Figma frame (402-wide on phones). The section
	   is the container, so 100cqw is its width. */
	.stage {
		--unit: calc(100cqw / 1512);
		/* Everything that moves spans 995 units, from the orange chevron's top (181.7 units down)
		   to the blue chevron's bottom. Where the screen below the 5rem nav bar (and 1.5rem of room
		   at the bottom) is shorter than that, the layout shrinks until it all fits at once. */
		/* Both lengths are in screen pixels (see viewport.ts), so the zoom on wide screens (see
		   +page.svelte) cancels out. Until they are known, the layout stays full size. */
		--fit: clamp(
			0.25,
			(var(--screen-height, 99999) - 6.5 * var(--rem, 16)) /
				(995 * var(--screen-width, 1512) / 1512),
			1
		);
		position: relative;
		/* Figma's footer starts 1465.7 units below the top of the hill. A smaller layout leaves less
		   space above it. */
		height: calc((1465.7 - (1 - var(--fit)) * 995) * var(--unit));
	}

	.cluster {
		position: absolute;
		inset: 0;
		pointer-events: none;
		scale: var(--fit);
		transform-origin: calc(756 * var(--unit)) calc(181.7 * var(--unit));
	}

	/* Behind the hill, so only their heads show above it. */
	.otters {
		position: absolute;
		inset: 0;
		z-index: -2;
		pointer-events: none;
	}

	.otter {
		position: absolute;
		overflow: hidden;
		transform: translate(-50%, -50%) rotate(-5.38deg);
	}

	.otter img {
		display: block;
		width: 100%;
		height: auto;
	}

	@media (prefers-reduced-motion: no-preference) {
		.otter img {
			--otter-peek-offset: 105%;
			transform: translateY(var(--otter-peek-offset));
		}
	}

	.otter-large {
		top: calc(97.5 * var(--unit));
		left: calc(1135.5 * var(--unit));
		width: calc(220 * var(--unit));
	}

	.otter-small {
		top: calc(229.8 * var(--unit));
		left: calc(1297 * var(--unit));
		width: calc(108 * var(--unit));
	}

	.subtitle {
		position: absolute;
		top: calc(271.7 * var(--unit));
		left: calc(765 * var(--unit));
		width: max-content;
		margin: 0;
		font-family: var(--font-body);
		font-size: calc(24 * var(--unit));
		line-height: calc(29 * var(--unit));
		--shift: 0;
		text-align: center;
		/* The hacker button nudges it 2 units right and 11 down. */
		transform: translate(
			calc(-50% + var(--shift, 0) * 2 * var(--unit)),
			calc(var(--shift, 0) * 11 * var(--unit))
		);
	}

	.decoration {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.decoration img {
		position: absolute;
		top: calc(var(--y) * var(--unit));
		left: calc(var(--x) * var(--unit));
		width: calc(var(--width) * var(--unit));
		height: auto;
		transform: translate(-50%, -50%) rotate(var(--rotate));
	}

	/* Each button keeps the box it has at rest, so hovering stays steady while its pill moves. */
	.application {
		--scale: 1;
		position: absolute;
		pointer-events: auto;
		top: calc(var(--y) * var(--unit));
		left: calc(var(--x) * var(--unit));
		width: calc(704 * var(--scale) * var(--unit));
		height: calc(174 * var(--scale) * var(--unit));
		border-radius: calc(80 * var(--scale) * var(--unit));
		color: var(--color-white);
		text-decoration: none;
		transform: translate(calc(-50% + var(--shift, 0) * 6 * var(--unit)), -50%) rotate(var(--rotate));
		-webkit-tap-highlight-color: transparent;
	}

	a.application {
		cursor: pointer;
	}

	.application:focus-visible {
		outline: none;
	}

	/* Back to front: subtitle, sprites, mentor button, hacker button, chevrons. */
	.decoration {
		z-index: 1;
	}

	.application.mentor {
		z-index: 2;
	}

	.application.hacker {
		z-index: 3;
	}

	.chevron {
		z-index: 4;
	}

	.application.hacker {
		--shift: 0;
		--x: 762.3;
		--y: 548.37;
		--rotate: 5.89deg;
		--front: linear-gradient(to bottom, #f9b200, #fe4c01 110.34%);
		--front-border: #f9b200;
		--back: linear-gradient(-75.53deg, #f9b200 28.455%, #fe4c01 70.682%);
		--back-border: #fe4c01;
		--deadline: #ffbe1c;
		--drop: 12;
	}

	.application.mentor {
		--grow: 0;
		--x: 747.9;
		--y: 765.4;
		--rotate: -7.42deg;
		--scale: 0.6299;
		--front: linear-gradient(to bottom, #0152ce, #042557 110.34%);
		--front-border: #cee5ff;
		--back: linear-gradient(-75.46deg, rgb(1 82 206) 28.455%, rgb(6 7 75) 70.682%);
		--back-border: #094b96;
		--deadline: #5ba0f8;
		/* 8.1 units at the mentor button's size. */
		--drop: 12.86;
	}

	/* The pill is drawn at the hacker button's size and scaled. Hovered, the mentor one grows to
	   that size and moves to (757.5, 900): Figma frame 36's place, 104 units higher so it takes the
	   hacker button's spot under the subtitle. That is 9.6 right and 198.7 up, or (35.18, -195.8)
	   along its turned axes. */
	.pill {
		position: absolute;
		top: 50%;
		left: 50%;
		width: calc(704 * var(--unit));
		height: calc(174 * var(--unit));
		transform: translate(-50%, -50%)
			translate(
				calc(var(--grow, 0) * 35.18 * var(--unit)),
				calc(var(--grow, 0) * -195.8 * var(--unit))
			)
			scale(calc(var(--scale) + var(--grow, 0) * (1 - var(--scale))));
	}

	.pill-back,
	.pill-front {
		position: absolute;
		inset: 0;
		border: 1px solid var(--front-border);
		border-radius: calc(80 * var(--unit));
		background: var(--front);
	}

	.pill-back {
		border-color: var(--back-border);
		background: var(--back);
		transform: translateY(calc(var(--drop) * var(--unit)));
	}

	.pill-front {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: calc(7 * var(--unit));
		padding: calc(22 * var(--unit)) calc(23 * var(--unit));
		font-family: var(--font-heading);
		line-height: 1;
		white-space: nowrap;
	}

	.application:focus-visible .pill-front {
		outline: 3px solid var(--color-white);
		outline-offset: 4px;
	}

	/* Figma's text boxes: 78 units for the title and 44 for the deadline. */
	.title {
		font-size: calc(64 * var(--unit));
		font-weight: 900;
		line-height: calc(78 * var(--unit));
	}

	time {
		color: var(--deadline);
		font-size: calc(32 * var(--unit));
		font-weight: 700;
		line-height: calc(44 * var(--unit));
	}

	.chevron {
		position: absolute;
		top: 0;
		left: 0;
		width: calc(var(--width) * var(--unit));
		height: calc(var(--height) * var(--unit));
		pointer-events: none;
		/* Figma mirrors each chevron's container and turns it. This puts the chevron's middle at
		   (x, y) and turns and mirrors the container around that point. */
		transform-origin: 0 0;
		transform: translate(calc(var(--x) * var(--unit)), calc(var(--y) * var(--unit)))
			rotate(var(--turn)) scale(var(--size), calc(-1 * var(--size)))
			translate(calc(-1 * var(--local-x) * var(--unit)), calc(-1 * var(--local-y) * var(--unit)));
	}

	.chevron-float {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.chevron img {
		position: absolute;
		top: var(--image-top);
		left: var(--image-left);
		width: var(--image-width);
		height: var(--image-height);
		/* How the static image turns on Y as it travels (see travel()). */
		scale: var(--face, 1) 1;
	}

	/* The live canvas covers the space the chevron turns through; brackets3d.ts places it. */
	.chevron canvas {
		position: absolute;
		display: none;
	}

	.chevron:global(.is-live) img {
		visibility: hidden;
	}

	.chevron:global(.is-live) canvas {
		display: block;
	}

	/* The grown mentor button covers the hacker one, which is faded and on top, so it lets the
	   pointer through. The faded mentor button still takes the pointer: one that stopped taking it
	   would not notice the pointer arriving from the hacker button until it moved again. */
	.stage[data-active='mentor'] .application.hacker {
		pointer-events: none;
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* No Figma frame covers phones: the buttons stack across most of the width, with one chevron
	   and group of sprites on each side. A tap acts as a hover. The 402-wide frame grows with the
	   screen up to 1.25 times, then stays centred. */
	@media (width < 48rem) {
		.horizon {
			width: 248%;
			margin-left: -74%;
		}

		.stage {
			--phone-unit: min(100cqw / 402, 1.25px);
			--fit: 1;
			--phone-left: calc(50cqw - 201 * var(--phone-unit));
			--unit: var(--phone-unit);
			height: calc(620 * var(--phone-unit));
		}

		.otter-large {
			top: calc(-41 * var(--unit));
			left: calc(var(--phone-left) + 268.6 * var(--unit));
			width: calc(114 * var(--unit));
		}

		.otter-small {
			top: calc(16.3 * var(--unit));
			left: calc(var(--phone-left) + 343.9 * var(--unit));
			width: calc(56 * var(--unit));
		}

		.subtitle {
			top: calc(150 * var(--unit));
			left: 50%;
			font-size: 1rem;
			line-height: 1.25;
		}

		.decoration img {
			top: calc(var(--phone-y) * var(--unit));
			left: calc(var(--phone-left) + var(--phone-x) * var(--unit));
			width: calc(var(--phone-width) * var(--unit));
		}

		/* 704 units of the hacker pill fill 338 of the phone frame. */
		.application {
			--unit: calc(var(--phone-unit) * 338 / 704);
			left: 50%;
		}

		.application.hacker {
			top: calc(272 * var(--phone-unit));
		}

		.application.mentor {
			top: calc(392 * var(--phone-unit));
		}

		.chevron {
			transform: translate(
					calc(var(--phone-left) + var(--phone-x) * var(--unit)),
					calc(var(--phone-y) * var(--unit))
				)
				rotate(var(--phone-turn)) scale(var(--phone-size), calc(-1 * var(--phone-size)))
				translate(
					calc(-1 * var(--phone-local-x) * var(--unit)),
					calc(-1 * var(--phone-local-y) * var(--unit))
				);
		}
	}
</style>
