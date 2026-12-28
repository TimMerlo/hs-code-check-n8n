HS CODE CHECK FOR WINDOWS 10 AND 11
Developed by Teymur Adigozalov (github.com/TimMerlo)

You type a product description and an HS code. The tool says if the code
looks correct, looks wrong or is not sure, and explains why.

On a company computer, ask your IT department first.

INSTALL (once)
1. Unzip the whole folder, for example to your Desktop.
2. If n8n is running, close its black window. Then double-click 1_install.bat
   and wait for DONE or ALMOST DONE.
   (Without n8n on the computer, Node.js 24 LTS from nodejs.org is needed first.)
3. Only if it says ALMOST DONE, add your Claude key:
   a) Double-click 2_start.bat and open http://localhost:5678
      (a new n8n asks you to create a local account first)
   b) Create a new credential: search for "Anthropic", paste your API key, save.
      You get a key at platform.claude.com. Never send it to anyone.
   c) Close the black n8n window and run 1_install.bat again.

USE
1. Double-click 2_start.bat. The page opens in your browser.
2. Type a description and an HS code. Use "+ Add product" for more, up to 30.
3. Click "Check codes" and wait 10 to 30 seconds.
Page for typing:  http://localhost:5678/webhook/hs-codes
Page for Excel:   http://localhost:5678/form/hs-check

IF YOU ALSO USE THE SLI GENERATOR
Start n8n with the SLI Generator's own start_n8n.bat, because it needs its
own settings. Then double-click 2_start.bat: it only opens the page.

GOOD TO KNOW
- The tool needs internet: it uses hts.usitc.gov and the Claude API.
- Descriptions are sent to the Claude API. Do not type confidential data.
- Only the first 6 digits are checked. This is advice, not a customs ruling.
