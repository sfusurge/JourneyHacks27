// Live versions of the 3D Apply chevrons, drawn with WebGL so they can turn in 3D.
//
// Each chevron is Figma's "3D chevron · front + back · 40 depth" object: two round-capped strokes
// repeated on 55 parallel slices from 20 units behind to 20 units in front. The object frame turns
// about its own centre (X, then Y, as Figma composes them) and is seen through its container's
// perspective. The fragment shader casts a ray through each pixel and blends the slices from the
// one nearest the eye, so the chevron can turn past side-on and show its other face.
//
// All sizes are Figma units inside each chevron's 3D container.

type Vec2 = readonly [number, number];
type Vec3 = readonly [number, number, number];

export type BracketShape = {
	container: Vec2;
	perspective: number;
	/** Centre of the object frame in the container. The object turns around this point. */
	objectCentre: Vec2;
	/** The same point in the object's own coordinates, where the strokes are drawn. */
	frameCentre: Vec2;
	/** Centre of the chevron itself, in the object's own coordinates. */
	pivot: Vec2;
	/** Each stroke: start x, start y, angle (degrees, counterclockwise), length. */
	lines: readonly (readonly [number, number, number, number])[];
	/** Gradient along each stroke, at 0, 0.681 and 1. */
	stops: readonly Vec3[];
	/** How dark the slices between the two faces are, from the back to the front. */
	shade: readonly [Vec3, Vec3];
	/** The static image's box at Figma's pose (X 12°, Y -30°): x, y, width, height. */
	image: readonly [number, number, number, number];
};

/** Rotations of the object frame, in degrees. */
export type Pose = { rotateX: number; rotateY: number };

/** Figma's pose for both chevrons, which the static images show. */
export const figmaPose: Pose = { rotateX: 12, rotateY: -30 };

const depth = 20;
const halfStroke = 115.09526824951172 / 2;

/** The orange chevron is drawn at 391 × 500 and scaled down by its container on the page. */
export const bracketShapes = {
	orange: {
		container: [391.0, 500.0],
		perspective: 38088.0,
		objectCentre: [461.0645, 243.5492],
		frameCentre: [127.0645, 118.5492],
		pivot: [-215.969, 49.877],
		lines: [
			[-332.69, 47.522, 26.048, 267.19],
			[-339.299, 62.523, -26.841, 237.065]
		],
		stops: [
			[254, 76, 1],
			[249, 178, 0],
			[255, 255, 255]
		],
		shade: [
			[0.58, 0.45, 0.4],
			[0.88, 0.75, 0.7]
		],
		image: [-1.417, 22.75, 331.667, 357.083]
	},
	blue: {
		container: [375.0, 689.0],
		perspective: 1100.0,
		objectCentre: [125.231, 364.1673],
		frameCentre: [125.231, 117.1673],
		pivot: [213.789, -50.058],
		lines: [
			[330.102, -51.678, -153.519, 267.19],
			[336.633, -62.137, 153.591, 237.065]
		],
		stops: [
			[15, 14, 94],
			[2, 116, 247],
			[255, 255, 255]
		],
		shade: [
			[0.45, 0.45, 0.58],
			[0.75, 0.75, 0.88]
		],
		image: [40.75, 39.167, 341.25, 339.167]
	}
} satisfies Record<string, BracketShape>;

/** Rotate X, then Y, as Figma composes them: Rx · Ry, written column by column. */
function poseMatrix({ rotateX, rotateY }: Pose) {
	const x = (rotateX * Math.PI) / 180;
	const y = (rotateY * Math.PI) / 180;
	const [cx, sx, cy, sy] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y)];
	return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy] as const;
}

/** Where a point of the object lands in the container, before perspective. */
function place(shape: BracketShape, pose: Pose, point: Vec2, z = 0): Vec3 {
	const m = poseMatrix(pose);
	const [u, v] = [point[0] - shape.frameCentre[0], point[1] - shape.frameCentre[1]];
	return [
		shape.objectCentre[0] + m[0] * u + m[3] * v + m[6] * z,
		shape.objectCentre[1] + m[1] * u + m[4] * v + m[7] * z,
		m[2] * u + m[5] * v + m[8] * z
	];
}

