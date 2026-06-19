import React, { useEffect, useRef } from 'react';

function MathSpan({ formula, displayMode }) {
  const spanRef = useRef(null);

  useEffect(() => {
    if (spanRef.current && window.katex) {
      try {
        window.katex.render(formula, spanRef.current, {
          displayMode: displayMode,
          throwOnError: false,
          trust: true
        });
      } catch (err) {
        console.error('KaTeX rendering error:', err);
        spanRef.current.textContent = formula;
      }
    }
  }, [formula, displayMode]);

  return <span ref={spanRef} className={displayMode ? "math-block-container" : "math-inline-container"} />;
}

export default function MathText({ text }) {
  if (!text) return null;

  // Split by $$ for block equations first
  const blockParts = text.split(/\$\$(.*?)\$\$/gs);
  
  return (
    <>
      {blockParts.map((blockPart, blockIdx) => {
        const isBlockMath = blockIdx % 2 !== 0;
        
        if (isBlockMath) {
          return <MathSpan key={`block-${blockIdx}`} formula={blockPart} displayMode={true} />;
        }
        
        // For non-block math parts, split by $ for inline math equations
        const inlineParts = blockPart.split(/\$(.*?)\$/g);
        
        return (
          <span key={`text-block-${blockIdx}`}>
            {inlineParts.map((inlinePart, inlineIdx) => {
              const isInlineMath = inlineIdx % 2 !== 0;
              if (isInlineMath) {
                return <MathSpan key={`inline-${inlineIdx}`} formula={inlinePart} displayMode={false} />;
              }
              
              // Standard text paragraph mapping (handle simple newlines as linebreaks)
              return inlinePart.split('\n').map((line, lineIdx, arr) => (
                <React.Fragment key={`line-${lineIdx}`}>
                  {line}
                  {lineIdx < arr.length - 1 && <br />}
                </React.Fragment>
              ));
            })}
          </span>
        );
      })}
    </>
  );
}
