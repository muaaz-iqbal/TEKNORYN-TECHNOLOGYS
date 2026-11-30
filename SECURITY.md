# Security policy

## Release scope

This repository is a staged static website, Firebase account/enquiry application and optional AI Help integration. See `docs/STATUS.md` for what is implemented, tested and actually deployed. Package version `0.2.0` is the Studio/AI Help application release; it is not a claim that every integration is enabled or that this uses every latest dependency major version. No support SLA or security certification is implied.

## Report a vulnerability privately

Contact **mezanora.market@gmail.com** with a concise description, affected route/component and safe reproduction steps. Do not post credentials, personal data, private records or exploit payloads to public issues. Please use synthetic data and avoid accessing other users' information, denial of service, or modifying production data. No bug-bounty payment or response timeline is promised.

## Credentials and data

- Commit only blank `.env.example` placeholders. `.env*`, scratch output and generated cloud credentials are ignored; a regression test rejects other tracked env files.
- Firebase browser identifiers are public app configuration, not admin authorization. Never put private service/provider credentials in `NEXT_PUBLIC_*`.
- A renamed environment file previously tracked upstream was removed from the current Git index during the Studio release. **Removing a file does not remove old commits, forks, caches or clones. If any values were real private credentials, the owner must revoke/rotate them at the issuer and audit access.** No history rewrite or rotation was performed by the agent.
- Firestore Security Rules and trusted custom claims protect private enquiries/chat. Admin SDK service-account permissions bypass these client rules and require separate least-privilege IAM review.
- Optional AI Help has no database, payment, admin, upload or agent tools. Prompt instructions are not a security boundary. Client cooldowns, sign-in gates and tab limits are not server-enforced quotas; reviewed App Check enforcement/provider quotas are launch requirements.
