# Production Roadmap

| Milestone | Objective and deliverables | Dependencies | Acceptance criteria / must not change |
| --- | --- | --- |
| 1. Visual identity | final grid, palette, one matched asset test kit | design docs approved | Work Yard uses one visual language; no story logic changes |
| 2. Player controller | acceleration, variable jump, coyote/buffer prototype | movement spec | stable traversal across current routes; do not alter objectives |
| 3. Animation/motion | Kern/Mica sheets, state machine, restrained effects | sprite contract | every locomotion state transitions cleanly; do not change collision boxes without review |
| 4. Interaction | focus feedback, priority, persistent state audit | existing manager | one `E` contract works in all scenes; no duplicate managers |
| 5. UX/UI | readable panels, accessibility settings, save feedback | menu/UI spec | menus and in-world UI remain keyboard operable |
| 6. Work Yard slice | authored terrain/props, route readability, choice feedback | 1–5 | full Chapter One playable beginning-to-end; preserve narrative beats |
| 7. Wilderness | trail landmarks, companion recovery, side mission polish | 2–6 | camp/compass path and return work reliably |
| 8. Ancient Ruins | matched tiles, puzzle feedback, door timing | 2–6 | pressure/alignment/core chain is readable and backtrackable |
| 9. Future kingdoms | new regions only after slice is stable | 6–8 | each area has a scoped design brief and asset list |
| 10. Final polish | audio, performance, accessibility, regression testing | all prior | target hardware test, save migration test, accessibility checklist |

Each milestone requires a manual review build, a fresh-save route test, a loaded-save route test, and a check that new art has not obscured interaction/collision feedback. Do not commit or expand content automatically as part of this roadmap.
