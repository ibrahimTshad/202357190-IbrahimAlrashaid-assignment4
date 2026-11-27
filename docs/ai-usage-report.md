# AI usage report — Assignment 3

**Student:** Ibrahim Alrashaid  
**Student ID:** 202357190  
**Date:** 2026-11-21  
**Status:** Assistance recorded; student review, complete conversation exports, and personal declaration confirmation are still required.

## Tools used and use cases

ChatGPT (Codex, GPT-6 family; exact variant not exposed) was used in this conversation to inspect the assignment and uploaded portfolio, implement the GitHub API integration and sorting, extend saved state, optimize screenshots, prepare documentation, generate tests, and check the website in Chrome. Pillow resized/compressed the existing screenshots; it did not generate new project imagery.

The original portfolio text and both project screenshots were supplied by the student. The Assignment 2 README already declares ChatGPT assistance with Assignments 1 and 2. The full earlier conversations, earlier model identifiers, and referenced earlier reports were not included in the uploaded files; they must be recovered and disclosed separately. This report does not replace them or claim they did not exist.

## Usage log

| ID | Tool (model) | Date | Purpose | Files affected | What changed and how it was verified |
| --- | --- | --- | --- | --- | --- |
| C01 | ChatGPT / Codex (GPT-6 family) | 2026-11-21 | Review assignment, implement features, document and verify | HTML, CSS, JavaScript, images, tests, README, docs | Assistant extended supplied Assignment 2 files. Syntax checks, 16 automated logic tests, local-reference checks, and Chrome interaction checks were performed. Student edits are not yet recorded. |
| A01 | ChatGPT / Codex (GPT-6 family) | 2026-11-21 | Initial generated Assignment 3 application artifact | `index.html`, `css/styles.css`, `js/script.js`, optimized images | Snapshot retained before student edits under `artifacts/A01-generated-portfolio/` in the separate evidence package. |
| A02 | ChatGPT / Codex (GPT-6 family) | 2026-11-21 | Application with tests and documentation | Entire supplied project package | Final assistant-produced source retained under `artifacts/A02-generated-delivery/`. Any subsequent student modifications must be logged and compared with this snapshot. |

`artifacts/A00-uploaded-assignment2/` records the supplied text source files, not a new AI conversation or a substitute for historical AI evidence. Add separate conversation rows for every earlier AI session that contributed to the submitted work. Use the real dates and tool/model names from those exports; do not guess them.

## Benefits and challenges

AI assistance made it possible to coordinate the API's loading/error/empty states with accessible controls, preserve the original portfolio structure, and generate repeatable tests for unusual failures. It also helped identify that the original portfolio already implemented filtering, validation, and theme persistence, so the extension could focus on the missing functionality.

Limitations include the absence of the student's earlier AI evidence, the lack of personal student review in this session, and incomplete device coverage. Generated test adapters can verify logic but cannot prove that the page works in every browser. GitHub is an external service and its availability and data change over time. A Lighthouse score was not measured.

## Learning outcomes to review and confirm

The implementation demonstrates asynchronous fetch, response validation, timeout cancellation, guarded browser storage, state-driven filtering and sorting, DOM fragments, safe text rendering, and accessible form errors. Before submission, the student should explain these concepts in their own words and record which were learned or reinforced. This generated report does not claim that personal learning or understanding has already been confirmed.

Student reflection: **[Add your own explanation of what you learned and one difficulty you resolved.]**

## Responsible use and modifications

The assistant preserved the supplied project descriptions and screenshots, used the documented GitHub repository endpoint, added comments around important logic, avoided invented project dates, and tested the implementation as described in the technical documentation. The source was not represented as unassisted student work. No student edits or independent student verification are claimed.

Student review and modifications: **[Describe the code you reviewed, the meaningful changes you made, why you made them, and the tests you personally ran. Add rows to the usage log if you use more AI.]**

The assignment prohibits presenting unmodified AI output as the student's own work. Review and adapt the implementation, understand it, and keep the original artifacts in the separate evidence ZIP. Do not delete evidence or replace it with a summary.

## Evidence status

The separate evidence starter contains the uploaded source snapshot and actual generated intermediate/final artifacts. Its `conversations/` directory contains an export reminder, **not the complete conversations**. It is not submission-ready evidence until the complete, unedited exports are added, including earlier relevant assistance and this conversation after the final response. A summary, reconstructed transcript, shared link alone, or this report is not a full export.

Do not commit conversation logs, intermediate evidence artifacts, or the evidence ZIP to the public repository.

## Required declaration — for personal confirmation

**Name:** Ibrahim Alrashaid  
**ID:** 202357190  
**Date:** 2026-11-21  
**Confirmation:** [Pending — confirm only after completing the evidence, personal review, and your own modifications.]

> I declare that this report and the attached evidence document all of my AI use in this assignment, with complete and unedited conversations, and that I understand and can explain all the code I submitted. I understand that undeclared AI use or a false declaration will be treated as plagiarism according to KFUPM regulations.

This required declaration text is prepared for the student to confirm. It has not been signed or affirmed on the student's behalf. Update the date to the actual confirmation/submission date if different.
