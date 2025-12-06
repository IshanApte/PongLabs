'use client'

import { useEffect, useRef, useState } from 'react'

interface GameState {
  player1: {
    x: number
    y: number
    width: number
    height: number
    speed: number
    score: number
  }
  player2: {
    x: number
    y: number
    width: number
    height: number
    speed: number
    score: number
  }
  ball: {
    x: number
    y: number
    size: number
    velocityX: number
    velocityY: number
    speed: number
  }
}

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 600
const PADDLE_WIDTH = 12
const PADDLE_HEIGHT = 90
const BALL_SIZE = 10
const PADDLE_SPEED = 5
// 300 pixels/second = 5 pixels/frame at 60fps
const INITIAL_BALL_SPEED = 300 / 60 // 5 pixels per frame

const WINNING_SCORE = 3

export default function PongCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [player1Score, setPlayer1Score] = useState(0)
  const [player2Score, setPlayer2Score] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [winner, setWinner] = useState<'player1' | 'player2' | null>(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const gameStateRef = useRef<GameState>({
    player1: {
      x: 10,
      y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT,
      speed: PADDLE_SPEED,
      score: 0,
    },
    player2: {
      x: CANVAS_WIDTH - 10 - PADDLE_WIDTH,
      y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT,
      speed: PADDLE_SPEED,
      score: 0,
    },
    ball: {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      size: BALL_SIZE,
      velocityX: INITIAL_BALL_SPEED,
      velocityY: INITIAL_BALL_SPEED,
      speed: INITIAL_BALL_SPEED,
    },
  })
  const keysRef = useRef<{ [key: string]: boolean }>({})
  const animationFrameRef = useRef<number | undefined>(undefined)

  const resetBall = () => {
    const state = gameStateRef.current
    state.ball.x = CANVAS_WIDTH / 2
    state.ball.y = CANVAS_HEIGHT / 2
    state.ball.speed = INITIAL_BALL_SPEED
    // Random direction with speed magnitude
    const angle = (Math.random() * 2 - 1) * Math.PI * 0.3 // Random angle between -54 and 54 degrees
    state.ball.velocityX = (Math.random() > 0.5 ? 1 : -1) * Math.cos(angle) * INITIAL_BALL_SPEED
    state.ball.velocityY = Math.sin(angle) * INITIAL_BALL_SPEED
  }

  const startGame = () => {
    setGameStarted(true)
    resetBall()
  }

  const resetGame = () => {
    const state = gameStateRef.current
    state.player1.score = 0
    state.player2.score = 0
    state.player1.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2
    state.player2.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2
    setPlayer1Score(0)
    setPlayer2Score(0)
    setGameOver(false)
    setWinner(null)
    resetBall()
  }

  const update = () => {
    if (!gameStarted || gameOver) return

    const state = gameStateRef.current
    const keys = keysRef.current

    // Player 1 movement (W/S or Arrow Up/Down)
    if (keys['w'] || keys['W'] || keys['ArrowUp']) {
      state.player1.y = Math.max(0, state.player1.y - state.player1.speed)
    }
    if (keys['s'] || keys['S'] || keys['ArrowDown']) {
      state.player1.y = Math.min(
        CANVAS_HEIGHT - state.player1.height,
        state.player1.y + state.player1.speed
      )
    }

    // Scripted AI Opponent (Player 2) - follows ball with slight delay/imperfection
    const ballCenterY = state.ball.y + state.ball.size / 2
    const paddleCenterY = state.player2.y + state.player2.height / 2
    const diff = ballCenterY - paddleCenterY
    
    // Only move if difference is significant (adds imperfection)
    if (Math.abs(diff) > 5) {
      if (diff > 0) {
        // Move down (ball is below paddle center)
        state.player2.y = Math.min(
          CANVAS_HEIGHT - state.player2.height,
          state.player2.y + state.player2.speed * 0.85 // 85% speed for imperfection
        )
      } else {
        // Move up (ball is above paddle center)
        state.player2.y = Math.max(
          0,
          state.player2.y - state.player2.speed * 0.85
        )
      }
    }

    // Update ball position
    state.ball.x += state.ball.velocityX
    state.ball.y += state.ball.velocityY

    // Ball collision with top and bottom walls
    if (state.ball.y <= 0 || state.ball.y + state.ball.size >= CANVAS_HEIGHT) {
      state.ball.velocityY = -state.ball.velocityY
      state.ball.y = Math.max(0, Math.min(CANVAS_HEIGHT - state.ball.size, state.ball.y))
    }

    // Ball collision with paddles
    // Player 1 paddle (left)
    if (
      state.ball.x <= state.player1.x + state.player1.width &&
      state.ball.x >= state.player1.x &&
      state.ball.y + state.ball.size >= state.player1.y &&
      state.ball.y <= state.player1.y + state.player1.height
    ) {
      // Calculate hit position (0 = top of paddle, 1 = bottom)
      const hitPos = (state.ball.y - state.player1.y) / state.player1.height
      // Angle based on hit position
      const angle = (hitPos - 0.5) * Math.PI * 0.6
      
      // Increase speed by 5% on each collision
      state.ball.speed *= 1.05
      
      // Set new velocity based on angle and current speed
      state.ball.velocityX = Math.abs(Math.cos(angle)) * state.ball.speed
      state.ball.velocityY = Math.sin(angle) * state.ball.speed
      state.ball.x = state.player1.x + state.player1.width
    }

    // Player 2 paddle (right)
    if (
      state.ball.x + state.ball.size >= state.player2.x &&
      state.ball.x + state.ball.size <= state.player2.x + state.player2.width &&
      state.ball.y + state.ball.size >= state.player2.y &&
      state.ball.y <= state.player2.y + state.player2.height
    ) {
      const hitPos = (state.ball.y - state.player2.y) / state.player2.height
      const angle = (hitPos - 0.5) * Math.PI * 0.6
      
      // Increase speed by 5% on each collision
      state.ball.speed *= 1.05
      
      // Set new velocity based on angle and current speed
      state.ball.velocityX = -Math.abs(Math.cos(angle)) * state.ball.speed
      state.ball.velocityY = Math.sin(angle) * state.ball.speed
      state.ball.x = state.player2.x - state.ball.size
    }

    // Score points (only if game is not over and no player has won yet)
    if (state.ball.x < 0 && !gameOver && state.player2.score < WINNING_SCORE) {
      state.player2.score++
      setPlayer2Score(state.player2.score)
      state.ball.speed = INITIAL_BALL_SPEED
      if (state.player2.score >= WINNING_SCORE) {
        setGameOver(true)
        setWinner('player2')
        // Stop the ball when game ends
        state.ball.velocityX = 0
        state.ball.velocityY = 0
      } else {
        resetBall()
      }
    }
    if (state.ball.x > CANVAS_WIDTH && !gameOver && state.player1.score < WINNING_SCORE) {
      state.player1.score++
      setPlayer1Score(state.player1.score)
      state.ball.speed = INITIAL_BALL_SPEED
      if (state.player1.score >= WINNING_SCORE) {
        setGameOver(true)
        setWinner('player1')
        // Stop the ball when game ends
        state.ball.velocityX = 0
        state.ball.velocityY = 0
      } else {
        resetBall()
      }
    }
  }

  const draw = (ctx: CanvasRenderingContext2D) => {
    const state = gameStateRef.current

    // Clear canvas with black
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    // Draw start screen message
    if (!gameStarted) {
      ctx.fillStyle = '#ffffff'
      ctx.font = '32px "Courier New", monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

    }


    // Draw top and bottom border lines
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, CANVAS_WIDTH, 2)
    ctx.fillRect(0, CANVAS_HEIGHT - 2, CANVAS_WIDTH, 2)

    // Draw dashed center line
    const dashHeight = 20
    const dashGap = 10
    const centerX = CANVAS_WIDTH / 2
    let y = 0
    while (y < CANVAS_HEIGHT) {
      ctx.fillRect(centerX - 1, y, 2, dashHeight)
      y += dashHeight + dashGap
    }

    // Draw paddles
    ctx.fillRect(
      state.player1.x,
      state.player1.y,
      state.player1.width,
      state.player1.height
    )
    ctx.fillRect(
      state.player2.x,
      state.player2.y,
      state.player2.width,
      state.player2.height
    )

    // Draw ball (square)
    ctx.fillRect(
      state.ball.x,
      state.ball.y,
      state.ball.size,
      state.ball.size
    )
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = CANVAS_WIDTH
    canvas.height = CANVAS_HEIGHT

    // Keyboard event handlers
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key] = true
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    // Game loop
    const gameLoop = () => {
      update()
      draw(ctx)
      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }

    // Only start game loop if game has started
    if (gameStarted) {
      gameLoop()
    } else {
      // Draw initial screen
      draw(ctx)
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [gameStarted])

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          width: CANVAS_WIDTH,
          margin: '0 auto 10px',
          fontSize: '32px',
          fontFamily: 'Courier New, monospace',
          fontWeight: 'bold',
          visibility: gameStarted ? 'visible' : 'hidden',
          height: '42px', // Reserve space to prevent layout shift
        }}
      >
        <div>{player1Score}</div>
        <div>{player2Score}</div>
      </div>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <canvas
          ref={canvasRef}
          style={{
            border: '2px solid #ffffff',
            display: 'block',
            margin: '0 auto',
          }}
        />
        {!gameStarted && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              border: '2px solid #ffffff',
              gap: '20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '15px',
              }}
            >
              <div
                style={{
                  fontFamily: 'Courier New, monospace',
                  fontSize: '18px',
                  color: '#ffffff',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  marginBottom: '10px',
                }}
              >
                Difficulty
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                }}
              >
                {(['easy', 'medium', 'hard'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    style={{
                      padding: '10px 20px',
                      fontFamily: 'Courier New, monospace',
                      fontSize: '14px',
                      backgroundColor: difficulty === level ? '#ffffff' : '#000000',
                      color: difficulty === level ? '#000000' : '#ffffff',
                      border: '2px solid #ffffff',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      fontWeight: 'bold',
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={startGame}
              style={{
                padding: '12px 24px',
                fontFamily: 'Courier New, monospace',
                fontSize: '16px',
                backgroundColor: '#ffffff',
                color: '#000000',
                border: '2px solid #ffffff',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                fontWeight: 'bold',
                marginTop: '10px',
              }}
            >
              Start Game
            </button>
          </div>
        )}
        {gameOver && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              border: '2px solid #ffffff',
              gap: '20px',
            }}
          >
            <div
              style={{
                fontFamily: 'Courier New, monospace',
                fontSize: '32px',
                color: '#ffffff',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                fontWeight: 'bold',
                marginBottom: '10px',
              }}
            >
              {winner === 'player1' ? 'Player Won' : 'AI Won'}
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '15px',
              }}
            >
              <div
                style={{
                  fontFamily: 'Courier New, monospace',
                  fontSize: '18px',
                  color: '#ffffff',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  marginBottom: '10px',
                }}
              >
                Difficulty
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                }}
              >
                {(['easy', 'medium', 'hard'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    style={{
                      padding: '10px 20px',
                      fontFamily: 'Courier New, monospace',
                      fontSize: '14px',
                      backgroundColor: difficulty === level ? '#ffffff' : '#000000',
                      color: difficulty === level ? '#000000' : '#ffffff',
                      border: '2px solid #ffffff',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      fontWeight: 'bold',
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={resetGame}
              style={{
                padding: '12px 24px',
                fontFamily: 'Courier New, monospace',
                fontSize: '16px',
                backgroundColor: '#ffffff',
                color: '#000000',
                border: '2px solid #ffffff',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                fontWeight: 'bold',
                marginTop: '10px',
              }}
            >
              Restart Game
            </button>
          </div>
        )}
      </div>
      <div
        style={{
          marginTop: '15px',
          fontSize: '12px',
          fontFamily: 'Courier New, monospace',
          textAlign: 'center',
          color: '#ffffff',
          lineHeight: '1.8',
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
          First to three wins
        </div>
        <div>Player 1: W/S or ↑/↓</div>
        <div>Player 2: AI (Automatic)</div>
      </div>
    </div>
  )
}

