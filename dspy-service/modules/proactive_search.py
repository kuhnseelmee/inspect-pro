"""Module for Proactive Search Automation using Agent Knowledge."""

import dspy
import logging
import json
from typing import List, Dict, Any
from utils.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)

class AnalyzeSearchPatterns(dspy.Signature):
    """Analyze QA sessions to detect patterns, content gaps, and recurring themes."""
    qa_history = dspy.InputField(desc="List of recent Q&A interactions JSON strings")
    knowledge_source_context = dspy.InputField(desc="Description of the knowledge source context")
    
    findings = dspy.OutputField(desc="List of patterns: frequent topics, content gaps, etc.")
    should_trigger_search = dspy.OutputField(desc="Boolean, true if proactive search is needed to fill gaps")
    suggested_search_queries = dspy.OutputField(desc="List of search queries to fill gaps")
    confidence = dspy.OutputField(desc="Confidence score 0.0-1.0")

class ProactiveSearchAutomation(dspy.Module):
    def __init__(self):
        super().__init__()
        self.supabase = get_supabase_client()
        self.analyzer = dspy.ChainOfThought(AnalyzeSearchPatterns)
        
    def run_proactive_search(self, source_id: str):
        """
        Analyzes recent QA sessions for a specific knowledge source and triggers tasks if gaps found.
        """
        logger.info(f"Running proactive search for source {source_id}")
        
        # 1. Fetch source details
        try:
            source_res = self.supabase.table("knowledge_sources").select("*").eq("id", source_id).single().execute()
            source = source_res.data
        except Exception as e:
            logger.error(f"Error fetching source {source_id}: {e}")
            return

        if not source:
            logger.error(f"Source {source_id} not found")
            return

        # 2. Fetch recent QA sessions related to this source
        # Ideally we filter by `metadata_json->knowledge_source_ids` @> source_id if possible
        # For now, fetching recent sessions for the org
        try:
            sessions_res = self.supabase.table("qa_sessions")\
                .select("messages_json, metadata_json")\
                .eq("org_id", source["org_id"])\
                .order("created_at", desc=True)\
                .limit(20)\
                .execute()
        except Exception as e:
            logger.error(f"Error fetching sessions: {e}")
            return
            
        sessions = sessions_res.data
        if not sessions:
            logger.info("No recent sessions found")
            return
            
        history_text = []
        for s in sessions:
            msgs = s.get("messages_json", [])
            # Extract last user query and bot response
            # Assuming format [{role: user, content: ...}, {role: assistant, content: ...}]
            if msgs and isinstance(msgs, list):
                # Take the last 2 messages
                recent = msgs[-2:]
                history_text.append(json.dumps(recent))
                
        if not history_text:
            logger.info("No message history to analyze")
            return

        # 3. DSPy Analysis
        try:
            context_desc = f"{source['source_name']}: {source.get('description', '')}"
            prediction = self.analyzer(
                qa_history="\n---\n".join(history_text),
                knowledge_source_context=context_desc
            )
            
            logger.info(f"Analysis result for {source['source_name']}: Trigger={prediction.should_trigger_search}, Conf={prediction.confidence}")
            
            # Helper to safely parse confidence
            conf_val = 0.0
            try:
                conf_val = float(prediction.confidence)
            except:
                pass

            if prediction.should_trigger_search and conf_val >= 0.75:
                self._create_gap_task(source, prediction)
                
        except Exception as e:
            logger.error(f"DSPy analysis failed: {e}")

    def _create_gap_task(self, source, prediction):
        logger.info(f"Triggering proactive search task for {source['source_name']}")
        
        task_data = {
            "org_id": source["org_id"],
            "title": f"Content Gap Detected: {source['source_name']}",
            "description": f"Proactive search recommended. Findings: {', '.join(prediction.findings)}",
            "task_type": "proactive_search",
            "priority": "medium",
            "status": "pending",
            "related_entity_id": source["id"],
            "related_entity_type": "knowledge_source",
            "metadata_json": {
                "suggested_queries": prediction.suggested_search_queries,
                "confidence": str(prediction.confidence),
                "findings": prediction.findings
            }
        }
        
        try:
            self.supabase.table("tasks").insert(task_data).execute()
            logger.info("Task created successfully")
        except Exception as e:
            logger.error(f"Failed to create task: {e}")
