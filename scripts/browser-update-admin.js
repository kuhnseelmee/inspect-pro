// Simple user update using browser console
// Copy and paste this into your browser console when logged into the app

(async function updateUserToAdmin() {
  const email = 'ray@ammacare.com.au';
  
  try {
    console.log('Attempting to update user to admin...');
    
    // Import the supabase client
    const { supabase } = await import('./src/lib/supabase.js');
    
    // Update user metadata
    const { data: authData, error: authError } = await supabase.auth.updateUser({
      data: {
        role: 'admin',
        permissions_role: 'super_admin',
        full_name: 'Ray (Admin)'
      }
    });
    
    if (authError) {
      console.error('Auth update error:', authError);
    } else {
      console.log('✅ Auth metadata updated:', authData.user.user_metadata);
    }
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error('No user logged in');
      return;
    }
    
    // Update profile table
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .update({
        role: 'admin',
        permissions_role: 'super_admin'
      })
      .eq('id', user.id)
      .select()
      .single();
    
    if (profileError) {
      console.error('Profile update error:', profileError);
    } else {
      console.log('✅ Profile updated:', profileData);
    }
    
    console.log('\n✨ User updated successfully! Please refresh the page.');
    
  } catch (error) {
    console.error('Error:', error);
  }
})();