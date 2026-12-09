#!/usr/bin/env python3
"""Install (or remove) the launchd job that runs hifth-daily-backup once a day.

    python3 install-daily-backup.py            install from this checkout and start a first run
    python3 install-daily-backup.py --remove   stop and remove it

The launchd file is built here with this Mac's paths rather than committed. It must be run from
the main checkout: the job runs the launcher where it finds it, and wrangler's hifth sign-in is
tied to that folder.
"""
import os
import plistlib
import subprocess
import sys
import time
from pathlib import Path

LABEL = "com.omars-lab.hifth.daily-backup"
PLIST = Path.home() / "Library/LaunchAgents" / f"{LABEL}.plist"
HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
DOMAIN = f"gui/{os.getuid()}"


def log(ev, **kw):
    fields = " ".join(f"{k}={v}" for k, v in kw.items())
    print(f"{time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())} pid={os.getpid()} ev={ev} {fields}".rstrip())


def loaded():
    return subprocess.run(["launchctl", "print", f"{DOMAIN}/{LABEL}"], capture_output=True).returncode == 0


def bootout():
    subprocess.run(["launchctl", "bootout", f"{DOMAIN}/{LABEL}"], capture_output=True)
    for _ in range(40):  # bootout returns before launchd lets go
        if not loaded():
            return
        time.sleep(0.25)


def main(argv):
    if "--remove" in argv:
        bootout()
        PLIST.unlink(missing_ok=True)
        log("removed", label=LABEL)
        return 0
    if (REPO / ".git").is_file():
        log("refused", msg='"run from the main checkout, not a worktree: the job would run a folder that goes away"')
        return 1
    plist = {
        "Label": LABEL,
        "ProgramArguments": [str(HERE / "hifth-daily-backup")],
        "WorkingDirectory": str(REPO),
        "StartCalendarInterval": {"Hour": 11, "Minute": 0},  # a missed time runs when the laptop wakes
        "StandardOutPath": "/dev/null",
        "StandardErrorPath": str(Path.home() / "Library/Application Support/hifth-backups/launchd-errors.log"),
        "ProcessType": "Background",
    }
    PLIST.parent.mkdir(parents=True, exist_ok=True)
    bootout()
    PLIST.write_bytes(plistlib.dumps(plist))
    r = subprocess.run(["launchctl", "bootstrap", DOMAIN, str(PLIST)], capture_output=True, text=True)
    if r.returncode != 0:
        log("install_failed", msg=f'"{r.stderr.strip()}"')
        return 1
    subprocess.run(["launchctl", "kickstart", f"{DOMAIN}/{LABEL}"], capture_output=True)
    log("installed", label=LABEL, runs="daily-11:00", first_run="started")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
