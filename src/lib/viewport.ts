const properties = ['--screen-width', '--screen-height', '--rem'] as const;

/**
 * Publishes the screen's size on the root element as plain numbers of CSS pixels: `--screen-width`
 * (100vw), `--screen-height` (100svh) and `--rem`. Styles that scale with the screen divide these.
 *
 * CSS can divide one length by another with `tan(atan2(a, b))`, but browsers do not all resolve it
 * the same way. Where it came out negative, the Apply section's `scale` turned it upside down.
 */
export function watchViewport() {
	const root = document.documentElement;
	// A hidden box the size of the screen. Older browsers without svh fall back to vh.
	const probe = document.createElement('div');
	probe.setAttribute('aria-hidden', 'true');
	probe.style.cssText =
		'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; height: 100svh; visibility: hidden; pointer-events: none;';
	document.body.append(probe);

	const update = () => {
		root.style.setProperty('--screen-width', String(probe.offsetWidth));
		root.style.setProperty('--screen-height', String(probe.offsetHeight));
		root.style.setProperty('--rem', String(parseFloat(getComputedStyle(root).fontSize) || 16));
	};
	update();
	const sizes = new ResizeObserver(update);
	sizes.observe(probe);

	return () => {
		sizes.disconnect();
		probe.remove();
		properties.forEach((property) => root.style.removeProperty(property));
	};
}
