import Link from 'next/link';
import { PhoneIcon } from './PhoneIcon';
import { telHref } from '../lib/utils';

export default function MobileBar({ phone, labels }) {
  return (
    <div className="mobile-bar" role="navigation" aria-label={labels.quick}>
      <a className="mobile-bar-call" href={telHref(phone)}>
        <PhoneIcon size={19} />
        {labels.call}
      </a>
      <Link className="mobile-bar-apply" href="/ariza">
        {labels.apply}
      </Link>
    </div>
  );
}
