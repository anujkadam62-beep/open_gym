"""Check whether a new openGym ZIP is complete before integration."""
import sys,zipfile
try:
    with zipfile.ZipFile(sys.argv[1]) as z:
        names=z.namelist()
        print("Archive entries:",len(names))
        for k in ["frontend/package.json","api/package.json","docs/ARCHITECTURE.md","NOTICE.md"]:
            print(k, "present" if any(n.endswith("/"+k) or n==k for n in names) else "MISSING")
        bad=z.testzip()
        print("CRC:", "all entries verified" if bad is None else "failed "+bad)
        sys.exit(1 if bad else 0)
except (zipfile.BadZipFile, OSError) as e:
    print("Incomplete or unreadable archive:",e)
    sys.exit(1)
