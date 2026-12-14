import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { recipesApi } from '../../api/recipes.api.js';
import { searchApi } from '../../api/search.api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import RecipeGrid from '../../components/recipes/RecipeGrid.jsx';
import HeroBannerSlider from '../../components/home/HeroBannerSlider.jsx';
import Alert from '../../components/common/Alert.jsx';
import UserAvatar from '../../components/common/UserAvatar.jsx';
import {
  DIFFICULTY_LABEL,
  formatMinutes,
  getVietnamGreeting,
  handleImageError,
  resolveImageUrl,
} from '../../utils/format.js';
import {
  SearchGlassIcon,
  SparkleIcon,
  StarIcon,
  FlameIcon,
  ClockIcon,
  ArrowRightIcon,
  ChefHatIcon,
} from '../../components/icons/BepNhaIcons.jsx';

const VI_GROUPS = {
  a: '[aàáảãạăằắẳẵặâầấẩẫậ]',
  e: '[eèéẻẽẹêềếểễệ]',
  i: '[iìíỉĩị]',
  o: '[oòóỏõọôồốổỗộơờớởỡợ]',
  u: '[uùúủũụưừứửữự]',
  y: '[yỳýỷỹỵ]',
  d: '[dđ]',
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const renderHighlightedTitle = (title, rawQuery) => {
  const q = rawQuery.trim();
  if (!q) return title;
  try {
    const pattern = Array.from(q.toLowerCase())
      .map((ch) => VI_GROUPS[ch] ?? escapeRegex(ch))
      .join('');
    const match = title.match(new RegExp(pattern, 'i'));
    if (!match || match.index === undefined) return title;
    const start = match.index;
    const end = start + match[0].length;
    return (
      <>
        {title.slice(0, start)}
        <span className="text-brand-600 dark:text-brand-400">{title.slice(start, end)}</span>
        {title.slice(end)}
      </>
    );
  } catch {
    return title;
  }
};

const HomePage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [query, setQuery] = useState('');
  const [greeting, setGreeting] = useState(() => getVietnamGreeting());
  const [suggestions, setSuggestions] = useState([]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestQuery, setSuggestQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(-1);
  const searchBoxRef = useRef(null);
  const reqSeqRef = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => setGreeting(getVietnamGreeting()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      reqSeqRef.current += 1;
      setSuggestions([]);
      setSuggestQuery('');
      setSuggestOpen(false);
      setActiveIdx(-1);
      return undefined;
    }

    const reqId = ++reqSeqRef.current;
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchApi.suggestRecipes({ q: trimmed, limit: 5 });
        if (reqId !== reqSeqRef.current) return;
        setSuggestions(res.data ?? []);
        setSuggestQuery(trimmed);
        setSuggestOpen(true);
        setActiveIdx(-1);
      } catch {
        if (reqId !== reqSeqRef.current) return;
        setSuggestions([]);
        setSuggestOpen(false);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSuggestOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const { data: latestRecipes, loading, error } = useFetch(() => recipesApi.list({ sort: 'newest', limit: 8 }), []);
  const { data: topRated, loading: loadingTop } = useFetch(() => recipesApi.list({ sort: 'rating', limit: 4 }), []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (suggestOpen && activeIdx >= 0 && suggestions[activeIdx]) {
      setSuggestOpen(false);
      navigate(`/recipes/${suggestions[activeIdx]._id}`);
      return;
    }
    const q = query.trim();
    setSuggestOpen(false);
    navigate(q ? `/recipes?q=${encodeURIComponent(q)}` : '/recipes');
  };

  const handleKeyDown = (e) => {
    if (!suggestOpen || suggestions.length === 0) {
      if (e.key === 'Escape') setSuggestOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setSuggestOpen(false);
      setActiveIdx(-1);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Lời chào gọn chỉ hiện trên màn nhỏ (< xl); trên máy tính đã đưa lên Header giữa Logo và Công thức */}
      <section aria-label="Tìm kiếm nhanh" className="animate-fade-up relative z-20 flex flex-col items-center gap-3">
        <Link
          to={isAuthenticated ? '/profile' : '/login'}
          className="liquid-glass group flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 transition-colors hover:border-brand-500/40 xl:hidden"
        >
          {isAuthenticated ? (
            <UserAvatar user={user} size="md" />
          ) : (
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-white/[0.06]">
              <ChefHatIcon size={24} />
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-brand-600 dark:text-brand-400">
              <SparkleIcon size={13} />
              <span>{greeting}</span>
            </div>
            <p className="truncate text-sm font-bold text-stone-900 dark:text-stone-50">
              Xin chào,{' '}
              <span className="text-brand-600 dark:text-brand-400">
                {isAuthenticated ? user.name : 'Đầu bếp tại gia'}
              </span>
              !
            </p>
          </div>
        </Link>

        {/* Thanh tìm kiếm bo dạng viên thuốc liền mạch + hộp gợi ý 5 món theo thứ tự ưu tiên tên bắt đầu & độ mới cập nhật */}
        <div ref={searchBoxRef} className="relative mx-auto w-full max-w-2xl">
          <form
            onSubmit={handleSearch}
            className="liquid-glass flex w-full items-center gap-2 rounded-full p-1.5 pl-4 transition-[border-color,box-shadow] duration-300 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15"
          >
            <span className="flex shrink-0 items-center justify-center" aria-hidden="true">
              <SearchGlassIcon size={22} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (query.trim() && suggestQuery === query.trim()) setSuggestOpen(true);
              }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              role="combobox"
              aria-expanded={suggestOpen}
              aria-controls="home-search-suggestions"
              aria-autocomplete="list"
              placeholder="Tìm tên món ngon hay nguyên liệu bạn đang có..."
              aria-label="Tìm tên món hay nguyên liệu"
              className="w-full min-w-0 bg-transparent py-2.5 pr-2 text-[15px] font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none sm:text-base dark:text-stone-50 dark:placeholder:text-stone-500"
            />
            <button
              type="submit"
              className="liquid-btn-primary shrink-0 rounded-full px-6 py-2.5 text-[15px] font-bold sm:px-7 sm:text-base"
            >
              Tìm kiếm
            </button>
          </form>

          {suggestOpen && suggestQuery && (
            <div
              id="home-search-suggestions"
              role="listbox"
              aria-label="Gợi ý món ăn"
              className="liquid-glass-strong animate-ios-menu-in absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 origin-top overflow-hidden rounded-3xl border border-stone-900/10 shadow-2xl dark:border-white/[0.12]"
            >
              {suggestions.length > 0 ? (
                <>
                  <ul className="divide-y divide-stone-900/[0.06] py-1.5 dark:divide-white/[0.06]">
                    {suggestions.map((recipe, idx) => {
                      const highlighted = idx === activeIdx;
                      return (
                        <li key={recipe._id} role="option" aria-selected={highlighted}>
                          <Link
                            to={`/recipes/${recipe._id}`}
                            onClick={() => setSuggestOpen(false)}
                            onMouseEnter={() => setActiveIdx(idx)}
                            className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                              highlighted
                                ? 'bg-brand-500/12 dark:bg-brand-500/20'
                                : 'hover:bg-stone-900/[0.04] dark:hover:bg-white/[0.05]'
                            }`}
                          >
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                idx === 0
                                  ? 'bg-brand-500 text-white'
                                  : 'bg-stone-200/85 text-stone-700 dark:bg-white/[0.1] dark:text-stone-200'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <img
                              src={resolveImageUrl(recipe.coverImageUrl)}
                              alt=""
                              onError={handleImageError}
                              className="h-11 w-14 shrink-0 rounded-xl object-cover shadow-xs"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold text-stone-900 sm:text-[15px] dark:text-stone-50">
                                {renderHighlightedTitle(recipe.title, suggestQuery)}
                              </p>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-medium text-stone-500 dark:text-stone-400">
                                {recipe.category?.name && (
                                  <span className="font-semibold text-brand-700 dark:text-brand-300">
                                    {recipe.category.name}
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  <ClockIcon size={13} />
                                  <span>{formatMinutes(recipe.cookTimeMinutes)}</span>
                                </span>
                                <span>{DIFFICULTY_LABEL[recipe.difficulty] ?? recipe.difficulty}</span>
                              </div>
                            </div>
                            <ArrowRightIcon
                              size={15}
                              className="shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 dark:text-stone-500"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="border-t border-stone-900/[0.06] bg-stone-50/70 px-4 py-2.5 dark:border-white/[0.06] dark:bg-white/[0.02]">
                    <button
                      type="button"
                      onClick={() => {
                        setSuggestOpen(false);
                        navigate(`/recipes?q=${encodeURIComponent(suggestQuery)}`);
                      }}
                      className="flex w-full items-center justify-between text-xs font-bold text-brand-600 transition-colors hover:text-brand-700 sm:text-sm dark:text-brand-400 dark:hover:text-brand-300"
                    >
                      <span>Xem tất cả kết quả cho “{suggestQuery}”</span>
                      <ArrowRightIcon size={15} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="px-4 py-5 text-center text-sm text-stone-500 dark:text-stone-400">
                  Không tìm thấy món nào khớp với <strong className="text-stone-800 dark:text-stone-100">“{suggestQuery}”</strong>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Banner cố định 4 ảnh ẩm thực tuyển chọn, mờ tan nhẹ theo thứ tự mỗi 3 giây */}
      <HeroBannerSlider />

      {/* Món mới nhất */}
      <section aria-labelledby="latest-title" className="space-y-5">
        <div className="liquid-glass rounded-[1.5rem] px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="hidden h-12 w-1.5 shrink-0 rounded-full bg-brand-500 sm:block"
              />
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand-500/20 bg-brand-500/10 p-2.5 dark:border-brand-400/20 dark:bg-brand-500/15">
                <FlameIcon size={30} />
              </span>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/25 bg-brand-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-700 dark:border-brand-400/25 dark:bg-brand-500/15 dark:text-brand-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                  <span>Mới lên bếp</span>
                </span>
                <h2
                  id="latest-title"
                  className="text-2xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-[1.75rem] dark:text-stone-50"
                >
                  Món <span className="text-brand-600 dark:text-brand-400">mới nhất</span>
                </h2>
                <p className="text-xs font-medium text-stone-600 sm:text-sm dark:text-stone-400">
                  Những công thức vừa được chia sẻ từ cộng đồng Bếp Nhà
                </p>
              </div>
            </div>

            <Link
              to="/recipes"
              className="liquid-btn-primary group inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full px-5 py-2.5 text-sm font-bold sm:self-center"
            >
              <span>Xem tất cả</span>
              <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        {error && <Alert type="error">{error.message}</Alert>}
        <RecipeGrid recipes={latestRecipes ?? []} loading={loading} />
      </section>

      {/* Món được đánh giá cao nhất */}
      {(loadingTop || (topRated && topRated.length > 0)) && (
        <section aria-labelledby="top-title" className="space-y-5">
          <div className="liquid-glass rounded-[1.5rem] px-5 py-4 sm:px-6 sm:py-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="hidden h-12 w-1.5 shrink-0 rounded-full bg-amber-500 sm:block"
                />
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-500/25 bg-amber-500/10 p-2.5 dark:border-amber-400/20 dark:bg-amber-500/15">
                  <StarIcon size={30} filled />
                </span>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300">
                    <SparkleIcon size={13} />
                    <span>Bảng vàng tuần này</span>
                  </span>
                  <h2
                    id="top-title"
                    className="text-2xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-[1.75rem] dark:text-stone-50"
                  >
                    Được <span className="text-amber-600 dark:text-amber-400">đánh giá cao nhất</span>
                  </h2>
                  <p className="text-xs font-medium text-stone-600 sm:text-sm dark:text-stone-400">
                    Những món ngon nhận được nhiều lời khen nhất tuần qua
                  </p>
                </div>
              </div>

              <Link
                to="/recipes?sort=rating"
                className="liquid-glass-pill group inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border-amber-500/35 px-5 py-2.5 text-sm font-bold text-amber-800 hover:border-amber-500 dark:border-amber-400/30 dark:text-amber-300 sm:self-center"
              >
                <StarIcon size={17} filled />
                <span>Bảng xếp hạng</span>
                <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
          <RecipeGrid recipes={topRated ?? []} loading={loadingTop} />
        </section>
      )}
    </div>
  );
};

export default HomePage;
