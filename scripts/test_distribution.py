# SPDX-License-Identifier: MPL-2.0
import io
import tarfile
import unittest
import warnings
import zipfile

from distribution import artifacts, PACKAGE, tgz_bytes, verify_archive, zip_bytes


class DistributionTests(unittest.TestCase):
    files = {"package/LICENSE": b"license\n", "package/src/index.js": b"export {}\n"}

    def test_roundtrip(self):
        for writer in (zip_bytes, tgz_bytes):
            verify_archive(writer(self.files), self.files, writer == tgz_bytes)

    def test_missing_extra_traversal_and_changed_bytes(self):
        for writer in (zip_bytes, tgz_bytes):
            for altered in [
                {"package/LICENSE": b"license\n"},
                {**self.files, "package/.env": b"unexpected"},
                {**self.files, "../extra": b"x"},
                {**self.files, "package/LICENSE": b"LICENSE\n"},
                {**self.files, "package/LICENSE": b"license\r\n"},
            ]:
                with self.subTest(writer=writer.__name__, files=altered):
                    with self.assertRaises(ValueError):
                        verify_archive(writer(altered), self.files, writer == tgz_bytes)

    def test_zip_duplicate(self):
        buf = io.BytesIO(zip_bytes(self.files))
        with warnings.catch_warnings(), zipfile.ZipFile(buf, "a") as archive:
            warnings.simplefilter("ignore", UserWarning)
            archive.writestr("package/LICENSE", b"license\n")
        with self.assertRaisesRegex(ValueError, "duplicate"):
            verify_archive(buf.getvalue(), self.files)

    def test_tar_link(self):
        buf = io.BytesIO()
        with tarfile.open(fileobj=buf, mode="w:gz") as archive:
            entry = tarfile.TarInfo("package/LICENSE")
            entry.type = tarfile.SYMTYPE
            entry.linkname = "../other"
            archive.addfile(entry)
        with self.assertRaisesRegex(ValueError, "LICENSE"):
            verify_archive(buf.getvalue(), self.files, True)

    def test_rebuild_ignores_input_order(self):
        files = {path: path.encode() for path in PACKAGE}
        first = artifacts(files, "a" * 40, "1.0.0")
        second = artifacts(dict(reversed(list(files.items()))), "a" * 40, "1.0.0")
        self.assertEqual(first, second)
        self.assertEqual(len(first), 5)


if __name__ == "__main__":
    unittest.main()
