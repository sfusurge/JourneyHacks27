// Live versions of the 3D Apply brackets, drawn with WebGL so they can tilt in 3D.
//
// Each bracket is Figma's "3D chevron · front + back · 40 depth" object: two round-capped strokes
// repeated on 55 parallel slices from 20 units behind to 20 units in front, tilted 12° on X and
// seen through its container's perspective. The fragment shader casts a ray through each pixel
// and blends the slices front to back, the same model used to render the static images. At
// Figma's pose (X rotation 12°, Y rotation -30°) it draws exactly what those images show.
//
// All sizes are Figma units inside each bracket's 3D container.

type Vec2 = readonly [number, number];
type Vec3 = readonly [number, number, number];

export type BracketShape = {
	container: Vec2;
	perspective: number;
	/** Centre of the chevron, which it tilts around, in the object's own coordinates. */
	pivot: Vec2;
	/** Where that centre sits in the container in Figma's pose (X 12°, Y -30°). */
	placed: Vec3;
	/** Each stroke: start x, start y, angle (degrees, counterclockwise), length. */
	lines: readonly (readonly [number, number, number, number])[];
	/** Gradient along each stroke, at 0, 0.681 and 1. */
	stops: readonly Vec3[];
	/** How dark the slices between the two faces are, from the back to the front. */
	shade: readonly [Vec3, Vec3];
	/** The static image's box: x, y, width, height. */
	image: readonly [number, number, number, number];
	/** The box the bracket stays inside at every X tilt from -30° to 30°. */
	region: readonly [number, number, number, number];
};

/** The desktop brackets, and the phone ones turned to the angle of Figma's iPhone frame. */
export const bracketShapes = {
	orange: {
		container: [391.0, 500.0],
		perspective: 38088.0,
		pivot: [-215.969, 49.877],
		placed: [163.989, 212.038, -182.046],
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
		image: [-1.417, 22.75, 331.667, 357.083],
		region: [-3.4, 15.7, 335.8, 386.0]
	},
	blue: {
		container: [375.0, 689.0],
		perspective: 1100.0,
		pivot: [213.789, -50.058],
		placed: [201.924, 191.39, 8.543],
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
		image: [40.75, 39.167, 341.25, 339.167],
		region: [33.0, -7.0, 351.8, 394.3]
	},
	orangePhone: {
		container: [391.0, 500.0],
		perspective: 38088.0,
		pivot: [-176.384, 78.81],
		placed: [198.27, 236.223, -156.671],
		lines: [
			[-292.782, -38.038, -21.652, 267.19],
			[-308.325, -32.831, -74.541, 237.065]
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
		image: [24.978, 74.657, 347.333, 342.667],
		region: [22.9, 43.7, 351.1, 376.4]
	},
	bluePhone: {
		container: [375.0, 689.0],
		perspective: 1100.0,
		pivot: [174.487, -79.762],
		placed: [167.888, 166.421, -16.854],
		lines: [
			[292.523, 35.571, -201.719, 267.19],
			[304.673, 33.468, 105.391, 237.065]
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
		image: [9.154, -14.782, 344.0, 341.333],
		region: [5.4, -20.5, 353.6, 379.9]
	}
} satisfies Record<string, BracketShape>;

const vertexSource = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 regionOrigin;
uniform vec2 regionSize;
uniform vec2 canvasSize;
uniform vec3 eye;
uniform vec3 placed;
uniform mat3 pose;
uniform vec2 pivot;
uniform vec4 lines[2];
uniform vec2 lengths;
uniform vec3 stops[3];
uniform vec3 shadeBack;
uniform vec3 shadeFront;
out vec4 colour;

const float halfStroke = 115.09526824951172 / 2.0;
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
	float base = dot(placed - eye, normal);
	vec2 back = (transpose(pose) * (eye + ray * ((base - 20.0) / along) - placed)).xy + pivot;
	vec2 front = (transpose(pose) * (eye + ray * ((base + 20.0) / along) - placed)).xy + pivot;
	float footprint = max(sqrt(length(vec2(dFdx(front.x), dFdy(front.x))) * length(vec2(dFdx(front.y), dFdy(front.y)))), 1e-4);

	bool near[2];
	bool any = false;
	for (int i = 0; i < 2; i++) {
		vec2 start = lines[i].xy, end = start + lines[i].zw * lengths[i];
		near[i] = segmentGap(back, front, start, end) < halfStroke + 2.0 * footprint;
		any = any || near[i];
	}
	if (!any) { colour = vec4(0.0); return; }

	float dark = clamp(0.07 + 0.034 * grain(front / 0.55), 0.0, 1.0);
	vec3 sum = vec3(0.0);
	float alpha = 0.0;
	for (int k = slices - 1; k >= 0; k--) {
		vec2 p = mix(back, front, float(k) / float(slices - 1));
		vec3 shade = (k == 0 || k == slices - 1) ? vec3(1.0)
			: mix(shadeBack, shadeFront, float(k - 1) / float(slices - 3));
		for (int i = 1; i >= 0; i--) {
			if (!near[i]) continue;
			vec2 q = p - lines[i].xy;
			float t = clamp(dot(q, lines[i].zw), 0.0, lengths[i]);
			float cover = clamp(0.5 - (length(q - lines[i].zw * t) - halfStroke) / footprint, 0.0, 1.0);
			if (cover <= 0.0) continue;
			vec3 c = gradient(t / lengths[i], shade);
			if (k == slices - 1) c *= 1.0 - dark;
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

/** Rotate X by the given angle and Y by Figma's -30°, as Figma composes them, in column order. */
function poseMatrix(rotateX: number) {
	const x = (rotateX * Math.PI) / 180;
	const y = (-30 * Math.PI) / 180;
	const [cx, sx, cy, sy] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y)];
	// Rx · Ry, written column by column.
	return new Float32Array([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
}

/**
 * Draws a bracket into the canvas. The canvas is placed over the static image, so the image can
 * stay as the fallback. Returns undefined when WebGL 2 is not available.
 */
export function createLiveBracket(canvas: HTMLCanvasElement, shape: BracketShape) {
	const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
	if (!gl) return undefined;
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
	const [rx, ry, rw, rh] = shape.region;
	const [ix, iy, iw, ih] = shape.image;
	gl.uniform2f(at('regionOrigin'), rx, ry);
	gl.uniform2f(at('regionSize'), rw, rh);
	gl.uniform3f(at('eye'), shape.container[0] / 2, shape.container[1] / 2, shape.perspective);
	gl.uniform3f(at('placed'), ...shape.placed);
	gl.uniform2f(at('pivot'), ...shape.pivot);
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
	const pose = at('pose');
	const canvasSize = at('canvasSize');

	// The region is placed relative to the static image, in percentages of its size.
	Object.assign(canvas.style, {
		left: `${((rx - ix) / iw) * 100}%`,
		top: `${((ry - iy) / ih) * 100}%`,
		width: `${(rw / iw) * 100}%`,
		height: `${(rh / ih) * 100}%`
	});

	return {
		draw(rotateX: number) {
			const box = canvas.getBoundingClientRect();
			const scale = Math.min(window.devicePixelRatio || 1, 2);
			const width = Math.max(1, Math.round(box.width * scale));
			const height = Math.max(1, Math.round(box.height * scale));
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
			}
			gl.viewport(0, 0, width, height);
			gl.uniform2f(canvasSize, width, height);
			gl.uniformMatrix3fv(pose, false, poseMatrix(rotateX));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		destroy() {
			gl.getExtension('WEBGL_lose_context')?.loseContext();
			canvas.removeAttribute('style');
		}
	};
}
