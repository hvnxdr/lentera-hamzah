python3 build.py; rm -f film.blend
ba --session lentera-film script film.js --timeout_ms 1500000 --root "$PWD" --params "{\"out\":\"$PWD/film.blend\"}" > out.json 2>&1; python3 - <<'P'
import re;s=open('out.json').read()
for k in ('"error"','"result"','"warnings"','"problems"'):
    i=s.find(k)
    if i>=0: print(s[i:i+900],'\n')
P
