import type { CSSProperties } from 'react'

/* Backgroundless hand-drawn diagrams for the three timeline stations. They use
   Sketchroom's line-weight language: a thin sketch stroke, dashed where an idea
   is still proposed, solid once it is drawn. Ranges (--a/--b) are relative to
   the step's own scroll progress (--tp). */

const range = (a: number, b: number) => ({ '--a': a, '--b': b }) as CSSProperties

function LearnSketch() {
  return (
    <svg className="exp-sketch" viewBox="0 0 470 215" fill="none" aria-hidden="true" focusable="false">
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.12, 0.36)}
        d="M56 52 C 136 48, 222 49, 300 51 C 303 86, 302 126, 299 160 C 220 164, 134 162, 57 161 C 53 126, 54 86, 56 52 Z"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.2, 0.4)}
        d="M60 74 C 138 71, 220 73, 297 73"
      />
      <g className="exp-fade" style={range(0.24, 0.38)}>
        <circle className="exp-sketch-fill" cx="72" cy="63" r="2.2" />
        <circle className="exp-sketch-fill" cx="82" cy="63" r="2.2" />
        <circle className="exp-sketch-fill" cx="92" cy="63" r="2.2" />
      </g>
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.3, 0.46)}
        d="M76 96 C 104 94, 132 96, 158 94"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.34, 0.5)}
        d="M76 112 C 98 110, 120 113, 142 111"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.38, 0.54)}
        d="M76 128 C 108 127, 140 129, 176 126"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.42, 0.58)}
        d="M76 144 C 96 143, 112 144, 130 143"
      />

      {/* pencil drawing the frame */}
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.42, 0.68)}
        d="M302 120 L 312 106 L 404 14 C 408 9, 421 20, 416 26 L 324 118 Z"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.56, 0.7)}
        d="M386 32 L 398 44"
      />

      {/* language chips */}
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.52, 0.66)}
        d="M332 94 C 356 92, 384 93, 404 94 C 405 101, 404 108, 403 114 C 380 116, 356 115, 333 115 C 331 108, 331 100, 332 94 Z"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.58, 0.7)} x="368" y="109" textAnchor="middle">
        HTML
      </text>
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.58, 0.72)}
        d="M332 122 C 356 120, 384 121, 404 122 C 405 129, 404 136, 403 142 C 380 144, 356 143, 333 143 C 331 136, 331 128, 332 122 Z"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.64, 0.76)} x="368" y="137" textAnchor="middle">
        CSS
      </text>
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.64, 0.78)}
        d="M332 150 C 356 148, 384 149, 404 150 C 405 157, 404 164, 403 170 C 380 172, 356 171, 333 171 C 331 164, 331 156, 332 150 Z"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.7, 0.82)} x="368" y="165" textAnchor="middle">
        JS
      </text>
      <path
        className="exp-fade exp-sketch-dash exp-sketch-thin"
        style={range(0.5, 0.62)}
        d="M300 126 C 312 124, 320 110, 330 104"
      />

      <path
        className="exp-sketch-fill exp-fade"
        style={range(0.6, 0.76)}
        d="M36 52l2.4 6.4 6.4 2.4-6.4 2.4-2.4 6.4-2.4-6.4-6.4-2.4 6.4-2.4z"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.72, 0.86)} x="235" y="198" textAnchor="middle">
        HTML · CSS · JAVASCRIPT
      </text>
    </svg>
  )
}

