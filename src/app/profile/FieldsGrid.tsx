import { bands, scoreValid, linkTo, type Fields } from './eligibility';
type FormProps = { item: Fields; update: (item: Fields) => void };
export type Field = [string, string, (string[] | string)?, string?];
export function FieldsGrid({ item, update, fields }: { fields: Field[] } & FormProps) {
  return (
    <div className="sd-fields">
      {fields.map(([k, label, type, hint]) => {
        const value = item[k] || '';
        function set(v: string) {
          const next = { ...item, [k]: v };
          if (k === 'exam' && item.exam && v !== item.exam && bands.some((score) => item[score])) {
            if (!window.confirm('Changing test type clears scores for this entry. Continue?')) return;
            for (const score of bands) delete next[score];
          }
          update(next);
        }
        const numeric = type === 'number' || type === 'year' || type === 'score';
        const invalid =
          value &&
          ((type === 'score' && !scoreValid(value, k === 'ielts' || k === 'band' ? 'IELTS' : item.exam)) ||
            (numeric && Number(value) < 0) ||
            (type === 'year' && !/^\d{4}$/.test(value)) ||
            (k === 'year' && item.startYear && Number(value) < Number(item.startYear)) ||
            (k === 'scale' && Number(value) <= 0) ||
            (k === 'grade' && item.scale && Number(value) > Number(item.scale)) ||
            (type === 'url' && !linkTo(value)));
        return (
          <label key={k}>
            {label}
            {Array.isArray(type) ? (
              <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>
                <option value="">Select…</option>
                {type.map((opt) => (
                  <option key={opt}>{opt}</option>
                ))}
              </select>
            ) : (
              <input
                aria-label={label}
                list={type === 'occupation' ? 'wl-occupations' : undefined}
                type={numeric ? 'number' : type === 'occupation' ? 'text' : type || 'text'}
                value={value}
                maxLength={k === 'source' ? 500 : 100}
                step={type === 'score' && item.exam?.startsWith('IELTS') ? 0.5 : 'any'}
                min={numeric ? 0 : undefined}
                placeholder={hint}
                aria-invalid={!!invalid}
                onChange={(e) => set(e.target.value)}
              />
            )}
            {invalid && (
              <small role="alert">
                {type === 'url'
                  ? 'Use an HTTPS address.'
                  : type === 'score' && item.exam?.startsWith('IELTS')
                    ? 'Use 0–9 in half bands.'
                    : type === 'year'
                      ? 'Enter a four-digit year and check the order.'
                      : 'Check this value and scale.'}
              </small>
            )}
          </label>
        );
      })}
    </div>
  );
}
