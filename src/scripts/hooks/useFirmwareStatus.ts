import { useEffect, useState } from 'react';
import { useConfigContext } from '@/config';
import { useRosContext } from '@/scripts/context/RosContext';
import type { TriggerResponse } from '@/types/rosInterfaces';
import useRosService from './useRosService';

export interface FirmwareStatusHook {
  status: TriggerResponse | null;
  robot: string;
}

export default function useFirmwareStatus(): FirmwareStatusHook {
  const { settings } = useConfigContext();
  const { ros } = useRosContext();
  const robot = `${settings.ros.hostname}:${settings.ros.port}`;
  const { callService, isInitialized } = useRosService<
    undefined,
    TriggerResponse
  >(
    'controller_parameter_bridge/get_fw_update_available',
    'std_srvs/srv/Trigger',
    5000,
    { rejectOnFailure: false },
  );
  const [result, setResult] = useState<{
    robot: string;
    connection: typeof ros;
    status: TriggerResponse;
  } | null>(null);

  useEffect(() => {
    if (!isInitialized || !ros) return;

    let cancelled = false;
    const check = async () => {
      setResult(null);
      try {
        const status = await callService();
        if (
          typeof status?.success !== 'boolean' ||
          typeof status.message !== 'string' ||
          (status.success && !status.message.trim())
        ) {
          throw new Error('Invalid firmware update response.');
        }
        if (cancelled) return;
        setResult({ robot, connection: ros, status });
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : String(error);
        console.warn('[useFirmwareStatus] Failed to check firmware:', message);
      }
    };

    const timer = setTimeout(() => void check(), 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [callService, isInitialized, robot, ros]);

  const isCurrent =
    ros !== null && result?.robot === robot && result.connection === ros;
  return {
    status: isCurrent ? result.status : null,
    robot,
  };
}
