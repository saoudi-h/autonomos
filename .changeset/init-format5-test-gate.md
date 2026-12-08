---
'@autonomos/core': patch
'@autonomos/cli': patch
---

Fix `init` writing the legacy registry layout while declaring artifact format 5: the bootstrap task is now created as `.autonomos/tasks/INIT-01.md`. `status` reports open records that still live only in `TASKS.md`/`ISSUES.md` (run `autonomos migrate`), and the protocol File Map now describes the format-5 layout. Protocol `0.10.1-alpha`.
