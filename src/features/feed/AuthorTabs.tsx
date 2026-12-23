export type AuthorFilter = '' | 'mom' | 'dad';

export function AuthorTabs({ value, onChange, names }: {
  value: AuthorFilter;
  onChange: (value: AuthorFilter) => void;
  names: { mom: string; dad: string };
}) {
  return (
    <div className="author-tabs" role="group" aria-label="쓴 사람">
      {(['', 'mom', 'dad'] as const).map((author) => (
        <button
          key={author}
          type="button"
          className={author || undefined}
          aria-pressed={value === author}
          onClick={() => onChange(author)}
        >
          {author ? names[author] : '모두'}
        </button>
      ))}
    </div>
  );
}
