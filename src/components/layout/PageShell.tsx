import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, m, useReducedMotion, useScroll } from 'motion/react'
import { useLocation, useOutlet } from 'react-router'
import Footer from './Footer'
import NavBar from './NavBar'

// Base UI Dialog stays out of the initial chunk; the shell mounts the
// palette on first ⌘K / nav-button intent (see below).
const CommandPalette = lazy(() => import('../ui/CommandPalette'))

/**
 * Freezes the route outlet at the moment of mount.
 * When the route changes, AnimatePresence keeps the exiting container mounted;
 * FrozenOutlet prevents that exiting container from displaying the incoming route.
 */
function FrozenOutlet() {
  const currentOutlet = useOutlet()
  const [frozenOutlet] = useState(currentOutlet)
  return <>{frozenOutlet}</>
}

function PageShell() {
  const { pathname, hash } = useLocation()
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const [paletteRequested, setPaletteRequested] = useState(false)

  // Shell owns the trigger so opening the palette lazy-loads it exactly once.
  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        setPaletteRequested(true)
      }
    }
    function handleOpenEvent() {
      setPaletteRequested(true)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('open-command-palette', handleOpenEvent)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('open-command-palette', handleOpenEvent)
    }
  }, [])
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      if (!hash) {
        mainRef.current?.focus({ preventScroll: true })
      }
    }
  }, [pathname, hash])

  useEffect(() => {
    if (!hash) return
    const targetId = hash.slice(1)
    let frameId = 0
    let attempts = 0

    // Retry across frames so lazy-loaded pages and AnimatePresence exits can mount the target.
    const scrollToTarget = () => {
      const element = document.getElementById(targetId)
      if (element) {
        element.scrollIntoView({
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
          block: 'start',
        })
        return
      }
      if (attempts < 40) {
        attempts += 1
        frameId = window.requestAnimationFrame(scrollToTarget)
      }
    }

    frameId = window.requestAnimationFrame(scrollToTarget)
    return () => window.cancelAnimationFrame(frameId)
  }, [pathname, hash, shouldReduceMotion])

  return (
    <div className="portfolio-site min-h-screen bg-page text-primary">
      <a className="portfolio-skip-link" href="#main-content">
        Skip to content
      </a>
      <m.div
        aria-hidden="true"
        className="portfolio-scroll-progress"
        style={{ scaleX: scrollYProgress }}
      />
      <NavBar />
      {paletteRequested ? (
        <Suspense fallback={null}>
          <CommandPalette initialOpen />
        </Suspense>
      ) : null}
      <main
        className="portfolio-container"
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
      >
        <AnimatePresence
          initial={true}
          mode="wait"
          onExitComplete={() => {
            if (!hash) {
              window.scrollTo({ top: 0, behavior: 'instant' })
            }
          }}
        >
          <m.div
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -10,
                    transition: {
                      duration: 0.22,
                      ease: [0.4, 0, 1, 1],
                    },
                  }
            }
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            key={pathname}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : {
                    duration: 0.55,
                    ease: [0.16, 1, 0.3, 1],
                  }
            }
          >
            <FrozenOutlet />
          </m.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}

export default PageShell
