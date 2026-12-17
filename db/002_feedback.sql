-- Anonymous suggestions, bug reports and feedback from the site. No names, no contact details.
create table if not exists feedback (
  id bigserial primary key,
  kind text not null check (kind in ('topic', 'bug', 'feedback')),
  message text not null check (char_length(message) between 3 and 1000),
  page text,
  created_at timestamptz not null default now()
);
