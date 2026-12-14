import { useEffect, useState } from 'react';
import { resolveImageUrl } from '../../utils/format.js';
import {
  PanLogoIcon,
  ChefHatIcon,
  CarrotIcon,
  PotIcon,
  DessertIcon,
  DrinkIcon,
  HeartIcon,
  StarIcon,
} from '../icons/BepNhaIcons.jsx';

export const AVATAR_PRESETS = [
  { key: 'preset:chef', label: 'Đầu bếp', bg: 'from-amber-400 via-orange-500 to-rose-500', Icon: ChefHatIcon },
  { key: 'preset:pan', label: 'Chảo vàng', bg: 'from-orange-400 via-amber-500 to-orange-600', Icon: PanLogoIcon },
  { key: 'preset:carrot', label: 'Cà rốt tươi', bg: 'from-emerald-400 via-teal-500 to-green-600', Icon: CarrotIcon },
  { key: 'preset:pot', label: 'Nồi ngon', bg: 'from-rose-400 via-orange-500 to-amber-600', Icon: PotIcon },
  { key: 'preset:flan', label: 'Bánh ngọt', bg: 'from-yellow-300 via-amber-400 to-orange-500', Icon: DessertIcon },
  { key: 'preset:tea', label: 'Trà xanh', bg: 'from-teal-300 via-emerald-500 to-cyan-600', Icon: DrinkIcon },
  { key: 'preset:heart', label: 'Đam mê bếp', bg: 'from-pink-400 via-rose-500 to-red-600', Icon: HeartIcon },
  { key: 'preset:star', label: 'Siêu đầu bếp', bg: 'from-indigo-400 via-violet-500 to-purple-600', Icon: StarIcon },
];

const INITIAL_GRADIENTS = [
  'from-orange-400 via-amber-500 to-rose-500',
  'from-rose-400 via-pink-500 to-orange-500',
  'from-emerald-400 via-teal-500 to-cyan-600',
  'from-sky-400 via-blue-500 to-indigo-600',
  'from-amber-400 via-orange-500 to-red-500',
  'from-violet-400 via-purple-500 to-fuchsia-600',
];

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const hashName = (name = '') =>
  name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

const SIZE_MAP = {
  xs: { box: 'h-6 w-6 text-[10px]', icon: 15 },
  sm: { box: 'h-8 w-8 text-xs', icon: 20 },
  md: { box: 'h-10 w-10 text-sm', icon: 24 },
  lg: { box: 'h-14 w-14 text-lg', icon: 34 },
  xl: { box: 'h-24 w-24 text-2xl', icon: 58 },
};

const UserAvatar = ({ user, size = 'sm', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const spec = SIZE_MAP[size] ?? SIZE_MAP.sm;
  const avatarUrl = user?.avatarUrl ?? '';
  const name = user?.name ?? 'Thành viên';

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const preset = AVATAR_PRESETS.find((p) => p.key === avatarUrl);
  if (preset) {
    const PresetIcon = preset.Icon;
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${preset.bg} ring-2 ring-white/80 dark:ring-stone-700/90 ${spec.box} ${className}`}
        aria-hidden="true"
      >
        <PresetIcon size={spec.icon} className="relative z-10" />
      </span>
    );
  }

  if (avatarUrl && !imgFailed) {
    return (
      <span
        className={`relative inline-flex shrink-0 overflow-hidden rounded-full bg-stone-200 ring-2 ring-white/85 shadow-sm dark:bg-stone-700 dark:ring-stone-700 ${spec.box} ${className}`}
      >
        <img
          src={resolveImageUrl(avatarUrl)}
          alt={name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  const grad = INITIAL_GRADIENTS[hashName(name) % INITIAL_GRADIENTS.length];
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${grad} font-bold text-white ring-2 ring-white/80 dark:ring-stone-700/90 ${spec.box} ${className}`}
      aria-hidden="true"
    >
      <span className="relative z-10">{getInitials(name)}</span>
    </span>
  );
};

export default UserAvatar;
