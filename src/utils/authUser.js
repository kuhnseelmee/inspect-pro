export function getAuthMetadata(user) {
  return user?.user_metadata || {};
}

export function getAuthUserFullName(user) {
  const metadata = getAuthMetadata(user);
  return metadata.full_name || user?.full_name || user?.email || '';
}

export function getAuthUserRole(user) {
  if (!user) return 'basic';

  const metadata = getAuthMetadata(user);
  const role = metadata.role || user?.role;

  if (role === 'admin' || role === 'super_admin') return 'admin';

  const permissionsRole = metadata.permissions_role || user?.permissions_role;
  if (permissionsRole) return permissionsRole;

  if (role) return role;

  const accountType = metadata.account_type || user?.account_type;
  if (accountType === 'inspector') return 'inspector';
  if (accountType === 'contractor') return 'contractor';

  return 'basic';
}

export function getAuthAccountType(user) {
  const metadata = getAuthMetadata(user);
  return metadata.account_type || user?.account_type || 'standard';
}
