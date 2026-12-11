# Changelog

## [0.40.5](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.4...v0.40.5) (2026-12-11)

### Bug Fixes

* **staking:** retry read calls the RPC rate-limited ([4485fe9](https://github.com/genlayerlabs/genlayer-cli/commit/4485fe9fe8202944bc50b0beb4ad8ac7bfb75b2e))

## [0.40.4](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.3...v0.40.4) (2026-12-11)

### Features

* **trace:** fall back to the stored execution result when the node has no debug trace ([410d521](https://github.com/genlayerlabs/genlayer-cli/commit/410d5212ecdfc4eb9634cadec15229df132be767))

### Bug Fixes

* **trace:** show only the meaningful fields of the stored GenVM result ([17f52ff](https://github.com/genlayerlabs/genlayer-cli/commit/17f52ff68e8402dcefac29a59349728e925f3e50))

## [0.40.3](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.2...v0.40.3) (2026-11-26)

## [0.40.2](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.1...v0.40.2) (2026-11-26)

### Features

* **network:** add the Clarke testnet from genlayer-js 2.2.0 ([#458](https://github.com/genlayerlabs/genlayer-cli/issues/458)) ([167d758](https://github.com/genlayerlabs/genlayer-cli/commit/167d758637ad1d95a73dd86a4018f801cc87ff1b))

### Bug Fixes

* **cli:** Bradbury Phase 3 — fee estimates, deployment books, vesting rotation ([#456](https://github.com/genlayerlabs/genlayer-cli/issues/456)) ([fa604fb](https://github.com/genlayerlabs/genlayer-cli/commit/fa604fb60aa49a287366033cbd4108044a5e91ee)), closes [genlayer-js#265](https://github.com/genlayerlabs/genlayer-js/issues/265)

## [0.40.1](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0...v0.40.1) (2026-11-25)

### Bug Fixes

* **cli:** Bradbury Phase 3 — fee estimates, deployment books, vesting rotation ([#456](https://github.com/genlayerlabs/genlayer-cli/issues/456)) ([fa604fb](https://github.com/genlayerlabs/genlayer-cli/commit/fa604fb60aa49a287366033cbd4108044a5e91ee)), closes [genlayer-js#265](https://github.com/genlayerlabs/genlayer-js/issues/265)

## [0.40.0](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-rc.6...v0.40.0) (2026-11-23)

## [0.40.0-rc.6](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-rc.5...v0.40.0-rc.6) (2026-11-10)

### Bug Fixes

* **deps:** pin genlayer-js v2.0.0-rc.3 for the fee estimate fix ([#436](https://github.com/genlayerlabs/genlayer-cli/issues/436)) ([0c06c9a](https://github.com/genlayerlabs/genlayer-cli/commit/0c06c9a0b49ad6089cd86f13e88876273b6113b2)), closes [genlayer-js#242](https://github.com/genlayerlabs/genlayer-js/issues/242)

## [0.40.0-rc.5](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-rc.4...v0.40.0-rc.5) (2026-10-20)

### Bug Fixes

* **staking:** epoch-0 stake status, identity signer and wizard operator checks ([#429](https://github.com/genlayerlabs/genlayer-cli/issues/429)) ([42b2233](https://github.com/genlayerlabs/genlayer-cli/commit/42b223340c00eb35010da857767d243bdfc10b04))

## [0.40.0-rc.4](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-rc.3...v0.40.0-rc.4) (2026-10-19)

### Bug Fixes

* qualify CLI staking for Bradbury Phase 2 ([#427](https://github.com/genlayerlabs/genlayer-cli/issues/427)) ([b45e517](https://github.com/genlayerlabs/genlayer-cli/commit/b45e5171abade3077ff404347d312e63fd7975b5)), closes [genlayer-js#236](https://github.com/genlayerlabs/genlayer-js/issues/236) [genlayerlabs/genlayer-js#236](https://github.com/genlayerlabs/genlayer-js/issues/236)
* **release:** keep tag publish workflows active ([#416](https://github.com/genlayerlabs/genlayer-cli/issues/416)) ([48d1223](https://github.com/genlayerlabs/genlayer-cli/commit/48d12236440af5f2d0d544507112bdafc9095cf7))

## [0.40.0-rc.3](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-clarke.4...v0.40.0-rc.3) (2026-09-03)

### Features

* **release:** add Studio dev preview network ([#414](https://github.com/genlayerlabs/genlayer-cli/issues/414)) ([2bd8637](https://github.com/genlayerlabs/genlayer-cli/commit/2bd8637d0d0184bb00aef442ebc61688cf94dff4))

### Bug Fixes

* compile deploy scripts in an isolated temp directory ([#398](https://github.com/genlayerlabs/genlayer-cli/issues/398)) ([f8829fb](https://github.com/genlayerlabs/genlayer-cli/commit/f8829fb0bc2ce4bea923cbd8a597839e4636c676))
* sign proof-bearing validator joins ([#405](https://github.com/genlayerlabs/genlayer-cli/issues/405)) ([e822a9e](https://github.com/genlayerlabs/genlayer-cli/commit/e822a9e964070b11dd192bccf2061914cca70b90))
* **staking:** preserve validator UX on the train ([#412](https://github.com/genlayerlabs/genlayer-cli/issues/412)) ([eacb62a](https://github.com/genlayerlabs/genlayer-cli/commit/eacb62a8788e578a1085c3286d95dd0a2a2e9c7d))

## [0.40.0-clarke.4](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-clarke.3...v0.40.0-clarke.4) (2026-07-10)

### Features

* **network:** --explorer override for custom networks; stop inheriting the base explorer ([#393](https://github.com/genlayerlabs/genlayer-cli/issues/393)) ([015e6d4](https://github.com/genlayerlabs/genlayer-cli/commit/015e6d46d4223a569207c12a2436fbce0dea7c6f))
* **staking:** validator eligibility warnings + clean validator-info view ([#394](https://github.com/genlayerlabs/genlayer-cli/issues/394)) ([dd77d5b](https://github.com/genlayerlabs/genlayer-cli/commit/dd77d5bab743a03880e82d5bd4de7cfd2efad760))
* **wallet:** EIP-6963 multi-wallet discovery in the browser bridge ([#392](https://github.com/genlayerlabs/genlayer-cli/issues/392)) ([74952bd](https://github.com/genlayerlabs/genlayer-cli/commit/74952bd8fb42499564fc9096f2609449a7185fbb))

## [0.40.0-clarke.3](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-clarke.2...v0.40.0-clarke.3) (2026-07-10)

### Features

* **staking:** non-interactive wizard mode ([#384](https://github.com/genlayerlabs/genlayer-cli/issues/384)) ([ef47935](https://github.com/genlayerlabs/genlayer-cli/commit/ef47935f81f17119caafb4d3121874a27308a40c))
* **staking:** wizard guides identity on the vesting funding path ([#386](https://github.com/genlayerlabs/genlayer-cli/issues/386)) ([6249e26](https://github.com/genlayerlabs/genlayer-cli/commit/6249e26d68ce12236e4fda6512480778d2990621))

### Bug Fixes

* **account:** clear error for password prompts with no TTY ([#390](https://github.com/genlayerlabs/genlayer-cli/issues/390)) ([0ce6b1b](https://github.com/genlayerlabs/genlayer-cli/commit/0ce6b1b19d4d6fb17ce52569a74574212c8d0d53))
* **balances:** degrade gracefully when staking is unavailable ([#389](https://github.com/genlayerlabs/genlayer-cli/issues/389)) ([8cdcb8a](https://github.com/genlayerlabs/genlayer-cli/commit/8cdcb8aea4c17fcb4f671f5d03bf7decf784618b)), closes [#2](https://github.com/genlayerlabs/genlayer-cli/issues/2)
* **balances:** wallet-only view when consensus infra is not deployed ([#391](https://github.com/genlayerlabs/genlayer-cli/issues/391)) ([f2d9c98](https://github.com/genlayerlabs/genlayer-cli/commit/f2d9c9837f88be42e53e0a4dcc94322e1d15b5b6)), closes [#389](https://github.com/genlayerlabs/genlayer-cli/issues/389)
* **cli:** read commands honor a live wallet session (connect-once identity) ([#385](https://github.com/genlayerlabs/genlayer-cli/issues/385)) ([923475d](https://github.com/genlayerlabs/genlayer-cli/commit/923475d93e36dbb8146f2dcb9ff5d80799af99a4))
* **staking:** route set-operator/validator-claim/set-identity/trace through the SDK ([#387](https://github.com/genlayerlabs/genlayer-cli/issues/387)) ([e70b31b](https://github.com/genlayerlabs/genlayer-cli/commit/e70b31b039bbb67b568628adc7219909e9d0d1af))
* **staking:** validator-deposit/exit work through the CLI ([#382](https://github.com/genlayerlabs/genlayer-cli/issues/382)) ([3de9a6a](https://github.com/genlayerlabs/genlayer-cli/commit/3de9a6a2ee07bd596d3706228d9584f529ce1e16))
* **wallet:** harden bridge (verify signer, Host check, constant-time token, 0700, url scrub, body cap) ([#383](https://github.com/genlayerlabs/genlayer-cli/issues/383)) ([e55f917](https://github.com/genlayerlabs/genlayer-cli/commit/e55f917f269ece99c98dee6337695c7e5c459b95))

## [0.40.0-clarke.2](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-clarke.1...v0.40.0-clarke.2) (2026-07-09)

### Features

* **staking:** browser-wallet signing for validator-join and wizard ([#367](https://github.com/genlayerlabs/genlayer-cli/issues/367)) ([ab128c0](https://github.com/genlayerlabs/genlayer-cli/commit/ab128c0b76b4f9d97ed660d91a556a5f769cef6f))

## [0.40.0-clarke.1](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-rc2...v0.40.0-clarke.1) (2026-07-08)

## [0.40.0-rc2](https://github.com/genlayerlabs/genlayer-cli/compare/v0.40.0-rc1...v0.40.0-rc2) (2026-07-08)

### Bug Fixes

* avoid git dependency in npm prerelease install ([#368](https://github.com/genlayerlabs/genlayer-cli/issues/368)) ([3cd1cac](https://github.com/genlayerlabs/genlayer-cli/commit/3cd1cac564932d67e5b1200d4396ca24556d2e46))

## [0.40.0-rc1](https://github.com/genlayerlabs/genlayer-cli/compare/v0.39.1...v0.40.0-rc1) (2026-07-08)

### ⚠ BREAKING CHANGES

* **contracts:** require consensus acceptance for success, not just the leader's execution result (#346)

### Features

* add v0.6 fee-aware commands ([#340](https://github.com/genlayerlabs/genlayer-cli/issues/340)) ([ca083ab](https://github.com/genlayerlabs/genlayer-cli/commit/ca083abbf854960a6638d5af63096b532a03cc5a))
* branch-per-major release model ([#311](https://github.com/genlayerlabs/genlayer-cli/issues/311)) ([6fd2f3a](https://github.com/genlayerlabs/genlayer-cli/commit/6fd2f3a678ce348c92470828b03bdfc596afa9cb)), closes [genlayer-js#172](https://github.com/genlayerlabs/genlayer-js/issues/172)
* **network:** custom network profiles with deployment-file import ([#362](https://github.com/genlayerlabs/genlayer-cli/issues/362)) ([185d22b](https://github.com/genlayerlabs/genlayer-cli/commit/185d22bff86884b330c2037c2875a5d1629ec72b)), closes [#1162](https://github.com/genlayerlabs/genlayer-cli/issues/1162) [#1162](https://github.com/genlayerlabs/genlayer-cli/issues/1162)
* staking validators discovery ([#357](https://github.com/genlayerlabs/genlayer-cli/issues/357)) ([0e76bce](https://github.com/genlayerlabs/genlayer-cli/commit/0e76bcef4524907f80d1567ad688550e24c7192b))
* support fee profiles in contract commands ([#355](https://github.com/genlayerlabs/genlayer-cli/issues/355)) ([6edfcfa](https://github.com/genlayerlabs/genlayer-cli/commit/6edfcfa6d1ad2fcbf761c1ed9f3a194d31243624))
* vesting commands ([#358](https://github.com/genlayerlabs/genlayer-cli/issues/358)) ([7bcc41e](https://github.com/genlayerlabs/genlayer-cli/commit/7bcc41e7a063bd4a628f689bdf4d321b50230aff))

### Bug Fixes

* **contracts:** require consensus acceptance for success, not just the leader's execution result ([#346](https://github.com/genlayerlabs/genlayer-cli/issues/346)) ([6fadcd7](https://github.com/genlayerlabs/genlayer-cli/commit/6fadcd7c9ef181042c823faeec1b7e7fb4d902b2)), closes [#345](https://github.com/genlayerlabs/genlayer-cli/issues/345)
* **docs-sync:** stop overwriting the generated root _meta.json ([#352](https://github.com/genlayerlabs/genlayer-cli/issues/352)) ([f1f1304](https://github.com/genlayerlabs/genlayer-cli/commit/f1f130461dc7d719c9f34086aeb40d8426f0602e)), closes [genlayer-docs#426](https://github.com/genlayerlabs/genlayer-docs/issues/426)
* drop getSlashingAddress from validator-history ([#361](https://github.com/genlayerlabs/genlayer-cli/issues/361)) ([32a0a42](https://github.com/genlayerlabs/genlayer-cli/commit/32a0a42d687a27c633a0ee29b6fbc84842c3cc18)), closes [#344](https://github.com/genlayerlabs/genlayer-cli/issues/344) [#344](https://github.com/genlayerlabs/genlayer-cli/issues/344) [#341](https://github.com/genlayerlabs/genlayer-cli/issues/341)
* fail CLI writes on execution errors ([#345](https://github.com/genlayerlabs/genlayer-cli/issues/345)) ([5d00884](https://github.com/genlayerlabs/genlayer-cli/commit/5d008844ad0b97760bbd025ed5aac61b41b2b881))
* **init:** use backend provider id "google" for Gemini ([#359](https://github.com/genlayerlabs/genlayer-cli/issues/359)) ([561370f](https://github.com/genlayerlabs/genlayer-cli/commit/561370f955f23dc2e1952daac2c42aecb3f3431c)), closes [#271](https://github.com/genlayerlabs/genlayer-cli/issues/271)
* **localnet:** print validator count to stdout ([37519e1](https://github.com/genlayerlabs/genlayer-cli/commit/37519e18b6155bc762fa24ea809a53c3e83ac9a7))
* make git install build lifecycle robust ([#363](https://github.com/genlayerlabs/genlayer-cli/issues/363)) ([a4f8a63](https://github.com/genlayerlabs/genlayer-cli/commit/a4f8a63ae9c945ecf99a707e700857d6f7729df7))
* run CI on v0.39 branch ([#322](https://github.com/genlayerlabs/genlayer-cli/issues/322)) ([e129bab](https://github.com/genlayerlabs/genlayer-cli/commit/e129bab0c471c2d59d360b5ca8c1cb3190774ff8))
* **system:** propagate command-check and version parse fixes to v0.40-dev ([#350](https://github.com/genlayerlabs/genlayer-cli/issues/350)) ([9ebf9e0](https://github.com/genlayerlabs/genlayer-cli/commit/9ebf9e0d1ab5266c58d2e8a274c0b42acc8ad753)), closes [#349](https://github.com/genlayerlabs/genlayer-cli/issues/349)

## 0.39.1 (2026-05-06)

### Bug Fixes

* **ci:** add trigger comment to publish workflow ([#300](https://github.com/genlayerlabs/genlayer-cli/issues/300)) ([f3eeb99](https://github.com/genlayerlabs/genlayer-cli/commit/f3eeb99ce4e9222e9ba1bd9f6d31faf0e11bd380)), closes [#297](https://github.com/genlayerlabs/genlayer-cli/issues/297) [#298](https://github.com/genlayerlabs/genlayer-cli/issues/298)

## 0.39.0 (2026-04-23)

### ⚠ BREAKING CHANGES

* **release:** footer or `!:` marker.

Background: a stray "BREAKING CHANGE:" line in any commit body would
trip `conventional-recommended-bump` into recommending a major release,
which in this CLI's current 0.38.x state would instantly ship 1.0.0
without any intended stability declaration. Matching the fix applied

### Miscellaneous Chores

* **release:** cap auto-bumps at minor to avoid accidental majors ([#295](https://github.com/genlayerlabs/genlayer-cli/issues/295)) ([d0b5519](https://github.com/genlayerlabs/genlayer-cli/commit/d0b551931499c7c666ad27dfd6be21f9cd5f8db1)), closes [#159](https://github.com/genlayerlabs/genlayer-cli/issues/159)

## 0.38.16 (2026-04-22)

### Bug Fixes

* **account:** send parses plain integer as wei, not GEN ([#294](https://github.com/genlayerlabs/genlayer-cli/issues/294)) ([660e745](https://github.com/genlayerlabs/genlayer-cli/commit/660e745678c717eeff3f0a5496203c8a4952e680)), closes [genlayer-js#155](https://github.com/genlayerlabs/genlayer-js/issues/155)

## 0.38.15 (2026-04-14)

### Bug Fixes

* preserve platform-specific optional deps in lockfile ([af7436b](https://github.com/genlayerlabs/genlayer-cli/commit/af7436b8d4f8f56582c38dd8006efa4946ea8964))

## [0.38.14](https://github.com/genlayerlabs/genlayer-cli/compare/v0.38.13...v0.38.14) (2026-04-02)

## 0.38.13 (2026-04-01)

## 0.38.12 (2026-04-01)

## 0.38.11 (2026-04-01)

### Bug Fixes

* work around GenLayer RPC rejecting JSON-RPC id=0 ([74b71ab](https://github.com/genlayerlabs/genlayer-cli/commit/74b71ab91a6e80343d5d1560fcacbe37f74bac64))

## 0.38.10 (2026-03-31)

### Bug Fixes

* restore package version to 0.38.9 to match npm registry ([30ecf58](https://github.com/genlayerlabs/genlayer-cli/commit/30ecf58d66ce5deb220587af25ea54e3995cc4bc))

## 0.38.9 (2026-03-27)

### Bug Fixes

* **ci:** use sibling file pattern for docs sync, remove separators ([be78cb2](https://github.com/genlayerlabs/genlayer-cli/commit/be78cb2a73be02850ac75b0e3023a3783fe35e66))

## 0.38.8 (2026-03-27)

### Bug Fixes

* **docs:** group CLI commands by category, add README as index ([e57071b](https://github.com/genlayerlabs/genlayer-cli/commit/e57071b1a429f262484f0fd27167086009536bac))

## 0.38.7 (2026-03-27)

### Bug Fixes

* **docs:** parse default values from options, merge continuation lines ([fb95611](https://github.com/genlayerlabs/genlayer-cli/commit/fb95611e00b9a9688ca26474c66c153da6e2664b))

## 0.38.6 (2026-03-27)

### Bug Fixes

* **docs:** escape curly braces in MDX output to fix Nextra build ([dff91eb](https://github.com/genlayerlabs/genlayer-cli/commit/dff91eb2a844c4a6d65adce75b2fbe73e2720d67))

## 0.38.5 (2026-03-27)

### Bug Fixes

* **ci:** push docs directly to main instead of PR ([576a352](https://github.com/genlayerlabs/genlayer-cli/commit/576a35228b5a66b779e064667eda8716269451c8))

## 0.38.4 (2026-03-27)

### Bug Fixes

* **ci:** replace peter-evans/create-pull-request with gh pr create ([00b0395](https://github.com/genlayerlabs/genlayer-cli/commit/00b0395403033bfcc1511fe8d3ca8c3de5d316e3))

## 0.38.3 (2026-03-27)

### Bug Fixes

* **ci:** use GitHub App token for docs sync ([ab9766a](https://github.com/genlayerlabs/genlayer-cli/commit/ab9766a3175c8fd0f26081ff27460b3b6149e1f9))

## 0.38.2 (2026-03-27)

### Bug Fixes

* Windows genlayer up, localhost access, cross-platform CI ([#288](https://github.com/genlayerlabs/genlayer-cli/issues/288)) ([debaa49](https://github.com/genlayerlabs/genlayer-cli/commit/debaa495bf1f07de98fcbb37d76caf0158093d1c)), closes [#1548](https://github.com/genlayerlabs/genlayer-cli/issues/1548)

## 0.38.1 (2026-03-27)

### Bug Fixes

* **ci:** Fix bash syntax error in docs workflow ([5ec9ed9](https://github.com/genlayerlabs/genlayer-cli/commit/5ec9ed96eae87003fd493d6be7c4c5caff152257))

## 0.38.0 (2026-03-27)

### Features

* Add trace command for execution traces ([598d455](https://github.com/genlayerlabs/genlayer-cli/commit/598d455f3612710fd96ea61493ad9a9a5c91ec9c))

## 0.37.1 (2026-03-20)

### Bug Fixes

* bump genlayer-js to 0.23.0 for staking wizard min stake fix ([a42ae0d](https://github.com/genlayerlabs/genlayer-cli/commit/a42ae0defa8655d78acb0639888cafb512bde646))

## 0.37.0 (2026-03-20)

### Features

* smart argument type detection for contract commands ([7a03c15](https://github.com/genlayerlabs/genlayer-cli/commit/7a03c157ca1a2d4e5a2f3c087366cdb0074569a6))

## 0.36.1 (2026-03-19)

## 0.36.0 (2026-03-19)

### Features

* add appeal bond support and appeal-bond command ([#285](https://github.com/genlayerlabs/genlayer-cli/issues/285)) ([9e51c60](https://github.com/genlayerlabs/genlayer-cli/commit/9e51c604cf09e91b502d266464ab63ba97c94cc1))

## 0.35.4 (2026-03-18)

### Bug Fixes

* bump genlayer-js to 0.21.3 for gen_call testnet compatibility ([#284](https://github.com/genlayerlabs/genlayer-cli/issues/284)) ([89c3dd8](https://github.com/genlayerlabs/genlayer-cli/commit/89c3dd8358d3df8b2e50079c71560b0d84eca8b2))

## 0.35.3 (2026-03-18)

### Bug Fixes

* add 0x prefix to read-only keystore address ([#283](https://github.com/genlayerlabs/genlayer-cli/issues/283)) ([fa1c1c5](https://github.com/genlayerlabs/genlayer-cli/commit/fa1c1c51c2bbadc744698dfa2799d2eacf503d60))

## 0.35.2 (2026-03-17)

### Bug Fixes

* bump genlayer-js to 0.21.2 for staking wizard min stake fix ([#282](https://github.com/genlayerlabs/genlayer-cli/issues/282)) ([73d8809](https://github.com/genlayerlabs/genlayer-cli/commit/73d88093c4c66022f8bb6f0aaba07252a94a809c))

## 0.35.1 (2026-03-17)

### Bug Fixes

* show contract address on testnet deploys ([#281](https://github.com/genlayerlabs/genlayer-cli/issues/281)) ([af99d01](https://github.com/genlayerlabs/genlayer-cli/commit/af99d019d4757504c6695c3bdd9f61984c482554))

## 0.35.0 (2026-03-11)

### Features

* add testnet-bradbury network support ([#280](https://github.com/genlayerlabs/genlayer-cli/issues/280)) ([1a470cf](https://github.com/genlayerlabs/genlayer-cli/commit/1a470cf4cf1c2734f0ce1f39179788824bc40e8b))

## 0.34.4 (2026-03-10)

## 0.34.3 (2026-02-16)

## 0.34.0 (2026-02-08)

### Features

* add --password flag for non-interactive CLI usage ([#275](https://github.com/yeagerai/genlayer-cli/issues/275)) ([c5fffa6](https://github.com/yeagerai/genlayer-cli/commit/c5fffa6faaf0133ad83dd47279e3383d0a0cbacb))

## 0.33.1 (2026-02-07)

### Bug Fixes

* bump genlayer-js to 0.18.10 with phase4 testnet addresses ([#274](https://github.com/yeagerai/genlayer-cli/issues/274)) ([faa9a9b](https://github.com/yeagerai/genlayer-cli/commit/faa9a9bfaadf3ff158e2b21457330bc629d977e9))

## 0.33.0 (2026-01-13)

### Features

* validator tree traversal, primed column, prime-all command ([#270](https://github.com/yeagerai/genlayer-cli/issues/270)) ([75b9b06](https://github.com/yeagerai/genlayer-cli/commit/75b9b06a3bb80a24e7dabf422ceed44620765ccb))

## 0.32.8 (2025-12-12)

## 0.32.5 (2025-12-09)

## 0.32.4 (2025-12-05)

## 0.32.3 (2025-12-05)

## 0.32.2 (2025-12-04)

## 0.32.1 (2025-12-04)

## 0.32.0 (2025-12-03)

### Features

* Implements staking functionality ([#266](https://github.com/yeagerai/genlayer-cli/issues/266)) ([36e4180](https://github.com/yeagerai/genlayer-cli/commit/36e4180c6093f380d1f552e9051345812e6bd024))

## 0.31.0 (2025-09-03)

### Features

* get contract code new cli command ([#253](https://github.com/yeagerai/genlayer-cli/issues/253)) ([d6ea30d](https://github.com/yeagerai/genlayer-cli/commit/d6ea30d96e2453fb90bd1493266d8b54c04e830b))

## 0.30.0 (2025-09-03)

### Features

* genlayercli api reference auto generated ([#247](https://github.com/yeagerai/genlayer-cli/issues/247)) ([b08c342](https://github.com/yeagerai/genlayer-cli/commit/b08c34218b9f02a1d8d7f1c0b532ab55cc4ca5af))

## 0.29.0 (2025-09-03)

### Features

* rename studio validators commands ([#249](https://github.com/yeagerai/genlayer-cli/issues/249)) ([fb875e5](https://github.com/yeagerai/genlayer-cli/commit/fb875e5569d21346507eab07b8eacb88b395a15d))

## 0.28.1 (2025-09-03)

## 0.28.0 (2025-09-03)

### Features

* improve how cli shows transactions receipts ([#250](https://github.com/yeagerai/genlayer-cli/issues/250)) ([610831a](https://github.com/yeagerai/genlayer-cli/commit/610831a23d0fc35b6b2d1ec0e1b1d88fb357c4b5))

## 0.27.0 (2025-09-01)

### Features

* implement os keychain support for secure private key storage ([#243](https://github.com/yeagerai/genlayer-cli/issues/243)) ([af93c6f](https://github.com/yeagerai/genlayer-cli/commit/af93c6fdd8e3673ffe3e3471bb5a8c6ea565687d))

## 0.26.0 (2025-08-07)

### Features

* add schema command to inspect deployed contract schema ([#244](https://github.com/yeagerai/genlayer-cli/issues/244)) ([4d66a7b](https://github.com/yeagerai/genlayer-cli/commit/4d66a7b9b2ac813cf0d47f12fc82cbc06ed25b3c))

## 0.25.0 (2025-07-23)

### Features

* Add Temporary Key Caching System with Read-Only Client Support ([#241](https://github.com/yeagerai/genlayer-cli/issues/241)) ([89d57f9](https://github.com/yeagerai/genlayer-cli/commit/89d57f9e35a331ef22edcdbd17384807c6fa18ac))

## 0.24.0 (2025-07-16)

### Features

* Add Docker Volume Cleanup to Init Flow ([#240](https://github.com/yeagerai/genlayer-cli/issues/240)) ([e61b82c](https://github.com/yeagerai/genlayer-cli/commit/e61b82c3d31aa71860eccad510141cd3f932e4aa))

## 0.23.0 (2025-07-15)

### Features

* fetch transaction receipt command ([#234](https://github.com/yeagerai/genlayer-cli/issues/234)) ([5cf868c](https://github.com/yeagerai/genlayer-cli/commit/5cf868c28ce036e41b7b40ed6cdde222cdc5dcf0))

## 0.22.1 (2025-07-14)

## 0.22.0 (2025-07-14)

### Features

* ignoring templates path ([#238](https://github.com/yeagerai/genlayer-cli/issues/238)) ([7e41a84](https://github.com/yeagerai/genlayer-cli/commit/7e41a842fcd646f47984f2ce745b37b50c299771))

## 0.21.0 (2025-07-14)

### Features

* update docker compose ([#237](https://github.com/yeagerai/genlayer-cli/issues/237)) ([18ea508](https://github.com/yeagerai/genlayer-cli/commit/18ea508a155bc9112612430add49c4c0e23ad3d5))

## 0.20.0 (2025-07-09)

### Features

* use keystore to store private keys ([#235](https://github.com/yeagerai/genlayer-cli/issues/235)) ([f18f2af](https://github.com/yeagerai/genlayer-cli/commit/f18f2afbc35c2dd988908d51ffce6b0523cfee81))

## 0.19.0 (2025-07-09)

### Features

* appeal command ([#233](https://github.com/yeagerai/genlayer-cli/issues/233)) ([a33f882](https://github.com/yeagerai/genlayer-cli/commit/a33f882ec7f1e7758bbf6daef67b425be10e87f2))

## 0.18.5 (2025-07-09)

## 0.18.4 (2025-06-27)

### Bug Fixes

* refactor log output formatting and address spinner display ([#228](https://github.com/yeagerai/genlayer-cli/issues/228)) ([ea0ac10](https://github.com/yeagerai/genlayer-cli/commit/ea0ac100cdbed0cf184ae1eaf1d9c0fd580fc92c))

## 0.18.3 (2025-05-29)

## 0.18.2 (2025-05-29)

## 0.18.2-beta.0 (2025-05-29)

## 0.18.0-beta.0 (2025-05-09)

### Features

* separate read and write calls ([#222](https://github.com/yeagerai/genlayer-cli/issues/222)) ([fce8904](https://github.com/yeagerai/genlayer-cli/commit/fce8904f6b51587bfb9e690b0e42efe441f19b1d))
## 0.18.1 (2025-05-29)

## 0.18.0 (2025-05-28)

### Features

* using profiles to set frontend and ollama containers ([#221](https://github.com/yeagerai/genlayer-cli/issues/221)) ([a3d0d4e](https://github.com/yeagerai/genlayer-cli/commit/a3d0d4e77e7a92a5a31ae534f5f83e81a1672783))

## 0.17.0 (2025-05-05)

### Features

* check if the simulator is running before launching it again ([#219](https://github.com/yeagerai/genlayer-cli/issues/219)) ([f45e1f7](https://github.com/yeagerai/genlayer-cli/commit/f45e1f7bcee9b1319cf60e658fa433fe5ec8c3eb))

## 0.16.0 (2025-05-02)

### Features

* update studios compatible version ([#220](https://github.com/yeagerai/genlayer-cli/issues/220)) ([cedf568](https://github.com/yeagerai/genlayer-cli/commit/cedf56888c81098ef83647bff4ad55dd7d697fb8))

## 0.15.0 (2025-04-29)

### Features

* custom rpc for interacting with contracts ([#218](https://github.com/yeagerai/genlayer-cli/issues/218)) ([138babd](https://github.com/yeagerai/genlayer-cli/commit/138babd76b24d2333356ec64cfdb712add312585))

## 0.14.1 (2025-04-25)

## 0.14.0 (2025-04-25)

### Features

* adding gemini and XAI ([#216](https://github.com/yeagerai/genlayer-cli/issues/216)) ([01310b2](https://github.com/yeagerai/genlayer-cli/commit/01310b2c4856880d8b4209a8b659445bf6d4d501))

## 0.13.0 (2025-04-24)

### Features

* create account if it doesnt exists ([#214](https://github.com/yeagerai/genlayer-cli/issues/214)) ([12d2faa](https://github.com/yeagerai/genlayer-cli/commit/12d2faa68202310059c688c9c17a99ef6e577412))

## 0.12.5 (2025-04-24)

## 0.12.4 (2025-04-03)

### Bug Fixes

* map objects ([#207](https://github.com/yeagerai/genlayer-cli/issues/207)) ([45956f6](https://github.com/yeagerai/genlayer-cli/commit/45956f64e02505262a3585b1349dbfbf0f195d73))

## 0.12.3 (2025-03-07)

### Bug Fixes

* production build ([#204](https://github.com/yeagerai/genlayer-cli/issues/204)) ([ceed97b](https://github.com/yeagerai/genlayer-cli/commit/ceed97be6f0b6720d3d243cc41326d6b98569f26))

## 0.12.2 (2025-03-07)

## 0.12.1 (2025-02-20)

## 0.12.0 (2025-02-05)


### Features

* Add `stop` Command and Improve Docker Container Management ([#178](https://github.com/yeagerai/genlayer-cli/issues/178)) ([dbae62c](https://github.com/yeagerai/genlayer-cli/commit/dbae62cd6ea0c90ee7fb6953112006f9dff729c3))

## 0.11.1 (2025-02-05)

## 0.11.0 (2025-01-31)


### Features

* Enhance Ollama Command Workflow and Default Model Handling ([#171](https://github.com/yeagerai/genlayer-cli/issues/171)) ([3dc7a96](https://github.com/yeagerai/genlayer-cli/commit/3dc7a9673ada8116b1fb99e089439a75e06237ec))

## 0.10.2 (2025-01-30)


### Bug Fixes

* updated studio version ([#174](https://github.com/yeagerai/genlayer-cli/issues/174)) ([e70e7f2](https://github.com/yeagerai/genlayer-cli/commit/e70e7f2e549abc9c9633ae066820fb272c9334ee))

## 0.10.1 (2025-01-29)


### Bug Fixes

* updating studio version and docker compose breaking change ([#173](https://github.com/yeagerai/genlayer-cli/issues/173)) ([fb563e6](https://github.com/yeagerai/genlayer-cli/commit/fb563e6db4a01355baf95b2b07335374966a9cdb))

## 0.10.0 (2025-01-28)


### Features

* getting default ollama model from config file ([#167](https://github.com/yeagerai/genlayer-cli/issues/167)) ([d9e440d](https://github.com/yeagerai/genlayer-cli/commit/d9e440d0cd37368e0d8b154c7b5cbcdad463256f))

## 0.10.0-beta.0 (2024-12-13)


### Features

* new global var to deal with compatible version ([33a4c02](https://github.com/yeagerai/genlayer-cli/commit/33a4c02f091e87faf1b884177ee854fe1b66f52b))

## 0.9.1 (2024-12-13)


### Bug Fixes

* removing volumes to stop error when running node without nvm ([#156](https://github.com/yeagerai/genlayer-cli/issues/156)) ([189c759](https://github.com/yeagerai/genlayer-cli/commit/189c7592fedb6373e3603f1bdb4366c79f289160))

## 0.9.0 (2024-12-13)


### Features

* Add Deploy Command and Update Configurations for Compatibility ([#153](https://github.com/yeagerai/genlayer-cli/issues/153)) ([8744b2d](https://github.com/yeagerai/genlayer-cli/commit/8744b2d3ef2b4d7fd4d3ac71ac6e8eef69ed1555))

## 0.8.0 (2024-12-11)


### Features

* implement config command ([#149](https://github.com/yeagerai/genlayer-cli/issues/149)) ([cc0f2ca](https://github.com/yeagerai/genlayer-cli/commit/cc0f2caee2c55f00efc7da0671663827a69be557))

## 0.7.0 (2024-12-09)


### Features

* adding localnet version option on init ([#151](https://github.com/yeagerai/genlayer-cli/issues/151)) ([a7bf419](https://github.com/yeagerai/genlayer-cli/commit/a7bf41986e89e8db95003df290d381e77dad127f))

## 0.6.0 (2024-12-03)


### Features

* keygen create command ([#147](https://github.com/yeagerai/genlayer-cli/issues/147)) ([6168782](https://github.com/yeagerai/genlayer-cli/commit/6168782af5c028d80c2376559d3f6e5aecef2c3b))

## 0.5.1-beta.0 (2024-12-03)


### Bug Fixes

* merging main and resolving conflicts ([df23e36](https://github.com/yeagerai/genlayer-cli/commit/df23e365c4f481a153ae8b39051500aaad5b8b0e))

## 0.5.0 (2024-12-03)


### Features

* chack cli version ([#143](https://github.com/yeagerai/genlayer-cli/issues/143)) ([00ada3b](https://github.com/yeagerai/genlayer-cli/commit/00ada3b01ab8f727dbeadc2da0b810dc4211b6c9))

## 0.4.0 (2024-11-22)


### Features

* new reset db option ([#139](https://github.com/yeagerai/genlayer-cli/issues/139)) ([e3fed64](https://github.com/yeagerai/genlayer-cli/commit/e3fed6437e7313002685258aeced710a6fd63f4f))

## 0.3.0 (2024-11-15)


### Features

* abstract docker interaction ([#129](https://github.com/yeagerai/genlayer-cli/issues/129)) ([48985bb](https://github.com/yeagerai/genlayer-cli/commit/48985bb7ff81356c6b448996573d54472b45d58f))

## 0.2.0 (2024-11-14)


### Features

* adding headless option to cli ([#128](https://github.com/yeagerai/genlayer-cli/issues/128)) ([d9bfbc2](https://github.com/yeagerai/genlayer-cli/commit/d9bfbc2dc2bcb8a4673f419d868f2c41d8396bd8))

## 0.1.4 (2024-11-12)


### Bug Fixes

* changing linux command to fix display issue and fixing waiting simulator issue ([#127](https://github.com/yeagerai/genlayer-cli/issues/127)) ([721eebf](https://github.com/yeagerai/genlayer-cli/commit/721eebfea758a0897f23afd60b5767c59d593eb1))

## 0.1.3 (2024-11-08)

## 0.1.2 (2024-11-08)

## 0.1.1 (2024-11-08)

## 0.1.0 (2024-11-08)


### Features

* group all non major updates ([#113](https://github.com/yeagerai/genlayer-cli/issues/113)) ([c498369](https://github.com/yeagerai/genlayer-cli/commit/c4983698ac4120e5f147bf3d529da2210d178770))

## 0.0.34 (2024-10-22)

## 0.0.33 (2024-10-22)


### Bug Fixes

* response check ([#78](https://github.com/yeagerai/genlayer-cli/issues/78)) ([09c824f](https://github.com/yeagerai/genlayer-cli/commit/09c824f8b7ac1fff5355317d046752fbf58ab162))

## 0.0.32-beta.3 (2024-07-26)

## 0.0.32 (2024-07-15)

## 0.0.32-beta.2 (2024-07-03)

## 0.0.32-beta.1 (2024-07-03)

## 0.0.32-beta.0 (2024-07-03)

## 0.0.31 (2024-05-27)


### Bug Fixes

* handle Fetch Error (Mac M3) ([#36](https://github.com/yeagerai/genlayer-cli/issues/36)) ([deae77a](https://github.com/yeagerai/genlayer-cli/commit/deae77a7c5a0f00694d2aa94f26d3e3be67e0178))

## 0.0.30 (2024-05-22)

## 0.0.29 (2024-05-15)

## 0.0.28 (2024-05-13)

## 0.0.27 (2024-05-08)

## 0.0.26 (2024-05-07)

## 0.0.25 (2024-05-06)


### Bug Fixes

* OPEN AI .env key renamed in simulator ([#21](https://github.com/yeagerai/genlayer-cli/issues/21)) ([676d159](https://github.com/yeagerai/genlayer-cli/commit/676d1591871d6f81f1b8695bd4366997384579c6))

## 0.0.24 (2024-05-06)

## 0.0.23 (2024-05-01)


### Bug Fixes

* windows installation ([#19](https://github.com/yeagerai/genlayer-cli/issues/19)) ([3eafe6d](https://github.com/yeagerai/genlayer-cli/commit/3eafe6df9f5f657139177a588d6d53a652a25bd3))

## 0.0.22 (2024-04-30)


### Bug Fixes

* running on windows ([#18](https://github.com/yeagerai/genlayer-cli/issues/18)) ([5017bb6](https://github.com/yeagerai/genlayer-cli/commit/5017bb68b7cbfd1f18b73cf36db9f925207a708d))

## 0.0.21 (2024-04-30)

## 0.0.20 (2024-04-26)

## 0.0.19 (2024-04-26)

## 0.0.17 (2024-04-23)

## 0.0.16 (2024-04-23)

## [0.0.15](https://github.com/yeagerai/genlayer-cli/compare/v0.0.14...v0.0.15) (2024-04-23)

## [0.0.14](https://github.com/yeagerai/genlayer-cli/compare/v0.0.13...v0.0.14) (2024-04-23)

## [0.0.13](https://github.com/yeagerai/genlayer-cli/compare/v0.0.12...v0.0.13) (2024-04-23)

## [0.0.12](https://github.com/yeagerai/genlayer-cli/compare/v0.0.11...v0.0.12) (2024-04-23)

## [0.0.11](https://github.com/yeagerai/genlayer-cli/compare/v0.0.10...v0.0.11) (2024-04-23)

## [0.0.10](https://github.com/yeagerai/genlayer-cli/compare/v0.0.9...v0.0.10) (2024-04-23)

## [0.0.9](https://github.com/yeagerai/genlayer-cli/compare/v0.0.8...v0.0.9) (2024-04-23)

## [0.0.8](https://github.com/yeagerai/genlayer-cli/compare/v0.0.7...v0.0.8) (2024-04-23)

## [0.0.7](https://github.com/yeagerai/genlayer-cli/compare/v0.0.6...v0.0.7) (2024-04-23)

## [0.0.6](https://github.com/yeagerai/genlayer-cli/compare/v0.0.5...v0.0.6) (2024-04-23)

## [0.0.5](https://github.com/yeagerai/genlayer-cli/compare/v0.0.4...v0.0.5) (2024-04-23)

## [0.0.4](https://github.com/yeagerai/genlayer-cli/compare/v0.0.3...v0.0.4) (2024-04-23)

## 0.0.3 (2024-04-23)
