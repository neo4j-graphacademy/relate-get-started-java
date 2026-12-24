#!/usr/bin/env bash
# Installs the pinned Relate CLI. Runs once, when the container image is built.
#
# The download is checked against a SHA-256 recorded in this file, so a build
# either produces the exact binary below or fails. To move to a new release,
# change the version and both checksums, then rebuild. Checksums come from the
# SHA256SUMS file of the release:
# https://github.com/relatedb/relate/releases/download/<version>/SHA256SUMS
set -euo pipefail

RELATE_VERSION="v1.7.0"
RELATE_SHA256_AMD64="9568b11f59f7755b77d0d4cb631d221cddedec65c47a3e3d287fa5d2dd5ca1e1"
RELATE_SHA256_ARM64="92b8f4236cc878a214eee591e9c483e9b78ca74d15d32ebbe9e27c11af8c7024"

# LAB_PREFIX exists so the script can be tested outside the image.
PREFIX="${LAB_PREFIX:-/usr/local}"

case "$(uname -m)" in
  x86_64 | amd64)
    arch="amd64"
    relate_sha="${RELATE_SHA256_AMD64}"
    ;;
  aarch64 | arm64)
    arch="arm64"
    relate_sha="${RELATE_SHA256_ARM64}"
    ;;
  *)
    echo "install-tools: unsupported architecture: $(uname -m)" >&2
    exit 1
    ;;
esac

work="$(mktemp -d)"
trap 'rm -rf "${work}"' EXIT

echo "install-tools: relate ${RELATE_VERSION} (${arch})"
curl --fail --silent --show-error --location \
  --proto '=https' --tlsv1.2 \
  --retry 5 --retry-delay 2 --retry-all-errors \
  --output "${work}/relate" \
  "https://github.com/relatedb/relate/releases/download/${RELATE_VERSION}/relate-linux-${arch}"

if ! echo "${relate_sha}  ${work}/relate" | sha256sum --check --strict --status -; then
  echo "install-tools: checksum mismatch for relate-linux-${arch}" >&2
  echo "  expected: ${relate_sha}" >&2
  echo "  actual:   $(sha256sum "${work}/relate" | cut -d' ' -f1)" >&2
  exit 1
fi
install -D -m 0755 "${work}/relate" "${PREFIX}/bin/relate"

# Fail the build now if the binary cannot run on this image.
# RELATE_TELEMETRY=0 keeps the build from sending usage metrics.
RELATE_TELEMETRY=0 "${PREFIX}/bin/relate" --version
echo "install-tools: done"
