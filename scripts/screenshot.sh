#!/usr/bin/env bash
cd "$(dirname "$0")/.."
mkdir -p docs/screenshots
P=$(mktemp -d)
shot(){ google-chrome --headless=new --disable-gpu --no-sandbox --hide-scrollbars --virtual-time-budget=7000 --user-data-dir="$P" --window-size=$2 --screenshot="docs/screenshots/$1.png" "$3" 2>/dev/null; }
TID=${TID:-1}
shot 01-landing 1440,1050 "http://localhost:3000/"
shot 02-login 1440,950 "http://localhost:3000/login"
shot 03-dashboard 1440,1000 "http://localhost:3000/login/demo/admin"
shot 04-inbox 1440,1000 "http://localhost:3000/app/inbox"
shot 05-ticket 1440,1000 "http://localhost:3000/app/ticket?id=$TID"
shot 06-sla 1440,1000 "http://localhost:3000/app/sla"
shot 07-knowledge 1440,1000 "http://localhost:3000/app/knowledge"
shot 08-macros 1440,1000 "http://localhost:3000/app/macros"
shot 09-automation 1440,1000 "http://localhost:3000/app/automation"
shot 10-csat 1440,1000 "http://localhost:3000/app/csat"
shot 11-team 1440,1000 "http://localhost:3000/app/team"
shot 12-reports 1440,1000 "http://localhost:3000/app/reports"
shot 13-admin 1440,1000 "http://localhost:3000/app/admin"
shot 14-mobile-agent 420,900 "http://localhost:3000/login/demo/agent"
shot 15-mobile-client 420,900 "http://localhost:3000/login/demo/client"
shot r-768 768,1100 "http://localhost:3000/"
shot r-1024 1024,1100 "http://localhost:3000/login/demo/admin"
shot r-1920 1920,1100 "http://localhost:3000/login/demo/admin"
shot r-390 390,844 "http://localhost:3000/"
rm -rf "$P"
