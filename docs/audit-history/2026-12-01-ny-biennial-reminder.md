# New York biennial filing reminder
December 1, 2026: added the single 2027 Bonticou Real Assets statement to Notification Center / Business admin. It opens June 1, is due June 30, costs $9 and links to the state filing portal. No HA push, payment, submission, or restart. Separate June 1 iMessage remains enabled.

The live baselines were merged by exact hash; 40 configuration additions and 15 script additions, with no removals. Local YAML syntax and git whitespace checks passed. Live deployment 173335279e9a42b8b2f6b42e36d3d0e4 passed the real config check and script/template reloads. Independent readbacks matched the complete deployed hashes:

- configuration.yaml: b7d221e0424622cb0a69da8fb0ea2800a15fb2c25dcb98a13f814c10fa4893fb
- scripts.yaml: 5231f91b5daab7e16f938effb051d15282be5b2b7755dda71a520855fea4c98d

No authenticated UI readback or input-text reload was performed. Mark filed is guarded until the filing opens and its helper is available; it records dismissal only.


### December 23 Notes review

The live calendar entry, brief, supporting disclosure and actual deadline were inspected in Safari during the complete Notes review. The future completion control was not activated. The previously deployed feature is now committed as a focused dependency of that review; no new payment, filing, renewal or push behavior was introduced. See [the full review](2026-12-23-notes-complete-review.md) for current presentation and verification limits.
