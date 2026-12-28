// Developed by Teymur Adigozalov (github.com/TimMerlo)
// Connects the workflow to the Anthropic credential that is already saved in this n8n. It never reads the key itself.
// Usage: node connect_key.js credentials.json workflow_in.json workflow_out.json     exit code 0 = connected, 2 = no credential yet
const fs = require('fs');
const [credFile, input, output] = process.argv.slice(2);
let list = [];
try { list = JSON.parse(fs.readFileSync(credFile, 'utf8')); } catch (e) { list = []; }
const cred = (Array.isArray(list) ? list : [list]).find(c => c && c.type === 'anthropicApi');
const wf = JSON.parse(fs.readFileSync(input, 'utf8'));
if (cred) for (const n of wf.nodes) if (n.parameters && n.parameters.nodeCredentialType === 'anthropicApi') n.credentials = { anthropicApi: { id: cred.id, name: cred.name } };
fs.writeFileSync(output, JSON.stringify(wf, null, 2));
process.exit(cred ? 0 : 2);
