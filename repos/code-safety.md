# code-safety: owner/repo | what; use | license

## Secrets
betterleaks/betterleaks | Secret scanner from the Gitleaks author; Catching keys before a push | MIT
gitleaks/gitleaks | Older, widely used secret scanner, now security fixes only; Pre-commit checks | MIT
trufflesecurity/trufflehog | Finds leaked secrets and checks if they work; Auditing old history | AGPL

## Packages
DataDog/guarddog | Flags malicious npm and PyPI packages; Run before installing what an AI suggests | Apache
google/osv-scanner | Lists known vulnerabilities in dependencies; Release checks. Does not prove a package is safe | Apache

## Code checks
semgrep/semgrep | Searches code for bugs and security patterns; Reviewing AI code | LGPL
biomejs/biome | Linter and formatter for JS and TS; Web games and Electron | MIT or Apache
eslint/eslint | JavaScript linter; Catching mistakes | MIT
astral-sh/ruff | Python linter and formatter; Scripts and Blender tools | MIT

## Keeping to the plan
github/spec-kit | Spec, plan and task steps for coding agents; Stopping drift from your intent | MIT
