# aem-seo-research
Misc SEO research

## Setup
Create .env file with the following content:
```
SPACECAT_SESSION_TOKEN=
SEO_API_KEY=
SEO_API_BASE_URL=https://api.semrush.com
```
- `SPACECAT_SESSION_TOKEN`: IMS JWT session token. Sign in at [SpaceCat](https://spacecat.experiencecloud.live), then copy the token from your browser's `Authorization` request header (DevTools → Network tab).
- `SEO_API_KEY`: Semrush API key. Retrieve from [Vault](https://vault-amer.adobe.net/ui/vault/secrets/aem_exp_success_eng/show/spacecat/seo).
- `SEO_API_BASE_URL`: Semrush API base URL (default shown above, no trailing slash).

Run `npm install` to install dependencies.

## How to trigger all assessments

`npm run all <baseURL> [options]`

This will create a CSV file for each assessment in the `output` folder with the results.
The results are summarized in a `summary.csv` file.

## How to trigger sitemap assessment

`npm run sitemap <baseUrl>`

## How to trigger canonical assessment

`npm run canonical <baseUrl> [options]`

## How to trigger brokenInternalLinks assessment

`npm run broken-internal-links <baseUrl>`

## How to trigger broken backlinks assessment

`npm run broken-backlinks <baseUrl>`

The backlinks will be checked on the development environment, if a `devBaseURL` is provided (with priority) or an
`gitHubURL` is set in SpaceCat for the site. If none of these are set, the backlinks will be checked on the
production environment, as inferred from the `baseURL` of the site in SpaceCat.

## Options
The following options are available for the assessments.
They can be used either for running a single assessment or to run all assessments.
If they are used to run all assessments, some options will only be used by their relevant assessments.

- `topBacklinks=<number>` - Max number of broken backlinks to return from Semrush (default 200, max 100 per Semrush API)
- `devBaseURL=<devBaseURL>` - Base URL of the development environment on which the backlinks should be checked.
- `sitemap=<sitemapUrl>` - Not used for now. Specify a specific sitemap location (default fetched from robots.txt or
  /sitemap.xml), especially useful for pages in development not yet listed in the robots.txt or sitemap_index.xml.
