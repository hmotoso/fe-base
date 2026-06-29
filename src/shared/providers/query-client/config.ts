import { MutationCache, QueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from 'sonner'
import i18n from '@/shared/libs/i18n'
import { getErrorI18nKey } from '@/shared/utils/error-mapper'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 1 minute — components sharing the same query key
      // will reuse the cached result instead of firing a new request on every mount.
      staleTime: 60 * 1000,

      // Do not retry on 4xx client errors (except 429 Too Many Requests),
      // since the server's answer won't change on subsequent attempts.
      // Retry up to 2 times for network failures and 5xx server errors.
      retry: (failureCount, error) => {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status
          if (status && status >= 400 && status < 500 && status !== 429)
            return false
        }
        return failureCount < 2
      },

      // Keeps data fresh when the user returns to the tab.
      // Set to false for heavy dashboards or form-heavy pages to avoid unexpected refetches.
      refetchOnWindowFocus: true,
    },
    mutations: {
      // Mutations have side effects — retrying a POST could create duplicate records.
      retry: false,
    },
  },
  mutationCache: new MutationCache({
    onError: (error) => {
      const key = getErrorI18nKey(error)
      toast.error(i18n.t(key, { ns: 'errors' }))
    },
  }),
})
