import {
  EXPRESSION_META,
  EXPRESSION_ORDER,
  type AvatarExpression,
} from '../data/portfolio';

interface ExpressionSwitcherProps {
  expression: AvatarExpression;
  onChange: (next: AvatarExpression) => void;
}

export function ExpressionSwitcher({
  expression,
  onChange,
}: ExpressionSwitcherProps) {
  return (
    <div
      className="expression-bar interactive"
      role="group"
      aria-label="Character expression controls"
    >
      {EXPRESSION_ORDER.map((expr) => {
        const meta = EXPRESSION_META[expr];
        const active = expression === expr;
        return (
          <button
            key={expr}
            type="button"
            className={`expr-btn ${active ? 'active' : ''}`}
            aria-pressed={active}
            onClick={() => onChange(expr)}
          >
            {meta.command}
          </button>
        );
      })}
    </div>
  );
}
