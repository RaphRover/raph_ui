import { useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAppContext } from '@/scripts/context/AppContext';
import { showOrUpdateToast } from '@/scripts/utils/showOrUpdateToast';

export default function FirmwareUpdateNotice() {
  const {
    firmwareStatus: { status, robot },
  } = useAppContext();
  const dismissed = useRef(new Set<string>());
  const toastId = `firmware-update:${robot}`;

  useEffect(() => {
    if (!status?.success) {
      toast.dismiss(toastId);
      return;
    }
    const key = `${robot}:${status.message}`;
    if (dismissed.current.has(key)) return;
    showOrUpdateToast(
      <div>
        <div>
          New RaphCore firmware version available. See{' '}
          <a
            href="https://docs.fictionlab.pl/raph-rover/guides/firmware-update"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            documentation
          </a>{' '}
          for update instructions.{' '}
        </div>
      </div>,
      {
        type: 'info',
        toastId,
        autoClose: false,
        onClose: (reason) => {
          if (reason === true) dismissed.current.add(key);
        },
      },
    );
  }, [robot, status, toastId]);

  useEffect(
    () => () => {
      toast.dismiss(toastId);
    },
    [toastId],
  );

  return null;
}
