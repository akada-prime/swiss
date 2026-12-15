-- Existing archives remain neutral (Paske) until explicitly classified.
ALTER TABLE public.chiffrages ADD COLUMN archive_reason text
  CONSTRAINT chiffrages_archive_reason_check CHECK (archive_reason IN ('paske','won','lost'));
COMMENT ON COLUMN public.chiffrages.archive_reason IS 'Private archive classification: paske, won or lost. NULL on legacy/unclassified rows.';
