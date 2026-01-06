import { useQuery, useMutation } from '@tanstack/react-query';

// Generic hook for API queries
export const useApiQuery = <TData, TError = unknown>(
  queryKey: string[],
  apiFunction: () => Promise<TData>,
  options?: any
) => {
  return useQuery<TData, TError>({
    queryKey,
    queryFn: apiFunction,
    ...options,
  });
};

// Generic hook for API mutations
export const useApiMutation = <TData, TVariables = void, TError = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: any
) => {
//   const queryClient = useQueryClient();

  return useMutation<TData, TError, TVariables>({
    mutationFn,
    onSuccess: (data, variables, context) => {
      // Call the original onSuccess if provided
      if (options?.onSuccess) {
        options.onSuccess(data, variables, context);
      }
    },
    ...options,
  });
};
