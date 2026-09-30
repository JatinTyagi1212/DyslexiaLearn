import { useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

/**
 * Custom React hook for sending telemetry data to the backend.
 * @returns {{ sendTelemetry: (gameData: { studentId: string, gameModule: string, errorPattern: string[], timeToCompletion: number }) => Promise<void> }}
 */
export const useTelemetry = () => {
  const sendTelemetry = useCallback(async (gameData) => {
    try {
      const response = await fetch(`${API_URL}/telemetry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Assuming you might need authorization later, you could add it here
          // 'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(gameData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log('Telemetry successfully sent.');
    } catch (error) {
      console.error('Failed to send telemetry data:', error);
      // Fail silently to prevent crashing the React game if the backend goes down
    }
  }, []);

  return { sendTelemetry };
};

export default useTelemetry;
