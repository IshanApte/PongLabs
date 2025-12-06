# Pong Frontend Prototype

An authentic HTML5 canvas Pong game built with Next.js, featuring a retro 1970s arcade aesthetic with white shapes on a pure black background.

## Features

- **Authentic Pong Gameplay**: Human vs AI paddle with classic physics
- **Retro Visuals**: Pure black background (#000000) with white elements, square ball, dashed center line
- **Fixed Canvas**: 800×600px (4:3 aspect ratio) for authentic feel
- **AI Paddle**: Scripted AI that follows the ball with intentional imperfection
- **UI Panels**: 
  - AI Level selector (Easy/Medium/Hard - placeholder)
  - Statistics charts panel (placeholder)

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Controls

- **Player 1 (Left Paddle)**: 
  - W / S keys
  - Arrow Up / Arrow Down keys
- **Player 2 (Right Paddle)**: AI-controlled (automatic)

## Technical Details

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Canvas**: HTML5 Canvas with pixelated rendering
- **Rendering**: All elements drawn with `fillRect()` - no gradients, shadows, or anti-aliasing
- **Game Loop**: `requestAnimationFrame` for 60fps smooth gameplay

## Project Structure

```
app/
  components/
    PongCanvas.tsx    # Main game canvas component
    AIPanel.tsx       # AI difficulty selector panel
    ChartsPanel.tsx   # Statistics charts panel
  layout.tsx          # Root layout
  page.tsx            # Main game page
  globals.css         # Global styles
```

## Future Enhancements

- Connect AI level selector to actual difficulty settings
- Implement real statistics tracking and charts
- Add training data collection for AI model
- Multiplayer support

