#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."
mkdir -p docs/screenshots
B=${B:-http://localhost:3200}
P=/tmp/hd-shots-profile
rm -rf "$P"
shot(){ google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --force-device-scale-factor=1 \
  --virtual-time-budget=5000 --user-data-dir="$P" --window-size=$2 --screenshot="docs/screenshots/$1.png" "$3" 2>/dev/null; }

shot 01-landing-ar 1280,900 "$B/"
shot 02-login-ar 1280,900 "$B/login"
shot 03-landing-en 1280,900 "$B/lang/en?next=/"
shot 04-login-en 1280,900 "$B/login"
shot 05-phone-landing-ar 390,844 "$B/lang/ar?next=/"
shot 06-phone-login-ar 390,844 "$B/login"

shot _warm 1280,900 "$B/lang/ar?next=/login/demo/admin"
shot 07-dashboard-ar 1280,950 "$B/app"
shot 08-inbox-ar 1280,1050 "$B/app/inbox"
shot 09-ticket-ar 1280,1050 "$B/app/ticket?id=1"
shot 10-ticket-replied-ar 1280,1050 "$B/app/ticket?id=2"
shot 11-delete-confirm-ar 1280,1000 "$B/app/inbox?q=%D9%81%D8%A7%D8%AA%D9%88%D8%B1%D8%A9#confirm"
shot 12-team-ar 1280,950 "$B/app/team"
shot 13-knowledge-ar 1280,1000 "$B/app/knowledge"
shot 14-sla-ar 1280,800 "$B/app/sla"
shot 15-csat-ar 1280,950 "$B/app/csat"
shot 16-reports-ar 1280,1000 "$B/app/reports"
shot 17-admin-ar 1280,1050 "$B/app/admin"
shot 18-phone-dashboard-ar 390,844 "$B/app"
shot 19-phone-drawer-ar 390,844 "$B/app#drawer"
shot 20-phone-inbox-ar 390,844 "$B/app/inbox"

shot _lang 1280,900 "$B/lang/en?next=/app"
shot 21-dashboard-en 1280,950 "$B/app"
shot 22-inbox-en 1280,1050 "$B/app/inbox"
shot 23-ticket-en 1280,1050 "$B/app/ticket?id=1"
shot 24-admin-en 1280,1050 "$B/app/admin"
shot 25-team-en 1280,950 "$B/app/team"
shot 26-knowledge-en 1280,1000 "$B/app/knowledge"
shot 27-phone-dashboard-en 390,844 "$B/app"

shot 28-tablet-inbox-ar 768,1000 "$B/lang/ar?next=/app/inbox"
shot 29-wide-dashboard-ar 1920,1000 "$B/app"
shot 30-narrow-375-inbox-ar 375,812 "$B/app/inbox"
shot 31-narrow-375-landing-ar 375,812 "$B/lang/ar?next=/"

shot 32-phone-agent-ar 390,844 "$B/lang/ar?next=/login/demo/agent"
shot 33-phone-client-ar 390,844 "$B/lang/ar?next=/login/demo/client"
shot 34-phone-agent-en 390,844 "$B/lang/en?next=/login/demo/agent"
shot 35-phone-client-en 390,844 "$B/lang/en?next=/login/demo/client"
rm -rf "$P"
echo "screenshots written"
