import { useCallback, useEffect, useRef } from 'react';

const roundClean = (n) => Math.round(n * 1000) / 1000;

const NumberStepper = ({
  id,
  name,
  value,
  onChange,
  min,
  max,
  step = 1,
  holdBoost = 1,
  placeholder = '0',
  ariaLabel,
  ariaInvalid = false,
  ariaDescribedBy,
  required = false,
  compact = false,
  error = false,
  className = '',
}) => {
  const valueRef = useRef(value);
  valueRef.current = value;

  const delayTimerRef = useRef(null);
  const repeatTimerRef = useRef(null);
  const repeatTicksRef = useRef(0);

  const stopHold = useCallback(() => {
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (repeatTimerRef.current) {
      clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
    repeatTicksRef.current = 0;
  }, []);

  useEffect(() => stopHold, [stopHold]);

  const minNum = min !== undefined && min !== '' ? Number(min) : -Infinity;
  const maxNum = max !== undefined && max !== '' ? Number(max) : Infinity;

  const emitValue = useCallback(
    (nextStr) => {
      onChange?.(nextStr);
    },
    [onChange]
  );

  const applyDelta = useCallback(
    (direction, multiplier = 1) => {
      const raw = valueRef.current;
      const parsed = raw === '' || raw === null || raw === undefined ? NaN : Number(raw);
      let next;

      if (Number.isNaN(parsed)) {
        if (direction > 0) {
          next = Number.isFinite(minNum) ? Math.max(minNum, step) : step;
        } else {
          next = Number.isFinite(minNum) ? minNum : 0;
        }
      } else {
        const delta = step * multiplier * direction;
        next = roundClean(parsed + delta);
      }

      if (Number.isFinite(minNum) && next < minNum) next = minNum;
      if (Number.isFinite(maxNum) && next > maxNum) next = maxNum;

      const nextStr = String(next);
      valueRef.current = nextStr;
      emitValue(nextStr);
    },
    [emitValue, maxNum, minNum, step]
  );

  const startHold = (direction) => (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    stopHold();
    applyDelta(direction, 1);

    delayTimerRef.current = setTimeout(() => {
      repeatTicksRef.current = 0;
      repeatTimerRef.current = setInterval(() => {
        repeatTicksRef.current += 1;
        const mult = repeatTicksRef.current >= 10 ? holdBoost : 1;
        applyDelta(direction, mult);
      }, 75);
    }, 340);
  };

  const handleBtnKeyDown = (direction) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      applyDelta(direction, 1);
    }
  };

  const currentNum = value === '' || value === null || value === undefined ? NaN : Number(value);
  const atMin = !Number.isNaN(currentNum) && Number.isFinite(minNum) && currentNum <= minNum;
  const atMax = !Number.isNaN(currentNum) && Number.isFinite(maxNum) && currentNum >= maxNum;

  const btnSize = compact
    ? 'h-9 w-9 sm:h-8 sm:w-8 rounded-lg'
    : 'h-9 w-11 sm:h-10 sm:w-11 rounded-xl';
  const iconSize = compact ? 15 : 17;

  return (
    <div
      className={`flex w-full items-center gap-1 rounded-xl border bg-white p-1 transition-all duration-200 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15 dark:bg-[#23201e] dark:focus-within:border-brand-400 dark:focus-within:bg-[#292524] ${
        error
          ? 'border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-500/20'
          : 'border-stone-900/10 dark:border-white/[0.12]'
      } ${className}`}
    >
      <button
        type="button"
        disabled={atMin}
        onPointerDown={startHold(-1)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={handleBtnKeyDown(-1)}
        aria-label={`Giảm ${ariaLabel || name || 'số lượng'}`}
        className={`inline-flex shrink-0 select-none touch-manipulation items-center justify-center bg-stone-100 text-stone-700 transition-colors hover:bg-stone-200/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-white/[0.08] dark:text-stone-200 dark:hover:bg-white/[0.15] ${btnSize}`}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M5 12h14" />
        </svg>
      </button>

      <input
        id={id}
        name={name}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="any"
        required={required}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        value={value}
        onChange={(e) => emitValue(e.target.value)}
        className={`no-number-spinner w-full min-w-0 bg-transparent text-center font-semibold text-stone-900 outline-none placeholder:text-stone-400 dark:text-stone-100 dark:placeholder:text-stone-500 ${
          compact ? 'px-0.5 text-sm' : 'px-1.5 text-[15px]'
        }`}
      />

      <button
        type="button"
        disabled={atMax}
        onPointerDown={startHold(1)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={handleBtnKeyDown(1)}
        aria-label={`Tăng ${ariaLabel || name || 'số lượng'}`}
        className={`inline-flex shrink-0 select-none touch-manipulation items-center justify-center bg-brand-500/12 text-brand-700 transition-colors hover:bg-brand-500/22 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-brand-500/20 dark:text-brand-300 dark:hover:bg-brand-500/32 ${btnSize}`}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
};

export default NumberStepper;
