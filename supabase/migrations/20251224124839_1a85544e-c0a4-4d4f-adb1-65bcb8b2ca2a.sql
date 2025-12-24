-- Add end_date column to events table
ALTER TABLE public.events 
ADD COLUMN end_date timestamp with time zone NULL;

-- Add comment explaining the field
COMMENT ON COLUMN public.events.end_date IS 'Optional end date for multi-day events';