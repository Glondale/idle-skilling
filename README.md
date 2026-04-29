# idle-skilling

Incremental game foundation with a content-driven architecture inspired by Melvor-style design.

Current phase: content-driven skill shells with source-owned items/actions, startup validation, and scalable progression systems.

## Core Principles

1. Every skill is self-contained under src/content/skills/<skill-name>/.
2. IDs are namespaced as skill:type/localId.
3. High-level registries are populated from skill content, not hardcoded screens.
4. UI screens are shells that render registry data.
5. Validation runs at startup to catch duplicate IDs and bad references.
6. Gathering skills own their items and actions, even when those actions grant XP to a crafting shell.

## Current Structure

- src/core/types.ts: canonical contracts for skills, items, locations, creatures, actions.
- src/core/progression/levels.ts: RuneScape-style XP thresholds up to level 99.
- src/core/validation/validateContent.ts: startup integrity checks.
- src/core/registry/buildSkillRegistry.ts: auto-loads all skill.ts modules with import.meta.glob.
- src/core/registry/buildInventoryRegistry.ts: item lookup registry.
- src/core/registry/buildTravelRegistry.ts: default + skill locations.
- src/core/registry/buildCombatRegistry.ts: combat actions and creatures.
- src/core/state/gameState.ts: player state, travel checks, item consumption, and action execution.
- src/core/runtime.ts: orchestrates loading, validation, and registry creation.
- src/ui/screens: Skills, Inventory, Travel, and skill play shell screens.
- src/content/skills/mining: expanded gathering skill with ore progression, source-owned smithing recipes, and mining zones.
- src/content/skills/woodcutting: gathering skill with source-owned crafting/fletching recipes.
- src/content/skills/crafting: crafting shell that displays actions routed to crafting XP.
- src/content/skills/smithing: smithing shell that displays source-owned smithing recipes.
- src/content/skills/fletching: fletching shell for ranged crafting loops.
- src/content/skills/cooking: cooking shell placeholder for future food preparation loops.
- src/content/templates/skillTemplate.ts: copy-first template for new skills.

## Content Model

- Skills are discovered automatically from src/content/skills/**/skill.ts.
- Items remain owned by the source skill namespace that produces or discovers them.
- Actions may set xpSkillId to grant XP to a different shell skill.
- Crafting tabs do not own recipes directly; they render actions that target their shell skill.
- Item requirements are checked before an action starts and consumed when it completes.

Example:

- Mining owns copper ore, copper bars, and copper swords.
- Mining also owns the smelt/forge actions for those items.
- Those recipe actions set xpSkillId: smithing:skill/core.
- The Smithing tab renders them because it polls globally for smithing-targeted actions.

## Current Skills

- Mining: level 1-99 RuneScape-style progression with one mining action per ore tier and high-tier zones through dragonsteel.
- Woodcutting: gathering loop plus source-owned crafting/fletching recipes.
- Crafting: shell skill that displays crafting-routed actions.
- Smithing: shell skill that displays smithing-routed actions.
- Fletching: shell skill that displays fletching-routed actions.
- Cooking: shell skill placeholder.

## Commands

- npm run dev
- npm run build
- npm run test

## How To Add A New Skill

1. Create a folder in src/content/skills/<your-skill>/.
2. Add files for items, locations, creatures (optional), actions, and skill.
3. Export default SkillDefinition from skill.ts.
4. Use namespaced IDs tied to the skill namespace.
5. If actions should level a different shell skill, set action.xpSkillId.
6. Ensure cross references point to valid IDs.
7. Run npm run test and npm run dev.

No central registry files need manual edits because skill modules are discovered automatically.

## How To Add A Shell Skill

1. Create src/content/skills/<shell-skill>/skill.ts.
2. Set kind: 'crafting' or another shell-appropriate kind.
3. Leave items, locations, creatures, and actions empty unless the shell truly owns content.
4. Point source-skill actions at the shell by setting xpSkillId to the shell skill ID.
5. Run npm run test and npm run dev.

## Naming Rules

- Skill ID: myskill:skill/core
- Item ID: myskill:item/oak-log
- Location ID: myskill:location/forest-edge
- Creature ID: myskill:creature/wolf
- Action ID: myskill:action/chop-oak

Owned content should stay namespaced to the source skill, even when xpSkillId points to a different shell.

## Notes On Progression

- Level thresholds use a RuneScape-style XP curve up to 99.
- Mining currently has one action per ore type, not one action per level.
- Recipe visibility in shell tabs is based on global action routing, not local action arrays.

## Next Expansion Track

1. Add more source-owned recipes to mining, woodcutting, and future gathering skills.
2. Expand crafting shells with grouped recipe views such as smelting vs forging.
3. Add combat or utility skills once their content ownership model is defined.
4. Add more save migrations when schema changes are introduced.
