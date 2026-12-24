fn main() {
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        // WebView2LoaderStatic.lib calls advapi32 registry & ETW APIs; ensure advapi32 stays linked under LTO.
        println!("cargo:rustc-link-lib=advapi32");
    }
}
