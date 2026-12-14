import { useEffect, useState } from 'react';

const useAnimatedMount = (open, exitMs = 220) => {
  const [mounted, setMounted] = useState(Boolean(open));

  useEffect(() => {
    if (open) {
      setMounted(true);
      return undefined;
    }
    const timer = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(timer);
  }, [open, exitMs]);

  return {
    mounted: Boolean(open) || mounted,
    isClosing: !open && mounted,
  };
};

export default useAnimatedMount;