function StudioSketch() {
  return (
    <svg className="exp-sketch" viewBox="0 0 470 215" fill="none" aria-hidden="true" focusable="false">
      {/* wireframe screen */}
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.1, 0.34)}
        d="M24 48 C 70 45, 130 46, 174 48 C 177 82, 176 128, 173 162 C 128 165, 68 164, 25 162 C 22 128, 23 82, 24 48 Z"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.18, 0.36)}
        d="M28 70 C 74 68, 124 69, 171 70"
      />
      <g className="exp-fade" style={range(0.22, 0.34)}>
        <circle className="exp-sketch-fill" cx="38" cy="59" r="2.2" />
        <circle className="exp-sketch-fill" cx="47" cy="59" r="2.2" />
        <circle className="exp-sketch-fill" cx="56" cy="59" r="2.2" />
      </g>
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.26, 0.4)}
        d="M62 78 C 61 104, 62 132, 61 158"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.3, 0.44)}
        d="M34 88 C 40 87, 46 88, 52 88 M34 100 C 39 99, 44 100, 49 100 M34 112 C 41 111, 47 112, 54 112"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.34, 0.5)}
        d="M74 86 C 90 84, 104 85, 116 86 C 118 95, 117 105, 116 112 C 102 114, 88 113, 75 112 C 73 104, 73 94, 74 86 Z"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.38, 0.54)}
        d="M124 86 C 138 84, 152 85, 162 86 C 164 95, 163 105, 162 112 C 150 114, 136 113, 125 112 C 123 104, 123 94, 124 86 Z"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.42, 0.58)}
        d="M74 120 C 90 118, 104 119, 116 120 C 118 130, 117 140, 116 148 C 102 150, 88 149, 75 148 C 73 140, 73 130, 74 120 Z"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.46, 0.62)}
        d="M124 120 C 138 118, 152 119, 162 120 C 164 130, 163 140, 162 148 C 150 150, 136 149, 125 148 C 123 140, 123 130, 124 120 Z"
      />

      {/* typed blocks */}
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.5, 0.62)}
        d="M176 102 C 190 100, 202 102, 214 101"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.56, 0.64)}
        d="M207 96 L 215 101 L 208 107"
      />
      <g className="exp-fade" style={range(0.5, 0.6)}>
        <circle className="exp-sketch-ring" cx="176" cy="102" r="3" />
        <circle className="exp-sketch-ring" cx="215" cy="101" r="3" />
      </g>

      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.46, 0.68)}
        d="M218 56 C 250 52, 290 53, 322 55 C 324 68, 323 82, 321 94 C 290 98, 248 97, 219 95 C 216 82, 217 68, 218 56 Z"
      />
      <g className="exp-fade" style={range(0.52, 0.64)}>
        <circle className="exp-sketch-fill" cx="230" cy="68" r="2.4" />
        <text className="exp-svg-mono" x="238" y="71">
          COMPONENT
        </text>
        <text className="exp-svg-label" x="270" y="87" textAnchor="middle">
          React
        </text>
      </g>

      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.58, 0.68)}
        d="M270 98 C 269 102, 270 108, 270 112"
      />
      <g className="exp-fade" style={range(0.58, 0.68)}>
        <circle className="exp-sketch-ring" cx="270" cy="98" r="2.8" />
        <circle className="exp-sketch-ring" cx="270" cy="112" r="2.8" />
      </g>

      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.58, 0.78)}
        d="M218 114 C 250 111, 290 112, 322 114 C 324 128, 323 142, 321 154 C 290 158, 248 157, 219 155 C 216 142, 217 128, 218 114 Z"
      />
      <g className="exp-fade" style={range(0.64, 0.76)}>
        <circle className="exp-sketch-fill" cx="230" cy="126" r="2.4" />
        <text className="exp-svg-mono" x="238" y="129">
          STYLES
        </text>
        <text className="exp-svg-label" x="270" y="145" textAnchor="middle">
          Tailwind
        </text>
      </g>

      {/* studio signboard */}
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.66, 0.76)}
        d="M324 74 C 332 72, 339 74, 345 74"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.72, 0.8)}
        d="M339 69 L 346 74 L 339 80"
      />
      <g className="exp-fade" style={range(0.66, 0.76)}>
        <circle className="exp-sketch-ring" cx="324" cy="74" r="3" />
        <circle className="exp-sketch-ring" cx="346" cy="74" r="3" />
      </g>
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.62, 0.8)}
        d="M348 58 C 380 55, 428 56, 464 58 C 465 68, 464 78, 463 86 C 428 89, 380 88, 349 86 C 347 78, 347 66, 348 58 Z"
      />
      <text
        className="exp-svg-mono exp-svg-mono--sm exp-fade"
        style={range(0.68, 0.8)}
        x="406"
        y="76"
        textAnchor="middle"
      >
        PRIMEAXIS GROUP
      </text>
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.68, 0.84)}
        d="M364 88 C 363 108, 364 130, 363 150"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.68, 0.84)}
        d="M448 88 C 449 108, 448 130, 449 150"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.72, 0.86)}
        d="M334 150 C 372 151, 436 149, 468 150"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.78, 0.9)} x="235" y="198" textAnchor="middle">
        REACT · TAILWIND · PRIMEAXIS
      </text>
    </svg>
  )
}

