<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from '#lib/gsap.ts';
	import { event } from '#lib/event.ts';
	import medallion from '#lib/assets/brand/sfu-surge-medallion.svg';
	import footerBracket from '#lib/assets/brackets/footer-bracket.svg';
	import mobileFooterBracket from '#lib/assets/brackets/footer-bracket-mobile.webp';
	import mobileFooterAngle from '#lib/assets/sprites/footer-angle-mobile.webp';
	import mobileStreakLeft from '#lib/assets/sprites/footer-streak-one-mobile.webp';
	import mobileStreakRight from '#lib/assets/sprites/footer-streak-two-mobile.webp';
	import goldSprite from '#lib/assets/sprites/blue-gold-four-point-sprite.webp';
	import blueSprite from '#lib/assets/sprites/blue-four-point-sprite.webp';
	import crescent from '#lib/assets/sprites/iridescent-crescent-sprite.webp';
	import desktopFooterAngle from '#lib/assets/sprites/footer-angle-desktop.webp';
	import desktopStreakLeft from '#lib/assets/sprites/footer-streak-left-desktop.webp';
	import desktopStreakRight from '#lib/assets/sprites/footer-streak-right-desktop.webp';
	import cloud from '#lib/assets/space/clouds/cloud.webp';
	import blueStar from '#lib/assets/space/stars/blue-glowing-outline-diamond.webp';
	import whiteStar from '#lib/assets/space/stars/white-glowing-outline-star.webp';

	let footer: HTMLElement;

	onMount(() => {
		const motion = gsap.matchMedia();
		motion.add(
			{
				compactLayout: '(width < 48rem)',
				allowMotion: '(prefers-reduced-motion: no-preference)'
			},
			(context) => {
				const { compactLayout, allowMotion } = context.conditions!;
				if (!allowMotion) return;

				const float = compactLayout ? 2 : 4;
				footer.querySelectorAll('.artwork img').forEach((sprite) => {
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
			},
			footer
		);

		return () => motion.revert();
	});
</script>

<footer class="footer" bind:this={footer}>
	<div class="artwork" aria-hidden="true">
		<svg class="orbit" viewBox="0 0 1260 1063" fill="none">
			<ellipse
				cx="630"
				cy="531.5"
				rx="627"
				ry="528.5"
				stroke="currentColor"
				stroke-width="6"
				stroke-dasharray="15 13"
				stroke-linecap="round"
			/>
		</svg>
		<img class="gold-sprite" src={goldSprite} alt="" />
		<div class="cluster">
			<img class="cloud" src={cloud} alt="" />
			<picture>
				<source media="(width < 48rem)" srcset={mobileStreakLeft} />
				<img class="footer-streak streak-left" src={desktopStreakLeft} alt="" />
			</picture>
			<picture>
				<source media="(width < 48rem)" srcset={mobileStreakRight} />
				<img class="footer-streak streak-right" src={desktopStreakRight} alt="" />
			</picture>
			<img class="blue-sprite" src={blueSprite} alt="" />
			<img class="crescent" src={crescent} alt="" />
			<img class="white-star" src={whiteStar} alt="" />
			<img class="blue-star" src={blueStar} alt="" />

			<picture>
				<source media="(width < 48rem)" srcset={mobileFooterAngle} />
				<img class="iridescent-angle" src={desktopFooterAngle} alt="" />
			</picture>
			<picture>
				<source media="(width < 48rem)" srcset={mobileFooterBracket} />
				<img class="footer-bracket" src={footerBracket} alt="" />
			</picture>
		</div>
	</div>

	<div class="credits">
		<p class="event-name">{event.name}</p>
		<div class="credit-line">
			<p class="designer">Designed by</p>
			<div class="organizer">
				<span>{event.organizer}</span>
				<img class="medallion" src={medallion} alt="" aria-hidden="true" />
			</div>
		</div>
	</div>
</footer>

<style>
	.footer {
		position: relative;
		isolation: isolate;
		min-height: clamp(28rem, calc(33.93 * var(--scene-vw, 1vw)), 38rem);
		overflow: hidden;
		background: var(--color-indigo);
		color: var(--color-white);
		font-family: var(--font-body);
		font-weight: 400;
	}

	.artwork {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.artwork img {
		position: absolute;
		display: block;
		height: auto;
	}

	.footer-streak {
		width: 21.8%;
	}

	.streak-left {
		left: 36%;
		bottom: -27%;
	}

	.streak-right {
		left: 47.5%;
		bottom: -35%;
	}

	.orbit {
		position: absolute;
		top: 13.65%;
		left: -5.42%;
		width: 83.33%;
		height: auto;
		color: var(--color-orbit);
	}

	.gold-sprite {
		top: 0;
		left: 41.07%;
		width: clamp(7rem, 11.44%, 13rem);
		rotate: -22deg;
	}

	.cluster {
		position: absolute;
		right: 0;
		bottom: 0;
		width: min(54%, 61rem);
		aspect-ratio: 816 / 445;
	}

	.cloud {
		bottom: -10%;
		left: 7%;
		width: 35%;
	}

	.blue-sprite {
		bottom: 24%;
		left: 10%;
		width: 24%;
		rotate: 28deg;
	}

	.crescent {
		top: 16%;
		left: 31%;
		width: 29%;
		rotate: -100deg;
	}

	.white-star {
		top: 2%;
		left: 52%;
		width: 17%;
	}

	.blue-star {
		top: -6%;
		right: -1%;
		width: 23%;
		rotate: 12deg;
	}

	.iridescent-angle {
		bottom: 20%;
		left: 54%;
		width: 27.5%;
	}

	.footer-bracket {
		right: 0;
		bottom: 0;
		width: 38.7%;
	}

	.credits {
		position: absolute;
		z-index: 1;
		bottom: 2.25rem;
		left: clamp(1.5rem, 3.11%, 4rem);
	}

	.event-name,
	.designer {
		margin: 0;
		font-size: 1.5rem;
		line-height: 1.3;
	}

	.event-name {
		margin-bottom: 1.25rem;
	}

	.credit-line,
	.organizer {
		display: flex;
		align-items: center;
	}

	.credit-line {
		gap: 1.25rem;
	}

	.organizer {
		gap: 0.875rem;
		font-size: 2rem;
		line-height: 1.3;
		text-transform: uppercase;
		white-space: nowrap;
	}

	.medallion {
		display: block;
		width: 3.25rem;
		height: 3.25rem;
		pointer-events: none;
	}

	@media (width < 48rem) {
		.footer {
			min-height: clamp(37.375rem, 148.76vw, 42rem);
		}

		.orbit {
			top: 28.09%;
			left: -85.82%;
			width: 171.64%;
		}

		.gold-sprite {
			top: 21.57%;
			left: 10.7%;
			width: clamp(5rem, 24.13vw, 7.5rem);
		}

		.cluster {
			width: min(100%, 29rem);
			aspect-ratio: 402 / 200;
		}

		.cloud {
			bottom: -2%;
			left: 8%;
			width: 27%;
		}

		.blue-sprite {
			bottom: 34%;
			left: 8%;
			width: 20%;
		}

		.crescent {
			top: 0;
			left: 33%;
			width: 22%;
		}

		.white-star {
			top: 0;
			left: 52%;
			width: 17%;
		}

		.blue-star {
			top: -1%;
			right: 1%;
			width: 22%;
		}

		.footer-streak {
			width: 17.7%;
		}

		.footer-streak,
		.iridescent-angle,
		.footer-bracket {
			z-index: 1;
		}

		.streak-left {
			bottom: -11%;
			left: 33%;
		}

		.streak-right {
			bottom: -20%;
			left: 42%;
		}

		.iridescent-angle {
			bottom: 22%;
			left: 51%;
			width: 27.4%;
			rotate: none;
		}

		.footer-bracket {
			right: 4%;
			bottom: 5%;
			width: 38%;
		}

		.credits {
			top: 44.65%;
			bottom: auto;
			left: clamp(1.25rem, 6.22vw, 2.5rem);
		}

		.event-name,
		.designer {
			font-size: 1rem;
		}

		.event-name {
			margin-bottom: 1.75rem;
		}

		.credit-line {
			flex-direction: column;
			align-items: flex-start;
			gap: 0;
		}

		.organizer {
			gap: 0.875rem;
			font-size: 1.5rem;
			line-height: 2rem;
		}

		.medallion {
			width: 2.625rem;
			height: 2.625rem;
			margin-top: -0.625rem;
		}
	}
</style>
