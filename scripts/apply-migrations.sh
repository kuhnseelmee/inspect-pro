#!/bin/bash
# Script to apply migrations in order

MIGRATIONS_DIR="supabase/migrations"
DB_CONTAINER="supabase_db_auto-agent"

for migration in $(ls -1 "$MIGRATIONS_DIR" | sort); do
    echo "Applying $migration..."
    docker exec -i "$DB_CONTAINER" psql -U postgres -d postgres < "$MIGRATIONS_DIR/$migration"
done

echo "Migrations complete. Applying stack depth fix and bucket standardization..."
docker exec -i "$DB_CONTAINER" psql -U postgres -d postgres -c "
DO \$\$ 
BEGIN
    -- Fix storage policies for lowercase bucket 'documents'
    INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', true) ON CONFLICT (id) DO NOTHING;
    UPDATE storage.buckets SET public = true WHERE id = 'documents';

    DROP POLICY IF EXISTS \"Allow authenticated uploads\" ON storage.objects;
    DROP POLICY IF EXISTS \"Allow authenticated downloads\" ON storage.objects;
    DROP POLICY IF EXISTS \"Allow authenticated updates\" ON storage.objects;
    DROP POLICY IF EXISTS \"Allow authenticated deletes\" ON storage.objects;
    
    DROP POLICY IF EXISTS \"Documents storage insert\" ON storage.objects;
    DROP POLICY IF EXISTS \"Documents storage read\" ON storage.objects;
    DROP POLICY IF EXISTS \"Documents storage update\" ON storage.objects;
    DROP POLICY IF EXISTS \"Documents storage delete\" ON storage.objects;

    CREATE POLICY \"Allow authenticated uploads\" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'documents');
    CREATE POLICY \"Allow authenticated downloads\" ON storage.objects FOR SELECT USING (bucket_id = 'documents');
    CREATE POLICY \"Allow authenticated updates\" ON storage.objects FOR UPDATE USING (bucket_id = 'documents');
    CREATE POLICY \"Allow authenticated deletes\" ON storage.objects FOR DELETE USING (bucket_id = 'documents');
END \$\$;
"
docker exec -i "$DB_CONTAINER" psql -U postgres -d postgres < "supabase/migrations/20260116000000_fix_audit_stack_depth.sql"

echo "Done."
