---
'@autonomos/core': patch
'@autonomos/cli': patch
---

Fix `autonomos close` in artifact format 5 leaving the closed record's line behind in the legacy `TASKS.md`/`ISSUES.md` registry. The legacy copy is now removed with the record, so the closed record exists only under `archive/closed/` and strict status stays clean without hand cleanup.
