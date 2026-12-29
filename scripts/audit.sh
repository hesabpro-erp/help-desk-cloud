#!/usr/bin/env bash
cd "$(dirname "$0")/.."
B=${B:-http://localhost:3200}
fail=0
chk(){ code=$(curl -s -o /dev/null -w '%{http_code}' -b "$2" "$B$3"); if [ "$code" = "$1" ]; then echo "ok   $4 -> $code"; else echo "FAIL $4 -> $code (want $1)"; fail=1; fi; }
post(){ code=$(curl -s -o /dev/null -w '%{http_code}' -b "$1" -X POST -d "$3" "$B$2"); if [ "$code" = "302" ]; then echo "ok   POST $2 -> $code"; else echo "FAIL POST $2 -> $code (want 302)"; fail=1; fi; }
A=/tmp/hd-a.txt; G=/tmp/hd-g.txt; C=/tmp/hd-c.txt
rm -f $A $G $C
curl -s -c $A -o /dev/null "$B/login/demo/admin"
curl -s -c $G -o /dev/null "$B/login/demo/agent"
curl -s -c $C -o /dev/null "$B/login/demo/client"
chk 200 /dev/null "/" "anon /"
chk 200 /dev/null "/login" "anon /login"
chk 200 /dev/null "/api/health" "anon /api/health"
chk 302 /dev/null "/app" "anon /app"
chk 302 /dev/null "/m/agent" "anon /m/agent"
chk 302 /dev/null "/m/client" "anon /m/client"
for p in /app /app/inbox /app/customers /app/team /app/sla /app/knowledge /app/macros /app/automation /app/csat /app/reports /app/admin "/app/ticket?id=1"; do chk 200 $A "$p" "admin $p"; done
chk 200 $A "/app?lang=en" "admin(en) /app"
chk 200 $A "/app/inbox?lang=en" "admin(en) /app/inbox"
chk 200 $A "/app/admin?lang=en" "admin(en) /app/admin"
chk 200 $A "/app/knowledge?lang=en" "admin(en) /app/knowledge"
chk 200 $A "/app/ticket?id=1&lang=en" "admin(en) ticket"
chk 200 $G "/m/agent" "agent /m/agent"
chk 200 $G "/m/agent/account" "agent /m/agent/account"
chk 200 $C "/m/client" "client /m/client"
chk 200 $C "/m/client/account" "client /m/client/account"
chk 302 $G "/app" "agent /app blocked"
chk 302 $C "/app" "client /app blocked"
chk 302 $A "/m/agent" "admin /m/agent blocked"
chk 302 $A "/m/client" "admin /m/client blocked"
chk 302 /dev/null "/lang/en?next=/app" "anon /lang/en"
post $A "/app/tickets" 'subject=اختبار تذكرة جديدة&customer_id=2&agent_id=1&channel=بريد&priority=عادي&category=أخرى&body=وصف المشكلة'
post $A "/app/tickets/1/reply" 'body=رد تجريبي من الاختبار'
post $A "/app/admin/users" 'name=سالم فتحي&email=salem@daamcloud.app&password=salem1234&role=admin&job_title=مدير الدعم'
post $A "/app/admin" 'brand_name=Help Desk Cloud&support_email=support@daamcloud.app&support_phone=0100'
post $G "/m/agent/reply" 'ticket_id=1&body=رد من تطبيق الموظف'
post $C "/m/client/ticket" 'subject=تذكرة من العميل&body=محتاج مساعدة'
post $A "/app/admin/users/1/delete" ''
echo "---"
[ $fail -eq 0 ] && echo "ALL GREEN" || echo "FAILURES PRESENT"
