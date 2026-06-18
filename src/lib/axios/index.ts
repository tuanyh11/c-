import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";


const axiosInstance = axios.create({
    baseURL: "/api",
    withCredentials: true
})

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

interface ErrorResponse {
    code: string;
    message: string;
}

axiosInstance.interceptors.response.use(
    response => {
        return response.data?.data ?? response.data
    },
    async (error: AxiosError<ErrorResponse>) => {
        const originalRequest = error.config as CustomAxiosRequestConfig;

        if (error?.response?.status === 401
            && !originalRequest._retry)
        {
            originalRequest._retry = true;

            try {
                await axiosInstance.post("/auth/refresh-token");
                return axiosInstance(originalRequest);
            } catch {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);

    }
)

const api = {
  get: <T>(url: string, config?: any) => axiosInstance.get(url, config) as unknown as Promise<T>,
  post: <T>(url: string, data?: any, config?: any) => axiosInstance.post(url, data, config) as unknown as Promise<T>,
  put: <T>(url: string, data?: any, config?: any) => axiosInstance.put(url, data, config) as unknown as Promise<T>,
  delete: <T>(url: string, config?: any) => axiosInstance.delete(url, config) as unknown as Promise<T>,
};

export default api;