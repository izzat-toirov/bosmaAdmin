import ProductManagement from '../components/features/ProductManagement';
import Layout from '../components/shared/Layout';
import ProtectedRoute from '../components/shared/ProtectedRoute';

export default function ProductsPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <ProductManagement />
      </Layout>
    </ProtectedRoute>
  );
}
