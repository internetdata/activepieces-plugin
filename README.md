# [<img src="https://s3.internetdata.io/internetdata-public/brand/mark.svg" alt="InternetData" height="28"/>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=activepieces-plugin) InternetData Activepieces Piece

[![npm](https://img.shields.io/npm/v/@internetdata/activepieces-piece)](https://www.npmjs.com/package/@internetdata/activepieces-piece)
[![license](https://img.shields.io/github/license/internetdata/activepieces-plugin)](LICENSE)

The official [InternetData](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=activepieces-plugin) piece for [Activepieces](https://www.activepieces.com).

It looks up an IP address, an AS or a domain in a flow. An assistant connected to Activepieces' MCP server can find the piece and add its actions to a flow.

## Getting Started

In Activepieces, open Platform Admin, then Pieces, and choose Install Piece. Enter the package name, `@internetdata/activepieces-piece`, and its newest version on [npm](https://www.npmjs.com/package/@internetdata/activepieces-piece). Then add the InternetData piece to a flow and connect it with an API key from the [console](https://app.internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=activepieces-plugin). A free key, with no card, answers the basics; a [paid plan](https://internetdata.io/pricing?utm_source=readme&utm_medium=referral&utm_campaign=activepieces-plugin), at the volume you need, adds the rest.

## Actions

| Action | Answers |
|---|---|
| Lookup IP | An address: where it is, its network and AS, the company behind it, its abuse contact, and whether it's a VPN, a proxy, Tor or a hosting address |
| Lookup IPs | Up to 1,000 addresses in one request on a paid plan, each answered as Lookup IP answers it |
| Lookup ASN | An AS by its number: its name, country, registry, allocation date and domain |
| Lookup Domain | A domain: whether it's registered and which DNS records it has |

Each action returns the API's answer as is, with `partial` set when the key's plan left a field out. A request the API refuses fails the step with the API's own message.

## Development

The piece in `piece/` is its folder in Activepieces' own repository, and builds only there: `scripts/fetch.sh` checks out the Activepieces commit `ACTIVEPIECES_REF` names, and `scripts/build.sh`, run where [bun](https://bun.sh) is, installs, builds, lints and tests the piece there, then bundles it with Activepieces' CLI into `out/`, the npm package:

```bash
bash scripts/fetch.sh
docker run --rm -v "$PWD:/app" -w /app -e CI=true oven/bun:1.4.4 bash scripts/build.sh
```

## Other Integrations

There are official InternetData client libraries available for many languages including PHP, Python, Go, Java, and Ruby. See our GitHub at https://github.com/internetdata for more.

## About InternetData

Geolocation, anonymity, ownership, network, service and domain data for any IP address, AS or domain, by API or as databases you download.

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://s3.internetdata.io/internetdata-public/brand/logo-dark.svg"><img src="https://s3.internetdata.io/internetdata-public/brand/logo.svg" alt="InternetData" height="40"/></picture>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=activepieces-plugin)

## License

This project is licensed under the [MIT License](LICENSE).
