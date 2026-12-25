# SPDX-License-Identifier: MPL-2.0
"""Offline PhiMotion release tools. Only committed Git blobs may enter a build."""
import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import stat
import subprocess
import tarfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
PACKAGE = ("LICENSE", "README.md", "README.fr.md", "package.json",
           "src/cloud.js",
           "src/configuration.js",
           "src/cube.js",
           "src/domain.js",
           "src/index.js",
           "src/lifecycle.js",
           "src/math.js",
           "src/motion.js",
           "src/performance.js",
           "src/projection.js",
           "src/quality.js",
           "src/render.js",
           "src/surfaces.js",
           "src/texture.js")
LIMIT = 16 * 1024 * 1024


def require(condition, message):
    if not condition:
        raise ValueError(message)


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def snapshot(commit):
    tree = {}
    for entry in git("ls-tree", "-r", "-z", commit).split(b"\0"):
        if not entry:
            continue
        meta, name = entry.decode().split("\t", 1)
        mode, kind, oid = meta.split()
        require(mode == "100644" and kind == "blob", "Not a regular file: " + name)
        require(re.fullmatch(r"[\w.-]+(?:/[\w.-]+)*", name, re.ASCII)
                and ".." not in name.split("/"), "Invalid path: " + name)
        tree[name] = oid
    allow = git("cat-file", "blob", tree["scripts/distribution-files.txt"]).decode().splitlines()
    require(sorted(allow) == sorted(tree), "Inventory mismatch: " + str(set(allow) ^ set(tree)))
    # Batch reads avoid starting one Git process per file on Windows.
    raw = subprocess.check_output(["git", "cat-file", "--batch"], cwd=ROOT,
                                  input=("\n".join(tree.values()) + "\n").encode())
    stream = io.BytesIO(raw)
    files = {}
    for name, oid in tree.items():
        key, kind, size = stream.readline().decode().split()
        require(key == oid and kind == "blob", name)
        data = stream.read(int(size))
        require(stream.read(1) == b"\n" and b"\r" not in data, "Invalid blob or EOL: " + name)
        files[name] = data
    return files


def zip_bytes(files):
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w") as archive:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    return out.getvalue()


def tgz_bytes(files):
    out = io.BytesIO()
    with gzip.GzipFile(fileobj=out, mode="wb", mtime=0, compresslevel=9) as gz:
        with tarfile.open(fileobj=gz, mode="w", format=tarfile.USTAR_FORMAT) as archive:
            for name, data in sorted(files.items()):
                info = tarfile.TarInfo(name)
                info.size = len(data)
                info.mode = 0o644
                archive.addfile(info, io.BytesIO(data))
    return out.getvalue()


def verify_archive(data, expected, tgz=False):
    """No extraction. Reject unknown paths, links, duplicate and oversized entries."""
    require(len(data) <= LIMIT, "Archive too large")
    stream = io.BytesIO(data)
    if tgz:
        with gzip.GzipFile(fileobj=stream) as gz:
            raw = gz.read(LIMIT + 1)
        require(len(raw) <= LIMIT, "Tar too large")
        archive = tarfile.open(fileobj=io.BytesIO(raw), mode="r:")
    else:
        archive = zipfile.ZipFile(stream)
    seen = set()
    with archive:
        for entry in (archive if tgz else archive.infolist()):
            name = entry.name if tgz else entry.orig_filename
            require(name in expected and name not in seen, "Unexpected or duplicate: " + name)
            seen.add(name)
            if tgz:
                require(entry.type == tarfile.REGTYPE and not entry.linkname, name)
                size = entry.size
            else:
                require(stat.S_ISREG(entry.external_attr >> 16), name)
                size = entry.file_size
            require(size == len(expected[name]), "Size mismatch: " + name)
            with (archive.extractfile(entry) if tgz else archive.open(entry)) as source:
                require(source.read(size + 1) == expected[name], "Content mismatch: " + name)
    require(seen == set(expected), "Missing files: " + str(set(expected) - seen))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def artifacts(files, commit, version):
    name = "PhiMotion-" + version
    package = {"package/" + path: files[path] for path in PACKAGE}
    project = {"PhiMotion/" + path: value for path, value in files.items()}
    result = {}
    for suffix, contents, writer in [(".tgz", package, tgz_bytes), (".zip", package, zip_bytes),
                                     ("-projet-complet.zip", project, zip_bytes)]:
        data = writer(contents)
        verify_archive(data, contents, suffix == ".tgz")
        result[name + suffix] = data
    manifest = dict(version=version, commit=commit,
                    sha256={path: digest(data) for path, data in files.items()})
    result[name + "-manifest.json"] = (json.dumps(manifest, indent=2, sort_keys=True) + "\n").encode()
    result[name + "-SHA256.txt"] = "".join(
        digest(data) + "  " + path + "\n" for path, data in result.items()).encode()
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["build", "verify"])
    parser.add_argument("folder", type=Path)
    parser.add_argument("--tag", help="Require a matching local tag pointing to HEAD")
    args = parser.parse_args()
    commit = git("rev-parse", "HEAD").decode().strip()
    require(not git("status", "--porcelain", "--untracked-files=normal"),
            "Commit changes first and use an output folder outside the repository")
    files = snapshot(commit)
    version = json.loads(files["package.json"])["version"]
    require(re.fullmatch(r"\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?", version), "Invalid version")
    if args.tag is not None:
        require(args.tag == "v" + version, "Incorrect tag")
        require(git("rev-parse", "refs/tags/" + args.tag + "^{commit}").decode().strip() == commit,
                "Tag does not point to HEAD")
    expected = artifacts(files, commit, version)
    if args.action == "build":
        args.folder.mkdir(parents=True, exist_ok=False)
        for name, data in expected.items():
            with (args.folder / name).open("xb") as out:
                out.write(data)
    require({p.name for p in args.folder.iterdir()} == set(expected), "Unexpected output inventory")
    for name, data in expected.items():
        path = args.folder / name
        require(not path.is_symlink() and path.is_file() and path.stat().st_size == len(data)
                and path.read_bytes() == data, "Artifact mismatch: " + name)
        print(digest(data), name)
    print("Verified", len(files), "project files at", commit)


if __name__ == "__main__":
    main()
