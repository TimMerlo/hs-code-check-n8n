# HS Code Check: n8n + Claude

Reads an Excel product list and shows which HS codes look wrong, **before** the goods go to customs. Plain code checks the rules, Claude compares each description with its code, and a customs specialist makes the decision. All data in this repository is fake.

## The problem

Product lists grow over many years and many people. The same kind of part gets different codes, old codes stay after a tariff change, and bolts or bearings are declared as "aircraft parts" because they fly on an aircraft. A wrong code can mean a wrong duty, a held shipment or a penalty. Checking hundreds of rows by hand is slow.

## The solution

1. A form takes an Excel file with the columns Part No, Description and HS Code.
2. **Code checks the rules:**
   - missing codes and codes with a wrong number of digits (for example, a digit lost in Excel),
   - old codes deleted in HS 2022, for example 8803 (now 8807),
   - fasteners, seals, bearings, valves, electrical goods and instruments coded as aircraft parts in 8807 (Section XVII Note 2 excludes them),
   - one part number with two codes, and similar products with different codes,
   - descriptions that are too general, such as "spare parts".
3. **Claude compares each description with its code** and says fits, doubtful or wrong, with a short reason and headings to check.
4. The result page lists only the rows that need a look.

![Result page](docs/result_page.png)

## Design choices

- **AI never sets a code.** Its answer is always a warning, never an error.
- **Claude's answers are checked by code.** Headings outside the reference list are marked, and rows without an answer are reported.
- **Never silent.** If Claude is not available, the rule checks are still shown, with a clear note.

## Try it

1. Import `n8n/HS_Code_Audit_workflow.json` into n8n and connect an Anthropic API credential.
2. Activate the workflow, open `/form/hs-check` and upload `sample/product_list_demo.xlsx`.

Offline test of the rules: `node tests/run_checks.js`. After a change in `n8n/checks.js` or in the reference list, run `python3 n8n/build_workflow.py`.

## Results

Real runs with Claude Haiku 5.5 on three fake lists:

| List | Rows | Wrong rows | Found | False alarms |
|---|---|---|---|---|
| 1, used while building (final version) | 34 | 12 | 12 | 0 |
| 2, before the improvement | 18 | 6 | **4** | 1 |
| 2, after the improvement | 18 | 6 | 6 | 0 |
| 3, new list, first run | 18 | 7 | 7 | 0 |
| 3, new list, second run | 18 | 7 | 7 | 1 |

List 2 showed that Claude needs to see the neighbouring codes, so it now gets the full reference list. List 3 was written after that change. Claude's part took 9 to 15 seconds per list in these runs.

## Limits

- The lists are small, and the author of the tool also wrote the mistakes.
- The reference list has only **61 codes** common in aviation. All 61 were checked against the US tariff (hts.usitc.gov) in December 2026. Other codes are marked "not in the reference list". Real use needs the full HS list.
- Only the first 6 digits are checked. National digits are different in every country.
- AI answers can change a little between runs.
- Product descriptions are sent to the Claude API. Get your company's permission before you use real data.

This is a review tool, not a customs ruling.

---

Developed by **Teymur Adigozalov** · [GitHub profile](https://github.com/TimMerlo)
