
const baseProps = (size, className, title) => ({
  width: size,
  height: size,
  viewBox: '0 0 48 48',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  className: `shrink-0 select-none ${className}`,
  'aria-hidden': title ? undefined : true,
  role: title ? 'img' : undefined,
});

export const PanLogoIcon = ({ size = 44, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <rect x="3" y="3" width="42" height="42" rx="12" fill="#E66012" />
    {/* Tay cầm chảo */}
    <path d="M31.5 31.5L39 39" stroke="#27272A" strokeWidth="4.4" strokeLinecap="round" />
    {/* Thân chảo 2D */}
    <circle cx="22.5" cy="22.5" r="13.5" fill="#18181B" />
    <circle cx="22.5" cy="22.5" r="10.2" fill="#27272A" />
    {/* Trứng ốp la phẳng */}
    <path
      d="M16.2 19.8C15.7 16.5 19.2 14.4 22.8 15.2C26.5 14.2 30.2 17.1 29.4 20.9C30.4 24.4 27.6 28.4 23.6 28C20.2 29.4 15.6 27.2 16.1 23.2C15.5 22 15.7 20.7 16.2 19.8Z"
      fill="#FFFDF9"
    />
    <circle cx="23.1" cy="21.8" r="4.1" fill="#F59E0B" />
  </svg>
);

export const HomeIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M11 22V37C11 39.2 12.8 41 15 41H33C35.2 41 37 39.2 37 37V22L24 12L11 22Z" fill="#FDBA74" />
    <path
      d="M7 22.5L22.2 10C23.3 9.1 24.7 9.1 25.8 10L41 22.5"
      stroke="#EA580C"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="19.5" y="27" width="9" height="14" rx="3" fill="#C2410C" />
  </svg>
);

export const SearchGlassIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="21" cy="21" r="12" fill="#38BDF8" fillOpacity="0.2" stroke="#EA580C" strokeWidth="4" />
    <path d="M30.5 30.5L40 40" stroke="#EA580C" strokeWidth="4.6" strokeLinecap="round" />
  </svg>
);

export const CarrotIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path
      d="M31 17C31.5 12 34.5 8.5 39 7.5C38.5 12 35.5 15.5 31 17Z"
      fill="#22C55E"
    />
    <path
      d="M29 14.5C28.2 10.5 30 7 33 5.5C33.8 9.2 32 12.6 29 14.5Z"
      fill="#16A34A"
    />
    <path
      d="M33.5 19.5C37.5 19 40.8 20.5 42.2 23.2C38.6 24.4 35.4 22.8 33.5 19.5Z"
      fill="#16A34A"
    />
    <path
      d="M27.8 14.4C31.2 14.8 33.6 17.2 33.8 20.6C34 23.8 25.5 34 14.8 40.5C12.2 42 8.9 39.1 10.2 36.2C14.8 25.6 24.2 14 27.8 14.4Z"
      fill="#F97316"
    />
    <path d="M21 22.5L24.5 25.5" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M16.5 28.5L19.8 31.2" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const CalendarIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <rect x="7" y="10" width="34" height="31" rx="7" fill="#F5F5F4" stroke="#A8A29E" strokeOpacity="0.45" strokeWidth="1.5" />
    <path d="M7 17C7 13.1 10.1 10 14 10H34C37.9 10 41 13.1 41 17V20H7V17Z" fill="#EF4444" />
    <rect x="14.5" y="6" width="3.8" height="8.5" rx="1.9" fill="#57534E" />
    <rect x="29.7" y="6" width="3.8" height="8.5" rx="1.9" fill="#57534E" />
    <rect x="13" y="24.5" width="5" height="5" rx="1.5" fill="#F97316" />
    <rect x="21.5" y="24.5" width="5" height="5" rx="1.5" fill="#D6D3D1" />
    <rect x="30" y="24.5" width="5" height="5" rx="1.5" fill="#D6D3D1" />
    <rect x="13" y="32" width="5" height="5" rx="1.5" fill="#D6D3D1" />
    <rect x="21.5" y="32" width="5" height="5" rx="1.5" fill="#22C55E" />
    <rect x="30" y="32" width="5" height="5" rx="1.5" fill="#D6D3D1" />
  </svg>
);

export const RecipeBookIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <rect x="9" y="6" width="30" height="36" rx="6" fill="#EA580C" />
    <rect x="9" y="6" width="6.5" height="36" rx="3" fill="#9A3412" />
    <path d="M27.5 6H33.5V19L30.5 16.5L27.5 19V6Z" fill="#F43F5E" />
    <rect x="19" y="24.5" width="15" height="3" rx="1.5" fill="#FFF7ED" />
    <rect x="19" y="30.5" width="10.5" height="3" rx="1.5" fill="#FFEDD5" />
  </svg>
);

