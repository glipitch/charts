# Public site IndexNow notifier

Public scan reads retry once after a network failure, timeout or temporary server error, using a fresh eight-second timeout. Permanent errors and rate limits remain visible. Submission retries continue to use their existing persisted backoff; the scan retry never repeats a submission POST.

The **Notify search engines** workflow checks the 25 sites in `sites.mjs`, including semantic.news, added on 8 December 2026, and bioz.one, added on 11 December. Its standard Ubuntu runner is free for this public repository. It runs on a five-minute schedule (GitHub may delay scheduled jobs), checking content sites when due and the other sites hourly. Existing application deployment workflows remain separate.

The runner reads only public XML sitemaps and public HTML. It validates robots metadata and canonical URLs, excludes private paths and query strings, and never connects to application databases. New sitemap URLs and `lastmod` changes are prioritised; eight HTML pages per site are checked each scan, with rotation for edits lacking a `lastmod` update. Existing content is baselined without a historical bulk submission.

Ownership keys are stored in the encrypted repository secret `SITE_INDEXNOW_CONFIG`. The initial one-day migration snapshot expired after setup and was removed when coverage expanded. No Cloudflare, application or long-lived GitHub credential is needed by this job. The normal GitHub token has only `contents: read`. Verification files are hosted on each site's own domain or GitHub project path.

Submissions use Bing's documented IndexNow endpoint and are shared with participating engines. HTTP 200/202 removes successfully received URLs from the queue; 202 means engine-side key validation is pending, not guaranteed indexing. Failures remain queued with exponential backoff and `Retry-After`. The initial Cloudflare-hosted sender was disabled after repeated rate-limit responses; it does not run alongside this workflow.

State is saved between runs using Actions cache, including when submissions fail. Only public URLs, hashes and delivery state are cached, never ownership keys or page bodies. A concurrency group prevents overlapping jobs. Malformed state fails visibly. If no cache survives and the one-day migration snapshot has expired, the job establishes a fresh baseline rather than submitting historical content. This state is an indexing aid, not a backup of the sites. Saved state is capped at 1 MB, below the cache allowance at the current site sizes.

To check operation, open **Actions → Notify search engines**. Runs show per-site page counts, pending counts, accepted counts and HTTP response codes. Failed runs are visible there. To request a scan, use **Run workflow**; normal per-site intervals and delivery backoff still apply.

For changes to scanning behaviour, edit `worker.mjs` and run:

```sh
node --test .github/site-indexnow/worker.test.mjs .github/site-indexnow/run.test.mjs
```

Update `sites.mjs` and the encrypted configuration together when adding sites. Publish and verify the ownership file on the added site before allowing submissions. Do not log or commit the encrypted configuration's plaintext. Cloudflare verification hosting source and provisioning are maintained separately in `site-indexnow`.

References: [IndexNow protocol](https://www.indexnow.org/documentation), [participating endpoints](https://www.indexnow.org/faq), [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
