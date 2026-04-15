# Smart Nudge System — Implementation Guide

## Overview
The Smart Nudge system provides context-aware learning assistance that appears at relevant moments during claim processing. Nudges are triggered based on claim characteristics, user LMS performance data, and workflow stage.

---

## Key Features

### 1. **Multiple Trigger Types**
- **Compliance Updates** — New regulations/policies (e.g., §14.22.7 effective date)
- **Process Checkpoints** — Final steps with checklist review offers
- **Pattern Matching** — Performance-based insights (framed positively with normative data)
- **Knowledge Recency** — Certifications older than 90 days
- **Tenure-Calibrated** — New/Intermediate/Expert experience levels
- **Concept Reinforcement** — Previously missed assessment topics (framed as "commonly referenced")

### 2. **Transparency & Trust**
- Every nudge has a **"Why am I seeing this?"** expandable disclosure
- Shows exact trigger reason (e.g., "Based on recent policy update..." or "Based on your role as a New Hire")
- No discouragement — never says "you didn't do well"

### 3. **Dismissal Feedback (Outcome Linking)**
- **Quick-click dismissal reasons:**
  - "I already know this"
  - "Not relevant to this case"
  - "I'll review this later"
  - "This suggestion seems incorrect"
- All dismissals logged with timestamp for analytics
- Critical data for measuring coaching effectiveness

### 4. **Positive Framing**
- Uses normative language: "This pattern often requires..."
- System uncertainty framing: "Our system flags these cases for secondary review"
- No shame-based language

### 5. **Visual Priority Levels**
- **Info** (blue) — General guidance
- **Warning** (amber) — Compliance/regulatory
- **Highlight** (indigo) — Important checkpoints

---

## Implementation

### Files Created
1. **`/src/app/components/SmartNudge.tsx`**
   - Core nudge component with all features
   - Factory functions for creating different nudge types
   
2. **Updated: `/src/app/components/ClaimCenter.tsx`**
   - Nudge triggering logic based on active tab and user context
   - Dismissal handling and analytics logging
   - Integration with existing companion flow

### Current Triggers (Demo)

```tsx
// TRIGGER 1: Compliance update on first visit to Liability tab
if (activeTab === "liability" && !visitedTabs.has("liability")) {
  createComplianceUpdateNudge("§14.22.7", "California", "May 12, 2026");
}

// TRIGGER 2: Process checkpoint on Activity tab (final step)
if (activeTab === "activity") {
  createProcessCheckpointNudge("Commercial Property", "Payment & Closure");
}

// TRIGGER 3: Pattern match on Exposures tab (high BI)
if (activeTab === "exposures" && claimContext.hasHighBIExposure) {
  createPatternMatchNudge(
    "High Business Income Concentration",
    "a secondary fraud check and reserve validation",
    "lms-fraud-indicators-202"
  );
}

// TRIGGER 4: Knowledge recency (cert > 90 days old)
if (daysSinceCert > 90) {
  createKnowledgeRecencyNudge("Total Loss Valuation", daysSinceCert, claimType);
}

// TRIGGER 5: Tenure-calibrated for new hires
if (userContext.tenureBucket === "new") {
  createTenureNudge("new", "Liability", "high-complexity");
}

// TRIGGER 6: Concept reinforcement (low assessment score)
if (userContext.assessmentScores["ROR Timing"] < 0.7) {
  createConceptReinforcementNudge("Reservation of Rights Letter Timing", "Policy Coverage");
}
```

---

## User Context (Simulated in Demo)

```tsx
const userContext = {
  tenureBucket: "new", // "new" | "intermediate" | "expert"
  certifications: {
    "Total Loss Valuation": { lastCompleted: new Date("2025-11-01") },
    "Fraud Indicators": { lastCompleted: new Date("2025-10-15") },
  },
  assessmentScores: {
    "ROR Timing": 0.65, // Below 0.7 = missed questions
    "BI Coverage Analysis": 0.88,
  },
};
```

**In production**, this data would be fetched from:
- LMS API for certifications and assessment scores
- User profile API for tenure bucket
- Analytics service for dismissal log storage

---

## Claim Context (Simulated in Demo)

```tsx
const claimContext = {
  type: "Commercial Property",
  state: "California",
  hasHighBIExposure: true,
  currentPhase: "liability",
};
```

---

## Analytics Integration

All nudge dismissals are logged for outcome linking:

```tsx
{
  nudgeId: "compliance-§14.22.7",
  reason: "know", // or "not-relevant", "later", "incorrect"
  timestamp: Date
}
```

**Use this data to:**
- Identify which nudges are most/least helpful
- Correlate dismissal reasons with claim outcomes
- Tune trigger thresholds and frequency
- A/B test different nudge messaging

---

## Additional Features Implemented

### 1. **Reduced FAB Size** ✓
- Button padding: `12px 20px` → `10px 16px`
- Icon circle: `w-8 h-8` → `w-7 h-7`
- Icon size: `16px` → `14px`
- Font size: `11.5px` → `10.5px`
- Badge: `18px` → `16px`

### 2. **AI Insight on Exposures Page** ✓
- **Hover-to-reveal** on Business Income row
- **"AI insight" badge pill** (indigo)
- **Inline insight card** with pattern detection and recommendation
- Shows: "High-Risk Pattern Detected" with fraud investigation suggestion
- Uses Motion for smooth reveal animation

---

## Best Practices

### When to Show Nudges
- **One at a time** to avoid overwhelming users
- **Not while companion card is active** (coordinated)
- **On first visit to tabs** for compliance/tenure nudges
- **On specific conditions** for pattern/recency nudges

### Framing Guidelines
- ✅ "This pattern often requires..."
- ✅ "Based on normative data from similar claims..."
- ✅ "Our system flags these cases for review..."
- ❌ "You scored low on this topic..."
- ❌ "You need to review this because..."

### Performance Monitoring
- Track dismissal rate by nudge type
- Measure time-to-dismiss after first view
- Correlate with claim outcome quality (audit flags, appeal rate)
- Survey users quarterly on nudge helpfulness

---

## Future Enhancements

1. **Machine Learning Triggers**
   - Predict when user will need help based on historical patterns
   - Personalize nudge frequency based on individual learning curves

2. **LMS Content Preview**
   - Show first few lines of learning content in nudge
   - "View full module" link to LMS modal

3. **Nudge Sequencing**
   - Queue multiple nudges and show progressively
   - Respect user's dismissal patterns to reduce noise

4. **A/B Testing Framework**
   - Test different messaging for same trigger
   - Optimize for engagement and outcome quality

5. **Integration with DAP Flows**
   - Link nudges to step-by-step process walkthroughs
   - Track completion rate from nudge → flow → claim action

---

## Technical Notes

- All nudges use Motion for animations
- Positioned at `bottom: 100px, right: 24px` to avoid FAB overlap
- `z-index: 9998` (below modals, above content)
- Dismissal state persisted in component (could be localStorage/API)
- Only one nudge visible at a time (managed in ClaimCenter)

---

## Questions?

For implementation questions or enhancement requests, refer to:
- `/src/app/components/SmartNudge.tsx` — Core component
- `/src/app/components/ClaimCenter.tsx` — Trigger logic (lines 70-212)
- `/src/app/components/ClaimContent.tsx` — Exposures AI insight (lines 609-730)
