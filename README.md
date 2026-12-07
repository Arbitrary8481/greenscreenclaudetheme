# Green Screen theme for Claude

A Claude Code mod that makes the Claude desktop and mobile apps look like a 1980s midrange green-screen (5250-style) terminal: green phosphor monospace text on black glass, a scanline backdrop with a slow refresh band and a blinking cursor, square input fields, and the classic five-color palette (green, white, turquoise, yellow, red, pink). In the desktop app, press the speaker in the session's title bar for an optional tube hum, key clicks and soft terminal beeps.

The terminal and editor extensions draw no themes, so it shows only in the desktop and mobile apps.

## Install

At the prompt of a Claude Code session:

```
/plugin install green-screen --marketplace Arbitrary8481/greenscreenclaudetheme
```

From a shell:

```bash
claude plugin install green-screen --marketplace Arbitrary8481/greenscreenclaudetheme
```

Answer `y` to add the marketplace, then pick a scope (user scope makes it your default everywhere).

To turn it off, disable or uninstall the `green-screen` plugin with `/plugin`.
