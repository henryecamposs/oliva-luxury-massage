// Fecha y hora: 2026-12-19 15:50:00-04:00
import { useCallback, useEffect, useState } from 'react';
import { blogService, type UpsertBlogPostInput } from '@/services/blog.service';
import type { BlogPost } from '@/types/domain';

export function useBlog(options: { includeDrafts?: boolean } = {}) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = options.includeDrafts
        ? await blogService.listAll()
        : await blogService.listPublished();
      setPosts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los artículos.');
    } finally {
      setLoading(false);
    }
  }, [options.includeDrafts]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const savePost = async (input: UpsertBlogPostInput) => {
    const saved = await blogService.upsert(input);
    await refresh();
    return saved;
  };

  const removePost = async (id: string) => {
    await blogService.remove(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  return { posts, loading, error, refresh, savePost, removePost };
}
