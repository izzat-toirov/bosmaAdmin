import UsersManagement from '../components/features/UserList';
import Layout from '../components/shared/Layout';
import ProtectedRoute from '../components/shared/ProtectedRoute';

export default function UsersPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <UsersManagement />
      </Layout>
    </ProtectedRoute>
  );
}
