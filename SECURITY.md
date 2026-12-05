# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 2.x | Yes |
| < 2.0 | No. Upgrade: 1.x has biased output, a short default length, and an alphabet validation bug. |

## Reporting a vulnerability

Please do not open a public issue. Report privately through GitHub: **Security → Report a vulnerability** on https://github.com/dhiraj2105/snapid.

Include the affected version, a minimal reproduction, and the impact. You should get a reply within 7 days. Fixes are released as a patch version with a GitHub security advisory.

## Scope

In scope: anything that makes `snapid()` output predictable, biased, or repeated, input that bypasses validation, and supply-chain issues in this repository or its release workflow.

Out of scope: `seededId()` being predictable (that is its documented purpose), and short `size` values chosen by the caller.
