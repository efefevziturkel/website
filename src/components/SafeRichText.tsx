'use client';

import React from 'react';

/**
 * Safe rich-text renderer without dangerouslySetInnerHTML.
 * Only permits <strong>, <em>, <b>, <i> tags and converts everything else to plain text nodes.
 */
export function SafeRichText({ text }: { text: string }) {
  if (typeof text !== 'string') return null;
  if (!text.includes('<')) {
    return <>{text}</>;
  }

  const tokenRegex = /(<\/?(?:strong|em|b|i)>)/gi;
  const parts = text.split(tokenRegex);

  type Frame = { tag: 'root' | 'strong' | 'em'; children: React.ReactNode[] };
  const stack: Frame[] = [{ tag: 'root', children: [] }];

  parts.forEach((part, idx) => {
    if (!part) return;
    const lower = part.toLowerCase();
    if (lower === '<strong>' || lower === '<b>') {
      stack.push({ tag: 'strong', children: [] });
    } else if (lower === '<em>' || lower === '<i>') {
      stack.push({ tag: 'em', children: [] });
    } else if (lower === '</strong>' || lower === '</b>' || lower === '</em>' || lower === '</i>') {
      if (stack.length > 1) {
        const finished = stack.pop()!;
        const parent = stack[stack.length - 1];
        const el =
          finished.tag === 'strong' ? (
            <strong key={`rt-${idx}`}>{finished.children}</strong>
          ) : (
            <em key={`rt-${idx}`}>{finished.children}</em>
          );
        parent.children.push(el);
      }
    } else {
      stack[stack.length - 1].children.push(part);
    }
  });

  while (stack.length > 1) {
    const finished = stack.pop()!;
    const parent = stack[stack.length - 1];
    parent.children.push(...finished.children);
  }

  return <>{stack[0].children}</>;
}
