"""Test-only subprocess entry point for capturing authentication mail."""
import json
import os
from pathlib import Path
import sys

sys.path.insert(0,str(Path(__file__).resolve().parents[2]/"loopveil-backend"))
import server


if __name__ == "__main__":
    folder=Path(os.environ["LOOPVEIL_TEST_MAILBOX"])

    def capture(kind,recipient,value):
        (folder / f"{kind}-{recipient}.json").write_text(json.dumps(value),encoding="utf-8")

    server.mail_delivery.configured=lambda: True
    server.mail_delivery.send_staff_code=lambda recipient,value:capture("staff",recipient,value)
    server.main()
