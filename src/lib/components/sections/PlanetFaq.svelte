<script lang="ts">
	import { cubicBezier, floatSprites, gsap, ScrollTrigger } from '#lib/gsap.ts';
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import upperDesktopConstellation from '#lib/assets/space/constellations/schedule/desktop-faq-constellation.svg';
	import mobileConstellation from '#lib/assets/space/constellations/faq-mobile-left.svg';
	import bluePlanet from '#lib/assets/space/planets/blue-rimmed-planet.webp';
	import goldPlanet from '#lib/assets/space/planets/gold-rimmed-planet.webp';
	import lightBluePlanet from '#lib/assets/space/planets/light-blue-rimmed-planet.webp';
	import orangePlanet from '#lib/assets/space/planets/orange-rimmed-planet.webp';
	import purplePlanet from '#lib/assets/space/planets/purple-rimmed-planet.webp';
	import blueMoon from '#lib/assets/space/planets/small-white-to-blue-planet.webp';
	import orangeMoon from '#lib/assets/space/planets/small-white-to-orange-planet.webp';
	import purpleMoon from '#lib/assets/space/planets/small-white-to-purple-planet.webp';
	import outlineStar from '#lib/assets/space/stars/blue-outline-star.svg';
	import mobileOutlineStar from '#lib/assets/space/stars/faq-mobile-outline-star.svg';
	import smallStar from '#lib/assets/space/stars/small-translucent-star.svg';
	import blueSprite from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import blueGoldSprite from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import cornerSprite from '#lib/assets/sprites/iridescent-angle-sprite.svg';
	import desktopCrescent from '#lib/assets/sprites/faq-desktop-crescent.svg';
	import mobileCrescent from '#lib/assets/sprites/faq-mobile-crescent.svg';
	import mobileRibbon from '#lib/assets/sprites/faq-mobile-ribbon.svg';
	import orangeChevron from '#lib/assets/sprites/orange-white-chevron-sprite.svg';
	import mobileChevron from '#lib/assets/sprites/faq-mobile-chevron.svg';
	import orangeZigzag from '#lib/assets/sprites/orange-white-zigzag-sprite.svg';
	import mobileZigzag from '#lib/assets/sprites/zigzag-mobile.webp';
	import { faqItems } from '#lib/faq.ts';

	type PlanetName = keyof typeof faqItems;

	/*
	 * The question planets, in the order they travel: each follows the one before it down the path.
	 * `art` places the artwork, which includes its grainy rim, over the planet's circle: `w` is its
	 * width and `dx`/`dy` nudge its centre, all as percentages of the circle. `answer` is the open
	 * planet's height and diameter in Figma units.
	 *
	 * `title` (desktop) and `phoneTitle` (phones) resize one planet's question text without touching
	 * its "Question" tag: 1 is the Figma size, 0.75 is a quarter smaller, 1.2 is a fifth bigger. Every
	 * planet passes through the small top slot, so lower the setting if its text spills past it there.
	 */
	const planets = [
		{
			name: 'gold',
			image: goldPlanet,
			art: { w: 104.7, dx: 0, dy: 0 },
			title: 0.75,
			phoneTitle: 0.85,
			answer: { y: 703.5, d: 331 }
		},
		{
			name: 'orange',
			image: orangePlanet,
			art: { w: 102.2, dx: 0, dy: 0 },
			title: 0.62,
			phoneTitle: 0.8,
			answer: { y: 707, d: 358 }
		},
		{
			name: 'blue',
			image: bluePlanet,
			art: { w: 104.2, dx: 0, dy: 0 },
			title: 1,
			phoneTitle: 1,
			answer: { y: 697.5, d: 379 }
		},
		{
			name: 'lightBlue',
			image: lightBluePlanet,
			art: { w: 102.23, dx: 0.565, dy: 0.145 },
			title: 0.7,
			phoneTitle: 0.8,
			answer: { y: 698, d: 362 }
		},
		{
			name: 'purple',
			image: purplePlanet,
			art: { w: 104.2, dx: 0.64, dy: 0.165 },
			title: 0.7,
			phoneTitle: 0.8,
			answer: { y: 698, d: 362 }
		}
	] as const;

	/*
	 * The three slots the question planets pass through, in Figma units. Desktop slots come from
	 * frames 39–41 (1512 × 982): `x`/`y` are centres, `d` is the planet's diameter and `label` sizes
	 * its tag and question. Phone slots use a 402-wide frame, where every planet is 124 units wide.
	 *
	 * The planets ride the circle through the slots: top to bottom on desktop, left to right on
	 * phones. Each fades in on its way to the first slot, fades out past the last one, then comes
	 * round again, so all five questions take turns on screen.
	 */
	const slots = {
		desktop: [
			{ x: 952.5, y: 184.5, d: 243, label: 1 },
			{ x: 1174, y: 422, d: 308, label: 1 },
			{ x: 1179, y: 803, d: 362, label: 1.321 }
		],
		phone: [
			{ x: 67, y: 70 },
			{ x: 201, y: 98 },
			{ x: 335, y: 70 }
		]
	};

	// Seconds a planet takes to glide from one slot to the next. Raise it to slow the planets down.
	const secondsPerSlot = 10;

	type Point = { x: number; y: number };
	const degrees = (radians: number) => (radians * 180) / Math.PI;

	// The circle through the three slots, and the angles along it where a planet stops being drawn
	// (before the first slot), sits in each slot, and has faded out (past the last one).
	function trackThrough([a, b, c]: Point[]) {
		const square = (p: Point) => p.x ** 2 + p.y ** 2;
		const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
		const x = (square(a) * (b.y - c.y) + square(b) * (c.y - a.y) + square(c) * (a.y - b.y)) / d;
		const y = (square(a) * (c.x - b.x) + square(b) * (a.x - c.x) + square(c) * (b.x - a.x)) / d;
		const [first, middle, last] = [a, b, c].map((p) => degrees(Math.atan2(p.y - y, p.x - x)));
		const angles = [first - 0.8 * (middle - first), first, middle, last, last + (last - middle)];
		return { x, y, r: Math.hypot(a.x - x, a.y - y), angles };
	}

	const tracks = { desktop: trackThrough(slots.desktop), phone: trackThrough(slots.phone) };
	const sizes = slots.desktop.map(({ d }) => d);
	const labels = slots.desktop.map(({ label }) => label);
	// The same five stops for the desktop size and label: a fading-in planet starts a fifth smaller.
	const stops = {
		sizes: [0.8 * sizes[0], ...sizes, sizes[2]],
		labels: [0.8 * labels[0], ...labels, labels[2]]
	};
	const largest = { d: Math.max(...sizes), label: Math.max(...labels) };

	/*
	 * Reads a value at `s` slots along the path, from five stops at s = -1, 0, 1, 2 and 3. It draws a
	 * smooth curve through the stops that never overshoots them, so a planet glides through each slot
	 * without speeding up or slowing down all at once.
	 */
	function along(values: number[], s: number) {
		const last = values.length - 1;
		const t = Math.min(Math.max(s + 1, 0), last);
		const i = Math.min(Math.floor(t), last - 1);
		const slope = (k: number) => {
			const before = values[k] - values[Math.max(k - 1, 0)];
			const after = values[Math.min(k + 1, last)] - values[k];
			if (k === 0) return after;
			if (k === last) return before;
			if (before * after <= 0) return 0;
			const mean = (before + after) / 2;
			return Math.sign(mean) * Math.min(Math.abs(mean), 3 * Math.abs(before), 3 * Math.abs(after));
		};
		const u = t - i;
		const [p0, p1, m0, m1] = [values[i], values[i + 1], slope(i), slope(i + 1)];
		return (
			(2 * u ** 3 - 3 * u ** 2 + 1) * p0 +
			(u ** 3 - 2 * u ** 2 + u) * m0 +
			(3 * u ** 2 - 2 * u ** 3) * p1 +
			(u ** 3 - u ** 2) * m1
		);
	}

	function pointOn(track: ReturnType<typeof trackThrough>, s: number): Point {
		const angle = (along(track.angles, s) * Math.PI) / 180;
		return { x: track.x + track.r * Math.cos(angle), y: track.y + track.r * Math.sin(angle) };
	}

	const smoothstep = (t: number) => {
		const clamped = Math.min(Math.max(t, 0), 1);
		return clamped * clamped * (3 - 2 * clamped);
	};

	// 0 before the first slot, 1 from the first slot to the last, then back to 0 one slot later.
	const fadeAt = (s: number) => (s < 0 ? smoothstep(s + 1) : smoothstep(3 - s));

	// How many slots along the path a planet is, from -1 (about to fade in) up to 4 (faded out).
	const slotOf = (index: number, offset: number) => {
		const count = planets.length;
		return ((((index + offset + 1) % count) + count) % count) - 1;
	};

	// The CSS custom properties that draw a planet `s` slots along the path.
	function place(s: number) {
		const desktop = pointOn(tracks.desktop, s);
		const phone = pointOn(tracks.phone, s);
		const size = along(stops.sizes, s) / largest.d;
		return {
			'--desk-x': desktop.x.toFixed(2),
			'--desk-y': desktop.y.toFixed(2),
			'--desk-size': size.toFixed(4),
			// Figma's tag and question grow less than the planet between the slots.
			'--label-fit': (along(stops.labels, s) / largest.label / size).toFixed(4),
			'--phone-x': phone.x.toFixed(2),
			'--phone-y': phone.y.toFixed(2),
			'--fade': fadeAt(s).toFixed(3)
		};
	}

	// Where each planet starts, which is also where it stays without JavaScript.
	const startingSpots = planets.map((_, index) => place(slotOf(index, 0)));

	/*
	 * The three swirl arms from Figma frame 1423:4979, in the coordinates of its first stage, where the
	 * planet is 43.5 units wide and centred on the origin. The arms SVG spans the 223-unit planet of
	 * the last stage, so scaling the whole SVG to the answer planet keeps every stage in proportion.
	 */
	const armPath =
		'M0 0.123C39.99-2.699 45.823 43.763 46.043 55.522L22.159 35.772C17.13 29.269 30.521 16.537 0 0.123Z';
	const armTransforms = [
		'matrix(-0.971 0.24 -0.24 -0.971 39.518 48.794)',
		'matrix(0.729 0.684 -0.684 0.729 21.605 -57.74)',
		'matrix(0.305 -0.952 0.952 0.305 -58.81 5.987)'
	];

	// The dashed orbits, in Figma units: the desktop group starts 300 units above the system. Each
	// turns once every `period` seconds, starting from Figma's `ringAngle`.
	const ringAngle = 6.15;
	const rings = {
		desktop: [
			{ name: 'inner', cx: 509.1, cy: 698.1, r: 208.06, period: 90 },
			{ name: 'middle', cx: 509.2, cy: 698.4, r: 383.5, period: 150 },
			{ name: 'outer', cx: 540.7, cy: 633.7, r: 897.67, period: 240 }
		],
		phone: [
			{ name: 'inner', cx: 201, cy: 395, r: 137, period: 90 },
			{ name: 'middle', cx: 201, cy: 395, r: 190, period: 150 }
		]
	};

	/*
	 * The moon rides the middle ring and follows the chosen question, so it stays between that planet
	 * and the answer. Figma sets it a few degrees off the line between them in each slot (these
	 * angles match the CSS below); it keeps those nudges as the planet moves.
	 */
	const moonAngles = { desktop: [-51.7, -24.9, 18.34], phone: [-114.4, -90, -65.6] };
	const moonEase = cubicBezier(0.55, 0, 0.3, 1);

	function moonAngleFor(layout: 'desktop' | 'phone', s: number) {
		const ring = rings[layout][1];
		const toward = (p: Point) => degrees(Math.atan2(p.y - ring.cy, p.x - ring.cx));
		const nudge = (slot: number) => moonAngles[layout][slot] - toward(slots[layout][slot]);
		const slot = Math.min(Math.max(s, 0), 2);
		const i = Math.min(Math.floor(slot), 1);
		return toward(pointOn(tracks[layout], s)) + nudge(i) + (nudge(i + 1) - nudge(i)) * (slot - i);
	}

	let active = $state<PlanetName>('blue');
	// Hold the first grow until the planet scrolls into view; without JavaScript it plays on load.
	let waiting = $state(false);
	// Set once JavaScript steers the moon, which turns off its CSS transition.
	let driven = $state(false);
	let section: HTMLElement;
	let system: HTMLElement;

	// How many slots the planets have travelled, how fast they move (0 to 1), and the cross-fade used
	// instead of gliding when someone asks for less motion.
	const travel = { offset: 0 };
	const pace = { speed: 0 };
	const stepFade = { value: 1 };
	let started = false;
	let hovering = false;
	let keyboardFocus = false;
	let lessMotion: MediaQueryList | undefined;
	let moonAngle = moonAngles.desktop[2];
	let moonBlend = { from: 0, start: -Infinity };

	function choose(name: PlanetName) {
		if (name === active) return;
		// Glide the moon from where it is now towards the newly chosen planet, which may be moving.
		moonBlend = { from: moonAngle, start: performance.now() };
		active = name;
	}

	// The planets hold still while a pointer is over one or the keyboard is on one, so they are easy
	// to read and click. They ease to a stop and back up to speed.
	function updatePace() {
		const moving = started && !hovering && !keyboardFocus;
		gsap.to(pace, { speed: moving ? 1 : 0, duration: 0.6, ease: 'sine.inOut', overwrite: true });
	}

	function crossFadeTo(offset: number) {
		gsap
			.timeline()
			.to(stepFade, { value: 0, duration: 0.3, ease: 'sine.in', overwrite: true })
			.call(() => {
				travel.offset = offset % planets.length;
			})
			.to(stepFade, { value: 1, duration: 0.3, ease: 'sine.out' });
	}

	// Tabbing to a planet that has faded out moves the planets until it is back in a slot.
	function bringIntoView(index: number) {
		const s = slotOf(index, travel.offset);
		const shift = s < 0 ? -s : s > 3 ? 5 - s : s > 2 ? 2 - s : 0;
		if (!shift) return;
		if (lessMotion?.matches) return crossFadeTo(travel.offset + shift);
		gsap.to(travel, {
			offset: travel.offset + shift,
			duration: 0.6 + 0.3 * Math.abs(shift),
			ease: 'power2.inOut',
			overwrite: true
		});
	}

	onMount(() => {
		let startTimer: ReturnType<typeof setTimeout> | undefined;
		waiting = true;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				waiting = false;
				observer.disconnect();
				// Let the open planet finish growing before the question planets set off.
				startTimer = setTimeout(() => {
					started = true;
					updatePace();
				}, 2000);
			},
			{ threshold: 0.35 }
		);
		observer.observe(system);

		const motion = gsap.matchMedia(section);
		motion.add(
			{ motion: '(prefers-reduced-motion: no-preference)', compact: '(width < 60rem)' },
			({ conditions }) => {
				if (!conditions?.motion) return;
				const drift = conditions.compact ? 16 : 40;
				gsap.fromTo(
					section.querySelector('.section-art'),
					{ y: -drift },
					{
						y: drift,
						ease: 'none',
						scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true }
					}
				);
				floatSprites(
					section,
					section.querySelectorAll('.section-art .float'),
					conditions.compact ?? false
				);

				// The orbits turn so slowly that 15 steps a second move a dash about a pixel at a time.
				// A CSS animation would redraw their large, masked layers every frame, which is slow
				// where the browser composites in software, as Firefox does on many PCs.
				const orbits = [...section.querySelectorAll<SVGElement>('.ring')];
				const start = performance.now();
				const turn = () => {
					const seconds = (performance.now() - start) / 1000;
					for (const orbit of orbits) {
						const period = Number(orbit.dataset.period);
						orbit.style.rotate = `${(ringAngle + (360 * seconds) / period) % 360}deg`;
					}
				};
				let timer: ReturnType<typeof setInterval> | undefined;
				ScrollTrigger.create({
					trigger: section,
					start: 'top bottom',
					end: 'bottom top',
					onToggle: ({ isActive }) => {
						clearInterval(timer);
						if (isActive) timer = setInterval(turn, 1000 / 15);
					}
				});
				return () => {
					clearInterval(timer);
					orbits.forEach((orbit) => (orbit.style.rotate = `${ringAngle}deg`));
				};
			}
		);

		// The question planets' journey, drawn every frame while the section is on screen.
		lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
		const wide = matchMedia('(width >= 60rem)');
		const questions = [...system.querySelectorAll<HTMLElement>('.question')];
		const activeSlot = () =>
			slotOf(
				planets.findIndex(({ name }) => name === active),
				travel.offset
			);
		let moonFade = fadeAt(activeSlot());
		let stepClock = 0;
		let onScreen = false;

		const write = (element: HTMLElement, name: string, value: string) => {
			if (element.style.getPropertyValue(name) !== value) element.style.setProperty(name, value);
		};

		const draw = (seconds: number) => {
			questions.forEach((question, index) => {
				const s = slotOf(index, travel.offset);
				for (const [name, value] of Object.entries(place(s))) write(question, name, value);
				// A nearly faded planet lets clicks through, but the keyboard can still reach it.
				question.style.pointerEvents = fadeAt(s) < 0.25 ? 'none' : '';
			});

			const s = activeSlot();
			let angle = moonAngleFor(wide.matches ? 'desktop' : 'phone', s);
			// With less motion the moon jumps straight to the chosen planet, as before.
			const blend = lessMotion?.matches ? 1 : (performance.now() - moonBlend.start) / 1100;
			if (blend < 1) angle = moonBlend.from + (angle - moonBlend.from) * moonEase(blend);
			moonAngle = angle;
			// The moon fades with its planet, and eases in when a faded planet is chosen.
			moonFade += (fadeAt(s) - moonFade) * (1 - Math.exp(-seconds / 0.2));
			write(system, '--moon-angle', `${angle.toFixed(2)}deg`);
			write(system, '--moon-fade', moonFade.toFixed(3));
			write(system, '--step-fade', stepFade.value.toFixed(3));
		};

		const tick = (_time: number, deltaTime: number) => {
			if (!onScreen) return;
			const seconds = Math.min(deltaTime, 100) / 1000;
			if (lessMotion?.matches) {
				// No gliding: hold each set of questions, then cross-fade to the next.
				if (started && !hovering && !keyboardFocus) stepClock += seconds;
				if (stepClock >= secondsPerSlot) {
					stepClock = 0;
					crossFadeTo(Math.round(travel.offset) + 1);
				}
			} else if (!gsap.isTweening(travel)) {
				travel.offset = (travel.offset + (pace.speed * seconds) / secondsPerSlot) % planets.length;
			}
			draw(seconds);
		};

		const visibility = ScrollTrigger.create({
			trigger: section,
			start: 'top bottom',
			end: 'bottom top',
			onToggle: ({ isActive }) => (onScreen = isActive)
		});
		onScreen = visibility.isActive;
		driven = true;
		draw(0);
		gsap.ticker.add(tick);

		return () => {
			observer.disconnect();
			clearTimeout(startTimer);
			motion.revert();
			gsap.ticker.remove(tick);
			visibility.kill();
			gsap.killTweensOf([travel, pace, stepFade]);
		};
	});

	/*
	 * A long answer fades at the bottom while more of it is below (Figma frame 39) and gets a thin
	 * scrollbar beside it (frame 1577:2). The bar shows how much is visible and where; dragging it,
	 * or pressing its track, scrolls the answer.
	 */
	const scrollbar: Attachment<HTMLElement> = (answer) => {
		const box = answer.querySelector<HTMLElement>('.answer-scroll');
		const track = answer.querySelector<HTMLElement>('.scrollbar');
		const thumb = track?.firstElementChild;
		if (!box || !track || !thumb) return;
		const update = () => {
			const range = box.scrollHeight - box.clientHeight;
			answer.classList.toggle('scrolls', range > 2);
			box.classList.toggle('has-more', box.scrollTop < range - 2);
			answer.style.setProperty('--thumb-size', `${box.clientHeight / box.scrollHeight}`);
			answer.style.setProperty('--thumb-at', `${range > 0 ? box.scrollTop / range : 0}`);
		};
		// Measured on screen, so the zoom and scaling of the layout cancel out.
		let grab = 0;
		const drag = (event: PointerEvent) => {
			const bar = track.getBoundingClientRect();
			const free = bar.height - thumb.getBoundingClientRect().height;
			const range = box.scrollHeight - box.clientHeight;
			box.scrollTop = ((event.clientY - bar.top - grab) / free) * range;
		};
		const press = (event: PointerEvent) => {
			const { top, height } = thumb.getBoundingClientRect();
			// Hold the thumb where it was grabbed; a press on the track centres it there.
			grab = thumb.contains(event.target as Node) ? event.clientY - top : height / 2;
			track.setPointerCapture(event.pointerId);
			track.addEventListener('pointermove', drag);
			drag(event);
		};
		const release = () => track.removeEventListener('pointermove', drag);

		const resize = new ResizeObserver(update);
		resize.observe(box);
		box.addEventListener('scroll', update, { passive: true });
		track.addEventListener('pointerdown', press);
		track.addEventListener('lostpointercapture', release);
		update();
		return () => {
			resize.disconnect();
			box.removeEventListener('scroll', update);
			track.removeEventListener('pointerdown', press);
			track.removeEventListener('lostpointercapture', release);
		};
	};
