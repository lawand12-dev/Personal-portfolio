import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
}

const LINK_DISTANCE = 150
const MAX_PARTICLES = 80

/**
 * Subtle drifting dot-field with connecting lines (terminal/grid feel).
 * Zero-dependency 2D canvas. Pauses off-screen and when the tab is hidden,
 * renders one static frame for reduced-motion users, caps DPR and particle
 * count, and disables pointer interaction on coarse pointers.
 */
function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const finePointer = window.matchMedia('(pointer: fine)').matches
    let particles: Particle[] = []
    let width = 0
    let height = 0
    let raf = 0
    let running = false
    let visible = true
    const pointer = { x: -9999, y: -9999 }

    const seed = () => {
      const count = Math.max(
        18,
        Math.min(MAX_PARTICLES, Math.floor((width * height) / 15000)),
      )
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.4 + 0.6,
      }))
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
      if (shouldReduceMotion) draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
        ctx.fill()
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i]
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const distSq = dx * dx + dy * dy
          if (distSq < LINK_DISTANCE * LINK_DISTANCE) {
            const alpha = (1 - Math.sqrt(distSq) / LINK_DISTANCE) * 0.2
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }
      if (finePointer && pointer.x > -1000) {
        const nearest = particles.find((p) => {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          return dx * dx + dy * dy < 180 * 180
        })
        if (nearest) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'
          ctx.beginPath()
          ctx.moveTo(nearest.x, nearest.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }
      }
    }

    const step = () => {
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > width) p.vx *= -1
        if (p.y < 0 || p.y > height) p.vy *= -1
        p.x = Math.min(Math.max(p.x, 0), width)
        p.y = Math.min(Math.max(p.y, 0), height)
      }
      draw()
      if (running && visible && !document.hidden) {
        raf = window.requestAnimationFrame(step)
      } else {
        running = false
      }
    }

    const start = () => {
      if (running || shouldReduceMotion) return
      running = true
      raf = window.requestAnimationFrame(step)
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
    }
    const onPointerLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }
    const onVisibility = () => {
      if (!document.hidden) start()
    }

    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) start()
      },
      { threshold: 0 },
    )
    intersectionObserver.observe(canvas)

    if (finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave)
    }
    document.addEventListener('visibilitychange', onVisibility)

    if (!shouldReduceMotion) start()

    return () => {
      cancelAnimationFrame(raf)
      running = false
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [shouldReduceMotion])

  return <canvas aria-hidden="true" className="portfolio-hero-canvas" ref={canvasRef} />
}

export default HeroCanvas
