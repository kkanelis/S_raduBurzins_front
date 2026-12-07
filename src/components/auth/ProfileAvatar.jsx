import { useProfileMedia } from '../../utils/useProfileMedia';

function ProfileAvatar({ user, className = '' }) {
  const userId = user?.id;
  const imageUrl = useProfileMedia(userId, 'avatar', user?.updated_at, Boolean(user?.avatar_path));
  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase();

  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-dark-purple to-medium-purple text-sm font-black text-white ${className}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={`${user.first_name} ${user.last_name}`} className="h-full w-full object-cover" decoding="async" />
      ) : (
        initials
      )}
    </span>
  );
}

export default ProfileAvatar;