/** Projects a container point through the perspective onto the container's plane. */
function project(shape: BracketShape, [x, y, z]: Vec3): Vec2 {
	const [eyeX, eyeY] = [shape.container[0] / 2, shape.container[1] / 2];
	const scale = shape.perspective / (shape.perspective - z);
	return [eyeX + (x - eyeX) * scale, eyeY + (y - eyeY) * scale];
}

/** Where the middle of the chevron appears in its container at the given pose. */
export function chevronCentre(shape: BracketShape, pose: Pose) {
	return project(shape, place(shape, pose, shape.pivot));
}

/** The box, in container units, that holds the chevron at every pose in the given ranges. */
function sweptRegion(shape: BracketShape, rotateX: Vec2, rotateY: Vec2) {
	const corners = shape.lines.flatMap(([x, y, angle, length]) => {
		const radians = (angle * Math.PI) / 180;
		const end = [x + Math.cos(radians) * length, y - Math.sin(radians) * length];
		const [left, right] = [Math.min(x, end[0]!) - halfStroke, Math.max(x, end[0]!) + halfStroke];
		const [top, bottom] = [Math.min(y, end[1]!) - halfStroke, Math.max(y, end[1]!) + halfStroke];
		return [
			[left, top],
			[right, top],
			[left, bottom],
			[right, bottom]
		] as const;
	});
	const steps = (from: number, to: number, step: number) => {
		const count = Math.max(1, Math.ceil(Math.abs(to - from) / step));
		return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
	};
	let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
	for (const x of steps(rotateX[0], rotateX[1], 5)) {
		for (const y of steps(rotateY[0], rotateY[1], 5)) {
			for (const corner of corners) {
				for (const z of [-depth, depth]) {
					const [px, py] = project(shape, place(shape, { rotateX: x, rotateY: y }, corner, z));
					[minX, minY, maxX, maxY] = [
						Math.min(minX, px),
						Math.min(minY, py),
						Math.max(maxX, px),
						Math.max(maxY, py)
					];
				}
			}
		}
	}
	const margin = 4;
	return [
		minX - margin,
		minY - margin,
		maxX - minX + 2 * margin,
		maxY - minY + 2 * margin
	] as const;
}

const vertexSource = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 regionOrigin;
uniform vec2 regionSize;
uniform vec2 canvasSize;
uniform vec3 eye;
uniform vec3 objectCentre;
uniform mat3 pose;
uniform vec2 frameCentre;
uniform vec4 lines[2];
uniform vec2 lengths;
uniform vec3 stops[3];
uniform vec3 shadeBack;
uniform vec3 shadeFront;
out vec4 colour;

const float halfStroke = ${halfStroke};
const float depth = ${depth.toFixed(1)};
const int slices = 55;

vec3 gradient(float t, vec3 shade) {
	vec3 c = t < 0.681 ? mix(stops[0], stops[1], t / 0.681) : mix(stops[1], stops[2], (t - 0.681) / 0.319);
	return c * shade;
}

float hash(vec2 p) {
	p = fract(p * vec2(443.897, 441.423));
	p += dot(p, p.yx + 19.19);
	return fract((p.x + p.y) * p.x);
}

// Gaussian value noise, so the front face keeps the fine grain of the Figma texture.
float grain(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float g[4];
	for (int k = 0; k < 4; k++) {
		vec2 c = i + vec2(k & 1, k >> 1);
		g[k] = sqrt(-2.0 * log(max(hash(c), 1e-4))) * cos(6.2831853 * hash(c + 17.3));
	}
	return mix(mix(g[0], g[1], f.x), mix(g[2], g[3], f.x), f.y) * 1.5;
}

float segmentGap(vec2 a0, vec2 a1, vec2 b0, vec2 b1) {
	vec2 r = a1 - a0, s = b1 - b0, q = b0 - a0;
	float cross = r.x * s.y - r.y * s.x;
	if (abs(cross) > 1e-6) {
		float t = (q.x * s.y - q.y * s.x) / cross, u = (q.x * r.y - q.y * r.x) / cross;
		if (t >= 0.0 && t <= 1.0 && u >= 0.0 && u <= 1.0) return 0.0;
	}
	float best = 1e9;
	vec2 ends[4] = vec2[4](a0, a1, b0, b1);
	for (int k = 0; k < 4; k++) {
		vec2 p = ends[k], o0 = k < 2 ? b0 : a0, o1 = k < 2 ? b1 : a1;
		vec2 d = o1 - o0;
		float h = clamp(dot(p - o0, d) / max(dot(d, d), 1e-6), 0.0, 1.0);
		best = min(best, length(p - o0 - d * h));
	}
	return best;
}

