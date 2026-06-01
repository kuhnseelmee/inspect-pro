import pg8000.native
import os

# Connection details from: postgresql://postgres:postgres@127.0.0.1:54322/postgres
DB_HOST = "127.0.0.1"
DB_PORT = 54322
DB_USER = "postgres"
DB_PASS = "postgres"
DB_NAME = "postgres"

def apply_migration():
    migrations = [
        "/home/ray/inspect-pro/supabase/migrations/20260127100005_compliance_and_knowledge_schema.sql",
        "/home/ray/inspect-pro/supabase/migrations/20260127100006_qa_and_tasks_schema.sql"
    ]
    
    con = None
    try:
        con = pg8000.native.Connection(
            user=DB_USER,
            password=DB_PASS,
            host=DB_HOST,
            port=DB_PORT,
            database=DB_NAME
        )
        
        for migration_file in migrations:
            print(f"Applying migration: {migration_file}")
            with open(migration_file, 'r') as f:
                sql = f.read()
            
            # Remove BOM if present
            if sql.startswith('\ufeff'):
                sql = sql[1:]
                
            con.run(sql)
            print(f"Successfully applied {os.path.basename(migration_file)}")

    except Exception as e:
        print(f"Error applying migration: {e}")
        exit(1)
    finally:
        if con:
            con.close()

if __name__ == "__main__":
    apply_migration()
