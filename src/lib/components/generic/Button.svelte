<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
		onclick?: (e: MouseEvent) => void;
		highlight?: boolean;
		disabled?: boolean;
		fragment?: string;
	}

	const { children, onclick, highlight = false, disabled = false, fragment }: Props = $props();
</script>

{#if fragment && !disabled}
	<a class="button" class:highlight href={`#${fragment}`} {onclick}>
		{@render children?.()}
	</a>
{:else}
	<button class="button" class:highlight type="button" {disabled} {onclick}>
		{@render children?.()}
	</button>
{/if}

<style>
	.button {
		position: relative;
		isolation: isolate;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 10px 12px;
		font-family: var(--font-heading); /* Gilroy Bold, for now Sans-serif */
		font-weight: 700;
		font-size: 24px;
		line-height: 1.25;
		white-space: nowrap;
		border: 0;
		border-radius: 8px;
		background: transparent;
		text-decoration: none;
		cursor: pointer;

		outline: 2px solid transparent;
		outline-offset: -2px;
		filter: brightness(1);

		transition:
			outline-color 200ms ease-out,
			filter 250ms ease-out,
			color 250ms ease-out,
			background-color 250ms ease-out,
			padding 250ms ease-out,
			margin 250ms ease-out,
			border-radius 250ms ease-out;

		color: var(--color-white);
	}

	.button:disabled {
		cursor: default;
	}

	.button:not(:disabled):hover {
		outline-color: var(--color-white);
	}
	.button:not(:disabled):active {
		filter: brightness(0.9);
	}

	.highlight {
		padding: 12px 18px;
		border-radius: 8px;
		color: var(--color-indigo);
		background-color: var(--button-accent, var(--color-amber));
	}

	.highlight:not(:disabled):hover {
		padding: 15px 25px;
		margin: -3px -7px;
		border-radius: 10px;
		outline-color: transparent;
		color: var(--button-accent, var(--color-amber));
		background-color: var(--color-indigo);
	}

	.button:not(:disabled):focus-visible {
		outline: 2px solid var(--color-starlight);
		outline-offset: 3px;
		box-shadow: 0 0 0 7px var(--color-indigo);
	}

	@media (width < 48rem) {
		.button {
			gap: 6.5px;
			padding: 10px 11px;
			font-size: 16px;
			border-radius: 6.5px;
		}

		.highlight {
			padding: 9.7px 14.6px;
		}

		.highlight:not(:disabled):hover {
			padding: 11.7px 20.6px;
			margin: -2px -6px;
		}
	}

	@media (max-width: 380px) {
		.button {
			gap: 5px;
			padding: 10px 8px;
			font-size: 14px;
		}

		.highlight {
			padding: 8px 12px;
		}

		.highlight:not(:disabled):hover {
			padding: 10px 16px;
			margin: -2px -4px;
		}
	}
</style>
