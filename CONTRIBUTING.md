# Contributing Guide

Thank you for considering contributing to `laravel-class-obf`.
This document defines how to work with the repository efficiently and in a way that respects the maintainers' time and the project's technical direction.

---

## 📌 Before You Start

- Read the **README** and understand the project purpose and architecture.
- Review open **Issues** and **Discussions** before creating new ones.
- For significant features or refactors, open an **Issue** first to align on scope before submitting a PR.
- All contributors must follow the **Code of Conduct**.

---

## 🧱 Repository Structure

- `/src` — Core PHP package (ClassObfManager singleton, Service Provider, Artisan commands, Blade directives, helpers).
- `/tools` — Node-based obfuscation engine (PostCSS AST selector transformer, parse5 class collectors, picomatch whitelist engine, file scanner).
- `/tests` — Automated test suite (PHPUnit + Orchestra Testbench for PHP, Jest for Node tools).
- `/.github` — CI workflows, CODEOWNERS, issue & pull request templates.

---

## 🚀 Development Setup

### Requirements

- PHP ≥ 8.2 (PHP 8.2, 8.3, and 8.4 supported)
- Composer ≥ 2.0
- Node.js ≥ 18 (Node 20, 22 LTS supported)
- npm ≥ 9.0
- Git

### Install Dependencies

```bash
composer install
cd tools && npm install
```

---

## 🧪 Running Tests

All changes must be covered by tests.

### PHP Tests (PHPUnit & Orchestra Testbench)
```bash
composer test
```

### JS / Node Tests (Jest)
```bash
cd tools
npm test
```

PRs without tests will be rejected.

---

## 📐 Coding Standards

### PHP
- PSR-12 formatting enforced via Laravel Pint (`composer lint` / `composer format`).
- Strict types and PHP 8.2+ type annotations.
- PHPStan Level 8 clean analysis (`composer analyse`).
- No dead code or commented-out blocks.

### JavaScript / Node
- Native ES Modules (`"type": "module"`).
- Formatting enforced via Prettier (`npm run lint` / `npm run format`).
- No console logs in production paths.

---

## 🔀 Branching Model

We follow a standard Git branching flow:

- `main` — protected; only merge via PR.
- Feature branches: `feat/<short-description>`
- Bugfix branches: `fix/<short-description>`
- Chores / maintenance: `chore/<short-description>`

Never push directly to `main`.

---

## 📝 Pull Request Requirements

Every PR **must**:

1. Be created from a dedicated topic branch.
2. Target `main`.
3. Include tests for all new behavior.
4. Pass CI checks across PHP 8.2–8.4 and Node 20–22.
5. Respect CODEOWNERS review rules (`@urgorri`).
6. Update documentation if behavior changes.
7. Include a clear, technical description of the change.

---

## 🐛 Reporting Bugs & Security Disclosures

Before opening an Issue, confirm these steps:
- Search existing issues.
- Provide reproduction steps, expected behavior, actual behavior, and environment info.

If you discover a security vulnerability or obfuscation bypass: **Do not open a public issue.**  
Report privately to maintainer: `urgorrigaston@gmail.com`
