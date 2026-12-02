"""formats_local.py - this repo's own additions to formats.py, which the
cloudflare-onboarding installer overwrites. This file it never writes."""

# The new store's region. A pooler address in another region is the old store's.
STORE_REGION = 'us-east-1'

# Each laptop tool's own database login (supabase/migrations/20261201000002_tool_logins.sql).
# Its address is checked like the owner's, with the user written <login>.<project ref>.
# scripts/lib/db-logins.mjs names the same four; scripts/db-logins.test.mjs holds them together.
SUPABASE_LOGINS = {
    'SUPABASE_QUL_LOADER_URL': 'qul_loader',
    'SUPABASE_QUL_READER_URL': 'qul_reader',
    'SUPABASE_LIST_COUNTER_URL': 'list_counter',
    'SUPABASE_LIST_BACKUP_URL': 'list_backup',
}
