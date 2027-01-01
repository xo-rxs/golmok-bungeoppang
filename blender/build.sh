#!/bin/sh
# 사용법: sh blender/build.sh [fish stall gear people street menu story tip tools]
BLENDER="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
cd "$(dirname "$0")/.." || exit 1; mkdir -p blender/glb
for g in ${@:-fish stall gear people street menu story tip tools}; do
  ( "$BLENDER" -b --python-exit-code 1 --python blender/build_$g.py -- "$PWD/blender/glb/$g.glb" > "${TMPDIR:-/tmp}/b_$g.log" 2>&1; echo "$g exit $?"; grep -E "RESULT|Error|File \".*blender/" "${TMPDIR:-/tmp}/b_$g.log" | cut -c1-900 ) &
done; wait
node scripts/optimize-models.mjs "$@" # 웹용으로 줄여 public/models 에 넣는다
