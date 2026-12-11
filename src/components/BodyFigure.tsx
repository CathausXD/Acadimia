import React from "react"
import { partLabel } from "../parts"

/**
 * Boneco de frente, desenhado em SVG.
 * Os lados seguem o desenho antigo: as partes "esquerdo/esquerda" ficam do lado esquerdo da tela.
 * O lado direito é o mesmo desenho espelhado.
 */

type Shape = { d: string; details?: string[] }

const MIRROR = "matrix(-1 0 0 1 200 0)"

// Partes do centro do corpo
const CENTER: Record<string, Shape> = {
  Peito: {
    d: "M66,80 Q100,72 134,80 Q140,96 137,116 Q120,130 100,125 Q80,130 63,116 Q60,96 66,80 Z",
    details: ["M100,84 L100,122", "M68,113 Q84,125 98,119", "M132,113 Q116,125 102,119"],
  },
  Tronco: {
    d: "M64,118 Q80,131 100,127 Q120,131 136,118 Q134,148 129,168 Q127,184 131,196 L69,196 Q73,184 71,168 Q66,148 64,118 Z",
    details: [
      "M100,131 L100,188",
      "M85,145 Q92,148 99,146",
      "M101,146 Q108,148 115,145",
      "M86,162 Q93,165 99,163",
      "M101,163 Q107,165 114,162",
      "M74,140 Q79,160 78,182",
      "M126,140 Q121,160 122,182",
    ],
  },
  Gluteo: {
    d: "M69,196 L131,196 Q139,210 139,228 Q121,240 100,236 Q79,240 61,228 Q61,210 69,196 Z",
    details: ["M76,201 Q88,222 99,232", "M124,201 Q112,222 101,232"],
  },
}

// Partes do lado esquerdo da tela (o direito é espelhado)
const SIDE: Record<string, { left: string; right: string; shape: Shape }> = {
  arm: {
    left: "Braço esquerdo",
    right: "Braço direito",
    shape: {
      d: "M65,79 Q53,73 44,81 Q35,91 36,112 Q36,138 40,162 L57,162 Q58,147 58,132 Q59,112 62,100 Q66,88 65,79 Z",
      details: ["M40,99 Q50,108 60,104", "M48,118 Q51,136 49,154"],
    },
  },
  forearm: {
    left: "Antebraço esquerdo",
    right: "Antebraço direito",
    shape: {
      d: "M39,164 L56,164 Q58,186 55,206 Q52,224 50,234 L39,234 Q35,216 34,198 Q33,178 39,164 Z",
      details: ["M44,172 Q40,192 43,214"],
    },
  },
  thigh: {
    left: "Coxa esquerda",
    right: "Coxa direita",
    shape: {
      d: "M61,230 Q79,241 99,237 L98,262 Q96,292 93,318 Q83,324 72,318 Q64,292 62,264 Q59,246 61,230 Z",
      details: ["M79,250 Q84,282 85,310", "M90,286 Q88,302 84,312"],
    },
  },
  calf: {
    left: "Panturrilha esquerda",
    right: "Panturrilha direita",
    shape: {
      d: "M72,322 Q83,328 93,322 Q97,344 93,368 Q90,390 89,402 L78,402 Q75,388 72,368 Q65,344 72,322 Z",
      details: ["M76,334 Q71,350 77,368"],
    },
  },
}

