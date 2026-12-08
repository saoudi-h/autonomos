---
'@autonomos/core': minor
'@autonomos/cli': minor
---

Add artifact format 4 and protocol 0.10.0-alpha: closing a task or issue writes one file under `.autonomos/archive/closed/tasks/` or `issues/` instead of appending to a shared registry, so parallel branches no longer conflict. `autonomos migrate` converts existing closed records without losing content and stays rerunnable; `autonomos closed <ID>` and `autonomos status --recent N` read both layouts with a bounded output.
