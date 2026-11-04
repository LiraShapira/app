export interface DueDateMessageRecord {
  community: string;
  english: string;
  hebrew: string;
  arabic: string;
}

const DEFAULT_COMMUNITY = '0';

export const pickDueDateMessageForLocale = (
  record: DueDateMessageRecord,
  locale: string
): string => {
  const normalized = locale === 'iw' ? 'he' : locale;
  if (normalized === 'he') {
    return record.hebrew?.trim() ?? '';
  }
  if (normalized === 'ar') {
    return record.arabic?.trim() ?? '';
  }
  return record.english?.trim() ?? '';
};

/**
 * Resolves the due-date line for a user community.
 * Row with community "0" is the default for all communities unless a row exists for that community.
 */
const normalizeCommunityKey = (
  value: string | number | null | undefined
): string => {
  if (value == null || value === '') {
    return '';
  }
  return String(value).trim();
};

export const resolveDueDateMessage = (
  records: DueDateMessageRecord[] | undefined | null,
  communityId: string | number | null | undefined,
  locale: string
): string | null => {
  if (!records?.length) {
    return null;
  }

  const communityKey = normalizeCommunityKey(communityId);
  const specific = communityKey
    ? records.find(
        (row) => normalizeCommunityKey(row.community) === communityKey
      )
    : undefined;
  const fallback = records.find(
    (row) => normalizeCommunityKey(row.community) === DEFAULT_COMMUNITY
  );
  const row = specific ?? fallback;

  if (!row) {
    return null;
  }

  const text = pickDueDateMessageForLocale(row, locale);
  return text.length > 0 ? text : null;
};
