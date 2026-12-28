# Developed by Teymur Adigozalov (github.com/TimMerlo)
# Sends the four fake lists to the running page and compares the answers with the answer keys. Usage: python3 tests/page_accuracy.py
import json, pathlib, time, urllib.parse, urllib.request
here = pathlib.Path(__file__).parent
for name in ('expected.json', 'expected_2.json', 'expected_3.json', 'expected_4.json'):
    key = json.load(open(here / name)); got = []; t = time.time()
    for k in range(0, len(key), 10):   # ten products at a time, as a person would do
        data = urllib.parse.urlencode({'payload': json.dumps([{'description': r['description'], 'hs_code': r['hs_code']} for r in key[k:k+10]])}).encode()
        got += json.load(urllib.request.urlopen('http://localhost:5678/webhook/hs-codes-run', data, timeout=150))['results']
    bad = [bool(r['rules']) or r['ai'] == 1 for r in key]
    print(f"{name}: {len(key)} products, {sum(bad)} with a problem, found {sum(b and g['status'] != 'correct' for b, g in zip(bad, got))}, "
          f"false alarms {sum(not b and g['status'] != 'correct' for b, g in zip(bad, got))}, {time.time()-t:.0f} s")
    for b, g in zip(bad, got):
        if b == (g['status'] == 'correct'): print('   ', 'MISSED' if b else 'FALSE ALARM', g['description'], g['code'], g['status'], g['reasons'][-1:], [s['code'] for s in g['suggestions']])
