import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · KAU Eats` : 'KAU Eats — Your campus. Your cravings.';
  }, [title]);
}