function Part({
  name,
  shape,
  mirror,
  selected,
  hasData,
  onSelect,
}: {
  name: string
  shape: Shape
  mirror?: boolean
  selected: boolean
  hasData: boolean
  onSelect: (part: string) => void
}) {
  return (
    <g
      transform={mirror ? MIRROR : undefined}
      role="button"
      tabIndex={0}
      aria-label={partLabel(name)}
      aria-pressed={selected}
      className="body-part"
      data-selected={selected || undefined}
      onClick={() => onSelect(name)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(name)
        }
      }}
    >
      <title>{partLabel(name)}</title>
      <path
        d={shape.d}
        fill={selected ? "url(#bf-selected)" : "url(#bf-skin)"}
        stroke={selected ? "#22d3ee" : hasData ? "rgba(6,182,212,0.75)" : "var(--body-stroke)"}
        strokeWidth={selected ? 2 : 1.2}
        filter={selected ? "url(#bf-glow)" : undefined}
        className="body-part-shape"
      />
      {hasData && !selected && <path d={shape.d} fill="#06b6d4" opacity={0.14} pointerEvents="none" />}
      {shape.details?.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={selected ? "rgba(255,255,255,0.55)" : "var(--body-line)"}
          strokeWidth={1}
          strokeLinecap="round"
          pointerEvents="none"
        />
      ))}
    </g>
  )
}

export default function BodyFigure({
  selected,
  onSelect,
  withData,
  className,
}: {
  selected: string
  onSelect: (part: string) => void
  withData: Set<string>
  className?: string
}) {
  const decor = { fill: "url(#bf-skin)", stroke: "var(--body-stroke)", strokeWidth: 1.2 }
  // O selecionado é desenhado por último, para o brilho ficar por cima.
  const parts = [
    ...Object.entries(CENTER).map(([name, shape]) => ({ name, shape, mirror: false })),
    ...Object.values(SIDE).flatMap(({ left, right, shape }) => [
      { name: left, shape, mirror: false },
      { name: right, shape, mirror: true },
    ]),
  ]
  return (
    <svg viewBox="0 0 200 430" className={className} role="group" aria-label="Partes do corpo">
      <defs>
        <radialGradient id="bf-skin" cx="45%" cy="35%" r="75%">
          <stop offset="0%" style={{ stopColor: "var(--body-hi)" }} />
          <stop offset="100%" style={{ stopColor: "var(--body-lo)" }} />
        </radialGradient>
        <radialGradient id="bf-selected" cx="45%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#0891b2" />
        </radialGradient>
        <radialGradient id="bf-halo" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </radialGradient>
        <filter id="bf-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Fundo e sombra no chão */}
      <ellipse cx="100" cy="215" rx="96" ry="205" fill="url(#bf-halo)" />
      <ellipse cx="100" cy="420" rx="46" ry="5" fill="var(--body-shadow)" />

      {/* Partes que não são medidas */}
      <g pointerEvents="none">
        <ellipse cx="100" cy="33" rx="16" ry="20" {...decor} />
        <ellipse cx="83" cy="37" rx="2.6" ry="5" {...decor} />
        <ellipse cx="117" cy="37" rx="2.6" ry="5" {...decor} />
        <path d="M91,48 Q92,59 88,68 L112,68 Q108,59 109,48 Z" {...decor} />
        <path d="M89,64 Q78,71 66,75 Q60,77 58,81 L142,81 Q140,77 134,75 Q122,71 111,64 Z" {...decor} />
        <path d="M39,234 L50,234 Q53,242 51,252 Q48,259 43,258 Q38,256 37,248 Q36,240 39,234 Z" {...decor} />
        <path d="M161,234 L150,234 Q147,242 149,252 Q152,259 157,258 Q162,256 163,248 Q164,240 161,234 Z" {...decor} />
        <path d="M78,402 L89,402 Q91,410 90,416 Q80,420 71,417 Q71,410 78,402 Z" {...decor} />
        <path d="M122,402 L111,402 Q109,410 110,416 Q120,420 129,417 Q129,410 122,402 Z" {...decor} />
        <path d="M85,29 Q89,26 94,29 M106,29 Q111,26 115,29" fill="none" stroke="var(--body-line)" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {parts
        .sort((a, b) => Number(a.name === selected) - Number(b.name === selected))
        .map((p) => (
          <Part
            key={p.name}
            name={p.name}
            shape={p.shape}
            mirror={p.mirror}
            selected={selected === p.name}
            hasData={withData.has(p.name)}
            onSelect={onSelect}
          />
        ))}
    </svg>
  )
}
