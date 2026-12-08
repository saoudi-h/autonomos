## [ISSUE-b190] `close` leaves the closed record's line behind in the legacy registry

- **Type:** problem
- **Status:** open
- **Evidence:** In artifact format 5, `autonomos close <ID>` deletes the open
  record file and writes the closed file, but a matching line left in the legacy
  `TASKS.md`/`ISSUES.md` (e.g. by `migrate`, which keeps registry copies) stays
  behind. Observed twice on 2026-12-08: this repository's stale PROTO-25/PROTO-29
  lines, and communications COMM-3a65, whose `[/]` legacy line survived its
  closure. The new strict check then reports the closed ID as an open record
  living only in the registry — and following its advice (`migrate`) would
  resurrect the closed record as an open file. The only remedy today is hand
  removal of the legacy line.
- **Impact:** Every format-5 closure in a migrated project can leave strict
  status red or tempt a resurrecting migration. The manual cleanup is exactly
  the kind of invisible step the format was meant to remove.
- **Desired outcome:** `close` also removes the matching entry from the legacy
  registry when one exists (both kinds), so a closed record exists exactly once,
  in `archive/closed/`. Projects whose registry line was already removed by hand
  are unaffected.
- **Constraints:** Content-preserving: removing the legacy copy loses nothing,
  the closed file carries the full text. No change for format < 5 projects.
- **Related:** ISSUE-0050 (strict registry check), PROTO-d444, COMM-3a65
  (communications migration worklog).
