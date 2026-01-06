export const getCurrentUserRole = (): string | null => {
  return localStorage.getItem('role');
};

export const getCurrentUserId = (): number | null => {
  const userId = localStorage.getItem('userId');
  return userId && userId !== '0' ? parseInt(userId, 10) : null;
};

export const isSuperAdmin = (): boolean => {
  return getCurrentUserRole() === 'SUPER_ADMIN';
};

export const isAdmin = (): boolean => {
  const role = getCurrentUserRole();
  return role === 'ADMIN' || role === 'SUPER_ADMIN';
};
