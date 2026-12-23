import type { Child } from '../../data/types';
import { Icon } from '../../components/Icon';
import { AuthorTabs, type AuthorFilter } from '../feed/AuthorTabs';

export function FindSearch({ query, onQuery, childId, children, onChild, author, onAuthor, onBack }: {
  query: string; onQuery(value: string): void; childId: string; children: Child[];
  onChild(id: string): void; author: AuthorFilter; onAuthor(value: AuthorFilter): void; onBack(): void;
}) {
  return <header className="find-search">
    <div className="find-search-line">
      <button type="button" className="find-round" aria-label="찾기로" onClick={onBack}><Icon name="back" /></button>
      <input autoFocus type="search" aria-label="기록 글 검색" placeholder="기억나는 말" value={query} onChange={(event) => onQuery(event.target.value)} />
    </div>
    <div className="find-search-filters">
      <div className="find-child-tabs" role="group" aria-label="아이 선택">
        {[{ id: '', name: '함께' }, ...children.map((child) => ({ id: child.id, name: child.nickname || child.name }))].map((child) =>
          <button type="button" key={child.id} aria-pressed={childId === child.id} onClick={() => onChild(child.id)}>{child.name}</button>)}
      </div>
      <AuthorTabs value={author} onChange={onAuthor} names={{ mom: '엄마', dad: '아빠' }} />
    </div>
  </header>;
}
