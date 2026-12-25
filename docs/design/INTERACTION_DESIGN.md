# Interaction Design Specification

## Standard contract

Use the existing `InteractionManager` as the single selection authority. Every target exposes a stable position, radius, prompt, enabled state, and `interact(player)` callback. The closest eligible target wins; priority ties should favour critical quest targets, then NPCs, then optional discoveries.

## Player-facing rules

- One verb: `E` interacts, advances dialogue, confirms contextual actions, and dismisses memory panels.
- Standard range: 88–112 px for people/small props; up to 140 px for a large mechanism.
- Prompt placement: bottom-centre, above the status bar; one line, imperative, no duplicate instructions.
- Focus: use a quiet amber/cyan rim or icon; disabled targets never show an active prompt.
- Lock: dialogue, choices, memories, cinematic transition, and pause must clear active prompts and block new interaction.

## State, feedback, and persistence

An interaction must either open dialogue, alter a puzzle/door state, record a discovery, or explicitly decline. It must not silently fail after displaying a prompt. One-shot story interactions record their completion in serializable game/story state; visual objects rebuild from that state during scene restoration. A successful action immediately clears the prompt, then the ensuing UI owns input.

## Current audit

The existing manager already validates target shape, selects the nearest target, and clears prompts during blocked states. Add explicit priority and visual focus only after the asset/UI pass; do not create scene-specific interaction managers.
