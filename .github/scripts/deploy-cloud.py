"""Send an immutable Compose deployment to the existing EC2 instance via SSM."""

import json
import os
import shlex
import subprocess
import sys
import time
from pathlib import Path


def aws(*args):
    return subprocess.check_output(
        ["aws", "--region", os.environ["AWS_REGION"], *args], text=True
    )


registry = os.environ["ECR_REGISTRY"]
images = {
    name: f"{registry}/moamu-prod-{name}@{os.environ[f'{name.upper()}_DIGEST']}"
    for name in ("web", "api", "ai")
}
script = Path(".github/scripts/deploy-on-ec2.sh").read_text()
commands = [
    "set -eu",
    *(f"{name.upper()}_IMAGE={shlex.quote(ref)}" for name, ref in images.items()),
    script,
]
parameters = Path("/tmp/moamu-ssm-parameters.json")
parameters.write_text(json.dumps({"commands": commands}))
try:
    result = json.loads(
        aws(
            "ssm", "send-command",
            "--document-name", "AWS-RunShellScript",
            "--instance-ids", os.environ["EC2_INSTANCE_ID"],
            "--parameters", f"file://{parameters}",
            "--comment", f"moamu master {os.environ['GITHUB_SHA'][:12]}",
            "--output", "json",
        )
    )
finally:
    parameters.unlink(missing_ok=True)

command_id = result["Command"]["CommandId"]
print(f"SSM command: {command_id}", flush=True)
for _ in range(120):
    time.sleep(10)
    try:
        invocation = json.loads(
            aws(
                "ssm", "get-command-invocation",
                "--command-id", command_id,
                "--instance-id", os.environ["EC2_INSTANCE_ID"],
                "--output", "json",
            )
        )
    except subprocess.CalledProcessError:
        continue
    status = invocation["Status"]
    if status in {"Pending", "InProgress", "Delayed"}:
        continue
    print(invocation.get("StandardOutputContent", ""), flush=True)
    print(invocation.get("StandardErrorContent", ""), file=sys.stderr, flush=True)
    if status != "Success":
        raise SystemExit(f"EC2 deployment failed: {status}")
    break
else:
    raise SystemExit("EC2 deployment did not finish within 20 minutes")
