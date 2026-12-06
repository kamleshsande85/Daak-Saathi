import os, sqlite3, json, secrets, re
from pathlib import Path
from contextlib import contextmanager
from fastapi import FastAPI, HTTPException, Header, Depends, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import Any

app = FastAPI(title="Daak Saathi backup", docs_url=None, redoc_url=None)
DB = os.environ.get("DAAK_DB", "daak.sqlite3")
STATUSES = {"pending","delivered","na","wa","ret","refused"}

def authorized(authorization: str = Header(default="")):
    token = os.environ.get("DAAK_TOKEN","")
    if len(token)<32 or not secrets.compare_digest(authorization.encode(),("Bearer "+token).encode()):
        raise HTTPException(401,"Unauthorized")

@contextmanager
def database():
    db=sqlite3.connect(DB,timeout=15)
    try:
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS deliveries (id TEXT PRIMARY KEY, revision TEXT NOT NULL, payload TEXT NOT NULL)")
            db.execute("CREATE TABLE IF NOT EXISTS revisions (id TEXT, revision TEXT, PRIMARY KEY(id,revision))")
            yield db
    finally:
        db.close()

class Change(BaseModel):
    id: str = Field(min_length=1,max_length=80,pattern=r"^[A-Za-z0-9-]+$")
    revision: str = Field(min_length=1,max_length=80)
    payload: dict[str,Any]
class Batch(BaseModel):
    changes: list[Change] = Field(max_length=100)

def validate(c):
    p=c.payload
    if p.get("id")!=c.id or p.get("rev")!=c.revision or p.get("st") not in STATUSES:
        raise HTTPException(422,"Invalid record")
    for field,limit in (("name",150),("addr",500),("phone",24),("type",80),("area",100)):
        value=p.get(field,"")
        if not isinstance(value,str) or len(value)>limit:
            raise HTTPException(422,"Invalid field: "+field)
    for field,limit in (("lat",90),("lng",180)):
        value=p.get(field)
        if value is not None and (type(value) not in (int,float) or not -limit<=value<=limit):
            raise HTTPException(422,"Invalid coordinates")
    for field in ("photo","sig"):
        value=p.get(field)
        if value is not None and (not isinstance(value,str) or len(value)>1500000 or not re.fullmatch(r"data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+",value)):
            raise HTTPException(422,"Invalid proof")
    try:
        encoded=json.dumps(p,ensure_ascii=False,allow_nan=False)
    except (ValueError,TypeError):
        raise HTTPException(422,"Invalid JSON")
    if len(encoded.encode())>2000000:
        raise HTTPException(413,"Record too large")
    return encoded

@app.middleware("http")
async def security_headers(request, call_next):
    response=await call_next(request)
    response.headers["X-Content-Type-Options"]="nosniff"
    response.headers["X-Frame-Options"]="DENY"
    response.headers["Referrer-Policy"]="no-referrer"
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"]="no-store"
    return response

@app.post("/api/sync",dependencies=[Depends(authorized)])
def sync(batch: Batch):
    accepted=[]
    validated=[(c,validate(c)) for c in batch.changes]
    if sum(len(p.encode()) for _,p in validated)>12000000:
        raise HTTPException(413,"Batch too large")
    with database() as db:
        for c,payload in validated:
            result=db.execute("INSERT OR IGNORE INTO revisions VALUES (?,?)",(c.id,c.revision))
            if result.rowcount:
                db.execute("INSERT INTO deliveries VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,payload=excluded.payload",(c.id,c.revision,payload))
            accepted.append({"id":c.id,"revision":c.revision})
    return {"accepted":accepted}

@app.get("/api/backup",dependencies=[Depends(authorized)])
def backup():
    with database() as db:
        rows=db.execute("SELECT payload FROM deliveries ORDER BY id").fetchall()
    return {"d":[json.loads(row[0]) for row in rows]}

@app.get("/api/health")
def health():
    return {"status":"ok"}

app.mount("/", StaticFiles(directory=Path(__file__).resolve().parent.parent / "web",html=True),name="web")