export const HeartIcon = ({ size = 24, filled = true, outlineColor = 'currentColor', className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    {filled ? (
      <path
        d="M24 41C23 41 21.9 40.6 21 39.8C11.4 31.8 6 26.5 6 18.7C6 12.2 10.9 7.8 16.7 7.8C20 7.8 22.7 9.4 24 11.7C25.3 9.4 28 7.8 31.3 7.8C37.1 7.8 42 12.2 42 18.7C42 26.5 36.6 31.8 27 39.8C26.1 40.6 25 41 24 41Z"
        fill="#F43F5E"
      />
    ) : (
      <path
        d="M24 40.5C23 40.5 22 40.1 21.2 39.4C11.9 31.6 6.5 26.5 6.5 18.9C6.5 12.7 11.2 8.4 16.8 8.4C20 8.4 22.7 10 24 12.3C25.3 10 28 8.4 31.2 8.4C36.8 8.4 41.5 12.7 41.5 18.9C41.5 26.5 36.1 31.6 26.8 39.4C26 40.1 25 40.5 24 40.5Z"
        fill="none"
        stroke={outlineColor}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

export const ChefHatIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path
      d="M13 30V26.5C9.5 25.5 7 22.3 7 18.5C7 14 10.6 10.5 15.1 10.5C15.9 10.5 16.6 10.6 17.3 10.8C18.8 8.2 21.3 6.5 24 6.5C26.7 6.5 29.2 8.2 30.7 10.8C31.4 10.6 32.1 10.5 32.9 10.5C37.4 10.5 41 14 41 18.5C41 22.3 38.5 25.5 35 26.5V30H13Z"
      fill="#F5F5F4"
      stroke="#A8A29E"
      strokeOpacity="0.5"
      strokeWidth="1.5"
    />
    <rect x="13" y="30" width="22" height="9" rx="3" fill="#EA580C" />
    <path d="M18 34.5H30" stroke="#FFF7ED" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const PotIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M18 11V8M24 10V6.5M30 11V8" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M6 21.5H10M38 21.5H42" stroke="#C2410C" strokeWidth="3.6" strokeLinecap="round" />
    <rect x="9.5" y="20" width="29" height="19" rx="6" fill="#EA580C" />
    <rect x="8" y="16" width="32" height="5" rx="2.5" fill="#F97316" />
    <rect x="20.5" y="12.5" width="7" height="4" rx="2" fill="#C2410C" />
  </svg>
);

export const SoupBowlIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M17.5 14V9.5M24 13V8M30.5 14V9.5" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
    <ellipse cx="24" cy="21" rx="16.5" ry="5" fill="#F59E0B" />
    <circle cx="19" cy="20.5" r="2.1" fill="#22C55E" />
    <circle cx="28" cy="21" r="2.2" fill="#EF4444" />
    <circle cx="23.8" cy="19.8" r="1.8" fill="#FEF08A" />
    <path d="M7.5 21C7.5 31.8 14.5 38.5 24 38.5C33.5 38.5 40.5 31.8 40.5 21H7.5Z" fill="#0284C7" />
    <rect x="17" y="37" width="14" height="3.5" rx="1.75" fill="#0369A1" />
  </svg>
);

export const WokIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="18" cy="19.5" r="3.4" fill="#22C55E" />
    <circle cx="24.5" cy="17.5" r="3.6" fill="#EF4444" />
    <circle cx="30" cy="20" r="3.2" fill="#F59E0B" />
    <path d="M35 24L42 19" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
    <path d="M7.5 23.5C7.5 32.2 14.6 38 23.5 38C32.4 38 39 32.2 39 23.5H7.5Z" fill="#3F3F46" />
    <path d="M19 41.5L23.5 39L28 41.5" stroke="#F97316" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const FriedIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M27 27L35.5 35.5" stroke="#E7E5E4" strokeWidth="5.2" strokeLinecap="round" />
    <circle cx="37.8" cy="34" r="3.1" fill="#E7E5E4" />
    <circle cx="34.2" cy="37.6" r="3.1" fill="#E7E5E4" />
    <path
      d="M11 11C15.5 6.8 23.6 7.8 28.5 13C33 17.8 32.6 24.4 28.8 28.2C25 32 18.4 32.4 13.6 27.9C8.4 23 7.2 14.8 11 11Z"
      fill="#F59E0B"
    />
    <circle cx="17" cy="16" r="2.2" fill="#D97706" />
  </svg>
);

export const DessertIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <ellipse cx="24" cy="38.5" rx="17" ry="4" fill="#E7E5E4" />
    <path d="M14.5 19.5C15.2 16 19.2 14.5 24 14.5C28.8 14.5 32.8 16 33.5 19.5L36.5 35.5C36.8 37 35.5 38 34 38H14C12.5 38 11.2 37 11.5 35.5L14.5 19.5Z" fill="#FBBF24" />
    <path
      d="M14.5 19.5C15.2 16 19.2 14.5 24 14.5C28.8 14.5 32.8 16 33.5 19.5C32.2 21.8 30.2 21.8 29 20.6C27.4 22.6 24.8 22.8 23.5 21C22 22.8 19.6 22.6 18.4 20.6C17.2 21.8 15.5 21.6 14.5 19.5Z"
      fill="#B45309"
    />
    <circle cx="24" cy="11.5" r="3.6" fill="#F43F5E" />
  </svg>
);

