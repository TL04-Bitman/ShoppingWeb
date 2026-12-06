import { Link } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  linkTo?: string;
  linkLabel?: string;
}

export function SectionHeader({ title, subtitle, linkTo, linkLabel }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div>
        <h2 className="section-header__title">{title}</h2>
        {subtitle ? <p className="section-header__subtitle">{subtitle}</p> : null}
      </div>
      {linkTo && linkLabel ? (
        <Link className="section-header__link" to={linkTo}>
          {linkLabel}
          <Icon name="arrow-right" size={16} />
        </Link>
      ) : null}
    </div>
  );
}
