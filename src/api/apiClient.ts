import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://bosma-uz.onrender.com/api',
  timeout: 30000, // 30 seconds for slow backends
});

// Add a request interceptor to include the auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    // Only add Authorization header if token exists and is not 'undefined'
    if (token && token !== 'undefined') {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add debugging logs
    console.log(
      'API Request:',
      config.method?.toUpperCase(),
      config.url,
      config
    );

    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add a response interceptor for debugging
apiClient.interceptors.response.use(
  (response) => {
    console.log(
      'API Response:',
      response.status,
      response.config.url,
      response
    );
    return response;
  },
  (error) => {
    console.error(
      'API Response Error:',
      error.response?.status,
      error.config?.url,
      error
    );
    return Promise.reject(error);
  }
);

export default apiClient;
