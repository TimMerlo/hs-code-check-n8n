# Developed by Teymur Adigozalov (github.com/TimMerlo)
# Fake product list with planted mistakes. Also writes tests/expected.json: the answer key, decided before any test run.
import json, pathlib
from openpyxl import Workbook
from openpyxl.styles import Font
# part no, description, HS code, expected rule findings, does the AI need to find something
R = [
 ('HX-1001','Bolt, hex head, steel, 1/4-28','7318.15',[],0),
 ('HX-1002','Bolt, hex head, steel, 5/16-24','8807.30',['note2','similar'],1),
 ('HX-1010','Nut, self-locking, steel','7318.16',[],0),
 ('HX-1015','Washer, flat, steel','7318.22',[],0),
 ('HX-1020','Rivet, solid, aluminium','7616.10',[],0),
 ('HX-1030','Bolt, hex head, titanium','8108.90',[],0),
 ('RS-2001','O-ring, rubber, fuel system','4016.93',[],0),
 ('RS-2002','O-ring, rubber, hydraulic system','8484.10',['similar'],1),
 ('RS-2010','Hose assembly, rubber, steel braided, with fittings','4009.22',[],0),
 ('TY-3001','Tyre, main wheel, new, pneumatic, aircraft','4011.30',[],0),
 ('TY-3002','Tyre, nose wheel, retreaded, aircraft','4012.13',[],0),
 ('LG-4001','Main landing gear strut','8803.20',['retired'],None),
 ('AF-4002','Wing flap panel, composite','8807.30',[],0),
 ('AF-4003','Propeller, four blades','8807.10',[],0),
 ('AF-4004','Cockpit windshield, laminated safety glass','',['missing'],None),
 ('BR-5001','Ball bearing, wheel hub','8482.10',[],0),
 ('BR-5002','Ball bearing, flap actuator','8807.30',['note2'],1),
 ('BR-5003','Ball bearing, fuel pump','84821',['format'],None),
 ('VL-6001','Check valve, fuel line','8481.30',[],0),
 ('EN-6002','Spark plug, piston engine','8511.10',[],0),
 ('EL-7001','Battery, nickel-cadmium, 24 V','8507.30',[],0),
 ('EL-7002','Battery, lithium-ion, 28 V','8507.30',[],1),
 ('EL-7010','Wiring harness, cabin','8544.30',[],0),
 ('EL-7011','LED lamp, reading light','8539.50',['retired'],None),
 ('IN-8001','Altimeter, barometric','9014.20',[],0),
 ('IN-8002','Oil pressure gauge','9026.20',[],0),
 ('CB-9001','Passenger seat, economy class, aircraft','9401.10',[],0),
 ('CB-9002','Life vest, passenger, inflatable','6307.20',[],0),
 ('CB-9003','Fire extinguisher, portable, cabin','8424.10',[],0),
 ('CB-9004','Aircraft spare parts','8807.30',['vague'],None),
 ('EN-1101','Turbine blade, turbofan engine','8411.91',[],0),
 ('EN-1102','Compressor blade, turbofan engine','8807.30',['similar'],1),
 ('EN-1103','Fuel pump, turbofan engine','7326.90',[],1),
 ('HX-1010','Nut, self-locking, steel','7318.15',['same_part'],1),
]
here = pathlib.Path(__file__).parent
wb = Workbook(); ws = wb.active; ws.title = 'Products'; ws.append(['Part No','Description','HS Code'])
for c in ws[1]: c.font = Font(bold=True)
for r in R: ws.append(r[:3])
for col, w in zip('ABC', (12, 55, 12)): ws.column_dimensions[col].width = w
wb.properties.creator = 'Teymur Adigozalov'
wb.save(here / 'product_list_demo.xlsx')
key = [{'row': k + 2, 'part_no': r[0], 'description': r[1], 'hs_code': r[2], 'rules': sorted(r[3]), 'ai': r[4]} for k, r in enumerate(R)]
(here.parent / 'tests' / 'expected.json').write_text(json.dumps(key, indent=1))
print(len(R), 'rows,', sum(bool(r[3]) or r[4] == 1 for r in R), 'with a planted mistake')
