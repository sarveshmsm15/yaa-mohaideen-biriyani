import React, { useEffect, useRef, useState } from 'react';

interface SplitHeadingProps {
  lines: string[];
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  style?: React.CSSProperties;
}

export const SplitHeading: React.FC<SplitHeadingProps> = ({
  lines,
  as = 'h2',
  className = '',
  style,
}) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as;

  return (
    <Tag ref={ref} className={`bb-display ${className}`} style={style}>
      {lines.map((line, i) => (
        <span key={i} className="split-heading-line">
          <span
            className={`split-heading-inner ${visible ? 'is-visible' : ''}`}
            style={{ transitionDelay: `${i * 110}ms` }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
};
