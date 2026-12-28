# HS Code Check: n8n + Claude

**Developed by [Teymur Adigozalov](https://github.com/TimMerlo)**, customs and logistics specialist

Type a product description and its HS code, and the tool says if the code **looks correct**, **looks wrong** or is **not sure**, with the reason and the codes to check. All data in this repository is fake.

![The page](docs/page.png)

## The problem

The same kind of part gets different codes, old codes stay after a tariff change, and bolts or bearings are declared as "aircraft parts" because they fly on an aircraft. A wrong code can mean a wrong duty, a held shipment or a penalty.

## How it works

1. **Type one product or up to 30.** Each product has its own card. Without a code, the tool suggests one.
2. **The code is looked up live** in the official US tariff (hts.usitc.gov). The first 6 digits follow the international HS. A code that does not exist, such as the old 8803, is marked as wrong.
3. **Fixed rules** check the number of digits and the goods that Section XVII Note 2 keeps out of aircraft parts (8807): fasteners, seals, bearings, valves, electrical goods and instruments.
4. **Claude chooses the best code itself**, compares it with the given code and explains the difference.
5. **Code has the last word.** Suggested codes are shown only if they exist in the official tariff. If Claude contradicts itself, the answer is "not sure".

There is also an Excel version for long lists (`/form/hs-check`). It uses a fixed list of 61 aviation codes and also finds similar products with different codes.

## Try it

1. Import `n8n/HS_Code_Page_workflow.json` into n8n, connect an Anthropic API credential in **Ask Claude**, and publish the workflow.
2. Open `/webhook/hs-codes` on your n8n address.
3. For the Excel version, import `n8n/HS_Code_Audit_workflow.json` and use `sample/product_list_demo.xlsx`.

Offline tests: `node tests/run_page_checks.js` and `node tests/run_checks.js`.

## Windows

Download [HS_Code_Check_Windows.zip](windows/HS_Code_Check_Windows.zip), unzip the whole folder and run `1_install.bat`, then `2_start.bat`. The steps are in `README_WINDOWS.txt`. You need Node.js 24 and your own Anthropic API key.

The n8n steps of the installer were tested in an empty n8n on a Mac. The `.bat` files have **not been tested on a real Windows PC yet**.

## Results

Real runs of the page with Claude Haiku 5.5, ten products at a time, each list tested twice:

| List | Products | Wrong or unclear | Found | False alarms |
|---|---|---|---|---|
| 1, aviation | 34 | 12 | 12 and 12 | 0 and 0 |
| 2, aviation, messy wording | 18 | 6 | 6 and 6 | 0 and 0 |
| 3, aviation | 18 | 7 | **6** and 7 | 1 and 0 |
| 4, everyday goods and aviation, new list | 20 | 7 | 7 and 7 | 0 and 0 |

"Found" means the answer was "looks wrong" or "not sure". Lists 1 to 3 were used while building. List 4 was written after the last change to the logic. The missed product was a rubber hose without fittings that had the code for hoses with fittings. Most checks took 10 to 25 seconds.

## Limits

- The lists are small, and the author of the tool also wrote the mistakes.
- AI answers can change a little between runs, and a wrong code can sometimes look correct.
- Only the first 6 digits are checked. National digits are different in every country.
- Descriptions are sent to the Claude API, and the 4-digit headings to the US tariff site. Get your company's permission before you use real data.
- The page has no login. Keep it on your own computer or add protection before you put it on a server.

This is a review tool, not a customs ruling. A customs specialist decides the final code.

---

**Developed by Teymur Adigozalov** · [GitHub](https://github.com/TimMerlo) · [LinkedIn](https://www.linkedin.com/in/teymur-adigozalov-549376233/)
