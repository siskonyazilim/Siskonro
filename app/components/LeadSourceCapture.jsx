'use client';

import { useEffect } from 'react';
import { captureLeadSource } from '../../lib/leadSource';

/** Ziyaretçinin siteye geldiği kaynağı (reklam/kampanya/referrer) ilk yüklemede saklar; form e-postasında kullanılır. */
export default function LeadSourceCapture() {
  useEffect(() => {
    captureLeadSource();
  }, []);
  return null;
}
