from supabase import create_client, Client
from config.settings import settings

def get_supabase_client() -> Client:
    """Create and return a Supabase client instance."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise ValueError("Supabase URL and Key must be set in environment variables.")
    
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
