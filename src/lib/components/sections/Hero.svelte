<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from '#lib/gsap.ts';

	import wordmark from '#lib/assets/brand/journeyhacks-wordmark.svg';
	import constellation from '#lib/assets/space/constellations/dashed-hero-constellation.webp';
	import outlineStar from '#lib/assets/space/stars/white-glowing-outline-star.webp';
	import blueStar from '#lib/assets/space/stars/blue-glowing-outline-diamond.webp';
	import whiteDiamond from '#lib/assets/space/stars/white-glowing-diamond.webp';
	import bolt from '#lib/assets/sprites/orange-white-sprite.webp';
	import bracket from '#lib/assets/brackets/left-bracket-orange-gradient.webp';
	import goldMolecule from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import blueMolecule from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import crescent from '#lib/assets/sprites/iridescent-crescent-sprite.webp';
	import cloud from '#lib/assets/space/clouds/cloud.webp';
	import streak from '#lib/assets/sprites/white-blue-streak.webp';

	let hero: HTMLElement;

	onMount(() => {
		const motion = gsap.matchMedia();
		motion.add(
			{
				compactLayout: '(width < 48rem), (width < 64rem) and (orientation: portrait)',
				allowMotion: '(prefers-reduced-motion: no-preference)'
			},
			(context) => {
				const { compactLayout, allowMotion } = context.conditions!;
				if (!allowMotion) return;

				gsap.set('.sprite', { clearProps: 'transform' });

				// Sliding in from the sides
				gsap.from('.group-left', {
					xPercent: -100,
					autoAlpha: 0,
					duration: 1.4,
					ease: 'power3.out'
				});
				gsap.from('.group-right', {
					xPercent: 100,
					autoAlpha: 0,
					duration: 1.4,
					ease: 'power3.out'
				});
				gsap.from('.constellation', {
					xPercent: -100,
					autoAlpha: 0,
					duration: 1.8,
					ease: 'power3.out'
				});

				const float = compactLayout ? 2 : 4;
				hero.querySelectorAll('.group .sprite').forEach((sprite) => {
					gsap.fromTo(
						sprite,
						{ y: -float },
						{
							y: float,
							duration: gsap.utils.random(2, 3),
							delay: 1.2 + gsap.utils.random(0, 0.4),
							ease: 'sine.inOut',
							yoyo: true,
							repeat: -1
						}
					);
				});

				const distance = () =>
					Math.min(1.2, hero.clientWidth / (compactLayout ? 402 : 1512), window.innerHeight / 600);
				const travel = (desktop: number, mobile: number) => () =>
					(compactLayout ? mobile : desktop) * distance();

				gsap
					.timeline({
						defaults: { ease: 'none' },
						scrollTrigger: {
							trigger: hero,
							start: 'top top',
							end: 'bottom top',
							scrub: true,
							invalidateOnRefresh: true
						}
					})
					.to('.constellation', { y: travel(210, 48) }, 0)
					.to('.group', { y: travel(150, 28) }, 0)
					.to('.copy', { y: travel(-24, -8) }, 0);
			},
			hero
		);

		return () => motion.revert();
	});
</script>

<section id="hero" class="hero" bind:this={hero}>
	<div class="assets" aria-hidden="true">
		<img class="sprite constellation" src={constellation} alt="" />

		<div class="group group-left">
			<img class="sprite bolt" src={bolt} alt="" />
			<img class="sprite streak" src={streak} alt="" />
			<img class="sprite outline-star" src={outlineStar} alt="" />
			<img class="sprite blue-molecule" src={blueMolecule} alt="" />
			<img class="sprite cloud-left" src={cloud} alt="" />
			<img class="sprite gold-molecule" src={goldMolecule} alt="" />
		</div>

		<div class="group group-right">
			<img class="sprite crescent" src={crescent} alt="" />
			<img class="sprite cloud-right" src={cloud} alt="" />
			<img class="sprite bracket" src={bracket} alt="" />
			<img class="sprite sparkle" src={whiteDiamond} alt="" />
			<img class="sprite translucent-star" src={blueStar} alt="" />
		</div>
	</div>

	<div class="copy">
		<p class="line">Chase for the stars at</p>
		<h1><img class="wordmark" src={wordmark} alt="JourneyHacks" /></h1>
		<p class="line">Applications open Dec 9th, 2026</p>
	</div>
</section>

