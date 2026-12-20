<script lang="ts">
	import { floatSprites, gsap } from '#lib/gsap.ts';
	import { onMount } from 'svelte';
	import innerOrbit from '#lib/assets/space/orbits/inner-schedule-ring.svg';
	import outerOrbit from '#lib/assets/space/orbits/outer-schedule-ring.svg';
	import mobileBackdrop from '#lib/assets/space/constellations/schedule/schedule-mobile-backdrop.webp';
	import orangeChevron from '#lib/assets/sprites/orange-white-chevron-sprite.svg';
	import { figmaEventDraft, type ScheduleItem } from '#lib/event.ts';
	import {
		desktopAccents,
		desktopConstellation,
		desktopUnlabeledStars,
		mobileAfternoonOrbit,
		mobileConstellation,
		mobileMorning,
		mobileMorningAccent,
		mobileOrbit,
		mobileTransition,
		verticalDesktopLines
	} from '#lib/schedule-art.ts';

	const assets = import.meta.glob<string>('../../assets/space/constellations/schedule/*.svg', {
		eager: true,
		import: 'default',
		query: '?url'
	});

	const { date, venue } = figmaEventDraft;
	const schedule: readonly ScheduleItem[] = figmaEventDraft.schedule;
	const dateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(
		new Date(date)
	);
	const timeFormatter = new Intl.DateTimeFormat('en-US', {
		timeStyle: 'short',
		timeZone: 'UTC'
	});
	const compactDateLabel = dateLabel.replace(/\b(\d{1,2}),/, (_, day: string) => {
		const number = Number(day);
		const suffix =
			number >= 11 && number <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][number % 10] ?? 'th');
		return `${day}${suffix},`;
	});

	function compactTime(time: string, showMinutes: boolean) {
		const [hour, minute] = time.split(':');
		const hours = Number(hour);
		return `${hours % 12 || 12}${minute === '00' && !showMinutes ? '' : `:${minute}`}${hours < 12 ? 'am' : 'pm'}:`;
	}

	// Label bounds, the center of each illuminated star in the 1512px desktop frame, and the
	// numbered lines drawn to that star.
	const desktopFrameHeight = 1840;
	type Placement = readonly [
		x: number,
		y: number,
		width: number,
		starX: number,
		starY: number,
		lines?: readonly number[]
	];
	const placements: Readonly<Partial<Record<string, Placement>>> = {
		'check-in': [606, 340, 283, 714, 423],
		git: [1119, 372, 353, 1268, 447],
		ai: [1203, 594, 272, 1160, 627],
		figma: [1129, 868, 342, 1098, 902, [50]],
		'web-dev': [1180, 1134, 292, 1217, 1115, [70]],
		lunch: [1129, 1414, 341, 1277, 1340, [55]],
		'devpost-deadline': [570, 1398, 348, 739, 1354, [52, 61]],
		pitching: [139, 1345, 285, 307, 1264, [60, 61]],
		'hacking-end': [43, 899, 215, 195, 839, [64]],
		judging: [57, 506, 241, 221, 615, [41]],
		closing: [195, 256, 328, 357, 369, [48]]
	};
	const hasDesktopMap = schedule.every(({ id }) => placements[id]);

	// Left inset and space to the next row in the 402px phone frames.
	const mobilePositions: Readonly<Partial<Record<string, readonly [number, number]>>> = {
		'check-in': [61, 95],
		git: [223, 81],
		ai: [250, 66],
		figma: [172, 100],
		'web-dev': [183, 81],
		lunch: [188, 30],
		'devpost-deadline': [188, 43],
		pitching: [188, 62],
		'hacking-end': [175, 25],
		judging: [175, 44],
		closing: [146, 34]
	};
	const hasMobileMap = schedule.every(({ id }) => mobilePositions[id]);

	function connectorRevealY(x: number, y: number) {
		// Reveal branches near a time slot with that slot, even if the branch slopes down.
		let closestDistance = 210;
		let revealY = y;
		for (const placement of Object.values(placements)) {
			if (!placement) continue;
			const distance = Math.hypot(x - placement[3], y - placement[4]);
			if (distance < closestDistance) {
				closestDistance = distance;
				revealY = Math.min(y, placement[1], placement[4]);
			}
		}
		return revealY;
	}

	function revealStart(element: HTMLElement, duration: number) {
		// The scrub playhead passes each frame coordinate at the same viewport height.
		return Math.max(0, Number(element.dataset.revealY) / desktopFrameHeight - duration);
	}

	const desktopGroupFadeDuration = 0.17;
	const connectorDrawDuration = 0.12;

	// The scroll progress where each desktop line finishes drawing.
	const connectorEnds = new Map(
		desktopConstellation
			.filter(([, , , , , , , kind]) => kind === 'line')
			.map(([file, x, y]) => [
				file,
				Math.max(connectorDrawDuration, connectorRevealY(x, y) / desktopFrameHeight)
			])
	);

	function glowStart(revealY: number, lines: readonly number[] = []) {
		// Light a star as soon as the first line drawn to it lands.
		const landings = lines.flatMap((line) => connectorEnds.get(`desktop-line-${line}.svg`) ?? []);
		if (landings.length) return Math.min(...landings);
		// Stars joined only by the group artwork wait for it, then for the scroll to reach them.
		return Math.max(desktopGroupFadeDuration, revealY / desktopFrameHeight);
	}

	let scene: HTMLDivElement;

	onMount(() => {
		const motion = gsap.matchMedia(scene);

		motion.add(
			{
				motion: '(prefers-reduced-motion: no-preference)',
				wide: '(min-width: 60rem)',
				phone: '(width < 48rem)'
			},
			({ conditions }) => {
				if (!conditions?.motion) return;

				const desktop = conditions.wide && hasDesktopMap;
				const phone = conditions.phone && hasMobileMap;
				const lastSlot = phone ? scene.querySelector('ol li:last-child') : null;
				const art = scene.querySelector(desktop ? '.desktop-sky' : '.mobile-sky');
				const fadingLines = art?.querySelectorAll(
					desktop ? '[data-kind="group"]' : '[data-kind="line"], [data-kind="group"]'
				);
				const frameScale = () => Math.min(1, scene.clientWidth / 1512);
				const lights = scene.querySelectorAll(desktop ? '.star-glow' : '.timeline-star');
				const timeline = gsap.timeline({
					defaults: { ease: 'none' },
					scrollTrigger: {
						trigger: scene,
						endTrigger: lastSlot ?? scene,
						start: desktop ? 'top 68%' : phone ? 'top 45%' : 'top 80%',
						end: desktop ? 'bottom 68%' : lastSlot ? 'top 70%' : 'bottom 55%',
						scrub: true,
						invalidateOnRefresh: true
					}
				});

				if (phone) {
					// The static masks keep both halves readable with reduced motion. With
					// motion enabled, dissolve between the full Figma poses instead.
					timeline.set(['.morning-artwork', '.afternoon-artwork'], { maskImage: 'none' }, 0);
					timeline.fromTo(
						'.morning-rotation',
						{ rotation: 0 },
						{ rotation: 26, duration: 0.35, ease: 'sine.inOut' },
						0.58
					);
					timeline.fromTo(
						'.afternoon-rotation',
						{ rotation: -29 },
						{ rotation: 0, duration: 0.5, ease: 'sine.inOut' },
						0.5
					);
					timeline.fromTo('.morning-artwork', { opacity: 1 }, { opacity: 0, duration: 0.32 }, 0.59);
					timeline.fromTo(
						'.afternoon-artwork',
						{ opacity: 0 },
						{ opacity: 1, duration: 0.32 },
						0.6
					);
					timeline.fromTo(
						'.morning-artwork > [data-kind="star"] img',
						{ y: 60 },
						{ y: -120, duration: 1 },
						0
					);
					floatSprites(
						scene,
						scene.querySelectorAll('.morning-artwork > [data-kind="star"]'),
						true
					);
					return;
				}

				if (fadingLines?.length) {
					timeline.fromTo(
						fadingLines,
						{ opacity: 0 },
						{
							opacity: 1,
							duration: desktop ? desktopGroupFadeDuration : 0.15,
							stagger: { amount: desktop ? 0.08 : 0.75 }
						},
						0
					);
				}

				if (desktop && art) {
					for (const line of art.querySelectorAll<HTMLImageElement>('.connector')) {
						timeline.fromTo(
							line,
							{ '--connector-clip': '100%' },
							{ '--connector-clip': '0%', duration: connectorDrawDuration },
							revealStart(line, connectorDrawDuration)
						);
					}

					const glowDuration = 0.07;
					for (const light of art.querySelectorAll<HTMLElement>('.star-glow')) {
						timeline.fromTo(
							light,
							{ opacity: 0 },
							{ opacity: 1, duration: glowDuration },
							Number(light.dataset.glowStart)
						);
					}

					const accents = art.querySelectorAll('.desktop-accent');
					timeline.fromTo(
						accents,
						{
							x: (_index, accent: HTMLElement) => (accent.dataset.side === 'left' ? -26 : 26),
							opacity: 0
						},
						{ x: 0, opacity: 1, duration: 0.3, stagger: { amount: 0.16 } },
						0
					);

					timeline.to(
						accents,
						{
							y: (_index: number, accent: HTMLElement) =>
								accent.closest('.schedule-chevron') ? -14 : -90 * frameScale(),
							duration: 0.68
						},
						0.32
					);
					floatSprites(scene, art.querySelectorAll(':has(> .desktop-accent)'), false);
					timeline.fromTo(
						'.orbits',
						{ y: () => -100 * frameScale() },
						{ y: () => 100 * frameScale(), duration: 1 },
						0
					);
				}

				if (!desktop && lights.length) {
					timeline.fromTo(
						lights,
						{ opacity: 0.5 },
						{ opacity: 1, duration: 0.07, stagger: { amount: 0.85 } },
						0.08
					);
				}

				if (!desktop && art) {
					timeline.fromTo(art, { rotation: -32 }, { rotation: 16, duration: 1 }, 0);
				}
			}
		);

		return () => motion.revert();
	});
