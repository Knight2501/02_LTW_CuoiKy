import { useCallback, useEffect, useRef } from 'react';
import { useBlocker } from 'react-router-dom';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';

const useUnsavedChangesGuard = ({
  isDirty,
  onDiscard,
  title = 'Thay đổi chưa được lưu',
  message = 'Bạn chưa bấm Lưu. Nếu rời khỏi trang này, toàn bộ thay đổi sẽ không được lưu lại.',
  confirmText = 'Rời khỏi (không lưu)',
  cancelText = 'Ở lại',
  blockSearchChange = false,
}) => {
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;

  const bypassRef = useRef(false);

  const allowNextNavigation = useCallback(() => {
    bypassRef.current = true;
  }, []);

  const resetBypass = useCallback(() => {
    bypassRef.current = false;
  }, []);

  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (bypassRef.current || !isDirtyRef.current) return false;
    if (blockSearchChange) {
      return (
        currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search
      );
    }
    return currentLocation.pathname !== nextLocation.pathname;
  });

  useEffect(() => {
    if (!isDirty) return undefined;
    const onBeforeUnload = (e) => {
      if (bypassRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const handleConfirmLeave = useCallback(() => {
    bypassRef.current = true;
    onDiscard?.();
    blocker.proceed?.();
  }, [blocker, onDiscard]);

  const handleCancelLeave = useCallback(() => {
    blocker.reset?.();
  }, [blocker]);

  const UnsavedDialog = (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title={title}
      message={message}
      confirmText={confirmText}
      cancelText={cancelText}
      onConfirm={handleConfirmLeave}
      onCancel={handleCancelLeave}
    />
  );

  return {
    blocker,
    allowNextNavigation,
    resetBypass,
    UnsavedDialog,
  };
};

export default useUnsavedChangesGuard;
