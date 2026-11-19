'use client'

import { useEffect, useRef } from 'react'
import { DARK_THEME_COLORS } from '@/lib/theme-colors'
import { cn } from '@/lib/utils'

interface AmbientSceneProps {
  className?: string
  variant: 'hero' | 'footer'
}

// Repli si la variable CSS est absente : thème sombre, thème par défaut du site.
const FALLBACK_HIGHLIGHT = DARK_THEME_COLORS.highlight
const FALLBACK_FOREGROUND = DARK_THEME_COLORS.foreground

function getCssColor(variable: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
  if (!value) return fallback

  const [hue, saturation, lightness] = value.split(/\s+/)
  return `hsl(${hue}, ${saturation}, ${lightness})`
}

export function AmbientScene({ className, variant }: AmbientSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return

    const canvas = canvasRef.current
    const container = containerRef.current

    let cancelled = false
    let disposeScene: (() => void) | undefined

    const loadScene = () => void import('three').then((THREE) => {
      if (cancelled) return

      // Chaque ressource enregistre sa libération dès sa création : si l'initialisation échoue
      // en cours de route, ce qui a déjà été créé est quand même libéré, dans l'ordre inverse.
      const cleanups: Array<() => void> = []
      disposeScene = () => {
        for (const cleanup of [...cleanups].reverse()) cleanup()
        cleanups.length = 0
      }

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        canvas,
        powerPreference: 'low-power',
      })
      cleanups.push(() => {
        renderer.setAnimationLoop(null)
        renderer.dispose()
        renderer.forceContextLoss()
      })
      renderer.setClearColor(0x000000, 0)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
      camera.position.z = variant === 'hero' ? 6.4 : 5.2

      const group = new THREE.Group()
      scene.add(group)

      const mainGeometry = variant === 'hero'
        ? new THREE.TorusKnotGeometry(1.42, 0.34, 112, 14, 2, 3)
        : new THREE.IcosahedronGeometry(1.25, 1)
      const mainMaterial = new THREE.MeshBasicMaterial({
        color: getCssColor('--highlight', FALLBACK_HIGHLIGHT),
        opacity: variant === 'hero' ? 0.18 : 0.22,
        transparent: true,
        wireframe: true,
      })
      cleanups.push(() => {
        mainGeometry.dispose()
        mainMaterial.dispose()
      })
      const mainMesh = new THREE.Mesh(mainGeometry, mainMaterial)
      mainMesh.rotation.set(0.42, -0.3, 0.12)
      group.add(mainMesh)

      const shellGeometry = variant === 'hero'
        ? new THREE.IcosahedronGeometry(2.08, 1)
        : new THREE.TorusGeometry(1.72, 0.018, 8, 96)
      const shellMaterial = new THREE.MeshBasicMaterial({
        color: getCssColor('--foreground', FALLBACK_FOREGROUND),
        opacity: variant === 'hero' ? 0.04 : 0.07,
        transparent: true,
        wireframe: true,
      })
      cleanups.push(() => {
        shellGeometry.dispose()
        shellMaterial.dispose()
      })
      const shellMesh = new THREE.Mesh(shellGeometry, shellMaterial)
      shellMesh.rotation.set(-0.18, 0.22, -0.24)
      group.add(shellMesh)

      const pointCount = variant === 'hero' ? 54 : 24
      const pointPositions = new Float32Array(pointCount * 3)
      for (let index = 0; index < pointCount; index += 1) {
        const angle = index * 2.39996
        const radius = variant === 'hero' ? 2.35 + (index % 5) * 0.13 : 1.85 + (index % 3) * 0.12
        pointPositions[index * 3] = Math.cos(angle) * radius
        pointPositions[index * 3 + 1] = Math.sin(angle) * radius * 0.72
        pointPositions[index * 3 + 2] = Math.sin(index * 1.7) * 0.85
      }

      const pointGeometry = new THREE.BufferGeometry()
      cleanups.push(() => pointGeometry.dispose())
      pointGeometry.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3))
      const pointMaterial = new THREE.PointsMaterial({
        color: getCssColor('--highlight', FALLBACK_HIGHLIGHT),
        opacity: variant === 'hero' ? 0.3 : 0.36,
        size: variant === 'hero' ? 0.035 : 0.04,
        sizeAttenuation: true,
        transparent: true,
      })
      cleanups.push(() => pointMaterial.dispose())
      const points = new THREE.Points(pointGeometry, pointMaterial)
      group.add(points)

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
      let isVisible = false

      function resize() {
        const width = Math.max(container.clientWidth, 1)
        const height = Math.max(container.clientHeight, 1)
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.render(scene, camera)
      }

      function render(time: number) {
        const seconds = time * 0.001
        mainMesh.rotation.y = seconds * (variant === 'hero' ? 0.16 : 0.12)
        mainMesh.rotation.x = 0.42 + Math.sin(seconds * 0.35) * 0.08
        shellMesh.rotation.z = -seconds * 0.035
        points.rotation.y = seconds * 0.045
        renderer.render(scene, camera)
      }

      function updateAnimation() {
        const shouldAnimate = isVisible && !document.hidden && !reducedMotion.matches
        renderer.setAnimationLoop(shouldAnimate ? render : null)
        if (!shouldAnimate) renderer.render(scene, camera)
      }

      const resizeObserver = new ResizeObserver(resize)
      cleanups.push(() => resizeObserver.disconnect())
      resizeObserver.observe(container)

      const visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting
          updateAnimation()
        },
        { rootMargin: '120px' }
      )
      cleanups.push(() => visibilityObserver.disconnect())
      visibilityObserver.observe(container)

      const themeObserver = new MutationObserver(() => {
        mainMaterial.color.set(getCssColor('--highlight', FALLBACK_HIGHLIGHT))
        shellMaterial.color.set(getCssColor('--foreground', FALLBACK_FOREGROUND))
        pointMaterial.color.set(getCssColor('--highlight', FALLBACK_HIGHLIGHT))
        renderer.render(scene, camera)
      })
      cleanups.push(() => themeObserver.disconnect())
      themeObserver.observe(document.documentElement, { attributeFilter: ['class'], attributes: true })

      document.addEventListener('visibilitychange', updateAnimation)
      cleanups.push(() => document.removeEventListener('visibilitychange', updateAnimation))
      reducedMotion.addEventListener('change', updateAnimation)
      cleanups.push(() => reducedMotion.removeEventListener('change', updateAnimation))
      resize()
    }).catch((error: unknown) => {
      // Scène purement décorative : en cas d'échec (WebGL indisponible…), on libère ce qui a été créé et on n'affiche rien.
      disposeScene?.()
      disposeScene = undefined
      if (process.env.NODE_ENV === 'development') console.error('AmbientScene : échec de l’initialisation de la scène', error)
    })

    // Three.js n'est téléchargé qu'à l'approche de la scène : masquée (display: none), elle n'intersecte jamais.
    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        loadObserver.disconnect()
        loadScene()
      },
      { rootMargin: '200px' }
    )
    loadObserver.observe(container)

    return () => {
      cancelled = true
      loadObserver.disconnect()
      disposeScene?.()
    }
  }, [variant])

  return (
    <div
      ref={containerRef}
      className={cn('pointer-events-none select-none', className)}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}
