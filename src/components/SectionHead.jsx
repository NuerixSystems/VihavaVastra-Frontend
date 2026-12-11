import { Link } from 'react-router-dom';
import { ArrowRightIcon } from './Icons';

// Consistent heading block for home sections: optional eyebrow, title, subtitle and "view all" link.
export default function SectionHead({ id, eyebrow, title, sub, to, linkLabel = 'View all', centered = false }) {
  return (
    <div className={`section-head${centered ? ' section-head--center' : ''}`}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className="section-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
        {centered && <span className="ornament" aria-hidden="true"><i /></span>}
      </div>
      {to && <Link to={to} className="text-link">{linkLabel} <ArrowRightIcon size={18} /></Link>}
    </div>
  );
}
