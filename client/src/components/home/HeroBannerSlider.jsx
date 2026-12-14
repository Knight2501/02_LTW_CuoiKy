import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRightIcon,
  CalendarIcon,
  CarrotIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FlameIcon,
  SparkleIcon,
  StarIcon,
} from '../icons/BepNhaIcons.jsx';

const AUTO_INTERVAL_MS = 3000;
const DISSOLVE_CLEANUP_MS = 900;

const HERO_SLIDES = [
  {
    id: 'hero-1',
    image: '/banners/hero-1.jpg?v=2',
    badgeLeft: { label: 'Tinh hoa ẩm thực Á Đông', Icon: SparkleIcon },
    badgeRight: { label: 'Hương vị tròn đầy', Icon: FlameIcon },
    top: 'Đậm đà vị ngon',
    highlight: 'ẩm thực mỗi ngày',
    description:
      'Từ phở thơm, gỏi cuốn thanh mát, há cảo hấp đến bún trộn và cà ri đậm vị — trọn vẹn cảm hứng vào bếp.',
    primaryCta: { label: 'Khám phá công thức', to: '/recipes' },
    secondaryCta: { label: 'Tìm theo nguyên liệu', to: '/search', Icon: CarrotIcon },
  },
  {
    id: 'hero-2',
    image: '/banners/hero-2.jpg',
    badgeLeft: { label: 'Bàn tiệc ấm cúng', Icon: StarIcon },
    badgeRight: { label: 'Chuẩn vị nhà làm', Icon: SparkleIcon },
    top: 'Tiệc ngon',
    highlight: 'sum vầy cuối tuần',
    description:
      'Từ món nướng đậm đà đến tráng miệng ngọt dịu — tự tay chuẩn bị bữa tiệc trọn vị ngay tại căn bếp nhà mình.',
    primaryCta: { label: 'Xem thực đơn tuần', to: '/meal-plan' },
    secondaryCta: { label: 'Khám phá công thức', to: '/recipes', Icon: FlameIcon },
  },
  {
    id: 'hero-3',
    image: '/banners/hero-3.jpg',
    badgeLeft: { label: 'Món nướng thơm lừng', Icon: FlameIcon },
    badgeRight: { label: 'Dễ làm tại nhà', Icon: SparkleIcon },
    top: 'Hương vị',
    highlight: 'áp chảo đậm đà',
    description:
      'Bí quyết ướp thịt thơm thảo mộc và căn lửa hoàn hảo giúp bữa tối nóng hổi, hấp dẫn như ngoài nhà hàng.',
    primaryCta: { label: 'Xem tất cả món ngon', to: '/recipes' },
    secondaryCta: { label: 'Tìm theo nguyên liệu', to: '/search', Icon: CarrotIcon },
  },
  {
    id: 'hero-4',
    image: '/banners/hero-4.jpg',
    badgeLeft: { label: 'Tiệc nướng BBQ', Icon: FlameIcon },
    badgeRight: { label: 'Đậm đà khó quên', Icon: StarIcon },
    top: 'Bùng nổ vị',
    highlight: 'nướng than hồng',
    description:
      'Cá hồi áp chảo, xiên nướng vàng ruộm cùng sốt chấm tự pha — đánh thức vị giác cho mọi buổi quây quần.',
    primaryCta: { label: 'Top món đánh giá cao', to: '/recipes?sort=rating' },
    secondaryCta: { label: 'Lên thực đơn tuần', to: '/meal-plan', Icon: CalendarIcon },
  },
];

