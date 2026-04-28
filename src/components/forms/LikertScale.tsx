import { LIKERT_LABELS, type LikertAnswer } from '@/lib/scoring';

const VALUES: readonly LikertAnswer[] = [0, 1, 2, 3];

export function LikertScale({
  name,
  questionNumber,
  questionText,
  required = true,
}: {
  name: string;
  questionNumber: number;
  questionText: string;
  required?: boolean;
}) {
  return (
    <fieldset className="rounded border bg-white p-4">
      <legend className="mb-2 text-sm font-medium">
        <span className="mr-2 text-neutral-500">{questionNumber}.</span>
        {questionText}
      </legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        {VALUES.map((v) => (
          <label
            key={v}
            className="flex cursor-pointer items-start gap-2 rounded border px-3 py-2 text-sm hover:bg-neutral-50 has-[:checked]:border-neutral-900 has-[:checked]:bg-neutral-100"
          >
            <input
              type="radio"
              name={name}
              value={v}
              required={required}
              className="mt-0.5"
            />
            <span>
              <span className="block font-semibold">{v}</span>
              <span className="block text-xs text-neutral-600">{LIKERT_LABELS[v]}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
