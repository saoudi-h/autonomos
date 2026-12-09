---
'@autonomos/core': patch
'@autonomos/cli': patch
---

Fix format-5 `close` generating one `../` too many in relocated worklog links (links now resolve from the open-record file's own directory), and document in the protocol that the latest published CLI must be installed before `update`/`migrate`, since an older CLI refreshes artifacts to its own older protocol. Protocol `0.10.3-alpha`.
