#!/usr/bin/env bash
# Netlify build: install Dart Sass (Hugo 0.173+ needs it for the theme SCSS and Netlify
# does not provide it), then run Hugo with the arguments given in netlify.toml.
set -euo pipefail

: "${DART_SASS_VERSION:?DART_SASS_VERSION is not set (see netlify.toml)}"

dir="${HOME}/.local/dart-sass-${DART_SASS_VERSION}"
if [ ! -x "${dir}/sass" ]; then
  mkdir -p "${dir}"
  curl -fsSL "https://github.com/sass/dart-sass/releases/download/${DART_SASS_VERSION}/dart-sass-${DART_SASS_VERSION}-linux-x64.tar.gz" \
    | tar -xz -C "${dir}" --strip-components=1
fi
export PATH="${dir}:${PATH}"

echo "Dart Sass $(sass --version)"
hugo version
hugo "$@"
