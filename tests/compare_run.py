# Developed by Teymur Adigozalov (github.com/TimMerlo)
# Compares one real n8n run (exported findings JSON) with the answer key. Usage: python3 tests/compare_run.py result.json [expected_2.json]
import json, pathlib, sys
key = {k['row']: k for k in json.load(open(pathlib.Path(__file__).parent / (sys.argv[2] if len(sys.argv) > 2 else 'expected.json')))}
res = json.load(open(sys.argv[1])); found = {}
for f in res['findings']: found.setdefault(f['row'], set()).add(f['rule'])
bad = {r for r, k in key.items() if k['rules'] or k['ai'] == 1}; got = set(found)
print('planted rows:', len(bad), '| found:', len(bad & got), '| missed:', sorted(bad - got), '| false alarms:', sorted(got - bad))
ai_need = {r for r, k in key.items() if k['ai'] == 1}; ai_got = {r for r, s in found.items() if 'ai' in s}
print('AI should notice:', sorted(ai_need), '| noticed:', sorted(ai_need & ai_got), '| AI on clean rows:', sorted(ai_got - bad))
print('usage:', res.get('usage') and {k: res['usage'][k] for k in ('input_tokens', 'output_tokens')}, '| unanswered:', res['unanswered'])
for f in res['findings']:
    if f['rule'] == 'ai': print(' row', f['row'], key[f['row']]['description'], '->', f['msg'])
