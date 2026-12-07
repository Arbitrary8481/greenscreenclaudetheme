import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// A 5250-style green screen: green phosphor on black glass. Dark only, since
// these terminals never had a light mode.
const GREEN = '#3dff6e'
const WHITE = '#e8ffe8' // high-intensity text, used for headings
const TURQUOISE = '#40e0d0'
const BLACK = '#010702'

const { theme, problems } = makeColors({
  label: 'Green Screen',
  only: 'dark',
  // The five-color 5250 palette: turquoise, red, green, yellow, pink.
  roles: { accent: TURQUOISE, danger: '#ff3b3b', success: '#33ff66', warning: '#ffe14d', pro: '#ff66cc' },
  dark: {
    gray: {
      anchors: {
        'surface-0': BLACK,
        'surface-1': '#031006',
        'surface-2': '#05160a',
        'surface-3': '#081c0d',
        'text-primary': GREEN,
        'text-secondary': '#2fd35a',
        'text-muted': '#24a847',
      },
    },
  },
})

// Every row is a square, mono field on solid black, so the phosphor reads.
const field: ThemeMessageRule = {
  color: GREEN,
  fontFamily: ['mono'],
  backgroundColor: '#010702f2',
  radius: 0,
  shadow: 'none',
  padding: 12,
}

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
  .roll { animation: roll 14s linear infinite; }
  @keyframes roll { from { transform: translateY(-160px); } to { transform: translateY(1160px); } }
  .cur { animation: blink 1.6s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  .hdr { font-family: monospace; font-size: 22px; fill: #3dff6e; opacity: 0.55; }
  .hi { fill: #e8ffe8; opacity: 0.6; }
</style>
<defs>
  <radialGradient id="glow" cx="50%" cy="50%" r="75%">
    <stop offset="0" stop-color="#0b2a12"/>
    <stop offset="0.6" stop-color="#041208"/>
    <stop offset="1" stop-color="#000000"/>
  </radialGradient>
  <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse">
    <rect width="4" height="2" fill="#000000" opacity="0.45"/>
  </pattern>
  <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3dff6e" stop-opacity="0"/>
    <stop offset="0.5" stop-color="#3dff6e" stop-opacity="0.05"/>
    <stop offset="1" stop-color="#3dff6e" stop-opacity="0"/>
  </linearGradient>
</defs>
<!-- tube glow -->
<rect width="1600" height="1000" fill="url(#glow)"/>
<!-- slow refresh band -->
<rect class="roll" x="0" y="0" width="1600" height="160" fill="url(#bar)"/>
<!-- screen header -->
<text class="hdr" x="40" y="48">MAIN</text>
<text class="hdr hi" x="800" y="48" text-anchor="middle">Claude Main Menu</text>
<text class="hdr" x="1560" y="48" text-anchor="end">System:  CLAUDE</text>
<text class="hdr" x="40" y="80">Select one of the following:</text>
<rect class="cur" x="40" y="94" width="13" height="4" fill="#3dff6e" opacity="0.6"/>
<!-- scanlines -->
<rect width="1600" height="1000" fill="url(#lines)"/>
</svg>`

const BACKDROP = { scene: 'green-screen', glass: { blur: 0, tint: '#010702', opacity: 0.82 } } as const

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: BACKDROP,
  overrideColorScheme: 'dark',
  style: {
    Text: { color: GREEN, fontFamily: ['mono'], fontSize: 15, lineHeight: 22, letterSpacing: 0.5 },
    Heading: { color: WHITE, fontFamily: ['mono'], fontWeight: 'bold' },
    // The person's input: a reverse-image field outlined in green.
    UserMessage: { ...field, borderColor: GREEN, borderWidth: 1 },
    AssistantMessage: { ...field, paddingX: 4 },
    ToolUse: { color: TURQUOISE, fontFamily: ['mono'], backgroundColor: '#010702f2', radius: 0, paddingX: 8 },
  },
  sound: {
    // The hum and faint hiss of a warm tube.
    ambience: {
      layers: [
        { wave: 'sine', notes: [60], drone: true, gain: 0.08 },
        { wave: 'pink', drone: true, gain: 0.03, filter: { type: 'lowpass', hz: 900 } },
      ],
    },
    cues: {
      // A buckling-spring keystroke, then the 5250 alarm tone, kept soft.
      send: { layers: [{ wave: 'white', gain: 0.25, attack: 0.002, release: 0.04, filter: { type: 'bandpass', hz: 2400 } }] },
      tool: { layers: [{ wave: 'crackle', gain: 0.12, attack: 0.002, release: 0.03 }] },
      done: { layers: [{ wave: 'square', notes: ['A5'], gain: 0.08, attack: 0.005, release: 0.12, filter: { type: 'lowpass', hz: 2500 } }] },
      ask: { layers: [{ wave: 'square', notes: ['A5', 'A5'], step: 0.18, gain: 0.08, release: 0.1, filter: { type: 'lowpass', hz: 2500 } }] },
      error: { layers: [{ wave: 'square', notes: ['E4', 'C4'], step: 0.2, gain: 0.1, release: 0.18, filter: { type: 'lowpass', hz: 1800 } }] },
      click: { layers: [{ wave: 'white', gain: 0.2, attack: 0.002, release: 0.03, filter: { type: 'bandpass', hz: 2400 } }] },
    },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      // An older build may refuse `style` or `sound`: fall back to colors and scene.
      $.ui.log(String(error))
      set = await $.theme.set({ colors: theme, backdrop: BACKDROP, overrideColorScheme: 'dark' })
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'green-screen') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A green phosphor terminal screen with scanlines" />
  })
}
