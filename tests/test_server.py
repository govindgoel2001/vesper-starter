import http.client, json, sys, tempfile, threading, unittest
from pathlib import Path
from unittest import mock
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server as s


class Starter(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.TemporaryDirectory(); root = Path(self.d.name)
        (root / "notes").mkdir(); s.NOTES, s.TODAY = root / "notes", root / "today.md"
        (s.NOTES / "studio.md").write_text("The studio opens at nine.", encoding="utf-8")
        (s.NOTES / "other.md").write_text("Bananas are yellow.", encoding="utf-8")
        s.TODAY.write_text("# Today\n- [ ] ship it\n- [x] sleep\n", encoding="utf-8")
        self.srv = s.ThreadingHTTPServer(("127.0.0.1", 0), s.Handler); self.port = self.srv.server_port
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def tearDown(self):
        self.srv.shutdown(); self.srv.server_close(); self.d.cleanup()

    def call(self, method, path, body=None, **h):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        c.request(method, path, json.dumps(body) if body is not None else None, {"Content-Type": "application/json", **h})
        r = c.getresponse(); d = r.read(); c.close()
        return r.status, d

    def test_search_picks_the_right_note(self):
        self.assertEqual([h["path"] for h in s.search("When does the studio open?")], ["studio.md"])

    def test_toggle_and_stale_page(self):
        s.toggle(1, "ship it"); self.assertTrue(s.tasks()[0]["done"])
        with self.assertRaises(ValueError): s.toggle(1, "something else")

    def test_other_sites_are_refused(self):
        self.assertEqual(self.call("GET", "/api/state", Host="evil.example")[0], 403)
        self.assertEqual(self.call("POST", "/api/task", {"line": 1, "text": "ship it"}, Origin="http://evil.example")[0], 403)
        self.assertFalse(s.tasks()[0]["done"])

    def test_files_outside_web_are_not_served(self):
        for p in ("/server.py", "/../server.py", "/today.md"): self.assertEqual(self.call("GET", p)[0], 404)

    def test_ask_uses_notes_and_reads_codex_json(self):
        out = '{"type":"item.completed","item":{"type":"agent_message","text":"Nine."}}\n'
        with mock.patch.object(s, "run", return_value=(0, out, "")) as r:
            code, d = self.call("POST", "/api/ask", {"agent": "codex", "text": "When does the studio open?"})
        self.assertEqual((code, json.loads(d)), (200, {"answer": "Nine.", "notes": ["studio.md"]}))
        self.assertIn("opens at nine", r.call_args[0][1])

    def test_failure_is_reported(self):
        with mock.patch.object(s, "run", return_value=(1, "", "limit reached")):
            code, d = self.call("POST", "/api/ask", {"agent": "claude", "text": "hello there"})
        self.assertEqual(code, 502); self.assertIn(b"limit reached", d)


if __name__ == "__main__":
    unittest.main()
