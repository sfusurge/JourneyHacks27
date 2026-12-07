<script lang="ts">
	import { onMount } from 'svelte';
	import { floatSprites, gsap, pauseOffscreen } from '#lib/gsap.ts';
	import { bracketShapes, createLiveBracket } from '#lib/brackets3d.ts';
	import { event, figmaEventDraft } from '#lib/event.ts';
	import horizon from '#lib/assets/space/application-horizon.svg';
	import mobileHorizon from '#lib/assets/space/application-horizon-mobile.svg';
	import leftBracket from '#lib/assets/brackets/left-bracket-orange-3d.webp';
	import rightBracket from '#lib/assets/brackets/right-bracket-blue-3d.webp';
	import leftPhoneBracket from '#lib/assets/brackets/left-bracket-orange-3d-mobile.webp';
	import rightPhoneBracket from '#lib/assets/brackets/right-bracket-blue-3d-mobile.webp';
	import largeOtter from '#lib/assets/otters/peeking-otter-large.svg';
	import smallOtter from '#lib/assets/otters/peeking-otter.svg';
	import whiteStar from '#lib/assets/space/stars/white-glowing-outline-star.webp';
	import goldStar from '#lib/assets/space/stars/gold-glowing-outline-star.webp';
	import blueStar from '#lib/assets/space/stars/blue-glowing-outline-diamond.webp';
	import blueSprite from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import goldSprite from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import crescent from '#lib/assets/sprites/iridescent-crescent-sprite.webp';

	const applications = [
		{ kind: 'mentor', label: 'Mentor apps', url: event.applicationLinks.mentor.trim() },
		{ kind: 'hacker', label: 'Hacker apps', url: event.applicationLinks.hacker.trim() }
	] as const;

	function formatDate(value: string) {
		const date = new Date(`${value}T00:00:00Z`);
		const day = date.getUTCDate();
		const suffix = day >= 11 && day <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][day % 10] ?? 'th');
		const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(date);
		return `${month} ${day}${suffix} ${date.getUTCFullYear()}`;
	}

	// Figma's prototype opens the brackets with Smart Animate on its "Gentle" spring (mass 1,
	// stiffness 100, damping 15) over 1.02 s. The ease samples that spring and lands exactly on 1.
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

	// Figma frame 28 holds the brackets together as "<>" and frame 29 opens them. These are the
	// moves between the two frames, in units of the 1512-wide frame. The blue bracket opens 40 units
	// further right than in Figma, so it also travels 40 more.
	const closedBracketOffsets = [
		[262, 20],
		[-283, -44]
	] as const;
	// Figma's iPhone frame turns both brackets about 48° clockwise. Closed, the phone brackets keep
	// the desktop spacing turned the same way. This is the gap between the centres of their front
	// faces, in units of the 402-wide iPhone frame, with the orange bracket's width for scale.
	const closedPhoneGap = [130.01, 143.5] as const;
	const phoneLeftBracketWidth = 175.58;
	// At rest the brackets tilt back and forth on X between -30° and 30°. They start from Figma's
	// 12°, the pose the static images show, which sine.inOut reaches 63.1% of the way from -30°.
	const restingTilt = 30;
	const figmaTiltProgress = Math.acos(1 - (2 * (12 + restingTilt)) / (2 * restingTilt)) / Math.PI;

	let section: HTMLElement;
	let scene: HTMLDivElement;
	let applicationLinks: HTMLDivElement;
	let revealArtwork: (() => void) | undefined;

	onMount(() => {
		const motion = gsap.matchMedia();
		motion.add(
			{
				compact: '(width < 48rem)',
				allowMotion: '(prefers-reduced-motion: no-preference)'
			},
			(context) => {
				if (!context.conditions?.allowMotion) return;
				const compact = context.conditions.compact;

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

				floatSprites(
					section,
					section.querySelectorAll('.stars img, .sprites img'),
					compact ?? false
				);

				const brackets = [...section.querySelectorAll<HTMLElement>('.bracket')];
				const links = applicationLinks.querySelectorAll<HTMLElement>('.application-link');
				const frameUnit = () => scene.clientWidth / 1512;
				const closedOffset = (index: number) => {
					if (!compact) {
						const [x, y] = closedBracketOffsets[index] ?? [0, 0];
						return { x: x * frameUnit(), y: y * frameUnit() };
					}
					// On phones each bracket's left and top mark the centre of its front face. The two
					// faces close in on the point halfway between them.
					const [left, right] = brackets.map((bracket) => {
						const style = getComputedStyle(bracket);
						return [parseFloat(style.left), parseFloat(style.top)] as const;
					});
					if (!left || !right) return { x: 0, y: 0 };
					const unit = (brackets[0]?.offsetWidth ?? 0) / phoneLeftBracketWidth;
					const x = (right[0] - left[0] - closedPhoneGap[0] * unit) / 2;
					const y = (right[1] - left[1] - closedPhoneGap[1] * unit) / 2;
					return index === 0 ? { x, y } : { x: -x, y: -y };
				};

				// Like the prototype, the brackets spring open once instead of following the scroll.
				// Scrolling back above the scene closes them again.
				const opening = gsap.timeline({
					defaults: { duration: springDuration, ease: gentleSpring },
					scrollTrigger: {
						trigger: scene,
						start: 'center 65%',
						toggleActions: 'play none none reverse',
						invalidateOnRefresh: true
					}
				});
				brackets.forEach((bracket, index) => {
					opening.fromTo(
						bracket,
						{ x: () => closedOffset(index).x, y: () => closedOffset(index).y },
						{ x: 0, y: 0 },
						0
					);
				});

				// Each link slides in from the side its bracket opens towards: mentor from the left,
				// hacker from the right.
				links.forEach((link, index) => {
					opening.fromTo(
						link,
						{
							x: () => (index === 0 ? -1 : 1) * scene.clientWidth * (compact ? 0.12 : 0.08),
							opacity: 0
						},
						{ x: 0, opacity: 1 },
						0.1
					);
				});

				// At rest, each bracket floats like the other sprites and tilts on X between -30° and
				// 30°. The tilt is drawn live with WebGL; without it the static image only floats.
				floatSprites(section, section.querySelectorAll('.bracket-float'), compact ?? false);
				const liveBrackets = brackets.flatMap((bracket, index) => {
					const canvas = bracket.querySelector('canvas');
					const shape = compact
						? [bracketShapes.orangePhone, bracketShapes.bluePhone][index]
						: [bracketShapes.orange, bracketShapes.blue][index];
					const live = canvas && shape ? createLiveBracket(canvas, shape) : undefined;
					if (!live) return [];
					const pose = { tilt: -restingTilt };
					const tilting = gsap.fromTo(
						pose,
						{ tilt: -restingTilt },
						{
							tilt: restingTilt,
							duration: gsap.utils.random(3.2, 3.8),
							ease: 'sine.inOut',
							yoyo: true,
							repeat: -1,
							onUpdate: () => live.draw(pose.tilt)
						}
					);
					tilting.progress(figmaTiltProgress);
					live.draw(pose.tilt);
					bracket.classList.add('is-live');
					return [{ bracket, live, tilting }];
				});
				pauseOffscreen(
					section,
					liveBrackets.map(({ tilting }) => tilting)
				);

				// Keyboard navigation must never wait for the decorative reveal:
				revealArtwork = () => {
					opening.scrollTrigger?.kill(false, true);
					opening.progress(1);
				};
				if (scene.contains(document.activeElement)) revealArtwork();

				return () => {
					revealArtwork = undefined;
					liveBrackets.forEach(({ bracket, live }) => {
						bracket.classList.remove('is-live');
						live.destroy();
					});
				};
			},
			section
		);
		return () => motion.revert();
	});
