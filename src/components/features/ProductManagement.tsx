import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '../../services/productService';
import type { Product, Variant, NewProduct } from '../../types';
import { Search, Plus, Edit, Trash2, X } from 'lucide-react';

const ProductManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [imagePreviews, setImagePreviews] = useState<{
    front?: string;
    back?: string;
  }>({});

  // Form state
  const [formData, setFormData] = useState<NewProduct>({
    name: '',
    description: '',
    category: 'HOODIE', // Default to 'HOODIE'
    frontImage: undefined,
    backImage: undefined,
    variants: [{ name: '', price: 0, stock: 0, size: '', color: '' }] as Omit<
      Variant,
      'id'
    >[],
  });

  // Fetching products with useQuery
  const {
    data: products = [],
    isLoading,
    error,
  } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: () => productService.getProducts(),
    refetchInterval: 180000, // 3 minutes
    retry: 1,
    staleTime: 150000, // 2.5 minutes
  });

  // Mutation for creating a product
  const createProductMutation = useMutation({
    mutationFn: (newProduct: NewProduct) =>
      productService.createProduct(newProduct),
    onSuccess: () => {
      // Invalidate and refetch products
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      console.error('Create product error:', error);
      alert(
        `Failed to create product: ${
          error.response?.data?.message || error.message
        }`
      );
    },
  });

  // Mutation for updating a product
  const updateProductMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Product> | NewProduct;
    }) => productService.updateProduct(id, data as Partial<Product>),
    onSuccess: () => {
      // Invalidate and refetch products
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setEditingProduct(null);
      setIsModalOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      console.error('Update product error:', error);
      alert(
        `Failed to update product: ${
          error.response?.data?.message || error.message
        }`
      );
    },
  });

  // Mutation for deleting a product
  const deleteProductMutation = useMutation({
    mutationFn: (id: number) => productService.deleteProduct(id),
    onSuccess: () => {
      // Invalidate and refetch products
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      console.error('Delete product error:', error);
      alert(
        `Failed to delete product: ${
          error.response?.data?.message || error.message
        }`
      );
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'HOODIE', // Default to 'HOODIE' instead of empty string
      frontImage: undefined,
      backImage: undefined,
      variants: [{ name: '', price: 0, stock: 0, size: '', color: '' }] as Omit<
        Variant,
        'id'
      >[],
    });
    setImagePreviews({});
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleVariantChange = (
    index: number,
    field: keyof Omit<Variant, 'id'>,
    value: string | number
  ) => {
    const newVariants = [...formData.variants];
    newVariants[index] = { ...newVariants[index], [field]: value } as Omit<
      Variant,
      'id'
    >;
    setFormData((prev) => ({
      ...prev,
      variants: newVariants,
    }));
  };

  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { name: '', price: 0, stock: 0, size: '', color: '' },
      ] as Omit<Variant, 'id'>[],
    }));
  };

  const removeVariant = (index: number) => {
    if (formData.variants.length > 1) {
      const newVariants = [...formData.variants];
      newVariants.splice(index, 1);
      setFormData((prev) => ({
        ...prev,
        variants: newVariants,
      }));
    }
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'front' | 'back'
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => ({
          ...prev,
          [type]: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);

      // Store the actual File object
      setFormData((prev) => ({
        ...prev,
        [`${type}Image`]: file,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingProduct) {
      // Create a properly typed update object
      const updateData: Partial<Product> = {};

      // Only add fields that are defined in formData
      if (formData.name) updateData.name = formData.name;
      if (formData.description) updateData.description = formData.description;
      if (formData.category) updateData.category = formData.category;
      if (formData.variants)
        updateData.variants = formData.variants as Variant[];

      // Handle images separately since they can be File objects
      if (formData.frontImage)
        updateData.frontImage = formData.frontImage as string | undefined;
      if (formData.backImage)
        updateData.backImage = formData.backImage as string | undefined;

      updateProductMutation.mutate({
        id: editingProduct.id,
        data: updateData,
      });
    } else {
      createProductMutation.mutate(formData);
    }
  };

  const openAddModal = () => {
    resetForm();
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      category: product.category, // This should now work with Category type
      frontImage: product.frontImage,
      backImage: product.backImage,
      variants: product.variants.map((v) => ({
        name: v.name,
        price: v.price,
        stock: v.stock,
        size: v.size,
        color: v.color,
      })),
    });
    setImagePreviews({
      front:
        typeof product.frontImage === 'string' ? product.frontImage : undefined,
      back:
        typeof product.backImage === 'string' ? product.backImage : undefined,
    });
    setIsModalOpen(true);
  };

  if (isLoading && !error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-xl shadow-sm p-6 max-w-2xl mx-auto">
          <div className="flex items-start p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-red-800">Server Issue!</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>Server is slow, please wait...: {(error as any).message}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filter products based on search term
  const filteredProducts = products?.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Check if products data is empty
  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
              <p className="text-gray-600 mt-1">
                Manage and view all products in the system
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-11 pr-4 py-3 w-full sm:w-64 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                />
                <Search
                  className="absolute left-3 top-3.5 text-gray-400"
                  size={20}
                />
              </div>
              <button
                onClick={openAddModal}
                className="flex items-center justify-center px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <Plus className="mr-2" size={20} />
                Add Product
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100 flex flex-col items-center justify-center">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600 mb-6 max-w-md">
            Get started by adding your first product to the system
          </p>
          <button
            onClick={openAddModal}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Add Product
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
            <p className="text-gray-600 mt-1">
              Manage and view all products in the system
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3 w-full sm:w-64 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
              />
              <Search
                className="absolute left-3 top-3.5 text-gray-400"
                size={20}
              />
            </div>
            <button
              onClick={openAddModal}
              className="flex items-center justify-center px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <Plus className="mr-2" size={20} />
              Add Product
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Image
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Variants
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-right text-sm font-semibold text-gray-700 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredProducts?.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {product.frontImage &&
                    typeof product.frontImage === 'string' ? (
                      <div className="flex items-center">
                        <img
                          src={product.frontImage}
                          alt={product.name}
                          className="h-12 w-12 object-cover rounded-lg shadow-sm"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.onerror = null; // Prevent infinite loop
                            target.src =
                              'https://placehold.co/48x48/e2e8f0/64748b?text=No+Image'; // Fallback image
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <img
                          src="https://placehold.co/48x48/e2e8f0/64748b?text=No+Image"
                          alt="No image"
                          className="h-12 w-12 object-cover rounded-lg shadow-sm"
                        />
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-900">
                      {product.name}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {product.description}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 shadow-sm">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 shadow-sm">
                      {product.variants.length} variant
                      {product.variants.length !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end items-center space-x-2">
                      <button
                        onClick={() => openEditModal(product)}
                        className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-800 transition-colors duration-200"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => {
                          if (
                            window.confirm(
                              `Are you sure you want to delete product ${product.name}?`
                            )
                          ) {
                            deleteProductMutation.mutate(product.id);
                          }
                        }}
                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-800 transition-colors duration-200"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-95 animate-in fade-in-90 zoom-in-90">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1 rounded-full hover:bg-gray-100"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                   <select
  name="category"
  value={formData.category}
  onChange={handleInputChange}
  required
  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
>
  <option value="HOODIE">Hoodie</option>
  <option value="T_SHIRT">T-Shirt</option>
  <option value="SWEATSHIRT">Sweatshirt</option>
  <option value="VEST">Vest</option>
  <option value="CAP">Cap</option>
</select>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Front Image
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageChange(e, 'front')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                        />
                      </div>
                      {imagePreviews.front && (
                        <div className="mt-3">
                          <img
                            src={imagePreviews.front}
                            alt="Front preview"
                            className="h-24 w-24 object-cover rounded-xl shadow-sm"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Back Image
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageChange(e, 'back')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                        />
                      </div>
                      {imagePreviews.back && (
                        <div className="mt-3">
                          <img
                            src={imagePreviews.back}
                            alt="Back preview"
                            className="h-24 w-24 object-cover rounded-xl shadow-sm"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-medium text-gray-700">
                        Variants
                      </label>
                      <button
                        type="button"
                        onClick={addVariant}
                        className="text-blue-600 hover:text-blue-800 text-sm flex items-center font-medium"
                      >
                        <Plus size={16} className="mr-1" /> Add Variant
                      </button>
                    </div>

                    {formData.variants.map((variant, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50 shadow-sm"
                      >
                        <div className="grid grid-cols-12 gap-3">
                          <div className="col-span-3">
                            <label className="block text-xs text-gray-500 mb-1">
                              Name
                            </label>
                            <input
                              type="text"
                              value={variant.name}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  'name',
                                  e.target.value
                                )
                              }
                              required
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-xs text-gray-500 mb-1">
                              Price
                            </label>
                            <input
                              type="number"
                              value={variant.price || ''}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  'price',
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              required
                              min="0"
                              step="0.01"
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-xs text-gray-500 mb-1">
                              Stock
                            </label>
                            <input
                              type="number"
                              value={variant.stock || ''}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  'stock',
                                  parseInt(e.target.value) || 0
                                )
                              }
                              required
                              min="0"
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-xs text-gray-500 mb-1">
                              Size
                            </label>
                            <input
                              type="text"
                              value={variant.size || ''}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  'size',
                                  e.target.value
                                )
                              }
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-xs text-gray-500 mb-1">
                              Color
                            </label>
                            <input
                              type="text"
                              value={variant.color || ''}
                              onChange={(e) =>
                                handleVariantChange(
                                  index,
                                  'color',
                                  e.target.value
                                )
                              }
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                            />
                          </div>
                          <div className="col-span-1 flex items-end">
                            {formData.variants.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeVariant(index)}
                                className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-100"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      resetForm();
                    }}
                    className="px-5 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors duration-200 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      createProductMutation.isPending ||
                      updateProductMutation.isPending
                    }
                    className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-70 font-medium flex items-center"
                  >
                    {createProductMutation.isPending ||
                    updateProductMutation.isPending ? (
                      <>
                        <div className="h-4 w-4 rounded-full border-2 border-t-transparent animate-spin mr-2"></div>
                        Saving...
                      </>
                    ) : editingProduct ? (
                      'Update Product'
                    ) : (
                      'Add Product'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
