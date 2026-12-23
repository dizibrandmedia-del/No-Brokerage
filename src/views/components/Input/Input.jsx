// src/views/components/Input/Input.jsx
import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { isPhoneFieldName, sanitizePhoneInput } from '../../../controllers/utils/phoneInput';
import '../components.css';

const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  required = false,
  icon: Icon,
  error,
  maxLength,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const isPhoneField = isPhoneFieldName(name, type);

  const handleChange = (e) => {
    if (!onChange) return;
    if (!isPhoneField) {
      onChange(e);
      return;
    }
    const digits = sanitizePhoneInput(e.target.value);
    onChange({
      ...e,
      target: {
        ...e.target,
        name: e.target.name,
        value: digits,
      },
    });
  };

  return (
    <div className={`input-group ${error ? 'shake-input' : ''}`}>
      {label && (
        <motion.label
          className="input-label"
          htmlFor={name}
          animate={{
            color: isFocused ? 'var(--accent)' : 'var(--text-main)',
          }}
          transition={{ duration: 0.2 }}
        >
          {label} {required && <span style={{ color: 'var(--accent)' }}>*</span>}
        </motion.label>
      )}
      <div className="input-wrapper" style={{ position: 'relative' }}>
        {Icon && (
          <motion.div
            className="input-icon"
            animate={{
              scale: isFocused ? 1.15 : 1,
              color: isFocused ? 'var(--accent)' : 'var(--text-muted)',
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <Icon size={18} />
          </motion.div>
        )}
        <motion.input
          type={isPhoneField ? 'tel' : type}
          id={name}
          name={name}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={`input-field ${Icon ? 'has-icon' : ''}`}
          required={required}
          inputMode={isPhoneField ? 'numeric' : undefined}
          maxLength={isPhoneField ? 10 : maxLength}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          animate={{
            borderColor: isFocused ? 'var(--accent)' : error ? '#ef4444' : 'var(--border)',
            boxShadow: isFocused
              ? '0 0 0 4px rgba(185, 28, 28, 0.15)'
              : error
              ? '0 0 0 4px rgba(239, 68, 68, 0.15)'
              : '0 1px 2px rgba(0,0,0,0.05)',
          }}
          transition={shouldReduceMotion ? { duration: 0.1 } : { duration: 0.25, ease: 'easeOut' }}
        />
      </div>
      {error && (
        <motion.span
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.25rem' }}
        >
          {error}
        </motion.span>
      )}
    </div>
  );
};

export default Input;