const SlideLayer = ({ slide, animClass, isIncoming = false, isFirst = false }) => {
  if (!slide) return null;
  const BadgeLeftIcon = slide.badgeLeft.Icon;
  const BadgeRightIcon = slide.badgeRight.Icon;
  const SecondaryIcon = slide.secondaryCta.Icon;

  return (
    <div className={`absolute inset-0 will-change-[opacity,transform] ${animClass}`}>
      {/* Ảnh nền ẩm thực duy nhất phủ liền mạch toàn khung, sáng rõ tự nhiên */}
      <img
        src={slide.image}
        alt={`${slide.top} ${slide.highlight}`}
        decoding="async"
        loading={isFirst ? 'eager' : 'lazy'}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center brightness-[0.98] contrast-[1.03] saturate-[1.05]"
      />

      {/* Lớp mờ nhẹ (4px) chỉ ôm dịu góc dưới bên trái nơi đặt chữ & nút, giữ trọn phần giữa sắc nét */}
      <div className="hero-soft-blur-veil pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Lớp chuyển sắc dịu nhẹ chỉ ở chân ảnh & góc dưới trái để chữ nổi rõ */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120d09]/78 via-[#120d09]/26 via-[38%] to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#120d09]/58 via-[#120d09]/18 via-[42%] to-transparent"
        aria-hidden="true"
      />

      {/* Thẻ nổi bật đặt gọn ở góc trên bên phải */}
      <div
        className={`absolute right-5 top-5 z-10 flex flex-wrap items-center justify-end gap-2.5 sm:right-7 sm:top-6 ${isIncoming ? 'animate-hero-text-in' : ''}`}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-stone-950/50 px-4 py-1.5 text-sm font-bold text-amber-200 shadow-sm backdrop-blur-md">
          <BadgeLeftIcon size={18} />
          <span>{slide.badgeLeft.label}</span>
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-stone-950/45 px-4 py-1.5 text-sm font-semibold text-white/95 shadow-sm backdrop-blur-md">
          <BadgeRightIcon size={18} />
          <span>{slide.badgeRight.label}</span>
        </span>
      </div>

      {/* Tiêu đề, mô tả ngắn & 2 nút hành động đặt gọn ở góc dưới bên trái */}
      <div className="relative z-10 flex h-full items-end px-5 pb-4 pr-28 pt-14 sm:px-6 sm:pb-5 sm:pr-32">
        <div className={`max-w-md space-y-2 ${isIncoming ? 'animate-hero-text-in' : ''}`}>
          <h1 className="text-xl font-extrabold leading-[1.15] tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-2xl lg:text-[1.85rem]">
            <span>{slide.top} </span>
            <span className="text-amber-300 drop-shadow-[0_2px_14px_rgba(0,0,0,0.6)]">
              {slide.highlight}
            </span>
          </h1>

          <p className="line-clamp-1 max-w-md text-xs font-medium leading-relaxed text-white/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)] sm:text-sm">
            {slide.description}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to={slide.primaryCta.to}
              className="liquid-btn-primary group inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <span>{slide.primaryCta.label}</span>
              <ArrowRightIcon size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              to={slide.secondaryCta.to}
              className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-xl border border-white/30 bg-stone-950/50 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-amber-300/65 hover:bg-stone-950/70 active:scale-[0.965] sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <SecondaryIcon size={17} className="transition-transform duration-300 group-hover:scale-110" />
              <span>{slide.secondaryCta.label}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const HeroBannerSlider = () => {
  const [slideState, setSlideState] = useState({
    index: 0,
    prevIndex: null,
    seq: 1,
  });
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden'
  );
  const sectionRef = useRef(null);
  const cleanupTimerRef = useRef(null);

  useEffect(() => {
    const preloadRest = () => {
      HERO_SLIDES.slice(1).forEach((s) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = s.image;
      });
    };
    let idleId = 0;
    let timerId = 0;
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(preloadRest, { timeout: 1200 });
    } else {
      timerId = window.setTimeout(preloadRest, 350);
    }
    return () => {
      if (idleId && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
      if (timerId) clearTimeout(timerId);
      if (cleanupTimerRef.current) clearTimeout(cleanupTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    let observer = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { threshold: 0.05 }
      );
      observer.observe(el);
    }
    const onVisibility = () => setTabVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const scheduleCleanup = useCallback((seq) => {
    if (cleanupTimerRef.current) clearTimeout(cleanupTimerRef.current);
    cleanupTimerRef.current = setTimeout(() => {
      setSlideState((state) => (state.seq === seq ? { ...state, prevIndex: null } : state));
    }, DISSOLVE_CLEANUP_MS);
  }, []);

  const stepSlide = useCallback(
    (delta) => {
      setSlideState((state) => {
        const nextIndex = (state.index + delta + HERO_SLIDES.length) % HERO_SLIDES.length;
        const nextSeq = state.seq + 1;
        scheduleCleanup(nextSeq);
        return {
          index: nextIndex,
          prevIndex: state.index,
          seq: nextSeq,
        };
      });
    },
    [scheduleCleanup]
  );

  const goNext = useCallback(() => stepSlide(1), [stepSlide]);
  const goPrev = useCallback(() => stepSlide(-1), [stepSlide]);

  useEffect(() => {
    if (paused || !inView || !tabVisible) return undefined;
    const timer = setInterval(goNext, AUTO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, inView, tabVisible, goNext]);

  const currentSlide = HERO_SLIDES[slideState.index];
  const prevSlide = slideState.prevIndex !== null ? HERO_SLIDES[slideState.prevIndex] : null;
  const isTransitioning = prevSlide !== null;

  return (
    <section
      ref={sectionRef}
      aria-label="Khám phá món ngon nổi bật"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="animate-fade-up relative h-[18.5rem] w-full overflow-hidden rounded-[1.75rem] border border-stone-900/10 bg-[#111114] shadow-lg sm:h-[21.5rem] lg:h-[23.5rem] dark:border-white/10"
    >
      {/* Ảnh cũ nhẹ nhàng mờ tan trong 0,85s */}
      {prevSlide && (
        <SlideLayer
          key={`prev-${slideState.seq}-${prevSlide.id}`}
          slide={prevSlide}
          animClass="animate-hero-dissolve-out pointer-events-none z-0"
        />
      )}

      {/* Ảnh mới hiện lên mềm mại trong 0,85s */}
      <SlideLayer
        key={`cur-${slideState.seq}-${currentSlide.id}`}
        slide={currentSlide}
        animClass={`${isTransitioning ? 'animate-hero-dissolve-in' : ''} z-10`}
        isIncoming={isTransitioning}
        isFirst={slideState.index === 0 && slideState.seq === 1}
      />

      {/* Cặp nút mũi tên trái/phải gọn ở góc dưới bên phải */}
      <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 sm:bottom-6 sm:right-7">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Xem ảnh banner trước"
          className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-stone-950/45 text-white backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-0.5 hover:scale-105 hover:border-amber-300/65 hover:bg-stone-950/70 active:scale-95"
        >
          <ChevronLeftIcon size={17} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Xem ảnh banner tiếp theo"
          className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-stone-950/45 text-white backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 hover:scale-105 hover:border-amber-300/65 hover:bg-stone-950/70 active:scale-95"
        >
          <ChevronRightIcon size={17} className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      </div>
    </section>
  );
};

export default HeroBannerSlider;