</script>

<section id="apply" aria-labelledby="apply-heading" bind:this={section}>
	<div class="otters" aria-hidden="true">
		<div class="otter otter-large"><img src={largeOtter} alt="" /></div>
		<div class="otter otter-small"><img src={smallOtter} alt="" /></div>
	</div>
	<div class="ground" aria-hidden="true">
		<picture>
			<source media="(width < 48rem)" srcset={mobileHorizon} />
			<img class="horizon" src={horizon} alt="" />
		</picture>
	</div>
	<div class="decoration" aria-hidden="true">
		<div class="stars">
			<img class="star-white" src={whiteStar} alt="" />
			<img class="star-gold" src={goldStar} alt="" />
			<img class="star-blue" src={blueStar} alt="" />
		</div>
		<div class="sprites">
			<img class="sprite-blue" src={blueSprite} alt="" />
			<img class="sprite-gold" src={goldSprite} alt="" />
			<img class="sprite-crescent" src={crescent} alt="" />
		</div>
	</div>

	<h2 id="apply-heading">Apply Now</h2>
	<p class="apply-subtitle">Reach for the stars above.</p>
	<div class="scene" bind:this={scene}>
		<div class="application-links" bind:this={applicationLinks} onfocusin={() => revealArtwork?.()}>
			{#each applications as application (application.kind)}
				{@const date = figmaEventDraft.applicationLabelDates[application.kind]}
				{#snippet applicationCopy()}
					<time datetime={date}>{formatDate(date)}</time>
					<span class="label">{application.label}</span>
				{/snippet}
				{#if application.url}
					<!-- eslint-disable svelte/no-navigation-without-resolve -- These configured URLs are external, not SvelteKit routes. -->
					<a
						class="application-link {application.kind}"
						href={application.url}
						target="_blank"
						rel="noopener noreferrer"
					>
						{@render applicationCopy()}
						<span class="visually-hidden"> (opens in a new tab)</span>
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{:else}
					<div class="application-link {application.kind}">
						{@render applicationCopy()}
					</div>
				{/if}
			{/each}
		</div>
		{#each [{ side: 'left', image: leftBracket, phoneImage: leftPhoneBracket }, { side: 'right', image: rightBracket, phoneImage: rightPhoneBracket }] as bracket (bracket.side)}
			<div class="bracket bracket-{bracket.side}" aria-hidden="true">
				<div class="bracket-float">
					<picture>
						<source media="(width < 48rem)" srcset={bracket.phoneImage} />
						<img src={bracket.image} alt="" loading="lazy" decoding="async" />
					</picture>
					<canvas></canvas>
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	section {
		position: relative;
		isolation: isolate;
		/* Figma frame 28 starts the "Apply Now" heading 44 units higher than the old two-line one. */
		padding-top: calc(clamp(11rem, 14.3vw, 16rem) - 44 / 1512 * 100vw);
		color: var(--color-white);
	}

	.ground,
	.otters,
	.decoration {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.otters {
		z-index: -2;
	}

	.otter {
		position: absolute;
		overflow: hidden;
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
		top: clamp(-10.625rem, -11.24vw, -5rem);
		right: 16%;
		width: 16.2%;
		max-width: 17rem;
	}

	.otter-small {
		top: 4.25rem;
		right: 10%;
		width: 7.95%;
		max-width: 8.25rem;
	}

	.ground {
		z-index: -1;
		overflow: hidden;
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

	h2 {
		position: relative;
		margin: 0;
		padding-inline: 1rem;
		font-family: var(--font-heading);
		font-size: clamp(3rem, 64 / 1512 * 100vw, 4.5rem);
		font-weight: 700;
		line-height: 1.24;
		text-align: center;
	}

	/* Figma frame 28: GT Cinetype at 24 units, 20 units below the title. */
	.apply-subtitle {
		position: relative;
		margin: calc(20 / 1512 * 100vw) 0 0;
		padding-inline: 1rem;
		font-family: var(--font-body);
		font-size: clamp(1.125rem, 24 / 1512 * 100vw, 1.6875rem);
		line-height: 1.2;
		text-align: center;
	}

	.scene {
		position: relative;
		width: min(100%, 108rem);
		height: clamp(26rem, calc(29.17 * var(--scene-vw, 1vw)), 32rem);
		/* The new heading ends 20 units higher than the old one, so the scene keeps its place. */
		margin: calc(clamp(5rem, 7.6vw, 8rem) + 20 / 1512 * 100vw) auto 0;
	}

	.application-links {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: clamp(1.5rem, 6.8vw, 7rem);
	}

	.application-link {
		--accent: #ffca61;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.375rem clamp(0.5rem, 1.4vw, 2rem) 1rem;
		border-bottom: 0.5rem solid var(--accent);
		border-radius: 0.2rem;
		font-family: var(--font-heading);
		font-weight: 700;
		line-height: 1.3;
		text-align: center;
		text-decoration: none;
		cursor: pointer;
	}

	.hacker {
		--accent: #44a3ff;
	}

	time {
		color: var(--accent);
		font-size: clamp(1.25rem, 2.38vw, 2.5rem);
	}

	.label {
		font-size: clamp(1.5rem, 2.78vw, 3rem);
		font-weight: 900;
	}

	a.application-link:is(:hover, :focus-visible) {
		background: #ffffff12;
	}

	.bracket {
		position: absolute;
		z-index: 1;
		pointer-events: none;
	}

	.bracket-float,
	.bracket picture,
	.bracket img {
		display: block;
		width: 100%;
		height: 100%;
	}

	.bracket-float {
		position: relative;
	}

	/* The live canvas covers the space the bracket turns through; brackets3d.ts places it. */
	.bracket canvas {
		position: absolute;
		display: none;
	}

	.bracket:global(.is-live) img {
		visibility: hidden;
	}

	.bracket:global(.is-live) canvas {
		display: block;
	}

	.decoration img {
		position: absolute;
		height: auto;
	}

	.stars {
		position: absolute;
		top: calc(20% + clamp(1.25rem, 4vw, 4rem));
		left: 1.5%;
		width: 17.5%;
		aspect-ratio: 1;
	}

	.star-white {
		top: 54%;
		left: 50%;
		width: 49%;
	}

	.star-gold {
		top: -4%;
		left: 50%;
		width: 58%;
	}

	.star-blue {
		top: 26%;
		left: -10%;
		width: 80%;
	}

	.sprites {
		position: absolute;
		top: 25%;
		right: 9%;
		width: 18%;
		aspect-ratio: 1;
	}

	.sprite-blue {
		top: -4%;
		left: -6%;
		width: 49%;
		rotate: 12deg;
	}

	.sprite-gold {
		top: 34%;
		left: 18%;
		width: 65%;
		rotate: -20deg;
	}

	.sprite-crescent {
		top: 0;
		right: 0;
		width: 43%;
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

	/* Desktop sizes follow Figma frame 29, in units of the 1512-wide frame. */
	@media (width >= 48rem) {
		.application-links {
			inset-block: 16% auto;
			width: 100%;
			aspect-ratio: 100 / 21;
			gap: 0 calc(43 / 1512 * 100%);
		}

		.application-link {
			width: calc(308 / 1512 * 100%);
			padding-inline: 0;
			padding-bottom: 0.5rem;
		}

		/* The hacker link sits 28 units lower. The row centres it, so the margin is twice that. */
		.hacker {
			margin-top: calc(56 / 1512 * 100%);
		}

		/* Each bracket is placed from the middle of the link row: 16% down, plus half of the row's
		   21% height. Percentage margins follow the scene's width, as the Figma units do. These links
		   are centred, 6 units right of Figma's, and their taller boxes lift the text by 6 units, so
		   the brackets shift the same way to keep Figma's spacing from the text. */
		.bracket {
			top: 16%;
		}

		.bracket-left {
			aspect-ratio: 796 / 857;
			left: calc((132.58 + 6) / 1512 * 100%);
			width: calc(331.67 / 1512 * 100%);
			margin-top: calc(10.5% - (175.75 + 6) / 1512 * 100%);
		}

		.bracket-right {
			aspect-ratio: 819 / 814;
			left: calc((1013.75 + 6 + 40) / 1512 * 100%);
			width: calc(341.25 / 1512 * 100%);
			margin-top: calc(10.5% - (104.33 + 6) / 1512 * 100%);
		}
	}

	@media (width < 48rem) {
		section {
			padding-top: calc(clamp(4.75rem, 22.9vw, 6.5rem) - 0.5rem);
		}

		.horizon {
			width: 248%;
			margin-left: -74%;
		}

		h2 {
			font-size: 2rem;
		}

		.apply-subtitle {
			margin-top: 0.5rem;
			font-size: 1rem;
		}

		.otter-large {
			top: calc(-1 * clamp(7.5rem, 35.6vw, 9.5rem));
			right: 19%;
			width: 28.3%;
			max-width: 9rem;
		}

		.otter-small {
			top: -2.125rem;
			right: 7.5%;
			width: 13.9%;
			max-width: 4.5rem;
		}

		.scene {
			/* Figma's iPhone frame is 402 wide. Narrower phones scale the brackets down; wider screens
			   keep the 402 sizes around the centred links. */
			--phone-unit: min(100% / 402, 0.0625rem);
			height: 36rem;
			margin-top: 5.75rem;
		}

		.application-links {
			flex-direction: column;
			justify-content: flex-start;
			gap: 4.3125rem;
			padding-top: 8.5625rem;
		}

		.application-link {
			min-width: 7.5625rem;
			padding: 0 0.25rem 0.875rem;
			line-height: 1.25;
		}

		.hacker {
			min-width: 8rem;
		}

		time,
		.label {
			font-size: 1rem;
		}

		/* Left and top put the centre of each bracket's front face where Figma's iPhone frame has it,
		   measured from the middle of the scene and its top (the mentor link starts 137 down). The
		   margins pull the image back by where that centre sits inside it. */
		.bracket-left {
			aspect-ratio: 521 / 514;
			top: calc(88.15 / 16 * 1rem);
			left: calc(50% - 97.25 * var(--phone-unit));
			width: calc(175.58 * var(--phone-unit));
			margin: calc(-84.93 * var(--phone-unit)) 0 0 calc(-82.9 * var(--phone-unit));
		}

		.bracket-right {
			aspect-ratio: 516 / 512;
			top: calc(382.15 / 16 * 1rem);
			left: calc(50% + 86 * var(--phone-unit));
			width: calc(173.89 * var(--phone-unit));
			margin: calc(-84.08 * var(--phone-unit)) 0 0 calc(-82.73 * var(--phone-unit));
		}

		.stars {
			top: 9.875rem;
			right: 9%;
			left: auto;
			width: 29%;
			max-width: 12rem;
		}

		.sprites {
			top: auto;
			right: auto;
			bottom: 4rem;
			left: 5%;
			width: 28%;
			max-width: 9rem;
		}
	}
</style>
