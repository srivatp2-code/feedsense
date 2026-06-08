import { useEffect, useRef } from 'react'
import type { VectorPoint } from '../types'
import { AXIS_COLOR, VECTOR_AXES } from '../lib/topics'
import './InterestVectorMap.css'

interface Props {
  points: VectorPoint[]
  height?: number
  interactive?: boolean
}

interface Particle {
  baseX: number
  baseY: number
  weight: number
  color: string
  phase: number
  ambient: boolean
}

/**
 * InterestVectorMap — the glowing particle/vector interest map (PRD §5.3).
 * Abstract on purpose; the exact figures live in the Top Topics list. Points
 * arrive with x,y in [-1,1]; we project onto the canvas, colour by axis, and
 * gently drift them so the model feels "alive". Reduced motion => one static
 * frame (PRD §10). DPR-aware + ResizeObserver for crisp, responsive rendering.
 */
export function InterestVectorMap({ points, height = 230 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number>(0)

  // rebuild particles when the point cloud changes
  useEffect(() => {
    particlesRef.current = points.map((p, i) => ({
      baseX: p.x,
      baseY: p.y,
      weight: p.weight,
      color: AXIS_COLOR[p.axis] ?? '#8b5cf6',
      phase: (i * 13.37) % (Math.PI * 2),
      ambient: !p.topic || p.weight < 0.15,
    }))
  }, [points])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = canvas.clientWidth || 280
    let dpr = Math.min(2, window.devicePixelRatio || 1)

    const resize = () => {
      width = canvas.clientWidth || 280
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const draw = (t: number) => {
      const cx = width / 2
      const cy = height / 2
      const radius = Math.min(width, height) / 2 - 18

      ctx.clearRect(0, 0, width, height)

      // soft central glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.1)
      glow.addColorStop(0, 'rgba(139,92,246,0.10)')
      glow.addColorStop(0.5, 'rgba(56,189,248,0.05)')
      glow.addColorStop(1, 'rgba(5,8,17,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      // axis labels
      ctx.save()
      ctx.font = '600 10px Inter, system-ui, sans-serif'
      ctx.fillStyle = 'rgba(100,116,139,0.75)'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      VECTOR_AXES.forEach((axis, i) => {
        const a = (i / VECTOR_AXES.length) * Math.PI * 2 - Math.PI / 2
        const lx = cx + Math.cos(a) * (radius + 12)
        const ly = cy + Math.sin(a) * (radius + 12)
        ctx.fillText(axis, lx, ly)
      })
      ctx.restore()

      // particles
      ctx.globalCompositeOperation = 'lighter'
      for (const p of particlesRef.current) {
        let dx = p.baseX
        let dy = p.baseY
        if (!reduced) {
          const drift = p.ambient ? 0.018 : 0.01
          const breathe = Math.sin(t * 0.0009 + p.phase) * drift
          const swirl = Math.cos(t * 0.0006 + p.phase) * drift
          dx += breathe
          dy += swirl
        }
        const px = cx + dx * radius
        const py = cy + dy * radius
        const size = p.ambient ? 1.1 : 1.6 + p.weight * 2.6
        const alpha = p.ambient ? 0.22 : 0.45 + p.weight * 0.5

        const g = ctx.createRadialGradient(px, py, 0, px, py, size * 3)
        g.addColorStop(0, hexA(p.color, alpha))
        g.addColorStop(1, hexA(p.color, 0))
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(px, py, size * 3, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = hexA(p.color, Math.min(1, alpha + 0.25))
        ctx.beginPath()
        ctx.arc(px, py, size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'

      if (!reduced) rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafRef.current)
      ro.disconnect()
    }
  }, [height])

  return (
    <canvas
      ref={canvasRef}
      className="ivm-canvas"
      style={{ height }}
      role="img"
      aria-label="Live interest vector map across Ideas, People, Nature, Tech, Society, and Culture"
    />
  )
}

/** Convert a #rrggbb hex + alpha to rgba(). */
function hexA(hex: string, a: number): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}