</script>

<section id="faq" aria-labelledby="faq-heading" bind:this={section}>
	<div class="section-art" aria-hidden="true">
		<img class="desktop-upper-constellation" src={upperDesktopConstellation} alt="" />
		<svg class="desktop-sky-lines" viewBox="1150 -60 320 240">
			<path class="sky-line" d="M1442.73-34.39 1217.4 139.79" />
			<path
				class="sky-star"
				transform="matrix(-0.823 0.568 0.568 0.823 1201.811 116.178)"
				d="M25.884 8.005C26.825 5.338 30.596 5.338 31.538 8.005L34.45 16.252C34.874 17.45 36.007 18.252 37.278 18.252H46.135C49.1 18.252 50.266 22.095 47.802 23.742L41.077 28.237C39.938 28.999 39.46 30.436 39.916 31.728L42.584 39.282C43.544 42.001 40.488 44.375 38.091 42.773L30.377 37.617C29.368 36.943 28.053 36.943 27.045 37.617L19.331 42.773C16.933 44.375 13.877 42.001 14.838 39.282L17.505 31.728C17.962 30.436 17.484 28.999 16.344 28.237L9.62 23.742C7.155 22.095 8.322 18.252 11.286 18.252H20.144C21.415 18.252 22.548 17.45 22.971 16.252L25.884 8.005Z"
			/>
		</svg>
		<img class="mobile-constellation" src={mobileConstellation} alt="" loading="lazy" />
		<img class="float star-top" src={smallStar} alt="" />
		<picture>
			<source media="(width < 60rem)" srcset={mobileOutlineStar} />
			<img class="float outline-star" src={outlineStar} alt="" />
		</picture>
		<img class="float sprite-blue" src={blueSprite} alt="" />
		<img class="float sprite-blue-gold" src={blueGoldSprite} alt="" />
		<img class="float desktop-crescent" src={desktopCrescent} alt="" />
		<img class="float sprite-crescent" src={mobileCrescent} alt="" loading="lazy" />
		<picture>
			<source media="(width < 60rem)" srcset={mobileRibbon} />
			<img class="float sprite-corner" src={cornerSprite} alt="" />
		</picture>
		<img class="float chevron-top" src={mobileChevron} alt="" loading="lazy" />
		<img class="float chevron-bottom" src={orangeChevron} alt="" />
		<picture>
			<source media="(width < 60rem)" srcset={mobileZigzag} />
			<img class="float zigzag-bottom" src={orangeZigzag} alt="" />
		</picture>
	</div>

	<header>
		<h2 id="faq-heading">Frequently Asked Questions</h2>
		<p>Still confused? Take a gander at the all-knowing planet.</p>
	</header>

	<div
		class="system"
		class:waiting
		class:driven
		data-active={active}
		style:--question-d={largest.d}
		style:--label-scale={largest.label}
		bind:this={system}
	>
		{#each Object.entries(rings) as [layout, layoutRings] (layout)}
			<div class="rings {layout}-rings" aria-hidden="true">
				{#each layoutRings as { name, cx, cy, r, period } (name)}
					<!-- Each ring is its own box, so turning it moves a finished layer instead of
					     repainting the whole drawing every frame. -->
					<svg
						class="ring ring-{name}"
						viewBox="{-r} {-r} {2 * r} {2 * r}"
						style="--cx: {cx}; --cy: {cy}; --r: {r}; rotate: {ringAngle}deg"
						data-period={period}
					>
						<circle {r} />
					</svg>
				{/each}
			</div>
		{/each}

		<svg class="filters" aria-hidden="true" width="0" height="0">
			<!-- Roughens the swirl arms' edges like Figma's texture effect. -->
			<filter id="faq-rough-edge" x="-20%" y="-20%" width="140%" height="140%">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
				<feDisplacementMap
					in="SourceGraphic"
					scale="2.5"
					xChannelSelector="R"
					yChannelSelector="G"
				/>
			</filter>
		</svg>

		{#each planets as planet (planet.name)}
			<div
				class="answer-planet"
				class:active={active === planet.name}
				data-planet={planet.name}
				style:--answer-y={planet.answer.y}
				style:--answer-d={planet.answer.d}
				style:--art-w="{planet.art.w}%"
				style:--art-dx="{planet.art.dx}%"
				style:--art-dy="{planet.art.dy}%"
				aria-hidden="true"
			>
				<svg class="arms" viewBox="-111.5 -111.5 223 223">
					{#each armTransforms as transform (transform)}
						<path d={armPath} {transform} />
					{/each}
				</svg>
				<img class="answer-art" src={planet.image} alt="" />
			</div>
		{/each}

		<div class="moon-orbit" aria-hidden="true">
			<div class="moon">
				<img class="moon-blue" src={blueMoon} alt="" />
				<img class="moon-orange" src={orangeMoon} alt="" />
				<img class="moon-purple" src={purpleMoon} alt="" />
				<span class="moon-gold" style:--moon-shape={`url(${orangeMoon})`}></span>
			</div>
		</div>

		{#each planets as planet (planet.name)}
			{@const item = faqItems[planet.name]}
			<div
				class="answer"
				class:active={active === planet.name}
				data-planet={planet.name}
				{@attach scrollbar}
			>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users need to focus and scroll long answers.) -->
				<div
					class="answer-scroll"
					id={`faq-answer-${planet.name}`}
					role="region"
					aria-labelledby={`faq-question-${planet.name}`}
					tabindex="0"
				>
					<div class="answer-copy">
						{#if 'checklist' in item}
							<p>{item.intro}</p>
							<ul>
								{#each item.checklist as entry (entry)}
									<li>{entry}</li>
								{/each}
							</ul>
						{/if}
						<p>{item.answer}</p>
					</div>
				</div>
				<div class="scrollbar" aria-hidden="true"><span></span></div>
			</div>
		{/each}

		{#each planets as planet, index (planet.name)}
			{@const spot = startingSpots[index]}
			<button
				class="question"
				type="button"
				data-planet={planet.name}
				id={`faq-question-${planet.name}`}
				aria-expanded={active === planet.name}
				aria-controls={`faq-answer-${planet.name}`}
				style:--desk-x={spot['--desk-x']}
				style:--desk-y={spot['--desk-y']}
				style:--desk-size={spot['--desk-size']}
				style:--label-fit={spot['--label-fit']}
				style:--phone-x={spot['--phone-x']}
				style:--phone-y={spot['--phone-y']}
				style:--fade={spot['--fade']}
				style:--title-scale={planet.title}
				style:--phone-title-scale={planet.phoneTitle}
				style:--art-w="{planet.art.w}%"
				style:--art-dx="{planet.art.dx}%"
				style:--art-dy="{planet.art.dy}%"
				onclick={() => choose(planet.name)}
				onpointerenter={(event) => {
					if (event.pointerType === 'touch') return;
					hovering = true;
					updatePace();
				}}
				onpointerleave={() => {
					hovering = false;
					updatePace();
				}}
				onfocus={(event) => {
					if (!event.currentTarget.matches(':focus-visible')) return;
					keyboardFocus = true;
					updatePace();
					bringIntoView(index);
				}}
				onblur={() => {
					keyboardFocus = false;
					updatePace();
				}}
			>
				<img class="question-art" src={planet.image} alt="" />
				<span class="question-label">
					<span class="question-pill" aria-hidden="true">
						<span class="arrow">←</span> Question
					</span>
					<span class="question-title">{faqItems[planet.name].question}</span>
				</span>
			</button>
		{/each}
	</div>
</section>

<style>
	/* Lets the moon's angle animate, so it travels along its ring instead of jumping. */
	@property --moon-angle {
		syntax: '<angle>';
		inherits: true;
		initial-value: 0deg;
	}

	section {
		/* One Figma unit. Phones and tablets use a 402-wide frame, capped at 34rem. */
		--u: min(calc(100vw / 402), calc(34rem / 402));
		position: relative;
		isolation: isolate;
		padding-block: calc(67 * var(--u)) calc(120 * var(--u));
	}

	section::before {
		position: absolute;
		inset: 0 0 auto;
		z-index: -1;
		height: calc(48 * var(--u));
		background: var(--mobile-schedule-faq-edge, transparent);
		mask-image: linear-gradient(#000, transparent);
		pointer-events: none;
		content: '';
	}

	@media (48rem <= width < 60rem) {
		section::before {
			height: clamp(8rem, 22vw, 19rem);
			background: var(--schedule-faq-edge, transparent);
		}
	}

	/* Left-aligned, 24 units in from the phone frame's edge, like Figma frame 1577:2 on desktop. */
	header {
		position: relative;
		z-index: 1;
		width: calc(354 * var(--u));
		margin-inline: auto;
	}

	h2 {
		margin: 0;
		font-family: var(--font-heading);
		font-size: calc(28 * var(--u));
		letter-spacing: -0.05em;
		line-height: calc(32 * var(--u));
	}

	header p {
		max-width: calc(264 * var(--u));
		margin: calc(8 * var(--u)) 0 0;
		font-family: var(--font-heading);
		font-size: max(0.875rem, calc(16 * var(--u)));
		font-weight: 700;
		line-height: 1.25;
		text-wrap: balance;
	}

	/* Section art */

	.section-art {
		position: absolute;
		inset: 0;
		width: calc(402 * var(--u));
		margin-inline: auto;
		pointer-events: none;
	}

	.section-art > svg,
	.section-art img {
		position: absolute;
	}

	.desktop-upper-constellation,
	.desktop-sky-lines,
	.desktop-crescent,
	.chevron-bottom,
	.star-top {
		display: none;
	}

	.mobile-constellation {
		inset: calc(211 * var(--u)) auto auto calc(33.7 * var(--u));
		width: calc(379.5 * var(--u));
		transform: translate(-50%, -50%) rotate(-18.5deg);
	}

	.outline-star {
		inset: auto auto calc(52 * var(--u)) calc(40 * var(--u));
		width: calc(70 * var(--u));
		transform: translate(-50%, 50%) rotate(-104.97deg);
	}

	.sprite-blue {
		inset: calc(150 * var(--u)) auto auto calc(24 * var(--u));
		width: calc(41 * var(--u));
		transform: translate(-50%, -50%);
	}

	.sprite-blue-gold {
		inset: auto auto calc(170 * var(--u)) calc(380 * var(--u));
		width: calc(48 * var(--u));
		transform: translate(-50%, 50%);
	}

	.sprite-crescent {
		inset: calc(30 * var(--u)) auto auto calc(29.5 * var(--u));
		width: calc(35.4 * var(--u));
		transform: translate(-50%, -50%) rotate(148.93deg);
	}

	.sprite-corner {
		inset: auto auto calc(-10 * var(--u)) calc(74.7 * var(--u));
		width: calc(120 * var(--u));
		transform: translate(-50%, 50%) rotate(18.14deg);
	}

	.chevron-top {
		inset: calc(40 * var(--u)) auto auto calc(372 * var(--u));
		width: calc(40 * var(--u));
		transform: translate(-50%, -50%) rotate(-17.8deg);
	}

	.zigzag-bottom {
		inset: auto calc(14 * var(--u)) calc(-40 * var(--u)) auto;
		width: calc(80 * var(--u));
	}

	/* Solar system */

	.system {
		/*
		 * Phone frame: the questions run across the top and the answer planet sits below them. The
		 * rings, moon and answer sit 30 units lower than in Figma (--ring-y 365, --copy-top 300, a
		 * 575-unit frame), so the moon clears the question planets. Change --ring-y with the rings'
		 * phone cy in the script.
		 */
		--ring-x: 201;
		--ring-y: 395;
		--moon-radius: 190;
		--answer-x: 201;
		--answer-scale: 0.66;
		--answer-shift: var(--ring-y) - 697.5 * var(--answer-scale);
		--copy-x: 201;
		--copy-top: 330;
		--copy-width: 160;
		--copy-height: 140;
		--copy-size: max(0.8125rem, calc(14 * var(--u)));
		--bar-gap: 12;
		--bar-width: 4;
		--bar-height: 100;
		--bar-inside: 1;
		--phone-d: 124;
		position: relative;
		width: calc(402 * var(--u));
		height: calc(605 * var(--u));
		margin: calc(20 * var(--u)) auto 0;
	}

	.rings {
		position: absolute;
		pointer-events: none;
	}

	.desktop-rings {
		display: none;
	}

	.phone-rings {
		inset: 0 auto auto 0;
		width: calc(402 * var(--u));
		height: calc(630 * var(--u));
	}

	.filters {
		position: absolute;
	}

	/* Placed in Figma units, from the top left of its group of rings. */
	.ring {
		position: absolute;
		top: calc((var(--cy) - var(--r) - var(--rings-top, 0)) * var(--u));
		left: calc((var(--cx) - var(--r)) * var(--u));
		width: calc(2 * var(--r) * var(--u));
		height: calc(2 * var(--r) * var(--u));
		overflow: visible;
		fill: none;
		stroke: rgb(169 193 255 / 0.45);
		stroke-linecap: round;
	}

	.ring-inner {
		stroke-width: 5.45;
		stroke-dasharray: 10.9;
	}

	.ring-middle {
		stroke-width: 3.97;
		stroke-dasharray: 20.1;
	}

	.ring-outer {
		stroke-width: 5;
		stroke-dasharray: 47.05;
	}

	.phone-rings .ring-inner {
		stroke-width: 3.6;
		stroke-dasharray: 7.2;
	}

	.phone-rings .ring-middle {
		stroke-width: 2.6;
		stroke-dasharray: 13;
	}

	/* The answer planet */

	.answer-planet {
		--d: calc(var(--answer-d) * var(--answer-scale) * var(--u));
		position: absolute;
		top: calc((var(--answer-y) * var(--answer-scale) + var(--answer-shift)) * var(--u));
		left: calc(var(--answer-x) * var(--u));
		width: var(--d);
		height: var(--d);
		translate: -50% -50%;
		opacity: 0;
		scale: 0.6;
		visibility: hidden;
		transition:
			opacity 250ms ease,
			scale 250ms ease,
			visibility 0s 250ms;
	}

	.answer-planet.active {
		opacity: 1;
		scale: 1;
		visibility: visible;
		transition: none;
	}

	/* The artwork includes the planet's grainy rim, so it is a little wider than the circle. */
	.answer-art,
	.question-art {
		position: absolute;
		inset: calc(50% + var(--art-dy)) auto auto calc(50% + var(--art-dx));
		width: var(--art-w);
		max-width: none;
		translate: -50% -50%;
	}

	.arms {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		opacity: 0;
		filter: url('#faq-rough-edge');
	}

	.answer-planet[data-planet='gold'] .arms {
		fill: #ffc531;
	}

	.answer-planet[data-planet='orange'] .arms {
		fill: #fe5a25;
	}

	.answer-planet[data-planet='blue'] .arms {
		fill: var(--color-indigo);
	}

	.answer-planet[data-planet='lightBlue'] .arms {
		fill: #cee5ff;
	}

	.answer-planet[data-planet='purple'] .arms {
		fill: #c200e9;
	}

	/*
	 * Figma frame 1423:4979: a small planet with three arms grows until the arms tuck behind it. The
	 * planet and its arms also spin clockwise as they grow, slowing to rest as the circle fills out.
	 * Change the spin's turns in `planet-spin` and its speed in the second duration below.
	 */
	.active .answer-art {
		animation:
			planet-grow 1.15s both,
			planet-spin 1s both cubic-bezier(0.25, 0.55, 0.35, 1);
	}

	.active .arms {
		animation:
			arms-grow 1.15s both,
			planet-spin 1s both cubic-bezier(0.25, 0.55, 0.35, 1);
	}

	@keyframes planet-spin {
		from {
			rotate: -450deg;
		}

		to {
			rotate: 0deg;
		}
	}

	@keyframes planet-grow {
		0% {
			scale: 0;
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
		}

		15% {
			scale: 0.195;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		50% {
			scale: 0.554;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		85%,
		100% {
			scale: 1;
		}
	}

	@keyframes arms-grow {
		0% {
			opacity: 1;
			scale: 0;
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
		}

		15% {
			scale: 1;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		50% {
			scale: 1.526;
			animation-timing-function: cubic-bezier(0.45, 0, 0.3, 1);
		}

		85% {
			opacity: 1;
			scale: 1.7;
		}

		100% {
			opacity: 0;
			scale: 1.7;
		}
	}

	/* The answer text */

	.answer {
		/* An answer with a scrollbar moves right by half the bar's room, so both stay centred. On
		   phones (--bar-inside: 1) the room comes out of the text's width instead of the planet's. */
		--bar-room: 0;
		position: absolute;
		top: calc(var(--copy-top) * var(--u));
		left: calc(var(--copy-x) * var(--u));
		width: calc((var(--copy-width) - var(--bar-inside) * 2 * var(--bar-room)) * var(--u));
		height: calc(var(--copy-height) * var(--u));
		translate: calc(var(--bar-room) * var(--u) - 50%) 0;
		color: var(--color-indigo);
		font-size: var(--copy-size);
		line-height: 1.2;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 200ms ease,
			visibility 0s 200ms;
	}

	.answer:global(.scrolls) {
		--bar-room: calc((var(--bar-gap) + var(--bar-width)) / 2);
	}

	.answer-scroll {
		display: flex;
		flex-direction: column;
		justify-content: safe center;
		height: 100%;
		overflow-y: auto;
		scrollbar-width: none;
		overscroll-behavior: contain;
	}

	.answer-scroll::-webkit-scrollbar {
		display: none;
	}

	.answer-scroll:global(.has-more) {
		mask-image: linear-gradient(#000 calc(100% - 2.6em), transparent calc(100% - 0.2em));
	}

	.answer-scroll:focus-visible {
		outline-color: var(--color-indigo);
		outline-offset: 0.25rem;
	}

	/* Figma frame 1577:2: a thin bar left of the text in the planet's colour, faded so it stays
	   quiet. Its track is the same colour, fainter still. */
	.scrollbar {
		position: absolute;
		top: 50%;
		right: calc(100% + var(--bar-gap) * var(--u));
		width: max(3px, calc(var(--bar-width) * var(--u)));
		height: min(100%, calc(var(--bar-height) * var(--u)));
		translate: 0 -50%;
		border-radius: 999px;
		background: color-mix(in srgb, var(--bar-color) 25%, transparent);
		opacity: 0.7;
		visibility: hidden;
		cursor: pointer;
		touch-action: none;
		transition: opacity 200ms ease;
	}

	/* Easier to grab than the bar itself. */
	.scrollbar::before {
		position: absolute;
		inset: 0 -0.5rem;
		content: '';
	}

	.scrollbar:hover,
	.scrollbar:active {
		opacity: 1;
	}

	.answer:global(.scrolls) .scrollbar {
		visibility: inherit;
	}

	.scrollbar span {
		position: absolute;
		top: calc(var(--thumb-at, 0) * (1 - var(--thumb-size, 1)) * 100%);
		left: 0;
		width: 100%;
		height: calc(var(--thumb-size, 1) * 100%);
		border-radius: inherit;
		background: var(--bar-color);
	}

	/* Each planet's rim colour; the gold is a little deeper, so it shows on the white. */
	.answer[data-planet='gold'] {
		--bar-color: #e3a008;
	}

	.answer[data-planet='orange'] {
		--bar-color: #fe7138;
		color: #8b2900;
	}

	.answer[data-planet='blue'] {
		--bar-color: #2a5ec1;
	}

	.answer[data-planet='lightBlue'] {
		--bar-color: #3e96fa;
	}

	.answer[data-planet='purple'] {
		--bar-color: #b132da;
	}

	.answer.active {
		opacity: 1;
		visibility: visible;
		animation: answer-in 400ms 850ms both ease-out;
		transition: none;
	}

	@keyframes answer-in {
		from {
			opacity: 0;
			translate: calc(var(--bar-room) * var(--u) - 50%) 0.4em;
		}
	}

	.answer-copy > * {
		margin: 0;
	}

	/* Figma leaves one blank line between the paragraphs and the list. */
	.answer-copy > * + * {
		margin-top: 1.2em;
	}

	.answer-copy ul {
		padding-inline-start: 1.5em;
	}

	/*
	 * The moon travels along the ring to sit between the answer and the chosen question. Once
	 * JavaScript runs, it moves the moon with that planet and fades it when the planet fades.
	 */

	.moon-orbit {
		position: absolute;
		top: calc(var(--ring-y) * var(--u));
		left: calc(var(--ring-x) * var(--u));
		opacity: calc(var(--moon-fade, 1) * var(--step-fade, 1));
		rotate: var(--moon-angle);
		transition: --moon-angle 1.1s cubic-bezier(0.55, 0, 0.3, 1);
	}

	.driven .moon-orbit {
		transition: none;
	}

	.system[data-active='gold'] {
		--moon-angle: -114.4deg;
		--moon-size: 23;
	}

	.system[data-active='orange'] {
		--moon-angle: -90deg;
		--moon-size: 23;
	}

	.system[data-active='blue'] {
		--moon-angle: -65.6deg;
		--moon-size: 25;
	}

	.system[data-active='lightBlue'] {
		--moon-size: 25;
	}

	.system[data-active='purple'] {
		--moon-size: 23;
	}

	.moon {
		position: absolute;
		top: 0;
		left: calc(var(--moon-radius) * var(--u));
		width: calc(var(--moon-size) * 2 * var(--u));
		aspect-ratio: 413 / 405;
		translate: -50% -50%;
		rotate: calc(-1 * var(--moon-angle));
		transition: width 600ms ease;
	}

	.moon > * {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		transition: opacity 600ms ease 250ms;
	}

	.moon-gold {
		background: linear-gradient(#cee5ff, #fff 25.5%, #f9b200 73.1%, #fec947);
		mask: var(--moon-shape) center / 100% 100% no-repeat;
	}

	/* The light blue planet shares the blue planet's moon. */
	[data-active='gold'] .moon-gold,
	[data-active='orange'] .moon-orange,
	[data-active='blue'] .moon-blue,
	[data-active='lightBlue'] .moon-blue,
	[data-active='purple'] .moon-purple {
		opacity: 1;
	}

	/* The question planets */

	/*
	 * JavaScript moves each planet along its path by updating --phone-x/--phone-y (phones),
	 * --desk-x/--desk-y/--desk-size (desktop) and --fade. The values in the markup are where the
	 * planets start.
	 */
	.question {
		--d: calc(var(--phone-d) * var(--u));
		position: absolute;
		top: 0;
		left: 0;
		display: grid;
		place-items: center;
		width: var(--d);
		height: var(--d);
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--color-indigo);
		font-family: var(--font-heading);
		font-weight: 700;
		opacity: calc(var(--fade) * var(--step-fade, 1));
		translate: calc(var(--phone-x) * var(--u) - 50%) calc(var(--phone-y) * var(--u) - 50%);
		cursor: pointer;
	}

	.question-art {
		transition: scale 300ms cubic-bezier(0.3, 0, 0.2, 1.4);
	}

	.question:hover .question-art,
	.question[aria-expanded='true'] .question-art {
		scale: 1.04;
	}

	.question:focus-visible {
		outline-color: var(--color-gold);
		outline-offset: 0.3rem;
	}

	.question-label {
		position: relative;
		display: grid;
		justify-items: center;
		gap: calc(6 * var(--u));
	}

	.question-pill {
		display: flex;
		gap: calc(4 * var(--u));
		align-items: center;
		padding: calc(4 * var(--u)) calc(7 * var(--u));
		border-radius: calc(4 * var(--u));
		background: #f9bd03;
		font-size: max(0.6875rem, calc(12 * var(--u)));
		line-height: 1.2;
		white-space: nowrap;
	}

	.arrow {
		color: #000;
	}

	.question-title {
		max-width: calc(var(--phone-d) * 0.78 * var(--u));
		/* The planet's phoneTitle scales the 13px floor too, so a smaller setting shows on every phone. */
		font-size: calc(max(0.8125rem, calc(14 * var(--u))) * var(--phone-title-scale, 1));
		letter-spacing: -0.05em;
		line-height: 1.15;
		text-align: center;
		text-wrap: balance;
	}

	/* Desktop: Figma frames 39–41 */

	@media (width >= 60rem) {
		section {
			--u: min(calc(100vw / 1512), 1px);
			height: calc(982 * var(--u));
			padding: 0;
		}

		section::before {
			height: clamp(8rem, 22vw, 19rem);
			background: var(--schedule-faq-edge, transparent);
		}

		.section-art,
		.system {
			width: calc(1512 * var(--u));
		}

		header {
			position: absolute;
			inset: calc(99 * var(--u)) auto auto calc(50% - 654 * var(--u));
			width: calc(490 * var(--u));
		}

		h2 {
			font-size: calc(42 * var(--u));
			line-height: calc(52 * var(--u));
			/* Figma sets it on one line; the web build of Gilroy runs a little wider. */
			white-space: nowrap;
		}

		/* Figma frame 1577:2: two 30-unit lines at y = 165, under the heading's 52-unit line. */
		header p {
			width: calc(390 * var(--u));
			max-width: none;
			margin-top: calc(14 * var(--u));
			font-size: max(1rem, calc(24 * var(--u)));
			line-height: calc(30 * var(--u));
		}

		/* Desktop art, centred on the Figma positions */

		.mobile-constellation,
		.sprite-crescent,
		.chevron-top,
		.zigzag-bottom,
		.phone-rings {
			display: none;
		}

		.desktop-upper-constellation {
			inset: calc(-142.25 * var(--u)) auto auto calc(1099.29 * var(--u));
			display: block;
			width: calc(856.17 * var(--u));
			transform: translate(-50%, -50%) rotate(174.08deg);
		}

		.desktop-sky-lines {
			inset: calc(-60 * var(--u)) auto auto calc(1150 * var(--u));
			display: block;
			width: calc(320 * var(--u));
			overflow: visible;
		}

		.sky-line {
			fill: none;
			stroke: rgb(255 255 255 / 0.45);
			stroke-width: 2.09;
			stroke-dasharray: 12 30;
			stroke-linecap: round;
		}

		.sky-star {
			fill: rgb(169 193 255 / 0.45);
			stroke: rgb(114 156 255 / 0.45);
			stroke-width: 2.09;
		}

		.desktop-crescent {
			inset: calc(-84 * var(--u)) auto auto calc(156.85 * var(--u));
			display: block;
			width: calc(123.66 * var(--u));
			transform: translate(-50%, -50%) rotate(148.93deg);
		}

		.sprite-blue {
			inset: calc(422.5 * var(--u)) auto auto calc(102.1 * var(--u));
			width: calc(142.2 * var(--u));
			transform: translate(-50%, -50%);
		}

		.sprite-blue-gold {
			inset: calc(820.2 * var(--u)) auto auto calc(1415.6 * var(--u));
			width: calc(90.5 * var(--u));
			transform: translate(-50%, -50%) rotate(-90deg);
		}

		.outline-star {
			inset: calc(853.2 * var(--u)) auto auto calc(124.2 * var(--u));
			width: calc(99.1 * var(--u));
			transform: translate(-50%, -50%);
		}

		.sprite-corner {
			inset: calc(893.6 * var(--u)) auto auto calc(80 * var(--u));
			width: calc(175 * var(--u));
			transform: none;
		}

		.chevron-bottom {
			inset: calc(884 * var(--u)) calc(53 * var(--u)) auto auto;
			display: block;
			width: calc(136 * var(--u));
			transform: scaleX(-1) rotate(-18deg);
		}

		/* Desktop system */

		.system {
			--ring-x: 509.2;
			--ring-y: 698.4;
			--moon-radius: 378;
			--answer-x: 509.5;
			--answer-scale: 1;
			--answer-shift: 0;
			--copy-x: 509.5;
			--copy-top: 619;
			--copy-width: 234;
			--copy-height: 190;
			--copy-size: max(0.8125rem, calc(16 * var(--u)));
			--bar-gap: 24;
			--bar-width: 5;
			--bar-height: 142;
			--bar-inside: 0;
			position: absolute;
			inset: 0 auto auto 50%;
			height: calc(982 * var(--u));
			margin: 0;
			translate: -50% 0;
		}

		.desktop-rings {
			--rings-top: -300;
			inset: calc(-300 * var(--u)) auto auto 0;
			display: block;
			width: calc(1512 * var(--u));
			height: calc(1600 * var(--u));
			/* The outer arc runs past the frame; fade it out beyond the section edges. */
			mask-image: linear-gradient(transparent 15%, #000 18.75%, #000 80.1%, transparent 92%);
		}

		.system[data-active='gold'] {
			--moon-angle: -51.7deg;
			--moon-size: 47;
		}

		.system[data-active='orange'] {
			--moon-angle: -24.9deg;
			--moon-size: 47;
		}

		.system[data-active='blue'] {
			--moon-angle: 18.34deg;
			--moon-size: 49.7;
		}

		.system[data-active='lightBlue'] {
			--moon-size: 49.7;
		}

		.system[data-active='purple'] {
			--moon-size: 47.24;
		}

		/* Each planet is laid out at the bottom slot's size, then scaled to its place on the path. */
		.question {
			--d: calc(var(--question-d) * var(--u));
			translate: calc(var(--desk-x) * var(--u) - 50%) calc(var(--desk-y) * var(--u) - 50%);
			scale: var(--desk-size);
		}

		.question-label {
			gap: calc(16 * var(--label-scale) * var(--u));
			scale: var(--label-fit);
		}

		.question-pill {
			gap: calc(8 * var(--label-scale) * var(--u));
			padding: calc(12 * var(--label-scale) * var(--u)) calc(18 * var(--label-scale) * var(--u));
			border-radius: calc(8 * var(--label-scale) * var(--u));
			font-size: max(0.875rem, calc(24 * var(--label-scale) * var(--u)));
		}

		.question-title {
			max-width: calc(230 * var(--label-scale) * var(--u));
			font-size: calc(max(1rem, calc(32 * var(--label-scale) * var(--u))) * var(--title-scale, 1));
			line-height: 1.22;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.waiting .active :is(.answer-art, .arms),
		.waiting .answer.active {
			animation-play-state: paused;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.active :is(.answer-art, .arms),
		.answer.active {
			animation: none;
		}

		.answer-planet,
		.answer,
		.moon-orbit,
		.moon,
		.moon > *,
		.question-art {
			transition: none;
		}
	}
</style>