void main() {
	vec2 screen = regionOrigin + vec2(gl_FragCoord.x, canvasSize.y - gl_FragCoord.y) / canvasSize * regionSize;
	vec3 ray = vec3(screen, 0.0) - eye;
	vec3 normal = pose[2];
	float along = dot(ray, normal);
	// Side-on, the slices are lines along the ray and cover nothing.
	if (abs(along) < 1e-3) { colour = vec4(0.0); return; }
	float base = dot(objectCentre - eye, normal);
	vec2 back = (transpose(pose) * (eye + ray * ((base - depth) / along) - objectCentre)).xy + frameCentre;
	vec2 front = (transpose(pose) * (eye + ray * ((base + depth) / along) - objectCentre)).xy + frameCentre;
	// Turned past side-on, the back face is the one nearest the eye.
	bool flipped = along > 0.0;
	vec2 nearest = flipped ? back : front;
	float footprint = max(sqrt(length(vec2(dFdx(nearest.x), dFdy(nearest.x))) * length(vec2(dFdx(nearest.y), dFdy(nearest.y)))), 1e-4);

	bool near[2];
	bool any = false;
	for (int i = 0; i < 2; i++) {
		vec2 start = lines[i].xy, end = start + lines[i].zw * lengths[i];
		near[i] = segmentGap(back, front, start, end) < halfStroke + 2.0 * footprint;
		any = any || near[i];
	}
	if (!any) { colour = vec4(0.0); return; }

	float dark = clamp(0.07 + 0.034 * grain(nearest / 0.55), 0.0, 1.0);
	vec3 sum = vec3(0.0);
	float alpha = 0.0;
	// Step from the face nearest the eye to the far one. The slices next to the near face are
	// the lighter ones, whichever face that is.
	for (int step = 0; step < slices; step++) {
		int k = flipped ? step : slices - 1 - step;
		vec2 p = mix(back, front, float(k) / float(slices - 1));
		vec3 shade = (step == 0 || step == slices - 1) ? vec3(1.0)
			: mix(shadeFront, shadeBack, float(step - 1) / float(slices - 3));
		for (int i = 1; i >= 0; i--) {
			if (!near[i]) continue;
			vec2 q = p - lines[i].xy;
			float t = clamp(dot(q, lines[i].zw), 0.0, lengths[i]);
			float cover = clamp(0.5 - (length(q - lines[i].zw * t) - halfStroke) / footprint, 0.0, 1.0);
			if (cover <= 0.0) continue;
			vec3 c = gradient(t / lengths[i], shade);
			if (step == 0) c *= 1.0 - dark;
			sum += (1.0 - alpha) * cover * c;
			alpha += (1.0 - alpha) * cover;
		}
		if (alpha > 0.998) break;
	}
	colour = vec4(sum, alpha);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

// Renderers that run WebGL on the CPU: Chrome's SwiftShader, Mesa's llvmpipe and softpipe, and
// Windows' Basic Render Driver.
const softwareRenderer = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function rendersInSoftware(gl: WebGL2RenderingContext) {
	// Firefox names the real renderer here. Chrome and Safari only name it through the extension.
	let renderer = String(gl.getParameter(gl.RENDERER));
	if (/^webkit webgl$/i.test(renderer)) {
		const info = gl.getExtension('WEBGL_debug_renderer_info');
		if (info) renderer = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
	}
	return softwareRenderer.test(renderer);
}

/**
 * Draws a chevron into the canvas, which must sit in a box the size of the chevron's container.
 * The canvas only covers the area the chevron can reach at the poses in `sweep`. Returns undefined
 * when WebGL 2 is not available or only in software, so the static image can stay.
 */
export function createLiveBracket(
	canvas: HTMLCanvasElement,
	shape: BracketShape,
	sweep: { rotateX: Vec2; rotateY: Vec2 },
	/** Called when the canvas changes size, so the chevron can be drawn again at the new size. */
	onResize?: () => void
) {
	// Without a GPU the browser runs the shader on the CPU, which costs most of every frame; the
	// static image looks the same at rest, so it stays instead.
	const gl = canvas.getContext('webgl2', {
		premultipliedAlpha: true,
		antialias: false,
		failIfMajorPerformanceCaveat: true
	});
	if (!gl) return undefined;
	if (rendersInSoftware(gl)) {
		gl.getExtension('WEBGL_lose_context')?.loseContext();
		return undefined;
	}
	const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
	const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
	const program = gl.createProgram();
	if (!vertex || !fragment || !program) return undefined;
	gl.attachShader(program, vertex);
	gl.attachShader(program, fragment);
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
	gl.useProgram(program);

	const buffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const corner = gl.getAttribLocation(program, 'corner');
	gl.enableVertexAttribArray(corner);
	gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

	const at = (name: string) => gl.getUniformLocation(program, name);
	const [rx, ry, rw, rh] = sweptRegion(shape, sweep.rotateX, sweep.rotateY);
	gl.uniform2f(at('regionOrigin'), rx, ry);
	gl.uniform2f(at('regionSize'), rw, rh);
	gl.uniform3f(at('eye'), shape.container[0] / 2, shape.container[1] / 2, shape.perspective);
	gl.uniform3f(at('objectCentre'), ...shape.objectCentre, 0);
	gl.uniform2f(at('frameCentre'), ...shape.frameCentre);
	gl.uniform4fv(
		at('lines'),
		shape.lines.flatMap(([x, y, angle]) => {
			const radians = (angle * Math.PI) / 180;
			return [x, y, Math.cos(radians), -Math.sin(radians)];
		})
	);
	gl.uniform2f(at('lengths'), shape.lines[0]?.[3] ?? 0, shape.lines[1]?.[3] ?? 0);
	gl.uniform3fv(
		at('stops'),
		shape.stops.flatMap((stop) => stop.map((value) => value / 255))
	);
	gl.uniform3f(at('shadeBack'), ...shape.shade[0]);
	gl.uniform3f(at('shadeFront'), ...shape.shade[1]);
	const poseUniform = at('pose');
	const canvasSize = at('canvasSize');

	// The region is placed in the container box, in percentages of its size.
	const [width, height] = shape.container;
	Object.assign(canvas.style, {
		left: `${(rx / width) * 100}%`,
		top: `${(ry / height) * 100}%`,
		width: `${(rw / width) * 100}%`,
		height: `${(rh / height) * 100}%`
	});

	// The shader runs a loop for every pixel, so cap the resolution: past 1.5 device pixels per CSS
	// pixel the soft gradient looks the same, and a 2x screen draws 44% fewer pixels.
	let pixelWidth = 0;
	let pixelHeight = 0;
	const measure = (cssWidth: number, cssHeight: number) => {
		const scale = Math.min(window.devicePixelRatio || 1, 1.5);
		pixelWidth = Math.max(1, Math.round(cssWidth * scale));
		pixelHeight = Math.max(1, Math.round(cssHeight * scale));
	};
	// Measured when the layout changes rather than on every draw, which would force a layout each
	// frame. The content box ignores the container's rotation, unlike the bounding box.
	const sizes = new ResizeObserver(([entry]) => {
		if (!entry) return;
		measure(entry.contentRect.width, entry.contentRect.height);
		onResize?.();
	});
	sizes.observe(canvas);

	return {
		draw(pose: Pose) {
			if (!pixelWidth) measure(canvas.offsetWidth, canvas.offsetHeight);
			if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
				canvas.width = pixelWidth;
				canvas.height = pixelHeight;
			}
			gl.viewport(0, 0, pixelWidth, pixelHeight);
			gl.uniform2f(canvasSize, pixelWidth, pixelHeight);
			gl.uniformMatrix3fv(poseUniform, false, poseMatrix(pose));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		destroy() {
			sizes.disconnect();
			gl.getExtension('WEBGL_lose_context')?.loseContext();
			canvas.removeAttribute('style');
		}
	};
}
