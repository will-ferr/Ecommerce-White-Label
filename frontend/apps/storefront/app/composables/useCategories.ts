/**
 * Top-level categories for the store navigation. Header and footer share one
 * request; if it fails, the navigation is simply left out.
 */
export function useCategories() {
  const api = useStoreApi()
  return useAsyncData('nav-categories', () => api.categories().then((items) => items.filter((item) => !item.parentId)).catch(() => []), {
    default: () => [],
  })
}
