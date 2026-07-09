
import logging
import asyncio
from supabase import create_client, Client
import os
from dotenv import load_dotenv

load_dotenv()

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Supabase Config
url: str = os.environ.get("VITE_SUPABASE_URL")
key: str = os.environ.get("VITE_SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if not url or not key:
    raise RuntimeError(
        "Missing Supabase credentials. Set VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_ROLE_KEY "
        "(or SUPABASE_SERVICE_ROLE_KEY for non-Vite usage) before running this script."
    )

supabase: Client = create_client(url, key)

async def create_user():
    email = "admin@example.com"
    password = "password"
    
    logger.info(f"Creating user {email}...")

    try:
        # Check if user exists (by trying to sign in or just creating)
        # Admin create user
        user = supabase.auth.admin.create_user({
            "email": email,
            "password": password,
            "email_confirm": True,
            "user_metadata": {
                "name": "Admin User",
                "role": "org_admin" 
            }
        })
        logger.info(f"User created: {user}")
        
    except Exception as e:
        logger.error(f"Error creating user: {e}")
        # If user likely exists, try to update password
        try:
             # We need the user ID to update. 
             # For local dev, we unfortunately can't easily list users via py supabase admin without pagination 
             # but let's assume we can just note the credentials.
             logger.info("User likely exists. Please try logging in with admin@example.com / password")
        except Exception as inner_e:
             logger.error(f"Secondary error: {inner_e}")

if __name__ == "__main__":
    asyncio.run(create_user())
