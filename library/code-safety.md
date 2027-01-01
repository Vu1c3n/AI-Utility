<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Code safety

Catching secrets, bad packages and mistakes in code. 10 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)

**Jump to:** [Secrets](#secrets), [Packages](#packages), [Code checks](#code-checks), [Keeping to the plan](#keeping-to-the-plan)


## Secrets

- **[betterleaks](https://github.com/betterleaks/betterleaks)** by betterleaks<br>Secret scanner from the Gitleaks author.<br>Good for: catching keys before a push.<br>**Open** (MIT)

- **[gitleaks](https://github.com/gitleaks/gitleaks)** by gitleaks<br>Older, widely used secret scanner, now security fixes only.<br>Good for: pre-commit checks.<br>**Open** (MIT)

- **[trufflehog](https://github.com/trufflesecurity/trufflehog)** by trufflesecurity<br>Finds leaked secrets and checks if they work.<br>Good for: auditing old history.<br>**Share-alike** (AGPL)


## Packages

- **[guarddog](https://github.com/DataDog/guarddog)** by DataDog<br>Flags malicious npm and PyPI packages.<br>Good for: run before installing what an AI suggests.<br>**Open** (Apache)

- **[osv-scanner](https://github.com/google/osv-scanner)** by google<br>Lists known vulnerabilities in dependencies.<br>Good for: release checks. Does not prove a package is safe.<br>**Open** (Apache)


## Code checks

- **[semgrep](https://github.com/semgrep/semgrep)** by semgrep<br>Searches code for bugs and security patterns.<br>Good for: reviewing AI code.<br>**Share-alike** (LGPL)

- **[biome](https://github.com/biomejs/biome)** by biomejs<br>Linter and formatter for JS and TS.<br>Good for: web games and Electron.<br>**Open** (MIT or Apache)

- **[eslint](https://github.com/eslint/eslint)** by eslint<br>JavaScript linter.<br>Good for: catching mistakes.<br>**Open** (MIT)

- **[ruff](https://github.com/astral-sh/ruff)** by astral-sh<br>Python linter and formatter.<br>Good for: scripts and Blender tools.<br>**Open** (MIT)


## Keeping to the plan

- **[spec-kit](https://github.com/github/spec-kit)** by github<br>Spec, plan and task steps for coding agents.<br>Good for: stopping drift from your intent.<br>**Open** (MIT)
