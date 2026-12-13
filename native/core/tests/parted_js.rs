//! Writes a format 2 file sealed by the engine (two parts, the last short) for scripts/check-parted.mjs to open with lib/e2e/chunks.ts.
use parley_core::media::Parted;

#[test]
fn write_parted_sample() {
    let out = std::env::var("PARTED_OUT").unwrap_or_else(|_| std::env::temp_dir().join("parted").to_string_lossy().into());
    std::fs::create_dir_all(&out).unwrap();
    let size = 4 * 1024 * 1024 + 1234;
    let data: Vec<u8> = (0..size).map(|i| ((i * 7 + i / 999) % 256) as u8).collect();
    let (big, record) = Parted::new(size, "video/mp4");
    let mut sealed = Vec::new();
    for idx in 0..big.parts {
        let start = idx * parley_core::media::PART_BYTES;
        sealed.extend(big.seal(idx, &data[start..start + big.plain_len(idx)]).unwrap());
    }
    std::fs::write(format!("{out}/record.json"), record.to_string()).unwrap();
    std::fs::write(format!("{out}/sealed.bin"), &sealed).unwrap();
    std::fs::write(format!("{out}/plain.bin"), &data).unwrap();
    assert_eq!(parley_core::media::open_file(&record, &sealed).unwrap(), data);
}
