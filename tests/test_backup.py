import os
import tempfile
import unittest
from fastapi.testclient import TestClient
from backend import main

class BackupTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        main.DB=os.path.join(self.tmp.name,"test.sqlite3")
        os.environ["DAAK_TOKEN"]="test-token-"+"x"*32
        self.client=TestClient(main.app)
        self.auth={"Authorization":"Bearer "+os.environ["DAAK_TOKEN"]}
    def tearDown(self):
        self.client.close()
        self.tmp.cleanup()
    def change(self,rev="r1",status="pending"):
        return {"id":"TEST1","revision":rev,"payload":{"id":"TEST1","rev":rev,"st":status,"name":"Demo","addr":"Demo address"}}
    def test_unauthorized(self):
        self.assertEqual(self.client.get("/api/backup").status_code,401)
        self.assertEqual(self.client.post("/api/sync",json={"changes":[]}).status_code,401)
    def test_sync_restore_and_retry(self):
        for rev,status in [("r1","pending"),("r2","delivered"),("r1","pending")]:
            r=self.client.post("/api/sync",headers=self.auth,json={"changes":[self.change(rev,status)]})
            self.assertEqual(r.status_code,200)
        r=self.client.get("/api/backup",headers=self.auth)
        self.assertEqual(r.json()["d"][0]["st"],"delivered")
        self.assertEqual(r.headers["cache-control"],"no-store")
    def test_invalid_batch_atomic(self):
        r=self.client.post("/api/sync",headers=self.auth,json={"changes":[self.change(),self.change("r2","bad")]})
        self.assertEqual(r.status_code,422)
        self.assertEqual(self.client.get("/api/backup",headers=self.auth).json()["d"],[])
if __name__=="__main__":
    unittest.main()
