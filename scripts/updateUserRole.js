// scripts/updateUserRole.js
/* global process */
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: resolve(__dirname, '../.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env file');
  console.error('Required: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function updateUserRole(email, role = 'admin', permissionsRole = 'super_admin') {
  try {
    console.log(`\nUpdating user: ${email}`);
    console.log(`Setting role to: ${role}`);
    console.log(`Setting permissions_role to: ${permissionsRole}\n`);

    // First, find the user by email in the profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .single();

    if (profileError) {
      console.error('Error finding user profile:', profileError.message);
      
      // Try to get auth user info
      const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers();
      
      if (!usersError && users) {
        const authUser = users.find(u => u.email === email);
        if (authUser) {
          console.log('\nFound user in auth system:', authUser.id);
          console.log('User metadata:', authUser.user_metadata);
          
          // Update auth user metadata
          const { data: updatedAuthUser, error: updateAuthError } = await supabase.auth.admin.updateUserById(
            authUser.id,
            {
              user_metadata: {
                ...authUser.user_metadata,
                role,
                permissions_role: permissionsRole,
              }
            }
          );
          
          if (updateAuthError) {
            console.error('Error updating auth user:', updateAuthError.message);
          } else {
            console.log('✅ Successfully updated auth user metadata');
            console.log('New metadata:', updatedAuthUser.user.user_metadata);
          }
        }
      }
      
      console.error('\nNote: This script requires admin privileges to update users.');
      console.error('You may need to update the user through the Supabase dashboard instead.');
      return;
    }

    console.log('Found user profile:', profile.id);

    // Update the profile with new role
    const { data: updated, error: updateError } = await supabase
      .from('profiles')
      .update({
        role,
        permissions_role: permissionsRole,
      })
      .eq('email', email)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating profile:', updateError.message);
      return;
    }

    console.log('✅ Successfully updated user profile');
    console.log('Updated profile:', updated);

    // Also try to update user_metadata in auth
    console.log('\nAttempting to update auth user metadata...');
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (authUser && authUser.email === email) {
      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          role,
          permissions_role: permissionsRole,
        }
      });

      if (metadataError) {
        console.error('Error updating user metadata:', metadataError.message);
      } else {
        console.log('✅ Successfully updated user metadata');
      }
    }

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the update
const email = process.argv[2] || 'ray@ammacare.com.au';
const role = process.argv[3] || 'admin';
const permissionsRole = process.argv[4] || 'super_admin';

updateUserRole(email, role, permissionsRole)
  .then(() => {
    console.log('\n✨ User update complete!\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Update failed:', error);
    process.exit(1);
  });
