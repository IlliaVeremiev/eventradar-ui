import { defineBoot } from '#q-app/wrappers'
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";

const HOUR = 60 * 60 * 1000;

export default defineBoot(({ app }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: 2 * HOUR,
        retry: 0
      },
    },
  })

  app.use(VueQueryPlugin, { queryClient })
})