export const DrinkIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M18 14.5V10.5M25 13.5V9.5" stroke="#10B981" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M33.5 22.5H37.5C39.8 22.5 41.5 24.2 41.5 26.5C41.5 28.8 39.8 30.5 37.5 30.5H33.5" stroke="#059669" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M10 19H34V29C34 34.5 29.5 39 24 39H20C14.5 39 10 34.5 10 29V19Z" fill="#10B981" />
    <rect x="13" y="21.5" width="18" height="3.2" rx="1.6" fill="#A7F3D0" />
  </svg>
);

export const PlateIcon = ({ size = 26, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="24" cy="24" r="16" fill="#E7E5E4" />
    <circle cx="24" cy="24" r="10.5" fill="#F5F5F4" stroke="#A8A29E" strokeWidth="2" />
    <circle cx="24" cy="24" r="4" fill="#F97316" />
  </svg>
);

export const CategoryIcon = ({ name, size = 26, className = '' }) => {
  switch (name) {
    case 'Món chính':
      return <PotIcon size={size} className={className} />;
    case 'Món canh':
      return <SoupBowlIcon size={size} className={className} />;
    case 'Món xào':
      return <WokIcon size={size} className={className} />;
    case 'Món chiên':
      return <FriedIcon size={size} className={className} />;
    case 'Tráng miệng':
      return <DessertIcon size={size} className={className} />;
    case 'Đồ uống':
      return <DrinkIcon size={size} className={className} />;
    default:
      return <PlateIcon size={size} className={className} />;
  }
};

export const ClockIcon = ({ size = 20, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="24" cy="24" r="16.5" fill="#F59E0B" fillOpacity="0.16" stroke="#F59E0B" strokeWidth="3.5" />
    <path d="M24 14.5V24L30.5 28" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const StarIcon = ({ size = 20, filled = true, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path
      d="M24 6L29.5 17.2L41.8 19L32.9 27.6L35 39.8L24 34L13 39.8L15.1 27.6L6.2 19L18.5 17.2L24 6Z"
      fill={filled ? '#F59E0B' : '#A8A29E'}
      fillOpacity={filled ? 1 : 0.32}
    />
  </svg>
);

export const SunIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="24" cy="24" r="9" fill="#F59E0B" />
    <path
      d="M24 6V10.5M24 37.5V42M6 24H10.5M37.5 24H42M11.3 11.3L14.5 14.5M33.5 33.5L36.7 36.7M36.7 11.3L33.5 14.5M14.5 33.5L11.3 36.7"
      stroke="#F59E0B"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
  </svg>
);

export const MoonIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path
      d="M35.5 29.8C32.4 31.1 28.8 31 25.6 29.3C20.2 26.4 17.8 20.1 19.8 14.4C20.4 12.6 21.4 11 22.8 9.8C15.4 10.4 9.5 16.6 9.5 24.2C9.5 32.2 16 38.7 24 38.7C29.4 38.7 34.1 35.8 36.6 31.4C36.3 30.8 35.9 30.3 35.5 29.8Z"
      fill="#6366F1"
    />
  </svg>
);

export const SparkleIcon = ({ size = 22, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M22 7L25.8 18.2L37 22L25.8 25.8L22 37L18.2 25.8L7 22L18.2 18.2L22 7Z" fill="#F59E0B" />
    <path d="M36 6L37.5 10.5L42 12L37.5 13.5L36 18L34.5 13.5L30 12L34.5 10.5L36 6Z" fill="#FB923C" />
  </svg>
);

export const UserIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="24" cy="16.5" r="7.5" fill="#3B82F6" />
    <path d="M10 39C10 31.8 16.3 27 24 27C31.7 27 38 31.8 38 39" fill="#3B82F6" />
  </svg>
);

export const KeyLockIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M16 21V16C16 11.6 19.6 8 24 8C28.4 8 32 11.6 32 16V21" stroke="#A1A1AA" strokeWidth="4" strokeLinecap="round" />
    <rect x="11" y="20" width="26" height="20" rx="6" fill="#F59E0B" />
    <circle cx="24" cy="29" r="2.6" fill="#78350F" />
    <path d="M24 31.5V35" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

export const CameraIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M16.5 13L19 9.5H29L31.5 13H37C39.8 13 42 15.2 42 18V35C42 37.8 39.8 40 37 40H11C8.2 40 6 37.8 6 35V18C6 15.2 8.2 13 11 13H16.5Z" fill="#8B5CF6" />
    <circle cx="24" cy="26.5" r="7.5" fill="#EDE9FE" />
    <circle cx="24" cy="26.5" r="4.2" fill="#5B21B6" />
  </svg>
);

export const LogoutIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M21 9H13C10.8 9 9 10.8 9 13V35C9 37.2 10.8 39 13 39H21" stroke="#F43F5E" strokeWidth="3.8" strokeLinecap="round" />
    <path d="M20 24H39M32 17L39 24L32 31" stroke="#F43F5E" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ShieldAdminIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M24 6L39 11.5V23.5C39 33 32.5 39.2 24 42C15.5 39.2 9 33 9 23.5V11.5L24 6Z" fill="#7C3AED" />
    <path d="M17.5 24.2L22 28.6L31 19.4" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CheckShieldIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="24" cy="24" r="17" fill="#10B981" />
    <path d="M16.5 24.5L21.5 29.5L32 19" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DonateQrIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <rect x="6" y="6" width="36" height="36" rx="9" fill="#10B981" />
    <rect x="12" y="12" width="9" height="9" rx="2" fill="#FFFFFF" />
    <rect x="14.5" y="14.5" width="4" height="4" rx="1" fill="#047857" />
    <rect x="27" y="12" width="9" height="9" rx="2" fill="#FFFFFF" />
    <rect x="29.5" y="14.5" width="4" height="4" rx="1" fill="#047857" />
    <rect x="12" y="27" width="9" height="9" rx="2" fill="#FFFFFF" />
    <rect x="14.5" y="29.5" width="4" height="4" rx="1" fill="#047857" />
    <rect x="27" y="27" width="4" height="4" rx="1" fill="#FFFFFF" />
    <rect x="32" y="32" width="4" height="4" rx="1" fill="#FFFFFF" />
    <rect x="32" y="27" width="4" height="3.5" rx="1" fill="#A7F3D0" />
  </svg>
);

