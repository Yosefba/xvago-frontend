# Policy Gaps and Blockers Before Publish

**Status:** Open items requiring legal/ops/product finalization before public publication

## 1. Legal Entity and Address (Blocking)
- Replace placeholder `Xvago entity TBD` with final legal entity name.
- Add official mailing address and formal legal contact details for the controller entity.

## 2. Final Retention Durations (Blocking)
Retention language is still partially placeholder and must be finalized by legal/ops, including:
- Account/chat/favorites retention lifecycle
- Booking/payment retention by jurisdiction
- Cloud object lifecycle retention (for example vouchers/media)
- Operational log retention by environment (for example Loki)

## 3. International Transfers Wording (Blocking)
Finalize legal language for cross-border transfers, including:
- Chosen transfer mechanism(s) and safeguards
- Processor/hosting geography disclosures
- Jurisdiction-specific wording required for publication

## 4. Final Production Subprocessor List (Blocking)
Convert working technical processor list into a publication-grade legal list with:
- Official legal names
- Processing locations/regions
- DPA/transfer safeguard mapping
- Final public disclosure format/process

## 5. Frontend Privacy UX Not Yet Implemented (Blocking/Decision)
Current frontend does not expose dedicated self-service UI for:
- `POST /api/privacy/request-access`
- `POST /api/privacy/request-deletion`
- `DELETE /api/auth/account`
- Cookie preference management/consent categories

Publication decision required: ship policy with explicit manual-request flow now, or implement additional privacy UI before publish.

## 6. Operational Process Dependencies (Blocking)
- Rights requests are currently fulfilled through a **manual** identity-verification and fulfillment workflow; this must be documented, staffed, and SLA-backed.
- Deletion communications and internal SOPs must clearly explain legal retention exceptions for booking/payment records.

## 7. Pre-Publish Release Checklist
- Finalize legal entity and address details.
- Freeze and approve retention schedule.
- Finalize transfer mechanism language.
- Validate and legally approve production subprocessor inventory.
- Confirm go-live decision on manual-only flow vs additional frontend privacy controls.
