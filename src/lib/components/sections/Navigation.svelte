<script lang="ts">
	import Button from '#lib/components/generic/Button.svelte';
</script>

<nav aria-label="Main">
	<!-- TODO: Link Apply, About, and Schedule when their destinations are ready. -->
	<Button highlight disabled>
		Apply<span class="apply-arrow" aria-hidden="true">→</span>
	</Button>

	<div class="section-links">
		<Button disabled>About</Button>
		<Button disabled>Schedule</Button>
		<Button fragment="faq">FAQs</Button>
	</div>
</nav>

<style>
	nav {
		--button-accent: #f9bd03;
		position: absolute;
		inset: 0 0 auto;
		z-index: 50;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 2.25rem 2.25rem 0;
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
