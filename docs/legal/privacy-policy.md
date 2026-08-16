# CRAbuddy — Privacy Policy

**Status:** Draft. CRAbuddy is a pre-launch prototype and is not currently processing data for external clients.
**Production prerequisite:** every claim in this document must be independently verified against the deployed system before this policy is published or relied on.

This document describes the intended data practices for CRAbuddy, a back-office support service for independent Clinical Research Associates. Where a control is a design requirement rather than a verified, operating fact, it is labelled as such.

---

## 1. Scope and status

CRAbuddy ("we", "our", "us") is a prototype service. This policy states how information **is intended to be** collected, used, and safeguarded. It is not a representation that an audited compliance programme is currently in place.

Nothing here should be read as a certification, an attestation, or the result of a third-party audit.

---

## 2. Information we collect

### 2.1 Information you provide
- **Account information:** name, email address, phone number, business details
- **Financial information:** expense receipts, travel bookings, reimbursement details
- **Professional information:** monitoring visit reports, client communications, work-related correspondence
- **Delegated access credentials:** email access tokens issued under OAuth-style delegation

### 2.2 Automatically collected
- **Usage data:** service interaction patterns, feature usage, session information
- **Device information:** IP address, browser type, operating system, device identifiers
- **Cookies:** session cookies for authentication and core functionality

---

## 3. How we use information

- Provide expense management, monitoring-report support, and inbox triage
- Process expense reports and coordinate reimbursements
- Format and review monitoring documents
- Manage email and draft routine responses
- Communicate about service updates and support
- Improve the service
- Meet legal obligations and prevent fraud

---

## 4. Protected Health Information (PHI)

**CRAbuddy is not currently operating as a HIPAA Business Associate, and no Business Associate Agreement is in force.**

If the service is ever used in a context where Protected Health Information may be accessed, the following are **prerequisites, not current state**:

- A signed Business Associate Agreement must be in place **before** any PHI is processed
- Administrative, physical, and technical safeguards appropriate to the PHI handled must be implemented and documented
- Access to PHI must be limited to the minimum necessary for the task
- PHI access and modification must be logged in an auditable, tamper-evident record
- A breach notification procedure meeting HIPAA requirements must be established and tested

Until each of these is verified in the deployed system, CRAbuddy must not be used to process PHI.

---

## 5. Security

The following describe the **intended** security design. They are engineering requirements for the production system, not audited results:

- Encryption of data in transit using current TLS, and encryption at rest
- Role-based access control
- Logging of access to sensitive records
- Delegated email access via revocable tokens rather than shared passwords
- Regular backups with a documented restore procedure

**Not claimed:** CRAbuddy holds no SOC 2, ISO 27001, HITRUST, or equivalent certification. No third-party security audit or penetration test has been performed. No representation is made about the compliance posture of any underlying infrastructure provider beyond what that provider publishes itself.

No method of transmission or storage is completely secure, and absolute security cannot be guaranteed.

---

## 6. Sharing and disclosure

We do not sell personal information. Information may be shared only:

- **With service providers** engaged to deliver the service, under contract
- **Where legally required** — by law, subpoena, or court order
- **In a business transfer** — merger, acquisition, or sale of assets
- **With your explicit consent**

---

## 7. Retention

- **Active accounts:** retained while the account is active
- **Financial records:** retained per applicable tax record-keeping requirements
- **Records subject to healthcare regulation:** retained for the period that regulation requires
- **Closed accounts:** deleted within 90 days of closure, except where retention is legally required

---

## 8. Your rights

You may request to **access**, **correct**, **delete**, or **export** your personal information, **opt out** of marketing communications, and **revoke delegated access** at any time. Deletion is subject to the retention requirements above.

---

## 9. Cookies

Cookies are used to maintain session and authentication state, remember preferences, and analyse usage. Browser settings can control cookies, though disabling them may limit functionality.

---

## 10. Children

The service is not intended for individuals under 18, and information is not knowingly collected from children.

---

## 11. International transfers

Information may be transferred to and processed in the United States.

---

## 12. Changes

This policy may be updated. Material changes will be notified by email or in-service notice.

---

## 13. Contact

Questions about this policy should be directed to the CRAbuddy operator.

> **To complete before publishing:** insert a monitored contact email at a domain that is actually controlled, and a real postal address. Do not publish this document with placeholder contact details.

---

## Removed from the previous version

Recorded so the change is auditable rather than silent. The following claims were removed because they could not be substantiated:

| Removed claim | Why |
|---|---|
| "Secure cloud infrastructure with SOC 2 Type II compliance" | SOC 2 Type II is an audited certification with a named auditor and a report. None exists. |
| "Regular security audits and penetration testing" | No audit or penetration test has been performed. |
| "As a Business Associate under HIPAA, we implement…" | Asserts an existing BAA relationship and an operating safeguards programme. Neither is in place. |
| "We execute BAAs with all clients handling PHI" | There are no clients. Reframed as a prerequisite. |
| "Employee training on data security and HIPAA compliance" | There are no employees. |
| "End-to-end encryption for all data transmission" | Stronger and more specific than the system can be shown to implement. Reframed as intended design. |
| "All PHI is encrypted in transit (TLS 1.3) and at rest (AES-256)" | Specific algorithm and version claims stated as fact. Reframed as requirements. |
| "Automated backup and disaster recovery procedures" | Unverified. Reframed as intended design. |
| "CRAbuddy, Inc." | Implies an incorporated entity. Use the legal entity name only if one exists. |
| "1-800-CRA-BUDDY" | Vanity number that does not appear to be provisioned. |
| "[Your Business Address] / [City, State ZIP]" | Unfilled template placeholders published on a live page. |
| "privacy@crabuddy.com" | Only usable if that domain is controlled and the mailbox is monitored. |
