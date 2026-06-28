#!/usr/bin/env sh
# Mở 2 cửa sổ: tab thường = giáo viên, ẩn danh = học viên Vinh
BASE="${1:-http://localhost:3000}"

open "${BASE}/api/dev/login?as=teacher" 2>/dev/null || xdg-open "${BASE}/api/dev/login?as=teacher" 2>/dev/null

sleep 0.5

if command -v open >/dev/null 2>&1; then
  open -na "Google Chrome" --args --incognito "${BASE}/api/dev/login?as=vinhvu" 2>/dev/null \
    || open -na "Chromium" --args --incognito "${BASE}/api/dev/login?as=vinhvu" 2>/dev/null \
    || open -na "Microsoft Edge" --args --inprivate "${BASE}/api/dev/login?as=vinhvu" 2>/dev/null \
    || echo "Không mở được ẩn danh tự động. Copy link:"
fi

echo ""
echo "Giáo viên: ${BASE}/api/dev/login?as=teacher"
echo "Vinh (ẩn danh): ${BASE}/api/dev/login?as=vinhvu"
echo "Trang hướng dẫn: ${BASE}/dev/tabs"
