import { visibleProjects as projects } from '~/data/projects'

export type Filter = 'all' | 'public' | 'private'

export function usePortfolio() {
  const base = useRuntimeConfig().app.baseURL
  const query = useState('query', () => '')
  const filter = useState<Filter>('filter', () => 'all')
  const selectedRepo = useState<string | null>('selected', () => null)

  const list = computed(() => {
    const q = query.value.trim().toLowerCase()
    return projects.filter(p =>
      (filter.value === 'all' || (filter.value === 'public') === p.isPublic)
      && (!q || [p.title, p.repo, p.desc, String(p.year), p.type ?? '', ...(p.stack ?? [])].join(' ').toLowerCase().includes(q)))
  })
  const selected = computed(() => projects.find(p => p.repo === selectedRepo.value) ?? null)
  const thumb = (name: string) => `${base}thumbs/${name}.webp`

  return { query, filter, selectedRepo, selected, list, thumb }
}