function SecuritySketch() {
  return (
    <svg className="exp-sketch" viewBox="0 0 470 215" fill="none" aria-hidden="true" focusable="false">
      {/* cloud + platform chips */}
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.1, 0.34)}
        d="M58 104 C 38 103, 30 86, 42 74 C 38 58, 58 46, 74 52 C 84 38, 112 40, 118 58 C 138 58, 148 76, 136 92 C 130 102, 114 106, 100 104 C 86 102, 70 106, 58 104 Z"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.36, 0.46)}
        d="M58 120 C 58 112, 60 108, 62 104"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.38, 0.48)}
        d="M74 150 C 72 132, 74 116, 80 106"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.22, 0.4)}
        d="M28 122 C 46 120, 70 121, 90 122 C 91 130, 90 136, 89 142 C 70 144, 46 143, 29 142 C 27 136, 27 128, 28 122 Z"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.28, 0.42)} x="59" y="136" textAnchor="middle">
        AWS
      </text>
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.3, 0.48)}
        d="M24 152 C 52 150, 88 151, 114 152 C 115 159, 114 166, 113 172 C 86 174, 52 173, 25 172 C 23 166, 23 158, 24 152 Z"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.36, 0.5)} x="69" y="166" textAnchor="middle">
        CLOUDFLARE
      </text>

      {/* dashed proposal becomes a committed line */}
      <path
        className="exp-fade exp-sketch-dash exp-sketch-thin"
        style={range(0.4, 0.54)}
        d="M140 86 C 154 84, 172 86, 188 85"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.64, 0.78)}
        d="M140 86 C 154 84, 172 86, 188 85"
      />
      <g className="exp-fade" style={range(0.4, 0.54)}>
        <circle className="exp-sketch-ring" cx="140" cy="86" r="3" />
        <circle className="exp-sketch-ring" cx="189" cy="85" r="3" />
        <text className="exp-svg-mono" x="164" y="73" textAnchor="middle">
          VERIFY
        </text>
      </g>

      {/* shield + check */}
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.38, 0.62)}
        d="M240 44 C 256 54, 272 58, 288 60 C 289 92, 278 120, 240 142 C 202 120, 191 92, 192 60 C 208 58, 224 54, 240 44 Z"
      />
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.58, 0.74)}
        d="M214 90 L 233 109 L 268 72"
      />

      {/* intern badge */}
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.72, 0.84)}
        d="M292 92 C 308 90, 324 92, 340 92"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.76, 0.86)}
        d="M333 86 L 341 92 L 333 98"
      />
      <g className="exp-fade" style={range(0.72, 0.84)}>
        <circle className="exp-sketch-ring" cx="292" cy="92" r="3" />
        <circle className="exp-sketch-ring" cx="340" cy="92" r="3" />
      </g>
      <path
        className="exp-draw"
        pathLength={1}
        style={range(0.66, 0.86)}
        d="M346 56 C 382 53, 424 54, 456 56 C 458 82, 457 112, 455 138 C 420 141, 384 140, 348 138 C 345 112, 345 82, 346 56 Z"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.72, 0.84)}
        d="M386 56 L 386 46 C 386 42, 420 42, 420 46 L 420 56"
      />
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.76, 0.86)}
        d="M350 68 C 384 66, 424 67, 452 68"
      />
      <g className="exp-fade" style={range(0.78, 0.9)}>
        <text className="exp-svg-mono" x="401" y="92" textAnchor="middle">
          ZELION
        </text>
        <text className="exp-svg-label exp-svg-label--sm" x="401" y="114" textAnchor="middle">
          Developer intern
        </text>
      </g>
      <path
        className="exp-draw exp-sketch-thin"
        pathLength={1}
        style={range(0.84, 0.94)}
        d="M378 124 C 394 123, 410 124, 426 124"
      />
      <text className="exp-svg-mono exp-fade" style={range(0.86, 0.96)} x="235" y="198" textAnchor="middle">
        AWS · CLOUDFLARE · ZELION
      </text>
    </svg>
  )
}

export function ExpArt({ step }: { step: number }) {
  if (step === 0) return <LearnSketch />
  if (step === 1) return <StudioSketch />
  return <SecuritySketch />
}
