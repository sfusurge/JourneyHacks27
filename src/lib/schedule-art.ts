type Artwork = readonly [
	file: string,
	centerX: number,
	centerY: number,
	width: number,
	offsetX: number,
	offsetY: number,
	rotation: number,
	kind: 'art' | 'star' | 'line' | 'group',
	flipY?: -1
];

// Coordinates and transforms from the desktop and mobile Figma schedule frames.
export const desktopConstellation: readonly Artwork[] = [
	['desktop-group-633600.svg', 891.87, 646.91, 1180.62, -15.07, -57.72, 12.09, 'group'],
	['desktop-ellipse-503.svg', 594.29, 798.29, 17.38, 0, 0, 44.83, 'art'],
	['desktop-star-51.svg', 611.52, 1122.91, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-73.svg', 773.42, 861.62, 110.34, 0, -4.76, 12.09, 'star'],
	['desktop-star-52.svg', 789.31, 1192.63, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-52.svg', 306.52, 1264.38, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-52.svg', 738.52, 1353.91, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-52.svg', 533.52, 947.91, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-72.svg', 457.56, 1026.61, 36.83, 0, -1.59, -3.68, 'star'],
	['desktop-star-67.svg', 195.18, 839.02, 36.83, 0, -1.59, 38.72, 'star'],
	['desktop-star-51.svg', 930.31, 1163.56, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-60.svg', 1217.17, 1115.4, 36.83, 0, -1.59, 49.5, 'star'],
	['desktop-star-61.svg', 1276.89, 1339.91, 36.83, 0, -1.59, 22.49, 'star'],
	['desktop-star-52.svg', 1098.52, 901.91, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-52.svg', 528.52, 563.91, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-69.svg', 356.52, 368.91, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-69.svg', 220.52, 614.91, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-star-52.svg', 1041.85, 1366.99, 36.83, 0, -1.59, 12.09, 'star'],
	['desktop-group-633601.svg', 644.49, 744.93, 476.13, -0.88, 0, 63.51, 'group'],
	['desktop-line-41.svg', 410.75, 703, 77.5, 0, 0, 106.1, 'line'],
	['desktop-line-59.svg', 526, 835.25, 63.62, 0, 0, 35.3, 'line'],
	['desktop-line-62.svg', 490, 908.5, 86.98, 0, 0, 35.3, 'line'],
	['desktop-line-63.svg', 491.75, 986.25, 14.01, 0, 0, 35.3, 'line'],
	['desktop-line-65.svg', 873.5, 685.54, 20.27, 0, 0, 35.3, 'line'],
	['desktop-line-66.svg', 914, 784.25, 129.28, 0, 0, 35.3, 'line'],
	['desktop-line-68.svg', 975.25, 687, 158.48, 0, 0, 35.3, 'line'],
	['desktop-line-64.svg', 325.75, 934, 288.86, 0, 0, 35.3, 'line'],
	['desktop-line-44.svg', 983.37, 1269.02, 183, 0, 0, 60.98, 'line'],
	['desktop-line-48.svg', 437.75, 468.25, 161.38, 0, 0, -90.99, 'line'],
	['desktop-line-49.svg', 1042, 1089.75, 213.14, 0, 0, -9.34, 'line'],
	['desktop-line-70.svg', 1180.5, 1065.5, 27.16, 0, 0, -9.34, 'line'],
	['desktop-line-58.svg', 863.75, 934.25, 97.99, 0, 0, -9.34, 'line'],
	['desktop-line-69.svg', 923.75, 1071.5, 34.6, 0, 0, -9.34, 'line'],
	['desktop-line-50.svg', 944.75, 889.75, 66.65, 0, 0, -71.01, 'line'],
	['desktop-line-51.svg', 698.1, 1155.52, 136.01, 0, 0, 43.63, 'line'],
	['desktop-line-60.svg', 391.5, 1149.25, 51.11, 0, 0, 43.63, 'line'],
	['desktop-line-52.svg', 764, 1271.44, 142.11, 0, 0, 74.26, 'line'],
	['desktop-line-61.svg', 519.5, 1312.25, 182.27, 0, 0, 74.26, 'line'],
	['desktop-line-57.svg', 567, 1036, 123.25, 0, 0, 100.89, 'line', -1],
	['desktop-line-53.svg', 849.53, 1177.26, 122.85, 0, 0, -4.21, 'line'],
	['desktop-line-55.svg', 1160.7, 1357.37, 188.98, 0, 0, -4.21, 'line'],
	['desktop-line-54.svg', 475.25, 626.75, 10.65, 0, 0, 39.76, 'line']
];

export const desktopAccents: readonly Artwork[] = [
	['desktop-star-58.svg', 1389.02, 1306.02, 122.94, 0, 0, 14.66, 'star'],
	['desktop-star-36.svg', 52.67, 1331.14, 58.17, 0, 0, -108.08, 'star'],
	['desktop-star-37.svg', 1259.87, 324.37, 81.43, 0, -2.51, -88.95, 'star'],
	['desktop-star-62.svg', 131.02, 1533.42, 90.69, 1.08, 0.42, -104.97, 'star'],
	['desktop-star-59.svg', 169.07, 1544.07, 107.71, 0, -3.83, -88.95, 'star']
];

// These exported paths run on their image's local Y axis before the Figma rotation.
export const verticalDesktopLines = new Set(
	[41, 50, 54, 58, 59, 60, 61, 63, 65, 69, 70].map((number) => `desktop-line-${number}.svg`)
);

type StarGlow = readonly [
	centerX: number,
	centerY: number,
	glowWidth: number,
	lines: readonly number[]
];

// Desktop stars without a schedule label, and the numbered lines drawn to each one.
// The first only meets the upper group artwork, which fades in instead of drawing.
export const desktopUnlabeledStars: readonly StarGlow[] = [
	[720, 647, 110, []],
	[529, 563, 88, [48, 54]],
	[1066, 723, 88, [68]],
	[983, 829, 88, [66]],
	[774, 857, 190, [50, 58]],
	[452, 868, 70, [59, 62]],
	[534, 947, 88, [57, 62, 63]],
	[458, 1026, 88, [60, 63, 64]],
	[612, 1122, 88, [51, 57]],
	[930, 1163, 88, [44, 49, 53, 69]],
	[789, 1192, 88, [51, 52, 53]],
	[1042, 1366, 88, [44, 55]]
];

export const mobileOrbit: readonly Artwork[] = [
	['mobile-ellipse-515.svg', -100.5, 292.5, 483, 0, 0, 0, 'art']
];

export const mobileAfternoonOrbit: readonly Artwork[] = [
	...mobileOrbit,
	['mobile-morning-ellipse-531.svg', -100.5, 292.5, 453, 0, 0, 0, 'art']
];

export const mobileConstellation: readonly Artwork[] = [
	['mobile-ellipse-503.svg', 163.67, 196.12, 6.93, 0, 0, 44.83, 'art'],
	['mobile-star-80.svg', -17.21, 262.92, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-star-81.svg', -1.08, 322.6, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-star-81.svg', -26.89, 401, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-star-80.svg', 52.47, 343.25, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-star-60.svg', 150.39, 404.24, 14.68, 0, -0.63, 61.31, 'star'],
	['mobile-star-61.svg', 130.69, 477.11, 14.68, 0, -0.63, 55.22, 'star'],
	['mobile-star-81.svg', 167.3, 277.89, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-star-81.svg', 46.02, 435.52, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-star-81.svg', 91.19, 207.75, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-group-633601.svg', 40.27, 209.14, 129.58, 0, 0, 96.24, 'group'],
	['mobile-line-42.svg', 19.53, 300.46, 84.63, 0, 0, 68.03, 'line'],
	['mobile-line-43.svg', 126.44, 201.1, 56.28, 0, 0, -1.08, 'line'],
	['mobile-line-44.svg', 47.54, 390.05, 73.78, 0, 0, 93.72, 'line'],
	['mobile-line-56.svg', 25.41, 336.33, 39.96, 0, -1.11, 24.78, 'line'],
	['mobile-line-49.svg', 100.99, 375.02, 93.82, 0, 0, 23.39, 'line'],
	['mobile-line-50.svg', 156.58, 342.22, 78.5, 0, 0, -38.27, 'line'],
	['mobile-line-57.svg', -11.27, 292.88, 44.56, 0, 0, 76.37, 'line'],
	['mobile-line-58.svg', -12.17, 363.15, 65.28, 0, 0, 106.99, 'line'],
	['mobile-line-59.svg', 8.87, 420.66, 62.62, 0, -1.11, 28.52, 'line'],
	['mobile-line-55.svg', 87.96, 457.91, 76.17, 0, 0, 28.52, 'line']
];

export const mobileMorning: readonly Artwork[] = [
	['mobile-ellipse-515.svg', -100.5, 501.5, 483, 0, 0, 0, 'art'],
	['mobile-morning-ellipse-531.svg', -100.5, 501.5, 453, 0, 0, 0, 'art'],
	['mobile-morning-group-633600.svg', 83.83, 389.61, 282.68, -0.49, 0, 44.83, 'group'],
	['mobile-ellipse-503.svg', 167.6, 589.86, 6.93, 0, 0, 44.83, 'art'],
	['mobile-ellipse-503.svg', 22.9, 663.9, 6.93, 0, 0, 44.83, 'art'],
	['mobile-morning-star-57.svg', 70.11, 605.11, 14.68, 0, -0.63, 44.83, 'star'],
	['mobile-morning-group-633601.svg', 74.02, 570.9, 186.17, 0, 0, 96.24, 'group'],
	['mobile-morning-line-41.svg', 29.95, 453.4, 66.87, 0, 0, 138.84, 'line'],
	['mobile-morning-line-43.svg', 118.16, 596.47, 80.77, 0, 0, -1.08, 'line'],
	['mobile-morning-line-46.svg', 192.8, 406.92, 88.68, 0, 0, 22.71, 'line'],
	['mobile-morning-line-47.svg', 178.17, 366.62, 60.11, 0, 0, -15.39, 'line'],
	['mobile-morning-line-55.svg', 27.71, 323.46, 126.85, 0, 0, -58.26, 'line'],
	['mobile-morning-line-56.svg', 10.21, 508.91, 58.49, 0, 0, 72.5, 'line'],
	['mobile-morning-line-54.svg', -2.73, 415.77, 59.85, 0, 0, 72.5, 'line'],
	['mobile-morning-star-51.svg', -26.75, 566.93, 15.02, 0, -0.65, 44.83, 'star'],
	['mobile-morning-line-51.svg', -20.67, 597.59, 45.59, 0, 0, 76.37, 'line'],
	['mobile-morning-star-52.svg', -10.25, 628.01, 15.02, 0, -0.65, 44.83, 'star'],
	['mobile-morning-line-45.svg', 8.9, 644.97, 28.88, 0, 0, 24.78, 'line'],
	['mobile-morning-line-52.svg', -21.59, 669.49, 66.79, 0, 0, 106.99, 'line'],
	['mobile-morning-star-52.svg', -36.66, 708.21, 15.02, 0, -0.65, 44.83, 'star'],
	['mobile-morning-line-53.svg', -0.07, 728.33, 64.07, 0, -1.13, 28.52, 'line']
];

export const mobileMorningAccent: readonly Artwork[] = [
	['mobile-morning-star-87.svg', 334.35, 583.17, 94.24, 0, 0, -104.97, 'star']
];

export const mobileTransition: readonly Artwork[] = [
	['mobile-morning-group-633633.svg', 296.34, 984.29, 245.38, -0.37, 0, 174.08, 'group']
];
