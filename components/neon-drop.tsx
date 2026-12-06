"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"

type Drop = { x: number; y: number; r: number; good: boolean; speed: number }

export function NeonDrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [lives, setLives] = useState(3)
  const [running, setRunning] = useState(false)
  const [over, setOver] = useState(false)

  useEffect(() => {
    const saved = Number(localStorage.getItem("nx-neon-best") || 0)
    if (Number.isFinite(saved)) setBest(saved)
  }, [])

  useEffect(() => {
    if (!running) return
    const canvas = canvasRef.current
    if (!canvas) return
    const board: HTMLCanvasElement = canvas
    const context = board.getContext("2d")
    if (!context) return

    const width = 480
    const height = 640
    canvas.width = width
    canvas.height = height
    let player = width / 2
    let frame = 0
    let currentScore = 0
    let currentLives = 3
    const drops: Drop[] = []
    let raf = 0
    const keys = new Set<string>()

    function spawn() {
      const good = Math.random() > 0.22
      drops.push({
        x: 24 + Math.random() * (width - 48),
        y: -16,
        r: good ? 10 : 9,
        good,
        speed: 2.2 + Math.random() * 1.6 + currentScore / 80,
      })
    }

    function onKey(event: KeyboardEvent) {
      if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D"].includes(event.key)) {
        keys.add(event.key.toLowerCase())
        event.preventDefault()
      }
    }
    function offKey(event: KeyboardEvent) {
      keys.delete(event.key.toLowerCase())
    }
    function point(clientX: number) {
      const rect = board.getBoundingClientRect()
      player = ((clientX - rect.left) / rect.width) * width
    }
    function onPointer(event: PointerEvent) {
      point(event.clientX)
    }

    window.addEventListener("keydown", onKey)
    window.addEventListener("keyup", offKey)
    board.addEventListener("pointerdown", onPointer)
    board.addEventListener("pointermove", onPointer)

    function finish() {
      setRunning(false)
      setOver(true)
      setLives(0)
      setBest((value) => {
        const next = Math.max(value, currentScore)
        localStorage.setItem("nx-neon-best", String(next))
        return next
      })
    }

    function tick() {
      frame += 1
      if (keys.has("arrowleft") || keys.has("a")) player -= 7
      if (keys.has("arrowright") || keys.has("d")) player += 7
      player = Math.max(36, Math.min(width - 36, player))
      if (frame % 28 === 0) spawn()

      context!.clearRect(0, 0, width, height)
      context!.fillStyle = "#07070a"
      context!.fillRect(0, 0, width, height)
      context!.strokeStyle = "rgba(225,6,0,0.18)"
      for (let i = 0; i < 8; i += 1) {
        context!.beginPath()
        context!.moveTo(i * 70, height)
        context!.lineTo(width / 2, 180)
        context!.stroke()
      }

      for (let index = drops.length - 1; index >= 0; index -= 1) {
        const drop = drops[index]
        drop.y += drop.speed
        context!.beginPath()
        context!.fillStyle = drop.good ? "#e10600" : "#e0102a"
        context!.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2)
        context!.fill()
        const hit = drop.y > height - 48 && Math.abs(drop.x - player) < 36 + drop.r
        if (hit) {
          drops.splice(index, 1)
          if (drop.good) {
            currentScore += 10
            setScore(currentScore)
          } else {
            currentLives -= 1
            setLives(currentLives)
            if (currentLives <= 0) {
              finish()
              return
            }
          }
        } else if (drop.y > height + 20) {
          drops.splice(index, 1)
          if (drop.good) {
            currentLives -= 1
            setLives(currentLives)
            if (currentLives <= 0) {
              finish()
              return
            }
          }
        }
      }

      context!.fillStyle = "#f4ecdc"
      context!.fillRect(player - 34, height - 36, 68, 12)
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("keyup", offKey)
      board.removeEventListener("pointerdown", onPointer)
      board.removeEventListener("pointermove", onPointer)
    }
  }, [running])

  function start() {
    setScore(0)
    setLives(3)
    setOver(false)
    setRunning(true)
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.16em]">
        <span>Puntos {score}</span>
        <span className="text-gold">Vidas {lives}</span>
        <span className="text-ash">Mejor {best}</span>
      </div>
      <div className="relative overflow-hidden rounded-[28px] border border-gold/30">
        <canvas ref={canvasRef} className="aspect-[3/4] w-full bg-ink touch-none" />
        {!running ? (
          <div className="absolute inset-0 grid place-items-center bg-black/70 p-6 text-center">
            <div>
              <p className="font-script text-3xl text-gold">{over ? "Se acabó" : "Neon Drop"}</p>
              <p className="mt-2 text-sm text-ash">
                Atrapa el oro. Esquiva el rojo. Flechas, A D, o el dedo.
              </p>
              <Button type="button" className="mt-4 h-11 rounded-full px-6 text-[12px] font-bold uppercase tracking-[0.16em]" onClick={start}>
                {over ? "Otra vez" : "Jugar"}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
