// src/views/components/Motion/CounterNumber.jsx
import React, { useEffect, useState } from 'react';
import { useInView } from 'framer-motion';
import { useRef } from 'react';

const CounterNumber = ({
  value = 0,
  duration = 2,
  prefix = '',
  suffix = '',
  className = '',
  style = {},
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '0px 0px 100px 0px' });
  const [displayValue, setDisplayValue] = useState(0);

  // Extract raw number if value is string like "10,000+"
  const targetNumber = typeof value === 'number' 
    ? value 
    : parseInt(String(value).replace(/[^0-9]/g, ''), 10) || 0;

  useEffect(() => {
    if (!isInView || targetNumber === 0) return;

    const end = targetNumber;
    const totalFrames = Math.round(duration * 60);
    let frame = 0;

    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      // Ease out cubic
      const current = Math.round(end * (1 - Math.pow(1 - progress, 3)));

      setDisplayValue(current);

      if (frame >= totalFrames) {
        clearInterval(counter);
        setDisplayValue(end);
      }
    }, 1000 / 60);

    return () => clearInterval(counter);
  }, [isInView, targetNumber, duration]);

  const formattedValue = displayValue.toLocaleString('en-IN');

  return (
    <span ref={ref} className={className} style={style}>
      {prefix}
      {isInView ? formattedValue : '0'}
      {suffix}
    </span>
  );
};

export default CounterNumber;
