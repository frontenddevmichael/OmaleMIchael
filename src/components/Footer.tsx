import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { resume } from '../data/content'
import { useScrub } from '../lib/hooks'
import { scrollToTop } from '../lib/scroll'
import { LetterReveal } from './LetterReveal'
import { GitHubIcon, LinkedInIcon } from './icons'

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}

function GmailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
    </svg>
  )
}

function SketchPath({ d }: { d: string }) {
  return <path d={d} pathLength={1} />
}

const phoneDigits = resume.phone.replace(/\D/g, '')
const phoneIntl = `234${phoneDigits.replace(/^0/, '')}`
const whatsappHref = `https://wa.me/${phoneIntl}`

/* Hand-drawn desk: seeded wobble so every load gives the same sketch. */
function buildDeskPaths(): string[] {
  const paths: string[] = []
  let seed = 11

  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const jitter = (amount: number) => (random() - 0.5) * amount
  const n1 = (value: number) => value.toFixed(1)

  const line = (a: number, b: number, c: number, d: number, wobble = 1.4) => {
    const x = c - a
    const y = d - b
    const length = Math.hypot(x, y) || 1
    const ux = x / length
    const uy = y / length
    const edge = length > 30 ? 1.4 : 0.5
    return `M${n1(a - ux * edge + jitter(0.9))} ${n1(b - uy * edge + jitter(0.9))} Q${n1((a + c) / 2 + jitter(wobble) - uy * jitter(2))} ${n1((b + d) / 2 + jitter(wobble) + ux * jitter(2))} ${n1(c + ux * edge + jitter(0.9))} ${n1(d + uy * edge + jitter(0.9))}`
  }

  const polygon = (points: Array<[number, number]>, close = true) =>
    points
      .map((point, index) => {
        const next = points[(index + 1) % points.length]!
        return index < points.length - 1 || close
          ? line(point[0], point[1], next[0], next[1])
          : ''
      })
      .join('')

  const rectangle = (x: number, y: number, w: number, h: number) =>
    polygon([
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ])

  const curve = (points: Array<[number, number]>, close = true) => {
    const count = points.length
    const at = (index: number) => points[(index + count) % count]!
    let d = `M${n1(points[0]![0])} ${n1(points[0]![1])}`

    for (let i = 0; i < (close ? count : count - 1); i += 1) {
      const a = close || i > 0 ? at(i - 1) : points[0]!
      const b = at(i)
      const c = at(i + 1)
      const e = close || i + 2 < count ? at(i + 2) : c
      d += ` C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`
    }

    return d + (close ? 'Z' : '')
  }

  const ellipse = (cx: number, cy: number, rx: number, ry: number, points = 10) =>
    curve(
      Array.from({ length: points }, (_, index) => {
        const angle = (index / points) * 6.283 + 0.3
        return [
          cx + Math.cos(angle) * rx + jitter(0.7),
          cy + Math.sin(angle) * ry + jitter(0.5),
        ] as [number, number]
      }),
    )

  const hatch = (x: number, y: number, w: number, h: number, gap = 4, slope = 0.7) => {
    let d = ''
    for (let k = -Math.ceil((h * slope) / gap); k * gap < w; k += 1) {
      let sx = x + k * gap
      let sy = y + h
      let ex = sx + h * slope
      let ey = y
      if (sx < x) {
        sy -= (x - sx) / slope
        sx = x
      }
      if (ex > x + w) {
        ey += (ex - x - w) / slope
        ex = x + w
      }
      if (sy - ey < 2) continue
      d += line(sx, sy, ex, ey, 0.6)
    }
    return d
  }

  const star = (x: number, y: number, r: number) =>
    polygon([
      [x, y - r],
      [x + r * 0.28, y - r * 0.28],
      [x + r, y],
      [x + r * 0.28, y + r * 0.28],
      [x, y + r],
      [x - r * 0.28, y + r * 0.28],
      [x - r, y],
      [x - r * 0.28, y - r * 0.28],
    ])

  const leaf = (x: number, y: number, angle: number, length: number, width: number) => {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const point = (u: number, v: number): [number, number] => [
      x + cos * u - sin * v,
      y + sin * u + cos * v,
    ]
    const tip = point(length * 0.85, 0)
    return (
      curve([point(0, 0), point(length * 0.45, -width), point(length, 0), point(length * 0.45, width)]) +
      line(x, y, tip[0], tip[1], 0.5)
    )
  }

  const pencil = (bx: number, by: number, tx: number, ty: number) => {
    const dx = tx - bx
    const dy = ty - by
    const length = Math.hypot(dx, dy)
    const nx = (-dy / length) * 1.8
    const ny = (dx / length) * 1.8
    const ux = dx / length
    const uy = dy / length
    const ex = tx - ux * 6
    const ey = ty - uy * 6
    return (
      line(bx + nx, by + ny, ex + nx, ey + ny, 0.4) +
      line(bx - nx, by - ny, ex - nx, ey - ny, 0.4) +
      polygon([
        [ex + nx, ey + ny],
        [ex - nx, ey - ny],
        [tx, ty],
      ])
    )
  }

  const add = (...segments: string[]) => {
    for (const segment of segments) {
      if (segment) paths.push(segment)
    }
  }

  // desk surface
  add(line(60, 219, 740, 219.2, 1.2), line(84, 218.2, 700, 218.6, 1))

  // books
  add(
    rectangle(96, 201, 90, 18),
    rectangle(104, 185, 76, 16),
    polygon([
      [100, 185],
      [172, 183.5],
      [171, 170],
      [101, 172],
    ]),
    line(108, 201, 108, 219),
    line(114, 201, 114, 219),
    line(120, 207, 138, 207.4),
    line(120, 212, 132, 212),
    line(112, 185, 112, 201),
    line(160, 185, 160, 201),
    line(122, 177, 150, 176),
    hatch(168, 201, 18, 18, 4),
    hatch(158, 185, 22, 16, 4),
  )

  // lamp
  add(
    curve(
      [
        [222, 211],
        [217, 182],
        [231, 152],
        [252, 130],
      ],
      false,
    ),
    ellipse(222, 213, 20, 3.5),
    ellipse(252, 130, 3.4, 3.4, 8),
    curve(
      [
        [252, 130],
        [262, 114],
        [270, 100],
        [281, 91],
      ],
      false,
    ),
    curve(
      [
        [268, 114],
        [270, 98],
        [286, 84],
        [304, 90],
        [316, 112],
      ],
      false,
    ),
    ellipse(292, 113, 24, 4.6, 12),
    line(278, 124, 273, 142, 0.8),
    line(292, 125, 291, 146, 0.8),
    line(306, 123, 310, 141, 0.8),
  )

  // monitor
  add(
    rectangle(330, 34, 200, 106),
    rectangle(330, 34, 200, 106),
    rectangle(339, 42, 182, 89),
    line(339, 50, 521, 50),
    ellipse(347, 46, 1.1, 1.1, 6),
    ellipse(354, 46, 1.1, 1.1, 6),
    ellipse(361, 46, 1.1, 1.1, 6),
    line(375, 50, 375, 131),
    line(346, 60, 366, 60),
    line(346, 68, 362, 68),
    line(346, 76, 368, 76),
    line(346, 84, 360, 84),
    line(386, 60, 450, 60),
    line(386, 61.4, 448, 61.6),
    line(386, 68, 478, 68, 0.8),
    line(386, 74, 460, 74, 0.8),
    rectangle(386, 86, 56, 36),
    rectangle(462, 86, 54, 36),
    line(444, 104, 460, 104),
    polygon(
      [
        [455, 100],
        [460, 104],
        [455, 108],
      ],
      false,
    ),
    line(393, 94, 425, 94),
    line(393, 100, 415, 100),
    rectangle(393, 108, 22, 8),
    ellipse(478, 98, 5, 5, 8),
    line(488, 96, 508, 96),
    line(488, 101, 502, 101),
    polygon(
      [
        [496, 108],
        [496, 121],
        [499.5, 118],
        [502, 123],
        [504, 122],
        [501.5, 117],
        [506, 116.5],
      ],
      false,
    ),
    line(502, 43, 520, 61, 0.5),
    line(488, 43, 520, 75, 0.5),
    line(418, 140, 414, 188),
    line(442, 140, 446, 188),
    polygon([
      [380, 188],
      [480, 188],
      [484, 197],
      [376, 197],
    ]),
  )

  // keyboard + mouse
  add(
    rectangle(366, 204, 128, 13),
    line(372, 208.6, 488, 208.6, 0.6),
    line(372, 212.8, 488, 212.8, 0.6),
    ...Array.from({ length: 8 }, (_, k) =>
      line(384 + k * 14, 205.4, 384 + k * 14 + jitter(1), 208.2, 0.3),
    ),
    ...Array.from({ length: 7 }, (_, k) =>
      line(390 + k * 14, 209.2, 390 + k * 14 + jitter(1), 212.2, 0.3),
    ),
    ellipse(512, 212, 7, 4.5, 8),
  )

  // sparkles
  add(star(410, 18, 8), star(582, 40, 6), star(632, 22, 4), star(300, 48, 4))

  // mug + steam
  add(
    polygon([
      [566, 192],
      [596, 192],
      [594, 219],
      [568, 219],
    ]),
    ellipse(581, 192, 15, 3, 10),
    curve(
      [
        [596, 198],
        [610, 197],
        [612, 212],
        [595, 212],
      ],
      false,
    ),
    curve(
      [
        [574, 184],
        [570, 176],
        [578, 170],
        [574, 160],
      ],
      false,
    ),
    curve(
      [
        [586, 184],
        [582, 176],
        [590, 170],
        [586, 158],
      ],
      false,
    ),
    hatch(585, 195, 9, 23, 3.5),
  )

  // plant
  add(
    polygon([
      [628, 196],
      [666, 196],
      [660, 219],
      [634, 219],
    ]),
    line(625, 196, 669, 196.2),
    line(626, 200.5, 668, 200.5, 0.6),
    hatch(648, 198, 15, 20, 3.5),
    curve(
      [
        [647, 196],
        [646, 176],
        [650, 150],
        [646, 126],
      ],
      false,
    ),
    leaf(647, 172, -2.5, 34, 9),
    leaf(648, 156, -0.6, 36, 9),
    leaf(647, 142, -2.1, 32, 8),
    leaf(646, 130, -1, 30, 8),
    leaf(646, 122, -1.6, 22, 6),
  )

  // pencil cup
  add(
    polygon([
      [690, 190],
      [716, 190],
      [714, 219],
      [692, 219],
    ]),
    line(688, 190, 718, 190),
    pencil(698, 190, 692, 158),
    pencil(704, 190, 706, 153),
    pencil(711, 190, 718, 161),
    hatch(703, 192, 10, 26, 3.5),
  )

  return paths
}

