import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

const PROFILE_MEDIA_CACHE_TIME = 10 * 60 * 1000;

export function useProfileMedia(userId, kind, version, enabled = true) {
  const versionKey = version || '';
  const endpoint = userId
    ? `/api/users/${userId}/${kind}`
    : `/api/profile/${kind}`;
  const { data: blob } = useQuery({
    queryKey: ['profile-media', userId, kind, versionKey],
    queryFn: async ({ signal }) => {
      const { data } = await api.get(endpoint, {
        responseType: 'blob',
        params: { v: versionKey },
        signal,
      });
      return data;
    },
    enabled: Boolean(enabled && (userId || kind === 'avatar')),
    staleTime: PROFILE_MEDIA_CACHE_TIME,
    gcTime: PROFILE_MEDIA_CACHE_TIME,
    retry: false,
  });
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (!blob) {
      setImageUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(blob);
    setImageUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  return imageUrl;
}
