import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'motion/react'

type AnimatedCounterProps = {
  value: number
  suffix?: string
  duration?: number
}

/** Counts up to `value` when scrolled into view. Static text under reduced motion. */
function AnimatedCounter({ value, suffix = '', duration = 1400 }: AnimatedCounterProps) {
  const shouldReduceMotion = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [display, setDisplay] = useState(shouldReduceMotion ? value : 0)

  useEffect(() => {
    // Reduced-motion display is initialized from `value` in useState above.
    if (shouldReduceMotion) return
    if (!inView) return

    let frame = 0
    let start: number | null = null
    const tick = (now: number) => {
      if (start === null) start = now
      const progress = Math.min((now - start) / duration, 1)
      // easeOutExpo: fast start, soft landing
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      setDisplay(Math.round(eased * value))
      if (progress < 1) frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    // Safety net: never leave a displayed 0 if rAF is throttled.
    const fallback = window.setTimeout(() => setDisplay(value), duration + 250)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
    }
  }, [inView, shouldReduceMotion, value, duration])

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}

export default AnimatedCounter
