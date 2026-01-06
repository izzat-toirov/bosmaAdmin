import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '../../services/productService';
import type { Product, Variant, NewProduct } from '../../types';
import { Search, Plus, Edit, Trash2, X } from 'lucide-react';

const ProductManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [imagePreviews, setImagePreviews] = useState<{
    front?: string;
    back?: string;
  }>({});

  // Form state
  const [formData, setFormData] = useState<NewProduct>({
    name: '',
    description: '',
    category: 'Other', // Default to 'Other'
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
      category: 'Other', // Default to 'Other' instead of empty string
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
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative"
        role="alert"
      >
        <strong className="font-bold">Server Issue! </strong>
        <span className="block sm:inline">
          Server is slow, please wait...: {(error as any).message}
        </span>
      </div>
    );
  }

  // Check if products data is empty
  if (!products || products.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Products</h1>
            <p className="text-gray-600">
              Manage and view all products in the system
            </p>
          </div>
          <div className="flex space-x-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
              />
              <Search
                className="absolute left-3 top-2.5 text-gray-400"
                size={20}
              />
            </div>
            <button
              onClick={openAddModal}
              className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="mr-2" size={20} />
              Add Product
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-8 text-center border border-gray-200">
          <div className="text-gray-500 mb-4">No products found</div>
          <p className="text-gray-600 mb-4">
            Get started by adding your first product
          </p>
          <button
            onClick={openAddModal}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Product
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>
          <p className="text-gray-600">
            Manage and view all products in the system
          </p>
        </div>
        <div className="flex space-x-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search products..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
            />
            <Search
              className="absolute left-3 top-2.5 text-gray-400"
              size={20}
            />
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="mr-2" size={20} />
            Add Product
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Image
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Variants
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products?.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {product.frontImage &&
                    typeof product.frontImage === 'string' ? (
                      <img
                        src={product.frontImage}
                        alt={product.name}
                        className="h-10 w-10 object-cover rounded"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null; // Prevent infinite loop
                          target.src =
                            'https://placehold.co/40x40/e2e8f0/64748b?text=No+Image'; // Fallback image
                        }}
                      />
                    ) : (
                      <img
                        src="https://placehold.co/40x40/e2e8f0/64748b?text=No+Image"
                        alt="No image"
                        className="h-10 w-10 object-cover rounded"
                      />
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {product.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {product.description}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {product.category}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {product.variants.length} variant
                    {product.variants.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => openEditModal(product)}
                      className="text-primary hover:text-blue-900 mr-3"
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
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                    >
                      <option value="Electronics">Electronics</option>
                      <option value="Clothing">Clothing</option>
                      <option value="Home & Garden">Home & Garden</option>
                      <option value="Beauty">Beauty</option>
                      <option value="Sports">Sports</option>
                      <option value="Books">Books</option>
                      <option value="Toys">Toys</option>
                      <option value="Health">Health</option>
                      <option value="Automotive">Automotive</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Front Image
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageChange(e, 'front')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                        />
                      </div>
                      {imagePreviews.front && (
                        <div className="mt-2">
                          <img
                            src={imagePreviews.front}
                            alt="Front preview"
                            className="h-20 w-20 object-cover rounded"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Back Image
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageChange(e, 'back')}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"
                        />
                      </div>
                      {imagePreviews.back && (
                        <div className="mt-2">
                          <img
                            src={imagePreviews.back}
                            alt="Back preview"
                            className="h-20 w-20 object-cover rounded"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Variants
                      </label>
                      <button
                        type="button"
                        onClick={addVariant}
                        className="text-primary text-sm flex items-center"
                      >
                        <Plus size={16} className="mr-1" /> Add Variant
                      </button>
                    </div>

                    {formData.variants.map((variant, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-md p-4 mb-3"
                      >
                        <div className="grid grid-cols-12 gap-2">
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
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-primary focus:border-primary"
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
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-primary focus:border-primary"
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
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-primary focus:border-primary"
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
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-primary focus:border-primary"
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
                              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-primary focus:border-primary"
                            />
                          </div>
                          <div className="col-span-1 flex items-end">
                            {formData.variants.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeVariant(index)}
                                className="text-red-600 hover:text-red-800"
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

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      resetForm();
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      createProductMutation.isPending ||
                      updateProductMutation.isPending
                    }
                    className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {createProductMutation.isPending ||
                    updateProductMutation.isPending
                      ? 'Saving...'
                      : editingProduct
                      ? 'Update Product'
                      : 'Add Product'}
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