const DESK_PATHS = buildDeskPaths()

const VERTEX_SHADER = `
attribute vec2 a;
varying vec2 vUv;
void main(){
  vUv = vec2(a.x * .5 + .5, .5 - a.y * .5);
  gl_Position = vec4(a, 0., 1.);
}`

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uS, uH;
uniform vec2 uRes, uTx;
uniform float uT, uR, uD, uSea;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vn(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p){
  return vn(p) * .55 + vn(p * 2.1 + 7.) * .3 + vn(p * 4.3 + 3.) * .15;
}

void main(){
  vec2 css = vUv * uRes / uD;
  float dp = css.y, W = uRes.x / uD;
  float dn = clamp(dp / 700., 0., 1.);
  float z = 1. / (.1 + dp / 260.);
  vec2 q = vec2((css.x - W * .5) / 260. * z, z * 3.2);
  float a0 = fbm(q + vec2(0., uT * .18));
  vec2 an = vec2(fbm(q + vec2(.05, uT * .18)) - a0, fbm(q + vec2(0., uT * .18 + .05)) - a0) * 14.;
  float hx = texture2D(uH, vUv + vec2(uTx.x, 0.)).r - texture2D(uH, vUv - vec2(uTx.x, 0.)).r;
  float hy = texture2D(uH, vUv + vec2(0., uTx.y)).r - texture2D(uH, vUv - vec2(0., uTx.y)).r;
  vec2 rn = vec2(hx, hy) * 5.;
  vec2 off = vec2(an.y * .9, an.y * .25 + an.x * .1) * .0032 * (.35 + dn * 1.6) + rn * .014;
  vec2 su = vec2(vUv.x, 1. - vUv.y) + off;
  float bl = .0005 + dn * .0035;
  float m = texture2D(uS, su).a * .3 + (texture2D(uS, su + vec2(bl, 0.)).a + texture2D(uS, su - vec2(bl, 0.)).a) * .2 + (texture2D(uS, su + vec2(bl * 2., 0.)).a + texture2D(uS, su - vec2(bl * 2., 0.)).a) * .15;
  float ca = .0004 + dn * .0008;
  vec3 r = vec3(mix(m, texture2D(uS, su + vec2(ca, 0.)).a, .4), m, mix(m, texture2D(uS, su - vec2(ca, 0.)).a, .4));
  float fres = pow(1. - smoothstep(0., 300., dp), 1.4);
  float brk = smoothstep(.2, .64, fbm(vec2(q.x * 2., q.y * 1.6 + uT * .2) + 3.));
  r *= fres * mix(1., brk, .3 + .6 * dn) * uR;
  vec3 col = mix(vec3(.083, .092, .105), vec3(.035, .039, .045), smoothstep(0., 1., dn * 1.6));
  col += vec3(.80, .80, .77) * exp(-(dp + an.y * 60.) / 16.) * .16;
  col += vec3(.7) * fbm(vec2(css.x / 300. + uT * .02, dp / 60.)) * exp(-dp / 80.) * .07;
  col += r * vec3(.96, .96, .94) * 1.25;
  col += vec3(.8, .85, .9) * max(0., -rn.x * .8 - rn.y * .6) * .5 * (1. - dn * .6);
  col -= vec3(.03) * max(0., rn.x * .8 + rn.y * .6);
  vec2 gq = vec2((css.x - W * .5) / 45. * z * .4, z * 16. + uT * .4);
  float gl1 = smoothstep(.6, .78, fbm(gq)) * smoothstep(.42, .68, fbm(gq * 2.7 + 9.));
  float lx = (css.x / W - .5) * 1.8;
  col += vec3(1., .98, .92) * gl1 * (.45 + abs(an.y) * 3. + length(rn) * 4.) * exp(-lx * lx) * exp(-dp / 110.) * 1.1 * uR;
  float mk = 1. - smoothstep(uSea * .5, uSea, dp);
  col *= mk;
  col += (hash(css * 1.7 + uT) - .5) * .018 * mk;
  gl_FragColor = vec4(col, 1.);
}`

export function Footer() {
  const footerRef = useRef<HTMLElement>(null)
  const waterRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const socialRef = useScrub<HTMLDivElement>(0.96, 0.44)
  const [lit, setLit] = useState(false)

  const toTop = () => {
    scrollToTop()
  }

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return

    if (!('IntersectionObserver' in window)) {
      setLit(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLit(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const footer = footerRef.current
    const water = waterRef.current
    const canvas = canvasRef.current
    if (!footer || !water || !canvas) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
    if (!gl) {
      canvas.style.display = 'none'
      return
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return shader
    }

    const vertex = compile(gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    const program = gl.createProgram()
    if (!vertex || !fragment || !program) {
      canvas.style.display = 'none'
      return
    }

    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    gl.useProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = 'none'
      return
    }

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    )
    const attribute = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(attribute)
    gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const uS = uniform('uS')
    const uH = uniform('uH')
    const uRes = uniform('uRes')
    const uTx = uniform('uTx')
    const uT = uniform('uT')
    const uR = uniform('uR')
    const uD = uniform('uD')
    const uSea = uniform('uSea')

    const texture = (unit: number) => {
      const tex = gl.createTexture()
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return tex
    }

    texture(0)
    texture(1)
    gl.uniform1i(uS, 0)
    gl.uniform1i(uH, 1)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)

    /* wave field: damped wave equation, wider than tall so rings read as perspective ellipses */
    const GW = 320
    const GH = 180
    const a = new Float32Array(GW * GH)
    const b = new Float32Array(GW * GH)
    const pixels = new Uint8Array(GW * GH)
    gl.uniform2f(uTx, 1 / GW, 1 / GH)

    const simulate = () => {
      for (let y = 1; y < GH - 1; y += 1) {
        for (let x = 1; x < GW - 1; x += 1) {
          const i = y * GW + x
          b[i] = (0.8 * (a[i - 1]! + a[i + 1]!) + 0.2 * (a[i - GW]! + a[i + GW]!) - b[i]!) * 0.985
        }
      }
      for (let i = 0; i < a.length; i += 1) {
        const swap = a[i]!
        a[i] = b[i]!
        b[i] = swap
      }
      for (let i = 0; i < pixels.length; i += 1) {
        const value = 128 + a[i]! * 110
        pixels[i] = value < 0 ? 0 : value > 255 ? 255 : value
      }
      gl.activeTexture(gl.TEXTURE1)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.LUMINANCE,
        GW,
        GH,
        0,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        pixels,
      )
    }

    const drop = (u: number, v: number, strength: number) => {
      const cx = u * GW
      const cy = v * GH
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const x = Math.round(cx) + dx
          const y = Math.round(cy) + dy
          if (x < 1 || y < 1 || x >= GW - 1 || y >= GH - 1) continue
          a[y * GW + x]! -= strength * Math.exp(-(dx * dx + dy * dy) / 3.4)
        }
      }
    }

    /* the desk, painted once into a texture; the shader mirrors it */
    const source = document.createElement('canvas')
    let CW = 0
    let CH = 0
    let DPR = 1

    const paint = () => {
      const ctx = source.getContext('2d')
      if (!ctx) return
      source.width = CW
      source.height = CH
      const deskW = Math.min(CW / DPR - 32, 720)
      const scale = (deskW / 800) * DPR
      ctx.setTransform(scale, 0, 0, scale, (CW - 800 * scale) / 2, CH - 219.5 * scale)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 1.4
      ctx.strokeStyle = '#f4f4ef'
      ctx.shadowColor = 'rgba(244,244,239,.85)'
      ctx.shadowBlur = 5 * DPR
      for (const d of DESK_PATHS) ctx.stroke(new Path2D(d))

      gl.activeTexture(gl.TEXTURE0)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    }

    let on = false
    let raf = 0
    const t0 = performance.now()
    let rs: number | null = null
    let nextDrop = 0

    const draw = (now: number, stillFrame: boolean) => {
      if (footer.classList.contains('lit')) {
        if (rs === null) rs = now
      } else {
        rs = null
      }
      const k = stillFrame ? 1 : rs === null ? 0 : Math.min(1, Math.max(0, (now - rs - 1000) / 2400))
      gl.uniform1f(uR, k * k * (3 - 2 * k))
      gl.uniform1f(uT, stillFrame ? 2.4 : (now - t0) / 1000 + window.scrollY * 0.0015)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now > nextDrop) {
        const rect = canvas.getBoundingClientRect()
        drop(0.12 + Math.random() * 0.76, (24 + Math.random() * 190) / rect.height, 0.5)
        nextDrop = now + 2400 + Math.random() * 3000
      }
      simulate()
      draw(now, false)
    }

    const size = () => {
      DPR = Math.min(window.devicePixelRatio || 1, 1.5)
      const rect = water.getBoundingClientRect()
      CW = Math.max(2, Math.round(rect.width * DPR))
      CH = Math.max(2, Math.round(rect.height * DPR))
      canvas.width = CW
      canvas.height = CH
      gl.viewport(0, 0, CW, CH)
      gl.uniform2f(uRes, CW, CH)
      gl.uniform1f(uD, DPR)
      gl.uniform1f(uSea, Math.min(CW / DPR - 32, 720) * 0.28 + 66)
      paint()
      if (still) {
        simulate()
        draw(0, true)
      }
    }

    const resizeObserver = new ResizeObserver(size)
    resizeObserver.observe(water)
    size()

    const pointerAt = (event: PointerEvent): [number, number] => {
      const rect = canvas.getBoundingClientRect()
      return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height]
    }

    let waterObserver: IntersectionObserver | undefined

    if (!still) {
      waterObserver = new IntersectionObserver(
        (entries) => {
          const visible = Boolean(entries[0]?.isIntersecting)
          if (visible && !on) {
            on = true
            nextDrop = performance.now() + 2600
            raf = requestAnimationFrame(frame)
          } else if (!visible && on) {
            on = false
            cancelAnimationFrame(raf)
          }
        },
      )
      waterObserver.observe(water)

      let lx = 0
      let ly = 0
      const onPointerMove = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect()
        const spread = Math.hypot(event.clientX - lx, event.clientY - ly)
        const x0 = lx
        const y0 = ly
        lx = event.clientX
        ly = event.clientY
        if (spread < 2 || spread > 400) return
        const steps = Math.ceil(spread / 12)
        for (let k = 1; k <= steps; k += 1) {
          const clientX = x0 + ((lx - x0) * k) / steps
          const clientY = y0 + ((ly - y0) * k) / steps
          drop(
            (clientX - rect.left) / rect.width,
            (clientY - rect.top) / rect.height,
            Math.min(0.9, 0.2 + spread * 0.012) * 0.7,
          )
        }
      }
      const onPointerDown = (event: PointerEvent) => {
        const [u, v] = pointerAt(event)
        drop(u, v, 1.3)
      }

      water.addEventListener('pointermove', onPointerMove)
      water.addEventListener('pointerdown', onPointerDown)

      return () => {
        cancelAnimationFrame(raf)
        resizeObserver.disconnect()
        waterObserver?.disconnect()
        water.removeEventListener('pointermove', onPointerMove)
        water.removeEventListener('pointerdown', onPointerDown)
        gl.deleteBuffer(buffer)
        gl.deleteProgram(program)
      }
    }

    return () => {
      resizeObserver.disconnect()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return (
    <footer id="contact" ref={footerRef} className={`footer${lit ? ' lit' : ''}`}>
      <div className="footer-close">
        <div className="footer-close-inner">
          <LetterReveal
            as="h2"
            className="footer-statement"
            parts={[
              { text: 'Let\u2019s make something' },
              { text: 'worth a second look.', className: 'footer-statement-dim' },
            ]}
            start={0.97}
            end={0.36}
          />

          <div className="footer-social-row" ref={socialRef}>
            <nav className="footer-social" aria-label="Ways to reach me">
              <a
                href={`mailto:${resume.email}`}
                aria-label="Email"
                style={{ '--i': 0, '--brand': '#EA4335' } as CSSProperties}
              >
                <GmailIcon />
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                style={{ '--i': 1, '--brand': '#25D366' } as CSSProperties}
              >
                <WhatsAppIcon />
              </a>
              <a
                href={resume.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                style={{ '--i': 2, '--brand': '#0A66C2' } as CSSProperties}
              >
                <LinkedInIcon />
              </a>
              <a
                href={resume.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                style={{ '--i': 3, '--brand': '#181717' } as CSSProperties}
              >
                <GitHubIcon />
              </a>
            </nav>

            <button
              type="button"
              className="footer-top"
              onClick={toTop}
              aria-label="Back to top"
              style={{ '--i': 4 } as CSSProperties}
            >
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>

      <div className="footer-sky">
        <Link
          to="/resume"
          className="footer-resume"
          aria-label="Open Michael's resume"
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            const x = (event.clientX - rect.left) / rect.width - 0.5
            const y = (event.clientY - rect.top) / rect.height - 0.5
            event.currentTarget.style.setProperty('--ry', `${(x * 6).toFixed(2)}deg`)
            event.currentTarget.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`)
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty('--ry', '0deg')
            event.currentTarget.style.setProperty('--rx', '0deg')
          }}
        >
          <span className="footer-resume-art" aria-hidden="true">
            <svg viewBox="0 0 190 136">
              <g className="footer-resume-sheet footer-resume-sheet--back">
                <SketchPath d="M88 16 C 106 14, 130 16, 154 14 C 156 42, 154 70, 156 98" />
              </g>
              <g className="footer-resume-sheet">
                <SketchPath d="M92 10 C 112 8, 136 10, 158 8 C 160 36, 158 64, 160 92 C 138 94, 116 92, 94 94 C 92 66, 93 38, 92 10 Z" />
                <circle cx="106" cy="20" r="5" />
                <SketchPath d="M116 17 C 126 16, 140 17, 150 16" />
                <SketchPath d="M116 23 C 126 22, 138 23, 147 22" />
                <SketchPath d="M101 36 C 115 35, 130 36, 145 35" />
                <SketchPath d="M101 42 C 111 41, 121 42, 131 41" />
                <SketchPath d="M101 48 C 116 47, 132 48, 147 46" />
                <SketchPath d="M101 60 C 115 59, 130 60, 145 59" />
                <SketchPath d="M101 66 C 111 65, 121 66, 131 65" />
                <SketchPath d="M101 78 C 116 77, 132 78, 147 76" />
                <SketchPath d="M101 84 C 111 83, 121 84, 131 83" />
                <SketchPath d="M96 28 C 90 30, 90 39, 97 40 C 103 41, 103 32, 97 33" />
                <SketchPath d="M134 78 L134 86 M140 72 L140 86 M146 75 L146 86" />
                <SketchPath d="M110 88 C 116 84, 120 92, 126 88 C 132 84, 136 92, 142 87" />
              </g>
              <g className="footer-resume-arrow">
                <SketchPath d="M14 112 C 36 108, 52 96, 68 78 C 74 71, 79 64, 84 56" />
                <SketchPath d="M72 58 C 77 56, 81 55, 85 55" />
                <SketchPath d="M82 69 C 84 64, 85 59, 85 55" />
                <SketchPath d="M25 122 C 42 119, 57 110, 70 96" />
              </g>
              <g className="footer-resume-spark">
                <SketchPath d="M48 30 L50 37 L57 39 L50 41 L48 48 L46 41 L39 39 L46 37 Z" />
              </g>
              <circle className="footer-resume-dot" cx="72" cy="48" r="1.2" />
              <circle className="footer-resume-dot footer-resume-dot--blink" cx="62" cy="61" r="1" />
            </svg>
          </span>
          <span className="footer-resume-label">
            Open resume <span aria-hidden="true">↗</span>
          </span>
        </Link>

        <svg
          className="footer-desk"
          viewBox="0 0 800 219.5"
          aria-hidden="true"
          focusable="false"
        >
          {DESK_PATHS.map((d, index) => (
            <path
              key={index}
              d={d}
              pathLength={1}
              style={{ '--i': ((index * 20) / DESK_PATHS.length).toFixed(2) } as CSSProperties}
            />
          ))}
        </svg>
      </div>

      <div className="footer-water" ref={waterRef}>
        <canvas className="footer-gl" ref={canvasRef} aria-hidden="true" />
      </div>
    </footer>
  )
}
