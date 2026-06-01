"""Module for monitoring the health of Knowledge Sources."""

import logging
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Any
import dspy
from utils.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)

class KnowledgeHealthMonitor(dspy.Module):
    """
    Monitors the health of Agent Knowledge Sources.
    Checks for: missing embeddings, outdated content, and failed queries.
    """
    
    def __init__(self):
        super().__init__()
        self.supabase = get_supabase_client()
        
    def scan_knowledge_sources(self) -> Dict[str, Any]:
        """
        Scans all active knowledge sources and updates their health scores.
        Returns a summary of the scan.
        """
        logger.info("Starting Knowledge Source Health Scan...")
        
        # 1. Fetch active sources
        response = self.supabase.table("knowledge_sources")\
            .select("id, source_name, config_json")\
            .eq("is_active", True)\
            .execute()
        
        sources = response.data
        results = {
            "total_scanned": len(sources),
            "healthy": 0,
            "at_risk": 0,
            "critical": 0,
            "updates": []
        }
        
        for source in sources:
            health_status = self._check_source_health(source["id"])
            
            # Update DB with new score
            self.supabase.table("knowledge_sources").update({
                "health_score": health_status["score"],
                "last_health_check": datetime.now(timezone.utc).isoformat(),
            }).eq("id", source["id"]).execute()
            
            # Tally results
            if health_status["score"] >= 90:
                results["healthy"] += 1
            elif health_status["score"] >= 60:
                results["at_risk"] += 1
            else:
                results["critical"] += 1
                self._trigger_retraining_alert(source, health_status)

            results["updates"].append({
                "source": source["source_name"],
                "score": health_status["score"],
                "issues": health_status["issues"]
            })
            
        return results

    def _check_source_health(self, source_id: str) -> Dict[str, Any]:
        """
        Calculates health score (0-100) for a single source.
        """
        issues = []
        score = 100
        
        # A. Check linked documents count
        # (Assuming junction table knowledge_source_documents)
        docs_response = self.supabase.table("knowledge_source_documents")\
            .select("document_id, documents(id, updated_at, embeddings)")\
            .eq("knowledge_source_id", source_id)\
            .execute()
            
        linked_docs = docs_response.data
        total_docs = len(linked_docs)
        
        if total_docs == 0:
            return {"score": 0, "issues": ["No documents linked"]}

        # B. Check for missing embeddings
        missing_embeddings = 0
        for item in linked_docs:
            doc = item.get("documents")
            if not doc or not doc.get("embeddings") or len(doc.get("embeddings", {})) == 0:
                missing_embeddings += 1
                
        if missing_embeddings > 0:
            penalty = (missing_embeddings / total_docs) * 50  # Up to 50 pts penalty
            score -= penalty
            issues.append(f"{missing_embeddings} docs missing embeddings")

        # C. Check for outdated documents (> 90 days)
        outdated_count = 0
        ninety_days_ago = datetime.now(timezone.utc) - timedelta(days=90)
        
        for item in linked_docs:
            doc = item.get("documents")
            if doc and doc.get("updated_at"):
                # Parse ISO date string
                last_update = datetime.fromisoformat(doc["updated_at"].replace('Z', '+00:00'))
                if last_update < ninety_days_ago:
                    outdated_count += 1
                    
        if outdated_count > 0:
            penalty = (outdated_count / total_docs) * 30 # Up to 30 pts penalty
            score -= penalty
            issues.append(f"{outdated_count} docs > 90 days old")

        return {
            "score": max(0, int(score)),
            "issues": issues
        }

    def _trigger_retraining_alert(self, source: Dict, health_status: Dict):
        """
        Creates a high-severity task/notification for admins.
        """
        logger.warning(f"Critical health for {source['source_name']}: {health_status['score']}")
        
        # Create a task in the tasks table
        task_data = {
            "org_id": source["org_id"],
            "title": f"Critical Health: {source['source_name']}",
            "description": f"Knowledge source health dropped to {health_status['score']}. Issues: {', '.join(health_status['issues'])}",
            "task_type": "ai_retraining",
            "priority": "critical",
            "status": "pending",
            "related_entity_id": source["id"],
            "related_entity_type": "knowledge_source",
            "metadata_json": health_status
        }
        
        try:
            self.supabase.table("tasks").insert(task_data).execute()
            logger.info(f"Created retraining task for {source['source_name']}")
        except Exception as e:
            logger.error(f"Failed to create task: {str(e)}")

