import DashboardView from '../components/features/Dashboard';
import Layout from '../components/shared/Layout';
import ProtectedRoute from '../components/shared/ProtectedRoute';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <DashboardView />
      </Layout>
    </ProtectedRoute>
  );
}
