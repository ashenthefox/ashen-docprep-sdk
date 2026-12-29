import io,json,sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"python"))
from docprep import prepare, DocPrepError
class Fake:
    def __init__(self): self.calls=0
    def open(self, req, timeout):
        self.calls+=1
        self.req=req
        r=io.BytesIO(json.dumps({"markdown":"demo","chunks":[],"untrustedContent":True}).encode())
        r.status=200
        return r
class Tests(unittest.TestCase):
    def test_request(self):
        f=Fake()
        self.assertEqual(prepare("example.p.rapidapi.com","test","<p>demo</p>",opener=f)["markdown"],"demo")
        self.assertEqual(f.calls,1)
        self.assertEqual(f.req.full_url,"https://example.p.rapidapi.com/v1/prepare")
        self.assertEqual(f.req.method,"POST")
    def test_bad_host_and_size(self):
        f=Fake()
        for host,html in [("evil.test","a"),("example.p.rapidapi.com","😀"*6145),("example.p.rapidapi.com","")]:
            with self.assertRaises(ValueError): prepare(host,"test",html,opener=f)
        self.assertEqual(f.calls,0)
if __name__=="__main__": unittest.main()
