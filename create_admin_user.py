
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
key: str = os.environ.get("VITE_SUPABASE_SERVICE_ROLE_KEY") # Use Service Role Key for Admin tasks

if not key:
    # Fallback to hardcoded service role key if in local dev environment and not in .env
    # WARNING: Only for local dev.
    key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EMJg9CP2Q_ojs7W-mSoktH3f-l0451_23B3bZ7m-M6s" 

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
