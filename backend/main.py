import os, sqlite3, json, secrets
from pathlib import Path
from fastapi import FastAPI, HTTPException, Header
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import Any

app = FastAPI(title="Daak Saathi backup")
DB = os.environ.get("DAAK_DB", "daak.sqlite3")
class Change(BaseModel):
    id: str = Field(min_length=1,max_length=80,pattern=r"^[A-Za-z0-9-]+$")
    revision: str = Field(min_length=1,max_length=80)
    payload: dict[str,Any]
class Batch(BaseModel):
    changes: list[Change] = Field(max_length=1000)

@app.post("/api/sync")
def sync(batch: Batch, authorization: str = Header(default="")):
    token = os.environ.get("DAAK_TOKEN","")
    if len(token)<32 or not secrets.compare_digest(authorization,"Bearer "+token):
        raise HTTPException(401,"Unauthorized")
    accepted=[]
    with sqlite3.connect(DB) as db:
        db.execute("CREATE TABLE IF NOT EXISTS deliveries (id TEXT PRIMARY KEY, revision TEXT NOT NULL, payload TEXT NOT NULL)")
        db.execute("CREATE TABLE IF NOT EXISTS revisions (id TEXT, revision TEXT, PRIMARY KEY(id,revision))")
        for c in batch.changes:
            if c.payload.get("id") != c.id or c.payload.get("rev") != c.revision:
                raise HTTPException(422,"Invalid payload")
            payload=json.dumps(c.payload,ensure_ascii=False)
            if len(payload)>2000000:
                raise HTTPException(413,"Record too large")
            result=db.execute("INSERT OR IGNORE INTO revisions VALUES (?,?)",(c.id,c.revision))
            if result.rowcount:
                db.execute("INSERT INTO deliveries VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,payload=excluded.payload",(c.id,c.revision,payload))
            accepted.append({"id":c.id,"revision":c.revision})
    return {"accepted":accepted}

@app.get("/api/health")
def health():
    return {"status":"ok"}

app.mount("/", StaticFiles(directory=Path(__file__).resolve().parent.parent / "web",html=True),name="web")
