# Implementation Plan: Professional Property Inspection & Maintenance Management System

This plan addresses the gap between the current codebase (v4.x) and the "North Star" specification (v4.28.0), prioritizing the missing Compliance and Agent Knowledge Management features while respecting the existing repository structure (Vite/React + Python + Supabase).

## 1. System Architecture & Context

**Current Status:**
- **Frontend:** Vite + React (SPA), extensive page coverage (~116 pages).
- **Backend:** Python (FastAPI/DSPy) AI Service + Supabase (Auth, DB, Realtime).
- **Database:** Postgres (Supabase) with defined schemas for Properties, Work Orders, Inspections.
- **Spec Divergence:** The spec requests "Next.js" and "NestJS".
    - *Decision:* We will **retain the current Vite + Python stack**. Converting a massive 116-page React app to Next.js is high-risk/low-reward for this functional parity goal. Python is well-suited for the required AI/Agent features.

## 2. Gap Analysis

| Feature Area | Spec Requirement | Current Status | Action |
| :--- | :--- | :--- | :--- |
| **Data Model** | `compliance_audits`, `compliance_checklists` | **Missing** from DB migrations. | Create migrations. |
| **Data Model** | `knowledge_sources`, `agent_rag_bindings` | **Missing** from DB migrations. | Create migrations. |
| **AI Agents** | "Proactive Health Monitor" & "Retraining Triggers" | Service exists (`dspy-service`) but lacks specific logic for these workflows. | Implement `health_monitor.py` and cron jobs. |
| **Compliance** | Audit execution & Corrective Actions | UI exists (`ComplianceAudits.jsx`) but no backend/DB. | Connect UI to new DB tables. |
| **Inspections** | Offline-capable Drafts | `inspections` table exists. Need to verify offline sync in frontend. | Verify `localStorage` / service worker logic. |
| **API** | NestJS | Reference Python/Supabase. | Stick to Supabase Clients + Python Microservice. |

## 3. Implementation Steps

### Phase 1: Database Foundation (Missing Schemas)
**Goal:** Support the UI pages that currently fail due to missing tables.

1.  **Compliance Schema**:
    - Create `compliance_checklists` (id, title, criteria_json, type).
    - Create `compliance_audits` (id, property_id, status, score, results_json).
    - Create `audit_corrective_actions` (id, audit_id, description, status).
2.  **Agent Knowledge Schema**:
    - Create `knowledge_sources` (id, name, type, health_score, config_json).
    - Create `agent_rag_bindings` (id, agent_id, source_id, priority).
    - Create `knowledge_source_documents` (junction).

### Phase 2: AI & Agent Backend (Python Service)
**Goal:** Activate the "Smart" features described in Spec Section 5-J.

1.  **Health Monitor**:
    - Implement `check_source_health(source_id)` in Python.
    - Logic: Check for missing embeddings, outdated docs, and flagged low-quality chunks.
2.  **Retraining Trigger**:
    - Implement `detect_retraining_needs()`.
    - Logic: If `health_score < 60` or `doc_count` change > 10%, trigger re-indexing.
3.  **Proactive Search**:
    - Implement `analyze_failed_searches()` to find patterns in user queries that yielded low confidence.

### Phase 3: Frontend Integration
**Goal:** Connect existing UI shells to the new DB/Backend.

1.  **Compliance Audits**:
    - Update `ComplianceAudits.jsx` to fetch real data from `dataClient` (Supabase).
    - Ensure "Run Audit" button triggers the Python analysis job.
2.  **Agent Knowledge**:
    - Update `AgentKnowledgeManagement.jsx` to display real Health Scores from the DB.
    - Wire up "New Source" and "New Binding" forms to Supabase.
3.  **Corrective Actions**:
    - Ensure Audit failures automatically create entries in `work_orders` or `tasks`.

### Phase 4: Core Workflow Parity
**Goal:** Ensure "North Star" flows work end-to-end.

1.  **Inspection -> Report**: Verify the full flow from "Schedule" to "PDF Report Generation".
2.  **Work Order -> Contractor**: specific focus on the Contractor Portal permissions (ABAC) to ensure they only see *their* jobs.

## 4. Execution Order

1.  **[High Priority]** Create SQL Migrations for Compliance & Agents.
2.  **[High Priority]** Implement Knowledge Source Health Logic in Python.
3.  **[Medium Priority]** Connect Compliance UI to Backend.
4.  **[Medium Priority]** Connect Agent Dashboard to Backend.
5.  **[Final]** E2E Testing of the "Inspection Workflow".
