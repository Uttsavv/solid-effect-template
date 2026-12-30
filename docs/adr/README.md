# Architecture decision records

Decisions that would otherwise live in code comments live here. Each record
states the current decision. While this is a template, records are edited in
place, so there are no amendments to chase. Once a project starts from it,
treat records as history: when a decision changes, add a record that
supersedes the old one and update the old one's status.

Design rules (motion, tables, colour, responsive) are sections in
`docs/design-system.md`, not new records. Gaps in the numbering are records
folded into others.

Template: copy `0000-template.md`.

| #    | Decision                                                                                     | Status   |
| ---- | -------------------------------------------------------------------------------------------- | -------- |
| 0001 | [Stack](0001-stack.md)                                                                       | Accepted |
| 0002 | [No code comments](0002-no-code-comments.md)                                                 | Accepted |
| 0003 | [Canonical log lines and tracing](0003-canonical-logs.md)                                    | Accepted |
| 0004 | [Security model](0004-security.md)                                                           | Accepted |
| 0005 | [Shared contract and typed client](0005-contract.md)                                         | Accepted |
| 0007 | [Database and auth schema](0007-database.md)                                                 | Accepted |
| 0008 | [Deployment topology](0008-deployment.md)                                                    | Accepted |
| 0009 | [Deep modules and tracer bullets](0009-design-principles.md)                                 | Accepted |
| 0010 | [Accessibility](0010-accessibility.md)                                                       | Accepted |
| 0011 | [Internationalisation](0011-i18n.md)                                                         | Accepted |
| 0012 | [Feature folders](0012-feature-folders.md)                                                   | Accepted |
| 0013 | [Feature flags and usage](0013-feature-flags.md)                                             | Accepted |
| 0015 | [Development lab](0015-dev-lab.md)                                                           | Accepted |
| 0016 | [Per-domain config, env parity and setup](0016-config-and-setup.md)                          | Accepted |
| 0018 | [Design system](0018-design-system.md)                                                       | Accepted |
| 0020 | [Forms before hydration and ended sessions](0020-forms-before-hydration-and-session-ends.md) | Accepted |
| 0021 | [Effect diagnostics fail the type check](0021-effect-diagnostics.md)                         | Accepted |
