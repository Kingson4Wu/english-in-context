"""Validate and publish the versioned AI distribution built by the release workflow."""

import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

VERSION = json.loads(Path("package.json").read_text())["version"]
TAG = f"v{VERSION}"
DIRECTORY = Path("dist/ai")
CHECKSUMS = "SHA256SUMS"
PACKAGES = {
    *(f"scenebento-{kind}-{VERSION}.zip" for kind in
      ("skill", "offline-skill", "plugin", "claude", "mcp")),
    f"scenebento-full-{VERSION}.md",
}


def gh(*args, **kwargs):
    return subprocess.run(["gh", *args], text=True, capture_output=True, **kwargs)


def require(*args):
    result = gh(*args)
    if result.returncode:
        raise SystemExit(result.stderr.strip() or f"GitHub command failed: {' '.join(args)}")
    return result.stdout


def read_release():
    repository = os.environ["GH_REPO"]
    result = gh("api", f"repos/{repository}/releases/tags/{TAG}")
    if result.returncode:
        if "HTTP 404" in result.stderr:
            # Drafts may be invisible through the tag lookup.
            releases = require("api", "--paginate", "--slurp", f"repos/{repository}/releases")
            return next((release for page in json.loads(releases) for release in page
                         if release["tag_name"] == TAG), None)
        raise SystemExit(result.stderr.strip())
    return json.loads(result.stdout)


def validate(directory):
    expected = {}
    for line in (directory / CHECKSUMS).read_text().splitlines():
        digest, name = line.split("  ", 1)
        if name not in PACKAGES or name in expected or not re.fullmatch("[0-9a-f]{64}", digest):
            raise SystemExit(f"Unexpected checksum entry: {line}")
        expected[name] = digest
    if expected.keys() != PACKAGES:
        raise SystemExit("The release does not contain the six expected packages.")
    for name, digest in expected.items():
        if hashlib.sha256((directory / name).read_bytes()).hexdigest() != digest:
            raise SystemExit(f"Checksum mismatch: {name}")


def verify_existing():
    with tempfile.TemporaryDirectory() as temp:
        require("release", "download", TAG, "--dir", temp, "--pattern", CHECKSUMS,
                "--pattern", f"scenebento-*-{VERSION}.*")
        directory = Path(temp)
        validate(directory)
        if (directory / CHECKSUMS).read_bytes() != (DIRECTORY / CHECKSUMS).read_bytes():
            raise SystemExit(f"{TAG} is already published with different contents. Bump the version.")


def main(action):
    validate(DIRECTORY)
    release = read_release()
    if release and not release["draft"]:
        verify_existing()
        print(f"{TAG} already contains the verified assets.")
        return
    if action == "preflight":
        return
    if action != "publish":
        raise SystemExit("Use preflight or publish.")
    if not release:
        require("release", "create", TAG, "--draft", "--target", os.environ["GITHUB_SHA"],
                "--title", f"SceneBento {TAG}", "--notes",
                "Includes the lightweight and offline Skills, portable and Claude Code plugins, "
                "standalone MCP, full Markdown library, and SHA-256 checksums.")
    require("release", "upload", TAG, "--clobber",
            *(str(DIRECTORY / name) for name in sorted(PACKAGES | {CHECKSUMS})))
    verify_existing()
    print(require("release", "edit", TAG, "--draft=false").strip())


if __name__ == "__main__":
    main(sys.argv[1])
