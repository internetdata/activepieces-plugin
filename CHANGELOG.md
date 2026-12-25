# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 0.0.8 - 2026-12-25

Where Activepieces reaches the internet through a proxy, a piece sees that proxy's settings only when `AP_SANDBOX_PROPAGATED_ENV_VARS` names them, such as `HTTPS_PROXY,NODE_USE_ENV_PROXY`. With a certificate of the proxy's own, add `NODE_EXTRA_CA_CERTS`.

### Fixes

- Go through the proxy where `--use-env-proxy` turns it on, as versions before 0.0.7 did ([`6dd1117`](https://github.com/internetdata/activepieces-plugin/commit/6dd1117c6718c9f8cee1d57345f07c364d144a9d))
- Save a key only where InternetData itself answers for it: behind a proxy that answers with a page of its own, any key was saved as good ([`69f3095`](https://github.com/internetdata/activepieces-plugin/commit/69f30957790d0e0817e210532ef81448fab5636b))

## 0.0.7 - 2026-12-24

Update from any earlier version. If your server reaches the internet through a proxy that opens TLS with a certificate of its own, name that certificate's authority in `NODE_EXTRA_CA_CERTS`, and `NODE_EXTRA_CA_CERTS` in `AP_SANDBOX_PROPAGATED_ENV_VARS`, or lookups now fail.

### Fixes

- Check the API's certificate on every request, so that your key is sent to nobody else ([`c81b496`](https://github.com/internetdata/activepieces-plugin/commit/c81b496dc27e0eeacc14403303accc6f3b5194a0))
- Go on checking it when other code in the same process has turned the check off ([`cce182a`](https://github.com/internetdata/activepieces-plugin/commit/cce182a5eb9e9a0d302c1d55cec862301cb07824))
- Fail the step on an answer that is no JSON, which looked like an address with nothing against it ([`c81b496`](https://github.com/internetdata/activepieces-plugin/commit/c81b496dc27e0eeacc14403303accc6f3b5194a0))
- Say that the API can't be reached, rather than that it didn't accept the key, when a connection is saved ([`c81b496`](https://github.com/internetdata/activepieces-plugin/commit/c81b496dc27e0eeacc14403303accc6f3b5194a0))

## 0.0.6 - 2026-12-23

### Fixes

- Take only an address in Lookup IP: a domain, or `myip`, was answered as something other than the visitor ([`7ed3a21`](https://github.com/internetdata/activepieces-plugin/commit/7ed3a21978c9a29b75a22be90157c1214ab2948e))
- Never list a refused address among Lookup IPs' answers, which text such as `constructor` was ([`152d238`](https://github.com/internetdata/activepieces-plugin/commit/152d2382e1a8cb8b4db92b8a9a233e86f8cb0709))

## 0.0.5 - 2026-12-21

### Fixes

- Tag the README's links to our sites with UTM ([`a15ac16`](https://github.com/internetdata/activepieces-plugin/commit/a15ac1656a8fdc37409bc4774527ee3be5dd630b))

## 0.0.4 - 2026-12-16

### Fixes

- Publish to npm as `@internetdata/activepieces-piece`, which Activepieces' MCP tools can find by name: install the piece under that name from now on ([`67128f1`](https://github.com/internetdata/activepieces-plugin/commit/67128f112575cf746bc9263e18976d6af7f6b08f))

## 0.0.3 - 2026-12-15

### Fixes

- Fail an empty address, AS number or domain with a message of its own ([`02c1f6c`](https://github.com/internetdata/activepieces-plugin/commit/02c1f6cda7ccf6c06d39ce0b9293ed23303b2cd6))
- Link npm for the version Install Piece asks for ([`0b09cce`](https://github.com/internetdata/activepieces-plugin/commit/0b09cce5864e670b7f652f3719a9def1081b81be))

## 0.0.2 - 2026-12-15

### Fixes

- Show InternetData's logo when the piece is installed from npm ([`caa15a8`](https://github.com/internetdata/activepieces-plugin/commit/caa15a843b34a5d45ab20dbf91a42416dfc7b1a3))

## 0.0.1 - 2026-12-15

### Features

- InternetData's piece for Activepieces: Lookup IP, Lookup IPs, Lookup ASN and Lookup Domain ([`a6b03ad`](https://github.com/internetdata/activepieces-plugin/commit/a6b03ad4855572a57d1439c4765a00e4ac1a6385))
