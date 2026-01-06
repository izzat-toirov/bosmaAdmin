import OrdersManagement from '../components/features/OrderTable';
import Layout from '../components/shared/Layout';
import ProtectedRoute from '../components/shared/ProtectedRoute';

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <OrdersManagement />
      </Layout>
    </ProtectedRoute>
  );
}
