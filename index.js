const express = require("express");
const bodyParser = require("body-parser");
const app = express();
app.use(bodyParser.json());

let patients = new Object();
patients["999991234"] = ["Jensen", "Watkins", "425-555-1234"]
patients["999995678"] = ["Patrick", "Bartholomew", "425-555-5678"]

let records = new Object();
records["999991234"] = "Status: Healthy"
records["999995678"] = "Status: Slight Cold"

// --- Polished addition: API explorer at GET / (no patient data shown) ---
app.get("/", (req, res) => {
  res.type("html").send(`<!doctype html><meta charset="utf-8"><title>REST-Api — Patient Records API</title>
<style>
 body{margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#eef7f6;color:#12312e}
 header{background:linear-gradient(120deg,#0f766e,#0e7490);color:#fff;padding:44px 64px}
 header h1{margin:0;font-size:40px} header p{opacity:.88;font-size:18px;margin:10px 0 0}
 .badge{display:inline-block;background:#ffffff2b;border:1px solid #ffffff55;border-radius:999px;padding:4px 14px;font-size:14px;margin-top:16px}
 main{max-width:1060px;margin:-26px auto 48px;padding:0 28px}
 .card{background:#fff;border-radius:16px;box-shadow:0 10px 34px #0f766e22;padding:26px 32px;margin-bottom:20px}
 .row{display:flex;align-items:center;gap:16px;padding:15px 0;border-bottom:1px solid #e2efed;font-size:17px}
 .row:last-child{border:0} code{background:#eef7f6;padding:3px 10px;border-radius:8px;font-size:16px}
 .m{font-weight:800;width:74px;text-align:center;border-radius:8px;padding:5px 0;color:#fff;font-size:15px}
 .get{background:#0e7490}.post{background:#0f766e}.put{background:#b45309}.del{background:#be123c}
 .desc{color:#4b6b67} h2{margin:4px 0 8px;font-size:23px}
 pre{background:#0b2422;color:#7ef0d4;border-radius:12px;padding:20px 24px;font-size:17px;margin:12px 0 4px;white-space:pre-wrap}
 .note{color:#4b6b67;font-size:15px}
</style>
<header><h1>🏥 REST-Api</h1><p>Patient-records REST API — Express · header-authenticated · in-memory store</p>
<span class="badge">● listening on port 3000</span></header>
<main>
 <div class="card"><h2>Endpoints</h2>
  <div class="row"><span class="m get">GET</span><code>/records</code><span class="desc">Fetch medical record — headers: ssn, firstname, lastname · body: reasonforvisit</span></div>
  <div class="row"><span class="m post">POST</span><code>/</code><span class="desc">Create a new patient — headers: ssn, firstname, lastname, phone</span></div>
  <div class="row"><span class="m put">PUT</span><code>/</code><span class="desc">Update patient phone number — body: phone</span></div>
  <div class="row"><span class="m del">DELETE</span><code>/</code><span class="desc">Delete patient + medical record</span></div>
 </div>
 <div class="card"><h2>Live check <span class="note">(real request, clearly-dummy ID — no patient data)</span></h2>
  <div class="note">GET /records · ssn: 000000000 · firstname: Demo · lastname: Patient</div>
  <pre id="out">calling…</pre>
 </div>
</main>
<script>
fetch("/records",{headers:{ssn:"000000000",firstname:"Demo",lastname:"Patient","Content-Type":"application/json"},
 method:"GET"}).catch(()=>null).then(async r=>{
  // GET with body is awkward in browsers; show the real status + body we got
  const t=r?await r.text():"no response";
  document.getElementById("out").textContent=(r?("HTTP "+r.status+"\\n"):"")+t;
});
</script>`);
});

// Get patient medical records
app.get("/records", (req, res) => {
    if (records[req.headers.ssn] === undefined) {
        res.status(404).send({"msg":"Patient not found."})
        return;
    }
    if (req.headers.firstname == patients[req.headers.ssn][0] && req.headers.lastname == patients[req.headers.ssn][1]) {
        if (req.body.reasonforvisit === "medicalrecords") {
            res.status(200).send(records[req.headers.ssn]);
            return;
        } else {
            res.status(501).send({"msg":"Unable to complete request at this time: " + req.body.reasonforvisit})
            return;
        }
    } else {
        res.status(401).send({"msg":"First or Last didn't match SSN."})
        return;
    }
});

// Create a new patient
app.post("/", (req, res) => {
    patients[req.headers.ssn] = [req.headers.firstname, req.headers.lastname, req.headers.phone]
    // Polished: return only the created patient, not the whole store
    res.status(200).send(patients[req.headers.ssn])
});

// Update existing patient phone number
app.put("/", (req, res) => {
    if (records[req.headers.ssn] === undefined) {
        res.status(404).send({"msg":"Patient not found."})
        return;
    }
    if (req.headers.firstname == patients[req.headers.ssn][0] && req.headers.lastname == patients[req.headers.ssn][1]) {
        patients[req.headers.ssn] = [req.headers.firstname, req.headers.lastname, req.body.phone];
        res.status(202).send(patients[req.headers.ssn]);
        return;
    } else {
        res.status(401).send({"msg":"First or Last didn't match SSN. (Trying to update Ph #)"})
        return;
    }
});

// Delete patient records
app.delete("/", (req, res) => {
    if (records[req.headers.ssn] === undefined) {
        res.status(404).send({"msg":"Patient not found."})
        return;
    }
    if (req.headers.firstname == patients[req.headers.ssn][0] && req.headers.lastname == patients[req.headers.ssn][1]) {
        delete patients[req.headers.ssn]
        delete records[req.headers.ssn]
        res.status(200).send({"msg": "Successfully deleted."});
        return;
    } else {
        res.status(401).send({"msg":"First or Last didn't match SSN. (Trying to delete)"})
        return;
    }
});

app.listen(3000);
