Here’s a **copy-paste ready Figma Make prompt** tailored to your **Whatfix University** context and your constraints:

* Subtle overlay assistant (Judgment Coach)
* Uses *historical past-user signals* (drop-off, time-on-step, rework, confusion signals)
* Provides only: proactive risk signals, contextual tips, citations, contextual task list, flag for review
* Persona: Certified Digital Adoption Content Specialist learner (Instructional Designer / Technical Writer)

---

## ✅ Figma Make Prompt (Judgment Coach Overlay for Whatfix University)

**Prompt:**

Create an interactive prototype for Whatfix University that demonstrates a “Judgment Coach” overlay assistant for the certification: **Whatfix Certified Digital Adoption Content Specialist**.

The assistant is a subtle overlay — not a chatbot and not a blocking modal. It appears quietly in the UI and only surfaces guidance based on **historical signals from past users** (e.g., where learners and end users struggled, dropped off, or made mistakes in similar tasks). The assistant does NOT automate anything — it only helps learners make better content decisions.

### Persona & Scenario

The user is **Nina**, a new-to-intermediate Content Specialist (Instructional Designer / Technical Writer) taking the certification. She is completing a hands-on exercise:

**“Build and validate Whatfix guidance for a high-risk step in an Employee Onboarding workflow: ‘Add Bank Details’.”**

The prototype should show Nina moving through the learning/build workflow within Whatfix University.

---

# Overall Interaction Model (Subtle Overlay)

* The Judgment Coach appears as a small, calm assistant panel anchored to the bottom-right (or right side) of the screen.
* It never blocks the user.
* It uses neutral, evidence-based language.
* It always includes a “Why am I seeing this?” link that references **historical patterns** (past learners, past end-users, or past projects).
* It uses progressive disclosure: show one short insight with optional expand.

---

# Key Screens (5-step journey)

## Screen 1: Proactive Guidance (Risk Signal)

Nina opens the hands-on assignment in Whatfix University.

Overlay shows a proactive insight based on historical data:

* “Heads up: Learners most often miss validation steps when building guidance for data-entry tasks like bank details.”
* “Past deployments show high user errors when format examples are missing.”

Include small evidence tags like:

* “Observed in past learners”
* “Observed in similar projects”
  (no need to show real numbers, but make it feel grounded)

CTA button in overlay:
**“More Info”** → opens the contextual Task List panel (Checklist screen).

---

## Screen 2: Contextual Guidance & Practical Tips

Nina begins editing the guidance step (microcopy / tooltip / smart tip).

Overlay updates contextually and shows a single practical tip:

* “For complex input fields, use an example format (e.g., IFSC format) and keep instructions under 140 characters.”
* “If there are multiple mandatory fields, prefer a checklist instead of a long tooltip.”

Buttons:

* “See citation”
* “Open checklist”

---

## Screen 3: Citations (Evidence & Best Practice)

When Nina clicks “See citation”, show a compact citations drawer/panel:

Include:

* “Whatfix University: Instructional Design Specs — microcopy guidelines”
* “Past learner pattern: confusion increases when guidance is verbose”
* “Best practice example snippet”

Each citation should show:

* Title
* Short excerpt (1–2 lines)
* Source label (University module / Guidelines)

Add a “Copy into rationale” option (optional).

---

## Screen 4: Checklist (Contextual Task List)

When Nina clicks “More Info” or “Open checklist”, show a task list panel with 8–12 steps tailored to this exercise:

Example checklist sections:
**Design**

* Define user goal & success criteria
* Choose pattern (tooltip vs checklist vs smart tip)
* Add example format hint

**Testing**

* Test error scenario & recovery guidance
* Validate with SME/policy owner (placeholder)

**Maintenance**

* Add version note / owner
* Publish to pilot

Each task step should have:

* checkbox
* short description
* subtle 3-dot menu

---

## Screen 5: Flag for Review

For each checklist step, add a 3-dot menu with:

* “Flag for update”
* “Flag for deletion”

Selecting either opens a small modal:

* Reason dropdown (Outdated / Incorrect / Not applicable / Confusing)
* “Why?” text field
* Optional “Suggested replacement text”

After submit, show a toast:
“Sent to admin for review.”

Add reassurance text in the modal:
“Feedback improves the checklist, not performance evaluation.”

---

# Design Requirements

* Match Whatfix UI style: clean, minimal, calm.
* Use subtle visual hierarchy: no large red warnings.
* Use neutral coaching language: “Consider”, “Often helpful”, “Based on past patterns…”
* Overlay should never take over the screen.
* Always anchor guidance to historical evidence (“based on past learners” / “based on similar projects”).

---

# Prototype Goal

This prototype should help evaluate:

1. Does Nina understand and trust historical-data-driven risk signals?
2. Are contextual tips actionable during content creation?
3. Do citations increase trust without adding cognitive load?
4. Does the checklist reduce uncertainty and support decision hygiene?
5. Will users flag checklist steps, and does it feel safe/non-punitive?

---

If you want, I can also produce a **shorter, token-optimized version** of this prompt (Figma Make sometimes truncates long prompts), or tailor it to a specific Whatfix University screen layout you’re already using.
