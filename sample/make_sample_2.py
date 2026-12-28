# Developed by Teymur Adigozalov (github.com/TimMerlo)
# Second fake list: other products and messier wording. Its first result (4 of 6) led to one improvement of the tool.
import json, pathlib
from openpyxl import Workbook
R = [ # part, description, code, 1 = the code is wrong or needs a look
 ('A-101','SCREW MACH PAN HD CRES 10-32','7318.15',0), ('A-102','PIN COTTER STL','7318.24',0),
 ('A-103','WASHER LOCK SPRING STL','7318.22',1), ('A-104','PACKING PREFORMED (O-RING), NITRILE RUBBER','4016.93',0),
 ('A-105','GASKET, EXHAUST, METAL SHEET WITH GRAPHITE LAYER','8484.10',0), ('A-106','HYD RELIEF VALVE, SAFETY','8481.40',0),
 ('A-107','ROLLER BRG, TAPERED, MAIN WHEEL','8482.10',1), ('A-108','ACTUATOR CYL, LINEAR, HYDRAULIC, FLAP','8412.21',0),
 ('A-109','ACTUATOR CYL, LINEAR, HYDRAULIC, SPOILER','8807.30',1), ('A-110','STATIC INVERTER 28VDC/115VAC','8504.40',0),
 ('A-111','TOGGLE SWITCH, COCKPIT PANEL, 28 V','8536.50',0), ('A-112','WEATHER RADAR ANTENNA UNIT AND TRANSCEIVER','8526.10',0),
 ('A-113','ILS/VOR NAVIGATION RECEIVER','9014.20',1), ('A-114','HELICOPTER MAIN ROTOR BLADE','8807.30',1),
 ('A-115','BRAKE ASSY, MAIN LANDING GEAR','8807.20',0), ('A-116','SEALANT, POLYSULFIDE, FUEL TANK','3506.91',1),
 ('A-117','ELEVATOR TRIM TAB, ALUMINIUM','8807.30',0), ('A-118','FUSELAGE SKIN PANEL','8807.30',0),
]
here = pathlib.Path(__file__).parent; wb = Workbook(); ws = wb.active; ws.append(['Part Number','Description','HS Code'])
for r in R: ws.append(r[:3])
wb.properties.creator = 'Teymur Adigozalov'
wb.save(here / 'product_list_demo_2.xlsx')
(here.parent / 'tests' / 'expected_2.json').write_text(json.dumps([{'row': k + 2, 'description': r[1], 'hs_code': r[2], 'rules': [], 'ai': r[3]} for k, r in enumerate(R)], indent=1))
