'use client';

import { useEffect, useState } from 'react';

export default function MobileActions() {
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) setEditing(true);
    };
    const onBlur = () => window.setTimeout(() => {
      const target = document.activeElement;
      setEditing(target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(target.tagName));
    }, 0);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', onBlur);
    return () => { document.removeEventListener('focusin', onFocus); document.removeEventListener('focusout', onBlur); };
  }, []);
  return <>
    <a className="whatsapp-float" href="https://wa.me/923459477068?text=Hello%20Regal%20Dental%20Clinic%2C%20I%20would%20like%20to%20know%20more%20about%20your%20dental%20services%20and%20book%20an%20appointment." target="_blank" rel="noreferrer" aria-label="WhatsApp Regal Dental Clinic">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.5 11.7a8.2 8.2 0 0 1-12.2 7.1L4 20l1.2-4.1a8.2 8.2 0 1 1 15.3-4.2Z"/><path d="M9 8.5c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.8 1.2 1.5 2 1.9.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.2-.7 1.5-.5.4-1.1.6-1.8.4-1-.2-2.2-.7-3.5-1.9-1.1-1-1.8-2.3-2-3.2-.2-.9.1-1.7.4-2.1Z"/></svg>
    </a>
    <aside className={`mobile-actions${editing ? ' is-editing' : ''}`} aria-label="Contact and booking shortcuts">
    <a href="tel:+923459477068"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6.6 3.5 9 3l2 4.6-1.7 1.7a14.2 14.2 0 0 0 5.4 5.4l1.7-1.7 4.6 2-.5 2.4a2 2 0 0 1-2.2 1.6A16.8 16.8 0 0 1 5 5.7a2 2 0 0 1 1.6-2.2Z"/></svg><small>Call</small></a>
    <a href="https://wa.me/923459477068?text=Hello%20Regal%20Dental%20Clinic%2C%20I%20would%20like%20to%20know%20more%20about%20your%20dental%20services%20and%20book%20an%20appointment." target="_blank" rel="noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.5 11.7a8.2 8.2 0 0 1-12.2 7.1L4 20l1.2-4.1a8.2 8.2 0 1 1 15.3-4.2Z"/><path d="M9 8.5c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.8 1.2 1.5 2 1.9.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.2-.7 1.5-.5.4-1.1.6-1.8.4-1-.2-2.2-.7-3.5-1.9-1.1-1-1.8-2.3-2-3.2-.2-.9.1-1.7.4-2.1Z"/></svg><small>WhatsApp</small></a>
    <a className="mobile-actions-book" href="/appointment"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><small>Book Now</small></a>
    </aside>
  </>;
}