<style>
	.hero {
		position: relative;
		height: 100svh;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 33.7svh;
		text-align: center;
		color: var(--color-white);
		background: var(
			--intro-section-background,
			color-mix(in srgb, var(--color-blue), var(--color-space) 10%)
		);
	}

	.copy {
		position: relative;
		z-index: 5;
	}

	.copy h1,
	.line {
		margin: 0;
	}

	.line {
		position: relative;
		z-index: 1;
		font-family: var(--font-heading);
		font-weight: 700;
		font-size: clamp(16px, 2.12vw, 32px);
		line-height: 1.1875;
		white-space: nowrap;
	}

	/* Negative margins because of extra space above and below the letters */
	.wordmark {
		display: block;
		width: 69.5vw;
		height: auto;
		margin: -1.54vw auto -4.23vw;
	}

	.assets,
	.group {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	@media (prefers-reduced-motion: no-preference) {
		.group,
		.constellation {
			visibility: hidden;
		}
	}

	.sprite {
		position: absolute;
		height: auto;
	}

	/* ---------- Desktop ---------- */
	.constellation {
		left: 0;
		top: 0;
		width: 55.1%;
	}

	/* left side */
	.bolt {
		left: -3.5%;
		top: 38.1%;
		width: 16.5%;
		rotate: 123deg;
	}
	.streak {
		left: -3%;
		top: 20.4%;
		width: 14.6%;
		rotate: -1.5deg;
	}
	.outline-star {
		left: 14.1%;
		top: 25.9%;
		width: 7.2%;
	}
	.blue-molecule {
		left: 7.1%;
		top: 49.9%;
		width: 9.7%;
		rotate: -90deg;
	}
	.cloud-left {
		left: -7.4%;
		top: 36.3%;
		width: 17.4%;
	}
	.gold-molecule {
		left: -0.3%;
		top: 26.5%;
		width: 15.6%;
		rotate: 163deg;
	}

	/* right side */
	.crescent {
		left: 86%;
		top: 30.2%;
		width: 5.2%;
	}
	.cloud-right {
		left: 86.8%;
		top: 54.3%;
		width: 17.4%;
	}
	.bracket {
		left: 86.3%;
		top: 30.3%;
		width: 16.4%;
		rotate: -141deg;
	}
	.sparkle {
		left: 89.5%;
		top: 63.2%;
		width: 10.5%;
	}
	.translucent-star {
		left: 81.6%;
		top: 42.6%;
		width: 15.3%;
	}

	/* ---------- Mobile and Tablet (portrait) ---------- */
	@media (width < 48rem), (width < 64rem) and (orientation: portrait) {
		.hero {
			height: 130vw;
			padding-top: 58.7vw;
		}

		.line {
			font-size: 16px;
		}

		.wordmark {
			width: 77.1vw;
			margin: -1.24vw auto -5.1vw;
		}

		.constellation {
			left: -11.8vw;
			top: 18vw;
			width: 75.8vw;
			rotate: 8deg;
		}

		/* left side */
		.bolt {
			left: -12.8vw;
			top: 40.4vw;
			width: 22.7vw;
			rotate: 140deg;
		}
		.streak {
			left: -4.7vw;
			top: 25.5vw;
			width: 20.1vw;
			rotate: 15deg;
		}
		.outline-star {
			left: 19.7vw;
			top: 39.6vw;
			width: 9.9vw;
			rotate: 17deg;
		}
		.blue-molecule {
			left: 0;
			top: 54.5vw;
			width: 13.3vw;
			rotate: -73deg;
		}
		.cloud-left {
			left: -14.4vw;
			top: 37.9vw;
			width: 24vw;
			rotate: 17deg;
		}
		.gold-molecule {
			left: -3.6vw;
			top: 31.8vw;
			width: 21.5vw;
			rotate: 179deg;
		}

		/* right side */
		.crescent {
			left: 85.3vw;
			top: 78.1vw;
			width: 7.6vw;
			rotate: 12deg;
		}
		.cloud-right {
			left: 80.8vw;
			top: 102.4vw;
			width: 25.3vw;
			rotate: 12deg;
		}
		.bracket {
			left: 84vw;
			top: 79.7vw;
			width: 23.8vw;
			rotate: -129deg;
		}
		.sparkle {
			left: 82.8vw;
			top: 110.3vw;
			width: 15.3vw;
			rotate: 12deg;
		}
		.translucent-star {
			left: 74.9vw;
			top: 89.5vw;
			width: 22.2vw;
			rotate: 12deg;
		}
	}

	@media (width <= 380px) {
		.crescent {
			top: 86vw;
		}
	}
</style>
