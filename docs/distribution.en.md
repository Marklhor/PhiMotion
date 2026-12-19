# Alpha.8 · Offline distribution

[Français](distribution.fr.md) · [UML 2](distribution.en.puml) · [FP19](requirements.en.md) · [FMEA](roadmap.md#fp19)

## Build and verify

Use Git and Python 3.11 or later with its standard library. No release tool runs in the browser. Start at the repository root with the intended commit checked out, a clean tree and a new output directory outside the repository.

```sh
python -B scripts/test_distribution.py
python -B scripts/distribution.py build ../candidate
python -B scripts/distribution.py verify ../candidate
```

Use python3 on Linux where needed. For a tagged release add `--tag v0.1.0-alpha.8` to verification only once the tag exists locally. This requires the exact package.json version and HEAD commit. Candidates can be verified without a tag. Neither command creates tags or publishes files.

## FC43 contract

| Check | Control |
|---|---|
| FC43-01 | Match version and commit. Require the tag for release qualification. |
| FC43-02 | Read Git objects independently of working tree conversions. |
| FC43-03 | Ship eight package/ files per distribution and the complete inventory under PhiMotion/ in the project archive. |
| FC43-04 | Reject extra paths, links, duplicates and missing files. Review each addition to scripts/distribution-files.txt. |
| FC43-05 | Enforce LF including PlantUML. |
| FC43-06 | Verify checksums for three archives and the manifest. The manifest identifies the commit and each source. |
| FC43-07 | The host checks five covered files and metadata against an independent reference before building and exporting. |
| FC43-08 | Rebuild offline. Node tests and offline npm pack are separate checks. |
| FC43-09 | Keep checks outside the engine and compare the four modules against alpha.7. |
| FC43-10 | Technical checks never trigger a merge, GitHub release or npm publication. |
| FC43-11 | Preserve prior releases. Refuse existing output folders. |
| FC43-12 | Abort on mismatch. Check commit and inventory before rebuilding. |

## Limits and integration

The verify command rebuilds the expected bytes and compares all five files. Use the same Python and zlib environment for binary comparison. Unpacked contents must match the commit on every platform. Checksums do not prove authorship. Start from an independently verified commit and compare the manifest before updating a host reference. After an authorised release, check the tag and remote attachment digests.

The eight diagrams in the complete alpha.7 ZIP had CRLF endings. Normalised text matched the sources. The historical release stays unchanged. Distribution packages include guides, package metadata, licence and four modules. Use the full project for links to documentation and tests.
