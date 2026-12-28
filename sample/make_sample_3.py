# Developed by Teymur Adigozalov (github.com/TimMerlo)
# Third fake list, written after the last change to the tool. It was used for testing while the page version was built.
import json, pathlib
from openpyxl import Workbook
R = [ # part, description, code, 1 = the code is wrong or needs a look
 ('B-201','SPRING, HELICAL COMPRESSION, STEEL','7320.20',0), ('B-202','SPRING, HELICAL EXTENSION, STEEL','7326.90',1),
 ('B-203','LANDING GEAR AXLE','8807.30',1), ('B-204','NOSE GEAR DRAG BRACE','8807.20',0),
 ('B-205','HOSE, RUBBER, TEXTILE REINFORCED, NO FITTINGS','4009.32',1), ('B-206','HOSE, RUBBER, WIRE BRAID, NO FITTINGS','4009.21',0),
 ('B-207','TUBE FITTING, ELBOW, ALUMINIUM','7609.00',0), ('B-208','AIRSPEED INDICATOR','9014.20',0),
 ('B-209','PNEUMATIC TYRE, NEW, AIRCRAFT NOSE WHEEL','4012.13',1), ('B-210','STARTER BATTERY, LEAD-ACID, SEALED, NOT FOR PISTON ENGINE STARTING','8507.20',0),
 ('B-211','PRESSURE REDUCING VALVE, OXYGEN SYSTEM','8481.10',0), ('B-212','CHECK VALVE, PNEUMATIC DUCT','8481.40',1),
 ('B-213','DME INTERROGATOR, RADIO NAVIGATION','8526.91',0), ('B-214','AILERON ASSEMBLY','8807.30',0),
 ('B-215','MECHANICAL SEAL, PUMP SHAFT','8484.10',1), ('B-216','AIRCRAFT SEAT TRACK COVER, PLASTIC','9401.10',1),
 ('B-217','HUB, PROPELLER','8807.10',0), ('B-218','RIVET, BLIND, STEEL','7318.23',0),
]
here = pathlib.Path(__file__).parent; wb = Workbook(); ws = wb.active; ws.append(['Part Number','Description','HS Code'])
for r in R: ws.append(r[:3])
wb.properties.creator = 'Teymur Adigozalov'
wb.save(here / 'product_list_demo_3.xlsx')
(here.parent / 'tests' / 'expected_3.json').write_text(json.dumps([{'row': k + 2, 'description': r[1], 'hs_code': r[2], 'rules': [], 'ai': r[3]} for k, r in enumerate(R)], indent=1))
