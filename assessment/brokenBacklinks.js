/*
 * Copyright 2024 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import dotenv from 'dotenv';
import SeoClient from '@adobe/mysticat-shared-seo-client';
import Assessment from './libs/assessment-lib.js';
import { prodToDevUrl } from './libs/page-provider.js';

dotenv.config();

export const brokenBacklinksAudit = async (options, { seoClient }, log = console) => {
  const {
    hlxSiteURL, siteAuditURL, devAuditURL,
  } = options;

  const { result } = await seoClient.getBrokenBacklinks(siteAuditURL, options.topBacklinks);
  const backlinks = result?.backlinks;

  if (!backlinks || backlinks.length === 0) {
    log.warn(`No broken backlinks found for the site URL: ${siteAuditURL}`);
    return [];
  }
  log.info(`${backlinks.length} broken backlinks found for the site URL: ${siteAuditURL}: ${JSON.stringify(backlinks[0])}`);

  return backlinks.map((backlink) => ({
    ...backlink,
    original_url_to: backlink.url_to,
    url_to: prodToDevUrl(backlink.url_to, {
      hlxSiteURL,
      devAuditURL,
    }),
  }));
};

export const brokenBacklinks = async (options) => {
  const { baseURL } = options;
  const title = 'Broken Backlinks';
  console.log(`Running broken backlinks audit for ${baseURL} with options: ${JSON.stringify(options)}`);

  const seoClient = SeoClient.createFrom({ env: process.env, log: console });

  const assessment = new Assessment(options, title);
  assessment.setRowHeadersAndDefaults({
    original_url: '',
    url: '',
    source: 'semrush',
    title: '',
    url_from: '',
  });

  const brokenBacklinksResult = await brokenBacklinksAudit(options, { seoClient });

  brokenBacklinksResult.forEach((backlink) => {
    assessment.addColumn({
      original_url: backlink.original_url_to,
      url: backlink.url_to,
      source: 'semrush',
      title: backlink.title,
      url_from: backlink.url_from,
    });
  });

  assessment.end();
  return {
    auditType: title,
    amountOfIssues: assessment.getRows().length,
    location: assessment.reportFilePath,
  };
};