export const GiftHeartIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <rect x="9" y="21" width="30" height="19" rx="4" fill="#F97316" />
    <rect x="7" y="15" width="34" height="7" rx="3" fill="#EA580C" />
    <rect x="21.5" y="15" width="5" height="25" fill="#FDE68A" />
    <path d="M24 15C20 15 16 12.5 16 9.8C16 7.8 18 6.8 20 8C22 9.2 23.2 11.8 24 15Z" fill="#F43F5E" />
    <path d="M24 15C28 15 32 12.5 32 9.8C32 7.8 30 6.8 28 8C26 9.2 24.8 11.8 24 15Z" fill="#F43F5E" />
  </svg>
);

export const ShoppingBagIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path d="M17 17V13C17 9.5 20.1 7 24 7C27.9 7 31 9.5 31 13V17" stroke="#10B981" strokeWidth="3.6" strokeLinecap="round" />
    <path d="M10 16H38L40 37C40.3 39.2 38.5 41 36.3 41H11.7C9.5 41 7.7 39.2 8 37L10 16Z" fill="#10B981" />
    <circle cx="18" cy="23" r="2" fill="#FFFFFF" />
    <circle cx="30" cy="23" r="2" fill="#FFFFFF" />
  </svg>
);

export const FlameIcon = ({ size = 20, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <path
      d="M25.5 7C26 14 34 17.5 34 27C34 34 29 40 22.5 40C16 40 12 35 12 28.5C12 22.5 16.5 18 18.5 13C20.5 16 21.8 17.8 22 19C23.5 15 24 11 25.5 7Z"
      fill="#F97316"
    />
    <path
      d="M23 23.5C25.2 26.5 28 28.5 28 32C28 35.2 25.6 37.5 22.8 37.5C20 37.5 18 35.5 18 32.6C18 29.5 20.8 27 23 23.5Z"
      fill="#FDE047"
    />
  </svg>
);

export const ServingsIcon = ({ size = 20, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="18" cy="17" r="6" fill="#3B82F6" />
    <circle cx="31.5" cy="19" r="4.8" fill="#60A5FA" />
    <path d="M8 38C8 31.8 12.5 27.5 18.5 27.5C24.5 27.5 29 31.8 29 38H8Z" fill="#3B82F6" />
    <path d="M29 38C29 33.4 32 30 36 30C39.2 30 41.5 32.5 41.5 38H29Z" fill="#60A5FA" />
  </svg>
);

export const PlusBadgeIcon = ({ size = 20, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="24" cy="24" r="17" fill="currentColor" fillOpacity="0.2" />
    <path d="M24 15V33M15 24H33" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
  </svg>
);

export const MenuBarsIcon = ({ size = 22, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M9 14H39M9 24H39M9 34H30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const CloseIcon = ({ size = 20, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M13 13L35 35M35 13L13 35" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
  </svg>
);

export const ChevronDownIcon = ({ size = 18, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 18L24 30L36 18" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowRightIcon = ({ size = 18, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M10 24H38M28 14L38 24L28 34" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronLeftIcon = ({ size = 18, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M30 12L18 24L30 36" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronRightIcon = ({ size = 18, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M18 12L30 24L18 36" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const EditIcon = ({ size = 20, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path
      d="M32.5 9.5L38.5 15.5L18.5 35.5L10 38L12.5 29.5L32.5 9.5Z"
      fill="#F59E0B"
      fillOpacity="0.2"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const TrashIcon = ({ size = 20, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M11 14H37M18 14V10H30V14M14 14L16 38H32L34 14" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21 21V31M27 21V31" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const CopyIcon = ({ size = 20, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <rect x="16" y="16" width="22" height="24" rx="4" stroke="currentColor" strokeWidth="3.6" />
    <path d="M30 16V11C30 9.3 28.7 8 27 8H12C10.3 8 9 9.3 9 11V29C9 30.7 10.3 32 12 32H16" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
  </svg>
);

export const PrintIcon = ({ size = 20, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M14 16V9H34V16" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" />
    <rect x="8" y="16" width="32" height="16" rx="4" stroke="currentColor" strokeWidth="3.4" />
    <rect x="14" y="27" width="20" height="12" rx="2" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="3.4" />
  </svg>
);

export const EyeIcon = ({ size = 20, off = false, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6 24C10.2 16 16.5 12 24 12C31.5 12 37.8 16 42 24C37.8 32 31.5 36 24 36C16.5 36 10.2 32 6 24Z" stroke="currentColor" strokeWidth="3.6" strokeLinejoin="round" />
    <circle cx="24" cy="24" r="5" stroke="currentColor" strokeWidth="3.6" />
    {off && <path d="M9 9L39 39" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />}
  </svg>
);

export const ArrowUpIcon = ({ size = 20, className = '' }) => (
  <svg {...baseProps(size, className)}>
    <path d="M24 38V11M13 22L24 11L35 22" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const AlertCircleIcon = ({ size = 22, type = 'info', className = '' }) => {
  const fill = type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#0EA5E9';
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="24" cy="24" r="17" fill={fill} />
      {type === 'success' ? (
        <path d="M16.5 24.5L21.5 29.5L32 19" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      ) : type === 'error' ? (
        <path d="M17.5 17.5L30.5 30.5M30.5 17.5L17.5 30.5" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="24" cy="16.5" r="2.3" fill="#FFFFFF" />
          <path d="M24 22.5V32.5" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const BellIcon = ({ size = 24, className = '', title }) => (
  <svg {...baseProps(size, className, title)}>
    {title && <title>{title}</title>}
    <circle cx="24" cy="9" r="3" fill="#D97706" />
    <path
      d="M12.5 29.5C12.5 29.5 14 27 14 21C14 15.2 18.4 11 24 11C29.6 11 34 15.2 34 21C34 27 35.5 29.5 35.5 29.5C36.6 31.1 35.5 33.5 33.4 33.5H14.6C12.5 33.5 11.4 31.1 12.5 29.5Z"
      fill="#F59E0B"
    />
    <path d="M19.5 35.5C20.2 38 22 39.5 24 39.5C26 39.5 27.8 38 28.5 35.5H19.5Z" fill="#D97706" />
  </svg>
);
