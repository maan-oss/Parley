# What this is

`libsqlite3-sys` 0.35.0 with its bundled `sqlite3/` source replaced by **SQLite3 Multiple Ciphers 2.7.1** (SQLite 3.54.1, MIT, by
Ulrich Telle), so the phone's database can be encrypted. The amalgamation is the one published in the npm package
`better-sqlite3-multiple-ciphers` 13.2.0.

- `sqlite3.c` sha256 `7acbb79b9551d111533990e9b6e282b1b7f06497cd1d6f14e44e2f5aa09efb0e`
- `sqlite3.h` sha256 `9404d6d1974fc29fdb67089dc396ae84f89e5e85cd5ba07e94cae459a51c872b`

Changed in `build.rs`: only ChaCha20-Poly1305 is built, deleted rows are wiped (`SQLITE_SECURE_DELETE`), extensions can't be loaded.
