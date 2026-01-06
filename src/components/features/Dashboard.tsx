import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { userService } from '../../services/userService';
import { productService } from '../../services/productService';
import { orderService } from '../../services/orderService';
import { Users, Package, ShoppingCart, DollarSign } from 'lucide-react';

const Dashboard: React.FC = () => {
  // Fetching data for stats
  console.log('Fetching data...');
  const {
    data: users = [],
    isLoading: usersLoading,
    error: usersError,
  } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      console.log('Fetching users...');
      const response = await userService.getUsers();
      console.log('Users response:', response);
      // Handle nested data structure
      if (response && typeof response === 'object' && 'data' in response) {
        return Array.isArray((response as any).data)
          ? (response as any).data
          : [];
      }
      return Array.isArray(response) ? response : [];
    },
    refetchInterval: 180000, // 3 minutes
    retry: 1,
    staleTime: 150000, // 2.5 minutes
  });

  const {
    data: products = [],
    isLoading: productsLoading,
    error: productsError,
  } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await productService.getProducts();
      // Handle nested data structure
      if (response && typeof response === 'object' && 'data' in response) {
        return Array.isArray((response as any).data)
          ? (response as any).data
          : [];
      }
      return Array.isArray(response) ? response : [];
    },
    refetchInterval: 180000, // 3 minutes
    retry: 1,
    staleTime: 150000, // 2.5 minutes
  });

  const {
    data: orders = [],
    isLoading: ordersLoading,
    error: ordersError,
  } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const response = await orderService.getOrders();
      // Handle nested data structure
      if (response && typeof response === 'object' && 'data' in response) {
        return Array.isArray((response as any).data)
          ? (response as any).data
          : [];
      }
      return Array.isArray(response) ? response : [];
    },
    refetchInterval: 180000, // 3 minutes
    retry: 1,
    staleTime: 150000, // 2.5 minutes
  });

  // Calculate stats
  const totalUsers = Array.isArray(users) ? users.length : 0;
  const totalProducts = Array.isArray(products) ? products.length : 0;
  const pendingOrders = Array.isArray(orders)
    ? orders.filter((order: any) => order.status === 'PENDING').length
    : 0;
  const totalRevenue = Array.isArray(orders)
    ? orders
        .filter((order: any) => order.status === 'PAID')
        .reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0)
    : 0;

  // Loading state for stats
  const statsLoading = usersLoading || productsLoading || ordersLoading;
  const hasError = usersError || productsError || ordersError;

  // If there's an error, set loading to false
  const showLoading = statsLoading && !hasError;

  // Mock data for stats cards
  const stats = [
    {
      title: 'Total Users',
      value: totalUsers,
      change: '+5%',
      icon: Users,
      color: 'text-blue-500',
    },
    {
      title: 'Total Products',
      value: totalProducts,
      change: '+12%',
      icon: Package,
      color: 'text-green-500',
    },
    {
      title: 'Pending Orders',
      value: pendingOrders,
      change: '-3%',
      icon: ShoppingCart,
      color: 'text-yellow-500',
    },
    {
      title: 'Total Revenue',
      value: `$${totalRevenue.toFixed(2)}`,
      change: '+18%',
      icon: DollarSign,
      color: 'text-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Welcome to your admin dashboard</p>
      </div>

      {/* Stats Grid */}
      {showLoading ? (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : hasError ? (
        <div
          className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong className="font-bold">Server Issue! </strong>
          <span className="block sm:inline">
            One or more services are slow. Please wait...
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-lg shadow p-6 border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`${stat.color}`}>
                    <IconComponent size={32} />
                  </div>
                </div>
                <p className="text-sm text-green-500 mt-2">
                  {stat.change} from last month
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Recent Activity
        </h2>
        <div className="space-y-4">
          <div className="flex items-center p-3 border border-gray-200 rounded-lg">
            <div className="bg-primary w-2 h-2 rounded-full mr-3"></div>
            <div>
              <p className="font-medium">New user registered</p>
              <p className="text-sm text-gray-600">
                John Doe joined the platform
              </p>
              <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-center p-3 border border-gray-200 rounded-lg">
            <div className="bg-primary w-2 h-2 rounded-full mr-3"></div>
            <div>
              <p className="font-medium">Product added</p>
              <p className="text-sm text-gray-600">
                New product "Laptop" added to inventory
              </p>
              <p className="text-xs text-gray-500 mt-1">5 hours ago</p>
            </div>
          </div>
          <div className="flex items-center p-3 border border-gray-200 rounded-lg">
            <div className="bg-primary w-2 h-2 rounded-full mr-3"></div>
            <div>
              <p className="font-medium">Order placed</p>
              <p className="text-sm text-gray-600">
                Order #ORD-001 has been placed
              </p>
              <p className="text-xs text-gray-500 mt-1">1 day ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
