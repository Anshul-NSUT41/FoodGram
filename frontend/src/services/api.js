import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
})

export function getApiError(error) {
  return error.response?.data?.message || error.message || 'Something went wrong.'
}

export default api
