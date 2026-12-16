# REST-Api

A small patient-records REST API built with Express. Patients and records live
in an in-memory store; every request authenticates with `ssn`, `firstname`,
and `lastname` headers that must match the stored patient.

![REST-Api explorer](docs/screenshot.png)

## Run

```bash
npm install
node index.js   # http://localhost:3000
```

Opening `http://localhost:3000/` shows the API explorer (endpoint list plus a
live check against `/records` using a clearly-dummy ID — no patient data).

## Endpoints

| Method | Path       | What it does                                              |
|--------|------------|-----------------------------------------------------------|
| GET    | `/records` | Fetch a medical record (`reasonforvisit: "medicalrecords"`) |
| POST   | `/`        | Create a new patient (`ssn`, `firstname`, `lastname`, `phone` headers) |
| PUT    | `/`        | Update a patient's phone number (`phone` in JSON body)    |
| DELETE | `/`        | Delete a patient and their medical record                 |

Responses: `404` patient not found · `401` name doesn't match SSN ·
`501` unsupported `reasonforvisit` · `200/202` success.

> Demo/learning project: seeded patients are dummy data, storage is
> in-memory, and header "auth" is not production-grade — don't use as-is
> for real records.
