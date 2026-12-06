import { useId, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchProducts } from '@/data/products';
import { hotKeywords } from '@/data/search';
import { useI18n } from '@/contexts/I18nContext';
import { Icon } from '@/components/ui/Icon';
import { ProductVisual } from '@/components/product/ProductVisual';

interface SearchBoxProps {
  onNavigate?: () => void;
  autoFocus?: boolean;
}

export function SearchBox({ onNavigate, autoFocus = false }: SearchBoxProps) {
  const { t, tx, formatPrice } = useI18n();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rawId = useId();
  const inputId = `search-input-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const panelId = `search-panel-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const trimmed = query.trim();
  const suggestions = trimmed ? searchProducts(trimmed).slice(0, 5) : [];

  const submit = (value: string) => {
    const keyword = value.trim();
    if (!keyword) {
      inputRef.current?.focus();
      setOpen(true);
      return;
    }
    setOpen(false);
    onNavigate?.();
    navigate(`/search?q=${encodeURIComponent(keyword)}`);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit(query);
  };

  return (
    <div
      className="search-box"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setOpen(false);
          inputRef.current?.blur();
        }
      }}
    >
      <form className="search-box__form" role="search" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor={inputId}>
          {t('search.placeholder')}
        </label>
        <Icon name="search" size={18} className="search-box__icon" />
        <input
          id={inputId}
          ref={inputRef}
          className="search-box__input"
          type="search"
          autoFocus={autoFocus}
          value={query}
          placeholder={t('search.placeholder')}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          aria-expanded={open}
          aria-controls={panelId}
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="search-box__clear"
            aria-label={t('search.clear')}
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            <Icon name="close" size={14} />
          </button>
        ) : null}
        <button type="submit" className="search-box__submit">
          {t('search.button')}
        </button>
      </form>

      {open ? (
        <div className="search-panel" id={panelId}>
          <div className="search-panel__section">
            <p className="search-panel__label">{t('search.hot')}</p>
            <div className="search-panel__chips">
              {hotKeywords.map((keyword) => (
                <button
                  key={keyword.en}
                  type="button"
                  className="chip chip--button"
                  onClick={() => {
                    setQuery(tx(keyword));
                    submit(tx(keyword));
                  }}
                >
                  {tx(keyword)}
                </button>
              ))}
            </div>
          </div>

          {trimmed ? (
            <div className="search-panel__section">
              <p className="search-panel__label">{t('search.suggestions')}</p>
              {suggestions.length > 0 ? (
                <ul className="search-panel__list">
                  {suggestions.map((product) => (
                    <li key={product.id}>
                      <Link
                        className="search-suggestion"
                        to={`/product/${product.id}`}
                        onClick={() => {
                          setOpen(false);
                          onNavigate?.();
                        }}
                      >
                        <ProductVisual
                          category={product.category}
                          palette={product.palette}
                          name={tx(product.name)}
                          className="search-suggestion__thumb"
                        />
                        <span className="search-suggestion__name">{tx(product.name)}</span>
                        <span className="search-suggestion__price">{formatPrice(product.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="search-panel__empty">{t('search.noSuggestions')}</p>
              )}
              <Link
                className="search-panel__all"
                to={`/search?q=${encodeURIComponent(trimmed)}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
              >
                {t('search.viewAll', { query: trimmed })}
                <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