</script>

{#snippet artwork(
	layers: typeof desktopConstellation,
	desktop = false,
	accents = false,
	yOffset = 0
)}
	{#each layers as layer (layer)}
		{@const [file, x, y, width, dx, dy, rotation, kind, flip] = layer}
		{@const isConnector = desktop && kind === 'line'}
		{@const loadEarly = isConnector || (desktop && kind === 'group')}
		{@const src = assets[`../../assets/space/constellations/schedule/${file}`]}
		<picture
			class="figma-art"
			data-kind={kind}
			style:left={`calc(${x} * var(--figma-unit))`}
			style:top={`calc(${y + yOffset} * var(--figma-unit))`}
			style:width={`calc(${width} * var(--figma-unit))`}
			style:transform={`translate(-50%, -50%) rotate(${rotation}deg) scaleY(${flip ?? 1}) translate(calc(${dx} * var(--figma-unit)), calc(${dy} * var(--figma-unit)))`}
		>
			{#if loadEarly}
				<source media="(min-width: 60rem)" srcset={src} />
			{/if}
			<img
				class:connector={isConnector}
				class:desktop-accent={accents}
				data-axis={isConnector ? (verticalDesktopLines.has(file) ? 'y' : 'x') : undefined}
				data-reveal-y={isConnector ? connectorRevealY(x, y) : undefined}
				data-side={accents ? (x < 747 ? 'left' : 'right') : undefined}
				src={loadEarly ? undefined : src}
				alt=""
				loading={loadEarly ? 'eager' : 'lazy'}
				decoding={loadEarly ? 'auto' : 'async'}
			/>
		</picture>
	{/each}
{/snippet}

<section
	id="schedule"
	class:desktop-map={hasDesktopMap}
	class:mobile-map={hasMobileMap}
	aria-labelledby="schedule-heading"
>
	<div
		class="scene"
		class:has-desktop-map={hasDesktopMap}
		class:has-mobile-map={hasMobileMap}
		style:--desktop-frame-height={desktopFrameHeight}
		bind:this={scene}
	>
		{#if hasMobileMap}
			<img class="phone-backdrop" src={mobileBackdrop} alt="" loading="lazy" />
			<div class="phone-artwork" aria-hidden="true">
				<div class="morning-artwork">
					<div class="morning-rotation">
						{@render artwork(mobileMorning)}
					</div>
					{@render artwork(mobileMorningAccent)}
				</div>
				<div class="afternoon-artwork">
					<div class="afternoon-rotation">
						{@render artwork(mobileAfternoonOrbit, false, false, 394)}
						{@render artwork(mobileConstellation, false, false, 394)}
					</div>
				</div>
				{@render artwork(mobileTransition)}
			</div>
		{/if}
		<header>
			<h2 id="schedule-heading">
				The stars align on <time datetime={date}>
					<span class="list-label">{dateLabel}</span><span class="compact-label">
						{compactDateLabel}
					</span>
				</time>
			</h2>
			<p>At {venue}</p>
		</header>

		{#if hasDesktopMap}
			<div class="desktop-sky" aria-hidden="true">
				<div class="orbits">
					<img class="outer-orbit" src={outerOrbit} alt="" />
					<img class="inner-orbit" src={innerOrbit} alt="" />
				</div>
				{@render artwork(desktopConstellation, true)}
				{@render artwork(desktopAccents, true, true)}
				<span class="schedule-chevron">
					<img class="desktop-accent" data-side="right" src={orangeChevron} alt="" />
				</span>
				{#each schedule as item (item.id)}
					{@const placement = placements[item.id]}
					{#if placement}
						<span
							class="star-glow"
							data-glow-start={glowStart(Math.min(placement[1], placement[4]), placement[5])}
							style:--star-x={placement[3]}
							style:--star-y={placement[4]}
						></span>
					{/if}
				{/each}
				{#each desktopUnlabeledStars as star (star)}
					{@const [x, y, glowWidth, lines] = star}
					<span
						class="star-glow"
						data-glow-start={glowStart(y, lines)}
						style:--star-x={x}
						style:--star-y={y}
						style:--glow-size={glowWidth}
					></span>
				{/each}
			</div>
		{/if}

		<div class="mobile-artwork" aria-hidden="true">
			<div class="mobile-sky">
				{@render artwork(mobileOrbit)}
				{@render artwork(mobileConstellation)}
			</div>
		</div>

		<ol aria-label="Event schedule" role="list">
			{#each schedule as item (item.id)}
				{@const placement = placements[item.id]}
				{@const mobilePlacement = mobilePositions[item.id]}
				{@const dateTime = `${date}T${item.time}`}
				{@const details = [
					item.category === 'Main' ? undefined : item.category,
					item.location,
					item.presenter
				].filter(Boolean)}
				<li
					data-event={item.id}
					style:--label-x={placement?.[0]}
					style:--label-y={placement?.[1]}
					style:--label-width={placement?.[2]}
					style:--mobile-label-x={mobilePlacement?.[0]}
					style:--mobile-row-height={mobilePlacement?.[1]}
				>
					<span class="timeline-star" aria-hidden="true"></span>
					<time datetime={dateTime}>
						<span class="list-label">{timeFormatter.format(new Date(`${dateTime}Z`))}</span>
						<span class="compact-label">{compactTime(item.time, item.id === 'closing')}</span>
					</time>
					<span>
						{item.title}
						{#if details.length}
							<small class="event-details">{details.join(' · ')}</small>
						{/if}
					</span>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	section {
		overflow: clip;
		background: var(--color-indigo);
	}

	.scene {
		--figma-unit: calc(100cqw / 1512);
		position: relative;
		isolation: isolate;
		max-inline-size: 1512px;
		margin-inline: auto;
		padding: clamp(2.5rem, 9vw, 5rem) 1rem 4rem;
		container-type: inline-size;
		background:
			linear-gradient(to bottom, var(--color-indigo), transparent 12% 90%, var(--color-indigo)),
			var(--color-indigo) url('../../assets/space/constellations/schedule/schedule-backdrop.webp')
				left top / max(100%, 982.8px) auto no-repeat;
	}

	.desktop-sky,
	.mobile-artwork {
		position: absolute;
		inset: 0;
		z-index: -1;
		pointer-events: none;
	}

	.figma-art {
		position: absolute;
		display: block;
		max-inline-size: none;
	}

	.figma-art img,
	.schedule-chevron img {
		display: block;
		inline-size: 100%;
	}

	.compact-label,
	.phone-artwork,
	.phone-backdrop {
		display: none;
	}

	header {
		max-inline-size: 28rem;
		margin-inline: auto;
	}

	h2,
	p,
	li time {
		font-family: var(--font-heading);
		font-weight: 700;
	}

	.event-details {
		display: block;
		margin-block-start: 0.2rem;
		color: #d4e2ff;
		font-size: 0.875em;
		line-height: 1.35;
	}

	h2 {
		margin: 0;
		font-size: clamp(1.75rem, 6vw, 2.25rem);
		line-height: 1.14;
	}

	p {
		margin: 0.45rem 0 0;
		line-height: 1.3;
	}

	/* Figma sets the venue in Gilroy Medium. */
	header p {
		font-weight: 500;
	}

	ol {
		display: grid;
		gap: 0.15rem;
		max-inline-size: 28rem;
		margin: 2.25rem auto 0;
		padding: 0 0 0 1.25rem;
		list-style: none;
	}

	li {
		position: relative;
		display: grid;
		grid-template-columns: 5.25rem minmax(0, 1fr);
		gap: 0.35rem;
		align-items: baseline;
		min-block-size: 2.8rem;
		padding-block: 0.55rem;
		color: #e9e9e9;
		line-height: 1.25;
	}

	li:not(:last-child)::before {
		position: absolute;
		inset: 0.95rem auto -1.2rem -1.15rem;
		border-inline-start: 1px dashed var(--color-starlight);
		opacity: 0.55;
		content: '';
	}

	li time {
		color: white;
		white-space: nowrap;
	}

	.timeline-star {
		position: absolute;
		inset: 0.85rem auto auto -1.36rem;
		inline-size: 0.48rem;
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--color-starlight);
		box-shadow: 0 0 0.65rem var(--color-starlight);
	}

	.desktop-sky {
		display: none;
	}

	.mobile-artwork {
		overflow: hidden;
		mask-image: linear-gradient(90deg, #000 5%, transparent 42%);
	}

	.mobile-sky {
		--figma-unit: min(1.25px, calc(100cqw / 402));
		position: absolute;
		inset: 9% 0 0;
		transform-origin: calc(-100.5 * var(--figma-unit)) calc(292.5 * var(--figma-unit));
		opacity: 0.65;
	}

	@media (max-width: 30rem) {
		header {
			max-inline-size: 17rem;
			margin-inline: 0;
		}

		ol {
			padding-inline-start: clamp(1.25rem, 24vw, 7rem);
		}

		li {
			grid-template-columns: 4.65rem minmax(0, 1fr);
		}
	}

	@media (48rem <= width < 60rem) {
		section {
			background: transparent;
		}

		.scene {
			/* Let the shared sky show through, then match the start of the FAQ. */
			background: linear-gradient(transparent calc(100% - 10rem), var(--schedule-faq-edge));
		}
	}

	@media (width < 48rem) {
		.mobile-map {
			background: var(--mobile-schedule-faq-edge, var(--color-blue));
		}

		.has-mobile-map {
			--figma-unit: min(calc(100vw / 402), 1.2px);
			max-inline-size: 482px;
			padding: 0;
			background: none;
		}

		.has-mobile-map .mobile-artwork,
		.has-mobile-map .timeline-star,
		.has-mobile-map li::before,
		.has-mobile-map .list-label {
			display: none;
		}

		.has-mobile-map .compact-label {
			display: inline;
		}

		.phone-backdrop,
		.phone-artwork {
			position: absolute;
			inset: 0;
			display: block;
			pointer-events: none;
		}

		.phone-backdrop {
			z-index: -2;
			width: 100%;
			height: 100%;
			mask-image: linear-gradient(#000 80%, transparent);
		}

		.phone-artwork {
			z-index: -1;
			overflow: hidden;
		}

		.phone-artwork::before {
			position: absolute;
			inset: 0;
			background: linear-gradient(transparent 57%, #12116f66 78%, transparent 93%);
			content: '';
		}

		.morning-artwork,
		.afternoon-artwork,
		.morning-rotation,
		.afternoon-rotation {
			position: absolute;
			inset: 0;
		}

		.morning-artwork {
			mask-image: linear-gradient(
				#000 calc(574 * var(--figma-unit)),
				transparent calc(668 * var(--figma-unit))
			);
		}

		.afternoon-artwork {
			mask-image: linear-gradient(
				transparent calc(574 * var(--figma-unit)),
				#000 calc(680 * var(--figma-unit))
			);
		}

		.morning-rotation {
			transform-origin: calc(-100.5 * var(--figma-unit)) calc(501.5 * var(--figma-unit));
		}

		.afternoon-rotation {
			transform-origin: calc(-100.5 * var(--figma-unit)) calc(686.5 * var(--figma-unit));
		}

		.has-mobile-map header {
			position: absolute;
			inset: calc(46 * var(--figma-unit)) calc(24 * var(--figma-unit)) auto
				calc(48 * var(--figma-unit));
			max-inline-size: calc(252 * var(--figma-unit));
			margin: 0;
		}

		.has-mobile-map h2 {
			font-size: clamp(1.4rem, calc(28 * var(--figma-unit)), 2rem);
			line-height: 1.22;
		}

		.has-mobile-map header p {
			max-inline-size: 14rem;
			margin-block-start: calc(10 * var(--figma-unit));
			font-size: clamp(0.875rem, calc(16 * var(--figma-unit)), 1.05rem);
		}

		.has-mobile-map ol {
			gap: 0;
			max-inline-size: none;
			margin: 0;
			padding: calc(240 * var(--figma-unit)) 0 calc(150 * var(--figma-unit));
		}

		.has-mobile-map li {
			display: flex;
			align-items: baseline;
			gap: 0.38em;
			min-block-size: calc(var(--mobile-row-height) * var(--figma-unit));
			margin-inline-start: calc(var(--mobile-label-x) * var(--figma-unit));
			padding: 0 calc(18 * var(--figma-unit)) 0.2rem 0;
			font-size: clamp(0.875rem, calc(15.5 * var(--figma-unit)), 1.075rem);
			line-height: 1.22;
			letter-spacing: -0.025em;
			overflow-wrap: anywhere;
			text-shadow: 0 1px 3px var(--color-indigo);
		}

		.has-mobile-map li[data-event='ai'] {
			display: block;
		}

		.has-mobile-map li[data-event='lunch'] ~ li {
			font-size: clamp(0.8125rem, calc(13 * var(--figma-unit)), 1rem);
		}
	}

	@media (min-width: 60rem) {
		.desktop-map {
			position: relative;
			background: linear-gradient(transparent, rgb(38 66 196 / 18%) 18% 76%, transparent);
		}

		.has-desktop-map {
			min-block-size: min(
				calc(var(--desktop-frame-height) * 100vw / 1512),
				calc(var(--desktop-frame-height) * 1px)
			);
			padding: 0;
			background: none;
		}

		/* Position the constellation and its labels on the same responsive canvas. */
		/* Figma frame 462:16: the heading's 52-unit line starts at y = 106, the venue's 29-unit
		   line at y = 171. */
		.has-desktop-map header {
			position: absolute;
			inset: calc(106 * var(--figma-unit)) auto auto calc(40 * var(--figma-unit));
			max-inline-size: none;
		}

		.has-desktop-map h2 {
			font-size: calc(42 * var(--figma-unit));
			line-height: calc(52 * var(--figma-unit));
		}

		.has-desktop-map p {
			margin-block-start: calc(13 * var(--figma-unit));
			font-size: calc(24 * var(--figma-unit));
			line-height: calc(29 * var(--figma-unit));
		}

		.has-desktop-map ol {
			display: block;
			margin: 0;
			padding: 0;
		}

		.has-desktop-map li {
			position: absolute;
			inset: calc(var(--label-y) * var(--figma-unit)) auto auto
				calc(var(--label-x) * var(--figma-unit));
			display: flex;
			gap: calc(13 * var(--figma-unit));
			inline-size: calc(var(--label-width) * var(--figma-unit));
			min-block-size: 0;
			padding: 0;
			font-size: calc(32 * var(--figma-unit));
			letter-spacing: -0.045em;
			line-height: 1.16;
		}

		.has-desktop-map li::before,
		.has-desktop-map .timeline-star,
		.has-desktop-map .mobile-artwork,
		.has-desktop-map .list-label {
			display: none;
		}

		.has-desktop-map .compact-label,
		.desktop-sky {
			display: block;
		}

		.has-desktop-map h2 .compact-label {
			display: inline;
		}

		.connector[data-axis='x'] {
			clip-path: inset(0 var(--connector-clip, 0%) 0 0);
		}

		.connector[data-axis='y'] {
			clip-path: inset(0 0 var(--connector-clip, 0%) 0);
		}

		/* Match the scroll timeline before hydration can paint finished artwork. */
		@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
			.desktop-sky {
				--connector-clip: 100%;
			}

			.desktop-sky [data-kind='group'],
			.star-glow {
				opacity: 0;
			}

			.desktop-sky [data-kind='group'] {
				will-change: opacity;
			}
		}

		.orbits {
			position: absolute;
			inset: 0;
		}

		.schedule-chevron {
			position: absolute;
			inset: calc(1515 * var(--figma-unit)) auto auto calc(1335 * var(--figma-unit));
			inline-size: calc(126 * var(--figma-unit));
		}

		.outer-orbit,
		.inner-orbit,
		.star-glow {
			position: absolute;
			transform: translate(-50%, -50%);
		}

		.outer-orbit,
		.inner-orbit {
			inset: calc(900 * var(--figma-unit)) auto auto calc(747 * var(--figma-unit));
		}

		.outer-orbit {
			inline-size: calc(778 * var(--figma-unit));
		}

		.inner-orbit {
			inline-size: calc(726 * var(--figma-unit));
		}

		.star-glow {
			inset: calc(var(--star-y) * var(--figma-unit)) auto auto
				calc(var(--star-x) * var(--figma-unit));
			inline-size: calc(var(--glow-size, 88) * var(--figma-unit));
			aspect-ratio: 1;
			background: radial-gradient(circle, #d4e2ff 1%, #a9c1ff88 18%, transparent 65%);
		}
	}
</style>
