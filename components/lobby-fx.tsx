"use client"

import { useEffect, useRef } from "react"
import { sfx } from "@/lib/sfx"

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
}

function interactiveTarget(node: EventTarget | null) {
  if (!(node instanceof Element)) return null
  return node.closest("a, button, [role='button'], label, summary, .nx-door")
}

export function LobbyFx({ soundOn }: { soundOn: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const particles = useRef<Particle[]>([])
  const cursor = useRef({ x: -100, y: -100, rx: -100, ry: -100, down: false, hot: false, accent: "#e10600" })
  const magnets = useRef<HTMLElement[]>([])
  const frame = useRef(0)

  useEffect(() => {
    sfx.setEnabled(soundOn)
  }, [soundOn])

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dot = document.createElement("div")
    const ring = document.createElement("div")
    if (fine) {
      document.documentElement.classList.add("nx-cursor")
      dot.className = "nx-cursor-dot"
      dot.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#07070a" stroke-width="3.6" opacity="0.9"><path d="M6.5 5.5 12 11M25.5 5.5 20 11M3 13l9 1.4M29 13l-9 1.4M3.5 21.5 11.5 16.8M28.5 21.5 20.5 16.8M7.5 28.5 12 19M24.5 28.5 20 19"/><ellipse cx="16" cy="12" rx="3.6" ry="3" fill="#07070a" stroke="none"/><ellipse cx="16" cy="18.6" rx="4.8" ry="5.4" fill="#07070a" stroke="none"/></g><g stroke="currentColor" stroke-width="2.2"><path d="M6.5 5.5 12 11M25.5 5.5 20 11M3 13l9 1.4M29 13l-9 1.4M3.5 21.5 11.5 16.8M28.5 21.5 20.5 16.8M7.5 28.5 12 19M24.5 28.5 20 19"/><ellipse cx="16" cy="12" rx="3.6" ry="3" fill="currentColor" stroke="none"/><ellipse cx="16" cy="18.6" rx="4.8" ry="5.4" fill="currentColor" stroke="none"/><path d="M14.4 17.2h3.2" stroke="#fff" stroke-width="1.4"/></g></g></svg>`
      ring.className = "nx-cursor-ring"
      document.body.append(dot, ring)
    }

    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio
      canvas.height = window.innerHeight * devicePixelRatio
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    }
    resize()

    const refreshMagnets = () => {
      magnets.current = Array.from(document.querySelectorAll<HTMLElement>("[data-magnet]"))
    }
    refreshMagnets()
    const mo = new MutationObserver(refreshMagnets)
    mo.observe(document.body, { childList: true, subtree: true })

    function burst(x: number, y: number, count = 34, speed = 1) {
      if (reduce) return
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2
        const v = (1.5 + Math.random() * 7) * speed
        particles.current.push({
          x,
          y,
          vx: Math.cos(angle) * v,
          vy: Math.sin(angle) * v,
          life: 30 + Math.random() * 40,
          max: 30 + Math.random() * 40,
          size: 1 + Math.random() * 2.6,
        })
      }
      if (particles.current.length > 520) particles.current.splice(0, particles.current.length - 520)
    }

    function onMove(event: PointerEvent) {
      cursor.current.x = event.clientX
      cursor.current.y = event.clientY
      const hot = Boolean(interactiveTarget(event.target))
      cursor.current.hot = hot
      const door = event.target instanceof Element ? event.target.closest(".nx-door") : null
      if (door instanceof HTMLElement && door.dataset.accent) cursor.current.accent = door.dataset.accent
      else cursor.current.accent = "#e10600"
    }

    function onDown(event: PointerEvent) {
      cursor.current.down = true
      cursor.current.x = event.clientX
      cursor.current.y = event.clientY
      sfx.unlock()
      sfx.play("tap")
      burst(event.clientX, event.clientY, 34, 1)
    }

    function onUp() {
      cursor.current.down = false
    }

    function onOver(event: PointerEvent) {
      if (!interactiveTarget(event.target)) return
      sfx.play("hover")
    }

    function onKey() {
      sfx.unlock()
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("pointerover", onOver, { passive: true })
    window.addEventListener("keydown", onKey, { passive: true })
    window.addEventListener("resize", resize)

    const tick = () => {
      const c = cursor.current
      c.rx += (c.x - c.rx) * 0.2
      c.ry += (c.y - c.ry) * 0.2

      if (fine) {
        const size = c.down ? 30 : c.hot ? 64 : 44
        const spider = c.down ? 24 : c.hot ? 34 : 28
        dot.style.width = `${spider}px`
        dot.style.height = `${spider}px`
        dot.style.transform = `translate3d(${c.x - spider / 2}px, ${c.y - spider / 2}px, 0)`
        dot.style.color = c.accent
        dot.style.filter = `drop-shadow(0 0 8px ${c.accent})`
        ring.style.width = `${size}px`
        ring.style.height = `${size}px`
        ring.style.borderColor = c.accent
        ring.style.background = c.hot ? `${c.accent}29` : "transparent"
        ring.style.transform = `translate3d(${c.rx - size / 2}px, ${c.ry - size / 2}px, 0)`
      }

      for (const el of magnets.current) {
        const rect = el.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const reach = Math.max(rect.width, rect.height) * 0.9 + 40
        const dx = c.x - cx
        const dy = c.y - cy
        const dist = Math.hypot(dx, dy)
        if (dist < reach) {
          const tx = dx * 0.28
          const ty = dy * 0.28
          const currentX = Number(el.dataset.mx || 0)
          const currentY = Number(el.dataset.my || 0)
          const nx = currentX + (tx - currentX) * 0.16
          const ny = currentY + (ty - currentY) * 0.16
          el.dataset.mx = String(nx)
          el.dataset.my = String(ny)
          el.style.transform = `translate3d(${nx}px, ${ny}px, 0)`
        } else if (el.dataset.mx || el.dataset.my) {
          const currentX = Number(el.dataset.mx || 0) * 0.84
          const currentY = Number(el.dataset.my || 0) * 0.84
          if (Math.abs(currentX) < 0.2 && Math.abs(currentY) < 0.2) {
            el.dataset.mx = "0"
            el.dataset.my = "0"
            el.style.transform = ""
          } else {
            el.dataset.mx = String(currentX)
            el.dataset.my = String(currentY)
            el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
          }
        }
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      ctx.globalCompositeOperation = "lighter"
      for (let i = particles.current.length - 1; i >= 0; i -= 1) {
        const p = particles.current[i]
        p.life -= 1
        p.vx *= 0.985
        p.vy = p.vy * 0.985 - 0.02
        p.x += p.vx + Math.sin(p.life * 0.2) * 0.15
        p.y += p.vy
        if (p.life <= 0) {
          particles.current.splice(i, 1)
          continue
        }
        const alpha = p.life / p.max
        ctx.fillStyle = `rgba(225, 6, 0, ${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = "source-over"

      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame.current)
      mo.disconnect()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointerover", onOver)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("resize", resize)
      document.documentElement.classList.remove("nx-cursor")
      dot.remove()
      ring.remove()
      for (const el of magnets.current) el.style.transform = ""
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[95]" aria-hidden />
}

export function playDoorSound() {
  sfx.play("door")
}
