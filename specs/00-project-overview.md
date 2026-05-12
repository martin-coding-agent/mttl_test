# Aptitude Test Practice App — Project Overview

## Purpose

Local web application for practicing Mettl-style aptitude tests. Runs entirely on localhost. No user accounts, no external services.

## Test Types

| Type | Questions | Time |
|------|-----------|------|
| Inductive / Abstract Reasoning | 11 | 16 min |
| Numerical Reasoning | 11 | 22 min |
| Verbal Reasoning | 12 | 22 min |

## Core User Flows

1. **Home** → choose a test type
2. **Test list** → see available tests for that type, with status (not started / completed + score), start or repeat
3. **Test runner** → one question at a time, countdown timer, submit answer, navigate next/prev
4. **Results** → final score, review of each question with correct answer

## Non-Goals

- No authentication
- No remote server or cloud sync
- No test content generation (handled by a separate AI-assisted process)
- No mobile-specific design (desktop browser only)

## Constraints

- Lightweight: fast startup, small footprint
- Single developer / small codebase
- Test content is authored as JSON files by an external process and dropped into a watched directory
