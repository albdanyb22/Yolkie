---
name: ds-microinteractions
description: >-
  Analyzes a screen for missing press, sheet, tab, and toast feedback, then
  implements that motion by following the figma-implement-motion skill and
  Yolky tokens. Use when the user asks for microinteractions, motion, press
  feedback, sheet transitions, tab changes, or toast enter and exit in this app.
---

# Yolky microinteractions

Analyze first. Write no motion until the analysis below is done. Implementation belongs to the existing `figma-implement-motion` skill. Read that skill and follow it. Do not restate or replace its workflow.

Skill path: `~\.cursor\plugins\cache\cursor-public\figma\f0493295acf5f7cbdebcbcc483c06de814420cb1\skills-figquery\figma-implement-motion\SKILL.md`

## Analysis

For the surface the user named, or the screen open in the conversation:

1. Name the class: press, sheet, tab, or toast.
2. Read the component and its callers. Note motion that already exists (CSS transition, keyframes, pointer handlers).
3. Read `components/ui/button.css` before touching press. Hover and active already live on `.ds-button[data-state="Default"]`. Do not add a second press treatment on `Button` or `IconButton`.
4. Check `app/globals.css` and `styles/tokens.css` for a duration or easing variable. If none matches, stop and take the token from Figma. Do not invent milliseconds, cubic-bezier values, or local constants.
5. If the user gave a Figma URL, or the node is animated, timing comes from that file. Hand the edit to `figma-implement-motion`.

Write these four lines before editing:

- Surface and file
- Motion already present
- Token to use, or the Figma token that is missing
- What `figma-implement-motion` must apply

## Implementation

Read `figma-implement-motion` in full before editing. That skill owns `get_design_context`, `get_motion_context`, snippet fidelity, and `prefers-reduced-motion`.

This repo adds these constraints:

- Import UI only from `components/ui`.
- Use visual values only through CSS variables in `app/globals.css`.
- Do not add button markup. Press stays on `Button` and `IconButton` state tokens.
- Sheets live in `components/ui/bottom-sheet.tsx`. Tabs live in `components/ui/tab.tsx`. Toasts live in `components/ui/toast.tsx`.
- Forced `state` is for the gallery. Interactive pages stay on `Default`.
- Honor `prefers-reduced-motion` the same way `components/fridge/splash-screen.tsx` and `components/fridge/nearby-deck.tsx` already do.
- After one interaction works, verify it in the browser before copying it to other nodes.

## When Figma has no motion

If the analysis finds no Figma node and no motion token, stop and ask for the frame. Do not approximate duration or easing.
