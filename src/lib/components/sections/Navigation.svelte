<script lang="ts">
	import Button from '#lib/components/generic/Button.svelte';

	function goToSection(event: MouseEvent) {
		const link = event.currentTarget as HTMLAnchorElement;
		const section = document.querySelector(link.hash);
		if (!section) return;
		event.preventDefault();
		section.scrollIntoView();
	}
</script>

<nav aria-label="Main">
	<div class="apply-link">
		<Button highlight fragment="apply" onclick={goToSection}>
			Apply<svg class="apply-arrow" viewBox="0 0 16 14" aria-hidden="true">
				<path d="M0.5 7h13.4M8.4 1.5 13.9 7l-5.5 5.5" />
			</svg>
		</Button>
	</div>

	<div class="section-links">
		<Button fragment="about" onclick={goToSection}>About</Button>
		<Button fragment="schedule" onclick={goToSection}>Schedule</Button>
		<Button fragment="faq" onclick={goToSection}>FAQs</Button>
	</div>
</nav>

<style>
	nav {
		--button-accent: #f9bd03;
		position: fixed;
		inset: 0 0 auto;
		z-index: 50;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 2.25rem 2.25rem 0;
		pointer-events: none;
	}

	.apply-link,
	.section-links {
		pointer-events: auto;
	}

	.apply-link {
		display: flex;
	}

	.section-links {
		display: flex;
		align-items: center;
		margin-inline: auto -0.6875rem;
	}

	/* Figma draws the arrow as a Gilroy Bold glyph at the full text size. An SVG keeps that shape
	   on devices without Gilroy, and em units keep it in step with the 24px or 16px text. */
	.apply-arrow {
		flex: none;
		inline-size: 0.667em;
		block-size: 0.583em;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.7;
		overflow: visible;
	}

	@media (width >= 48rem) {
		nav {
			padding: 2.5rem 2.5rem 0;
		}

		.section-links {
			gap: 2.5rem;
			margin-inline-end: -0.125rem;
		}
	}

	@media (width <= 380px) {
		nav {
			gap: 0.5rem;
			padding-inline: 1rem;
		}

		.section-links {
			margin-inline-end: 0;
		}
	}
</style>
