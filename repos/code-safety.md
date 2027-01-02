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
oxc-project/oxc | Very fast JavaScript linter and formatter; Your own rules as checks | MIT
qodo-ai/pr-agent | AI review of a GitHub pull request; Second look before merging | MIT

## Keeping to the plan
github/spec-kit | Spec, plan and task steps for coding agents; Stopping drift from your intent | MIT

## Do the tests work
stryker-mutator/stryker-js | Plants bugs to see if your tests notice; Proving tests are worth having | Apache
antithesishq/bombadil | Clicks through a web page at random until a rule breaks; Bugs nobody thought of | MIT
vitest-dev/vitest | Test runner for JavaScript; Web games and Electron | MIT
sharkdp/hyperfine | Times a command before and after a change; Proof it got faster | MIT or Apache
poteto/verification-skill-example | Example map of everything a user can do, for an agent to test; Shape to copy | none
