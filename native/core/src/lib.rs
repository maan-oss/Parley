//! Parley's engine for its native apps. See native/PLAN.md.
uniffi::setup_scaffolding!();

mod faces;
pub mod api;
pub mod archive;
pub mod b64;
pub mod cloud_backup;
pub mod imports;
pub mod directory;
pub mod e2e;
pub mod engine;
pub mod media;
pub mod model;
pub mod poll;
pub mod pq;
pub mod secret;
pub mod sender_keys;
pub mod sounds;
pub mod store;
pub mod sync;
pub mod util;

#[uniffi::export]
pub fn core_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}
