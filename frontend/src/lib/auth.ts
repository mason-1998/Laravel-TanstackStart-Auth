import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/lib/axios'
import { useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'

export const getUser = async () => {
  const { data } = await axios.get('/api/user')
  return data
}

export interface User {
  id: number,
  username: string,
}

export interface AuthState {
  user: User | null,
  isAuthenticated: boolean,
  isLoading: boolean,
  logout: () => void,
}

export const useAuth = () => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: user, isLoading } = useQuery({
    queryKey: ['user'],
    queryFn: getUser,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
  })

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await axios.post('/api/logout')
    },
    onSuccess: () => {
      queryClient.setQueryData(['user'], null)
      queryClient.clear()
      router.navigate({ to: '/'})
    },
  })

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync()
  }, [logoutMutation])

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    logout,
  }
}
