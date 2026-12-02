"""formats.py - what shape each saved secret should be, checked before it is saved.

The hidden-prompt save (make env-set) shows the shape from here before asking,
and refuses a value of the wrong shape. A refusal names the part that is wrong,
never the value: the value may be a password. make env-check runs the same
checks over every value already saved.

A name with no entry here is saved as given. To add one, add an entry to FORMATS
with a `hint` (the lines shown before the prompt) and a `check` (value -> list of
problems, each a plain sentence that does not repeat the value).

This file is written by the cloudflare-onboarding skill's install.sh, and a rerun
overwrites it. A repo's own shapes and settings go in formats_local.py beside it,
which the installer never writes:

    STORE_REGION = 'us-east-1'     # refuse a Supabase pooler address in another region
    SUPABASE_LOGINS = {'MY_READER_URL': 'my_reader'}           # a narrow database login's address
    FORMATS = {'MY_KEY': {'hint': [...], 'check': my_check}}   # added to the list here

Each SUPABASE_LOGINS entry gets the same check as SUPABASE_DB_URL, with the user
written <login>.<project ref> instead of postgres.<project ref>, so the owner's
address is refused where a narrow login's belongs, and the other way round.
"""
import re
from urllib.parse import parse_qs, urlsplit

try:
    import formats_local as _local  # this repo's own shapes; never written by the installer
except ImportError:
    _local = None

# The Supabase store's region, when the repo pins one. None checks no region.
STORE_REGION = getattr(_local, 'STORE_REGION', None)


def _supabase_db_url(value, login='postgres'):
    if re.search(r'\s', value):
        return ['it has a space or a line break in it; paste the address on its own']
    if not re.match(r'postgres(ql)?://', value):
        return ['it should start with postgresql:// (it is the database address, not the web address)']
    if '[YOUR-PASSWORD]' in value or re.search(r'\[[^\]]*\]', value):
        return ["the dashboard's [YOUR-PASSWORD] placeholder is still in it; put the database password there"]
    rest = value.split('://', 1)[1]
    if rest.count('@') > 1:
        return ['the password has an @ in it, which must be written %40']
    if '#' in rest:
        return ['the password has a # in it, which must be written %23']
    try:
        u = urlsplit(value)
        port = u.port
    except ValueError:
        return ['the part after the host is not a port number; a / or ? in the password must be written %2F or %3F']
    host = u.hostname or ''
    problems = []
    if not u.password:
        problems.append(f'it has no password (expected {login}.<project ref>:<password>@...)')
    if host.startswith('db.') and host.endswith('.supabase.co'):
        return ['that is the direct address, which needs IPv6 and many networks have none; '
                'use the session pooler address (Connect, then Session pooler)']
    if not host.endswith('.pooler.supabase.com'):
        problems.append('the host should end in .pooler.supabase.com (the session pooler)')
    elif STORE_REGION and f'-{STORE_REGION}.' not in host:
        problems.append(f'the host is in another region; this repo\'s store is in {STORE_REGION} '
                        '(an address elsewhere is probably another project)')
    if not re.fullmatch(re.escape(login) + r'\.[a-z0-9]{20}', u.username or ''):
        problems.append(f'the pooler needs the user written {login}.<project ref>, '
                        f'not just {login} and not another login\'s')
    if port == 6543:
        problems.append('port 6543 is the transaction pooler; use the session pooler, port 5432')
    elif port != 5432:
        problems.append('the port should be 5432 (the session pooler)')
    if u.path != '/postgres':
        problems.append('the database name at the end should be /postgres')
    mode = (parse_qs(u.query).get('sslmode') or [''])[0]
    if mode in ('disable', 'allow', 'prefer'):
        problems.append('sslmode would allow unencrypted connections, which Supabase refuses; '
                        'leave sslmode out or set it to require')
    return problems


def _supabase_login(login):
    if login == 'postgres':
        lead = 'Expected: the session pooler address from the Supabase dashboard (Connect, then Session pooler):'
        password = 'Put the database password in place of [YOUR-PASSWORD].'
    else:
        lead = (f'Expected: the session pooler address (Connect, then Session pooler), '
                f'with the user changed to {login}:')
        password = f'Put the password set for {login} in place of [YOUR-PASSWORD].'
    return {
        'hint': [
            lead,
            f'  postgresql://{login}.<project ref>:<password>@aws-0-{STORE_REGION or "<region>"}.pooler.supabase.com:5432/postgres',
            f'{password} Write @ as %40, # as %23, / as %2F, ? as %3F.',
        ],
        'check': lambda value: _supabase_db_url(value, login),
    }


FORMATS = {'SUPABASE_DB_URL': _supabase_login('postgres')}
for _name, _login in getattr(_local, 'SUPABASE_LOGINS', {}).items():
    FORMATS[_name] = _supabase_login(_login)
FORMATS.update(getattr(_local, 'FORMATS', {}))


def hint(name):
    f = FORMATS.get(name)
    return f['hint'] if f else []


def problems(name, value):
    f = FORMATS.get(name)
    return f['check'](value) if f else []
