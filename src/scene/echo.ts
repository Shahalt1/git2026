import { defineShader, transformColor, wgsl } from 'shaders/std'

export const Echo = defineShader({
  name: 'Echo',
  animatedTime: { speed: 'speed' },
  props: {
    base: { default: '#121212', transform: transformColor },
    low: { default: '#3a1fd1', transform: transformColor },
    mid: { default: '#4f7bff', transform: transformColor },
    high: { default: '#a6e84d', transform: transformColor },
    reach: { default: 0.42 },
    density: { default: 4 },
    spread: { default: 1.8 },
    warp: { default: 0.5 },
    twist: { default: 0 },
    chroma: { default: 0.035 },
    speed: { default: 1 },
  },
  paint: wgsl`
    let turn = 6.2831853;
    let c = uv - vec2f(0.5, 0.5);
    let angle = atan2(c.y, c.x);
    let wobble = 1.0 + warp * (0.05 * sin(angle * 2.0 + time * 0.5) + 0.03 * sin(angle * 5.0 - time * 0.35));
    let radius = max(length(vec2f(c.x / spread, c.y)) * wobble, 0.0001);
    let phase = log(radius) * density - time * 0.16 + twist * angle / turn;

    let r = 0.5 + 0.5 * cos((phase - chroma) * turn);
    let g = 0.5 + 0.5 * cos(phase * turn);
    let b = 0.5 + 0.5 * cos((phase + chroma) * turn);

    let red = mix(mix(low.rgb, mid.rgb, smoothstep(0.2, 0.6, r)), high.rgb, smoothstep(0.62, 0.96, r));
    let green = mix(mix(low.rgb, mid.rgb, smoothstep(0.2, 0.6, g)), high.rgb, smoothstep(0.62, 0.96, g));
    let blue = mix(mix(low.rgb, mid.rgb, smoothstep(0.2, 0.6, b)), high.rgb, smoothstep(0.62, 0.96, b));
    let band = vec3f(red.r, green.g, blue.b);
    let lit = vec3f(smoothstep(0.06, 0.5, r), smoothstep(0.06, 0.5, g), smoothstep(0.06, 0.5, b));

    let height = abs(c.y) * 2.0;
    let edge = smoothstep(1.0 - reach, 1.0 - reach * 0.3, height);
    let cone = 1.0 - smoothstep(0.45, 1.0, abs(c.x) * 2.0 / (0.2 + height * 1.1));

    return vec4f(mix(base.rgb, band, lit * edge * cone), 1.0);
  `,
})
