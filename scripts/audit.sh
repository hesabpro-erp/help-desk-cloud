#!/usr/bin/env bash
cd "$(dirname "$0")/.."
B=http://localhost:3000
fail=0
chk(){ code=$(curl -s -o /dev/null -w '%{http_code}' -b "$2" "$B$3"); if [ "$code" = "$1" ]; then echo "ok   $4 -> $code"; else echo "FAIL $4 -> $code (want $1)"; fail=1; fi; }
post(){ code=$(curl -s -o /dev/null -w '%{http_code}' -b "$1" -X POST -d "$3" "$B$2"); if [ "$code" = "302" ]; then echo "ok   POST $2 -> $code"; else echo "FAIL POST $2 -> $code (want 302)"; fail=1; fi; }
A=/tmp/hd-a.txt; G=/tmp/hd-g.txt; C=/tmp/hd-c.txt
curl -s -c $A -o /dev/null "$B/login/demo/admin"
curl -s -c $G -o /dev/null "$B/login/demo/agent"
curl -s -c $C -o /dev/null "$B/login/demo/client"
chk 200 /dev/null "/" "anon /"
chk 200 /dev/null "/login" "anon /login"
chk 200 /dev/null "/api/health" "anon /api/health"
chk 302 /dev/null "/app" "anon /app"
chk 302 /dev/null "/m/agent" "anon /m/agent"
chk 302 /dev/null "/m/client" "anon /m/client"
for p in /app /app/inbox "/app/ticket?id=1" /app/sla /app/knowledge /app/macros /app/automation /app/csat /app/team /app/reports /app/admin; do chk 200 $A "$p" "admin $p"; done
chk 200 $A "/app/inbox?status=%D9%85%D9%81%D8%AA%D9%88%D8%AD&category=%D8%A3%D8%AE%D8%B1%D9%89" "admin inbox filter"
chk 200 $A "/app/knowledge?q=%D8%AF%D9%81%D8%B9&status=%D9%85%D9%86%D8%B4%D9%88%D8%B1" "admin kb search"
chk 200 $G "/m/agent" "agent /m/agent"
chk 200 $C "/m/client" "client /m/client"
chk 302 $G "/app" "agent /app"
chk 302 $C "/app" "client /app"
chk 302 $A "/m/agent" "admin /m/agent"
chk 302 $A "/m/client" "admin /m/client"
post $A "/app/admin" 'brand_name=دعم كلاود&support_phone=0100&support_email=s@x.app&work_hours=9-6&csat_target=95'
post $A "/app/ticket/reply" "id=1&body=رد تجريبي من الاختبار"
post $G "/m/agent/reply" 'body=رد من التطبيق'
post $C "/m/client/ticket" 'subject=مشكلة تجريبية&category=أخرى'
chk 200 $A "/app?msg=x" "admin flash"
chk 404 $A "/app/nope" "admin 404"
echo "---"; [ $fail -eq 0 ] && echo "ALL GREEN" || echo "FAILURES PRESENT"
