import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('action_stamps', Path(__file__).resolve().parents[1] / 'tools/log_house_action_stamp.py')
stamps = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stamps)


class ActionReceiptStatusTests(unittest.TestCase):
    def test_acknowledgment_clears_pending_without_rewriting_history(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            events = [{'event_id': 'a' * 20, 'sync_state': 'pending'},
                      {'event_id': 'b' * 20, 'sync_state': 'pending'}]
            for event in events:
                stamps.append_event(stamps.ledger_path(root), event)
            original = stamps.ledger_path(root).read_bytes()
            self.assertEqual(stamps.write_status(root, events)['pending_count'], 2)
            (root / 'canonical-receipts.json').write_text(json.dumps({'a' * 20: 'f' * 64}))
            status = stamps.write_status(root, stamps.read_events(stamps.ledger_path(root)))
            self.assertEqual(status['event_count'], 2)
            self.assertEqual(status['pending_count'], 1)
            self.assertEqual(stamps.ledger_path(root).read_bytes(), original)


if __name__ == '__main__':
    unittest.main()
