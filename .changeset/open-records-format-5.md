---
'@autonomos/core': minor
'@autonomos/cli': minor
---

Add artifact format 5 (shipped with format 4 in protocol 0.10.0-alpha): open tasks and issues live in one file each under `.autonomos/tasks/` and `issues/`, with collision-free IDs from `autonomos new-id <PREFIX>` and compact on-demand views via `autonomos tasks` and `autonomos issues`. `autonomos migrate` converts current registries without losing content; `autonomos close` removes the open record file. Parallel branches no longer append to the same registry line when creating or closing work.
