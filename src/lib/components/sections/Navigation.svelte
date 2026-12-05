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
			Apply<span class="apply-arrow" aria-hidden="true">→</span>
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

	.apply-arrow {
		inline-size: 12px;
		font-size: 0.8em;
	}

	@media (width >= 48rem) {
		nav {
			padding: 2.5rem 2.5rem 0;
		}

		.section-links {
			gap: 2.5rem;
			margin-inline-end: -0.125rem;
		}

		.apply-arrow {
			inline-size: 15px;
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
