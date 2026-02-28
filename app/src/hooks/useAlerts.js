import { useState, useEffect, useRef, useCallback } from 'react';

export function useAlerts(quote) {
  const [upperThreshold, setUpperThreshold] = useState('');
  const [lowerThreshold, setLowerThreshold] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const lastAlertRef = useRef({ upper: false, lower: false });
  const audioRef = useRef(null);

  // Create audio context for alarm sound
  const playAlarm = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      oscillator.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.2);

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.5);
    } catch {
      // Audio not available
    }
  }, []);

  // Send browser notification
  const sendNotification = useCallback((title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '📈' });
    }
  }, []);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Check thresholds against current price
  useEffect(() => {
    if (!quote || !alertsEnabled) return;

    const price = quote.price;
    const upper = parseFloat(upperThreshold);
    const lower = parseFloat(lowerThreshold);
    const now = new Date();

    if (!isNaN(upper) && price >= upper && !lastAlertRef.current.upper) {
      const alert = {
        id: Date.now(),
        type: 'upper',
        message: `${quote.symbol} crossed above $${upper.toFixed(2)}`,
        price,
        threshold: upper,
        time: now,
      };
      setAlerts((prev) => [alert, ...prev].slice(0, 50));
      lastAlertRef.current.upper = true;
      playAlarm();
      sendNotification('Price Alert - Upper Threshold', alert.message);
    } else if (!isNaN(upper) && price < upper) {
      lastAlertRef.current.upper = false;
    }

    if (!isNaN(lower) && price <= lower && !lastAlertRef.current.lower) {
      const alert = {
        id: Date.now() + 1,
        type: 'lower',
        message: `${quote.symbol} dropped below $${lower.toFixed(2)}`,
        price,
        threshold: lower,
        time: now,
      };
      setAlerts((prev) => [alert, ...prev].slice(0, 50));
      lastAlertRef.current.lower = true;
      playAlarm();
      sendNotification('Price Alert - Lower Threshold', alert.message);
    } else if (!isNaN(lower) && price > lower) {
      lastAlertRef.current.lower = false;
    }
  }, [quote, upperThreshold, lowerThreshold, alertsEnabled, playAlarm, sendNotification]);

  const clearAlerts = useCallback(() => setAlerts([]), []);
  const dismissAlert = useCallback((id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return {
    upperThreshold,
    setUpperThreshold,
    lowerThreshold,
    setLowerThreshold,
    alerts,
    alertsEnabled,
    setAlertsEnabled,
    clearAlerts,
    dismissAlert,
  };
}
